/* ==========================================================================
   OHAYO CENTER — the guide at the bottom of a study page, in the visitor's language

   For pages that do NOT use site-i18n.js (pages with their own language menu,
   and pages that are still in English only). It translates only the
   "Recommended Next", trial lesson and support parts.

   The language is the site language ("ohayo_site_lang"), the same one the
   MATERIAL menu uses. Texts: i18n/<lang>/guide.json (English text → translation).
   No saved language, no translation, or a loading problem → the English stays.
   Load it in the <head>:  <script src="i18n/guide-i18n.js" defer></script>
   ========================================================================== */
(function () {
  'use strict';
  var LANGS = { ja: 'ja', it: 'it', pt: 'pt', es: 'es', 'zh-Hans': 'zh-Hans', 'zh-Hant': 'zh-Hant', yue: 'zh-HK' };
  var PARTS = '.ohayo-cta-wrap, .support-section, .ohayo-support, footer';
  var BASE = document.currentScript.src.replace(/guide-i18n\.js.*$/, '');
  var dict = {}, asked = 0;
  var english = new WeakMap();  // text node → its English text
  var wrote = new WeakMap();    // text node → what this script wrote last

  function siteLang() {
    try { return localStorage.getItem('ohayo_site_lang') || 'en'; } catch (e) { return 'en'; }
  }
  function paint() {
    document.querySelectorAll(PARTS).forEach(function (part) {
      var walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT), n;
      while ((n = walker.nextNode())) {
        if (!english.has(n) || wrote.get(n) !== n.nodeValue) english.set(n, n.nodeValue);  // first visit, or the page changed it
        var en = english.get(n), key = en.replace(/\s+/g, ' ').trim();
        var has = key && Object.prototype.hasOwnProperty.call(dict, key);
        var want = has ? en.replace(/^(\s*)[\s\S]*?(\s*)$/, function (m, a, b) { return a + dict[key] + b; }) : en;
        wrote.set(n, want);
        if (n.nodeValue !== want) n.nodeValue = want;
      }
    });
  }
  function use(lang) {
    var mine = ++asked;
    function done(d) {
      if (mine !== asked) return;  // another language was chosen meanwhile
      dict = d;
      document.querySelectorAll('.ohayo-cta-wrap').forEach(function (e) { e.lang = LANGS[lang] || 'en'; });
      paint();
    }
    if (!LANGS[lang]) { done({}); return; }
    fetch(BASE + lang + '/guide.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(done, function () { done({}); });
  }
  document.addEventListener('ohayo:lang', function (e) { use(e.detail); });
  use(siteLang());
  // Some pages write these texts again themselves (Grammar Quest)
  var mo = new MutationObserver(function () { paint(); });
  document.querySelectorAll(PARTS).forEach(function (part) { mo.observe(part, { childList: true, characterData: true, subtree: true }); });
})();
