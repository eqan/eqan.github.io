/*!
 * Site init logic.
 * Owns: section anchor scrolling, side-nav toggle, carousel equal-height,
 *       and the `interaction-in` reveal toggle that drives scroll animations.
 */
(function () {
  'use strict';

  function ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback, { once: true });
    } else {
      callback();
    }
  }

  function each(selector, callback) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), callback);
  }

  var suppressNavObserverUntil = 0;

  ready(function () {
    function smoothScrollTo(target) {
      var top = target.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top, behavior: 'smooth' });
    }

    document.addEventListener('click', function (event) {
      var link = event.target.closest('.goto-section');
      if (!link) return;

      var href = link.getAttribute('href');
      var target = href ? document.querySelector(href) : null;
      if (!target) return;

      event.preventDefault();

      if (link.classList.contains('sections-nav-link')) {
        each('.sections-nav-link', function (navLink) {
          navLink.classList.toggle('active', navLink === link);
        });
        suppressNavObserverUntil = Date.now() + 700;
        document.body.classList.remove('sections-nav-in');
      }

      if (window.matchMedia('(min-width: 1200px)').matches) {
        smoothScrollTo(target);
      } else {
        setTimeout(function () { smoothScrollTo(target); }, 220);
      }
    });

    each('.sections-nav-toggler', function (button) {
      button.addEventListener('click', function () {
        document.body.classList.toggle('sections-nav-in');
      });
    });
  });

  ready(function () {
    function equalizeCarousels() {
      each('.carousel', function (carousel) {
        var items = carousel.querySelectorAll('.carousel-item');
        Array.prototype.forEach.call(items, function (item) {
          item.style.minHeight = '0';
        });
        var max = 0;
        Array.prototype.forEach.call(items, function (item) {
          var h = item.getBoundingClientRect().height;
          if (h > max) max = h;
        });
        Array.prototype.forEach.call(items, function (item) {
          item.style.minHeight = max + 'px';
        });
      });
    }
    equalizeCarousels();
    window.addEventListener('resize', equalizeCarousels);
  });

  ready(function () {
    var sections = Array.prototype.slice.call(document.querySelectorAll('.section'));
    if (!sections.length) return;
    var navLinks = [];

    function getNavLinks() {
      navLinks = Array.prototype.slice.call(document.querySelectorAll('.sections-nav-link[href^="#"]'));
      return navLinks;
    }

    function reveal(el) {
      if (el) el.classList.add('interaction-in');
    }

    function setActive(section) {
      if (!section || !section.id) return;
      if (!navLinks.length) getNavLinks();
      navLinks.forEach(function (link) {
        link.classList.toggle('active', link.getAttribute('href') === '#' + section.id);
      });
    }

    reveal(sections[0]);
    setActive(sections[0]);

    function shouldReveal(rect, viewportHeight) {
      if (rect.top < 0 || rect.bottom <= 0) return true;
      return rect.top < viewportHeight * 0.78;
    }

    function revealReachedSections() {
      var viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      var active = sections[0];

      sections.forEach(function (section) {
        var rect = section.getBoundingClientRect();
        if (shouldReveal(rect, viewportHeight)) reveal(section);
        if (rect.top < viewportHeight * 0.55 && rect.bottom > 0) active = section;
      });

      if (active && Date.now() > suppressNavObserverUntil) setActive(active);
    }

    var scrollRaf = 0;
    function onScroll() {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(function () {
        scrollRaf = 0;
        revealReachedSections();
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', revealReachedSections);
    window.addEventListener('orientationchange', revealReachedSections);
    if ('onscrollend' in window) window.addEventListener('scrollend', revealReachedSections);
    window.addEventListener('portfolio:content-ready', revealReachedSections);

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        var viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        entries.forEach(function (entry) {
          if (entry.isIntersecting || shouldReveal(entry.boundingClientRect, viewportHeight)) {
            reveal(entry.target);
          }
        });
        revealReachedSections();
      }, { rootMargin: '0px 0px -22% 0px', threshold: 0.08 });

      sections.forEach(function (section) {
        observer.observe(section);
      });
    }

    revealReachedSections();
    setTimeout(revealReachedSections, 300);
  });

  ready(function () {
    var heroAvatar = document.getElementById('hero-avatar-trigger');
    var fullResSrc = heroAvatar ? heroAvatar.getAttribute('data-fullres-src') : '';
    if (!heroAvatar || !fullResSrc) return;

    function upgradeHeroAvatar() {
      if (heroAvatar.currentSrc.indexOf(fullResSrc) !== -1 || heroAvatar.src.indexOf(fullResSrc) !== -1) return;
      heroAvatar.src = fullResSrc;
      heroAvatar.srcset = fullResSrc + ' 867w';
    }

    function upgradeAfterWindowLoad() {
      if (document.readyState === 'complete') {
        upgradeHeroAvatar();
      } else {
        window.addEventListener('load', upgradeHeroAvatar, { once: true });
      }
    }

    if (window.PortfolioCacheAsset) {
      window.PortfolioCacheAsset(fullResSrc);
    }

    if (!window.caches || !window.caches.match) {
      upgradeAfterWindowLoad();
      return;
    }

    window.caches.match(fullResSrc).then(function (cachedResponse) {
      if (cachedResponse) {
        upgradeHeroAvatar();
        return;
      }

      upgradeAfterWindowLoad();
    }).catch(function () {
      upgradeAfterWindowLoad();
    });
  });
})();
