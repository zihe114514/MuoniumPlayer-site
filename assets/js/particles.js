/* ============================================================
   MuoniumPlayer 官网 · 滚动粒子聚合
   滚动时，粒子从弥散状态向当前区块的轮廓聚合：
   区块离视口中心越近 → form 越接近 1 → 越贴合其形状。

   做法（无依赖）：
   1) 把「形状」画到一张离屏 canvas（900×560 归一化空间）
   2) getImageData 后按阈值挑出不透明像素，等距抽样成目标点
   3) 目标点按极角排序 → 与粒子按当前极角排序后的顺序配对，形变才不会乱窜
   4) 每帧只做一次的成本：弹簧位移 + 分色桶批量 fillRect（同色一个 path）
   —— 参考了 Framer / three.js 粒子 morph 的通用范式，但用 2D canvas 实现，零依赖。
   ============================================================ */
(function () {
  "use strict";

  var canvas = document.getElementById("mp-particles");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, DPR = 1;

  /* ---------- 形状库：白底绘制，后续 getImageData 只认 alpha ---------- */
  var OFF_W = 900, OFF_H = 560;

  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  var SHAPES = {
    /* 黑胶唱片 + 唱臂 */
    hero: {
      colors: ["#ffb56b", "#d81e3a"],
      draw: function (g, w, h) {
        var cx = w * 0.44, cy = h * 0.5, r = 172;
        g.lineWidth = 7;
        [r, r - 34, r - 68, r - 96].forEach(function (v) {
          g.beginPath(); g.arc(cx, cy, v, 0, Math.PI * 2); g.stroke();
        });
        g.beginPath(); g.arc(cx, cy, 15, 0, Math.PI * 2); g.fill();
        g.lineWidth = 9;
        g.beginPath(); g.moveTo(w * 0.79, h * 0.2); g.lineTo(cx + 30, cy - 20); g.stroke();
        g.beginPath(); g.arc(w * 0.79, h * 0.2, 17, 0, Math.PI * 2); g.fill();
      }
    },
    /* 六宫格：六个核心能力 */
    core: {
      colors: ["#d81e3a", "#8e7cff"],
      draw: function (g, w, h) {
        var cw = 190, ch = 132, gap = 40;
        var cols = 3, rows = 2;
        var tw = cols * cw + (cols - 1) * gap;
        var th = rows * ch + (rows - 1) * gap;
        var ox = (w - tw) / 2, oy = (h - th) / 2;
        g.lineWidth = 7;
        for (var i = 0; i < rows; i++) {
          for (var j = 0; j < cols; j++) {
            rr(g, ox + j * (cw + gap), oy + i * (ch + gap), cw, ch, 26);
            g.stroke();
          }
        }
      }
    },
    /* 四宫格：版本矩阵 */
    matrix: {
      colors: ["#5fd0e6", "#8e7cff"],
      draw: function (g, w, h) {
        var cw = 176, ch = 176, gap = 40;
        var tw = 2 * cw + gap, th = 2 * ch + gap;
        var ox = (w - tw) / 2, oy = (h - th) / 2;
        g.lineWidth = 7;
        [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (p) {
          rr(g, ox + p[0] * (cw + gap), oy + p[1] * (ch + gap), cw, ch, 28); g.stroke();
        });
      }
    },
    /* 五条歌词：中间行最长最亮 */
    lyrics: {
      colors: ["#ff7848", "#ffd08a"],
      draw: function (g, w, h) {
        var rows = [0.42, 0.62, 0.86, 0.58, 0.34];
        var bh = 22, gap = 34;
        var th = rows.length * bh + (rows.length - 1) * gap;
        var oy = (h - th) / 2;
        rows.forEach(function (rw, i) {
          var bw = w * 0.42 * rw / 0.42 * 0.42;
          bw = (w * 0.46) * rw;
          var x = (w - bw) / 2;
          g.globalAlpha = i === 2 ? 1 : 0.62;
          rr(g, x, oy + i * (bh + gap), bw, bh, bh / 2);
          g.fill();
        });
        g.globalAlpha = 1;
      }
    },
    /* 灵动岛胶囊 + 封面 + 均衡条 */
    island: {
      colors: ["#5fd0e6", "#d81e3a"],
      draw: function (g, w, h) {
        var cw = 430, ch = 122;
        var x = (w - cw) / 2, y = (h - ch) / 2;
        g.lineWidth = 7;
        rr(g, x, y, cw, ch, ch / 2); g.stroke();
        rr(g, x + 26, y + 26, 70, 70, 18); g.fill();
        g.lineWidth = 9;
        [0, 1, 2, 3].forEach(function (i) {
          var bh = [40, 66, 30, 54][i];
          g.beginPath();
          g.moveTo(x + cw - 150 + i * 22, y + ch / 2 + bh / 2);
          g.lineTo(x + cw - 150 + i * 22, y + ch / 2 - bh / 2);
          g.stroke();
        });
      }
    },
    /* 一起听：两个人 + 声波 */
    listen: {
      colors: ["#d81e3a", "#ff6fae"],
      draw: function (g, w, h) {
        var cy = h / 2;
        g.lineWidth = 7;
        [[w * 0.2, 52], [w * 0.8, 52]].forEach(function (p) {
          g.beginPath(); g.arc(p[0], cy - 40, p[1], 0, Math.PI * 2); g.stroke();
          g.beginPath(); g.arc(p[0], cy + 92, 92, Math.PI, Math.PI * 2); g.stroke();
        });
        for (var i = 0; i < 3; i++) {
          g.beginPath();
          g.arc(w * 0.5, cy, 60 + i * 46, -Math.PI * 0.42, Math.PI * 0.42);
          g.stroke();
        }
      }
    },
    /* 主题：15 个色点围成一圈 */
    themes: {
      colors: ["#ffb56b", "#5fd0e6"],
      draw: function (g, w, h) {
        var cx = w / 2, cy = h / 2, r = 168;
        for (var i = 0; i < 15; i++) {
          var a = (i / 15) * Math.PI * 2 - Math.PI / 2;
          g.beginPath();
          g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 17, 0, Math.PI * 2);
          g.fill();
        }
        g.lineWidth = 7;
        g.beginPath(); g.arc(cx, cy, 58, 0, Math.PI * 2); g.stroke();
      }
    },
    /* 隐私：盾 */
    privacy: {
      colors: ["#7ee0c0", "#5fd0e6"],
      draw: function (g, w, h) {
        var ww = 250, hh = 300;
        var x = (w - ww) / 2, y = (h - hh) / 2;
        g.lineWidth = 8;
        g.beginPath();
        g.moveTo(x + ww / 2, y);
        g.lineTo(x + ww, y + hh * 0.22);
        g.quadraticCurveTo(x + ww, y + hh * 0.8, x + ww / 2, y + hh);
        g.quadraticCurveTo(x, y + hh * 0.8, x, y + hh * 0.22);
        g.closePath();
        g.stroke();
        g.beginPath();
        g.moveTo(x + 72, y + 150);
        g.lineTo(x + 112, y + 194);
        g.lineTo(x + 182, y + 116);
        g.lineWidth = 14;
        g.stroke();
      }
    },
    /* 收尾：播放三角 */
    cta: {
      colors: ["#d81e3a", "#ff7848"],
      draw: function (g, w, h) {
        var cx = w / 2, cy = h / 2, r = 168;
        g.lineWidth = 7;
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
        g.beginPath();
        g.moveTo(cx - 46, cy - 66);
        g.lineTo(cx + 88, cy);
        g.lineTo(cx - 46, cy + 66);
        g.closePath();
        g.fill();
      }
    },
    /* 生态三件套：三个节点用连线串成一个三角 */
    nodes: {
      colors: ["#d81e3a", "#5fd0e6"],
      draw: function (g, w, h) {
        var cx = w / 2, cy = h / 2;
        var R = 172, r = 34;
        var pts = [0, 1, 2].map(function (i) {
          var a = (i / 3) * Math.PI * 2 - Math.PI / 2;
          return [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
        });
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(pts[0][0], pts[0][1]);
        g.lineTo(pts[1][0], pts[1][1]);
        g.lineTo(pts[2][0], pts[2][1]);
        g.closePath();
        g.stroke();
        pts.forEach(function (p) {
          g.beginPath(); g.arc(p[0], p[1], r, 0, Math.PI * 2); g.fill();
        });
      }
    },
    /* Cadenza 词云：中心 hero 词 + 周围散点 */
    cadenza: {
      colors: ["#ffb56b", "#8e7cff"],
      draw: function (g, w, h) {
        var cx = w / 2, cy = h / 2;
        // 中心大圆
        g.beginPath(); g.arc(cx, cy, 56, 0, Math.PI * 2); g.fill();
        // 周围 6 个小点（螺旋错位）
        for (var i = 0; i < 6; i++) {
          var a = (i / 6) * Math.PI * 2 + 0.3;
          var rr = 150 + (i % 2) * 30;
          g.beginPath();
          g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 20, 0, Math.PI * 2);
          g.fill();
        }
        // 中心描边做高光感
        g.lineWidth = 6;
        g.beginPath(); g.arc(cx, cy, 86, 0, Math.PI * 2); g.stroke();
      }
    }
  };

  /* ---------- 采样：形状 → 目标点 ---------- */
  var off = document.createElement("canvas");
  off.width = OFF_W; off.height = OFF_H;
  var offCtx = off.getContext("2d");

  function sample(name, count) {
    var def = SHAPES[name];
    offCtx.clearRect(0, 0, OFF_W, OFF_H);
    offCtx.fillStyle = "#fff";
    offCtx.strokeStyle = "#fff";
    offCtx.lineCap = "round";
    offCtx.lineJoin = "round";
    def.draw(offCtx, OFF_W, OFF_H);

    var data = offCtx.getImageData(0, 0, OFF_W, OFF_H).data;
    var raw = [];
    for (var y = 0; y < OFF_H; y += 2) {
      for (var x = 0; x < OFF_W; x += 2) {
        if (data[(y * OFF_W + x) * 4 + 3] > 120) raw.push([x, y]);
      }
    }
    if (!raw.length) raw.push([OFF_W / 2, OFF_H / 2]);

    // 归一化坐标 → 视口坐标（等比缩放 + 居中）
    var scale = Math.min((W * 0.82) / OFF_W, (H * 0.72) / OFF_H);
    var cxv = W / 2, cyv = H / 2;
    var pts = raw.map(function (p) {
      return {
        x: cxv + (p[0] - OFF_W / 2) * scale,
        y: cyv + (p[1] - OFF_H / 2) * scale
      };
    });

    // 等距抽样到目标数量
    if (pts.length > count) {
      var step = pts.length / count, pick = [];
      for (var i = 0; i < count; i++) pick.push(pts[Math.floor(i * step)]);
      pts = pick;
    }
    return pts;
  }

  /* ---------- 颜色：形状两端色之间插值成 N 个桶 ---------- */
  function hexToRgb(h) {
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  var BUCKETS = 5;

  function palette(name) {
    var c = SHAPES[name].colors;
    var a = hexToRgb(c[0]), b = hexToRgb(c[1]), out = [];
    for (var i = 0; i < BUCKETS; i++) {
      var t = i / (BUCKETS - 1);
      out.push("rgb(" +
        Math.round(a[0] + (b[0] - a[0]) * t) + "," +
        Math.round(a[1] + (b[1] - a[1]) * t) + "," +
        Math.round(a[2] + (b[2] - a[2]) * t) + ")");
    }
    return out;
  }

  /* ---------- 粒子 ---------- */
  var particles = [], current = null, targets = [], colors = [];
  var COUNT = 0;

  function buildCount() {
    var area = W * H;
    var n = Math.round(area / 2400);
    var cores = navigator.hardwareConcurrency || 4;
    if (W < 720) n = Math.round(n * 0.5);
    if (cores <= 4) n = Math.round(n * 0.75);
    return Math.max(240, Math.min(760, n));
  }

  function initParticles() {
    COUNT = buildCount();
    particles = [];
    for (var i = 0; i < COUNT; i++) {
      var x = Math.random() * W, y = Math.random() * H;
      particles.push({
        x: x, y: y,
        vx: 0, vy: 0,
        hx: x, hy: y,          // 弥散态的“家”
        tx: x, ty: y,
        size: 1 + Math.random() * 1.4,
        bucket: 0,
        ph: Math.random() * Math.PI * 2,
        sp: 0.0006 + Math.random() * 0.0011
      });
    }
  }

  /* 按极角配对：让形变看起来是「整体旋过去」而不是随机乱窜 */
  function retarget(name) {
    if (!name || name === current) return;
    current = name;
    colors = palette(name);
    var pts = sample(name, COUNT);

    var cx = W / 2, cy = H / 2;
    pts.sort(function (a, b) {
      return Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx);
    });

    var order = particles.map(function (p, i) {
      return { i: i, a: Math.atan2(p.y - cy, p.x - cx) };
    }).sort(function (a, b) { return a.a - b.a; });

    for (var i = 0; i < COUNT; i++) {
      var p = particles[order[i].i];
      var t = pts[i % pts.length];
      var jitter = i >= pts.length ? 6 : 0;   // 复用的点稍微抖开
      p.tx = t.x + (Math.random() - 0.5) * jitter;
      p.ty = t.y + (Math.random() - 0.5) * jitter;
      p.bucket = Math.floor((t.x / Math.max(1, W)) * BUCKETS);
      if (p.bucket < 0) p.bucket = 0;
      if (p.bucket > BUCKETS - 1) p.bucket = BUCKETS - 1;
    }
  }

  /* ---------- 区块（文档坐标） ---------- */
  var secs = [];
  function scrollTop() {
    // 有些环境（含测试桩）没有 pageYOffset，统一兜底成 0
    return window.scrollY || window.pageYOffset || 0;
  }
  function measure() {
    var sy = scrollTop();
    secs = [];
    var list = document.querySelectorAll("[data-shape]");
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (!SHAPES[el.getAttribute("data-shape")]) continue;
      var r = el.getBoundingClientRect();
      secs.push({
        name: el.getAttribute("data-shape"),
        top: r.top + sy,
        height: r.height
      });
    }
  }

  function active (vh, sy) {
    var mid = sy + vh / 2, best = null, bd = 1e9;
    for (var i = 0; i < secs.length; i++) {
      var d = Math.abs(secs[i].top + secs[i].height / 2 - mid);
      if (d < bd) { bd = d; best = secs[i]; }
    }
    if (!best) return { name: null, form: 0 };
    // 区块中心越接近视口中心，聚合度越高
    var span = best.height / 2 + vh * 0.34;
    var f = 1 - Math.min(1, bd / span);
    f = f * f * (3 - 2 * f);              // smoothstep
    return { name: best.name, form: f };
  }

  /* ---------- 鼠标排斥 ---------- */
  var mouse = { x: -9999, y: -9999 };
  window.addEventListener("pointermove", function (e) {
    mouse.x = e.clientX; mouse.y = e.clientY;
  }, { passive: true });
  window.addEventListener("pointerleave", function () {
    mouse.x = mouse.y = -9999;
  }, { passive: true });

  /* ---------- 主循环 ---------- */
  var raf = 0, last = 0, form = 0, running = false, ready = false;
  var frameAcc = 0, frameN = 0, downgraded = false;

  function resize() {
    DPR = Math.min(1.5, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (!particles.length) initParticles();
    current = null;
    measure();
  }

  function step(dt, time) {
    var cx = W / 2, cy = H / 2;
    var stiff = 0.012 + 0.075 * form;
    var damp = Math.pow(0.9, dt);
    var wanderAmp = (1 - form) * 26;
    var jitter = form * 1.1;

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      // 弥散态：绕自己的“家”做低频漂移
      var wx = p.hx + Math.cos(time * p.sp + p.ph) * wanderAmp;
      var wy = p.hy + Math.sin(time * p.sp * 1.3 + p.ph) * wanderAmp * 0.7;
      var gx = wx + (p.tx - wx) * form;
      var gy = wy + (p.ty - wy) * form;

      p.vx += (gx - p.x) * stiff * dt;
      p.vy += (gy - p.y) * stiff * dt;

      // 鼠标排斥（形成后也能被推开，手感更像真东西）
      if (mouse.x > -9000) {
        var dx = p.x - mouse.x, dy = p.y - mouse.y;
        var d2 = dx * dx + dy * dy;
        if (d2 < 12000 && d2 > 0.01) {
          var d = Math.sqrt(d2), f = (1 - d / 110) * 1.5;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
      }

      p.vx *= damp; p.vy *= damp;
      p.x += p.vx * dt; p.y += p.vy * dt;

      if (jitter) {
        p.x += Math.sin(time * 0.002 + p.ph) * jitter * 0.3;
        p.y += Math.cos(time * 0.0023 + p.ph) * jitter * 0.3;
      }

      // 出界回收：拉回视口内从随机边缘重来
      if (p.x < -60) { p.x = W + 40; p.hx = W + 20; }
      else if (p.x > W + 60) { p.x = -40; p.hx = -20; }
      if (p.y < -60) { p.y = H + 40; p.hy = H + 20; }
      else if (p.y > H + 60) { p.y = -40; p.hy = -20; }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (!ready) { ready = true; canvas.classList.add("ready"); }
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.22 + 0.62 * form;
    for (var b = 0; b < BUCKETS; b++) {
      ctx.fillStyle = colors[b] || "#d81e3a";
      ctx.beginPath();
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        if (p.bucket !== b) continue;
        var s = p.size * (0.75 + form * 0.5);
        ctx.rect(p.x, p.y, s, s);
      }
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!last) last = now;
    var ms = now - last;
    last = now;
    var dt = Math.min(2.4, ms / 16.667);

    var st = active(window.innerHeight, scrollTop());
    if (st.name) retarget(st.name);
    form += (st.form - form) * Math.min(1, 0.12 * dt);

    step(dt, now);
    draw();

    // 自适应降载：连续掉帧就砍粒子数
    frameAcc += ms; frameN++;
    if (frameN >= 90) {
      var avg = frameAcc / frameN;
      frameAcc = 0; frameN = 0;
      if (avg > 26 && COUNT > 240 && !downgraded) {
        downgraded = true;
        COUNT = Math.max(240, Math.round(COUNT * 0.6));
        particles = particles.slice(0, COUNT);
        current = null;
      }
    }
  }

  function start() {
    if (running) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  /* ---------- 生命周期 ---------- */
  resize();
  retarget(secs.length ? secs[0].name : "hero");

  if (reduced) {
    // reduced-motion：画一帧静态星点，不做任何位移
    form = 0.85;
    retarget(secs.length ? secs[0].name : "hero");
    draw();
  } else {
    start();
    document.addEventListener("visibilitychange", function () {
      document.hidden ? stop() : start();
    });
  }

  var rt;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      resize();
      retarget(active(window.innerHeight, scrollTop()).name);
      if (reduced) draw();
    }, 180);
  });
  window.addEventListener("scroll", function () {
    if (!running && !reduced) start();
  }, { passive: true });
})();
