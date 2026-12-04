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

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
