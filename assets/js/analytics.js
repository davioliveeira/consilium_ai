/* Consilium Analytics — Plausible custom events */
(function () {
  function fire(name, props) {
    if (typeof window.plausible !== 'function') return;
    window.plausible(name, props ? { props } : undefined);
  }

  // Page scroll milestones
  var fired = {};
  window.addEventListener('scroll', function () {
    var pct = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
    if (pct >= 25 && !fired['scroll_25']) { fired['scroll_25'] = true; fire('scroll_25'); }
    if (pct >= 50 && !fired['scroll_50']) { fired['scroll_50'] = true; fire('scroll_to_cta'); }
    if (pct >= 75 && !fired['scroll_75']) { fired['scroll_75'] = true; fire('scroll_75'); }
  }, { passive: true });

  // Form events — delegated
  document.addEventListener('focusin', function (e) {
    if (e.target.closest('#lead-form') && !fired['form_start']) {
      fired['form_start'] = true;
      fire('form_start');
    }
  });

  document.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'lead-form') {
      fire('form_submit');
    }
  });

  // CTA click tracking
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-track]');
    if (el) fire('cta_click', { label: el.getAttribute('data-track') });
  });
})();
