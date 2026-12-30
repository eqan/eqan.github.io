/* Carries the chosen theme across the Work and Personal pages. */
(function () {
  'use strict';

  var KEY = 'portfolio-theme';

  // Below 1200px, and in Firefox, the highlight slides the moment a label is tapped, then the page changes.
  // Done here because not every browser animates across pages.
  var slides = [], tapped = null;

  function slide(link) {
    var current = link.parentNode.querySelector('[aria-current="page"]');
    var from = current.getBoundingClientRect(), to = link.getBoundingClientRect();
    var timing = { duration: 260, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' };
    var on = getComputedStyle(current).color, off = getComputedStyle(link).color;

    // Keep the tapped label above the highlight as it arrives underneath.
    tapped = link;
    link.style.zIndex = '1';
    slides = [
      current.animate([{ left: '0px', right: '0px' }, { left: (to.left - from.left) + 'px', right: (from.right - to.right) + 'px' }],
        Object.assign({ pseudoElement: '::before' }, timing)),
      current.animate([{ color: on }, { color: off }], timing),
      link.animate([{ color: off }, { color: on }], timing)
    ];
    slides[0].onfinish = function () { window.location.assign(link.href); };
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest('.mode-switch a:not([aria-current])');
    if (!link) return;
    try { sessionStorage.setItem('mode-switched', '1'); } catch (err) {}
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || !link.animate) return;
    // Also at any width in Firefox, whose support varies, and in browsers without page transitions.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var firefox = window.CSS && CSS.supports('-moz-appearance', 'none');
    if (!firefox && 'onpagereveal' in window && !window.matchMedia('(max-width: 1199px)').matches) return;
    event.preventDefault();
    if (!tapped) slide(link);
  });

  // Coming back with the Back button can restore the page mid-slide.
  window.addEventListener('pageshow', function (event) {
    if (!event.persisted || !tapped) return;
    slides.forEach(function (animation) { animation.cancel(); });
    tapped.style.zIndex = '';
    tapped = null;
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
