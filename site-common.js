/* ==========================================================================
   OHAYO CENTER — shared dark-mode button for the study page header

   Load it right after the header:  <script src="site-common.js"></script>

   The 🌙 button in the header carries data-ohayo-theme.
   - data-ohayo-theme=""            → this script switches body.dark-mode and
                                       saves the choice in localStorage
                                       "ohayo_theme" (shared by every page).
   - data-ohayo-theme="toggleTheme" → the page has its own dark mode; the
                                       button calls window.toggleTheme().
   - data-ohayo-theme="page"        → the page's own script handles the click
                                       (it finds the button by its id); this
                                       script only keeps the icon right.
   The icon shows 🌙 in light mode and ☀️ in dark mode, whichever way the
   page changed it (body.dark-mode or body[data-theme="dark"]).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__ohayoSiteCommon) return;
  window.__ohayoSiteCommon = true;

  var KEY = 'ohayo_theme';
  var body = document.body;
  if (!body) return;

  function buttons() {
    return document.querySelectorAll('.ohayo-site-nav [data-ohayo-theme]');
  }
  function isDark() {
    return body.classList.contains('dark-mode') || body.getAttribute('data-theme') === 'dark';
  }
  function paint() {
    var dark = isDark();
    var list = buttons();
    for (var i = 0; i < list.length; i++) {
      var icon = dark ? '☀️' : '🌙';
      if (list[i].textContent !== icon) list[i].textContent = icon;
      list[i].setAttribute('aria-pressed', dark ? 'true' : 'false');
    }
  }
  function defaultToggle() {
    var next = !body.classList.contains('dark-mode');
    body.classList.toggle('dark-mode', next);
    try { localStorage.setItem(KEY, next ? 'dark' : 'light'); } catch (e) { /* storage off */ }
  }

  var list = buttons();
  var pageManaged = false;
  for (var i = 0; i < list.length; i++) {
    (function (btn) {
      var fnName = btn.getAttribute('data-ohayo-theme') || '';
      if (fnName) pageManaged = true;
      if (fnName === 'page') return;
      btn.addEventListener('click', function () {
        var fn = fnName ? window[fnName] : null;
        if (typeof fn === 'function') fn(); else defaultToggle();
        paint();
      });
    })(list[i]);
  }

  // Pages that use the shared switch: apply the saved choice straight away.
  if (!pageManaged) {
    try { if (localStorage.getItem(KEY) === 'dark') body.classList.add('dark-mode'); } catch (e) { /* storage off */ }
  }

  // Keep the icon right when the page changes the theme some other way.
  if (window.MutationObserver) {
    new MutationObserver(paint).observe(body, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  }
  paint();

  // Load shared PWA app shell (standalone bottom tab bar + service worker)
  if (!window.__ohayoPwaLoaded) {
    var pwaScript = document.createElement('script');
    pwaScript.src = 'pwa-app.js?v=3';
    pwaScript.defer = true;
    document.head.appendChild(pwaScript);
  }
})();
