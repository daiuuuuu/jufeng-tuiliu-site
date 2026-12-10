/**
 * 飓风推流官网 · 开屏
 * ---------------------------------------------------------------------------
 * 规则：
 *   - 首次进入或刷新时播放；站内跳转不重播（sessionStorage）。
 *   - 支持 ?preloader=1 强制预览。
 *   - 最多停留 3.5s，避免资源异常时卡住页面。
 *   - prefers-reduced-motion 下直接跳过。
 */
(function () {
  'use strict';

  if (window.__JF_PRELOADER__) return;
  window.__JF_PRELOADER__ = true;

  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  } catch (e) {}

  var KEY = 'jf_preloader_shown';
  var force = false;
  var reload = false;

  try {
    force = new URLSearchParams(window.location.search).get('preloader') === '1';
  } catch (e) {}

  try {
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    reload = !!nav && nav.type === 'reload';
  } catch (e) {}

  try {
    if (!force && !reload && window.sessionStorage && window.sessionStorage.getItem(KEY)) return;
    window.sessionStorage.setItem(KEY, '1');
  } catch (e) {}

  // 时间从遮罩真正插入 DOM 开始算，避免 head 解析时间导致开屏一闪而过。
  var started = performance.now();
  var shownAt = 0;
  var hold = 1200;
  var fade = 700;
  var max = 3500;
  var mark = 'assets/mark_blue.png';

  var css = [
    '#ma-preloader{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;pointer-events:all;background:radial-gradient(120% 90% at 50% 44%,#ffffff 0%,#f3f5f8 100%);opacity:1;transition:opacity ' + fade + 'ms ease,visibility 0s linear ' + fade + 'ms;}',
    '#ma-preloader.is-hidden{opacity:0;pointer-events:none;visibility:hidden;}',
    '#ma-preloader .ma-pl-stage{display:flex;flex-direction:column;align-items:center;gap:26px;transition:transform ' + fade + 'ms cubic-bezier(0.4,0,0.2,1),opacity ' + fade + 'ms ease;}',
    '#ma-preloader.is-hidden .ma-pl-stage{transform:translateY(-8px);opacity:0;}',
    '#ma-preloader .ma-pl-mark{width:clamp(58px,7vw,100px);height:auto;display:block;opacity:0;transform:translateY(10px) scale(0.97);animation:ma-pl-mark-in 760ms 120ms cubic-bezier(0.2,0.7,0.2,1) forwards;user-select:none;}',
    '#ma-preloader .ma-pl-track{position:relative;width:120px;height:2px;border-radius:999px;background:rgba(15,23,42,0.08);overflow:hidden;opacity:0;animation:ma-pl-track-in 520ms 360ms ease forwards;}',
    '#ma-preloader .ma-pl-track::after{content:"";position:absolute;top:0;left:0;height:100%;width:42%;border-radius:999px;transform:translateX(-120%);background:linear-gradient(90deg,rgba(24,86,179,0) 0%,#1856b3 50%,rgba(24,86,179,0) 100%);animation:ma-pl-track-glide 1500ms 520ms cubic-bezier(0.45,0,0.55,1) infinite both;}',
    '@keyframes ma-pl-mark-in{0%{opacity:0;transform:translateY(10px) scale(0.97);}100%{opacity:1;transform:translateY(0) scale(1);}}',
    '@keyframes ma-pl-track-in{0%{opacity:0;}100%{opacity:1;}}',
    '@keyframes ma-pl-track-glide{0%{transform:translateX(-120%);}100%{transform:translateX(290%);}}',
    '@media (prefers-reduced-motion:reduce){#ma-preloader,#ma-preloader *{animation:none!important;transition:opacity ' + fade + 'ms ease!important;}#ma-preloader .ma-pl-mark{opacity:1!important;transform:none!important;}#ma-preloader .ma-pl-track{opacity:1!important;}#ma-preloader .ma-pl-track::after{display:none!important;}#ma-preloader.is-hidden{opacity:0;visibility:hidden;}}'
  ].join('');

  function addStyle() {
    if (!document.head) {
      requestAnimationFrame(addStyle);
      return;
    }
    if (!document.getElementById('ma-preloader-style')) {
      var style = document.createElement('style');
      style.id = 'ma-preloader-style';
      style.appendChild(document.createTextNode(css));
      document.head.appendChild(style);
    }
  }

  function addOverlay() {
    if (!document.body) {
      requestAnimationFrame(addOverlay);
      return;
    }
    if (document.getElementById('ma-preloader')) return;
    var overlay = document.createElement('div');
    overlay.id = 'ma-preloader';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.setAttribute('role', 'presentation');
    overlay.innerHTML = '<div class="ma-pl-stage"><img class="ma-pl-mark" src="' + mark + '" alt="" draggable="false"><div class="ma-pl-track" aria-hidden="true"></div></div>';
    document.body.insertBefore(overlay, document.body.firstChild);
    shownAt = performance.now();
  }

  // 淡出后同时移除 DOM 和注入的样式，避免长期占用节点。
  function hide() {
    var overlay = document.getElementById('ma-preloader');
    if (!overlay || overlay.classList.contains('is-hidden')) return;
    overlay.classList.add('is-hidden');
    window.setTimeout(function () {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      var style = document.getElementById('ma-preloader-style');
      if (style && style.parentNode) style.parentNode.removeChild(style);
    }, fade + 80);
  }

  function schedule() {
    if (!shownAt) {
      window.requestAnimationFrame(schedule);
      return;
    }
    var elapsed = performance.now() - shownAt;
    window.setTimeout(hide, Math.max(0, hold - elapsed));
  }

  addStyle();
  addOverlay();

  if (document.readyState !== 'loading') schedule();
  else document.addEventListener('DOMContentLoaded', schedule, { once: true });

  window.setTimeout(hide, max);
})();
