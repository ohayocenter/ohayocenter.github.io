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

  var LABELS = {
    en: ['English', 'EN', 'en'],
    ja: ['日本語', '日本語', 'ja'],
    zh: ['简体中文', '简中', 'zh-Hans'],
    'zh-Hans': ['简体中文', '简中', 'zh-Hans'],
    'zh-Hant': ['繁體中文', '繁中', 'zh-Hant'],
    hk: ['廣東話', '粵', 'zh-HK'],
    yue: ['廣東話', '粵', 'zh-HK'],
    it: ['Italiano', 'IT', 'it'],
    pt: ['Português', 'PT', 'pt'],
    es: ['Español', 'ES', 'es'],
    fr: ['Français', 'FR', 'fr']
  };

  function injectSwitchCss() {
    if (document.getElementById('ohayo-lang-switch-css')) return;
    var css = document.createElement('style');
    css.id = 'ohayo-lang-switch-css';
    css.textContent = [
      '.ohayo-lang-switch{position:relative;display:inline-flex;align-items:center;margin:0 4px;flex-shrink:0;font-family:inherit}',
      '.ohayo-lang-switch .ls-btn{display:inline-flex;align-items:center;gap:3px;height:32px;padding:0 9px;border-radius:999px;border:1.5px solid #ffd2a6;background:#fff;color:#2c3e50;font-weight:800;font-size:.72rem;letter-spacing:.02em;cursor:pointer;white-space:nowrap;line-height:1;font-family:inherit}',
      '.ohayo-lang-switch .ls-btn:hover{border-color:#ff9f43}',
      '.ohayo-lang-switch .ls-globe{font-size:.95rem;line-height:1}',
      '.ohayo-lang-switch .ls-menu{display:none;position:absolute;right:0;top:calc(100% + 8px);min-width:148px;margin:0;padding:6px;list-style:none;background:#fff;border-radius:14px;box-shadow:0 10px 28px rgba(0,0,0,.16);border:1px solid #f1e3d3;z-index:2500}',
      '.ohayo-lang-switch.open .ls-menu{display:block}',
      '.ohayo-lang-switch .ls-menu button{display:block;width:100%;text-align:left;padding:8px 12px;border:0;background:none;border-radius:9px;font-size:.86rem;color:#2c3e50;cursor:pointer;font-family:inherit}',
      '.ohayo-lang-switch .ls-menu button:hover{background:#fff5eb}',
      '.ohayo-lang-switch .ls-menu button[aria-current="true"]{background:#fff5eb;color:#e67e22;font-weight:800}',
      'body.dark-mode .ohayo-lang-switch .ls-btn,body.dark-mode .ohayo-lang-switch .ls-menu,html.dark-mode .ohayo-lang-switch .ls-btn,html.dark-mode .ohayo-lang-switch .ls-menu{background:#1e293b;color:#e2e8f0;border-color:#475569}',
      'body.dark-mode .ohayo-lang-switch .ls-menu button,html.dark-mode .ohayo-lang-switch .ls-menu button{color:#e2e8f0}',
      'body.dark-mode .ohayo-lang-switch .ls-menu button:hover,body.dark-mode .ohayo-lang-switch .ls-menu button[aria-current="true"],html.dark-mode .ohayo-lang-switch .ls-menu button:hover,html.dark-mode .ohayo-lang-switch .ls-menu button[aria-current="true"]{background:#334155}',
      '@media (max-width:600px){.ohayo-lang-switch{margin:0 2px}.ohayo-lang-switch .ls-btn{height:28px;width:28px;padding:0;justify-content:center}.ohayo-lang-switch .ls-cur{display:none}.ohayo-lang-switch .ls-globe{font-size:.88rem}nav,nav.site-nav,.site-header-inner,.site-nav-inner{padding-left:10px!important;padding-right:10px!important;gap:6px!important}.logo a,.site-logo a,a.site-logo{gap:5px!important}.logo a span,.site-logo a span,a.site-logo span{display:inline-block;white-space:normal!important;max-width:5.6em;line-height:1.12;font-size:.82rem!important;vertical-align:middle}.ohayo-nav-icon,a.site-logo img{width:22px!important;height:22px!important}.nav-right,.ohayo-nav-right{gap:6px!important}.nav-links,.site-nav-links{gap:8px!important}.nav-links a,.site-nav-links a{font-size:.68rem!important;letter-spacing:.2px!important}.theme-btn,.ohayo-theme-btn{width:28px!important;height:28px!important;font-size:.85rem!important}}'
    ].join('\n');
    document.head.appendChild(css);
  }

  function mountHeaderSwitch(opts) {
    if (!opts || !Array.isArray(opts.codes) || !opts.codes.length) return null;
    injectSwitchCss();
    var host = document.querySelector('[data-lang-switch]')
      || document.querySelector('.nav-right')
      || document.querySelector('.ohayo-nav-right')
      || document.querySelector('.site-header-inner')
      || document.querySelector('.site-nav-inner')
      || document.querySelector('nav');
    if (!host) return null;

    var cur = opts.current || opts.codes[0];
    var box = document.getElementById('ohayoLangSwitch');
    if (!box) {
      box = document.createElement('div');
      box.id = 'ohayoLangSwitch';
      box.className = 'ohayo-lang-switch';
      box.setAttribute('data-no-i18n', '');
      box.innerHTML = '<button type="button" class="ls-btn" aria-haspopup="true" aria-expanded="false" aria-label="Language"><span class="ls-globe" aria-hidden="true">🌐</span><span class="ls-cur"></span></button><ul class="ls-menu" role="menu"></ul>';
      var theme = host.querySelector('.theme-btn, .ohayo-theme-btn');
      if (theme && theme.parentNode) theme.parentNode.insertBefore(box, theme); else host.appendChild(box);
      var btn = box.querySelector('.ls-btn');
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = box.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', function () {
        box.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          box.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    function render(activeCode) {
      cur = activeCode;
      var info = LABELS[cur] || [String(cur).toUpperCase(), String(cur).toUpperCase(), cur];
      box.querySelector('.ls-cur').textContent = info[1];
      var menu = box.querySelector('.ls-menu');
      menu.innerHTML = '';
      opts.codes.forEach(function (code) {
        var meta = LABELS[code] || [String(code).toUpperCase(), String(code).toUpperCase(), code];
        var li = document.createElement('li');
        li.setAttribute('role', 'none');
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'menuitem');
        b.setAttribute('lang', meta[2]);
        b.dataset.lang = code;
        if (code === cur) b.setAttribute('aria-current', 'true');
        b.textContent = meta[0];
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          box.classList.remove('open');
          box.querySelector('.ls-btn').setAttribute('aria-expanded', 'false');
          if (code !== cur) {
            window.OhayoLang.remember(code);
            render(code);
            if (typeof opts.onSelect === 'function') opts.onSelect(code);
          }
        });
        li.appendChild(b);
        menu.appendChild(li);
      });
    }

    render(cur);
    return { set: render, el: box };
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
      // Let shared parts (e.g. the MATERIAL menu) relabel without a reload.
      try { document.dispatchEvent(new CustomEvent('ohayo:lang', { detail: s })); } catch (e) { /* old browser */ }
    },
    mountHeaderSwitch: mountHeaderSwitch
  };
})();
