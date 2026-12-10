/**
 * 飓风推流官网 · 全站交互
 * ---------------------------------------------------------------------------
 * 纯静态站，无框架、无构建、无后端。
 * 本文件只负责浏览器端交互：
 *   1. 顶部导航明暗自适应 + 移动端菜单
 *   2. 服务 mega menu
 *   3. 服务页 tabs 高亮
 *   4. 企业文化：滚动钉住 + 四段切换
 *   5. 首屏诊断按钮 / 数据卡的聚焦遮罩
 *   6. 案例页商家列的无限滚动与居中
 *   7. 全站文字进入动画
 *
 * 维护约定：
 *   - 页面没有对应 DOM 时，模块应静默跳过，不报错。
 *   - 新交互优先写成独立区块，避免继续堆进 header 逻辑。
 */
(function(){
  'use strict';
  /* -----------------------------------------------------------------------
     1. 顶部导航：滚动后切白底，并根据当前背景自动选深色/浅色 logo
     ----------------------------------------------------------------------- */
  const header = document.getElementById('siteHeader');
  const menu = document.getElementById('mobileMenu');
  const toggle = document.getElementById('menuToggle');

  const headerTone = () => {
    if (!header) return;
    const probeY = header.offsetHeight + 10;
    const stack = document.elementsFromPoint(window.innerWidth / 2, probeY);
    let bg = '';
    for (const el of stack) {
      if (el.closest('.site-header') || el.closest('.drawer')) continue;
      let node = el;
      while (node && node !== document.documentElement) {
        const color = getComputedStyle(node).backgroundColor;
        if (color && color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent') {
          bg = color;
          break;
        }
        node = node.parentElement;
      }
      if (bg) break;
    }
    const nums = bg.match(/[\d.]+/g);
    if (!nums || nums.length < 3) {
      header.classList.add('on-dark');
      header.classList.remove('on-light');
      return;
    }
    const [r, g, b] = nums.map(Number);
    const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const light = luminance > 0.55;
    header.classList.toggle('on-light', light);
    header.classList.toggle('on-dark', !light);
  };

  let headerFrame = false;
  const updateHeader = () => {
    headerFrame = false;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 28);
    headerTone();
  };
  const onScroll = () => {
    if (headerFrame) return;
    headerFrame = true;
    window.requestAnimationFrame(updateHeader);
  };
  window.addEventListener('scroll', onScroll, {passive:true});
  updateHeader();

  /* -----------------------------------------------------------------------
     2. 移动端菜单：白色面板 + 按钮变 X + Esc 关闭
     ----------------------------------------------------------------------- */
  const closeMenu = () => {
    if (!menu || !toggle) return;
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden','true');
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-label','打开菜单');
    document.body.classList.remove('menu-open');
  };
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      menu.setAttribute('aria-hidden', String(!open));
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
      document.body.classList.toggle('menu-open', open);
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && document.body.classList.contains('menu-open')) closeMenu();
    });
  }

  /* -----------------------------------------------------------------------
     3. 服务 mega menu：hover / focus 打开，移出后延迟 120ms 关闭
     ----------------------------------------------------------------------- */
  const serviceTrigger = document.querySelector('[data-service-menu]');
  const serviceMenu = document.getElementById('serviceMenu');
  if (serviceTrigger && serviceMenu) {
    let serviceTimer;
    const setServiceMenu = (open) => {
      window.clearTimeout(serviceTimer);
      serviceMenu.classList.toggle('open', open);
      serviceMenu.setAttribute('aria-hidden', String(!open));
      serviceTrigger.setAttribute('aria-expanded', String(open));
    };
    const openServiceMenu = () => setServiceMenu(true);
    const closeServiceMenu = () => {
      window.clearTimeout(serviceTimer);
      serviceTimer = window.setTimeout(() => setServiceMenu(false), 120);
    };
    serviceTrigger.addEventListener('mouseenter', openServiceMenu);
    serviceTrigger.addEventListener('focus', openServiceMenu);
    serviceTrigger.addEventListener('mouseleave', closeServiceMenu);
    serviceTrigger.addEventListener('blur', closeServiceMenu);
    serviceMenu.addEventListener('mouseenter', openServiceMenu);
    serviceMenu.addEventListener('mouseleave', closeServiceMenu);
    serviceMenu.addEventListener('focusin', openServiceMenu);
    serviceMenu.addEventListener('focusout', closeServiceMenu);
    document.addEventListener('click', (e) => {
      if (!serviceMenu.contains(e.target) && !serviceTrigger.contains(e.target)) setServiceMenu(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setServiceMenu(false);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  /* -----------------------------------------------------------------------
     4. 服务页 tabs：只做当前项高亮，实际跳转由 href 完成
     ----------------------------------------------------------------------- */
  document.querySelectorAll('.service-tabs a').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.service-tabs a').forEach((x) => x.classList.remove('active'));
      tab.classList.add('active');
    });
  });

  /* -----------------------------------------------------------------------
     5. 企业文化：桌面端把 section 钉住，按滚动进度切换四条
     ----------------------------------------------------------------------- */
  const principleTabs = Array.from(document.querySelectorAll('.principle-tab'));
  if (principleTabs.length) {
    const principlePanels = Array.from(document.querySelectorAll('.principle-panel'));
    const principleCount = document.getElementById('principleCount');

    principlePanels.forEach((panel, i) => {
      panel.hidden = false;
      panel.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');
    });

    const activatePrinciple = (index) => {
      principleTabs.forEach((tab, i) => {
        const active = i === index;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
      });

      principlePanels.forEach((panel, i) => {
        if (i === index) {
          panel.hidden = false;
          panel.setAttribute('aria-hidden', 'false');
          panel.classList.remove('is-leaving');
          panel.classList.add('is-active');
          return;
        }
        if (panel.classList.contains('is-active')) {
          panel.classList.remove('is-active');
          panel.classList.add('is-leaving');
          panel.setAttribute('aria-hidden', 'true');
          window.setTimeout(function () {
            if (!panel.classList.contains('is-active')) panel.classList.remove('is-leaving');
          }, 920);
        } else {
          panel.setAttribute('aria-hidden', 'true');
          panel.classList.remove('is-leaving');
        }
      });

      if (principleCount) principleCount.textContent = `0${index + 1} / 04`;
    };
    principleTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activatePrinciple(index));
      tab.addEventListener('keydown', (event) => {
        let next = index;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % principleTabs.length;
        if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + principleTabs.length) % principleTabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = principleTabs.length - 1;
        if (next !== index) {
          event.preventDefault();
          activatePrinciple(next);
          principleTabs[next].focus();
        }
      });
    });
    activatePrinciple(0);

    const principlesSection = document.querySelector('.principles-section');
    if (principlesSection) {
      let principleIndex = 0;
      let scrollTicking = false;
      const stickyQuery = window.matchMedia('(min-width: 1101px) and (prefers-reduced-motion: no-preference)');

      const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

      // progress 0 → 1 映射到 4 个段落；threshold 落在每 25% 处。

      const updateFromScroll = () => {
        scrollTicking = false;
        if (!stickyQuery.matches) return;
        const total = principlesSection.offsetHeight - window.innerHeight;
        if (total <= 0) return;
        const top = principlesSection.getBoundingClientRect().top;
        const progress = clamp(-top / total, 0, 1);
        const next = Math.min(principleTabs.length - 1, Math.floor(progress * principleTabs.length));
        if (next !== principleIndex) {
          principleIndex = next;
          activatePrinciple(next);
        }
      };

      window.addEventListener('scroll', () => {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(updateFromScroll);
      }, { passive: true });
      window.addEventListener('resize', updateFromScroll);
      stickyQuery.addEventListener?.('change', updateFromScroll);
      updateFromScroll();

      principleTabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
          if (!stickyQuery.matches) return;
          const total = principlesSection.offsetHeight - window.innerHeight;
          if (total <= 0) return;
          const sectionTop = window.scrollY + principlesSection.getBoundingClientRect().top;
          const target = sectionTop + (index / principleTabs.length) * total + 4;
          window.scrollTo({ top: target, behavior: 'smooth' });
        });
      });
    }
  }

  /* -----------------------------------------------------------------------
     6. 首屏诊断按钮：只放大按钮，背景用 backdrop-filter 遮罩，文字轻微虚化
     ----------------------------------------------------------------------- */
  document.querySelectorAll('.hero, .svc-hero').forEach((hero) => {
    const actions = hero.querySelector('.hero-actions');
    if (!actions) return;
    const cta = actions.querySelector('.btn-white, .btn-blue');
    if (!cta || !/诊断/.test(cta.textContent || '')) return;
    if (!hero.querySelector('.hero-focus-mask')) {
      const mask = document.createElement('div');
      mask.className = 'hero-focus-mask';
      mask.setAttribute('aria-hidden', 'true');
      const wrap = hero.querySelector('.wrap') || hero.firstChild;
      hero.insertBefore(mask, wrap);
    }
    const focus = () => hero.classList.add('is-cta-focus');
    const blur = () => hero.classList.remove('is-cta-focus');
    cta.addEventListener('pointerenter', focus);
    cta.addEventListener('pointerleave', blur);
    cta.addEventListener('focus', focus);
    cta.addEventListener('blur', blur);

    const card = hero.querySelector('.hero-side-card');
    if (card) {
      const cardFocus = () => hero.classList.add('is-card-focus');
      const cardBlur = () => hero.classList.remove('is-card-focus');
      card.addEventListener('pointerenter', cardFocus);
      card.addEventListener('pointerleave', cardBlur);
      card.addEventListener('focus', cardFocus);
      card.addEventListener('blur', cardBlur);
    }
  });

  /* -----------------------------------------------------------------------
     7. 案例商家列
     ----------------------------------------------------------------------- */
  const merchantColumns = Array.from(document.querySelectorAll('.merchant-column'));
  if (merchantColumns.length) {
    const stacked = window.matchMedia('(max-width: 760px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let resizeTimer;

    // 只把离列中心最近的一张卡标记为 is-center；不改动滚动位置。
    const activeCardOf = (column) => column.querySelector('.merchant-card.is-center');
    const activeOffset = (column) => parseFloat(getComputedStyle(column).getPropertyValue('--active-offset')) || 0;

    const setActiveCard = (column) => {
      const cards = Array.from(column.querySelectorAll('.merchant-card'));
      if (!cards.length) return;
      if (stacked.matches) {
        cards.forEach((card) => card.classList.remove('is-center'));
        return;
      }
      const box = column.getBoundingClientRect();
      const middle = box.top + box.height / 2 + activeOffset(column);
      let active = cards[0];
      let distance = Infinity;
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const delta = Math.abs((rect.top + rect.bottom) / 2 - middle);
        if (delta < distance) {
          distance = delta;
          active = card;
        }
      });
      cards.forEach((card) => card.classList.toggle('is-center', card === active));
    };

    // 把指定卡片滚到列中心，顶部/底部预留的 padding 让首尾也能居中。
    const centerCard = (column, card, smooth = true) => {
      if (!card) return;
      const columnRect = column.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const top = column.scrollTop + (cardRect.top - columnRect.top) - (column.clientHeight - cardRect.height) / 2 - activeOffset(column);
      column.scrollTo({ top: Math.max(0, top), behavior: smooth && !reducedMotion.matches ? 'smooth' : 'auto' });
    };

    // 用克隆卡补足循环滚动；克隆卡 aria-hidden，避免读屏重复。
    const buildLoop = (column) => {
      if (column.dataset.loopBuilt === 'true') return;
      const originals = Array.from(column.querySelectorAll('.merchant-card'));
      if (!originals.length) return;
      const cloneSet = originals.map((card) => {
        const clone = card.cloneNode(true);
        clone.dataset.loopClone = 'true';
        clone.setAttribute('aria-hidden', 'true');
        return clone;
      });
      for (let s = 0; s < 2; s += 1) {
        cloneSet.forEach((clone) => column.appendChild(clone.cloneNode(true)));
      }
      column.dataset.loopBuilt = 'true';
    };

    // 计算 padding / 单卡步长；窗口尺寸变化后重新布局，但不重置当前阅读位置。
    const layoutColumn = (column, initial = false) => {
      buildLoop(column);
      const cards = Array.from(column.querySelectorAll('.merchant-card'));
      if (!cards.length) return;
      if (stacked.matches) {
        column.style.removeProperty('--col-pad-top');
        column.style.removeProperty('--col-pad-bottom');
        column.scrollTop = 0;
        cards.forEach((card) => card.classList.remove('is-center'));
        return;
      }
      const originals = cards.filter((card) => card.dataset.loopClone !== 'true');
      const originalCount = originals.length;
      const cardHeight = originals[0].getBoundingClientRect().height;
      const gap = parseFloat(getComputedStyle(cards[1] || cards[0]).marginTop) || 18;
      const step = cardHeight + gap;
      const setSize = step * originalCount;
      const basePad = Math.max(0, (column.clientHeight - cardHeight) / 2);
      const offset = activeOffset(column);
      column.style.setProperty('--col-pad-top', `${basePad + Math.max(0, offset)}px`);
      column.style.setProperty('--col-pad-bottom', `${basePad + Math.max(0, -offset)}px`);
      column.style.setProperty('--loop-step', `${step}px`);

      requestAnimationFrame(() => {
        if (initial || !column.dataset.loopReady) {
          const target = cards[originalCount] || cards[0];
          centerCard(column, target, false);
          column.dataset.loopReady = 'true';
        } else {
          const current = activeCardOf(column);
          if (current) centerCard(column, current, false);
        }
        setActiveCard(column);
      });
    };

    const originalCards = (column) => Array.from(column.querySelectorAll('.merchant-card')).filter((card) => card.dataset.loopClone !== 'true').slice(0, 3);

    const cloneSet = (column) => originalCards(column).map((card) => {
      const clone = card.cloneNode(true);
      clone.classList.remove('is-center');
      clone.dataset.loopClone = 'true';
      clone.setAttribute('aria-hidden', 'true');
      clone.tabIndex = -1;
      return clone;
    });

    // 读取当前真实尺寸，供滚动到边界时做无缝回跳。
    const setMetrics = (column) => {
      const cards = Array.from(column.querySelectorAll('.merchant-card'));
      const originals = originalCards(column);
      const cardHeight = originals[0].getBoundingClientRect().height;
      const gap = parseFloat(getComputedStyle(cards[1] || cards[0]).marginTop) || 18;
      return { cards, originals, step: cardHeight + gap, setSize: (cardHeight + gap) * originals.length };
    };

    merchantColumns.forEach((column) => {
      let mutating = false;
      let settleTimer;
      layoutColumn(column, true);
      column.addEventListener('scroll', () => {
        if (mutating) return;
        requestAnimationFrame(() => {
          setActiveCard(column);
          if (stacked.matches) return;
          const metrics = setMetrics(column);
          const atTop = column.scrollTop <= 2;
          const atBottom = column.scrollTop + column.clientHeight >= column.scrollHeight - 2;
          if (atTop) {
            mutating = true;
            const clones = cloneSet(column);
            const first = column.querySelector('.merchant-card');
            clones.forEach((clone) => column.insertBefore(clone, first));
            column.scrollTop += metrics.setSize;
            requestAnimationFrame(() => {
              setActiveCard(column);
              mutating = false;
            });
          } else if (atBottom) {
            mutating = true;
            cloneSet(column).forEach((clone) => column.appendChild(clone));
            requestAnimationFrame(() => {
              setActiveCard(column);
              mutating = false;
            });
          }

          clearTimeout(settleTimer);
          settleTimer = setTimeout(() => {
            if (mutating || stacked.matches) return;
            const active = activeCardOf(column);
            if (!active) return;
            const columnRect = column.getBoundingClientRect();
            const activeRect = active.getBoundingClientRect();
            const delta = (activeRect.top + activeRect.bottom) / 2 - (columnRect.top + columnRect.height / 2);
            if (Math.abs(delta) > 3) centerCard(column, active, true);
          }, 180);
        });
      }, { passive: true });

      Array.from(column.querySelectorAll('.merchant-card')).forEach((card) => {
        card.tabIndex = card.dataset.loopClone === 'true' || card.querySelector('.merchant-card-hit') ? -1 : 0;
        card.addEventListener('click', (event) => {
          if (event.target.closest('a,button')) return;
          centerCard(column, card, true);
        });
        card.addEventListener('keydown', (event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          centerCard(column, card, true);
        });
      });
    });

    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => merchantColumns.forEach((column) => layoutColumn(column, false)), 180);
    }, { passive: true });
  }

  /* -----------------------------------------------------------------------
     8. 文字进入：IntersectionObserver 在 16% 进入视口时触发
     ----------------------------------------------------------------------- */
  const reduceReveal = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceReveal) {
    const revealItems = [];
    const seenReveal = new Set();
    const addReveal = (el, delay) => {
      if (!el || seenReveal.has(el)) return;
      seenReveal.add(el);
      el.classList.add('reveal');
      if (delay) el.style.transitionDelay = delay + 'ms';
      revealItems.push(el);
    };

    document.querySelectorAll('main .section-intro, main .svc-intro-grid > div, main .about-story-block, main .about-place-block, main .about-facts-row, main .faq-intro, main .faq-item').forEach((el, i) => {
      addReveal(el, el.classList.contains('faq-item') ? (i % 4) * 60 : 0);
    });

    document.querySelectorAll('main .hero-grid > div:first-child, main .benchmark > div:first-child, main .contact-hero-copy').forEach((el) => addReveal(el, 0));

    [
      ['main .service-card', 60],
      ['main .report-item', 50],
      ['main .glossary-item', 50],
      ['main .svc-scope-item', 45],
      ['main .svc-deliverable', 40],
      ['main .svc-process-step', 40]
    ].forEach(([selector, step]) => {
      document.querySelectorAll(selector).forEach((el, i) => addReveal(el, (i % 4) * step));
    });

    document.querySelectorAll('main .svc-hero .wrap > h1, main .svc-hero .wrap > .svc-hero-en, main .svc-hero .wrap > .svc-hero-bottom').forEach((el, i) => addReveal(el, i * 90));

    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.16 });
      revealItems.forEach((el) => revealObserver.observe(el));
    } else {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    }
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
