/* ===================================================================
   NEXORA — interactions
=================================================================== */

(function () {
  'use strict';

  /* ---------- Nav scroll state ---------- */
  const nav = document.getElementById('nav');
  function handleNavScroll() {
    if (window.scrollY > 12) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  handleNavScroll();
  window.addEventListener('scroll', handleNavScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  menuBtn.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    menuBtn.classList.toggle('active', isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      menuBtn.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  /* ---------- Theme toggle (dark default) ---------- */
  const themeToggle = document.getElementById('themeToggle');
  const iconMoon = document.getElementById('iconMoon');
  const SUN_PATH = '<circle cx="12" cy="12" r="4.6"/><path d="M12 2.5v2.4M12 19.1v2.4M4.2 4.2l1.7 1.7M18.1 18.1l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.2 19.8l1.7-1.7M18.1 5.9l1.7-1.7"/>';
  const MOON_PATH = '<path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>';

  function applyTheme(theme) {
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
      iconMoon.innerHTML = SUN_PATH;
    } else {
      document.documentElement.removeAttribute('data-theme');
      iconMoon.innerHTML = MOON_PATH;
    }
  }

  let currentTheme = 'dark';
  applyTheme(currentTheme);

  themeToggle.addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(currentTheme);
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ---------- Pricing toggle (monthly / yearly) ---------- */
  const billingToggle = document.getElementById('billingToggle');
  const ptMonthly = document.getElementById('ptMonthly');
  const ptYearly = document.getElementById('ptYearly');
  const priceValues = document.querySelectorAll('.price-value');
  const priceNotes = document.querySelectorAll('.price-billed-note');

  function setBilling(yearly) {
    billingToggle.setAttribute('aria-checked', String(yearly));
    ptMonthly.classList.toggle('active', !yearly);
    ptYearly.classList.toggle('active', yearly);

    priceValues.forEach((el) => {
      const target = yearly ? el.dataset.yearly : el.dataset.monthly;
      if (!target) return;
      el.style.opacity = '0';
      setTimeout(() => {
        el.textContent = target;
        el.style.opacity = '1';
      }, 120);
    });

    priceNotes.forEach((el) => {
      const note = yearly ? el.dataset.yearlyNote : el.dataset.monthlyNote;
      if (note) el.textContent = note;
    });
  }

  setBilling(false);
  billingToggle.addEventListener('click', () => {
    const isYearly = billingToggle.getAttribute('aria-checked') === 'true';
    setBilling(!isYearly);
  });

  /* ---------- Demo modal ---------- */
  const demoModal = document.getElementById('demoModal');
  const watchDemoBtn = document.getElementById('watchDemoBtn');
  const modalClose = document.getElementById('modalClose');

  function openModal() {
    demoModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    demoModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  watchDemoBtn.addEventListener('click', openModal);
  modalClose.addEventListener('click', closeModal);
  demoModal.addEventListener('click', (e) => {
    if (e.target === demoModal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && demoModal.classList.contains('open')) closeModal();
  });

  /* ---------- Subtle hero parallax on pointer move ---------- */
  const heroVisual = document.querySelector('.hero-visual');
  const dashboardMock = document.querySelector('.hero-visual .dashboard-mock');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroVisual && dashboardMock && !reduceMotion && window.matchMedia('(min-width: 1081px)').matches) {
    heroVisual.addEventListener('mousemove', (e) => {
      const rect = heroVisual.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      dashboardMock.style.transform =
        `perspective(1400px) rotateY(${(-4 + px * 4).toFixed(2)}deg) rotateX(${(1 - py * 3).toFixed(2)}deg)`;
    });
    heroVisual.addEventListener('mouseleave', () => {
      dashboardMock.style.transform = 'perspective(1400px) rotateY(-4deg) rotateX(1deg)';
    });
  }

  /* ---------- Signal canvas (signature element) ----------
     A drifting waveform field behind the hero — representing
     live business signal being read and converted into action.
  ------------------------------------------------------------ */
  const canvas = document.getElementById('signalCanvas');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let w, h, dpr;
    let t = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawWave(yBase, amplitude, freq, speed, hue, alpha, lineWidth) {
      ctx.beginPath();
      const step = 6;
      for (let x = 0; x <= w; x += step) {
        const y =
          yBase +
          Math.sin(x * freq + t * speed) * amplitude +
          Math.sin(x * freq * 2.3 + t * speed * 1.6) * amplitude * 0.3;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = hue;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }

    function render() {
      ctx.clearRect(0, 0, w, h);

      const lines = [
        { yBase: h * 0.32, amplitude: 22, freq: 0.0042, speed: 0.012, hue: '#7C6CF0', alpha: 0.35, lw: 1.4 },
        { yBase: h * 0.5, amplitude: 34, freq: 0.0032, speed: 0.009, hue: '#00D4FF', alpha: 0.28, lw: 1.6 },
        { yBase: h * 0.68, amplitude: 16, freq: 0.0055, speed: 0.015, hue: '#A78BFA', alpha: 0.22, lw: 1.2 },
      ];

      lines.forEach((l) => drawWave(l.yBase, l.amplitude, l.freq, l.speed, l.hue, l.alpha, l.lw));
      ctx.globalAlpha = 1;

      t += 1;
      requestAnimationFrame(render);
    }

    resize();
    render();
    window.addEventListener('resize', resize);
  }

  /* ---------- Smooth scroll for in-page anchors (CSS handles most;
     this adjusts for fixed nav height offset) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const navHeight = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();
