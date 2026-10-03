/* ============================================================
   MuoniumPlayer 官网 · 交互
   纯原生，无构建步骤；直接双击 index.html 也能跑。
   ============================================================ */
(function () {
  "use strict";

  /* ---------- 滚动时导航阴影 ---------- */
  (function () {
    var nav = document.querySelector(".nav");
    if (!nav) return;
    function tick() {
      nav.classList.toggle("nav--scrolled", (window.scrollY || 0) > 8);
    }
    window.addEventListener("scroll", tick, { passive: true });
    tick();
  })();

  /* ---------- 移动端导航 ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", links.classList.contains("open"));
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") links.classList.remove("open");
    });
  }

  /* ---------- 当前页高亮 ---------- */
  var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    var href = (a.getAttribute("href") || "").toLowerCase();
    if (href === here || (here === "" && href === "index.html")) a.classList.add("active");
  });

  /* ---------- 赞助感谢榜：数据在 assets/js/sponsors.js ---------- */
  (function () {
    var box = document.getElementById("wallList");
    var list = window.MP_SPONSORS;
    // 空榜不动 DOM：HTML 里那段「还没有人上榜」的说明就是最终形态
    if (!box || !Array.isArray(list) || !list.length) return;
    function esc(s) {
      return String(s === undefined || s === null ? "" : s).replace(/[&<>"]/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
      });
    }
    function monthLabel(s) {
      var m = /^(\d{4})-(\d{1,2})/.exec(s || "");
      return m ? m[1] + " 年 " + parseInt(m[2], 10) + " 月" : esc(s);
    }
    box.innerHTML = list.map(function (s) {
      var shot = s.img
        ? '<figure class="wall-shot">' +
            '<img src="' + esc(s.img) + '" alt="' + esc(s.alt || "赞赏凭证截图") + '" loading="lazy" decoding="async" data-zoom="1">' +
            '<figcaption>赞赏凭证 · 点击放大</figcaption>' +
          '</figure>'
        : "";
      return '<article class="card wall-item" data-reveal>' +
          '<div class="wall-top">' +
            '<span class="wall-av" aria-hidden="true">' + esc(String(s.name || "?").slice(0, 1)) + '</span>' +
            '<div class="wall-id">' +
              '<div class="wall-name">' + esc(s.name) + '</div>' +
              '<div class="wall-month">' + monthLabel(s.month) + '</div>' +
            '</div>' +
          '</div>' +
          (s.note ? '<p class="wall-note">「' + esc(s.note) + '」</p>' : "") +
          shot +
        '</article>';
    }).join("");
    var tip = document.getElementById("wallEmpty");
    if (tip) tip.parentNode.removeChild(tip);
  })();

  /* ---------- 滚动进场 ---------- */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      // 同一父级内按序交错 70ms（内页首屏跟首页同拍，走 90ms），最多 6 档
      var parent = el.parentElement;
      if (parent) {
        // 老 Safari 不支持 :scope，取不到序号就退化成不交错（不影响显示）
        try {
          var idx = Array.prototype.indexOf.call(parent.querySelectorAll(":scope > [data-reveal]"), el);
          var step = (el.closest && el.closest(".sub-hero")) ? 90 : 70;
          if (idx > 0) el.style.setProperty("--d", Math.min(idx, 6) * step + "ms");
        } catch (e) { /* 忽略 */ }
      }
      io.observe(el);
    });
  } else {
    document.querySelectorAll("[data-reveal]").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 复制 ---------- */
  function copy(text, btn) {
    var done = function () {
      if (!btn) return;
      var old = btn.textContent;
      btn.textContent = "已复制";
      setTimeout(function () { btn.textContent = old; }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text, done); });
    } else { fallback(text, done); }
  }
  function fallback(text, cb) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); cb(); } catch (e) { /* 忽略 */ }
    document.body.removeChild(ta);
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy]");
    if (!btn) return;
    var sel = btn.getAttribute("data-copy");
    var src = sel ? document.querySelector(sel) : null;
    copy(src ? src.textContent.trim() : btn.getAttribute("data-copy-text") || "", btn);
  });

  /* ---------- 下载页：MC 版本 → 加载器 → 卡片 ---------- */
  // 渠道品牌图标（本地文件，不依赖外部图床）
  function ico(name) {
    return '<img class="btn-ico" src="assets/img/brands/' + name + '.png" alt="" width="32" height="32" loading="lazy" decoding="async">';
  }
  var D = window.MP_DATA;
  var mcBox = document.getElementById("mcChips");
  var ldBox = document.getElementById("loaderChips");
  var card = document.getElementById("dlCard");
  if (mcBox && ldBox && card && D) {
    var qs = new URLSearchParams(location.search);
    var state = {
      mc: qs.get("v") && D.mcList.indexOf(qs.get("v")) >= 0 ? qs.get("v") : "1.21.1",
      loader: qs.get("l") || "fabric"
    };

    function renderMc() {
      mcBox.innerHTML = "";
      D.mcList.forEach(function (mc) {
        var el = document.createElement("button");
        el.type = "button";
        el.className = "chip" + (mc === state.mc ? " on" : "");
        el.innerHTML = "Minecraft " + mc;
        el.addEventListener("click", function () {
          state.mc = mc;
          var list = D.loadersOf(mc);
          if (!list.some(function (x) { return x.loader === state.loader; })) {
            state.loader = list[0].loader;
          }
          renderMc(); renderLoader(); renderCard();
        });
        mcBox.appendChild(el);
      });
    }

    function renderLoader() {
      ldBox.innerHTML = "";
      D.loadersOf(state.mc).forEach(function (b) {
        var el = document.createElement("button");
        el.type = "button";
        el.className = "chip" + (b.loader === state.loader ? " on" : "");
        el.innerHTML = b.loaderName + '<small>Java ' + b.java + '</small>';
        el.addEventListener("click", function () {
          state.loader = b.loader; renderLoader(); renderCard();
        });
        ldBox.appendChild(el);
      });
    }

    function renderCard() {
      var b = D.get(state.mc, state.loader);
      if (!b) { card.innerHTML = ""; return; }
      var req = b.requires.map(function (r) {
        var txt = r.name + (r.min ? " " + r.min : "");
        return r.url
          ? '<a class="lk" href="' + r.url + '" target="_blank" rel="noopener">' + txt + '</a>'
          : '<span>' + txt + '</span>';
      }).join('');

      card.innerHTML =
        '<div class="dl-line">' +
          '<a class="btn btn-primary" href="' + b.url + '" target="_blank" rel="noopener">' +
            ico("mcmod") + '进 MC 百科取包 <span class="ar">→</span></a>' +
          '<code class="dl-file" id="dlFile">' + b.file + '</code>' +
          '<button class="copy-btn" type="button" data-copy="#dlFile">复制文件名</button>' +
        '</div>' +
        '<div class="pills">' +
          '<span class="pill">Minecraft ' + b.mc + '</span>' +
          '<span class="pill">' + b.loaderName + '</span>' +
          '<span class="pill">Java ' + b.java + '</span>' +
          '<span class="pill">' + b.size + '</span>' +
          '<span class="pill">Windows x64</span>' +
          '<span class="pill">纯客户端 · 服务器不用装</span>' +
        '</div>' +
        '<div class="dl-line">' +
          '<span class="lb">镜像</span>' +
          '<a class="btn btn-ghost btn-sm" href="https://pan.xunlei.com/s/VP0Cn_N7KwlvOXqeCY-Td3G5A1?pwd=mfhp#" target="_blank" rel="noopener">' + ico("xunlei") + '迅雷网盘</a>' +
          '<a class="btn btn-ghost btn-sm" href="https://pan.baidu.com/s/5sHxOzLDNkoFuY-Brygkd_g" target="_blank" rel="noopener">' + ico("baidu-pan") + '百度网盘</a>' +
          '<a class="btn btn-ghost btn-sm" href="https://pan.quark.cn/s/8b69a95da26c" target="_blank" rel="noopener">' + ico("quark") + '夸克网盘</a>' +
          '<button class="copy-btn" type="button" data-copy="" data-copy-text="mfhp">迅雷提取码 mfhp</button>' +
          '<span class="dl-hint">主发在 MC 百科，三个网盘是镜像，四个地方同一份 jar</span>' +
        '</div>' +
        '<div class="dl-block">' +
          '<div class="lb">必须的前置</div>' +
          '<div class="dl-reqs">' + req + '</div>' +
          '<div class="dl-hint">Kotlin 前置不再随 Mod 打包 —— 缺任意一项的表现是游戏直接启动失败。</div>' +
        '</div>' +
        '<div class="dl-block">' +
          '<div class="lb">装法</div>' +
          '<div class="dl-how">把 jar 丢进 <code>.minecraft/mods/</code>，启动游戏跟着设置向导走，' +
            '进游戏按 <kbd>右 Shift</kbd> 打开播放器。主 Mod 是纯客户端的，联机时对面只要有房间组件，不用求服主 —— ' +
            '<a class="lk" href="docs.html#getting-started">完整安装与上手</a></div>' +
        '</div>';
    }

    renderMc(); renderLoader(); renderCard();
  }

  /* ---------- 文档页：目录高亮 ---------- */
  var docNav = document.querySelector(".doc-nav");
  if (docNav) {
    var items = Array.prototype.slice.call(docNav.querySelectorAll("a[href^='#']"));
    var targets = items.map(function (a) { return document.getElementById(a.hash.slice(1)); });
    if ("IntersectionObserver" in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          items.forEach(function (a, i) {
            a.classList.toggle("on", targets[i] === en.target);
          });
        });
      }, { rootMargin: "-20% 0px -70% 0px" });
      targets.forEach(function (t) { if (t) spy.observe(t); });
    }
    docNav.addEventListener("click", function (e) {
      if (e.target.tagName !== "A") return;
      items.forEach(function (a) { a.classList.remove("on"); });
      e.target.classList.add("on");
    });
  }

  /* ---------- 减少动效偏好 ---------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Hero：拆解入场（90ms 交错） ---------- */
  (function () {
    var hero = document.querySelector(".hero");
    if (!hero) return;
    var items = hero.querySelectorAll(".eyebrow, h1, p.lead, .hero-type, .hero-cta, .hero-facts, .mock");
    if (reduceMotion) return;
    items.forEach(function (el, i) {
      el.style.setProperty("--d", (i * 90) + "ms");
      el.classList.add("hero-in");
    });
    var mock = hero.querySelector(".mock");
    if (mock) {
      setTimeout(function () {
        mock.classList.remove("hero-in");   // 交给 floaty 接管，避免 animation 属性打架
        mock.classList.add("floaty");
      }, 720 + items.length * 90);
    }
  })();

  /* ---------- 数字滚动 ---------- */
  (function () {
    var nums = document.querySelectorAll("[data-count]");
    if (!nums.length) return;
    function run(el) {
      var target = parseFloat(el.getAttribute("data-count"));
      if (isNaN(target)) return;
      if (reduceMotion) { el.textContent = target; return; }
      var t0 = performance.now(), dur = 1100;
      (function tick(now) {
        var p = Math.min(1, (now - t0) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * e);
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.4 });
      nums.forEach(function (n) { io.observe(n); });
    } else { nums.forEach(run); }
  })();

  /* ---------- 指针光晕（rAF 节流，只写 CSS 变量） ---------- */
  (function () {
    if (reduceMotion || !window.matchMedia("(hover:hover)").matches) return;
    var sel = ".card, .mtx .v, .style-tile, .shot";
    var queued = false, el = null, mx = 0, my = 0;
    document.addEventListener("pointermove", function (e) {
      var hit = e.target && e.target.closest ? e.target.closest(sel) : null;
      if (!hit) return;
      el = hit; mx = e.clientX; my = e.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        if (!el) return;
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (((mx - r.left) / r.width) * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (((my - r.top) / r.height) * 100).toFixed(1) + "%");
      });
    }, { passive: true });
  })();

  /* ---------- 打字机：data-type="词 A|词 B" ---------- */
  (function () {
    var nodes = document.querySelectorAll("[data-type]");
    if (!nodes.length) return;
    nodes.forEach(function (el) {
      var words = (el.getAttribute("data-type") || "").split("|").filter(function (w) { return w.trim(); });
      var host = el.parentNode;
      var caret = host.querySelector ? host.querySelector(".tw-caret") : null;
      if (words.length < 2) return;
      /* 减少动效：留静态整句（第一个词已在 HTML 里），把光标撤掉 */
      if (reduceMotion) { if (caret) host.removeChild(caret); return; }
      var i = 0, n = 0, deleting = false, timer = null;
      function step() {
        var w = words[i];
        n += deleting ? -1 : 1;
        el.textContent = w.slice(0, n);
        var wait;
        if (!deleting && n === w.length) { deleting = true; wait = 1900; }
        else if (deleting && n === 0) { deleting = false; i = (i + 1) % words.length; wait = 380; }
        else { wait = deleting ? 34 : 78; }
        timer = setTimeout(step, wait);
      }
      function start() {
        if (timer) return;
        n = 0; deleting = false;
        el.textContent = "";
        step();
      }
      function stop() { if (timer) { clearTimeout(timer); timer = null; } }
      start();
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) stop(); else start();
      });
    });
  })();

  /* ---------- 歌词样式舞台：点切 + 轮播（首页十种全屏歌词） ---------- */
  (function () {
    var stage = document.getElementById("lxStage");
    if (!stage) return;
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-lx-tab]"));
    var dots = document.getElementById("lxDots");
    var playBtn = document.querySelector("[data-lx-play]");
    if (!tabs.length) return;
    var idx = 0, timer = null, hold = 0, playing = !reduceMotion;

    if (dots) {
      dots.innerHTML = tabs.map(function (t, i) {
        return "<b" + (i === 0 ? ' class="on"' : "") + "></b>";
      }).join("");
    }

    function show(i) {
      idx = (i + tabs.length) % tabs.length;
      stage.setAttribute("data-lx", tabs[idx].getAttribute("data-lx-tab"));
      tabs.forEach(function (t, k) {
        t.classList.toggle("on", k === idx);
        t.setAttribute("aria-pressed", k === idx ? "true" : "false");
      });
      if (dots) {
        Array.prototype.forEach.call(dots.children, function (d, k) {
          d.classList.toggle("on", k === idx);
        });
      }
    }
    function halt() { if (timer) { clearInterval(timer); timer = null; } }
    function resume() {
      halt();
      if (playing && !hold && !document.hidden) timer = setInterval(function () { show(idx + 1); }, 4600);
    }
    function syncBtn() { if (playBtn) playBtn.textContent = playing ? "暂停轮播" : "开始轮播"; }

    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(i); resume(); });
    });
    /* 手停在舞台上就暂停，让人把这一种看完 */
    stage.addEventListener("mouseenter", function () { hold = 1; halt(); });
    stage.addEventListener("mouseleave", function () { hold = 0; resume(); });
    if (playBtn) {
      playBtn.addEventListener("click", function () { playing = !playing; syncBtn(); resume(); });
    }
    document.addEventListener("visibilitychange", resume);
    syncBtn();
    resume();
  })();

  /* ---------- 灵动岛演示台（首页）：7 种样式 × 11 类事件 ---------- */
  (function () {
    var bar = document.getElementById("islBar");
    var scene = document.querySelector(".isl-scene");
    if (!bar) return;
    var STYLES = [
      ["capsule", "经典胶囊"], ["glass", "通透玻璃"], ["compact", "紧凑状态"], ["card", "浮层卡片"],
      ["notice", "系统通知"], ["focus", "音乐聚焦"], ["liquid", "液态玻璃"]
    ];
    var EVENTS = [
      { i: "↓", t: "正在下载", s: "起风了 · FLAC", m: "62% · 3.4 MB/s", p: 62 },
      { i: "▶", t: "正在播放", s: "起风了 · 买辣椒也用券", m: "01:12 / 05:26", p: 22 },
      { i: "♪", t: "音质已切换", s: "超清母带 → 无损 FLAC", m: "2.1 MB/s", p: null },
      { i: "◐", t: "主题已切换", s: "极光海 · 全套 15 套", m: "1 / 15", p: null },
      { i: "◉", t: "音量", s: "右 Alt + 滚轮调", m: "78%", p: 78 },
      { i: "✓", t: "导入歌单成功", s: "网易云 · 132 首", m: "仅存引用", p: null },
      { i: "⇄", t: "音频转码", s: "OGG → 可播放流", m: "3.1s", p: 44 },
      { i: "!", t: "播放失败", s: "该音源在当前区域不可用", m: "已记入日志", p: null },
      { i: "@", t: "账号已登录", s: "网易云 · 扫码", m: "凭据留在本机", p: null },
      { i: "⟳", t: "最近播放已同步", s: "3 台设备", m: "刚刚", p: null },
      { i: "◎", t: "一起听", s: "房间 4 人 · 房主在播", m: "延迟 38ms", p: null }
    ];
    var sBox = document.getElementById("islStyles");
    var eBox = document.getElementById("islEvents");
    var playBtn = document.querySelector("[data-isl-play]");
    var mergeBtn = document.querySelector("[data-isl-merge]");
    var player = document.getElementById("islPlayer");
    var parts = {
      ico: document.getElementById("islIco"), t: document.getElementById("islT"),
      s: document.getElementById("islS"), m: document.getElementById("islM"),
      p: document.getElementById("islP")
    };
    var ev = 0, timer = null, hold = 0, playing = !reduceMotion;

    function label(x) { return Array.isArray(x) ? x[1] : x.t; }
    function chips(box, items, onPick) {
      if (!box) return [];
      box.innerHTML = items.map(function (x, i) {
        return '<button class="chip' + (i === 0 ? " on" : "") + '" type="button">' + label(x) + "</button>";
      }).join("");
      return Array.prototype.slice.call(box.children).map(function (el, i) {
        el.addEventListener("click", function () { onPick(i, el); });
        return el;
      });
    }
    function mark(list, el) {
      list.forEach(function (c) { c.classList.toggle("on", c === el); });
    }
    function paint() {
      var e = EVENTS[ev];
      parts.ico.textContent = e.i;
      parts.t.textContent = e.t;
      parts.s.textContent = e.s;
      parts.m.textContent = e.m;
      parts.p.style.width = (e.p === null ? 0 : e.p) + "%";
      parts.p.parentNode.style.display = e.p === null ? "none" : "";
    }
    /* 收起 → 换内容 → 展开，模拟真事件弹出来的那一下 */
    function flash(i) {
      ev = (i + EVENTS.length) % EVENTS.length;
      bar.setAttribute("data-open", "0");
      setTimeout(function () {
        paint();
        bar.setAttribute("data-open", "1");
        bar.classList.remove("bump");
        void bar.offsetWidth;
        bar.classList.add("bump");
        mark(eChips, eChips[ev]);
      }, reduceMotion ? 0 : 420);
    }
    function halt() { if (timer) { clearInterval(timer); timer = null; } }
    function resume() {
      halt();
      if (playing && !hold && !document.hidden) timer = setInterval(function () { flash(ev + 1); }, 3600);
    }
    var sChips = chips(sBox, STYLES, function (i, el) {
      mark(sChips, el);
      bar.setAttribute("data-st", STYLES[i][0]);
      bar.setAttribute("data-open", "1");
    });
    var eChips = chips(eBox, EVENTS, function (i, el) { flash(i); resume(); });
    if (playBtn) {
      playBtn.addEventListener("click", function () {
        playing = !playing;
        playBtn.textContent = playing ? "暂停轮播" : "开始轮播";
        resume();
      });
      playBtn.textContent = playing ? "暂停轮播" : "开始轮播";
    }
    /* 播放器收起 → 连续动画合进岛，再给一记撞击反馈 */
    if (mergeBtn && player) {
      mergeBtn.addEventListener("click", function () {
        player.classList.add("fly");
        setTimeout(function () {
          bar.setAttribute("data-open", "1");
          bar.classList.remove("bump");
          void bar.offsetWidth;
          bar.classList.add("bump");
        }, 520);
        setTimeout(function () { player.classList.remove("fly"); }, 1900);
      });
    }
    if (scene) {
      scene.addEventListener("mouseenter", function () { hold = 1; halt(); });
      scene.addEventListener("mouseleave", function () { hold = 0; resume(); });
    }
    document.addEventListener("visibilitychange", resume);
    paint();
    resume();
  })();

  /* ---------- 磁吸悬停：data-mag 与全站主按钮，位移上限 6px / 5px ---------- */
  (function () {
    var els = document.querySelectorAll("[data-mag], .btn-primary");
    if (!els.length || reduceMotion) return;
    if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    /* translate 是独立属性，老 Safari 不支持就不吸，按钮行为完全不变 */
    if (!(window.CSS && CSS.supports && CSS.supports("translate", "2px 2px"))) return;
    els.forEach(function (el) {
      var raf = null, tx = 0, ty = 0;
      function flush() {
        raf = null;
        el.style.setProperty("--magx", tx.toFixed(1) + "px");
        el.style.setProperty("--magy", ty.toFixed(1) + "px");
      }
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        tx = Math.max(-6, Math.min(6, (e.clientX - r.left - r.width / 2) * 0.22));
        ty = Math.max(-5, Math.min(5, (e.clientY - r.top - r.height / 2) * 0.3));
        if (!raf) raf = requestAnimationFrame(flush);
      }, { passive: true });
      el.addEventListener("pointerleave", function () {
        tx = 0; ty = 0;
        if (raf) cancelAnimationFrame(raf);
        flush();
      });
    });
  })();

  /* ---------- 导航滚动进度 ---------- */
  (function () {
    var nav = document.querySelector(".nav");
    if (!nav) return;
    var ticking = false;
    function upd() {
      ticking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? (window.scrollY / max) * 100 : 0;
      nav.style.setProperty("--sp", p.toFixed(2) + "%");
    }
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(upd);
    }, { passive: true });
    upd();
  })();

  /* ---------- Hero 滚动字轮换 ---------- */
  var rotor = document.getElementById("rotor");
  if (rotor) {
    var ROTOR_WORDS = ["音乐播放器", "逐字歌词引擎", "灵动岛通知", "一起听房间", "桌面歌词"];
    var rotorView = rotor.querySelector(".rotor-view");
    var rotorSizer = rotor.querySelector(".rotor-sizer");
    var rotorSay = rotor.querySelector("[data-rotor-say]");
    var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var ri = 0, rotorTimer = null, rotorWidths = null;

    function currentItem() { return rotorView.querySelector(".is-cur"); }

    // 量尺统一量一遍每个词的宽度，宽度缓动靠显式 px 值驱动
    function measureAll() {
      rotorWidths = ROTOR_WORDS.map(function (w) {
        rotorSizer.textContent = w;
        return rotorSizer.offsetWidth;
      });
    }

    function showWord(next, animate) {
      var text = ROTOR_WORDS[next];
      rotorSizer.textContent = text;
      if (rotorSay) rotorSay.textContent = text;
      if (!reduceMotion && rotorWidths) rotor.style.width = rotorWidths[next] + "px";

      var cur = currentItem();
      if (reduceMotion || !animate || !cur) {
        if (cur) cur.textContent = text;      // 纯换字，不移动
        return;
      }
      cur.classList.remove("is-cur");
      cur.classList.add("is-out");            // 旧字上滑出
      var nw = document.createElement("span");
      nw.className = "rotor-item is-in";      // 新字上滑入
      nw.textContent = text;
      rotorView.appendChild(nw);
      setTimeout(function () {
        if (cur.parentNode) cur.parentNode.removeChild(cur);
        nw.classList.remove("is-in");
        nw.classList.add("is-cur");
      }, 640);
    }

    function tick() { ri = (ri + 1) % ROTOR_WORDS.length; showWord(ri, true); }
    function start() { if (!rotorTimer) rotorTimer = setInterval(tick, 2800); }
    function stop() { if (rotorTimer) { clearInterval(rotorTimer); rotorTimer = null; } }

    measureAll();
    if (!reduceMotion) {
      rotorSizer.textContent = ROTOR_WORDS[0];
      rotor.style.width = rotorWidths[0] + "px";
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });
    start();
  }

  /* ---------- 首页播放器视窗切换 (液态透镜 / Win11 SMTC / Automix) ---------- */
  (function () {
    var tabs = document.querySelectorAll("[data-mock-mode]");
    var views = {
      lens: document.getElementById("mockViewLens"),
      smtc: document.getElementById("mockViewSmtc"),
      automix: document.getElementById("mockViewAutomix")
    };
    var islandTxt = document.getElementById("mockIslandTxt");
    if (!tabs.length || !views.lens) return;

    var modeTexts = {
      lens: "正在播放 · 起风了 (FLAC 192kHz/24bit)",
      smtc: "Win11 SMTC 广播 · 双向同步已对齐 1ms",
      automix: "AutoCue 探测中 · 寻找能量洼地与切点对"
    };

    function setMode(mode) {
      tabs.forEach(function (tab) {
        var isCur = tab.getAttribute("data-mock-mode") === mode;
        tab.classList.toggle("on", isCur);
        tab.setAttribute("aria-selected", isCur ? "true" : "false");
      });
      Object.keys(views).forEach(function (k) {
        if (views[k]) views[k].classList.toggle("on", k === mode);
      });
      if (islandTxt && modeTexts[mode]) {
        islandTxt.textContent = modeTexts[mode];
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        setMode(tab.getAttribute("data-mock-mode"));
      });
    });

    // SMTC 视窗内播放/暂停交互按钮
    var smtcPlayBtn = document.querySelector(".smtc-play");
    if (smtcPlayBtn) {
      var isPlaying = true;
      smtcPlayBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        isPlaying = !isPlaying;
        smtcPlayBtn.textContent = isPlaying ? "⏸" : "▶";
        if (islandTxt) {
          islandTxt.textContent = isPlaying
            ? "Win11 SMTC 广播 · 双向同步已对齐 1ms"
            : "Win11 SMTC 广播 · 游戏内已由系统浮层暂停";
        }
      });
    }
  })();

  /* ---------- 一起听代解析 L0~L3 节点交互 ---------- */
  (function () {
    var nodes = document.querySelectorAll(".resolver-node");
    var statusDetail = document.querySelector(".status-detail");
    if (!nodes.length || !statusDetail) return;

    var nodeExplanations = {
      "0": "L0 原链直发：点歌者本机直通源直链，免费歌曲秒开出声，耗时约 8ms",
      "1": "L1 VIP 代解析：房间内会员玩家自动响应抢单，上传临时直链，Cookie 绝不上交",
      "2": "L2 LX 脚本层：Rhino 独立沙箱隔离运行社区自定义脚本，按渠道覆盖数智能排序",
      "3": "L3 跨源终极救援：网易云下架时毫秒级跨源到 QQ/酷狗/B站/YouTube Music 替补出声"
    };

    nodes.forEach(function (node) {
      node.style.cursor = "pointer";
      node.addEventListener("click", function () {
        nodes.forEach(function (n) { n.classList.remove("on"); });
        node.classList.add("on");
        var step = node.getAttribute("data-step");
        if (nodeExplanations[step]) {
          statusDetail.textContent = nodeExplanations[step];
        }
      });
    });
  })();

  /* ---------- 画廊：轻灯箱 ---------- */
  var lightbox = document.createElement("div");
  lightbox.className = "lightbox hidden";
  lightbox.innerHTML = '<img alt="">';
  document.body.appendChild(lightbox);
  lightbox.addEventListener("click", function () { lightbox.classList.add("hidden"); });
  document.querySelectorAll("[data-zoom]").forEach(function (img) {
    img.style.cursor = "zoom-in";
    img.addEventListener("click", function () {
      lightbox.querySelector("img").src = img.src;
      lightbox.classList.remove("hidden");
    });
  });
})();


