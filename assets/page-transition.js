(function () {
  'use strict';

  if (window.__JF_PAGE_TRANSITION__) return;
  window.__JF_PAGE_TRANSITION__ = true;

  var KEY = 'jf_page_transition';
  var reduced = false;
  try {
    reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}

  var css = [
    '#jf-transition{position:fixed;inset:0;z-index:99998;display:grid;place-items:center;background:radial-gradient(120% 90% at 50% 44%,#1e63c8 0%,#1856b3 54%,#12499c 100%);transform:translate3d(0,100%,0);will-change:transform;backface-visibility:hidden;pointer-events:all;overflow:hidden}',
    '#jf-transition.is-covered{transform:translate3d(0,0,0);}',
    '#jf-transition.is-in{transform:translate3d(0,0,0);transition:transform 460ms cubic-bezier(.16,1,.3,1);}',
    '#jf-transition.is-out{transform:translate3d(0,-100%,0);transition:transform 540ms cubic-bezier(.4,0,.2,1);}',
    '#jf-transition .jf-tr-stage{display:flex;flex-direction:column;align-items:center;gap:22px;transform:translateY(12px);opacity:0;transition:transform 480ms cubic-bezier(.2,.8,.2,1) 80ms,opacity 480ms ease 80ms}',
    '#jf-transition.is-in .jf-tr-stage,#jf-transition.is-covered .jf-tr-stage{transform:none;opacity:1}',
    '#jf-transition .jf-tr-mark{display:block;width:clamp(160px,18vw,260px);height:auto;opacity:.92}',
    '#jf-transition .jf-tr-line{position:relative;width:120px;height:1px;background:rgba(255,255,255,.26);overflow:hidden}',
    '#jf-transition .jf-tr-line i{display:block;width:100%;height:100%;background:#fff;transform:scaleX(0);transform-origin:left center;transition:transform 520ms cubic-bezier(.76,0,.24,1) 80ms}',
    '#jf-transition.is-in .jf-tr-line i,#jf-transition.is-covered .jf-tr-line i{transform:scaleX(1)}',
    '#jf-transition .jf-tr-label{margin:0;font-family:var(--mono,monospace);font-size:7px;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.52)}',
    'html.jf-nav-arriving body{opacity:0}',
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
      requestAnimationFrame(function () { appendOverlay(covered); });
      return null;
    }
    var existing = document.getElementById('jf-transition');
    if (existing) return existing;
    var overlay = buildOverlay();
    if (covered) overlay.classList.add('is-covered');
    document.body.appendChild(overlay);
    document.documentElement.classList.remove('jf-nav-arriving');
    return overlay;
  }

  function removeOverlay(overlay) {
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    var style = document.getElementById('jf-transition-style');
    if (style && style.parentNode) style.parentNode.removeChild(style);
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

  function warmInternalLinks() {
    var seen = new Set();
    document.querySelectorAll('a[href]').forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(href)) return;
      var parsed;
      try { parsed = new URL(link.href, window.location.href); } catch (e) { return; }
      if (parsed.origin !== window.location.origin) return;
      if (!/\.html?$/i.test(parsed.pathname) && parsed.pathname !== '/') return;
      var key = parsed.pathname + parsed.search;
      if (seen.has(key)) return;
      seen.add(key);
      prefetchPage(parsed.href, false);
    });
  }

  document.addEventListener('pointerover', function (event) {
    var link = event.target.closest && event.target.closest('a[href]');
    if (link) prefetchLink(link);
  }, { passive: true });
  document.addEventListener('focusin', function (event) {
    var link = event.target.closest && event.target.closest('a[href]');
    if (link) prefetchLink(link);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      if ('requestIdleCallback' in window) window.requestIdleCallback(warmInternalLinks, { timeout: 2200 });
      else window.setTimeout(warmInternalLinks, 900);
    }, { once: true });
  } else if ('requestIdleCallback' in window) {
    window.requestIdleCallback(warmInternalLinks, { timeout: 2200 });
  } else {
    window.setTimeout(warmInternalLinks, 900);
  }

  function leavingTo(url) {
    prefetchPage(url, true);
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    var overlay = appendOverlay(false);
    if (!overlay) {
      window.location.href = url;
      return;
    }
    var navigated = false;
    var go = function () {
      if (navigated) return;
      navigated = true;
      window.location.href = url;
    };

    overlay.addEventListener('transitionend', function (event) {
      if (event.target !== overlay || event.propertyName !== 'transform') return;
      window.setTimeout(go, 80);
    }, { once: true });

    // force a frame so the translate transition starts from the bottom
    overlay.getBoundingClientRect();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { overlay.classList.add('is-in'); });
    });

    // fallback if transitionend is throttled or missed
    window.setTimeout(go, 800);
  }

  addStyle();

  // arrival: put the curtain up before the new page paints
  var arriving = false;
  try {
    arriving = sessionStorage.getItem(KEY) === '1';
    if (arriving) sessionStorage.removeItem(KEY);
  } catch (e) {}

  if (!arriving && !reduced) {
    // build and decode the curtain before the first click, so the rise starts immediately
    var prime = function () {
      if (!document.body) {
        requestAnimationFrame(prime);
        return;
      }
      appendOverlay(false);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', prime, { once: true });
    else prime();
  }

  if (arriving && !reduced) {
    document.documentElement.classList.add('jf-nav-arriving');
    addStyle();
    appendOverlay(true);

    var pausedVideos = [];
    var revealed = false;

    var pauseArrivalVideos = function () {
      Array.prototype.forEach.call(document.querySelectorAll('video'), function (video) {
        if (!video.paused) pausedVideos.push(video);
        try { video.pause(); } catch (e) {}
      });
    };

    var reveal = function () {
      if (revealed) return;
      var current = document.getElementById('jf-transition');
      if (!current) {
        requestAnimationFrame(reveal);
        return;
      }
      revealed = true;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          window.setTimeout(function () {
            current.classList.remove('is-covered');
            current.classList.add('is-out');
            window.setTimeout(function () {
              removeOverlay(current);
              pausedVideos.forEach(function (video) {
                if (video.isConnected) video.play().catch(function () {});
              });
            }, 700);
          }, 100);
        });
      });
    };

    var revealWhenReady = function () {
      pauseArrivalVideos();
      if (document.readyState === 'complete') {
        window.setTimeout(reveal, 80);
        return;
      }
      window.addEventListener('load', function () {
        pauseArrivalVideos();
        window.setTimeout(reveal, 100);
      }, { once: true });
      // never keep the curtain frozen if a video/network stalls load
      window.setTimeout(reveal, 2800);
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', revealWhenReady, { once: true });
    } else {
      revealWhenReady();
    }
  }

  if (reduced) return;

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
    if (url.pathname === window.location.pathname && url.hash) return;
    event.preventDefault();
    leavingTo(url.href);
  }, true);
})();
