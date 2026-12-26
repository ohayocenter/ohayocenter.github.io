/* ==========================================================================
   OHAYO CENTER — PWA App Shell (iPhone & Android)
   - Registers lightweight Service Worker (/sw.js)
   - Shows native-like bottom tab bar ONLY when launched as an installed app
     (standalone mode on iOS Safari / Android Chrome)
   - Powers the "Add as App" button & step-by-step install modal on index.html
   ========================================================================== */
(function () {
  'use strict';
  if (window.__ohayoPwaLoaded) return;
  window.__ohayoPwaLoaded = true;

  // 1. Register Service Worker
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }

  // 2. Detect standalone (installed app) mode
  function isStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  function isIOS() {
    return /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function isAndroid() {
    return /Android/i.test(navigator.userAgent);
  }

  // Inject shared PWA styles (bottom bar + install modal + footer CTA)
  var style = document.createElement('style');
  style.id = 'ohayo-pwa-style';
  style.textContent = [
    /* Bottom Tab Bar (App mode only) */
    'body.ohayo-app-mode { padding-bottom: calc(74px + env(safe-area-inset-bottom, 0px)) !important; }',
    '.ohayo-app-tabbar {',
    '  position: fixed; top: auto; left: 0; right: 0; bottom: 0; height: auto; z-index: 9998;',
    '  display: grid; grid-template-columns: repeat(4, 1fr); align-items: center;',
    '  background: rgba(255, 255, 255, 0.97);',
    '  -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px);',
    '  border-top: 1px solid rgba(44, 62, 80, 0.1);',
    '  box-shadow: 0 -4px 18px rgba(0, 0, 0, 0.05);',
    '  padding: 8px 6px max(14px, calc(8px + env(safe-area-inset-bottom, 0px)));',
    '  font-family: "Noto Sans JP", -apple-system, BlinkMacSystemFont, sans-serif;',
    '}',
    'body.dark-mode .ohayo-app-tabbar, body[data-theme="dark"] .ohayo-app-tabbar {',
    '  background: rgba(15, 23, 42, 0.96); border-top-color: rgba(148, 163, 184, 0.18);',
    '}',
    '.ohayo-app-tab {',
    '  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;',
    '  background: none; border: none; text-decoration: none; cursor: pointer;',
    '  color: #64748b; font-size: 0.66rem; font-weight: 700; padding: 2px; line-height: 1.15;',
    '  letter-spacing: 0.02em; -webkit-tap-highlight-color: transparent;',
    '}',
    'body.dark-mode .ohayo-app-tab, body[data-theme="dark"] .ohayo-app-tab { color: #94a3b8; }',
    '.ohayo-app-tab svg { width: 21px; height: 21px; display: block; stroke: currentColor; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }',
    '.ohayo-app-tab.is-active, .ohayo-app-tab:active { color: #e67e22; }',
    'body.dark-mode .ohayo-app-tab.is-active, body[data-theme="dark"] .ohayo-app-tab.is-active { color: #ff9f43; }',

    /* Install Banner Button on index.html */
    '.ohayo-pwa-banner {',
    '  max-width: 720px; margin: 18px auto 26px; padding: 14px 18px;',
    '  background: linear-gradient(135deg, #fff5eb 0%, #ffe9d0 100%);',
    '  border: 1.5px solid #ffbd7a; border-radius: 18px;',
    '  display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;',
    '  box-shadow: 0 6px 18px rgba(255, 159, 67, 0.14);',
    '}',
    '.ohayo-pwa-banner-left { display: flex; align-items: center; gap: 12px; text-align: left; flex: 1; min-width: 210px; }',
    '.ohayo-pwa-banner-icon { width: 44px; height: 44px; border-radius: 11px; flex-shrink: 0; box-shadow: 0 3px 8px rgba(0,0,0,0.12); }',
    '.ohayo-pwa-banner-title { font-size: 0.92rem; font-weight: 800; color: #2c3e50; line-height: 1.35; }',
    '.ohayo-pwa-banner-sub { font-size: 0.78rem; color: #555; line-height: 1.4; margin-top: 2px; }',
    '.ohayo-pwa-install-btn {',
    '  border: none; background: #ff9f43; color: #3d2200; font-weight: 800; font-size: 0.84rem;',
    '  padding: 10px 18px; border-radius: 999px; cursor: pointer; white-space: nowrap;',
    '  box-shadow: 0 4px 12px rgba(255, 159, 67, 0.35); transition: 0.15s; font-family: inherit;',
    '}',
    '.ohayo-pwa-install-btn:hover { background: #e67e22; transform: translateY(-1px); }',
    'body.dark-mode .ohayo-pwa-banner, body[data-theme="dark"] .ohayo-pwa-banner {',
    '  background: linear-gradient(135deg, #2b2319 0%, #382a1c 100%); border-color: #d97706;',
    '}',
    'body.dark-mode .ohayo-pwa-banner-title, body[data-theme="dark"] .ohayo-pwa-banner-title { color: #f8fafc; }',
    'body.dark-mode .ohayo-pwa-banner-sub, body[data-theme="dark"] .ohayo-pwa-banner-sub { color: #cbd5e1; }',
    'body.ohayo-app-mode .ohayo-pwa-banner { display: none !important; }',

    /* Install Guide Modal */
    '.ohayo-pwa-modal-bg {',
    '  position: fixed; inset: 0; z-index: 10000; background: rgba(15, 23, 42, 0.62);',
    '  display: none; align-items: center; justify-content: center; padding: 18px;',
    '  -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px);',
    '}',
    '.ohayo-pwa-modal-bg.open { display: flex; }',
    '.ohayo-pwa-modal {',
    '  background: #fff; color: #2c3e50; border-radius: 22px; max-width: 400px; width: 100%;',
    '  padding: 22px 20px 18px; box-shadow: 0 18px 42px rgba(0, 0, 0, 0.25);',
    '  font-family: "Noto Sans JP", -apple-system, BlinkMacSystemFont, sans-serif; text-align: center;',
    '}',
    '.ohayo-pwa-modal img { width: 64px; height: 64px; border-radius: 15px; box-shadow: 0 4px 12px rgba(0,0,0,0.12); margin-bottom: 10px; }',
    '.ohayo-pwa-modal h3 { font-size: 1.08rem; margin: 0 0 6px; color: #2c3e50; }',
    '.ohayo-pwa-modal p.sub { font-size: 0.82rem; color: #64748b; margin: 0 0 14px; line-height: 1.5; }',
    '.ohayo-pwa-steps { text-align: left; background: #fff5eb; border: 1px solid #ffd8b3; border-radius: 14px; padding: 12px 14px; margin-bottom: 16px; }',
    '.ohayo-pwa-steps ol { margin: 0; padding-left: 18px; font-size: 0.84rem; color: #2c3e50; line-height: 1.65; }',
    '.ohayo-pwa-steps li { margin-bottom: 6px; }',
    '.ohayo-pwa-steps li:last-child { margin-bottom: 0; }',
    '.ohayo-pwa-close {',
    '  width: 100%; border: none; background: #ff9f43; color: #fff; font-weight: 800;',
    '  font-size: 0.88rem; padding: 10px; border-radius: 999px; cursor: pointer; font-family: inherit;',
    '}',
    'body.dark-mode .ohayo-pwa-modal, body[data-theme="dark"] .ohayo-pwa-modal { background: #1e293b; color: #f8fafc; }',
    'body.dark-mode .ohayo-pwa-modal h3, body[data-theme="dark"] .ohayo-pwa-modal h3 { color: #f8fafc; }',
    'body.dark-mode .ohayo-pwa-modal p.sub, body[data-theme="dark"] .ohayo-pwa-modal p.sub { color: #94a3b8; }',
    'body.dark-mode .ohayo-pwa-steps, body[data-theme="dark"] .ohayo-pwa-steps { background: #0f172a; border-color: #475569; }',
    'body.dark-mode .ohayo-pwa-steps ol, body[data-theme="dark"] .ohayo-pwa-steps ol { color: #e2e8f0; }',
    '@media (max-width: 600px) {',
    '  .ohayo-pwa-banner { margin: 14px 12px 22px; padding: 14px; }',
    '  .ohayo-pwa-install-btn { width: 100%; }',
    '}',

    /* Floating compact "Add App" pill on index.html (auto-hides in app mode or after dismiss/install) */
    '.ohayo-pwa-float {',
    '  position: fixed; right: 14px; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); z-index: 9990;',
    '  display: inline-flex; align-items: center; gap: 6px;',
    '  background: rgba(255, 255, 255, 0.95); border: 1.5px solid #ffbd7a; border-radius: 999px;',
    '  padding: 5px 8px 5px 6px; box-shadow: 0 6px 20px rgba(44, 62, 80, 0.16);',
    '  -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);',
    '  font-family: "Noto Sans JP", -apple-system, BlinkMacSystemFont, sans-serif;',
    '  animation: ohayoFloatIn 0.35s ease-out;',
    '}',
    '@keyframes ohayoFloatIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }',
    '.ohayo-pwa-float-btn {',
    '  display: inline-flex; align-items: center; gap: 7px; border: none; background: none;',
    '  padding: 0 4px 0 0; cursor: pointer; font-family: inherit; color: #2c3e50;',
    '  font-size: 0.78rem; font-weight: 800; white-space: nowrap;',
    '}',
    '.ohayo-pwa-float-btn img { width: 26px; height: 26px; border-radius: 7px; display: block; box-shadow: 0 2px 5px rgba(0,0,0,0.12); }',
    '.ohayo-pwa-float-x {',
    '  border: none; background: #f1f5f9; color: #64748b; width: 20px; height: 20px; border-radius: 50%;',
    '  display: inline-flex; align-items: center; justify-content: center; font-size: 0.68rem;',
    '  cursor: pointer; padding: 0; line-height: 1; flex-shrink: 0;',
    '}',
    '.ohayo-pwa-float-x:hover { background: #e2e8f0; color: #2c3e50; }',
    'body.dark-mode .ohayo-pwa-float, body[data-theme="dark"] .ohayo-pwa-float {',
    '  background: rgba(30, 41, 59, 0.95); border-color: #ff9f43;',
    '}',
    'body.dark-mode .ohayo-pwa-float-btn, body[data-theme="dark"] .ohayo-pwa-float-btn { color: #f8fafc; }',
    'body.dark-mode .ohayo-pwa-float-x, body[data-theme="dark"] .ohayo-pwa-float-x { background: #334155; color: #cbd5e1; }',
    'body.ohayo-app-mode .ohayo-pwa-float { display: none !important; }'
  ].join('\n');
  document.head.appendChild(style);

  // 3. Build Bottom Tab Bar when running as an installed app
  function mountAppTabBar() {
    if (!isStandalone()) return;
    if (document.getElementById('ohayoAppTabbar')) return;

    document.body.classList.add('ohayo-app-mode');

    var path = location.pathname.replace(/\/+$/, '') || '/';
    var isHome = (path === '/' || path === '/index.html');
    var isBooking = (path === '/booking-recurring.html');

    var bar = document.createElement('div');
    bar.id = 'ohayoAppTabbar';
    bar.className = 'ohayo-app-tabbar';
    bar.setAttribute('role', 'navigation');
    bar.setAttribute('aria-label', 'App navigation');
    bar.innerHTML =
      '<button type="button" class="ohayo-app-tab" id="ohayoAppBack">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>' +
        '<span>Back</span>' +
      '</button>' +
      '<a class="ohayo-app-tab" data-app-tab="study" href="/index.html#resources">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v17H4.5A2.5 2.5 0 0 0 2 22V5.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v17h7.5a2.5 2.5 0 0 1 2.5 2V5.5z"/></svg>' +
        '<span>Study</span>' +
      '</a>' +
      '<a class="ohayo-app-tab" data-app-tab="search" id="ohayoAppSearch" href="/index.html#matSearchInput">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
        '<span>Search</span>' +
      '</a>' +
      '<a class="ohayo-app-tab" data-app-tab="lessons" href="/booking-recurring.html">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>' +
        '<span>Lessons</span>' +
      '</a>';

    document.body.appendChild(bar);

    function focusSearchBox() {
      if (window.OhayoSearch) { window.OhayoSearch.open(); return true; }
      var inp = document.getElementById('matSearchInput');
      if (!inp) return false;
      inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () { inp.focus(); }, 250);
      return true;
    }

    var searchTab = document.getElementById('ohayoAppSearch');
    if (searchTab) {
      searchTab.addEventListener('click', function (e) {
        if (isHome && focusSearchBox()) {
          e.preventDefault();
          if (location.hash !== '#matSearchInput') {
            try { history.replaceState(null, '', '#matSearchInput'); } catch (err) {}
          }
          syncActiveTab();
        }
      });
    }

    if (isHome && location.hash === '#matSearchInput') {
      setTimeout(focusSearchBox, 300);
    }

    function syncActiveTab() {
      var h = location.hash || '';
      var activeKey = 'study';
      if (isBooking) {
        activeKey = 'lessons';
      } else if (isHome) {
        if (h === '#matSearchInput') activeKey = 'search';
        else if (h === '#lessons') activeKey = 'lessons';
        else activeKey = 'study';
      }
      var links = bar.querySelectorAll('[data-app-tab]');
      for (var i = 0; i < links.length; i++) {
        links[i].classList.toggle('is-active', links[i].getAttribute('data-app-tab') === activeKey);
      }
    }
    syncActiveTab();
    window.addEventListener('hashchange', syncActiveTab);

    var backBtn = document.getElementById('ohayoAppBack');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        if (window.history.length > 1) {
          window.history.back();
        } else {
          window.location.href = '/index.html';
        }
      });
    }
  }

  // 4. Android beforeinstallprompt + iPhone/Android Install Guide Modal + Floating Pill
  var DISMISS_KEY = 'ohayo_pwa_float_hide_v1';
  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
    var fl = document.getElementById('ohayoPwaFloat');
    if (fl) fl.remove();
  });

  function ensureModal() {
    var bg = document.getElementById('ohayoPwaModalBg');
    if (bg) return bg;

    bg = document.createElement('div');
    bg.id = 'ohayoPwaModalBg';
    bg.className = 'ohayo-pwa-modal-bg';
    bg.setAttribute('role', 'dialog');
    bg.setAttribute('aria-modal', 'true');

    var stepsHtml;
    if (isIOS()) {
      stepsHtml =
        '<ol>' +
          '<li>Tap the <strong>Share</strong> button (<strong>□↑</strong>) — at the <strong>bottom in Safari</strong> or <strong>top right in Chrome</strong>.<br><small>Safariは画面下部、Chromeは右上の「共有（□↑）」をタップ</small></li>' +
          '<li>Scroll down and tap <strong>Add to Home Screen</strong>.<br><small>「ホーム画面に追加」をタップ</small></li>' +
          '<li>Tap <strong>Add</strong> at the top right.<br><small>右上の「追加」をタップして完了！</small></li>' +
        '</ol>';
    } else if (isAndroid()) {
      stepsHtml =
        '<ol>' +
          '<li>Tap the <strong>Menu</strong> button (<strong>⋮</strong>) at the top right of Chrome.<br><small>Chrome右上のメニュー（⋮）をタップ</small></li>' +
          '<li>Tap <strong>Add to Home screen</strong> or <strong>Install app</strong>.<br><small>「ホーム画面に追加」または「アプリをインストール」をタップ</small></li>' +
          '<li>Tap <strong>Install / Add</strong> to finish!<br><small>「インストール / 追加」で完了！</small></li>' +
        '</ol>';
    } else {
      stepsHtml =
        '<ol>' +
          '<li><strong>iPhone (Safari / Chrome):</strong> Tap <strong>Share (□↑)</strong> → <strong>Add to Home Screen</strong>.</li>' +
          '<li><strong>Android (Chrome):</strong> Tap <strong>Menu (⋮)</strong> → <strong>Install app / Add to Home screen</strong>.</li>' +
          '<li>Open <strong>OHAYO CENTER</strong> from your home screen like a native app!</li>' +
        '</ol>';
    }

    bg.innerHTML =
      '<div class="ohayo-pwa-modal">' +
        '<img src="/images/street/icons/app-icon.webp" alt="OHAYO CENTER">' +
        '<h3>Add OHAYO CENTER as an App</h3>' +
        '<p class="sub">Access lessons &amp; 40+ study materials in one tap from your home screen.</p>' +
        '<div class="ohayo-pwa-steps">' + stepsHtml + '</div>' +
        '<button type="button" class="ohayo-pwa-close" id="ohayoPwaClose">Got it!</button>' +
      '</div>';

    document.body.appendChild(bg);
    bg.addEventListener('click', function (e) {
      if (e.target === bg) bg.classList.remove('open');
    });
    document.getElementById('ohayoPwaClose').addEventListener('click', function () {
      bg.classList.remove('open');
    });
    return bg;
  }

  function triggerInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () {
        deferredPrompt = null;
      }).catch(function () {});
      return;
    }
    var bg = ensureModal();
    bg.classList.add('open');
  }

  function bindInstallButtons() {
    var btns = document.querySelectorAll('[data-ohayo-install]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', triggerInstall);
    }
  }

  function mountFloatingPill() {
    if (isStandalone()) return;
    var path = location.pathname.replace(/\/+$/, '') || '/';
    if (path !== '/' && path !== '/index.html') return;
    try { if (localStorage.getItem(DISMISS_KEY) === '1') return; } catch (e) {}
    if (document.getElementById('ohayoPwaFloat')) return;

    var wrap = document.createElement('div');
    wrap.id = 'ohayoPwaFloat';
    wrap.className = 'ohayo-pwa-float';
    wrap.innerHTML =
      '<button type="button" class="ohayo-pwa-float-btn" id="ohayoPwaFloatOpen" aria-label="Add OHAYO CENTER as an App">' +
        '<img src="/images/street/icons/app-icon.webp" alt="">' +
        '<span>Add App</span>' +
      '</button>' +
      '<button type="button" class="ohayo-pwa-float-x" id="ohayoPwaFloatClose" aria-label="Dismiss">✕</button>';

    document.body.appendChild(wrap);
    document.getElementById('ohayoPwaFloatOpen').addEventListener('click', triggerInstall);
    document.getElementById('ohayoPwaFloatClose').addEventListener('click', function () {
      try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
      wrap.remove();
    });
  }

  function init() {
    mountAppTabBar();
    bindInstallButtons();
    mountFloatingPill();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
