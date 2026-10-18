/* ============================================================
   MuoniumPlayer 官网 · 交互（重构版）
   只保留功能性交互：导航、下载舱、进场、复制、灯箱。
   零依赖、零构建，双击 index.html 也能跑。
   ============================================================ */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
      if (e.target.tagName === "A") links.classList.remove("open");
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
      var old = btn.textContent;
      btn.textContent = "已复制";
      setTimeout(function () { btn.textContent = old; }, 1400);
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
            '<button class="btn btn-ghost btn-sm" type="button" data-copy="#dlFileName">复制文件名</button>' +
            '</div></div>';
        var code = card.querySelector("code.dock-file");
        if (code) code.id = "dlFileName";
      }
    }
    renderMc(); renderLoader(); renderCard();
  }
})();
