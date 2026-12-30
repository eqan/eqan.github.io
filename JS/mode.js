/* Carries the chosen theme across the Work and Personal pages. */
(function () {
  'use strict';

  var KEY = 'portfolio-theme';

  document.addEventListener('click', function (event) {
    if (event.target.closest('.mode-switch a:not([aria-current])')) {
      try { sessionStorage.setItem('mode-switched', '1'); } catch (err) {}
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    var saved;
    try { saved = sessionStorage.getItem(KEY); } catch (err) { return; }

    Array.prototype.forEach.call(document.querySelectorAll('.preview-theme'), function (button) {
      button.addEventListener('click', function () {
        try { sessionStorage.setItem(KEY, button.getAttribute('data-theme')); } catch (err) {}
      });
      if (button.getAttribute('data-theme') === saved && window.applyPortfolioTheme) {
        window.applyPortfolioTheme(button);
      }
    });
  });
})();
