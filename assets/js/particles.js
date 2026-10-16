/* ============================================================
   MuoniumPlayer 官网 · 滚动粒子聚合
   滚动时粒子从弥散星尘向当前区块的轮廓聚合：
   区块离视口中心越近 → form 越接近 1 → 越贴合其形状。

   形状与页面一一对应（首页改版后按区块重排）：
     hero    两张等大唱片   —— 两个客户端，把音乐装进 Minecraft
     pair    两个节点 + 双向连线 —— 同源、共用协议、无主次
     twins   两张等宽卡片   —— 「两个客户端，各自的路」
     nodes   三个节点成环   —— 一间房，三个项目
     listen  两个人 + 声波   —— 一起听
     lyrics  五行歌词条     —— 全屏歌词
     island  胶囊 + 封面 + 均衡条 —— 灵动岛
     themes  15 个色点围成一圈 —— 主题预设
     lists   两列版本胶囊   —— 各支持哪些版本
     privacy 盾             —— 隐私
     cta     播放三角       —— 收尾

   做法（零依赖）：
   1) 把「形状」画到一张离屏 canvas（900×560 归一化空间）
   2) getImageData 后按阈值挑出不透明像素，等距抽样成目标点
   3) 目标点按极角排序 → 与粒子按当前极角排序后的顺序配对，形变不窜
   4) 渲染用预生成的柔光贴图（drawImage），比硬方块更耐看；
      整层亮度按区块「文字密度」下调（dim），避免跟正文抢对比度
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
    /* 两张等大的唱片：两个客户端并列，没有主次 */
    hero: {
      colors: ["#ff7848", "#8e7cff"],
      dim: 0.86,
      draw: function (g, w, h) {
        var cy = h * 0.5, r = 138;
        g.lineWidth = 8;
        [w * 0.33, w * 0.67].forEach(function (cx) {
          [r, r - 40, r - 76].forEach(function (v) {
            g.beginPath(); g.arc(cx, cy, v, 0, Math.PI * 2); g.stroke();
          });
          g.beginPath(); g.arc(cx, cy, 15, 0, Math.PI * 2); g.fill();
        });
      }
    },
    /* 两个等权节点 + 双向连线：同源、共用同一套协议、互相平级 */
    pair: {
      colors: ["#5fd0e6", "#ff7848"],
      dim: 0.72,
      draw: function (g, w, h) {
        var cy = h / 2, r = 86;
        var xs = [w * 0.28, w * 0.72];
        g.lineWidth = 7;
        xs.forEach(function (x) {
          g.beginPath(); g.arc(x, cy, r, 0, Math.PI * 2); g.stroke();
          g.beginPath(); g.arc(x, cy, 24, 0, Math.PI * 2); g.fill();
        });
        var a = xs[0] + r + 26, b = xs[1] - r - 26;
        g.beginPath(); g.moveTo(a + 18, cy); g.lineTo(b - 18, cy); g.stroke();
        g.beginPath();
        g.moveTo(a, cy); g.lineTo(a + 20, cy - 13); g.lineTo(a + 20, cy + 13);
        g.closePath(); g.fill();
        g.beginPath();
        g.moveTo(b, cy); g.lineTo(b - 20, cy - 13); g.lineTo(b - 20, cy + 13);
        g.closePath(); g.fill();
      }
    },
    /* 核心技术与声学引擎展台：SDF 液态透镜棱镜 + 对称声学动态波形 */
    tech: {
      colors: ["#5fd0e6", "#d81e3a"],
      dim: 0.68,
      draw: function (g, w, h) {
        var cx = w / 2, cy = h / 2;
        rr(g, cx - 110, cy - 110, 220, 220, 36);
        g.lineWidth = 7;
        g.stroke();
        g.beginPath(); g.arc(cx, cy, 64, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.arc(cx, cy, 14, 0, Math.PI * 2); g.fill();
        g.lineWidth = 6;
        var barHeights = [45, 80, 120, 70, 35];
        barHeights.forEach(function (bh, i) {
          var xOff = 135 + i * 26;
          g.beginPath();
          g.moveTo(cx - xOff, cy - bh / 2);
          g.lineTo(cx - xOff, cy + bh / 2);
          g.stroke();
          g.beginPath();
          g.moveTo(cx + xOff, cy - bh / 2);
          g.lineTo(cx + xOff, cy + bh / 2);
          g.stroke();
        });
      }
    },
    /* 两个等宽面板：两张卡片等权并列 —— 「两个客户端，各自的路」 */
    twins: {
      colors: ["#d81e3a", "#8e7cff"],
      dim: 0.82,
      draw: function (g, w, h) {
        var pw = 196, ph = 272, gap = 46;
        var ox = (w - (pw * 2 + gap)) / 2, oy = (h - ph) / 2;
        g.lineWidth = 10;
        for (var i = 0; i < 2; i++) {
          var x = ox + i * (pw + gap);
          rr(g, x, oy, pw, ph, 22); g.stroke();
          g.beginPath();            // 头部标记
          g.arc(x + 34, oy + 34, 11, 0, Math.PI * 2); g.fill();
          g.beginPath();            // 头部分隔线
          g.moveTo(x + 26, oy + 62); g.lineTo(x + pw - 26, oy + 62); g.stroke();
        }
      }
    },
    /* 三个节点串成环：一间房，三个项目 */
    nodes: {
      colors: ["#d81e3a", "#5fd0e6"],
      dim: 0.88,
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
        pts.slice(1).forEach(function (p) { g.lineTo(p[0], p[1]); });
        g.closePath();
        g.stroke();
        g.lineWidth = 8;
        pts.forEach(function (p) {
          g.beginPath(); g.arc(p[0], p[1], r, 0, Math.PI * 2); g.stroke();
        });
      }
    },
    /* 一起听：两个人 + 声波 */
    listen: {
      colors: ["#d81e3a", "#ff6fae"],
      dim: 0.90,
      draw: function (g, w, h) {
        var cy = h / 2;
        g.lineWidth = 8;
        [[w * 0.22, 50], [w * 0.78, 50]].forEach(function (p) {
          g.beginPath(); g.arc(p[0], cy - 44, p[1], 0, Math.PI * 2); g.stroke();
          g.beginPath(); g.arc(p[0], cy + 84, 84, Math.PI, Math.PI * 2); g.stroke();
        });
        for (var i = 0; i < 2; i++) {
          g.beginPath();
          g.arc(w * 0.5, cy, 72 + i * 52, -Math.PI * 0.44, Math.PI * 0.44);
          g.stroke();
        }
      }
    },
    /* 全屏歌词：五行歌词，中间一行最长 */
    lyrics: {
      colors: ["#ff7848", "#ffd08a"],
      dim: 0.85,
      draw: function (g, w, h) {
        var rows = [0.44, 0.64, 0.9, 0.6, 0.36];
        var bh = 20, gap = 34;
        var th = rows.length * bh + (rows.length - 1) * gap;
        var oy = (h - th) / 2;
        rows.forEach(function (rw, i) {
          var bw = w * 0.46 * rw;
          g.globalAlpha = i === 2 ? 1 : 0.72;
          rr(g, (w - bw) / 2, oy + i * (bh + gap), bw, bh, bh / 2);
          g.fill();
        });
        g.globalAlpha = 1;
      }
    },
    /* 灵动岛：胶囊 + 封面 + 均衡条 */
    island: {
      colors: ["#5fd0e6", "#d81e3a"],
      dim: 0.88,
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
    /* 15 套主题：15 个色点围成一圈 */
    themes: {
      colors: ["#ffb56b", "#5fd0e6"],
      dim: 0.82,
      draw: function (g, w, h) {
        var cx = w / 2, cy = h / 2, r = 156;
        g.lineWidth = 6;              // 小色点用描边：粒子沿圆周排，才不会糊成一团
        for (var i = 0; i < 15; i++) {
          var a = (i / 15) * Math.PI * 2 - Math.PI / 2;
          g.beginPath();
          g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 16, 0, Math.PI * 2);
          g.stroke();
        }
        g.lineWidth = 8;
        g.beginPath(); g.arc(cx, cy, 62, 0, Math.PI * 2); g.stroke();
      }
    },
    /* 版本支持：两列并列的版本胶囊（4 × 2） */
    lists: {
      colors: ["#5fd0e6", "#8e7cff"],
      dim: 0.82,
      draw: function (g, w, h) {
        var pw = 152, ph = 42, gx = 58, gy = 20;
        var tw = pw * 2 + gx, th = ph * 4 + gy * 3;
        var ox = (w - tw) / 2, oy = (h - th) / 2;
        g.lineWidth = 8;
        for (var i = 0; i < 2; i++) {
          for (var j = 0; j < 4; j++) {
            rr(g, ox + i * (pw + gx), oy + j * (ph + gy), pw, ph, 21);
            g.stroke();
          }
        }
      }
    },
    /* 隐私：盾 */
    privacy: {
      colors: ["#7ee0c0", "#5fd0e6"],
      dim: 0.84,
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
      dim: 0.92,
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
    }
  };

  /* ---------- 采样：形状 → 目标点 ---------- */
  var off = document.createElement("canvas");
  off.width = OFF_W; off.height = OFF_H;
  var offCtx = off.getContext("2d");

  function sample(name, count) {
    var def = SHAPES[name];
    offCtx.setTransform(1, 0, 0, 1, 0, 0);
    offCtx.globalAlpha = 1;
    offCtx.clearRect(0, 0, OFF_W, OFF_H);
    offCtx.fillStyle = "#fff";
    offCtx.strokeStyle = "#fff";
    offCtx.lineCap = "round";
    offCtx.lineJoin = "round";
    def.draw(offCtx, OFF_W, OFF_H);

    var data = offCtx.getImageData(0, 0, OFF_W, OFF_H).data;
    var raw = [];
    // 形状偏宽/偏高时，抽样步长跟着走，点数才不会被长边带偏
    var step = Math.max(2, Math.round(Math.max(OFF_W, OFF_H) / 460));
    for (var y = 0; y < OFF_H; y += step) {
      for (var x = 0; x < OFF_W; x += step) {
        if (data[(y * OFF_W + x) * 4 + 3] > 120) raw.push([x, y]);
      }
    }
    if (!raw.length) raw.push([OFF_W / 2, OFF_H / 2]);

    // 打散后再取前 count 个：等于在形状上做一次均匀随机撒点。
    // （必须洗牌——等距抽样打在「栅格扫描序」上，填充区域会留下规则的摩尔纹）
    for (var k = raw.length - 1; k > 0; k--) {
      var j = (Math.random() * (k + 1)) | 0;
      var tmp = raw[k]; raw[k] = raw[j]; raw[j] = tmp;
    }
    if (raw.length > count) raw = raw.slice(0, count);

    // 归一化坐标 → 视口坐标（等比缩放 + 居中）
    var scale = Math.min((W * 0.82) / OFF_W, (H * 0.72) / OFF_H);
    var cxv = W / 2, cyv = H / 2;
    return raw.map(function (p) {
      return {
        x: cxv + (p[0] - OFF_W / 2) * scale,
        y: cyv + (p[1] - OFF_H / 2) * scale
      };
    });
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
      out.push([
        Math.round(a[0] + (b[0] - a[0]) * t),
        Math.round(a[1] + (b[1] - a[1]) * t),
        Math.round(a[2] + (b[2] - a[2]) * t)
      ]);
    }
    return out;
  }

  /* ---------- 柔光贴图：一个颜色一张，绘制时按 size 缩放 ---------- */
  var SPR = 36, SPR_R = SPR / 2, sprites = [];
  function makeSprite(rgb) {
    var c = document.createElement("canvas");
    c.width = c.height = SPR;
    var g = c.getContext("2d");
    var head = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ",";
    var grad = g.createRadialGradient(SPR_R, SPR_R, 0, SPR_R, SPR_R, SPR_R);
    grad.addColorStop(0, head + "1)");
    grad.addColorStop(0.42, head + "1)");
    grad.addColorStop(0.68, head + "0.28)");
    grad.addColorStop(1, head + "0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, SPR, SPR);
    return c;
  }

  /* ---------- 粒子 ---------- */
  var particles = [], byBucket = [], current = null, colors = [], curDim = 0.8;
  var COUNT = 0;

  function buildCount() {
    // 预算对齐「够看」而不是「拉满」：粒子层是氛围，不是主角，
    // 千余颗柔光贴图逐帧画在低端核显上是滚动卡顿的大头
    var area = W * H;
    var n = Math.round(area / 2600);
    var cores = navigator.hardwareConcurrency || 4;
    if (W < 720) n = Math.round(n * 0.7);
    if (cores <= 4) n = Math.round(n * 0.8);
    return Math.max(220, Math.min(560, n));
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
    sprites = colors.map(makeSprite);
    curDim = SHAPES[name].dim == null ? 0.8 : SHAPES[name].dim;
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
    regroup();
  }

  /* 按 bucket 重建连续分组数组，绘制从 O(N×BUCKETS) 降到 O(N) */
  function regroup() {
    byBucket = [];
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      (byBucket[p.bucket] || (byBucket[p.bucket] = [])).push(p);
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

  function active(vh, sy) {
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
  var lastRun = 0;

  function resize() {
    // DPR 封顶 1.25：柔光贴图本身是模糊的，高 DPR 只烧填充率，看不出更清楚
    DPR = Math.min(1.25, window.devicePixelRatio || 1);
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
    regroup();
  }

  function step(dt, time) {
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
    if (!sprites.length) sprites = palette("hero").map(makeSprite);

    // 整层亮度与粒子饱满度增强：聚合成形时璀璨夺目，流光更丰富
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = (0.35 + 0.52 * form) * curDim;
    var base = 2.4 + form * 4.2;

    // 预分组数组：每桶直接遍历，不再全量 × 5 过滤
    for (var b = 0; b < BUCKETS; b++) {
      var group = byBucket[b];
      if (!group) continue;
      var img = sprites[b];
      for (var i = 0; i < group.length; i++) {
        var p = group[i];
        var s = p.size * base;
        ctx.drawImage(img, p.x - s / 2, p.y - s / 2, s, s);
      }
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    /* 30fps 闸门：星尘流动很慢，半帧率完全看不出，CPU/GPU 都省一半 */
    if (now - lastRun < 30) return;
    var gap = last ? Math.min(64, now - last) : 16.7;
    lastRun = now;
    last = now;
    var ms = gap;
    var dt = Math.min(2.4, ms / 16.667);

    var st = active(window.innerHeight, scrollTop());
    if (st.name) retarget(st.name);
    form += (st.form - form) * Math.min(1, 0.12 * dt);

    step(dt, now);
    draw();

    // 自适应降载：连续掉帧就砍粒子数（30fps 下平均帧时约 33ms，阈值放对应宽）
    frameAcc += ms; frameN++;
    if (frameN >= 60) {
      var avg = frameAcc / frameN;
      frameAcc = 0; frameN = 0;
      if (avg > 40 && COUNT > 160 && !downgraded) {
        downgraded = true;
        COUNT = Math.max(160, Math.round(COUNT * 0.6));
        particles = particles.slice(0, COUNT);
        current = null;
        regroup();
      }
    }
  }

  function start() {
    if (running) return;
    running = true;
    last = 0;
    lastRun = 0;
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
