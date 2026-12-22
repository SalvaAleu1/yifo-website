// YIFO: menu, activity filters and the contact form.
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Menu */
  var toggle = $('.nav-toggle'), nav = $('.main-nav'), subs = $$('.has-sub > button');
  function closeSubs(except) { subs.forEach(function (b) { if (b !== except) b.setAttribute('aria-expanded', 'false'); }); }
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
    document.body.classList.toggle('nav-open', open);
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  subs.forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true';
      closeSubs(b);
      b.setAttribute('aria-expanded', String(!open));
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.has-sub')) closeSubs(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openSub = subs.filter(function (b) { return b.getAttribute('aria-expanded') === 'true'; })[0];
    if (openSub) { closeSubs(); openSub.focus(); }
    else if (nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });
  nav.addEventListener('focusout', function (e) { if (e.relatedTarget && !nav.contains(e.relatedTarget)) closeSubs(); });
  window.matchMedia('(min-width:1025px)').addEventListener('change', function () { setMenu(false); closeSubs(); });

  /* Activities: filter by project, 12 at a time */
  var log = $('[data-log]');
  if (log) {
    var items = $$('.log-item', log), more = $('[data-more]'), count = $('[data-count]'), filters = $('[data-filters]');
    var STEP = 12, shown = STEP, current = 'all';
    var draw = function () {
      var match = items.filter(function (i) { return current === 'all' || i.dataset.project === current; });
      items.forEach(function (i) { i.hidden = true; });
      match.slice(0, shown).forEach(function (i) { i.hidden = false; });
      more.hidden = match.length <= shown;
      count.textContent = 'Showing ' + Math.min(shown, match.length) + ' of ' + match.length + (match.length === 1 ? ' activity' : ' activities');
    };
    var pick = function (value) {
      current = value; shown = STEP;
      $$('button', filters).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === value)); });
      draw();
    };
    more.addEventListener('click', function () {
      var from = items.filter(function (i) { return !i.hidden; }).length;
      shown += STEP; draw();
      var next = items.filter(function (i) { return !i.hidden; })[from];
      if (next) $('a', next).focus();
    });
    if (filters) {
      filters.hidden = false;
      filters.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        pick(b.dataset.filter);
        history.replaceState(null, '', b.dataset.filter === 'all' ? location.pathname : '?project=' + b.dataset.filter);
      });
      var wanted = new URLSearchParams(location.search).get('project');
      if (wanted && $$('button', filters).some(function (b) { return b.dataset.filter === wanted; })) pick(wanted); else draw();
    } else draw();
  }

  /* Contact form: writes the message in the visitor's own email app */
  var form = $('[data-mail-form]');
  if (form) {
    var topic = new URLSearchParams(location.search).get('topic'), select = form.elements.topic;
    if (topic) $$('option', select).forEach(function (o) { if (o.dataset.topic === topic) select.value = o.value; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var body = f.message.value + '\n\n' + f.name.value + (f.organization.value ? '\n' + f.organization.value : '');
      location.href = 'mailto:info@yifoss.org?subject=' + encodeURIComponent(f.topic.value + ': message from ' + f.name.value) + '&body=' + encodeURIComponent(body);
      $('[data-mail-note]').hidden = false;
    });
  }
})();
