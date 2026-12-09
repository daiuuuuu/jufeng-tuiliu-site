(function () {
  'use strict';

  if (window.__JF_PAGE_TRANSITION__) return;
  window.__JF_PAGE_TRANSITION__ = true;

  var reduced = false;
  try {
    reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}
  if (reduced) return;

  var KEY = 'jf_page_transition';

  var css = [
    '#jf-transition{position:fixed;inset:0;z-index:99998;display:grid;place-items:center;background:radial-gradient(120% 90% at 50% 44%,#1e63c8 0%,#1856b3 54%,#12499c 100%);transform:translate3d(0,100%,0);will-change:transform;backface-visibility:hidden;pointer-events:all;overflow:hidden}',
    '#jf-transition.is-in{transform:translate3d(0,0,0);transition:transform 460ms cubic-bezier(.16,1,.3,1);}',
    '#jf-transition.is-covered{transform:translate3d(0,0,0);}',
    '#jf-transition.is-out{transform:translate3d(0,-100%,0);transition:transform 560ms cubic-bezier(.4,0,.2,1);}',
    '#jf-transition .jf-tr-stage{display:flex;flex-direction:column;align-items:center;gap:22px;transform:translateY(12px);opacity:0;transition:transform 420ms cubic-bezier(.2,.8,.2,1) 60ms,opacity 420ms ease 60ms}',
    '#jf-transition.is-in .jf-tr-stage,#jf-transition.is-covered .jf-tr-stage{transform:none;opacity:1}',
    '#jf-transition .jf-tr-mark{display:block;width:clamp(160px,18vw,260px);height:auto;opacity:.92}',
    '#jf-transition .jf-tr-line{position:relative;width:120px;height:1px;background:rgba(255,255,255,.26);overflow:hidden}',
    '#jf-transition .jf-tr-line i{display:block;width:100%;height:100%;background:#fff;transform:scaleX(0);transform-origin:left center;transition:transform 460ms cubic-bezier(.16,1,.3,1) 60ms}',
    '#jf-transition.is-in .jf-tr-line i,#jf-transition.is-covered .jf-tr-line i{transform:scaleX(1)}',
    '#jf-transition .jf-tr-label{margin:0;font-family:var(--mono,monospace);font-size:7px;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.52)}',
    '@media (prefers-reduced-motion:reduce){#jf-transition,#jf-transition *{transition:none!important}}'
  ].join('');

  function addStyle() {
    if (!document.head) {
      requestAnimationFrame(addStyle);
      return;
    }
    if (!document.getElementById('jf-transition-style')) {
      var style = document.createElement('style');
      style.id = 'jf-transition-style';
      style.appendChild(document.createTextNode(css));
      document.head.appendChild(style);
    }
  }

  function buildOverlay() {
    var overlay = document.createElement('div');
    overlay.id = 'jf-transition';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = '<div class="jf-tr-stage"><img class="jf-tr-mark" src="assets/logo_white.png" alt=""><span class="jf-tr-label">HUIFENG TUILIU / 页面跳转</span><span class="jf-tr-line" aria-hidden="true"><i></i></span></div>';
    return overlay;
  }

  function appendOverlay(covered) {
    if (!document.body) {
      requestAnimationFrame(appendOverlay);
      return null;
    }
    var existing = document.getElementById('jf-transition');
    if (existing) return existing;
    var overlay = buildOverlay();
    if (covered) overlay.classList.add('is-covered');
    document.body.appendChild(overlay);
    return overlay;
  }

  var prefetched = new Set();

  function prefetchPage(url, urgent) {
    if (!url) return;
    var parsed;
    try { parsed = new URL(url, window.location.href); } catch (e) { return; }
    if (parsed.origin !== window.location.origin) return;
    if (!/\.html?$/i.test(parsed.pathname) && parsed.pathname !== '/') return;
    if (parsed.pathname === window.location.pathname && !parsed.search) return;
    var key = parsed.pathname + parsed.search;
    if (prefetched.has(key)) return;
    prefetched.add(key);
    if (urgent) {
      try { fetch(parsed.href, { credentials: 'same-origin' }).catch(function () {}); } catch (e) {}
      return;
    }
    var link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'document';
    link.href = parsed.href;
    document.head.appendChild(link);
  }

  function prefetchLink(link) {
    if (!link) return;
    if (link.hasAttribute('download') || link.getAttribute('target') === '_blank') return;
    var href = link.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(href)) return;
    prefetchPage(link.href, false);
  }

  var arriving = false;
  try {
    arriving = sessionStorage.getItem(KEY) === '1';
    if (arriving) sessionStorage.removeItem(KEY);
  } catch (e) {}

  function prepareArrival() {
    addStyle();
    appendOverlay(true);
    var reveal = function () {
      var current = document.getElementById('jf-transition');
      if (!current) {
        requestAnimationFrame(reveal);
        return;
      }
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          window.setTimeout(function () {
            current.classList.remove('is-covered');
            current.classList.add('is-out');
            window.setTimeout(function () {
              if (current.parentNode) current.parentNode.removeChild(current);
              if (typeof preloadCurtain === 'function') preloadCurtain();
            }, 650);
          }, 80);
        });
      });
    };
    var revealed = false;
    var finishReveal = function () {
      if (revealed) return;
      revealed = true;
      window.setTimeout(reveal, 120);
    };
    var startReveal = function () {
      if (document.readyState === 'complete') {
        finishReveal();
        return;
      }
      window.addEventListener('load', finishReveal, { once: true });
      // don't leave the curtain frozen for seconds when a video stalls load
      window.setTimeout(finishReveal, 600);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startReveal, { once: true });
    else startReveal();
  }

  addStyle();

  // preload the curtain on this page; only the light handoff layer is used on arrival
  var preloadCurtain = function () {
    if (!document.body) {
      requestAnimationFrame(preloadCurtain);
      return;
    }
    appendOverlay();
  };
  if (arriving) {
    prepareArrival();
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', preloadCurtain, { once: true });
  } else {
    preloadCurtain();
  }

  function warmInternalLinks() {
    document.querySelectorAll('a[href]').forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(href)) return;
      if (link.getAttribute('target') === '_blank' || link.hasAttribute('download')) return;
      prefetchPage(link.href, false);
    });
  }
  if ('requestIdleCallback' in window) window.requestIdleCallback(warmInternalLinks, { timeout: 2000 });
  else window.setTimeout(warmInternalLinks, 800);

  // keep prefetch on intent
  document.addEventListener('pointerover', function (event) {
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link) return;
    prefetchLink(link);
    appendOverlay();
  }, { passive: true });

  document.addEventListener('pointerdown', function () { appendOverlay(); }, { passive: true });

  document.addEventListener('focusin', function (event) {
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link) return;
    prefetchLink(link);
    appendOverlay();
  });

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link || link.hasAttribute('download')) return;
    var target = link.getAttribute('target');
    if (target && target !== '' && target !== '_self') return;
    var href = link.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(href)) return;
    var url;
    try { url = new URL(link.href, window.location.href); } catch (e) { return; }
    if (url.origin !== window.location.origin) return;
    if (!/\.html?$/i.test(url.pathname) && url.pathname !== '/') return;
    var currentPath = window.location.pathname.replace(/\/index\.html$/i, '/');
    var nextPath = url.pathname.replace(/\/index\.html$/i, '/');
    if (nextPath === currentPath && !url.search) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (url.pathname === window.location.pathname && url.hash) return;

    event.preventDefault();
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    prefetchPage(url.href, true);

    var overlay = appendOverlay();
    if (!overlay) {
      window.location.href = url.href;
      return;
    }

    var navigated = false;
    var go = function () {
      if (navigated) return;
      navigated = true;
      window.location.href = url.href;
    };

    overlay.addEventListener('transitionend', function (event) {
      if (event.target !== overlay || event.propertyName !== 'transform') return;
      window.setTimeout(go, 80);
    }, { once: true });

    overlay.getBoundingClientRect();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { overlay.classList.add('is-in'); });
    });
    window.setTimeout(go, 800);
  }, true);
})();
