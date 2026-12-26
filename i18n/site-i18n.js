/* ==========================================================================
   OHAYO CENTER — site language switch (EN / 日本語 / 简体中文 / 繁體中文 / 廣東話 /
   Italiano / Português / Español)

   The pages are written in English. This script swaps the English interface
   text for the chosen language, using dictionaries in i18n/<lang>/<page>.json.
   Japanese study content is never translated (it simply has no dictionary key).

   Units (the same rules are used by the extraction tool):
   - "html" unit: an element whose direct text mixes with simple inline tags
     (b, i, a, span…) and has no ids, so the whole sentence is translated as one.
     Key = its innerHTML with spaces collapsed.
   - "text" unit: any other text node that contains Latin letters.
     Key = the text with spaces collapsed.
   - attributes: placeholder, title, aria-label.
   Add data-no-i18n to an element to keep it as it is.
   ========================================================================== */
(() => {
  'use strict';
  const LANGS = [
    ['en', 'English'], ['ja', '日本語'], ['zh-Hans', '简体中文'], ['zh-Hant', '繁體中文'],
    ['yue', '廣東話'], ['it', 'Italiano'], ['pt', 'Português'], ['es', 'Español']
  ];
  const SHORT = { en: 'EN', ja: '日本語', 'zh-Hans': '简中', 'zh-Hant': '繁中', yue: '粵', it: 'IT', pt: 'PT', es: 'ES' };
  const HTML_LANG = { en: 'en', ja: 'ja', 'zh-Hans': 'zh-Hans', 'zh-Hant': 'zh-Hant', yue: 'zh-HK', it: 'it', pt: 'pt', es: 'es' };
  const KEY = 'ohayo_site_lang';
  const BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/site-i18n\.js.*$/, '') : 'i18n/';
  const PAGE = document.documentElement.dataset.i18nPage || 'index';

  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE', 'PRE', 'SVG', 'svg', 'IFRAME', 'SELECT', 'OPTION']);
  const INLINE = new Set(['B', 'STRONG', 'I', 'EM', 'SMALL', 'BR', 'SPAN', 'A', 'U', 'MARK', 'SUP', 'SUB', 'RUBY', 'RT', 'RP']);
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  const LATIN = /[A-Za-z]{2,}/;
  const norm = s => s.replace(/\s+/g, ' ').trim();

  function detect() {
    try { const s = localStorage.getItem(KEY); if (s && LANGS.some(l => l[0] === s)) return s; } catch (e) { /* storage off */ }
    const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']).map(x => String(x).toLowerCase());
    for (const l of list) {
      if (l.startsWith('ja')) return 'ja';
      if (l === 'yue' || l.startsWith('yue') || l === 'zh-hk' || l === 'zh-mo') return 'yue';
      if (l === 'zh-tw' || l.startsWith('zh-hant')) return 'zh-Hant';
      if (l.startsWith('zh')) return 'zh-Hans';
      if (l.startsWith('it')) return 'it';
      if (l.startsWith('pt')) return 'pt';
      if (l.startsWith('es')) return 'es';
      if (l.startsWith('en')) return 'en';
    }
    return 'en';
  }

  let lang = detect();
  let dict = {};      // key -> translation for the current language
  let res = [];       // [RegExp, replacement] for text with numbers
  const origText = new WeakMap();  // text node -> English text
  const origHTML = new WeakMap();  // element -> English innerHTML
  const origAttr = new WeakMap();  // element -> {attr: English}
  const wrote = new WeakMap();     // node -> the value this script wrote last

  function skipped(el) {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      if (SKIP_TAGS.has(e.tagName) || (e.hasAttribute && e.hasAttribute('data-no-i18n'))) return true;
    }
    return false;
  }
  /* An element is an "html" unit if it has its own text and only simple inline children without ids. */
  function isHtmlUnit(el) {
    let ownText = false, hasEl = false;
    for (const c of el.childNodes) {
      if (c.nodeType === 3) { if (LATIN.test(c.nodeValue)) ownText = true; }
      else if (c.nodeType === 1) {
        hasEl = true;
        if (!INLINE.has(c.tagName) || c.id || c.hasAttribute('onclick')) return false;
        for (const d of c.querySelectorAll('*')) if (!INLINE.has(d.tagName) || d.id || d.hasAttribute('onclick')) return false;
      }
    }
    return ownText && hasEl;
  }
  function lookup(key) {
    if (!key) return null;
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    for (const [re, rep] of res) {
      const m = key.match(re);
      if (m) return rep.replace(/%(\d)/g, (x, i) => { const g = m[+i] || ''; const t = lookup(norm(g)); return t == null ? g : t; }).replace(/\$(\d)/g, (x, i) => m[+i] || '');
    }
    return null;
  }

  function doText(n) {
    if (!origText.has(n) || wrote.get(n) !== n.nodeValue) origText.set(n, n.nodeValue);  // first visit, or the page changed it
    const en = origText.get(n);
    if (!LATIN.test(en)) return;
    const t = lang === 'en' ? null : lookup(norm(en));
    const want = t == null ? en : en.replace(/^(\s*)[\s\S]*?(\s*)$/, (m, a, b) => a + t + b);
    if (n.nodeValue !== want) { wrote.set(n, want); n.nodeValue = want; }
  }
  function doAttrs(el) {
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const store = origAttr.get(el) || {};
      const cur = el.getAttribute(a);
      if (!(a in store) || (store['_w' + a] !== cur)) store[a] = cur;
      const en = store[a];
      const t = lang === 'en' ? null : lookup(norm(en));
      const want = t == null ? en : t;
      store['_w' + a] = want;
      origAttr.set(el, store);
      if (cur !== want) el.setAttribute(a, want);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) { if (root.parentElement && !skipped(root.parentElement)) doText(root); return; }
    if (root.nodeType !== 1 || skipped(root)) return;
    const stack = [root];
    while (stack.length) {
      const el = stack.pop();
      if (el.tagName === 'TEXTAREA' && !el.hasAttribute('data-no-i18n')) doAttrs(el);  // placeholder only, never the typed text
      if (SKIP_TAGS.has(el.tagName) || el.hasAttribute('data-no-i18n')) continue;
      doAttrs(el);
      if (origHTML.has(el) || isHtmlUnit(el)) {
        const cur = el.innerHTML;
        if (!origHTML.has(el) || wrote.get(el) !== cur) origHTML.set(el, cur);
        const en = origHTML.get(el);
        const t = lang === 'en' ? null : lookup(norm(en));
        const want = t == null ? en : t;
        if (cur !== want) { wrote.set(el, want); el.innerHTML = want; }
        else wrote.set(el, want);
        el.querySelectorAll('[title],[aria-label]').forEach(doAttrs);
        continue;
      }
      for (const c of el.childNodes) {
        if (c.nodeType === 3) doText(c);
        else if (c.nodeType === 1) stack.push(c);
      }
    }
  }
  function apply() {
    walk(document.body);
    const t = lookup(norm(TITLE_EN));
    document.title = lang === 'en' || t == null ? TITLE_EN : t;
    document.documentElement.lang = HTML_LANG[lang] || 'en';
    document.documentElement.dataset.siteLang = lang;
    renderSwitch();
  }
  const TITLE_EN = document.title;

  function load(lg) {
    if (lg === 'en') { dict = {}; res = []; return Promise.resolve(); }
    const get = f => fetch(BASE + lg + '/' + f + '.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}));
    return Promise.all([get('common'), get(PAGE)]).then(([c, p]) => {
      dict = Object.assign({}, c, p);
      res = [];
      Object.keys(dict).forEach(k => { if (k.startsWith('re:')) { try { res.push([new RegExp(k.slice(3)), dict[k]]); } catch (e) { /* bad pattern */ } } });
    });
  }
  function setLang(lg) {
    lang = lg;
    try { localStorage.setItem(KEY, lg); } catch (e) { /* storage off */ }
    load(lg).then(apply);
    document.dispatchEvent(new CustomEvent('ohayo:lang', { detail: lg }));
  }

  /* ----- 🌐 switch in the top navigation ----- */
  function renderSwitch() {
    let box = document.getElementById('langSwitch');
    if (!box) {
      const host = document.querySelector('[data-lang-switch]') || document.querySelector('.nav-container, .site-nav-inner, nav');
      if (!host) return;
      box = document.createElement('div');
      box.id = 'langSwitch'; box.className = 'lang-switch'; box.setAttribute('data-no-i18n', '');
      box.innerHTML = '<button type="button" class="ls-btn" aria-haspopup="true" aria-expanded="false" aria-label="Language"><span class="ls-globe" aria-hidden="true">🌐</span><span class="ls-cur"></span></button><ul class="ls-menu" role="menu"></ul>';
      const theme = host.querySelector('.theme-btn');
      if (theme) host.insertBefore(box, theme); else host.appendChild(box);
      const btn = box.querySelector('.ls-btn');
      btn.addEventListener('click', e => { e.stopPropagation(); const open = box.classList.toggle('open'); btn.setAttribute('aria-expanded', open); });
      document.addEventListener('click', () => { box.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') box.classList.remove('open'); });
    }
    box.querySelector('.ls-cur').textContent = SHORT[lang] || 'EN';
    box.querySelector('.ls-menu').innerHTML = LANGS.map(([k, n]) => '<li role="none"><button type="button" role="menuitem" lang="' + HTML_LANG[k] + '" data-lang="' + k + '"' + (k === lang ? ' aria-current="true"' : '') + '>' + n + '</button></li>').join('');
    box.querySelectorAll('.ls-menu button').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); box.classList.remove('open'); if (b.dataset.lang !== lang) setLang(b.dataset.lang); }));
  }
  const css = document.createElement('style');
  css.textContent = [
    '.lang-switch{position:relative;display:inline-flex;align-items:center;margin:0 6px;flex-shrink:0;font-family:inherit}',
    '.lang-switch .ls-btn{display:inline-flex;align-items:center;gap:3px;height:32px;padding:0 9px;border-radius:999px;border:1.5px solid #ffd2a6;background:#fff;color:#2c3e50;font-weight:800;font-size:.72rem;letter-spacing:.02em;cursor:pointer;white-space:nowrap;line-height:1}',
    '.lang-switch .ls-btn:hover{border-color:#ff9f43}',
    '.lang-switch .ls-globe{font-size:.95rem}',
    '.lang-switch .ls-menu{display:none;position:absolute;right:0;top:calc(100% + 8px);min-width:150px;margin:0;padding:6px;list-style:none;background:#fff;border-radius:14px;box-shadow:0 10px 28px rgba(0,0,0,.16);border:1px solid #f1e3d3;z-index:2000}',
    '.lang-switch.open .ls-menu{display:block}',
    '.lang-switch .ls-menu button{display:block;width:100%;text-align:left;padding:8px 12px;border:0;background:none;border-radius:9px;font-size:.88rem;color:#2c3e50;cursor:pointer;font-family:inherit}',
    '.lang-switch .ls-menu button:hover{background:#fff5eb}',
    '.lang-switch .ls-menu button[aria-current="true"]{background:#fff5eb;color:#e67e22;font-weight:800}',
    'body.dark-mode .lang-switch .ls-btn,body.dark-mode .lang-switch .ls-menu{background:#1e293b;color:#e2e8f0;border-color:#475569}',
    'body.dark-mode .lang-switch .ls-menu button{color:#e2e8f0}',
    'body.dark-mode .lang-switch .ls-menu button:hover,body.dark-mode .lang-switch .ls-menu button[aria-current="true"]{background:#334155}',
    '@media (max-width:600px){.lang-switch{margin:0 2px}.lang-switch .ls-btn{height:30px;width:30px;padding:0;justify-content:center}.lang-switch .ls-cur{display:none}.lang-switch .ls-globe{font-size:.9rem}}',
    // Translated views: keep words together (Japanese) and avoid a lonely last word in headings
    'html:lang(ja) body{word-break:auto-phrase}',
    'html[data-site-lang]:not([data-site-lang="en"]) :is(h1,h2,h3,h4){text-wrap:balance}',
    'html:lang(zh-Hans) body{font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei","Noto Sans JP",sans-serif}',
    'html:lang(zh-Hant) body,html:lang(zh-HK) body{font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei","Noto Sans JP",sans-serif}'
  ].join('\n');
  document.head.appendChild(css);

  /* Keep dynamic text (counters, messages written by page scripts) translated. */
  const mo = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') { const n = m.target; if (wrote.get(n) !== n.nodeValue && n.parentElement && !skipped(n.parentElement)) doText(n); }
      else if (m.type === 'childList') {
        const host = m.target;
        if (host.nodeType === 1 && origHTML.has(host)) { if (wrote.get(host) !== host.innerHTML) walk(host); continue; }
        m.addedNodes.forEach(n => walk(n));
      } else if (m.type === 'attributes' && m.target.nodeType === 1 && !skipped(m.target)) {
        const st = origAttr.get(m.target);
        if (!st || st['_w' + m.attributeName] !== m.target.getAttribute(m.attributeName)) doAttrs(m.target);
      }
    }
  });

  function start() {
    load(lang).then(() => {
      apply();
      mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    });
  }
  window.OhayoI18n = { setLang, get lang() { return lang; }, LANGS, isHtmlUnit, norm, skipped,
    t: s => { const x = lang === 'en' ? null : lookup(norm(s)); return x == null ? s : x; } };  // for alert() messages
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
