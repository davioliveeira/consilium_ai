/* Consilium FAQ accordion */
(function () {
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var isOpen = item.classList.contains('faq-item--open');

      // Close all
      document.querySelectorAll('.faq-item--open').forEach(function (open) {
        open.classList.remove('faq-item--open');
      });

      // Open clicked if it was closed
      if (!isOpen) {
        item.classList.add('faq-item--open');
      }
    });
  });
})();
