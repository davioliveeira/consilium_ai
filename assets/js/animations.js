/* Consilium V2 — Scroll animations & micro-interactions (Motion One powered) */
(function () {
  'use strict';

  /* ── Motion One detection (graceful fallback if CDN fails) ── */
  var M = (typeof window !== 'undefined' && window.Motion) ? window.Motion : null;
  var hasMotion = !!(M && M.animate && M.inView);

  /* Premium easing curves */
  var EASE_OUT_EXPO = [0.16, 1, 0.3, 1];
  var EASE_OUT_QUART = [0.25, 1, 0.5, 1];

  /* ── Stagger: assign delays to direct children (legacy CSS fallback) ── */
  function initStagger() {
    document.querySelectorAll('[data-stagger]').forEach(function (parent) {
      Array.from(parent.children).forEach(function (child, i) {
        if (!child.hasAttribute('data-reveal')) {
          child.setAttribute('data-reveal', '');
        }
        child.setAttribute('data-reveal-delay', i * 90);
      });
    });
  }

  /* ── Reveal: Motion One inView() with IntersectionObserver fallback ── */
  function initReveal() {
    var all = document.querySelectorAll('[data-reveal]');
    if (!all.length) return;

    /* No IO at all → reveal everything immediately */
    if (!('IntersectionObserver' in window)) {
      all.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    /* Motion One path: richer easing + per-element delays */
    if (hasMotion) {
      M.inView('[data-reveal]', function (info) {
        var el = info.target;
        var delay = parseInt(el.getAttribute('data-reveal-delay') || '0', 10) / 1000;

        /* Mark visible so any CSS that depends on .is-visible still works */
        el.classList.add('is-visible');

        try {
          M.animate(
            el,
            { opacity: [0, 1], transform: ['translateY(32px)', 'translateY(0px)'] },
            { duration: 0.7, delay: delay, easing: EASE_OUT_EXPO }
          );
        } catch (e) { /* swallow — class is already applied */ }
      }, { margin: '0px 0px -10% 0px' });
      return;
    }

    /* Legacy IO path */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseInt(el.getAttribute('data-reveal-delay') || '0', 10);
        setTimeout(function () { el.classList.add('is-visible'); }, delay);
        io.unobserve(el);
      });
    }, { threshold: 0, rootMargin: '200px 0px' });

    all.forEach(function (el) { io.observe(el); });
  }

  /* ── Hero entrance: stagger floating cards + headline ── */
  function initHeroEntrance() {
    if (!hasMotion) return;

    var floatCards = document.querySelectorAll('.hero__card-float');
    if (floatCards.length) {
      try {
        M.animate(
          floatCards,
          { opacity: [0, 1], transform: ['translateY(40px) scale(0.96)', 'translateY(0px) scale(1)'] },
          {
            delay: M.stagger ? M.stagger(0.15, { start: 0.2 }) : 0.2,
            duration: 0.9,
            easing: EASE_OUT_EXPO
          }
        );
      } catch (e) {}
    }

    /* Headline + eyebrow + CTAs sequenced entrance */
    var heroSequence = [
      '.hero__eyebrow',
      '.hero__title, h1.hero__title, .hero h1',
      '.hero__subtitle, .hero p',
      '.hero__ctas'
    ];

    heroSequence.forEach(function (sel, i) {
      var el = document.querySelector(sel);
      if (!el) return;
      try {
        M.animate(
          el,
          { opacity: [0, 1], transform: ['translateY(24px)', 'translateY(0px)'] },
          { duration: 0.8, delay: 0.1 + i * 0.12, easing: EASE_OUT_EXPO }
        );
      } catch (e) {}
    });
  }

  /* ── Nav scroll behavior + Motion-driven blur ── */
  function initNav() {
    var nav = document.getElementById('top-nav');
    if (!nav) return;
    var last = 0;
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      nav.classList.toggle('top-nav--scrolled', y > 20);
      if (y > last + 10 && y > 120) {
        nav.classList.add('top-nav--hidden');
      } else if (y < last - 4) {
        nav.classList.remove('top-nav--hidden');
      }
      last = y;
    }, { passive: true });

    /* Motion One scroll-linked backdrop blur (progressive enhancement) */
    if (hasMotion && M.scroll) {
      try {
        M.scroll(
          function (progress) {
            /* progress: 0 → 1 over the first 200px of scroll */
            var blur = Math.min(progress, 1) * 16;
            nav.style.backdropFilter = 'blur(' + blur + 'px)';
            nav.style.webkitBackdropFilter = 'blur(' + blur + 'px)';
          },
          { offset: ['0px start', '200px start'] }
        );
      } catch (e) { /* offset API differences across versions — silently skip */ }
    }
  }

  /* ── Counter animation (Motion One driven when available) ── */
  function animateCountMotion(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-count-suffix') || '';
    var isInt = Number.isInteger(target);

    try {
      M.animate(0, target, {
        duration: 1.6,
        easing: EASE_OUT_QUART,
        onUpdate: function (v) {
          el.textContent = (isInt ? Math.round(v) : v.toFixed(2)) + suffix;
        }
      });
    } catch (e) {
      animateCountManual(el);
    }
  }

  function animateCountManual(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-count-suffix') || '';
    var start = null;
    var duration = 1400;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var ease = 1 - Math.pow(1 - p, 3);
      el.textContent = (Number.isInteger(target) ? Math.round(target * ease) : (target * ease).toFixed(2)) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function initCounters() {
    var els = document.querySelectorAll('[data-count]');
    if (!els.length) return;

    if (hasMotion) {
      els.forEach(function (el) {
        M.inView(el, function () {
          animateCountMotion(el);
        }, { margin: '0px 0px -10% 0px' });
      });
      return;
    }

    if (!('IntersectionObserver' in window)) {
      els.forEach(animateCountManual);
      return;
    }

    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCountManual(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    els.forEach(function (el) { cio.observe(el); });
  }

  /* ── Cursor glow on dark sections ── */
  function initCursorGlow() {
    document.querySelectorAll('.band--dark, .hero').forEach(function (section) {
      var glow = document.createElement('div');
      glow.className = 'cursor-glow';
      section.style.position = 'relative';
      section.appendChild(glow);
      section.addEventListener('mousemove', function (e) {
        var r = section.getBoundingClientRect();
        glow.style.left = (e.clientX - r.left) + 'px';
        glow.style.top = (e.clientY - r.top) + 'px';
        glow.style.opacity = '1';
      });
      section.addEventListener('mouseleave', function () { glow.style.opacity = '0'; });
    });
  }

  /* ── Pipeline hover ── */
  function initPipeline() {
    document.querySelectorAll('.pipeline-layer').forEach(function (layer) {
      layer.addEventListener('mouseenter', function () { layer.classList.add('pipeline-layer--active'); });
      layer.addEventListener('mouseleave', function () { layer.classList.remove('pipeline-layer--active'); });
    });
  }

  /* ── Parallax hero cards (Motion One scroll-linked, manual fallback) ── */
  function initParallax() {
    var cards = document.querySelectorAll('.hero__card-float');
    if (!cards.length) return;
    var hero = document.querySelector('.hero');

    if (hasMotion && M.scroll && hero) {
      cards.forEach(function (card, i) {
        var amount = (i % 2 === 0) ? -80 : -40;
        try {
          M.scroll(
            M.animate(card, { transform: ['translateY(0px)', 'translateY(' + amount + 'px)'] }, { easing: 'linear' }),
            { target: hero, offset: ['start start', 'end start'] }
          );
        } catch (e) {
          /* fallback to scroll listener below */
        }
      });
      return;
    }

    /* Legacy manual parallax */
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      cards.forEach(function (c, i) {
        c.style.transform = 'translateY(' + (y * (i % 2 === 0 ? 0.05 : 0.03)) + 'px)';
      });
    }, { passive: true });
  }

  /* ── Run all ── */
  initStagger();                                       // assign data-reveal to stagger children before js-ready
  document.documentElement.classList.add('js-ready');  // unlocks CSS reveal hides
  initReveal();
  initHeroEntrance();
  initNav();
  initCounters();
  initCursorGlow();
  initPipeline();
  initParallax();

})();
