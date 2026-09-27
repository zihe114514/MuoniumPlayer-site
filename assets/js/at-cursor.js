/* ============================================================
   MuoniumPlayer 官网 · Active Theory 风格自定义光标
   一个实心小点 + 一个延迟追随的圆环，整块用 mix-blend-mode:difference
   反色叠加（亮底变黑、暗底变白），这是 Active Theory 最有辨识度的一处细节。

   规则：
   - 只有「真鼠标」环境才启用（hover:hover + pointer:fine），触摸设备保持原生
   - prefers-reduced-motion 时不接管
   - 悬停可交互元素 → 圆环放大；按下 → 缩小；data-cursor 的元素显示文案
   ============================================================ */
(function () {
  "use strict";
  /* 站点改用系统光标，不再接管指针 */
  return;

  var mq = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
  if (!mq("(hover: hover) and (pointer: fine)")) return;
  if (mq("(prefers-reduced-motion: reduce)")) return;

  var HOVER_TARGETS = [
    "a", "button", "summary", "input", "select", "textarea",
    '[role="button"]', "[data-cursor]", "[data-zoom]"
  ].join(",");

  var root = document.createElement("div");
  root.className = "at-cursor";
  root.setAttribute("aria-hidden", "true");
  root.innerHTML =
    '<i class="atc-ring"></i>' +
    '<i class="atc-dot"></i>' +
    '<i class="atc-label"></i>';
  document.body.appendChild(root);

  var ring = root.children[0];
  var dot = root.children[1];
  var label = root.children[2];

  var mx = window.innerWidth / 2, my = window.innerHeight / 2;
  var rx = mx, ry = my, dx = mx, dy = my;
  var active = false, down = false, hot = false, hotE = 0, labelE = 0;
  var raf = 0, lastMove = 0;

  function setLabel(el) {
    if (!el) { label.textContent = ""; return; }
    var text = el.getAttribute("data-cursor");
    if (text === null && el.hasAttribute("data-zoom")) text = "查看大图";
    label.textContent = text || "";
  }

  document.addEventListener("pointermove", function (e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY;
    lastMove = performance.now();
    if (!active) {
      active = true;
      rx = mx; ry = my; dx = mx; dy = my;       // 首次出现别从屏幕中央飞过来
      root.classList.add("on");
      if (!raf) raf = requestAnimationFrame(loop);
    }
  }, { passive: true });

  document.addEventListener("pointerdown", function () { down = true; }, { passive: true });
  document.addEventListener("pointerup", function () { down = false; }, { passive: true });

  document.addEventListener("pointerover", function (e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    var t = e.target;
    t = t && t.nodeType === 1 ? t : (t && t.parentElement);
    var hit = t && t.closest ? t.closest(HOVER_TARGETS) : null;
    hot = !!hit;
    setLabel(hit);
  }, { passive: true });

  document.addEventListener("pointerout", function (e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    var to = e.relatedTarget;
    if (!to || (to.closest && !to.closest(HOVER_TARGETS))) hot = false;
  }, { passive: true });

  document.addEventListener("mouseleave", function () { active = false; });

  function loop(now) {
    // 速度 → 圆环拖拽形变；hot / down 各自缓动
    var vx = mx - dx, vy = my - dy;
    var speed = Math.min(1, Math.sqrt(vx * vx + vy * vy) / 42);
    var ang = Math.atan2(vy, vx);
    var stretch = 1 + speed * 0.26;

    hotE += ((hot ? 1 : 0) - hotE) * 0.16;
    var wantLabel = (hot && label.textContent) ? 1 : 0;
    labelE += (wantLabel - labelE) * 0.16;

    var scale = (down ? 0.68 : 1) * (1 + hotE * (labelE > 0.02 ? 1.05 : 0.45));

    dx += vx * 0.55; dy += vy * 0.55;
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;

    if (labelE > 0.02) {
      label.style.opacity = labelE;
      label.style.transform = "translate3d(" + rx + "px," + ry + "px,0) translate(-50%,-50%)";
    } else if (label.style.opacity !== "0") {
      label.style.opacity = 0;
    }

    dot.style.transform = "translate3d(" + (mx - 3) + "px," + (my - 3) + "px,0)";
    ring.style.transform =
      "translate3d(" + (rx - 21) + "px," + (ry - 21) + "px,0)" +
      " rotate(" + ang + "rad) scale(" + stretch + "," + (2 - stretch) + ")" +
      " scale(" + scale + ")";

    if (!active) { root.classList.remove("on"); raf = 0; return; }
    if (now - lastMove > 4000) { active = false; root.classList.remove("on"); raf = 0; return; }
    raf = requestAnimationFrame(loop);
  }

  // 原生光标藏起来；输入框保留 I 形以便精确定位
  var style = document.createElement("style");
  style.textContent =
    "html.atc-hide,html.atc-hide *{cursor:none !important}" +
    "html.atc-hide input,html.atc-hide textarea{cursor:text !important}";
  document.head.appendChild(style);
  document.documentElement.classList.add("atc-hide");
})();
