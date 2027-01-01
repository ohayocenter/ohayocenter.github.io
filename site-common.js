/* ==========================================================================
   OHAYO CENTER — shared dark-mode button for the study page header

   Load it right after the header:  <script src="site-common.js?v=street1"></script>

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

  /* The page wears the colours of its shop on the top page (see "Shop colours" in site-common.css).
     A new material page: add its file name (without .html) to the right shop. */
  var SHOPS = {
    travel: 'trip-listen trip-flashcards trip-quiz trip-comics',
    speak: 'shadowing-dojo audioblog idioms onomato anime1',
    beginner: 'hiragana-nazori hiragana hiraganatype katakana-nazori katakana1 katakana1-2 katakanatype matching adj teform plainform grammar1-1 grammar1-2 grammar2-1 grammar2-2 conditional1 kanji-n4-5 n4-5verb1-1 n4-5adj1-1 n4-5noun1-1 a1-1 a1-2 a2',
    books: 'grammar-quest grammar-quest-n3 grammar-quest-n2 grammar3-1 n3-grammar n2-grammar n3-1 n3-2 n3-3 kanji3-1 kanji3-2 n3verb1-1 n3noun1-1',
    dojo: 'discussion n1-1 n1-2'
  };
  var page = location.pathname.split('/').pop().replace(/\.html$/i, '').toLowerCase();
  for (var shop in SHOPS) {
    if ((' ' + SHOPS[shop] + ' ').indexOf(' ' + page + ' ') > -1) body.setAttribute('data-shop', shop);
  }

  /* ---------- Quick start (see "Quick start" in site-common.css) ----------
     1. On a phone, the description, scores and settings fold behind a ⚙️ button.
     2. After an answer the page moves just enough to show the Next button, and the
        next question starts at the top of the screen. Nothing moves if it already fits. */
  var QUICK = 'trip-quiz trip-flashcards idioms onomato anime1 adj teform plainform hiragana katakana1 katakana1-2 kanji-n4-5 n4-5verb1-1 n4-5adj1-1 n4-5noun1-1 a1-1 a1-2 a2 ' +
    'grammar1-1 grammar1-2 grammar2-1 grammar2-2 grammar3-1 conditional1 n3-1 n3-2 n3-3 kanji3-1 kanji3-2 n3-grammar n2-grammar n3verb1-1 n3noun1-1 n1-1 n1-2';
  if ((' ' + QUICK + ' ').indexOf(' ' + page + ' ') > -1) {
    body.classList.add('quick');
    document.addEventListener('DOMContentLoaded', quickStart);
  }
  // Grammar Quest: Learn / Battle / Build / In Lesson! bring that part to the top of the screen
  if (/^grammar-quest/.test(page)) {
    body.classList.add('quick-quest');
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[onclick*="setMode"], button[onclick*="goNextStage"], button[onclick*="startWeakBlitz"]');
      if (b) setTimeout(function () {
        var part = document.querySelector('[id^="sec-"]:not(.hidden)');
        var nav = document.querySelector('.ohayo-site-nav');
        if (!part) return;
        var y = part.getBoundingClientRect().top - (nav ? nav.getBoundingClientRect().bottom : 0) - 8;
        var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (y < 0 || y > window.innerHeight * 0.25) window.scrollBy({ top: y, behavior: calm ? 'auto' : 'smooth' });
      }, 120);
    });
  }
  // Listening Quests: each scene starts at the top, and Next is in view after an answer
  if (page === 'trip-listen') {
    body.classList.add('quick-listen');
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('#quest-menu button, #next-btn, #btn-replay, #choices-area button');
      if (!b) return;
      var answered = !!b.closest('#choices-area');
      setTimeout(function () {
        var nav = document.querySelector('.ohayo-site-nav');
        var next = document.getElementById('next-btn');
        var y = 0;
        if (!answered) y = document.querySelector('.quest-card').getBoundingClientRect().top - (nav ? nav.getBoundingClientRect().bottom : 0) - 8;
        else if (next && next.getClientRects().length) y = Math.max(0, next.getBoundingClientRect().bottom - window.innerHeight + 14);
        var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (Math.abs(y) > 4) window.scrollBy({ top: y, behavior: calm ? 'auto' : 'smooth' });
      }, answered ? 380 : 120);
    }, true);
  }
  // Shop look (see "Shop look" in site-common.css): page -> [shop person, notebook or book cover]
  var LOOK = {
    hiragana: ['onimaru', 'hira-read'], katakana1: ['daiki', 'kata-read'], 'katakana1-2': ['minami', 'kata-menu'],
    adj: ['haruka', 'adj'], teform: ['shinya', 'teform'], plainform: ['leo', 'plainform'],
    'grammar1-1': ['haruka', 'n5-1'], 'grammar1-2': ['sota', 'n5-2'], 'grammar2-1': ['koji', 'n4-1'], 'grammar2-2': ['yukino', 'n4-2'], conditional1: ['sara', 'n4-tara'],
    'kanji-n4-5': ['fumiko', 'kanji-300'], 'n4-5verb1-1': ['daiki', 'kanji-verb'], 'n4-5adj1-1': ['minami', 'kanji-adj'], 'n4-5noun1-1': ['fumiko', 'kanji-noun'],
    'a1-1': ['shinya', 'theme-a1-1'], 'a1-2': ['gen', 'theme-a1-2'], a2: ['sara', 'theme-a2'],
    'n3-1': ['koji', 'cooking'], 'n3-2': ['sota', 'travel'], 'n3-3': ['akane', 'work'], 'grammar3-1': ['daiki', 'drill-n3'], 'n3-grammar': ['leo', 'grammar-n3'], 'n2-grammar': ['yukino', 'grammar-n2'],
    'kanji3-1': ['shinya', 'kanji-1'], 'kanji3-2': ['haruka', 'kanji-2'], 'n3verb1-1': ['minami', 'verbs'], 'n3noun1-1': ['onimaru', 'nouns'],
    'hiragana-nazori': ['fumiko', 'hira-write'], 'katakana-nazori': ['gen', 'kata-write'], hiraganatype: ['haruka', 'hira-type'], katakanatype: ['leo', 'kata-type'], matching: ['onimaru', 'kata-match'],
    'trip-listen': ['haruka', 't-listen'], 'trip-flashcards': ['haruka', 't-cards'], 'trip-quiz': ['sota', 't-quiz'], // travel: the person changes with the scene (data-scene)
    idioms: ['haruka', 'c-idiom'], onomato: ['onimaru', 'c-onomato'], anime1: ['leo', 'post-tv'], audioblog: ['shinya', 'c-audio'], 'shadowing-dojo': ['shinya', 'c-pitch.svg'], // Shinya's own voice: Shinya
    'n1-1': ['gen', '漢字'], 'n1-2': ['akane', '語彙'], discussion: ['sara', '討論'] // the dojo: a wooden name tag
  };
  var look = LOOK[page];
  if (look) {
    body.classList.add('look');
    body.style.setProperty('--buddy', 'url("' + new URL('images/street/buddy/' + look[0] + '.webp', location.href).href + '")');
  }
  // Writing, typing and matching: the shop person stands next to the game and reacts to each answer
  if (/-nazori$|type$|^matching$/.test(page)) {
    body.classList.add('look-play');
    document.addEventListener('DOMContentLoaded', lookPlay);
  }
  // Pages without the ⚙️ title row: a photo by the title and a person next to the introduction.
  // The person also stands next to the play button (Listening Quests) and the score (Pitch Dojo).
  if (/^(trip-listen|audioblog|shadowing-dojo)$/.test(page)) document.addEventListener('DOMContentLoaded', function () {
    function el(tag, cls) { var x = document.createElement(tag); x.className = cls; return x; }
    function pal() { var p = el('div', 'look-pal'); p.setAttribute('aria-hidden', 'true'); return p; }
    var title = document.querySelector('.container > h2, .page-title'), intro = document.querySelector('#intro-text, .page-sub');
    var row = el('div', 'look-title'), say = el('div', 'look-intro');
    title.parentNode.insertBefore(row, title);
    row.appendChild(lookCover());
    row.appendChild(title);
    intro.parentNode.insertBefore(say, intro);
    say.appendChild(intro);
    say.appendChild(pal());
    var spot = document.querySelector('.listen-area, #score-banner');
    if (!spot) return;
    var friend = pal(), score = document.getElementById('score-val');
    spot.appendChild(friend);
    if (score) new MutationObserver(function () {
      friend.classList.toggle('happy', parseInt(score.textContent, 10) >= 76); // rank A and S
    }).observe(score, { childList: true, characterData: true, subtree: true });
  });
  // Discussion topics: the name tag by the title (the person stands next to the topic, see site-common.css)
  if (page === 'discussion') document.addEventListener('DOMContentLoaded', function () {
    var title = document.querySelector('.hero-card > h1'), row = document.createElement('div');
    row.className = 'look-title';
    title.parentNode.insertBefore(row, title);
    row.appendChild(lookCover());
    row.appendChild(title);
  });
  function lookCover() {
    var shop = body.getAttribute('data-shop');
    if (shop === 'dojo') {
      var tag = document.createElement('span');
      tag.className = 'look-cover look-fuda';
      tag.setAttribute('aria-hidden', 'true');
      tag.lang = 'ja';
      tag.textContent = look[1];
      return tag;
    }
    var photo = shop === 'travel' || shop === 'speak';
    var cover = photo ? new Image(64, 43) : new Image(48, 67);
    cover.className = 'look-cover' + (photo ? ' look-photo' : '');
    cover.alt = '';
    cover.src = 'images/street/' + (photo ? '' : shop === 'books' ? 'books/' : 'notes/') + look[1] + (/\.svg$/.test(look[1]) ? '' : '.webp');
    return cover;
  }
  function lookPlay() {
    function pal(cls) {
      var d = document.createElement('div');
      d.className = 'look-pal' + (cls ? ' ' + cls : '');
      d.setAttribute('aria-hidden', 'true');
      return d;
    }
    function put(sel, cls, first) {
      var box = document.querySelector(sel);
      if (box) box.insertBefore(pal(cls), first ? box.firstChild : null);
    }
    var title = document.querySelector('#menu > h2, .container > h1, .top-header > h1');
    if (title) {
      var row = document.createElement('div');
      row.className = 'look-title';
      title.parentNode.insertBefore(row, title);
      row.appendChild(lookCover());
      row.appendChild(title);
    }
    var bar = document.getElementById('feedback-bar');
    if (bar) {
      var say = document.createElement('div');
      say.className = 'look-say';
      bar.parentNode.insertBefore(say, bar);
      say.appendChild(bar);
      say.appendChild(pal());
    }
    put('.mastery-card');
    put('#boss-quiz-view');
    put('.game-card', '', true);
    put('#start-overlay', '', true);
    put('.result-header', 'happy');
    put('#boardView .guide-bar');
    put('#blitzStartBox');
    put('#blitzPlayBox .blitz-target');
    put('#resultModal .modal', 'happy', true);

    var timer;
    new MutationObserver(function (list) {
      var yes = false, no = false;
      list.forEach(function (m) {
        if (!m.target.matches('.opt-btn, .boss-opt, .k-card, .blitz-opt, #game-input, .feedback-bar')) return;
        var was = ' ' + (m.oldValue || '') + ' ', now = ' ' + m.target.className + ' ';
        if (/ (wrong|ng|err) /.test(now) && !/ (wrong|ng|err) /.test(was)) no = true;
        if (/ (correct|ok|matched) /.test(now) && !/ (correct|ok|matched) /.test(was)) yes = true;
      });
      if (!yes && !no) return;
      body.classList.toggle('pal-no', no);
      body.classList.toggle('pal-yes', !no);
      clearTimeout(timer);
      timer = setTimeout(function () { body.classList.remove('pal-yes', 'pal-no'); }, 1200);
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  }
  function quickStart() {
    var phone = window.matchMedia('(max-width: 600px)');
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    var ANSWER = '.choice-btn, .opt-btn, .opt-choice, .q-opt, .quiz-opt, .chunk-btn';
    var TABS = '.mode-tab, .tab-btn, .mode-btn, .step-tab';
    var ROWS = '.mode-tabs, .tabs, .mode-grid, .step-tabs, .series-bar, .scene-row, .theme-bar, .slide-bar, .part-row, .lesson-btns, .theme-chips, .quiz-mode-bar';
    var CARDS = '.quiz-card, .panel-card, .card, .quiz-box, .quiz-stage, .stage, .panel, #app';

    var h1 = document.querySelector('.hero h1, .hero-card h1, .hero-box h1, .dash-card h1, .top-bar h1');
    if (h1) {
      var ja = /^ja/i.test(document.documentElement.lang);
      var gear = document.createElement('button');
      gear.type = 'button';
      gear.className = 'quick-gear';
      gear.textContent = '⚙️';
      gear.setAttribute('aria-label', ja ? '設定と記録' : 'Settings and progress');
      gear.setAttribute('aria-expanded', 'false');
      gear.addEventListener('click', function () {
        gear.setAttribute('aria-expanded', body.classList.toggle('quick-open') ? 'true' : 'false');
      });
      var host = document.createElement('div');
      host.className = 'quick-host';
      h1.parentNode.insertBefore(host, h1);
      if (look) {
        host.appendChild(lookCover());
        gear.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M3 7h10M19 7h2M3 17h2M11 17h10"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>';
      }
      host.appendChild(h1);
      host.appendChild(gear);
    }
    var guide = document.getElementById('starter-guide');
    if (guide && phone.matches) guide.open = false;

    function shown(el) { return !!el && el.getClientRects().length > 0; }
    function top() {
      var nav = document.querySelector('.ohayo-site-nav');
      return (nav ? nav.getBoundingClientRect().bottom : 0) + 8;
    }
    function move(dy) {
      if (Math.abs(dy) > 4) window.scrollBy({ top: dy, behavior: calm.matches ? 'auto' : 'smooth' });
    }
    function answers() { return [].filter.call(document.querySelectorAll(ANSWER), shown); }
    function card() {
      var a = answers()[0];
      return a ? a.closest(CARDS) : null;
    }
    function nextButton(c) {
      return [].filter.call(c.querySelectorAll('button'), function (b) {
        return shown(b) && !b.disabled && /^(next|continue|see result|finish|次|つぎ|próxim|siguiente|avanti|prossim|下一)/i.test(b.textContent.trim());
      })[0];
    }
    // after an answer: show Next, and the explanation too when there is room
    function showNext() {
      var c = card(), n = c && nextButton(c);
      if (!n) return;
      var end = window.innerHeight - 12;
      var need = n.getBoundingClientRect().bottom - end;
      var room = c.getBoundingClientRect().top - top();
      move(Math.max(need, Math.min(c.getBoundingClientRect().bottom - end, room), 0));
    }
    // a new question: its card goes to the top unless all of it is already in view
    function showQuestion() {
      var a = answers(), c = card();
      if (!c) return;
      var r = c.getBoundingClientRect();
      if (r.top < top() - 4 || a[a.length - 1].getBoundingClientRect().bottom > window.innerHeight - 8) move(r.top - top());
    }
    function centre(row) {
      var on = row.querySelector('.active, .on, [aria-selected="true"], [class*="active-"], [class*="-active"]');
      if (on && row.scrollWidth > row.clientWidth) row.scrollLeft += on.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - on.offsetWidth) / 2;
    }
    function centreAll() { if (phone.matches) [].forEach.call(document.querySelectorAll(ROWS), centre); }

    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button');
      if (!b) return;
      var label = b.textContent.trim();
      if (b.matches(TABS)) setTimeout(function () { centreAll(); if (phone.matches) showQuestion(); }, 120);
      else if (b.closest(ROWS)) setTimeout(centreAll, 120);
      else if (b.matches(ANSWER) || /^(check|show answer|reveal)/i.test(label.replace(/^[^A-Za-z]+/, ''))) setTimeout(showNext, 380);
      else if (/^(next|continue|次|つぎ|próxim|siguiente|avanti|prossim|下一)/i.test(label) && answers().length) setTimeout(showQuestion, 120);
    }, true);
    document.addEventListener('keydown', function (e) {
      if (/^[1-4]$/.test(e.key) && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) setTimeout(showNext, 380);
    });
    setTimeout(centreAll, 60);
  }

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
    pwaScript.src = 'pwa-app.js?v=7';
    pwaScript.defer = true;
    document.head.appendChild(pwaScript);
  }
})();
