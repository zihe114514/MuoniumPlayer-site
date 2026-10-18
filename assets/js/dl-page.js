/* ============================================================
   MuoniumPlayer 官网 · 下载页专用（选择器渲染到下载卡）
   数据源 assets/js/data.js（window.MP_DATA）
   ============================================================ */
(function () {
  "use strict";
  var D = window.MP_DATA;
  var mcBox = document.getElementById("mcChips");
  var ldBox = document.getElementById("loaderChips");
  var reqBox = document.getElementById("dlReqs");
  var fileEl = document.getElementById("dlFileName");
  var javaEl = document.getElementById("dlJava");
  var dlLink = document.getElementById("dockDownload");
  if (!D || !mcBox || !ldBox) return;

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
    fileEl.textContent = b.file;
    javaEl.textContent = "Java " + b.java;
    dlLink.href = b.url;
    reqBox.innerHTML = b.requires.map(function (r) {
      var t = r.name + (r.min ? " " + r.min : "");
      return r.url
        ? '<a class="pill" href="' + r.url + '" target="_blank" rel="noopener">' + t + '</a>'
        : '<span class="pill">' + t + '</span>';
    }).join("");
  }
  renderMc(); renderLoader(); renderCard();
})();
