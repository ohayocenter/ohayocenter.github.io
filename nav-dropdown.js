/* OHAYO CENTER — Shared MATERIAL Dropdown (matches index.html) */
(function () {
  if (window.__ohayoNavDropdownInit) return;
  window.__ohayoNavDropdownInit = true;

  var ITEMS = [
    { href: 'index.html#section-travel', color: '#e67e22', key: 'trv', name: 'Travel & Manga', sub: 'Trip Japan & Daily Manga' },
    { href: 'trip-comics-books.html', color: '#d97706', key: 'bks', name: '📚 Manga Books', sub: 'Vol.1–5 · VIP Free' },
    { href: 'index.html#section-games', color: '#e84393', key: 'gam', name: 'Games', sub: 'Story & typing RPG' },
    { href: 'index.html#section-culture', color: '#ff9f43', key: 'spk', name: 'Speaking & Fun', sub: 'Pitch, audio, idioms' },
    { sep: true },
    { href: 'index.html#section-beginner', color: '#2ecc71', key: 'beg', name: 'Beginner', sub: 'N5–N4' },
    { href: 'index.html#section-intermediate', color: '#3498db', key: 'int', name: 'Intermediate', sub: 'N4→N2' },
    { href: 'index.html#section-advanced', color: '#e74c3c', key: 'adv', name: 'Advanced', sub: 'N1+' }
  ];

  var I18N = {
    ja: {
      trv: ['旅行＆マンガ', 'Trip Japan・毎日マンガ'], bks: ['📚 マンガ電子ブック', 'Vol.1–5・試し読み/生徒無料'],
      gam: ['ゲーム', 'ストーリー＆RPG'], spk: ['スピーキング＆お楽しみ', '発音・音声・慣用句'],
      beg: ['初級', 'N5–N4'], int: ['中級', 'N4→N2'], adv: ['上級', 'N1+']
    },
    es: {
      trv: ['Viajes y Manga', 'Trip Japan y Manga diario'], bks: ['📚 Libros de Manga', 'Vol.1–5 · Gratis VIP'],
      gam: ['Juegos', 'Historia y RPG'], spk: ['Conversación y diversión', 'Tono, audio, modismos'],
      beg: ['Principiante', 'N5–N4'], int: ['Intermedio', 'N4→N2'], adv: ['Avanzado', 'N1+']
    },
    it: {
      trv: ['Viaggi e Manga', 'Trip Japan e Manga'], bks: ['📚 Libri Manga', 'Vol.1–5 · Gratis VIP'],
      gam: ['Giochi', 'Storia e RPG'], spk: ['Parlato e divertimento', 'Tono, audio, modi di dire'],
      beg: ['Principiante', 'N5–N4'], int: ['Intermedio', 'N4→N2'], adv: ['Avanzato', 'N1+']
    },
    pt: {
      trv: ['Viagem & Mangá', 'Trip Japan e Mangá'], bks: ['📚 Livros de Mangá', 'Vol.1–5 · Grátis VIP'],
      gam: ['Jogos', 'História e RPG'], spk: ['Conversação & Diversão', 'Tom, áudio, expressões'],
      beg: ['Iniciante', 'N5–N4'], int: ['Intermediário', 'N4→N2'], adv: ['Avançado', 'N1+']
    },
    yue: {
      trv: ['旅遊同漫畫', 'Trip Japan・每日漫畫'], bks: ['📚 漫畫電子書', 'Vol.1–5・免費試閱/VIP'],
      gam: ['遊戲', '故事同打字RPG'], spk: ['會話同趣味', '音調、音頻、慣用語'],
      beg: ['初級', 'N5–N4'], int: ['中級', 'N4→N2'], adv: ['高級', 'N1+']
    },
    'zh-Hans': {
      trv: ['旅行与漫画', 'Trip Japan・每日漫画'], bks: ['📚 漫画电子书', 'Vol.1–5・免费试读/VIP'],
      gam: ['游戏', '剧情与打字RPG'], spk: ['口语与趣味', '音调、音频、惯用语'],
      beg: ['初级', 'N5–N4'], int: ['中级', 'N4→N2'], adv: ['高级', 'N1+']
    },
    'zh-Hant': {
      trv: ['旅行與漫畫', 'Trip Japan・每日漫畫'], bks: ['📚 漫畫電子書', 'Vol.1–5・免費試閱/VIP'],
      gam: ['遊戲', '劇情與打字RPG'], spk: ['口說與趣味', '音調、音訊、慣用語'],
      beg: ['初級', 'N5–N4'], int: ['中級', 'N4→N2'], adv: ['高級', 'N1+']
    }
  };

  function getLang() {
    try {
      // Site language is saved as "ohayo_site_lang" (i18n/lang-carry.js, i18n/site-i18n.js).
      var l = localStorage.getItem('ohayo_site_lang') || localStorage.getItem('ohayo_lang') || '';
      if (I18N[l]) return l;
    } catch (e) {}
    return 'en';
  }

  function injectCss() {
    if (document.getElementById('ohayo-nav-dd-style')) return;
    var css = [
      '.ohayo-nav-dd { position: relative !important; display: inline-flex; align-items: center; }',
      'li.ohayo-nav-dd { display: list-item; }',
      '.ohayo-nav-dd > a { display: inline-flex; align-items: center; gap: 3px; }',
      '.ohayo-dd-caret { display: inline-block; width: 0; height: 0; margin-left: 3px; border-left: 3.5px solid transparent; border-right: 3.5px solid transparent; border-top: 4.5px solid currentColor; opacity: 0.7; vertical-align: middle; }',
      '.ohayo-nav-dd-menu { display: none; list-style: none !important; position: absolute; top: 100%; right: -14px; width: max-content; min-width: 325px; max-width: min(420px, calc(100vw - 24px)); padding: 8px !important; margin: 12px 0 0 !important; background: #ffffff; border: 1px solid #f1e3d3; border-radius: 14px; box-shadow: 0 14px 34px rgba(44,62,80,0.18); z-index: 2000; box-sizing: border-box; text-align: left; }',
      '.ohayo-nav-dd-menu::before { content: ""; position: absolute; top: -16px; left: 0; right: 0; height: 16px; }',
      '.ohayo-nav-dd:hover .ohayo-nav-dd-menu, .ohayo-nav-dd:focus-within .ohayo-nav-dd-menu { display: block; }',
      '.ohayo-nav-dd-menu li { list-style: none !important; margin: 0 !important; padding: 0 !important; display: block !important; }',
      '.ohayo-nav-dd-menu a { display: flex !important; align-items: center !important; gap: 12px !important; padding: 10px 12px !important; border-radius: 10px !important; letter-spacing: 0 !important; font-size: 0.88rem !important; font-weight: 500 !important; text-transform: none !important; text-decoration: none !important; color: #2c3e50 !important; line-height: 1.35 !important; background: transparent; border: none !important; width: 100%; box-sizing: border-box; }',
      '.ohayo-nav-dd-menu a::after { display: none !important; content: none !important; }',
      '.ohayo-nav-dd-menu a:hover, .ohayo-nav-dd-menu a:focus-visible { background: #fff5eb !important; color: #2c3e50 !important; }',
      '.ohayo-lv-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; display: inline-block; }',
      '.ohayo-lv-name { flex-grow: 1; font-weight: 700; white-space: nowrap; }',
      '.ohayo-lv-sub { font-size: 0.75rem; color: #6b7280; white-space: normal; text-align: right; font-weight: 500; }',
      '.ohayo-nav-dd-sep { height: 1px; background: #f1e3d3; margin: 6px 8px !important; padding: 0 !important; pointer-events: none; }',
      'body.dark-mode .ohayo-nav-dd-sep, html.dark-mode .ohayo-nav-dd-sep, body.dark .ohayo-nav-dd-sep { background: #334155 !important; }',
      'body.dark-mode .ohayo-nav-dd-menu, html.dark-mode .ohayo-nav-dd-menu, body.dark .ohayo-nav-dd-menu { background: #1e293b !important; border-color: #334155 !important; box-shadow: 0 14px 34px rgba(0,0,0,0.45); }',
      'body.dark-mode .ohayo-nav-dd-menu a, html.dark-mode .ohayo-nav-dd-menu a, body.dark .ohayo-nav-dd-menu a { color: #f8fafc !important; }',
      'body.dark-mode .ohayo-nav-dd-menu a:hover, body.dark-mode .ohayo-nav-dd-menu a:focus-visible, html.dark-mode .ohayo-nav-dd-menu a:hover, body.dark .ohayo-nav-dd-menu a:hover { background: #0f172a !important; color: #f8fafc !important; }',
      'body.dark-mode .ohayo-lv-sub, html.dark-mode .ohayo-lv-sub, body.dark .ohayo-lv-sub { color: #94a3b8 !important; }',
      '@media (max-width: 600px) { .ohayo-nav-dd-menu { display: none !important; } .ohayo-dd-caret { display: none !important; } }'
    ].join('\n');
    var style = document.createElement('style');
    style.id = 'ohayo-nav-dd-style';
    style.textContent = css;
    document.head.appendChild(style);
  }

  function buildMenu() {
    var lang = getLang();
    var dict = I18N[lang] || null;
    var ul = document.createElement('ul');
    ul.className = 'ohayo-nav-dd-menu';
    ul.setAttribute('aria-label', 'Study material by level');

    ITEMS.forEach(function (it) {
      var li = document.createElement('li');
      if (it.sep) {
        li.className = 'ohayo-nav-dd-sep';
        li.setAttribute('role', 'separator');
        li.setAttribute('aria-hidden', 'true');
        ul.appendChild(li);
        return;
      }
      var a = document.createElement('a');
      a.href = it.href;
      var dot = document.createElement('span');
      dot.className = 'ohayo-lv-dot';
      dot.style.background = it.color;
      var nm = document.createElement('span');
      nm.className = 'ohayo-lv-name';
      nm.textContent = dict ? dict[it.key][0] : it.name;
      var sb = document.createElement('span');
      sb.className = 'ohayo-lv-sub';
      sb.textContent = dict ? dict[it.key][1] : it.sub;
      a.appendChild(dot);
      a.appendChild(nm);
      a.appendChild(sb);
      li.appendChild(a);
      ul.appendChild(li);
    });
    return ul;
  }

  function enhance() {
    var navs = document.querySelectorAll('nav');
    if (!navs.length) return;
    var targetLink = null;
    for (var i = 0; i < navs.length; i++) {
      var links = navs[i].querySelectorAll('a');
      for (var j = 0; j < links.length; j++) {
        var txt = (links[j].textContent || '').trim().toUpperCase();
        if (txt === 'MATERIAL' || txt === 'MATERIALS') {
          targetLink = links[j];
          break;
        }
      }
      if (targetLink) break;
    }
    if (!targetLink) return;
    if (targetLink.closest('.nav-dd, .ohayo-nav-dd')) return;

    injectCss();
    targetLink.setAttribute('aria-haspopup', 'true');
    var caret = document.createElement('span');
    caret.className = 'ohayo-dd-caret';
    caret.setAttribute('aria-hidden', 'true');
    targetLink.appendChild(caret);

    var parent = targetLink.parentElement;
    var container;
    if (parent && parent.tagName === 'LI') {
      container = parent;
      container.classList.add('ohayo-nav-dd');
    } else {
      container = document.createElement('span');
      container.className = 'ohayo-nav-dd';
      parent.insertBefore(container, targetLink);
      container.appendChild(targetLink);
    }
    var menu = buildMenu();
    container.appendChild(menu);
    // Relabel the menu when the site language changes on this page.
    document.addEventListener('ohayo:lang', function () {
      var fresh = buildMenu();
      if (menu.parentNode) menu.parentNode.replaceChild(fresh, menu);
      menu = fresh;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhance);
  } else {
    enhance();
  }
})();
