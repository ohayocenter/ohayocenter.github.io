/* ==========================================================================
   OHAYO CENTER — Travel Manga Book Reader (reading mode)
   Shared by every trip-comics-book-volN.html (load with trip-comics-reader.css).

   A volume opens it with:
     OhayoBookReader.openBook({
       volLabel: 'Vol.1', lang: 'ja' | 'en', coverImg, episodes, guides,
       isEpisodeLocked(ep), freeGuides, unlocked, buyUrl, lessonUrl, storageKey,
       onStudy(episodeIndex), onUnlock(), onClose()
     });

   Locked episodes and guides never reach the page: each locked run is shown
   as one "Full Edition" page instead.
   ========================================================================== */
(() => {
  'use strict';

  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  let root = null;
  let opts = null;
  let pages = [];
  let views = [];
  let viewIndex = 0;
  let spread = false;
  let busy = false;
  let hideTimer = null;
  let suppressClickUntil = 0;
  let touch = null;
  let pushedHistory = false;
  const isJa = () => opts && opts.lang === 'ja';
  const L = (ja, en) => (isJa() ? ja : en);

  // ----- pages -----
  function buildPages(o) {
    const out = [];
    out.push({ type: 'image', src: o.coverImg, alt: `${o.volLabel} cover`, caption: L(`${o.volLabel} 表紙`, `${o.volLabel} Cover`) });

    let lockedEps = 0;
    o.episodes.forEach((ep, i) => {
      if (o.isEpisodeLocked(ep)) { lockedEps++; return; }
      out.push({
        type: 'image', src: ep.img, alt: `Episode ${ep.no}`, episodeIndex: i,
        caption: L(`第${ep.no}話　${ep.title || ''}`, `Episode ${ep.no}: ${ep.en || ep.title || ''}`)
      });
    });
    if (lockedEps) out.push({ type: 'lock', count: lockedEps, what: 'episodes' });

    if (o.guides && o.guides.length) {
      out.push({ type: 'chapter', caption: L('おまけ：イラスト図鑑', 'Bonus: Visual Survival Guides') });
      let lockedGuides = 0;
      o.guides.forEach((g, i) => {
        if (!o.unlocked && i >= o.freeGuides) { lockedGuides++; return; }
        out.push({ type: 'guide', guide: g, caption: L(`図鑑 ${i + 1}：${g.titleJa || g.titleEn}`, `Guide ${i + 1}: ${g.titleEn}`) });
      });
      if (lockedGuides) out.push({ type: 'lock', count: lockedGuides, what: 'guides' });
    }
    out.push({ type: 'end', caption: L('おしまい', 'The End') });
    return out;
  }

  function pageHtml(p) {
    if (p.type === 'image') {
      return `<div class="obr-page"><img class="obr-img" src="${esc(p.src)}" alt="${esc(p.alt)}" draggable="false"></div>`;
    }
    if (p.type === 'chapter') {
      return `<div class="obr-page"><div class="obr-paper">
        <div class="obr-big">🗾</div>
        <div class="obr-kicker">BONUS</div>
        <h2>${esc(p.caption)}</h2>
        <p>${L('旅行中によく見る看板やボタンを、イラストで覚えよう。', 'Signs and buttons you will see on your trip, illustrated.')}</p>
      </div></div>`;
    }
    if (p.type === 'guide') {
      const g = p.guide;
      const words = (g.words || []).map(w => `<div class="obr-word"><b lang="ja">${esc(w.jp)}</b><span>${esc(w.en)}</span></div>`).join('');
      return `<div class="obr-page"><div class="obr-paper obr-guide">
        <img src="${esc(g.img)}" alt="${esc(g.titleEn)}" draggable="false">
        <h2>${esc(isJa() ? (g.titleJa || g.titleEn) : g.titleEn)}</h2>
        <div class="obr-words">${words}</div>
      </div></div>`;
    }
    if (p.type === 'lock') {
      const rest = p.what === 'episodes'
        ? L(`ここから先の${p.count}話はフル版で読めます。`, `${p.count} more episodes are in the Full Edition.`)
        : L(`残りの図鑑${p.count}枚はフル版で読めます。`, `${p.count} more guides are in the Full Edition.`);
      return `<div class="obr-page"><div class="obr-paper">
        <div class="obr-big">🔒</div>
        <div class="obr-kicker">FULL EDITION</div>
        <h2>${rest}</h2>
        <p>${L('Vol.1〜3 パック（全30話・¥500・買い切り）で Vol.1・Vol.2・Vol.3 がすべて読めます。', 'The Vol.1–3 Pack (30 episodes, ¥500, one-time) unlocks Vol.1, Vol.2 and Vol.3.')}</p>
        <div class="obr-actions">
          ${opts.buyUrl ? `<a class="obr-btn" href="${esc(opts.buyUrl)}" target="_blank" rel="noopener" data-act="buy">${L('Vol.1〜3 パックを購入 — ¥500', 'Get the Vol.1–3 Pack — ¥500')}</a>` : ''}
          <button type="button" class="obr-btn ghost" data-act="unlock">${L('購入済み・生徒さん：鍵を入力', 'Already bought? Enter your key')}</button>
        </div>
      </div></div>`;
    }
    // end
    return `<div class="obr-page"><div class="obr-paper">
      <div class="obr-big">🎌</div>
      <h2>${L('おしまい！', 'The End!')}</h2>
      <p>${L('学習モードでは、音声・ふりがな・解説つきで1話ずつ練習できます。', 'Study mode has audio, furigana and notes for every episode.')}</p>
      ${opts.lessonUrl ? `<div class="obr-lesson">
        <b>${L('旅行の前に、声に出して練習しませんか？', 'Want to practice these phrases out loud before your trip?')}</b>
        <span>${L('OHAYO CENTER のネイティブ講師と、1対1のオンライン体験レッスン。', 'Try a relaxed 1-on-1 online trial lesson with a native teacher at OHAYO CENTER.')}</span>
        <a class="obr-btn" href="${esc(opts.lessonUrl)}" target="_blank" rel="noopener" data-act="lesson">${L('体験レッスンを見る', 'See trial lessons')}</a>
      </div>` : ''}
      <div class="obr-actions">
        <button type="button" class="obr-btn ghost" data-act="restart">${L('最初から読む', 'Read again from the start')}</button>
        <button type="button" class="obr-btn ghost" data-act="close">${L('学習モードにもどる', 'Back to study mode')}</button>
      </div>
    </div></div>`;
  }

  // ----- one page or a two-page spread (wide landscape screens) -----
  function wantSpread() {
    const w = window.innerWidth, h = window.innerHeight;
    return w >= 900 && w / h >= 1.15;
  }
  function buildViews() {
    views = [];
    if (!spread) { pages.forEach((_, i) => views.push([i])); return; }
    views.push([0]); // cover alone, like a real book
    for (let i = 1; i < pages.length; i += 2) views.push(i + 1 < pages.length ? [i, i + 1] : [i]);
  }
  function viewOfPage(pageIdx) {
    const v = views.findIndex(list => list.includes(pageIdx));
    return v < 0 ? 0 : v;
  }

  // ----- drawing -----
  function makeView(idx) {
    const el = document.createElement('div');
    const list = views[idx];
    el.className = 'obr-view' + (spread ? ' is-spread' : '');
    el.innerHTML = list.map(i => pageHtml(pages[i])).join('');
    return el;
  }
  function updateBars() {
    const list = views[viewIndex];
    const first = pages[list[0]];
    const last = pages[list[list.length - 1]];
    root.querySelector('.obr-count').textContent = list.length > 1
      ? `${list[0] + 1}-${list[list.length - 1] + 1} / ${pages.length}`
      : `${list[0] + 1} / ${pages.length}`;
    const range = root.querySelector('.obr-range');
    range.max = String(views.length - 1);
    range.value = String(viewIndex);
    const cap = list.map(i => pages[i].caption).filter(Boolean).join('　|　');
    root.querySelector('.obr-cap-text').textContent = cap;
    const studyPage = [first, last].find(p => typeof p.episodeIndex === 'number');
    const studyBtn = root.querySelector('.obr-study');
    if (studyPage && opts.onStudy) {
      studyBtn.hidden = false;
      studyBtn.dataset.ep = String(studyPage.episodeIndex);
    } else {
      studyBtn.hidden = true;
    }
    root.querySelector('[data-act="prev"]').disabled = viewIndex <= 0;
    root.querySelector('[data-act="next"]').disabled = viewIndex >= views.length - 1;
  }
  function preloadAround() {
    [viewIndex + 1, viewIndex + 2, viewIndex - 1].forEach(v => {
      if (v < 0 || v >= views.length) return;
      views[v].forEach(i => {
        const p = pages[i];
        const src = p.type === 'image' ? p.src : (p.type === 'guide' ? p.guide.img : '');
        if (src) { const im = new Image(); im.src = src; }
      });
    });
  }
  function save() {
    try { localStorage.setItem(opts.storageKey, String(views[viewIndex][0])); } catch (e) {}
  }
  function show(idx, dir) {
    idx = Math.max(0, Math.min(views.length - 1, idx));
    const stage = root.querySelector('.obr-stage');
    const old = stage.querySelector('.obr-view:not(.out-next):not(.out-prev)');
    if (old && idx === viewIndex && !dir) return;
    viewIndex = idx;
    const el = makeView(idx);
    if (old && dir) {
      busy = true;
      old.classList.add(dir === 'next' ? 'out-next' : 'out-prev');
      el.classList.add(dir === 'next' ? 'in-next' : 'in-prev');
      stage.appendChild(el);
      setTimeout(() => {
        old.remove();
        el.classList.remove('in-next', 'in-prev');
        busy = false;
      }, 340);
    } else {
      stage.querySelectorAll('.obr-view').forEach(v => v.remove());
      stage.appendChild(el);
    }
    updateBars();
    preloadAround();
    save();
  }
  function next() { if (!busy && viewIndex < views.length - 1) show(viewIndex + 1, 'next'); }
  function prev() { if (!busy && viewIndex > 0) show(viewIndex - 1, 'prev'); }

  // ----- bars -----
  function setUi(visible) {
    root.classList.toggle('ui-hidden', !visible);
  }
  function toggleUi() { setUi(root.classList.contains('ui-hidden')); }

  // ----- events -----
  function onStageClick(e) {
    if (Date.now() < suppressClickUntil) return;
    if (e.target.closest('button, a, input')) {
      const act = e.target.closest('[data-act]');
      if (act) handleAct(act.dataset.act, e);
      return;
    }
    const r = root.querySelector('.obr-stage').getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    if (x < 0.3) prev();
    else if (x > 0.7) next();
    else toggleUi();
  }
  function handleAct(act, e) {
    if (act === 'buy' || act === 'lesson') return; // the link opens by itself
    if (act === 'unlock') { close(); if (opts.onUnlock) opts.onUnlock(); return; }
    if (act === 'restart') { show(0, 'prev'); return; }
    if (act === 'close') { close(); return; }
  }
  function onTouchStart(e) {
    if (e.touches.length !== 1) { touch = null; return; }
    const t = e.touches[0];
    touch = { x: t.clientX, y: t.clientY, time: Date.now() };
  }
  function onTouchEnd(e) {
    if (!touch || e.changedTouches.length !== 1) { touch = null; return; }
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.x, dy = t.clientY - touch.y;
    const zoomed = window.visualViewport && window.visualViewport.scale > 1.01;
    touch = null;
    if (zoomed) return;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      suppressClickUntil = Date.now() + 450;
      if (dx < 0) next(); else prev();
    }
  }
  function onKey(e) {
    if (!root || root.hidden) return;
    const k = e.key;
    let handled = true;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ') next();
    else if (k === 'ArrowLeft' || k === 'PageUp') prev();
    else if (k === 'Home') show(0, 'prev');
    else if (k === 'End') show(views.length - 1, 'next');
    else if (k === 'Escape') close();
    else handled = false;
    if (handled) { e.preventDefault(); e.stopImmediatePropagation(); }
  }
  function onResize() {
    const s = wantSpread();
    if (s === spread) return;
    const page = views[viewIndex] ? views[viewIndex][0] : 0;
    spread = s;
    buildViews();
    show(viewOfPage(page));
  }
  function onPop() {
    if (root && !root.hidden) { pushedHistory = false; close(); }
  }

  function ensureRoot() {
    if (root) return;
    root = document.createElement('div');
    root.className = 'obr';
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.innerHTML = `
      <div class="obr-bar obr-top">
        <button type="button" class="obr-icon" data-act="close" aria-label="Close"><span aria-hidden="true">✕</span></button>
        <div class="obr-title"><span class="obr-title-main"></span><small class="obr-title-sub"></small></div>
        <button type="button" class="obr-icon obr-fs" data-act="fullscreen" hidden><span aria-hidden="true">⛶</span> <span class="obr-lbl"></span></button>
      </div>
      <div class="obr-stage" aria-live="polite"></div>
      <div class="obr-bar obr-bottom">
        <div class="obr-caption"><span class="obr-cap-text"></span><button type="button" class="obr-icon obr-study" data-act="study" hidden></button></div>
        <div class="obr-progress-row">
          <button type="button" class="obr-icon" data-act="prev" aria-label="Previous page">‹</button>
          <input type="range" class="obr-range" min="0" max="0" value="0" aria-label="Page">
          <span class="obr-count"></span>
          <button type="button" class="obr-icon" data-act="next" aria-label="Next page">›</button>
        </div>
      </div>`;
    document.body.appendChild(root);

    const stage = root.querySelector('.obr-stage');
    stage.addEventListener('click', onStageClick);
    stage.addEventListener('touchstart', onTouchStart, { passive: true });
    stage.addEventListener('touchend', onTouchEnd, { passive: true });
    root.querySelectorAll('.obr-bar').forEach(bar => bar.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'prev') prev();
      else if (act === 'next') next();
      else if (act === 'close') close();
      else if (act === 'study') { const i = Number(b.dataset.ep); close(); if (opts.onStudy) opts.onStudy(i); }
      else if (act === 'fullscreen') toggleFullscreen();
    }));
    root.querySelector('.obr-range').addEventListener('input', e => {
      const v = Number(e.target.value);
      if (v !== viewIndex) show(v, v > viewIndex ? 'next' : 'prev');
    });
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onResize);
    window.addEventListener('popstate', onPop);
  }

  function toggleFullscreen() {
    const d = document;
    if (d.fullscreenElement) { d.exitFullscreen && d.exitFullscreen(); return; }
    if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
  }

  function open(o) {
    opts = o;
    ensureRoot();
    pages = buildPages(o);
    spread = wantSpread();
    buildViews();

    root.querySelector('.obr-title-main').textContent = L(`${o.volLabel}　読書モード`, `${o.volLabel} · Read Mode`);
    root.querySelector('.obr-title-sub').textContent = L('タップ・スワイプ・←→キーでめくる', 'Tap, swipe or use ← → to turn pages');
    root.querySelector('.obr-study').textContent = L('📘 この話を学習モードで', '📘 Study this episode');
    const fs = root.querySelector('.obr-fs');
    fs.hidden = !root.requestFullscreen;
    fs.querySelector('.obr-lbl').textContent = L('全画面', 'Full screen');

    let startPage = 0;
    if (typeof o.startPage === 'number') startPage = o.startPage;
    else {
      try { startPage = Number(localStorage.getItem(o.storageKey)) || 0; } catch (e) {}
    }
    if (startPage >= pages.length - 1) startPage = 0; // finished last time: start over
    document.documentElement.classList.add('obr-open');
    root.hidden = false;
    viewIndex = -1;
    show(viewOfPage(Math.max(0, startPage)));
    setUi(true);
    clearTimeout(hideTimer);

    try {
      if (!(history.state && history.state.obr)) { history.pushState({ obr: 1 }, ''); pushedHistory = true; }
    } catch (e) {}

    let seenHint = false;
    try { seenHint = localStorage.getItem('ohayo_reader_hint_v1') === '1'; } catch (e) {}
    if (!seenHint) {
      const hint = document.createElement('div');
      hint.className = 'obr-hint';
      hint.innerHTML = L('👉 右側タップ・左スワイプで次へ<br>👈 左側タップ・右スワイプで前へ<br>まん中タップでメニュー表示', '👉 Tap right or swipe left: next<br>👈 Tap left or swipe right: back<br>Tap the middle: show/hide menu');
      root.querySelector('.obr-stage').appendChild(hint);
      setTimeout(() => hint.classList.add('gone'), 2600);
      setTimeout(() => hint.remove(), 3100);
      try { localStorage.setItem('ohayo_reader_hint_v1', '1'); } catch (e) {}
    }
    hideTimer = setTimeout(() => setUi(false), 3200);
    const closeBtn = root.querySelector('[data-act="close"]');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function close() {
    if (!root || root.hidden) return;
    clearTimeout(hideTimer);
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    root.hidden = true;
    root.querySelector('.obr-stage').innerHTML = '';
    document.documentElement.classList.remove('obr-open');
    if (pushedHistory) {
      pushedHistory = false;
      try { if (history.state && history.state.obr) history.back(); } catch (e) {}
    }
    if (opts && opts.onClose) opts.onClose();
  }

  window.OhayoBookReader = { openBook: open, close, isOpen: () => !!(root && !root.hidden) };
})();
