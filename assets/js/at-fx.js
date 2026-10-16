/* ============================================================
   MuoniumPlayer 官网 · GPU 液态扭曲（Active Theory 风味）
   ------------------------------------------------------------
   两块，都只用一棵全屏 quad + WebGL1，无依赖、无 FBO：

   1) #at-flow  背景流场（内容之下）
      指针轨迹维护 20 个带寿命的采样点，片元里按距离做径向推挤，
      把三缕品牌色极光 uv 推歪；滚动速度额外做一次纵向拖曳。

   2) #at-gl    图片液态扭曲（内容之上）
      img[data-gl] 交给 GPU 画：指针周围产生向外扩散的波纹环、
      指针运动方向上的橡皮牵引、轻微 RGB 色散，圆角用 SDF 裁剪。

   降级：不支持 WebGL / 上下文丢失 / file:// 下纹理被污染 → 立刻撤掉 canvas，
   DOM 图片恢复显示，页面表现与原来完全一致。
   ============================================================ */
(function () {
  "use strict";

  var mq = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
  var REDUCED = mq("(prefers-reduced-motion: reduce)");
  var FINE = mq("(hover: hover) and (pointer: fine)");
  var MOBILE = window.innerWidth < 720;

  /* ---------------------------------------------------------------- 工具 */

  function getGL(canvas) {
    var attrs = {
      alpha: true, premultipliedAlpha: false, antialias: false,
      depth: false, stencil: false, preserveDrawingBuffer: false
    };
    var gl = null;
    try { gl = canvas.getContext("webgl", attrs) || canvas.getContext("experimental-webgl", attrs); }
    catch (e) { gl = null; }
    return gl;
  }

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("[at-fx] 着色器编译失败：", gl.getShaderInfoLog(s));
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  function build(gl, vs, fs) {
    var v = compile(gl, gl.VERTEX_SHADER, vs), f = compile(gl, gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return null;
    var p = gl.createProgram();
    gl.attachShader(p, v);
    gl.attachShader(p, f);
    gl.linkProgram(p);
    gl.deleteShader(v);
    gl.deleteShader(f);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn("[at-fx] 着色器链接失败：", gl.getProgramInfoLog(p));
      return null;
    }
    return p;
  }

  function locs(gl, prog, names) {
    var m = {};
    for (var i = 0; i < names.length; i++) m[names[i]] = gl.getUniformLocation(prog, names[i]);
    return m;
  }

  function quadBuffer(gl) {
    var b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW);
    return b;
  }

  function rgb(str, fallback) {
    var m = /^#([0-9a-f]{6})$/i.exec((str || "").trim());
    if (m) {
      return [parseInt(m[1].slice(0, 2), 16) / 255, parseInt(m[1].slice(2, 4), 16) / 255, parseInt(m[1].slice(4, 6), 16) / 255];
    }
    m = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(str || "");
    if (m) return [+m[1] / 255, +m[2] / 255, +m[3] / 255];
    return fallback;
  }

  function css(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name);
    return (v && v.trim()) ? v.trim() : fallback;
  }

  /* ------------------------------ 共享：指针轨迹 / 滚动速度 ------------------------------ */

  var TRAIL_N = 20;
  var trail = new Float32Array(TRAIL_N * 3);   // x, y (uv), 强度
  var trailHead = 0;
  var pointer = { x: 0.5, y: 0.5, has: false, vx: 0, vy: 0, px: 0.5, py: 0.5, speed: 0 };
  var scrollV = 0, lastScroll = window.scrollY || 0;

  function pushTrail(u, v, strength) {
    var i = trailHead * 3;
    trail[i] = u; trail[i + 1] = v; trail[i + 2] = strength;
    trailHead = (trailHead + 1) % TRAIL_N;
  }

  function decayTrail(k) {
    for (var i = 2; i < trail.length; i += 3) {
      trail[i] *= k;
      if (trail[i] < 0.004) trail[i] = 0;
    }
  }

  window.addEventListener("pointermove", function (e) {
    if (FINE && e.pointerType && e.pointerType !== "mouse") return;
    pointer.x = e.clientX / window.innerWidth;
    pointer.y = 1 - e.clientY / window.innerHeight;      // → GL 的 uv（y 向上）
    if (!pointer.has) { pointer.px = pointer.x; pointer.py = pointer.y; pointer.has = true; }
    var d = Math.hypot(pointer.x - pointer.px, pointer.y - pointer.py);
    // 轨迹点按移动距离补充，慢速移动不会刷爆队列
    if (d > 0.012 || trail[trailHead * 3 + 2] === 0) pushTrail(pointer.x, pointer.y, Math.min(1, 0.22 + d * 3.2));
    pointer.px = pointer.x; pointer.py = pointer.y;
  }, { passive: true });

  window.addEventListener("touchmove", function (e) {
    if (!e.touches || !e.touches[0]) return;
    var t = e.touches[0];
    pointer.x = t.clientX / window.innerWidth;
    pointer.y = 1 - t.clientY / window.innerHeight;
    pointer.has = true;
    pushTrail(pointer.x, pointer.y, 0.55);
  }, { passive: true });

  /* 帧率闸门：这类氛围特效 30fps 与 60fps 观感几乎无差，但 GPU/合成开销减半。
     指针活跃时才放开到 60fps（拖影跟手），静止 400ms 后回落。 */
  var FX_FPS = 30, FX_MIN_GAP = 1000 / FX_FPS;
  var pointerLast = 0;
  window.addEventListener("pointermove", function () { pointerLast = performance.now(); }, { passive: true });
  function fxReady(now) {
    return (now - pointerLast) < 400;
  }

  /* 进场/灯箱等 DOM 状态变化的统一脏标记：图片层下一帧必须重绘 */
  var domDirty = false;
  window.addEventListener("mp-reveal", function () { domDirty = true; }, { passive: true });

  /* ================================================================
     1) 背景流场
     ================================================================ */

  var FLOW_VS = [
    "attribute vec2 aPos;",
    "varying vec2 vUv;",
    "void main(){",
    "  vUv = aPos;",
    "  gl_Position = vec4(aPos * 2.0 - 1.0, 0.0, 1.0);",
    "}"
  ].join("\n");

  var FLOW_FS = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH",
    "precision highp float;",
    "#else",
    "precision mediump float;",
    "#endif",
    "#define TN 20",
    "uniform vec3 uTrail[TN];",
    "uniform vec2 uMouse;",
    "uniform vec3 uA;",
    "uniform vec3 uB;",
    "uniform vec3 uC;",
    "uniform float uTime;",
    "uniform float uAspect;",
    "uniform float uScroll;",
    "varying vec2 vUv;",
    "void main(){",
    "  vec2 asp = vec2(uAspect, 1.0);",
    "  vec2 p = (vUv - 0.5) * asp;",
    /* 指针轨迹 → 径向推挤（离开 yn 的点先把 uv 推开，形成液体透镜） */
    "  vec2 w = vec2(0.0);",
    "  for (int i = 0; i < TN; i++) {",
    "    float s = uTrail[i].z;",
    "    if (s <= 0.004) continue;",
    "    vec2 d = p - (uTrail[i].xy - 0.5) * asp;",
    "    float r = length(d);",
    "    if (r > 0.6) continue;",
    "    float g = exp(-r * r * 22.0);",
    "    w += (d / max(r, 0.0001)) * g * s * 0.05;",
    "  }",
    "  vec2 q = vUv + w + vec2(0.0, uScroll * 0.05);",
    /* 三缕极光：不同频率 / 相位 / 方向的正弦带 */
    "  float t = uTime * 0.055;",
    "  vec3 col = vec3(0.0);",
    "  float a = 0.0;",
    "  for (int i = 0; i < 3; i++) {",
    "    float fi = float(i);",
    "    float ph = t * (1.0 + fi * 0.42) + fi * 2.1;",
    "    float yy = q.y * (1.55 + fi * 0.62)",
    "             + sin(q.x * (1.9 + fi * 0.75) + ph) * 0.20",
    "             + sin(q.x * 4.7 - ph * 1.7) * 0.055;",
    "    float ribbon = smoothstep(1.0, 0.12, abs(fract(yy) - 0.5) * 2.0);",
    "    float lay = 0.55 - fi * 0.13;",
    "    vec3 cc = uA; if (i == 1) cc = uB; if (i == 2) cc = uC;",
    "    col += cc * ribbon * lay;",
    "    a += ribbon * lay;",
    "  }",
    /* 指针处柔光 + 边缘淡出 */
    "  float md = length(p - (uMouse - 0.5) * asp);",
    "  float glow = exp(-md * md * 5.0) * 0.22;",
    "  col += mix(uB, uA, 0.5) * glow;",
    "  a += glow;",
    "  float vig = smoothstep(1.15, 0.25, length(p));",
    "  a = clamp(a, 0.0, 1.0) * vig * 0.62;",
    "  gl_FragColor = vec4(col * vig, a);",
    "}"
  ].join("\n");

  function Flow() {
    var canvas = document.createElement("canvas");
    canvas.id = "at-flow";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    var gl = getGL(canvas);
    if (!gl) { canvas.remove(); return null; }

    var prog = build(gl, FLOW_VS, FLOW_FS);
    if (!prog) { canvas.remove(); return null; }

    var U = locs(gl, prog, ["uTrail", "uMouse", "uA", "uB", "uC", "uTime", "uAspect", "uScroll"]);
    var buf = quadBuffer(gl);
    var aPos = gl.getAttribLocation(prog, "aPos");
    var W = 0, H = 0;
    var lost = false;

    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; canvas.remove(); });

    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    var cA = rgb(getComputedStyle(document.documentElement).getPropertyValue("--brand"), [0.886, 0.216, 0.31]);
    var cB = rgb(css("--brand-2", "#ff7848"), [1, 0.541, 0.357]);
    var cC = rgb(css("--violet", "#8e7cff"), [0.557, 0.486, 1]);
    gl.uniform3fv(U.uA, cA);
    gl.uniform3fv(U.uB, cB);
    gl.uniform3fv(U.uC, cC);

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    /* 分辨率封顶：流场本身被 CSS 拉伸 + 模糊感，低分辨率看不出来，开销天差地别 */
    var quality = MOBILE ? 0.35 : (REDUCED ? 0.25 : 0.4);
    var MAX_DIM = 720;

    function resize() {
      W = Math.max(1, Math.round(window.innerWidth * quality));
      H = Math.max(1, Math.round(window.innerHeight * quality));
      if (W > MAX_DIM) { H = Math.round(H * MAX_DIM / W); W = MAX_DIM; }
      canvas.width = W; canvas.height = H;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      gl.viewport(0, 0, W, H);
    }

    function draw(time) {
      if (lost) return;
      if (!canvas.classList.contains("ready")) canvas.classList.add("ready");
      gl.uniform3fv(U.uTrail, trail);
      gl.uniform2f(U.uMouse, pointer.has ? pointer.x : 0.5, pointer.has ? pointer.y : 0.5);
      gl.uniform1f(U.uTime, time);
      gl.uniform1f(U.uAspect, window.innerWidth / Math.max(1, window.innerHeight));
      gl.uniform1f(U.uScroll, scrollV);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    resize();
    return { resize: resize, draw: draw, get dead() { return lost; } };
  }

  /* ================================================================
     2) 图片液态扭曲
     ================================================================ */

  var IMG_VS = [
    "attribute vec2 aPos;",
    "uniform vec4 uRect;",            // clip 空间：x, y(下边), w, h
    "varying vec2 vUv;",
    "void main(){",
    "  vUv = vec2(aPos.x, 1.0 - aPos.y);",   // v=0 → 图片顶行
    "  gl_Position = vec4(uRect.xy + aPos * uRect.zw, 0.0, 1.0);",
    "}"
  ].join("\n");

  var IMG_FS = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH",
    "precision highp float;",
    "#else",
    "precision mediump float;",
    "#endif",
    "uniform sampler2D uTex;",
    "uniform vec2 uCover;",
    "uniform vec2 uMouse;",
    "uniform vec2 uVel;",
    "uniform vec2 uSize;",
    "uniform vec4 uRadius;",                // tl tr br bl, px
    "uniform vec4 uBorder;",                // rgb + 宽度
    "uniform float uHover;",
    "uniform float uTime;",
    "uniform float uAspect;",
    "varying vec2 vUv;",
    "float sdRound(vec2 p, vec2 b, float r){",
    "  r = min(r, min(b.x, b.y));",
    "  vec2 q = abs(p) - b + r;",
    "  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;",
    "}",
    "void main(){",
    "  vec2 asp = vec2(uAspect, 1.0);",
    "  vec2 d = (vUv - uMouse) * asp;",
    "  float r = length(d);",
    "  float fall = exp(-r * r * 3.2);",
    /* 波纹环 + 指针运动方向的牵引 + 轻微推近 */
    "  float ring = sin(r * 22.0 - uTime * 3.2) * fall;",
    "  vec2 drag = -uVel * fall * 1.6;",
    "  vec2 zoom = (vUv - 0.5) * (-0.03 * fall);",
    "  vec2 off = (normalize(d + vec2(1e-5)) * ring * 0.028 + drag + zoom) * uHover;",
    "  vec2 base = (vUv + off - 0.5) * uCover + 0.5;",
    "  vec2 dirn = normalize(off + vec2(1e-5));",
    "  float ca = 0.006 * fall * uHover;",
    "  vec2 lo = vec2(0.0009);",
    "  vec2 hi = vec2(0.9991);",
    "  float rr = texture2D(uTex, clamp(base + dirn * ca, lo, hi)).r;",
    "  vec4 mid = texture2D(uTex, clamp(base, lo, hi));",
    "  float bb = texture2D(uTex, clamp(base - dirn * ca, lo, hi)).b;",
    "  vec3 col = vec3(rr, mid.g, bb);",
    "  col = mix(col, col * 1.07 + vec3(0.02, 0.004, 0.0), uHover * fall * 0.8);",
    /* 圆角 SDF 裁剪 + 描边 */
    "  vec2 pp = (vUv - 0.5) * uSize;",
    "  float rad = pp.y < 0.0 ? (pp.x < 0.0 ? uRadius.x : uRadius.y)",
    "                         : (pp.x < 0.0 ? uRadius.w : uRadius.z);",
    "  float sdf = sdRound(pp, uSize * 0.5, rad);",
    "  float alpha = 1.0 - smoothstep(-0.75, 0.75, sdf);",
    "  if (uBorder.w > 0.0) {",
    "    float edge = smoothstep(uBorder.w + 0.6, 0.0, abs(sdf + uBorder.w * 0.5));",
    "    col = mix(col, uBorder.rgb, edge * 0.85);",
    "  }",
    "  gl_FragColor = vec4(col, alpha);",
    "}"
  ].join("\n");

  /* 四个角的圆角（px）：本元素 + 被 overflow:hidden 父级裁到的那几边 */
  function radiusFor(img) {
    var r = [0, 0, 0, 0];
    function expand(v) {
      var parts = (v || "0").split(/[\s/]+/).filter(Boolean).map(function (s) {
        var n = parseFloat(s);
        return isNaN(n) || s.indexOf("%") > -1 ? 0 : n;
      });
      if (parts.length === 1) return [parts[0], parts[0], parts[0], parts[0]];
      if (parts.length === 2) return [parts[0], parts[1], parts[0], parts[1]];
      if (parts.length === 3) return [parts[0], parts[1], parts[2], parts[1]];
      return [parts[0], parts[1], parts[2], parts[3]];
    }
    var own = expand(getComputedStyle(img).borderRadius);
    for (var i = 0; i < 4; i++) r[i] = own[i];

    var p = img.parentElement;
    while (p && p !== document.body) {
      var cs = getComputedStyle(p);
      if (cs.overflow === "hidden" || cs.overflowX === "hidden" || cs.overflowY === "hidden") {
        var pr = expand(cs.borderRadius);
        if (pr[0] || pr[1] || pr[2] || pr[3]) {
          var ir = img.getBoundingClientRect(), pr2 = p.getBoundingClientRect();
          if (!ir.width) return r;
          if (Math.abs(ir.top - pr2.top) < 3) { r[0] = Math.max(r[0], pr[0]); r[1] = Math.max(r[1], pr[1]); }
          if (Math.abs(ir.bottom - pr2.bottom) < 3) { r[2] = Math.max(r[2], pr[2]); r[3] = Math.max(r[3], pr[3]); }
        }
        break;
      }
      p = p.parentElement;
    }
    return r;
  }

  function borderFor(img) {
    var cs = getComputedStyle(img);
    var w = parseFloat(cs.borderTopWidth) || 0;
    if (!w) return [0, 0, 0, 0];
    var c = rgb(cs.borderTopColor, [1, 1, 1]);
    return [c[0], c[1], c[2], w];
  }

  /* 图片是否真的显示出来了：[data-reveal] 还没进场时不画，否则会穿帮 */
  function revealed(img) {
    var p = img;
    while (p && p !== document.body) {
      if (p.hasAttribute && p.hasAttribute("data-reveal") && !p.classList.contains("in")) return false;
      p = p.parentElement;
    }
    return true;
  }

  function Images() {
    var list = Array.prototype.slice.call(document.querySelectorAll("img[data-gl]"));
    if (!list.length || !FINE) return null;

    var canvas = document.createElement("canvas");
    canvas.id = "at-gl";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    var gl = getGL(canvas);
    if (!gl) { canvas.remove(); return null; }

    var prog = build(gl, IMG_VS, IMG_FS);
    if (!prog) { canvas.remove(); return null; }

    var U = locs(gl, prog, ["uRect", "uTex", "uCover", "uMouse", "uVel", "uSize", "uRadius", "uBorder", "uHover", "uTime", "uAspect"]);
    var buf = quadBuffer(gl);
    var aPos = gl.getAttribLocation(prog, "aPos");
    var items = [];
    var lost = false, ready = false;

    canvas.addEventListener("webglcontextlost", function (e) {
      e.preventDefault(); lost = true; canvas.remove();
      items.forEach(function (it) { it.img.classList.remove("aty-live"); });
    });

    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(U.uTex, 0);

    var DPR = Math.min(window.devicePixelRatio || 1, 1.25);

    /* 上传纹理前先压到显示尺寸以内：这些截图原图 1920 宽、最大 1MB，
       直接吃进 GPU 会白白多占数十倍显存与带宽 */
    var TEX_MAX = 1280;
    function downscale(image) {
      var w = image.naturalWidth || image.width, h = image.naturalHeight || image.height;
      var k = Math.min(1, TEX_MAX / Math.max(w, h));
      if (k >= 1) return image;
      var c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w * k));
      c.height = Math.max(1, Math.round(h * k));
      c.getContext("2d").drawImage(image, 0, 0, c.width, c.height);
      return c;
    }

    function resize() {
      canvas.width = Math.max(1, Math.round(window.innerWidth * DPR));
      canvas.height = Math.max(1, Math.round(window.innerHeight * DPR));
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      gl.viewport(0, 0, canvas.width, canvas.height);
      items.forEach(measure);
    }

    function measure(it) {
      it.radius = radiusFor(it.img);
      it.border = borderFor(it.img);
    }

    function makeTexture(image) {
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      // file:// 下这一步会抛 SecurityError（纹理被视为跨域），正好作为降级信号
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    }

    list.forEach(function (img) {
      var it = {
        img: img, tex: null, hover: 0, ready: false,
        muv: [0.5, 0.5], pmuv: [0.5, 0.5], vel: [0, 0],
        radius: [0, 0, 0, 0], border: [0, 0, 0, 0], seen: false
      };
      items.push(it);

      var go = function () {
        if (it.ready) return;
        try {
          it.tex = makeTexture(downscale(it.img));   // 压到显示尺寸再吃进 GPU
        } catch (err) {
          it.img.removeAttribute("data-gl");
          return;
        }
        it.ready = true;
        it.w = it.img.naturalWidth || 1;
        it.h = it.img.naturalHeight || 1;
        it.img.classList.add("aty-live");   // 只有能画的图才让位
        measure(it);
        if (items.every(function (x) { return x.ready || !x.img.hasAttribute("data-gl"); })) {
          ready = true;
          canvas.classList.add("ready");
        }
      };

      if (img.complete && img.naturalWidth) go();
      else {
        img.addEventListener("load", go, { once: true });
        img.addEventListener("error", function () { img.removeAttribute("data-gl"); }, { once: true });
      }
    });

    /* 脏标记跳帧：静止且无 hover 时不重绘（canvas 内容本就会留存）；
       滚动、hover、图片就绪、resize 任一发生才画下一帧。
       不能只看 hover——首屏从未 hover 过也必须画出第一帧。 */
    var needFrame = true, lastSy = -1;
    function draw(time, dt) {
      if (lost) return;

      var vw = window.innerWidth, vh = window.innerHeight;
      var lightboxOpen = document.querySelector(".lightbox:not(.hidden)");

      var anyHover = false;
      for (var k = 0; k < items.length; k++) {
        var it0 = items[k];
        if (!it0.ready) continue;
        anyHover = anyHover || it0.hover > 0.01;
      }
      var sy = window.scrollY || 0;
      if (sy !== lastSy || anyHover || lightboxOpen || domDirty) needFrame = true;
      domDirty = false;
      lastSy = sy;
      if (!needFrame) return;
      needFrame = false;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      for (var k = 0; k < items.length; k++) {
        var it = items[k];
        if (!it.ready) continue;
        if (lightboxOpen) continue;

        var rect = it.img.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) continue;
        if (rect.bottom < -40 || rect.top > vh + 40) continue;
        if (!revealed(it.img)) continue;

        // 局部 uv：把指针投到图片自身坐标系（可能落在框外）
        var syPx = (1 - pointer.y) * vh;            // pointer.y 是 GL 方向，先换回屏幕方向
        var u = (pointer.x * vw - rect.left) / rect.width;
        var v = (syPx - rect.top) / rect.height;
        // copt -1..2 之间都算「在附近」
        var near = u > -0.35 && u < 1.35 && v > -0.35 && v < 1.35;
        var target = (pointer.has && near) ? 1 : 0;
        it.hover += (target - it.hover) * Math.min(1, 0.12 * dt);

        it.pmuv[0] = it.muv[0]; it.pmuv[1] = it.muv[1];
        it.muv[0] = u; it.muv[1] = v;
        it.vel[0] = it.vel[0] * 0.86 + (it.muv[0] - it.pmuv[0]) * 0.14;
        it.vel[1] = it.vel[1] * 0.86 + (it.muv[1] - it.pmuv[1]) * 0.14;

        var ia = it.w / it.h, sa = rect.width / rect.height;
        var coverX = 1, coverY = 1;
        if (ia > sa) coverX = sa / ia; else coverY = ia / sa;

        gl.bindTexture(gl.TEXTURE_2D, it.tex);
        gl.uniform4f(U.uRect,
          (rect.left / vw) * 2 - 1,
          1 - 2 * (rect.top + rect.height) / vh,
          2 * rect.width / vw,
          2 * rect.height / vh);
        gl.uniform2f(U.uCover, coverX, coverY);
        gl.uniform2f(U.uMouse, u, v);
        gl.uniform2f(U.uVel, it.vel[0], it.vel[1]);
        gl.uniform2f(U.uSize, rect.width, rect.height);
        gl.uniform4f(U.uRadius, it.radius[0], it.radius[1], it.radius[2], it.radius[3]);
        gl.uniform4f(U.uBorder, it.border[0], it.border[1], it.border[2], it.border[3]);
        gl.uniform1f(U.uHover, it.hover);
        gl.uniform1f(U.uTime, time);
        gl.uniform1f(U.uAspect, rect.width / rect.height);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }

    resize();
    return { resize: resize, draw: draw, get count() { return items.length; }, get ready() { return ready; } };
  }

  /* ------------------------------------------------------------ 主循环 */

  var flow = null, imgs = null;
  try {
    flow = Flow();
    imgs = Images();
  } catch (e) {
    console.warn("[at-fx] 初始化失败，已回退到纯 DOM：", e);
  }
  if (!flow && !imgs) return;

  var t0 = performance.now(), lastT = t0, time = 0, raf = 0;
  var slow = 0, frames = 0;
  var lastDraw = 0;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (flow && flow.dead) flow = null;

    /* 30fps 闸门：指针活跃（400ms 内有移动）时放开到原生帧率，其余时间减半 */
    if (!fxReady(now) && now - lastDraw < FX_MIN_GAP) return;
    lastDraw = now;

    if (now - lastT > 60) lastT = now - 16.7;          // 标签页切回来不要跳一大步
    var dt = Math.min(3, (now - lastT) / 16.7);
    lastT = now;
    time += dt * 0.016;

    var sy = window.scrollY || 0;
    scrollV += ((sy - lastScroll) / 60 - scrollV) * 0.2;
    scrollV = Math.max(-1.2, Math.min(1.2, scrollV));
    lastScroll = sy;

    decayTrail(0.955);

    if (flow) flow.draw(time);
    if (imgs) imgs.draw(time, dt);

    // 掉帧保护：连续慢就撤掉背景层，图片层保留（信息优先）
    frames++;
    if (dt > 1.7) slow++; else slow = Math.max(0, slow - 1);
    if (slow > 45 && flow) { var f = document.getElementById("at-flow"); if (f) f.remove(); flow = null; }
  }

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (flow) flow.resize();
      if (imgs) imgs.resize();
    }, 160);
  }, { passive: true });

  if (REDUCED) {
    // 静态一帧，保留氛围但不持续动
    if (flow) flow.draw(0);
    if (imgs) imgs.draw(0, 1);
  } else {
    raf = requestAnimationFrame(frame);
  }

  document.addEventListener("visibilitychange", function () {
    if (REDUCED) return;
    if (document.hidden) {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    } else if (!raf) {
      lastT = performance.now();
      lastDraw = 0;
      raf = requestAnimationFrame(frame);
    }
  });
})();
