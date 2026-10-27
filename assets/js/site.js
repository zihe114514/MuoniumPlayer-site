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
