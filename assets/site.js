(function(){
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

  const closeMenu = () => {
    if (!menu || !toggle) return;
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden','true');
    toggle.setAttribute('aria-expanded','false');
    document.body.classList.remove('menu-open');
  };
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      menu.setAttribute('aria-hidden', String(!open));
      toggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('menu-open', open);
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  }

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

  const form = document.getElementById('diagnosticForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const status = document.getElementById('formStatus');
      if (status) status.textContent = '已收到。我们会在 1 个工作日内联系你。 / Request received. We will get back within one business day.';
      form.reset();
    });
  }

  document.querySelectorAll('.service-tabs a').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.service-tabs a').forEach((x) => x.classList.remove('active'));
      tab.classList.add('active');
    });
  });

  const principleTabs = Array.from(document.querySelectorAll('.principle-tab'));
  if (principleTabs.length) {
    const principlePanels = Array.from(document.querySelectorAll('.principle-panel'));
    const principleCount = document.getElementById('principleCount');
    const activatePrinciple = (index) => {
      principleTabs.forEach((tab, i) => {
        const active = i === index;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
      });
      principlePanels.forEach((panel, i) => {
        panel.classList.toggle('is-active', i === index);
        panel.hidden = i !== index;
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
  }

  const merchantColumns = Array.from(document.querySelectorAll('.merchant-column'));
  if (merchantColumns.length) {
    const stacked = window.matchMedia('(max-width: 760px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let resizeTimer;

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

    const centerCard = (column, card, smooth = true) => {
      if (!card) return;
      const columnRect = column.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const top = column.scrollTop + (cardRect.top - columnRect.top) - (column.clientHeight - cardRect.height) / 2 - activeOffset(column);
      column.scrollTo({ top: Math.max(0, top), behavior: smooth && !reducedMotion.matches ? 'smooth' : 'auto' });
    };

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

    const autoScrollSection = document.querySelector('.merchant-columns');
    if (autoScrollSection && !reducedMotion.matches) {
      const autoDelays = [1200, 2100, 3000, 3900];
      const autoInterval = 4200;
      const autoStates = new Map();
      let sectionVisible = false;

      merchantColumns.forEach((column, index) => {
        autoStates.set(column, {
          index,
          timer: null,
          pauseTimer: null,
          paused: false,
          started: false
        });
      });

      const canAutoScroll = (column) => {
        const state = autoStates.get(column);
        return state && !state.paused && sectionVisible && !stacked.matches && !reducedMotion.matches && !document.hidden && column.scrollHeight > column.clientHeight + 4;
      };

      const clearAutoTimer = (column) => {
        const state = autoStates.get(column);
        if (!state) return;
        if (state.timer) window.clearTimeout(state.timer);
        state.timer = null;
      };

      const scheduleAuto = (column, first = false) => {
        const state = autoStates.get(column);
        if (!state) return;
        clearAutoTimer(column);
        if (!canAutoScroll(column)) return;
        const delay = first ? (autoDelays[state.index] || 1200 + state.index * 900) : autoInterval;
        state.timer = window.setTimeout(() => {
          state.timer = null;
          if (!canAutoScroll(column)) return;
          const active = activeCardOf(column);
          const cards = Array.from(column.querySelectorAll('.merchant-card'));
          if (!active || !cards.length) {
            scheduleAuto(column);
            return;
          }
          const index = cards.indexOf(active);
          const next = cards[index + 1];
          if (!next) {
            cloneSet(column).forEach((clone) => column.appendChild(clone));
            scheduleAuto(column);
            return;
          }
          centerCard(column, next, true);
          scheduleAuto(column);
        }, delay);
      };

      const startAll = () => {
        merchantColumns.forEach((column, index) => {
          const state = autoStates.get(column);
          if (!state) return;
          scheduleAuto(column, !state.started);
          state.started = true;
        });
      };

      const stopAll = () => merchantColumns.forEach(clearAutoTimer);

      merchantColumns.forEach((column) => {
        const state = autoStates.get(column);

        const pause = (resumeAfter = 0) => {
          if (!state) return;
          state.paused = true;
          clearAutoTimer(column);
          if (state.pauseTimer) window.clearTimeout(state.pauseTimer);
          if (resumeAfter > 0) {
            state.pauseTimer = window.setTimeout(() => {
              state.paused = false;
              state.pauseTimer = null;
              scheduleAuto(column);
            }, resumeAfter);
          }
        };

        const resume = () => {
          if (!state) return;
          state.paused = false;
          if (state.pauseTimer) window.clearTimeout(state.pauseTimer);
          state.pauseTimer = null;
          scheduleAuto(column);
        };

        column.addEventListener('pointerenter', () => pause());
        column.addEventListener('pointerleave', () => resume());
        column.addEventListener('focusin', () => pause());
        column.addEventListener('focusout', (event) => {
          if (!column.contains(event.relatedTarget)) resume();
        });
        column.addEventListener('pointerdown', () => pause(5000), { passive: true });
        column.addEventListener('wheel', () => pause(4500), { passive: true });
        column.addEventListener('touchstart', () => pause(5000), { passive: true });
        column.addEventListener('keydown', () => pause(4500));
      });

      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            sectionVisible = entry.isIntersecting;
            if (sectionVisible) startAll();
            else stopAll();
          });
        }, { threshold: 0.15 }).observe(autoScrollSection);
      } else {
        sectionVisible = true;
        startAll();
      }

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopAll();
        else startAll();
      });

      stacked.addEventListener?.('change', () => {
        if (stacked.matches) stopAll();
        else startAll();
      });

      reducedMotion.addEventListener?.('change', () => {
        if (reducedMotion.matches) stopAll();
        else startAll();
      });
    }

    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => merchantColumns.forEach((column) => layoutColumn(column, false)), 180);
    }, { passive: true });
  }

  // text reveal: 700ms fade + 28px rise, triggered at 16% viewport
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
