/* Consilium Form — Formspark submit + validation + UI states */
(function () {
  var FORMSPARK_ID = 'YOUR_FORMSPARK_FORM_ID'; // Replace before deploy

  var form = document.getElementById('lead-form');
  if (!form) return;

  var submitBtn = form.querySelector('[data-submit]');
  var btnText = submitBtn ? submitBtn.querySelector('[data-btn-text]') : null;
  var msgEl = document.getElementById('form-message');

  function setError(fieldId, msg) {
    var el = document.getElementById(fieldId + '-error');
    if (el) {
      el.textContent = msg;
      el.classList.add('form-error--visible');
    }
  }

  function clearErrors() {
    form.querySelectorAll('.form-error').forEach(function (el) {
      el.classList.remove('form-error--visible');
    });
  }

  function validate() {
    var ok = true;
    var name = form.querySelector('[name="name"]').value.trim();
    var firm = form.querySelector('[name="firm"]').value.trim();
    var email = form.querySelector('[name="email"]').value.trim();
    var role = form.querySelector('[name="role"]').value;
    var aum = form.querySelector('[name="aum"]').value;

    if (!name) { setError('name', 'Please enter your full name.'); ok = false; }
    if (!firm) { setError('firm', 'Please enter your firm name.'); ok = false; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('email', 'Please enter a valid work email.'); ok = false;
    }
    if (!role) { setError('role', 'Please select your role.'); ok = false; }
    if (!aum) { setError('aum', 'Please select your AUM range.'); ok = false; }
    return ok;
  }

  function setLoading(on) {
    submitBtn.disabled = on;
    if (btnText) btnText.textContent = on ? 'Sending…' : 'Send me the 3 reports →';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearErrors();
    if (!validate()) {
      if (typeof window.plausible === 'function') window.plausible('form_error');
      return;
    }

    setLoading(true);

    var data = new FormData(form);
    var body = {};
    data.forEach(function (v, k) { body[k] = v; });

    fetch('https://submit.formspark.io/f/' + FORMSPARK_ID, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(function (res) {
        if (!res.ok) throw new Error('submit_failed');
        if (typeof window.plausible === 'function') window.plausible('form_submit');
        window.location.href = '/thank-you/?name=' + encodeURIComponent(body.name.split(' ')[0]) + '&email=' + encodeURIComponent(body.email);
      })
      .catch(function () {
        setLoading(false);
        if (msgEl) {
          msgEl.textContent = 'Something went wrong. Please try again or email us directly.';
          msgEl.classList.add('form-error--visible');
        }
      });
  });
})();
