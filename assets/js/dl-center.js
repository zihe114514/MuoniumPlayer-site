/* ============================================================
   MuoniumPlayer 官网 · 下载中心（下拉选择器 + 文件列表 + 发布说明）
   数据源 assets/js/data.js（window.MP_DATA）
   ============================================================ */
(function () {
  "use strict";
  var D = window.MP_DATA;
  if (!D) return;

  var qs = new URLSearchParams(location.search);
  var state = {
    mc: qs.get("v") && D.mcList.indexOf(qs.get("v")) >= 0 ? qs.get("v") : "1.21.1",
    loader: qs.get("l") || "fabric"
  };
  if (!D.loadersOf(state.mc).some(function (x) { return x.loader === state.loader; })) {
    state.loader = D.loadersOf(state.mc)[0].loader;
  }

  var SIZE = { fabric: "约 15 MB", forge: "约 12 MB", neoforge: "约 12 MB" };

  /* ---------- 下拉选择器 ---------- */
  function setupSelect(id, getItems, current, label, onPick) {
    var wrap = document.getElementById(id);
    if (!wrap) return;
    var btn = wrap.querySelector(".sel-btn");
    var val = wrap.querySelector(".sel-val");
    var menu = wrap.querySelector(".sel-menu");
    function renderMenu() {
      menu.innerHTML = "";
      getItems().forEach(function (it) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("role", "option");
        b.className = it.value === current() ? "on" : "";
        b.textContent = it.label;
        b.addEventListener("click", function () {
          onPick(it.value);
          wrap.classList.remove("open");
          btn.setAttribute("aria-expanded", "false");
        });
        menu.appendChild(b);
      });
    }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = wrap.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) renderMenu();
    });
    document.addEventListener("click", function () {
      wrap.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    });
    wrap._sync = function () { val.textContent = label(); };
  }

  var mcWrap = document.getElementById("selMc");
  var ldWrap = document.getElementById("selLoader");
  var curBuild = function () { return D.get(state.mc, state.loader); };

  if (mcWrap && ldWrap) {
    setupSelect("selMc",
      function () { return D.mcList.map(function (m) { return { value: m, label: "Minecraft " + m }; }); },
      function () { return state.mc; },
      function () { return "Minecraft " + state.mc; },
      function (v) {
        state.mc = v;
        var list = D.loadersOf(v);
        if (!list.some(function (x) { return x.loader === state.loader; })) state.loader = list[0].loader;
        render();
      });
    setupSelect("selLoader",
      function () {
        return D.loadersOf(state.mc).map(function (x) {
          return { value: x.loader, label: x.loaderName + " · Java " + x.java };
        });
      },
      function () { return state.loader; },
      function () { var b = curBuild(); return b.loaderName + " · Java " + b.java; },
      function (v) { state.loader = v; render(); });
  }

  /* ---------- 文件列表 ---------- */
  function renderFiles() {
    var box = document.getElementById("dlFiles");
    if (!box) return;
    var b = curBuild();
    var req = b.requires.map(function (r) {
      var t = r.name + (r.min ? " " + r.min : "");
      return r.url
        ? '<a href="' + r.url + '" target="_blank" rel="noopener" referrerpolicy="no-referrer">' + t + '</a>'
        : t;
    }).join(" · ");
    var items = [
      { name: b.file, size: SIZE[b.loader] || "约 12~15 MB", href: b.url, tag: "MC 百科 · 主发" }
    ];
    box.innerHTML = items.map(function (f) {
      return '<div class="dl-file">' +
        '<span class="dl-file-ic" aria-hidden="true"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#download"></use></svg></span>' +
        '<div class="dl-file-meta"><b>' + f.name + '</b><span>' + f.size + ' · ' + f.tag + '</span></div>' +
        '<a class="btn btn-primary btn-sm" href="' + f.href + '" target="_blank" rel="noopener" referrerpolicy="no-referrer">立即下载 <svg class="ar ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#download"></use></svg></a>' +
        '</div>';
    }).join("") +
    '<div style="margin-top:14px" class="dl-hint">必备前置：' + req + '</div>' +
    '<div style="margin-top:8px"><button class="btn btn-ghost btn-sm" type="button" data-copy="#dlFileNameCopy"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#copy"></use></svg> 复制文件名</button>' +
    '<code id="dlFileNameCopy" style="position:absolute;left:-9999px">' + b.file + '</code></div>';
  }

  /* ---------- 发布说明 ---------- */
  function renderNotes() {
    var box = document.getElementById("dlNotesBody");
    if (!box) return;
    var b = curBuild();
    var reqs = b.requires.map(function (r) {
      var t = r.name + (r.min ? " " + r.min : "");
      return '<li>' + (r.url ? '<a href="' + r.url + '" target="_blank" rel="noopener">' + t + '</a>' : t) + '</li>';
    }).join("");
    box.innerHTML =
      '<h5>更新：</h5>' +
      '<ul>' +
        '<li><b>3D 世界歌词</b>新增心象词云与绘光动效，拖尾 Skija 光栅化更亮更清晰</li>' +
        '<li><b>触屏手势</b>全面跟手：拖动滚动、惯性甩动、长按排序</li>' +
        '<li><b>游戏内 Ctrl+F</b> 快捷搜索，找歌不用回主页</li>' +
        '<li>HUD 设置 <b>12 页收成 7 页</b>；账号浮层重设计</li>' +
        '<li>修复 MobileGL 显示、26.3 SDL 输入、NeoForge 启动崩溃等一批问题</li>' +
      '</ul>' +
      '<h5>本构建：</h5>' +
      '<ul>' +
        '<li>Minecraft <b>' + b.mc + '</b> · ' + b.loaderName + ' · Java ' + b.java + '</li>' +
        '<li>体积约 ' + (SIZE[b.loader] || "12~15 MB").replace("约 ", "") + '</li>' +
      '</ul>' +
      '<h5>必须的前置：</h5>' +
      '<ul>' + reqs + '</ul>' +
      '<p class="dl-hint">逐条改动见 <a href="changelog.html">更新日志</a>。jar 直链每次发版会失效，取包以 MC 百科页为准。</p>';
  }

  function render() {
    if (mcWrap && mcWrap._sync) mcWrap._sync();
    if (ldWrap && ldWrap._sync) ldWrap._sync();
    renderFiles();
    renderNotes();
  }
  render();

  /* ---------- 版本 tabs（MuoniumPlayer / Melodify） ---------- */
  var tabs = document.querySelectorAll(".dl-tab");
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      if (t.getAttribute("data-tab") === "melodify") {
        (window.MPNavigate || function (href) { location.href = href; })("melodify.html#build");
        return;
      }
      tabs.forEach(function (x) {
        var on = x === t;
        x.classList.toggle("on", on);
        x.setAttribute("aria-selected", on ? "true" : "false");
      });
    });
  });
})();
