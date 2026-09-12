// YIFO — shared front-end behavior (no build step required)
document.addEventListener('DOMContentLoaded', function () {

  var root = document.documentElement;
  var header = document.querySelector('.site-header');

  /* Keep responsive navigation aligned to the real sticky-header height. */
  function syncHeaderHeight() {
    if (!header) return;
    root.style.setProperty('--header-height', Math.ceil(header.getBoundingClientRect().height) + 'px');
  }
  syncHeaderHeight();
  window.addEventListener('resize', syncHeaderHeight, { passive: true });

  /* Mobile / tablet nav toggle */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');

  function closeNav() {
    if (!toggle || !nav) return;
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('nav-open', open);
    });

    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        closeNav();
        toggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('open')) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      closeNav();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1100) closeNav();
    }, { passive: true });
  }

  /* Active nav link based on clean URL */
  var path = window.location.pathname.replace(/\/$/, '').split('/').pop() || 'home';
  document.querySelectorAll('.main-nav a[data-page]').forEach(function (a) {
    if (a.getAttribute('data-page') === path) a.classList.add('active');
  });

  /* Scroll reveal */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Generic filter chips (Programs / Projects / Stories / Resources) */
  document.querySelectorAll('[data-filter-group]').forEach(function (group) {
    var chips = group.querySelectorAll('.filter-chip');
    var targetSelector = group.getAttribute('data-filter-group');
    var items = document.querySelectorAll(targetSelector);
    var emptyState = document.querySelector(group.getAttribute('data-empty-state') || '[data-empty-state-target]');

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('is-active'); c.setAttribute('aria-pressed', 'false'); });
        chip.classList.add('is-active');
        chip.setAttribute('aria-pressed', 'true');
        var value = chip.getAttribute('data-filter');
        var visibleCount = 0;
        items.forEach(function (item) {
          var cats = (item.getAttribute('data-cats') || '').split(',');
          var show = value === 'all' || cats.indexOf(value) !== -1;
          item.style.display = show ? '' : 'none';
          if (show) visibleCount++;
        });
        if (emptyState) emptyState.style.display = visibleCount === 0 ? '' : 'none';
      });
    });
  });

  /* Site search (client-side, searches data-search-index text on visible cards) */
  var searchForm = document.querySelector('[data-site-search]');
  if (searchForm) {
    searchForm.addEventListener('submit', function (e) { e.preventDefault(); });
    var input = searchForm.querySelector('input');
    var emptyState = document.querySelector('[data-search-empty]');
    var cards = document.querySelectorAll('[data-search-index]');
    if (input) {
      input.addEventListener('input', function () {
        var q = input.value.trim().toLowerCase();
        var matches = 0;
        cards.forEach(function (card) {
          var hay = card.getAttribute('data-search-index').toLowerCase();
          var show = q === '' || hay.indexOf(q) !== -1;
          card.style.display = show ? '' : 'none';
          if (show) matches++;
        });
        if (emptyState) emptyState.style.display = (matches === 0 && q !== '') ? '' : 'none';
      });
    }
  }

  /* Accessible back-to-top control */
  var backToTop = document.querySelector('[data-back-to-top]');
  if (backToTop) {
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function updateBackToTop() {
      var visible = window.scrollY > 520;
      backToTop.classList.toggle('is-visible', visible);
      backToTop.setAttribute('aria-hidden', visible ? 'false' : 'true');
      backToTop.tabIndex = visible ? 0 : -1;
    }

    updateBackToTop();
    window.addEventListener('scroll', updateBackToTop, { passive: true });

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
});
