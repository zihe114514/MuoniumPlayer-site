/* ============================================================
   MuoniumPlayer 官网 · 交互（重构版）
   只保留功能性交互：导航、下载舱、进场、复制、灯箱。
   零依赖、零构建，双击 index.html 也能跑。
   ============================================================ */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 页面切换 ---------- */
  var leaving = false;
  if (!reduce) document.body.classList.add("page-enter");
  window.addEventListener("pageshow", function (e) {
    leaving = false;
    document.body.classList.remove("page-leaving");
    if (e.persisted && !reduce) {
      document.body.classList.remove("page-enter");
      requestAnimationFrame(function () { document.body.classList.add("page-enter"); });
    }
  });
  function navigate(href) {
    if (reduce) { window.location.assign(href); return; }
    if (leaving) return;
    leaving = true;
    document.body.classList.remove("page-enter");
    document.body.classList.add("page-leaving");
    window.setTimeout(function () { window.location.assign(href); }, 165);
  }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var link = e.target.closest && e.target.closest("a[href]");
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    var url = new URL(link.href, window.location.href);
    if (!/^https?:$/.test(url.protocol) || url.origin !== window.location.origin || (url.pathname === window.location.pathname && url.search === window.location.search)) return;
    e.preventDefault();
    navigate(url.href);
  });
  window.MPNavigate = navigate;
  window.addEventListener("pagehide", function () { document.body.classList.remove("page-leaving"); });

  /* ---------- 导航滚动阴影 ---------- */
  var nav = document.querySelector(".nav");
  if (nav) {
    var tick = function () { nav.classList.toggle("scrolled", (window.scrollY || 0) > 8); };
    window.addEventListener("scroll", tick, { passive: true });
    tick();
  }

  /* ---------- 移动端菜单 ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- 当前页高亮 ---------- */
  var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    var href = (a.getAttribute("href") || "").toLowerCase();
    if (href === here || (here === "" && href === "index.html")) {
      a.classList.add("is-cur");
      a.setAttribute("aria-current", "page");
    }
  });

  /* ---------- 文档页滚动定位（索引高亮跟随） ---------- */
  (function () {
    var navBox = document.querySelector(".doc-nav");
    if (!navBox) return;
    var links = Array.prototype.slice.call(navBox.querySelectorAll('a[href^="#"]'));
    if (!links.length) return;
    var map = {};
    links.forEach(function (a) {
      var id = decodeURIComponent((a.getAttribute("href") || "").slice(1));
      var target = document.getElementById(id);
      if (target) map[id] = { link: a, el: target };
    });
    var ids = Object.keys(map);
    if (!ids.length) return;
    /* 每个 h3 锚点归属其所在 doc-page（文章级），滚动时高亮对应索引项 */
    var sectionOf = {};
    ids.forEach(function (id) {
      var el = map[id].el;
      var page = el.classList && el.classList.contains("doc-page") ? el : el.closest(".doc-page");
      sectionOf[id] = page ? page.id : id;
    });
    var current = null;

    function setActive(id) {
      if (current === id) return;
      current = id;
      links.forEach(function (a) { a.classList.remove("on"); a.removeAttribute("aria-current"); });
      if (id && map[id]) {
        map[id].link.classList.add("on");
        map[id].link.setAttribute("aria-current", "true");
        var box = navBox.getBoundingClientRect();
        var r = map[id].link.getBoundingClientRect();
        if (r.top < box.top + 8 || r.bottom > box.bottom - 8) {
          navBox.scrollTop += r.top - box.top - box.height / 2 + r.height / 2;
        }
      }
    }

    function pick() {
      if (leaving) return;
      var line = (window.scrollY || 0) + (window.innerHeight || 800) * 0.28;
      var best = null;
      ids.forEach(function (id) {
        var top = map[id].el.getBoundingClientRect().top + (window.scrollY || 0);
        if (top <= line && (!best || top > best.top)) best = { id: id, top: top };
      });
      if (best) setActive(sectionOf[best.id]);
    }

    var pending = false;
    function onScroll() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; pick(); });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("load", onScroll);
    pick();

    /* 点击索引：立即高亮并平滑滚动到目标（避免中途被其它区块闪断） */
    navBox.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href^='#']");
      if (!a) return;
      var id = decodeURIComponent((a.getAttribute("href") || "").slice(1));
      var t = document.getElementById(id);
      if (!t) return;
      e.preventDefault();
      setActive(id);
      var top = t.getBoundingClientRect().top + (window.scrollY || 0) - 88;
      if (reduce) window.scrollTo(0, top);
      else window.scrollTo({ top: top, behavior: "smooth" });
      history.replaceState(null, "", "#" + id);
      setTimeout(pick, 700);
    });
  })();

  /* ---------- 进场 reveal（同组交错） ---------- */
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      var parent = el.parentElement;
      if (parent) {
        try {
          var idx = Array.prototype.indexOf.call(parent.querySelectorAll(":scope > [data-reveal]"), el);
          if (idx > 0) el.style.setProperty("--d", Math.min(idx, 6) * 80 + "ms");
        } catch (e) {}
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
      var old = btn.innerHTML;
      btn.textContent = "已复制";
      setTimeout(function () { btn.innerHTML = old; }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fb(text, done); });
    } else fb(text, done);
  }
  function fb(text, cb) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); cb(); } catch (e) {}
    document.body.removeChild(ta);
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy]");
    if (!btn) return;
    var sel = btn.getAttribute("data-copy");
    var src = sel ? document.querySelector(sel) : null;
    copy(src ? src.textContent.trim() : btn.getAttribute("data-copy-text") || "", btn);
  });

  /* ---------- 高速下载弹窗 ----------
     原高速下载资源站已停用；统一改成「赞助支持 → 进 QQ 内测群 → 群文件取包」。
     任何带 data-hs-open 的按钮都能唤起，全站只注入一份 DOM。 */
  (function () {
    var HS = {
      group: "1132205464",
      // 加群分享码（qm.qq.com/q/xxx）。拿到后填进来即可恢复「一键加群」按钮；留空则只展示群号 + 复制。
      groupUrl: "",
      groupName: "MuoniumPlayer 内测群",
      afdian: "https://afdian.com/a/xinshibaobao",
      free: "https://www.mcmod.cn/class/30544.html"
    };
    var trigger = null, modal = null, box = null, lastFocus = null;

    function build() {
      var wrap = document.createElement("div");
      wrap.className = "hs-modal";
      wrap.setAttribute("role", "dialog");
      wrap.setAttribute("aria-modal", "true");
      wrap.setAttribute("aria-labelledby", "hsTitle");
      wrap.innerHTML =
        '<div class="hs-sheet" role="document">' +
          '<button class="hs-close" type="button" aria-label="关闭" data-hs-close>' +
            '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
          '</button>' +
          '<div class="hs-head">' +
            '<span class="hs-kicker">High-speed download</span>' +
            '<h2 id="hsTitle">高速下载已迁移</h2>' +
            '<p class="hs-lead">原来的高速下载资源站已经<b>停止使用</b>。现在改由 <b>QQ 内测群</b> 分发，' +
              '同时保留免费渠道 —— 两条路都能拿到同一份 jar。</p>' +
          '</div>' +
          '<ol class="hs-steps">' +
            '<li class="hs-step">' +
              '<span class="hs-num" aria-hidden="true">1</span>' +
              '<div class="hs-step-body">' +
                '<h3>赞助支持项目 <span class="hs-tag">自愿</span></h3>' +
                '<p>爱发电为主渠道，也可以直接微信扫码；不赞助也能继续往下走。不同档位对应不同的群内权益：</p>' +
                '<ul class="tier-list">' +
                  '<li><span class="tier-amt">满 5 元</span><span class="tier-desc">可以进群，使用群内高速下载</span></li>' +
                  '<li><span class="tier-amt">满 15 元</span><span class="tier-desc">加入内测，抢先体验新版本 30 天</span></li>' +
                  '<li class="tier-top"><span class="tier-amt">满 30 元</span><span class="tier-desc">内测资格永久有效</span></li>' +
                '</ul>' +
                '<p class="tier-note">按<b>单次</b>赞助金额计，申请时<b>须带上订单号</b>，来群里找管理核对。</p>' +
                '<div class="hs-acts">' +
                  '<a class="btn btn-primary btn-sm" href="' + HS.afdian + '" target="_blank" rel="noopener noreferrer">到爱发电赞助' +
                    '<svg class="ar ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#arrow-up-right"></use></svg></a>' +
                  '<button class="btn btn-ghost btn-sm" type="button" data-hs-qr aria-expanded="false">微信扫码赞助</button>' +
                '</div>' +
                '<figure class="hs-qr" hidden>' +
                  '<img src="assets/img/sponsor-qr.jpg" alt="心事抱抱 的微信赞赏码" width="230" height="230" decoding="async" data-zoom>' +
                  '<figcaption>微信赞赏码 · 点击图片放大</figcaption>' +
                '</figure>' +
              '</div>' +
            '</li>' +
            '<li class="hs-step">' +
              '<span class="hs-num" aria-hidden="true">2</span>' +
              '<div class="hs-step-body">' +
                '<h3>加入 QQ 内测群</h3>' +
                '<p>' + HS.groupName + ' —— 高速包与新版本、热修都先在群里发。' +
                  '在 QQ 里搜群号，<b>申请时带上赞助订单号</b>，管理核对后放行。</p>' +
                '<div class="hs-group">' +
                  '<span class="hs-group-no">' + HS.group + '</span>' +
                  '<span class="hs-group-lab">群号</span>' +
                '</div>' +
                '<div class="hs-acts">' +
                  (HS.groupUrl
                    ? '<a class="btn btn-primary btn-sm" href="' + HS.groupUrl + '" target="_blank" rel="noopener noreferrer">一键加群' +
                        '<svg class="ar ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#arrow-right"></use></svg></a>'
                    : '') +
                  '<button class="btn ' + (HS.groupUrl ? 'btn-ghost' : 'btn-primary') + ' btn-sm" type="button" data-copy="" data-copy-text="' + HS.group + '">' +
                    '<svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#copy"></use></svg> 复制群号</button>' +
                '</div>' +
              '</div>' +
            '</li>' +
            '<li class="hs-step">' +
              '<span class="hs-num" aria-hidden="true">3</span>' +
              '<div class="hs-step-body">' +
                '<h3>在群文件里取包</h3>' +
                '<p>进群后打开群文件，按你环境对应的文件名下载 —— ' +
                  '认准文件名里的 <b class="mono">MC 版本</b> 与 <b class="mono">加载器</b>，' +
                  '下载页的支持矩阵可以对照。</p>' +
                '<p class="hs-tip">整包下完再放进 <code class="fname">.minecraft/mods/</code>；Fabric 侧装好 Fabric API，Forge / NeoForge 无需额外前置。</p>' +
              '</div>' +
            '</li>' +
          '</ol>' +
          '<div class="hs-foot">' +
            '<p>不想赞助？<a href="' + HS.free + '" target="_blank" rel="noopener noreferrer">MC 百科</a>与下方三个网盘是同一份文件，永久免费。</p>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-hs-close>知道了</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(wrap);
      return wrap;
    }

    function focusables(root) {
      return Array.prototype.filter.call(
        root.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])'),
        function (el) { return el.offsetParent !== null || el === document.activeElement; }
      );
    }

    function open(triggerEl) {
      if (!modal) modal = build();
      box = modal.querySelector(".hs-sheet");
      lastFocus = triggerEl || document.activeElement;
      modal.classList.add("open");
      document.body.classList.add("hs-lock");
      var first = modal.querySelector(".hs-close");
      if (first) first.focus();
    }

    function close() {
      if (!modal || !modal.classList.contains("open")) return;
      modal.classList.remove("open");
      document.body.classList.remove("hs-lock");
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-hs-open]");
      if (t) { e.preventDefault(); open(t); return; }
      if (!modal) return;
      if (e.target.closest("[data-hs-close]")) { close(); return; }
      if (e.target === modal) { close(); return; }
      var qrBtn = e.target.closest("[data-hs-qr]");
      if (qrBtn) {
        var fig = box.querySelector(".hs-qr");
        var show = fig.hasAttribute("hidden");
        if (show) fig.removeAttribute("hidden"); else fig.setAttribute("hidden", "");
        qrBtn.setAttribute("aria-expanded", show ? "true" : "false");
      }
    });

    document.addEventListener("keydown", function (e) {
      if (!modal || !modal.classList.contains("open")) return;
      if (e.key === "Escape") { close(); return; }
      if (e.key !== "Tab") return;
      var list = focusables(box);
      if (!list.length) return;
      var first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  })();

  /* ---------- 灯箱 ---------- */
  var lb = document.querySelector(".lightbox");
  if (!lb) {
    lb = document.createElement("div");
    lb.className = "lightbox";
    lb.innerHTML = '<img alt="">';
    document.body.appendChild(lb);
  }
  var lbImg = lb.querySelector("img");
  lb.addEventListener("click", function () { lb.classList.remove("open"); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") lb.classList.remove("open");
  });
  document.addEventListener("click", function (e) {
    var img = e.target.closest("[data-zoom]");
    if (!img) return;
    lbImg.src = img.currentSrc || img.src;
    lb.classList.add("open");
  });

  /* ---------- Hero 文字滚动轮换 ---------- */
  (function () {
    var rotor = document.getElementById("rotor");
    if (!rotor) return;
    var WORDS = ["网易云", "QQ 音乐", "汽水音乐", "Spotify", "YouTube Music"];
    var view = rotor.querySelector(".rotor-view");
    var sizer = rotor.querySelector(".rotor-sizer");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var i = 0, timer = null, widths = null;

    function measure() {
      widths = WORDS.map(function (w) { sizer.textContent = w; return sizer.offsetWidth; });
    }
    function show(next, animate) {
      var text = WORDS[next];
      sizer.textContent = text;
      if (!reduce && widths) rotor.style.width = widths[next] + "px";
      var cur = view.querySelector(".is-cur");
      if (reduce || !animate || !cur) {
        if (cur) cur.textContent = text;
        return;
      }
      cur.classList.remove("is-cur"); cur.classList.add("is-out");
      var nw = document.createElement("span");
      nw.className = "rotor-item is-in";
      nw.textContent = text;
      view.appendChild(nw);
      setTimeout(function () {
        if (cur.parentNode) cur.parentNode.removeChild(cur);
        nw.classList.remove("is-in"); nw.classList.add("is-cur");
      }, 640);
    }
    function tick() { i = (i + 1) % WORDS.length; show(i, true); }
    function start() { if (!timer) timer = setInterval(tick, 2600); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    measure();
    if (!reduce) {
      sizer.textContent = WORDS[0];
      rotor.style.width = widths[0] + "px";
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });
    start();
  })();

  /* ---------- 下载舱（首页 + 下载页共用） ---------- */
  var D = window.MP_DATA;
  var mcBox = document.getElementById("mcChips");
  var ldBox = document.getElementById("loaderChips");
  var card  = document.getElementById("dlCard");
  var fileEl = document.getElementById("dockFile");
  var javaEl = document.getElementById("dockJava");
  var dlLink = document.getElementById("dockDownload");
  if (D && mcBox && ldBox) {
    var qs = new URLSearchParams(location.search);
    var state = {
      mc: qs.get("v") && D.mcList.indexOf(qs.get("v")) >= 0 ? qs.get("v") : "1.21.1",
      loader: qs.get("l") || "fabric"
    };

    function renderMc() {
      mcBox.innerHTML = "";
      D.mcList.forEach(function (mc) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "vchip" + (mc === state.mc ? " on" : "");
        b.textContent = mc;
        b.addEventListener("click", function () {
          state.mc = mc;
          var list = D.loadersOf(mc);
          if (!list.some(function (x) { return x.loader === state.loader; })) state.loader = list[0].loader;
          renderMc(); renderLoader(); renderCard();
        });
        mcBox.appendChild(b);
      });
    }
    function renderLoader() {
      ldBox.innerHTML = "";
      D.loadersOf(state.mc).forEach(function (x) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "vchip" + (x.loader === state.loader ? " on" : "");
        b.textContent = x.loaderName;
        b.addEventListener("click", function () {
          state.loader = x.loader; renderLoader(); renderCard();
        });
        ldBox.appendChild(b);
      });
    }
    function renderCard() {
      var b = D.get(state.mc, state.loader);
      if (!b) return;
      if (fileEl) fileEl.innerHTML = "MuoniumPlayer-<b>" + b.mc + "</b>-<b>" + b.loader + "</b>-" + D.version + ".jar";
      if (javaEl) javaEl.textContent = b.java;
      if (dlLink) dlLink.href = card ? b.url : ("download.html?v=" + b.mc + "&l=" + b.loader);
      if (card) {
        var req = b.requires.map(function (r) {
          var t = r.name + (r.min ? " " + r.min : "");
          return r.url ? '<a class="pill" href="' + r.url + '" target="_blank" rel="noopener">' + t + '</a>' : '<span class="pill">' + t + '</span>';
        }).join("");
        card.innerHTML =
          '<div class="dock-row"><div class="dock-lab">必须的前置</div><div class="vchips">' + req + '</div></div>' +
          '<div class="dock-row"><div class="dock-lab">文件名</div>' +
            '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
            '<code class="dock-file">' + b.file + '</code>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-copy="#dlFileName"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#copy"></use></svg> 复制文件名</button>' +
            '</div></div>';
        var code = card.querySelector("code.dock-file");
        if (code) code.id = "dlFileName";
      }
    }
    renderMc(); renderLoader(); renderCard();
  }
})();
