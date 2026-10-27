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

  function curBuild() {
    var b = D.get(state.mc, state.loader);
    return b || D.get(state.mc, D.loadersOf(state.mc)[0].loader);
  }

  /* ---------- 支持矩阵（静态数据渲染，替代旧版选择器） ---------- */
  function renderMatrix() {
    var box = document.getElementById("dlMatrix");
    if (!box) return;
    var rows = D.builds.map(function (b) {
      var req = b.requires.map(function (r) {
        var t = r.name + (r.min ? " " + r.min : "");
        return r.url
          ? '<a href="' + r.url + '" target="_blank" rel="noopener" referrerpolicy="no-referrer">' + t + '</a>'
          : t;
      }).join(" · ");
      return '<tr><td><b>' + b.mc + '</b></td><td>' + b.loaderName + '</td><td>Java ' + b.java +
        '</td><td class="mono">' + b.file + '</td><td>' + req + '</td></tr>';
    }).join("");
    box.innerHTML = '<div class="table-wrap"><table>' +
      '<thead><tr><th>Minecraft</th><th>加载器</th><th>Java</th><th>文件名（认准它取包）</th><th>必备前置</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>';
  }

  /* ---------- 文件列表 ---------- */
  function renderFiles() {
    var box = document.getElementById("dlFiles");
    if (!box) return;
    var b = curBuild();
    box.innerHTML =
      '<div class="dl-file">' +
        '<span class="dl-file-ic" aria-hidden="true"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#download"></use></svg></span>' +
        '<div class="dl-file-meta"><b>MC 百科 · 主发布页</b><span>全部 ' + D.builds.length + ' 个构建 · 稳定入口，不失效</span></div>' +
        '<a class="btn btn-primary btn-sm" href="' + D.mcmodPage + '" target="_blank" rel="noopener" referrerpolicy="no-referrer">去取包 <svg class="ar ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#arrow-up-right"></use></svg></a>' +
      '</div>' +
      '<div class="dl-hint" style="margin-top:12px">到了百科页，按上面的文件名对照表挑 <b class="mono">' + (b ? b.file : '你的版本') + '</b> 下载。</div>';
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
    renderFiles();
    renderMatrix();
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
