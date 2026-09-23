/* ============================================================
   MuoniumPlayer 官网 · 主题切换（标准版 / 政务服务网整活版）
   ------------------------------------------------------------
   通过 <html data-gov="on"> 驱动 gov.css。
   所有装饰件（顶部横条 / 公告栏 / 备案信息 / 无障碍条）
   仅在整活模式下注入 DOM，切回标准版时全部移除。
   ============================================================ */
(function () {
  "use strict";

  var KEY = "mp_site_style";
  var root = document.documentElement;
  var GOV = "gov";

  /* ---------------- 小工具 ---------------- */
  function el(tag, cls, html) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (html != null) d.innerHTML = html;
    return d;
  }
  /* 假链接（href="#"）不跳转、不污染地址栏 */
  function mute(scope) {
    scope.querySelectorAll('a[href="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); });
    });
  }

  /* ---------------- 顶部政务横条 ---------------- */
  var topbar = null;
  function mountTopbar() {
    if (topbar || document.querySelector(".gov-topbar")) return;
    var week = ["日", "一", "二", "三", "四", "五", "六"];
    var n = new Date();
    var ds = n.getFullYear() + "年" + (n.getMonth() + 1) + "月" + n.getDate() +
             "日  星期" + week[n.getDay()];
    var d = el("div", "gov-topbar",
      '<div class="gov-topbar-in">' +
        '<span class="gov-topbar-welcome">欢迎访问 MuoniumPlayer 官方网站！</span>' +
        '<span class="gov-topbar-date">今天是：' + ds + '</span>' +
        '<span class="gov-topbar-tools">' +
          '<a href="#">设为首页</a><i>|</i>' +
          '<a href="#">加入收藏</a><i>|</i>' +
          '<a href="#">无障碍浏览</a><i>|</i>' +
          '<a href="#">长辈版</a><i>|</i>' +
          '<a href="#">繁體</a><i class="i-exit">|</i>' +
          /* 退出通道：混在顶栏工具里，样式与其它链接一致，不抢眼但找得到 */
          '<a href="#" class="gov-topbar-exit" data-gov-act="exit">退出政务版</a>' +
        '</span>' +
      '</div>');
    document.body.insertBefore(d, document.body.firstChild);
    mute(d);
    topbar = d;
  }

  /* ---------------- 通知公告跑马灯 ---------------- */
  var NOTICES = [
    "【重要通知】MuoniumPlayer v1.6.1 正式发布：新增公告中心，导入歌单升级为全渠道，YouTube 支持粘贴 Cookie 登录与歌单 / 电台导入，汽水扫码登录经外部取码工具回归。",
    "【联动公告】Melodify 与 MuoniumPlayer 共用同一套房间协议，双端可加入同一个房间一起听。",
    "【公告中心】游戏内新增公告中心：主菜单按钮、侧栏图标、HUD 设置三个入口。有未读时启动弹一次，关掉即整批记为已读，不提供关闭开关。",
    "【安全提示】自定义音源脚本自 1.6.0 起有沙箱与预算封顶，但仍可发起网络请求，请仅导入来源可信的脚本。",
    "【意见征集】欢迎加入交流群（群号 27635246）反馈使用问题与功能建议。"
  ];
  function mountNotice() {
    if (document.querySelector(".gov-notice")) return;
    var once = NOTICES.map(function (t) {
      return '<span>' + t + '</span>';
    }).join("");
    var d = el("div", "gov-notice",
      '<div class="gov-notice-in">' +
        '<div class="gov-notice-label">通知公告</div>' +
        '<div class="gov-notice-view">' +
          '<div class="gov-notice-track">' + once + once + '</div>' +
        '</div>' +
        '<a class="gov-notice-more" href="download.html">更多&gt;&gt;</a>' +
      '</div>');
    var nav = document.querySelector(".nav");
    if (nav && nav.parentNode) nav.parentNode.insertBefore(d, nav.nextSibling);
    else document.body.insertBefore(d, document.body.firstChild);
  }

  /* ---------------- 页脚备案信息 ---------------- */
  function mountFootExtra() {
    var f = document.querySelector("footer");
    if (!f || f.querySelector(".gov-foot-extra")) return;
    var d = el("div", "gov-foot-extra",
      '<div class="gov-friendlinks">' +
        '<b>友情链接：</b>' +
        '<a href="https://www.mcmod.cn" target="_blank" rel="noopener">MC 百科</a>' +
        '<a href="https://www.mcmod.cn/class/30544.html" target="_blank" rel="noopener">MuoniumPlayer 词条</a>' +
        '<a href="https://www.mcmod.cn/class/29602.html" target="_blank" rel="noopener">Melodify 词条</a>' +
        '<a href="https://www.minecraft.net" target="_blank" rel="noopener">Minecraft 官网</a>' +
        '<a href="about.html">关于本站</a>' +
      '</div>' +
      '<div class="gov-foot-info">' +
        '<p><b>主办单位：</b>MuoniumPlayer 项目组（心事抱抱 · 云杉 · N0ne）　' +
          '<b>技术支持：</b>Concerto 音频引擎</p>' +
        '<p><span class="gov-emblem">本站为开源项目官网的趣味皮肤，与任何政府部门无关</span></p>' +
        '<p>ICP备 00000000 号<span class="gov-sep">|</span>' +
          '公安备案号 00000000000000 号<span class="gov-sep">|</span>' +
          '网站标识码 0000000000</p>' +
        '<p>版权所有：MuoniumPlayer 项目组　开源协议 Apache-2.0</p>' +
      '</div>' +
      '<div class="gov-foot-tools">' +
        '<button type="button" data-gov-act="print">打印本页</button>' +
        '<button type="button" data-gov-act="top">返回顶部</button>' +
      '</div>');
    f.appendChild(d);
  }

  /* ---------------- 右侧无障碍工具条 ---------------- */
  function mountA11y() {
    if (document.querySelector(".gov-a11y")) return;
    var d = el("div", "gov-a11y",
      '<button class="gov-a11y-btn" type="button" data-a11y="up" title="放大字号">A+</button>' +
      '<button class="gov-a11y-btn" type="button" data-a11y="down" title="缩小字号">A-</button>' +
      '<button class="gov-a11y-btn" type="button" data-a11y="top" title="返回顶部">↑</button>');
    document.body.appendChild(d);
  }

  /* ---------------- 无障碍 / 页脚按钮的事件委托 ---------------- */
  var zoom = 1;
  function setZoom(v) {
    zoom = Math.min(1.3, Math.max(0.85, Math.round(v * 100) / 100));
    document.body.style.zoom = zoom === 1 ? "" : String(zoom);
  }
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var a11y = t.closest("[data-a11y]");
    if (a11y) {
      var act = a11y.getAttribute("data-a11y");
      if (act === "up") setZoom(zoom + 0.05);
      else if (act === "down") setZoom(zoom - 0.05);
      else if (act === "top") window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    var govAct = t.closest("[data-gov-act]");
    if (govAct) {
      var a = govAct.getAttribute("data-gov-act");
      if (a === "print") window.print();
      else if (a === "top") window.scrollTo({ top: 0, behavior: "smooth" });
      else if (a === "exit") apply("normal");
    }
  });

  /* ---------------- 切换入口 ----------------
     刻意不显眼：藏在页脚最底部的一行极淡小字（hover 才浮出来）。
     两种模式下都显示，位置固定，切过去也找得回来。 */
  function mountSwitch() {
    var f = document.querySelector("footer");
    if (!f) return;
    var b = f.querySelector(".gov-switch");
    if (!b) {
      b = el("button", "gov-switch",
        '<span class="gov-switch-ico">★</span><span class="gov-switch-txt">政务版</span>');
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.title = "切换政务服务网风格（整活，可随时切回）";
      b.addEventListener("click", function () {
        apply(root.getAttribute("data-gov") === "on" ? "normal" : GOV);
      });
    }
    f.appendChild(b);            /* 始终压在页脚最末 */
  }
  function syncSwitch() {
    var b = document.querySelector(".gov-switch");
    if (!b) return;
    var on = root.getAttribute("data-gov") === "on";
    var txt = b.querySelector(".gov-switch-txt");
    var ico = b.querySelector(".gov-switch-ico");
    if (txt) txt.textContent = on ? "标准版" : "政务版";
    if (ico) ico.textContent = on ? "◆" : "★";
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.title = on ? "退出政务服务网风格，回到标准版"
                 : "切换政务服务网风格（整活，可随时切回）";
    /* 政务模式下 mountFootExtra 会往页脚追加节点，这里把入口挪回最末 */
    if (b.parentNode && b.parentNode.lastChild !== b) b.parentNode.appendChild(b);
  }

  /* ---------------- 模式应用 ---------------- */
  function mountAll() {
    mountTopbar(); mountNotice(); mountFootExtra(); mountA11y();
  }
  function unmountAll() {
    [".gov-topbar", ".gov-notice", ".gov-foot-extra", ".gov-a11y"].forEach(function (s) {
      var n = document.querySelector(s);
      if (n && n.parentNode) n.parentNode.removeChild(n);
    });
    topbar = null;
    setZoom(1);
  }
  function apply(mode) {
    if (mode === GOV) {
      root.setAttribute("data-gov", "on");
      mountAll();
    } else {
      root.removeAttribute("data-gov");
      unmountAll();
    }
    syncSwitch();
    try { localStorage.setItem(KEY, mode); } catch (err) {}
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    if (root.getAttribute("data-gov") === "on") mountAll();
    mountSwitch();               /* 排在 mountAll 之后，保证挂到页脚最末 */
    syncSwitch();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
