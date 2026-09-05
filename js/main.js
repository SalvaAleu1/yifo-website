// YIFO — shared front-end behavior (no build step required)
document.addEventListener('DOMContentLoaded', function () {

  /* Mobile nav toggle */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* Active nav link based on current page */
  var path = window.location.pathname.split('/').pop() || 'index.html';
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
    var resultsWrap = document.querySelector('[data-search-results]');
    var emptyState = document.querySelector('[data-search-empty]');
    var cards = document.querySelectorAll('[data-search-index]');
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

  /* Forms: contact / newsletter / volunteer — front-end only.
     In production these post to the CMS API layer (see /admin architecture notes). */
  document.querySelectorAll('form[data-demo-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('[data-form-status]');
      if (status) {
        status.textContent = form.getAttribute('data-success-message') || 'Thank you — your message has been received.';
        status.style.display = 'block';
      }
      form.reset();
    });
  });

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
});
