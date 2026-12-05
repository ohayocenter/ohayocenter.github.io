/* ==========================================================================
   OHAYO CENTER — carry the visitor's language choice between pages

   The top page (site-i18n.js) stores the chosen language in
   localStorage "ohayo_site_lang" (en, ja, zh-Hans, zh-Hant, yue, it, pt, es).
   Study pages have their own language buttons with their own codes
   (for example "hk" for Cantonese, "zh" for Simplified Chinese).

   OhayoLang.pick(codes, current)
     → the page code that matches the site language, if this page has it;
       otherwise `current` (the page keeps its usual behaviour).
   OhayoLang.remember(pageCode)
     → call when the visitor taps a language button on a page, so the
       top page and the other pages follow the same choice.

   Pages call these only through `window.OhayoLang && ...`, so a page still
   works exactly as before if this file cannot be loaded.
   ========================================================================== */
(function () {
  'use strict';
  var KEY = 'ohayo_site_lang';
  // site language → page codes to try, in order
  var TO_PAGE = {
    en: ['en'], ja: ['ja'], it: ['it'], pt: ['pt'], es: ['es'],
    yue: ['yue', 'hk'], 'zh-Hans': ['zh-Hans', 'zh'], 'zh-Hant': ['zh-Hant']
  };
  // page code → site language (codes not listed here are not saved)
  var TO_SITE = {
    en: 'en', ja: 'ja', it: 'it', pt: 'pt', es: 'es',
    yue: 'yue', hk: 'yue', 'zh-Hans': 'zh-Hans', zh: 'zh-Hans', 'zh-Hant': 'zh-Hant'
  };

  function siteLang() {
    try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; }
  }

  window.OhayoLang = {
    pick: function (codes, current) {
      var list = TO_PAGE[siteLang()];
      if (!list || !codes) return current;
      for (var i = 0; i < list.length; i++) {
        if (codes.indexOf(list[i]) !== -1) return list[i];
      }
      return current;
    },
    remember: function (pageCode) {
      var s = TO_SITE[pageCode];
      if (!s) return;
      try { localStorage.setItem(KEY, s); } catch (e) { /* storage off */ }
    }
  };
})();
