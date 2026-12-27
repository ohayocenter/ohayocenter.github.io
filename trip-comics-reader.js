/* ==========================================================================
   OHAYO CENTER — Travel Manga Book Reader (reading mode)
   Shared by every trip-comics-book-volN.html (load with trip-comics-reader.css).

   A volume opens it with:
     OhayoBookReader.openBook({
       volLabel: 'Vol.1', lang: 'ja' | 'en', coverImg, episodes, guides,
       isEpisodeLocked(ep), freeGuides, unlocked, buyUrl, lessonUrl, storageKey,
       onStudy(episodeIndex), onUnlock(), onClose(),
       curl: true,  // optional: paper page curl (drag, tap or keys) + on/off button;
                    // every page is then printed on the same size of sheet (720 x 1272)
       cover: { title, vol, ja, top, sky },  // optional, with curl: title printed above the cover art
       rtl: true,   // optional: bound on the right like a Japanese manga (pages run right to left)
       startEpisode, // optional: open at this episode index
       nextVol: { url, vol, en, ja, color, covers: [src, ...] }  // optional: card on the last page
                    // (leave vol empty for a "back to the bookshelf" card)
       pages, sheet: [w, h], mode, endHtml  // optional, for a free sample made of finished pages
                    // (Kindle shelf): the image pages, their size, the words after the title, the last page
     });
     An episode may have readImgs: [src, ...] when it takes more than one page here.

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
  let curlOn = false;   // page curl in use right now
  let turn = null;      // the page being curled
  // Loaded <img> elements for the pages around this one: src -> [img, ...].
  // Safari gives a newly inserted image no size until it has loaded (even from
  // cache), so a turn must use images that are ready, not new ones.
  let pool = new Map();
  const TURN_KEY = 'ohayo_reader_turn_v1';
  const isJa = () => opts && opts.lang === 'ja';
  const isRtl = () => !!(opts && opts.rtl);
  // Which way a movement to the left / right goes in this book
  const dirOf = toLeft => (toLeft !== isRtl() ? 'next' : 'prev');
  const L = (ja, en) => (isJa() ? ja : en);

  // ----- pages -----
  function buildPages(o) {
    if (o.pages) return [...o.pages, { type: 'end', caption: '' }];
    const out = [];
    out.push({ type: 'image', cover: true, src: o.coverImg, alt: `${o.volLabel} cover`, caption: L(`${o.volLabel} 表紙`, `${o.volLabel} Cover`) });

    let lockedEps = 0;
    o.episodes.forEach((ep, i) => {
      if (o.isEpisodeLocked(ep)) { lockedEps++; return; }
      (o.curl && ep.readImgs || [ep.img]).forEach((src, n, all) => out.push({
        type: 'image', src, alt: `Episode ${ep.no}` + (all.length > 1 ? ` (${n + 1}/${all.length})` : ''), episodeIndex: i,
        caption: L(`第${ep.no}話　${ep.title || ''}`, `Episode ${ep.no}: ${ep.en || ep.title || ''}`)
      }));
    });
    if (lockedEps) out.push({ type: 'lock', count: lockedEps, what: 'episodes' });

    if (o.guides && o.guides.length) {
      // Title page with three pictures laid out like travel photos. Only pictures this
      // reader may already see: without the full edition, the free guides and the cover.
      const photos = (o.unlocked ? o.guides : o.guides.slice(0, o.freeGuides)).slice(0, 3).map(g => g.img);
      if (photos.length < 3) photos.push(o.coverImg);
      out.push({ type: 'chapter', photos, caption: L('おまけ：イラスト図鑑', 'Bonus: Visual Survival Guides') });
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
    if (p.type === 'image' && opts.curl) {
      const img = `<img class="obr-img" src="${esc(p.src)}" alt="${esc(p.alt)}" draggable="false">`;
      const c = p.cover && opts.cover;
      if (!c) return `<div class="obr-page"><div class="obr-sheet">${img}</div></div>`;
      return `<div class="obr-page"><div class="obr-sheet obr-cover" style="--top:${esc(c.top)};--sky:${esc(c.sky)}">
        <div class="obr-cover-head"><small>${esc(c.vol)}</small><b>${esc(c.title)}</b><span lang="ja">${esc(c.ja)}</span></div>${img}
      </div></div>`;
    }
    if (p.type === 'image') {
      return `<div class="obr-page"><img class="obr-img" src="${esc(p.src)}" alt="${esc(p.alt)}" draggable="false"></div>`;
    }
    if (p.type === 'chapter') {
      return `<div class="obr-page"><div class="obr-paper obr-bonus">
        <div class="obr-photos" aria-hidden="true">${p.photos.map(src => `<img src="${esc(src)}" alt="" draggable="false">`).join('')}</div>
        <div class="obr-kicker">${L('おまけ', 'BONUS')}</div>
        <h2>${L('イラスト図鑑', 'Visual Survival Guides')}</h2>
        <p>${L('旅行中によく見る看板やボタンを、<br>イラストで覚えよう。', 'Signs and buttons you will see on your trip, illustrated.')}</p>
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
        <p>${L('オールアクセスパス（買い切り¥500）で、全巻・全エピソード＆今後の追加巻もすべて読めます。', 'The All-Access Pass (¥500, one-time) unlocks all volumes, all episodes &amp; future updates.')}</p>
        <div class="obr-actions">
          ${opts.buyUrl ? `<a class="obr-btn" href="${esc(opts.buyUrl)}" target="_blank" rel="noopener" data-act="buy">${L('全巻パスを購入 — ¥500', 'Get the All-Access Pass — ¥500')}</a>` : ''}
          <button type="button" class="obr-btn ghost" data-act="unlock">${L('購入済み・生徒さん：鍵を入力', 'Already bought? Enter your key')}</button>
        </div>
      </div></div>`;
    }
    // end
    if (opts.endHtml) return `<div class="obr-page"><div class="obr-paper">${opts.endHtml}</div></div>`;
    const nv = opts.nextVol;
    const nextCard = nv ? `<a class="obr-next" href="${esc(nv.url)}${nv.vol ? '?read=1&lang=' + (isJa() ? 'ja' : 'en') : ''}" style="--c:${esc(nv.color)}" data-act="next-vol">
        <span class="obr-next-books${nv.covers.length > 1 ? ' is-fan' : ''}" aria-hidden="true">${nv.covers.map(c => `<i style="background-image:url('${esc(c)}')"></i>`).join('')}</span>
        <span class="obr-next-text">
          <small>${nv.vol ? L('次の巻', 'NEXT VOLUME') : L('全巻', 'ALL VOLUMES')}</small>
          ${nv.vol ? `<b>${esc(nv.vol)}</b>` : ''}
          <span class="obr-next-title">${esc(isJa() ? nv.ja : nv.en)}</span>
          <span class="obr-next-go">${nv.vol ? L('続けて読む', 'Keep reading') : L('本棚を見る', 'See the shelf')} <span aria-hidden="true">→</span></span>
        </span>
      </a>` : '';
    return `<div class="obr-page"><div class="obr-paper${nv ? ' obr-end' : ''}">
      ${nv ? '' : '<div class="obr-big">🎌</div>'}
      <h2>${L('おしまい！', 'The End!')}</h2>
      ${nextCard}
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
  // One sheet size for the whole book: the largest 720 x 1272 page that fits
  function sizeSheet() {
    root.classList.toggle('is-sheet', !!opts.curl);
    if (!opts.curl) return;
    const stage = root.querySelector('.obr-stage'), pad = window.innerWidth <= 520 ? 6 : 12;
    const [pw, ph] = opts.sheet || [720, 1272];
    const cw = stage.clientWidth, w = Math.floor(Math.min(spread ? cw / 2 - pad : cw - 2 * pad, (stage.clientHeight - 2 * pad) * pw / ph));
    root.style.setProperty('--sw', w + 'px');
    root.style.setProperty('--sh', Math.round(w * ph / pw) + 'px');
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
    const list = isRtl() ? [...views[idx]].reverse() : views[idx]; // left page first
    el.className = 'obr-view' + (spread ? ' is-spread' : '');
    el.innerHTML = list.map(i => pageHtml(pages[i])).join('');
    if (curlOn) {
      el.querySelectorAll('img').forEach(img => {
        const list = pool.get(img.getAttribute('src')) || [];
        const at = list.findIndex(i => i.complete && i.naturalWidth);
        if (at < 0) return;
        const ready = list.splice(at, 1)[0];
        ready.className = img.className;
        ready.alt = img.alt;
        ready.draggable = false;
        img.replaceWith(ready);
      });
    }
    if (curlOn && spread) {
      // Real-book layout: fixed spine in the middle, cover alone on its own side
      el.classList.add('is-bound');
      if (list.length === 1) el.insertAdjacentHTML((idx === 0) !== isRtl() ? 'afterbegin' : 'beforeend', '<div class="obr-page"></div>');
    }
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
  const imagesOf = p => (p.type === 'image' ? [p.src] : p.type === 'guide' ? [p.guide.img] : p.photos || []);
  function fillPool() {
    const kept = new Map();
    const need = new Map();
    // two copies next door: one for the page, one for the back of the sheet
    [[0, 1], [-1, 2], [1, 2], [2, 1], [-2, 1]].forEach(([step, copies]) => {
      (views[viewIndex + step] || []).forEach(i => {
        imagesOf(pages[i]).forEach(src => need.set(src, (need.get(src) || 0) + copies));
      });
    });
    need.forEach((copies, src) => {
      const list = (pool.get(src) || []).filter(im => !(im.complete && !im.naturalWidth)); // drop failed loads
      while (list.length < copies) {
        const im = new Image();
        im.decoding = 'sync';
        im.src = src;
        im.decode().catch(() => {});
        list.push(im);
      }
      kept.set(src, list);
    });
    pool = kept;
  }
  function preloadAround() {
    if (opts.nextVol && viewIndex >= views.length - 3) opts.nextVol.covers.forEach(c => { new Image().src = c; });
    if (curlOn) { fillPool(); return; }
    [viewIndex + 1, viewIndex + 2, viewIndex - 1].forEach(v => {
      if (v < 0 || v >= views.length) return;
      views[v].forEach(i => {
        imagesOf(pages[i]).forEach(src => { const im = new Image(); im.src = src; });
      });
    });
  }
  function save() {
    try { localStorage.setItem(opts.storageKey, String(views[viewIndex][0])); } catch (e) {}
  }
  // ----- zoom: two fingers, a double tap in the middle, the magnifier buttons, the
  // mouse wheel or + and -; then drag to look around. Turning the page goes back to 1. -----
  const MAX_ZOOM = 4;
  let Z = 1, X = 0, Y = 0;
  let pinch = null, pan = null;
  let tap = { at: 0, x: 0, y: 0 };
  const hasMouse = () => !!window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  const currentView = () => root.querySelector('.obr-stage > .obr-view:not(.out-next):not(.out-prev)');
  const canZoom = () => !busy && !turn && !!views[viewIndex] && views[viewIndex].some(i => pages[i].type !== 'lock' && pages[i].type !== 'end');
  // The pages of this view at normal size, in stage pixels
  function paperBox() {
    const els = [...currentView().querySelectorAll('.obr-page > :first-child')].filter(el => el.offsetWidth);
    const l = Math.min(...els.map(el => el.offsetLeft)), t = Math.min(...els.map(el => el.offsetTop));
    return { l, t, w: Math.max(...els.map(el => el.offsetLeft + el.offsetWidth)) - l, h: Math.max(...els.map(el => el.offsetTop + el.offsetHeight)) - t };
  }
  function placeZoom(glide) {
    const view = currentView();
    if (!view) return;
    if (Z > 1) {
      const stage = root.querySelector('.obr-stage'), b = paperBox();
      // keep the page on the screen; above and below there is room for the two bars
      const fit = (v, all, at, size, before, after) => (size * Z <= all
        ? (all - size * Z) / 2 - at * Z
        : Math.min(before - at * Z, Math.max(all - after - (at + size) * Z, v)));
      X = fit(X, stage.clientWidth, b.l, b.w, 0, 0);
      Y = fit(Y, stage.clientHeight, b.t, b.h, root.querySelector('.obr-top').offsetHeight, root.querySelector('.obr-bottom').offsetHeight);
    } else { Z = 1; X = Y = 0; }
    view.classList.toggle('is-gliding', !!glide && !reducedMotion());
    view.style.transform = Z > 1 ? `translate(${X}px,${Y}px) scale(${Z})` : '';
    root.classList.toggle('is-zoomed', Z > 1);
    root.querySelector('.obr-zout').disabled = Z === 1;
    root.querySelector('.obr-zin').disabled = Z >= MAX_ZOOM;
  }
  // px, py: the point of the stage that stays in place
  function zoomTo(z, px, py, glide) {
    if (!canZoom()) return;
    z = Math.max(1, Math.min(MAX_ZOOM, z));
    X = px - (px - X) * z / Z;
    Y = py - (py - Y) * z / Z;
    Z = z;
    placeZoom(glide);
  }
  function zoomOff(glide) {
    pinch = pan = null;
    if (Z === 1) return;
    Z = 1;
    placeZoom(glide);
  }
  function zoomBy(k) {
    const stage = root.querySelector('.obr-stage');
    if (Z * k < 1.05) zoomOff(true);
    else zoomTo(Z * k, stage.clientWidth / 2, stage.clientHeight / 2, true);
  }
  // Phones: one button. It opens on the first panel (top right in a right-to-left book).
  function zoomButton() {
    if (Z > 1) { zoomOff(true); return; }
    if (!canZoom()) return;
    const b = paperBox();
    zoomTo(2, isRtl() ? b.l + b.w : b.l, b.t, true);
  }
  function twoFingers(e) {
    const a = e.touches[0], b = e.touches[1], r = root.querySelector('.obr-stage').getBoundingClientRect();
    return { d: Math.max(20, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)), x: (a.clientX + b.clientX) / 2 - r.left, y: (a.clientY + b.clientY) / 2 - r.top };
  }
  function panMove(x, y) {
    if (!pan.on && Math.hypot(x - pan.x, y - pan.y) < 6) return;
    pan.on = true;
    X += x - pan.x; Y += y - pan.y;
    pan.x = x; pan.y = y;
    placeZoom();
  }
  function panEnd() {
    if (pan && pan.on) suppressClickUntil = Date.now() + 80;
    pan = null;
  }
  // A mouse wheel moves in steps and zooms; a trackpad zooms with a pinch and moves with two fingers
  function onWheel(e) {
    const whole = v => { v = Math.abs(v); return v >= 119 && Math.abs(v / 120 - Math.round(v / 120)) < 0.01; };
    const notch = !e.deltaX && !e.shiftKey && (e.deltaMode === 1 || whole(e.wheelDeltaY) || whole(e.wheelDeltaY * window.devicePixelRatio));
    const pinching = e.ctrlKey || e.metaKey;
    const paper = e.target.closest('.obr-paper');
    if (!pinching && Z === 1 && paper && paper.scrollHeight > paper.clientHeight + 1) return; // a long text page scrolls
    e.preventDefault();
    const m = e.deltaMode === 1 ? 33 : 1, d = e.deltaY * m;
    const r = root.querySelector('.obr-stage').getBoundingClientRect();
    if (pinching || notch) {
      if (Z === 1 && d > 0) return;
      const z = Z * Math.exp(-Math.max(-150, Math.min(150, d)) * (Math.abs(d) < 30 ? 0.01 : 0.002));
      if (z < 1.03) zoomOff(); else zoomTo(z, e.clientX - r.left, e.clientY - r.top);
    } else if (Z > 1) { X -= e.deltaX * m; Y -= d; placeZoom(); }
  }

  function show(idx, dir) {
    if (turn) turn.finish();
    zoomOff();
    idx = Math.max(0, Math.min(views.length - 1, idx));
    const stage = root.querySelector('.obr-stage');
    const old = stage.querySelector('.obr-view:not(.out-next):not(.out-prev)');
    if (old && idx === viewIndex && !dir) return;
    viewIndex = idx;
    const el = makeView(idx);
    if (old && dir) {
      const way = (dir === 'next') !== isRtl() ? 'next' : 'prev'; // slide to the left or to the right
      busy = true;
      old.classList.add('out-' + way);
      el.classList.add('in-' + way);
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
  function step(dir) {
    zoomOff();
    if (turn) { if (!turn.settling) return; turn.finish(); } // quick taps: finish this turn, start the next
    const to = viewIndex + (dir === 'next' ? 1 : -1);
    if (busy || to < 0 || to >= views.length) return;
    if (curlOn && beginTurn(dir, false)) { settleTurn(true, 520); return; }
    show(to, dir);
  }
  function next() { step('next'); }
  function prev() { step('prev'); }

  // ----- page curl -----
  // The page folds along the line half-way between its corner and the point the
  // corner has been pulled to. Everything is in stage pixels. u = 1: page flat,
  // u = -1: page fully turned over the spine.
  const reducedMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setCurl() {
    let mode = 'curl';
    try { mode = localStorage.getItem(TURN_KEY) || 'curl'; } catch (e) {}
    const can = !!(opts && opts.curl) && !reducedMotion();
    curlOn = can && mode !== 'simple';
    root.classList.toggle('is-curl', curlOn);
    const b = root.querySelector('.obr-turn');
    b.hidden = !can;
    b.setAttribute('aria-pressed', String(curlOn));
    b.textContent = curlOn ? L('📖 カール', '📖 Curl') : L('📄 シンプル', '📄 Simple');
    b.title = L('ページのめくり方を切り替える', 'Change how pages turn');
  }
  function toggleCurl() {
    if (turn) turn.finish();
    if (busy) return;
    try { localStorage.setItem(TURN_KEY, curlOn ? 'simple' : 'curl'); } catch (e) {}
    setCurl();
    const at = viewIndex;
    viewIndex = -1;
    show(at);
  }
  function layer(cls, stage) {
    const d = document.createElement('div');
    d.className = 'obr-layer ' + cls;
    d.setAttribute('aria-hidden', 'true');
    d.inert = true;
    stage.appendChild(d);
    return d;
  }
  // Rectangle of the paper itself (image or text page) on one side of a view
  function paperRect(view, side, box) {
    const page = view.children[side];
    const el = page && page.firstElementChild;
    if (!el || (el.tagName === 'IMG' && !(el.complete && el.naturalWidth))) return null;
    const b = el.getBoundingClientRect();
    if (b.width < 20 || b.height < 20) return null; // image not loaded yet
    return { l: b.left - box.left, t: b.top - box.top, w: b.width, h: b.height };
  }
  function place(el, q) {
    el.style.left = q.l + 'px'; el.style.top = q.t + 'px';
    el.style.width = q.w + 'px'; el.style.height = q.h + 'px';
  }

  // Returns false when the pages cannot be curled (the caller then slides instead)
  function beginTurn(dir, fromTop) {
    const to = viewIndex + (dir === 'next' ? 1 : -1);
    const stage = root.querySelector('.obr-stage');
    const old = stage.querySelector('.obr-view');
    if (!old || to < 0 || to >= views.length) return false;
    const fresh = makeView(to);
    fresh.style.zIndex = '1';
    old.style.zIndex = '2';
    stage.appendChild(fresh);
    const box = stage.getBoundingClientRect();

    const back = !spread && dir === 'prev';   // one page: the previous page comes back over
    const leafView = back ? fresh : old;
    // sgn 1: the sheet hangs to the right of the spine, -1: to the left
    const sgn = (spread ? (dir === 'next') !== isRtl() : !isRtl()) ? 1 : -1;
    const side = spread && sgn > 0 ? 1 : 0;
    const front = paperRect(leafView, side, box);
    if (!front) { fresh.remove(); old.style.zIndex = ''; return false; }
    if (back) { fresh.style.zIndex = '2'; old.style.zIndex = '1'; }

    const t = { dir, to, back, old, fresh, leafView, underView: back ? old : fresh, top: fromTop, dy: 0, settling: false, raf: 0, timer: 0 };
    t.box = { w: box.width, h: box.height };
    t.sgn = sgn;
    t.hx = spread ? box.width / 2 : (sgn > 0 ? front.l : front.l + front.w);
    let leaf = front;
    if (spread) {
      const b = paperRect(fresh, 1 - side, box);
      if (b) { // the two sides of the sheet can differ in size: use the larger
        const w = Math.max(front.w, b.w), top = Math.min(front.t, b.t);
        leaf = { l: t.sgn > 0 ? t.hx : t.hx - w, t: top, w, h: Math.max(front.t + front.h, b.t + b.h) - top };
      }
    }
    t.leaf = leaf;

    t.fall = layer('obr-fall', stage); t.fall.innerHTML = '<i></i>';
    t.edge = layer('obr-edge' + (t.sgn < 0 ? ' is-left' : ''), stage); t.edge.innerHTML = '<i></i>';
    place(t.edge.firstChild, { l: t.sgn > 0 ? leaf.l + leaf.w : leaf.l - 22, t: front.t, w: 22, h: front.h });
    t.flap = layer('obr-flap', stage);
    const sheet = document.createElement('b');
    if (spread) {
      place(sheet, { l: 2 * t.hx - front.l - front.w, t: front.t, w: front.w, h: front.h });
      t.flap.append(sheet, makeView(to));
    } else {
      place(sheet, front);
      sheet.className = 'veil';             // back of the paper: the print shows through faintly
      t.flap.append(makeView(back ? to : viewIndex), sheet);
    }
    t.shade = layer('obr-shade', stage); t.shade.innerHTML = '<i></i>';

    t.finish = () => endTurn(t, t.commit !== false);
    turn = t;
    busy = true;
    drawTurn(t, back ? -1 : 1);
    return true;
  }

  function cut(poly, mx, my, nx, ny) { // part of a polygon on the +n side of the fold
    const out = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length];
      const a = (p[0] - mx) * nx + (p[1] - my) * ny, b = (q[0] - mx) * nx + (q[1] - my) * ny;
      if (a >= 0) out.push(p);
      if ((a > 0 && b < 0) || (a < 0 && b > 0)) { const k = a / (a - b); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); }
    });
    return out;
  }
  const rectPoly = (l, t, w, h) => [[l, t], [l + w, t], [l + w, t + h], [l, t + h]];
  const pathOf = (...polys) => {
    const d = polys.filter(p => p.length > 2).map(p => 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z').join('');
    return `path("${d || 'M0 0Z'}")`;
  };

  function drawTurn(t, u) {
    t.u = u = Math.max(-1, Math.min(1, u));
    const { leaf, hx, sgn } = t, W = leaf.w, H = leaf.h;
    const cx = hx + sgn * W, cy = t.top ? leaf.t : leaf.t + H, far = t.top ? leaf.t + H : leaf.t;
    const inward = t.top ? 1 : -1, wave = Math.sin(Math.PI * (1 - u) / 2);
    const lift = Math.max(0, Math.min(H * 0.34, H * 0.09 + t.dy * inward * 0.6)) * wave;
    let x = hx + sgn * W * u, y = cy + inward * lift;
    // Paper does not stretch: the corner stays within reach of both ends of the spine
    [[cy, W], [far, Math.hypot(W, H)]].forEach(([py, max]) => {
      const d = Math.hypot(x - hx, y - py);
      if (d > max) { x = hx + (x - hx) * max / d; y = py + (y - py) * max / d; }
    });
    if (Math.hypot(cx - x, cy - y) < 1) x = cx - sgn;

    const len = Math.hypot(cx - x, cy - y), nx = (cx - x) / len, ny = (cy - y) / len;
    const mx = (cx + x) / 2, my = (cy + y) / 2, k = 2 * (mx * nx + my * ny);
    const a = 1 - 2 * nx * nx, b = -2 * nx * ny, d = 1 - 2 * ny * ny, e = k * nx, f = k * ny;
    const mirror = p => [a * p[0] + b * p[1] + e, b * p[0] + d * p[1] + f];
    const page = rectPoly(leaf.l, leaf.t, W, H);
    const folded = cut(page, mx, my, nx, ny), flat = cut(page, mx, my, -nx, -ny);

    if (spread) {
      const { w, h } = t.box, L0 = rectPoly(0, 0, hx, h), R0 = rectPoly(hx, 0, w - hx, h);
      t.leafView.style.clipPath = pathOf(sgn > 0 ? L0 : R0, flat);
      t.underView.style.clipPath = pathOf(sgn > 0 ? R0 : L0);
      t.flap.style.transform = `matrix(${-a},${-b},${b},${d},${e + 2 * hx * a},${f + 2 * hx * b})`;
      t.flap.style.clipPath = pathOf(folded.map(p => [2 * hx - p[0], p[1]]));
    } else {
      t.leafView.style.clipPath = pathOf(flat);
      t.flap.style.transform = `matrix(${a},${b},${b},${d},${e},${f})`;
      t.flap.style.clipPath = pathOf(folded);
      const fade = u < -0.7 ? Math.max(0, (u + 1) / 0.3) : 1;
      t.flap.style.opacity = t.shade.style.opacity = t.edge.style.opacity = fade;
    }
    // Soft shadow beyond the free edge of the sheet
    const ex = sgn > 0 ? leaf.l + W : leaf.l - 22;
    t.edge.style.transform = `matrix(${a},${b},${b},${d},${e},${f})`;
    t.edge.style.clipPath = pathOf(cut(rectPoly(ex, leaf.t, 22, H), mx, my, nx, ny));
    // Rounded-paper shading on the flap, and the shadow it throws on the page below
    const long = 2 * (W + H), deg = Math.atan2(ny, nx) * 180 / Math.PI;
    const strip = (el, angle, size) => {
      el.style.height = long + 'px';
      el.style.transform = `translate(${mx}px,${my - long / 2}px) rotate(${angle}deg) scaleX(${size / 100})`;
    };
    t.shade.style.clipPath = pathOf(folded.map(mirror));
    strip(t.shade.firstChild, deg + 180, len / 2);
    t.fall.style.clipPath = pathOf(folded);
    strip(t.fall.firstChild, deg, Math.min(len / 2, W * 0.28));
  }

  // Let go: run on to the next page (commit) or fall back to where it was
  function settleTurn(commit, ms) {
    const t = turn;
    if (!t) return;
    t.settling = true;
    t.commit = commit;
    if (commit) { viewIndex = t.to; updateBars(); save(); }
    const from = t.u, end = commit !== t.back ? -1 : 1;
    const tapped = Math.abs(from) === 1 && from !== end;
    const time = Math.max(170, ms * Math.abs(end - from) / 2), start = performance.now();
    const frame = now => {
      if (turn !== t) return;
      const p = Math.min(1, Math.max(0, (now - start) / time));
      const q = tapped ? (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2) : 1 - Math.pow(1 - p, 2.4);
      drawTurn(t, from + (end - from) * q);
      if (p < 1) t.raf = requestAnimationFrame(frame); else t.finish();
    };
    t.raf = requestAnimationFrame(frame);
    t.timer = setTimeout(() => { if (turn === t) t.finish(); }, time + 400); // background tab
  }
  function endTurn(t, commit) {
    if (turn !== t) return;
    turn = null;
    busy = false;
    cancelAnimationFrame(t.raf);
    clearTimeout(t.timer);
    if (!t.settling) commit = false; // still held: put the page back
    [t.fall, t.edge, t.flap, t.shade].forEach(l => l.remove());
    const keep = commit ? t.fresh : t.old;
    (commit ? t.old : t.fresh).remove();
    keep.style.clipPath = keep.style.zIndex = '';
    if (commit) preloadAround();
  }

  // Finger or mouse drag
  let drag = null;
  function dragStart(x, y) {
    if (turn && turn.settling) turn.finish();
    drag = { x, y, u: 0, last: [[x, performance.now()]] };
  }
  function dragMove(x, y) {
    if (!drag) return;
    const dx = x - drag.x, dy = y - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.2) { drag = null; return; } // vertical: let the page scroll
      const r = root.querySelector('.obr-stage').getBoundingClientRect();
      const dir = dirOf(dx < 0), to = viewIndex + (dir === 'next' ? 1 : -1);
      if (busy || !beginTurn(dir, drag.y - r.top < r.height / 2)) {
        drag = null;
        suppressClickUntil = Date.now() + 450;
        if (!busy && to >= 0 && to < views.length) show(to, dir); // picture not ready: slide instead
        return;
      }
      drag.on = turn;
    }
    if (turn !== drag.on) { drag = null; return; }
    const t = turn, W = t.leaf.w;
    t.dy = dy;
    drag.last.push([x, performance.now()]);
    if (drag.last.length > 5) drag.last.shift();
    drawTurn(t, t.back ? -1 + 2 * t.sgn * dx / W : 1 + t.sgn * dx * 1.25 / W);
  }
  function dragEnd(cancelled) {
    const g = drag;
    drag = null;
    if (!g || !g.on || turn !== g.on) return;
    suppressClickUntil = Date.now() + 450;
    const t = turn, a = g.last[0], b = g.last[g.last.length - 1];
    const idle = performance.now() - b[1] > 90;
    const speed = idle ? 0 : (b[0] - a[0]) / Math.max(1, b[1] - a[1]) * (dirOf(true) === t.dir ? -1 : 1);
    const done = t.back ? (t.u + 1) / 2 : (1 - t.u) / 2;
    settleTurn(!cancelled && (speed > 0.3 || (done > 0.17 && speed > -0.2)), 460);
  }
  function onMouseDown(e) {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button, a, input')) return;
    if (Z > 1) { pan = { x: e.clientX, y: e.clientY }; return; }
    if (!curlOn) return;
    dragStart(e.clientX, e.clientY);
  }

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
    if (Z > 1 || (x >= 0.3 && x <= 0.7)) { // double tap or double click: closer, and back again
      const again = Date.now() - tap.at < 350 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 40;
      tap = { at: again ? 0 : Date.now(), x: e.clientX, y: e.clientY };
      toggleUi(); // the second tap puts the bars back as they were
      if (again) { if (Z > 1) zoomOff(true); else zoomTo(2, e.clientX - r.left, e.clientY - r.top, true); }
      return;
    }
    if (x < 0.3) step(dirOf(false));
    else step(dirOf(true));
  }
  function handleAct(act, e) {
    if (act === 'buy' || act === 'lesson') return; // the link opens by itself
    if (act === 'unlock') { close(); if (opts.onUnlock) opts.onUnlock(); return; }
    if (act === 'restart') { show(0, 'prev'); return; }
    if (act === 'close') { close(); return; }
  }
  function onTouchStart(e) {
    if (e.touches.length > 1) {
      touch = null;
      pan = null;
      drag = null;
      if (turn) turn.finish();
      if (e.touches.length === 2 && canZoom()) pinch = twoFingers(e);
      return;
    }
    if (Z > 1) {
      touch = null;
      pan = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      return;
    }
    if (curlOn) {
      const zoom = window.visualViewport && window.visualViewport.scale > 1.01;
      const p = e.touches[0];
      touch = null;
      if (zoom || p.clientX < 24 || e.target.closest('button, a')) return; // left edge = phone's Back swipe
      dragStart(p.clientX, p.clientY);
      return;
    }
    const t = e.touches[0];
    touch = { x: t.clientX, y: t.clientY, time: Date.now() };
  }
  function onTouchMove(e) {
    if (e.touches.length > 1) {
      if (e.cancelable) e.preventDefault(); // zoom the page here, not the whole browser window
      if (!pinch) return;
      const p = twoFingers(e);
      X += p.x - pinch.x; Y += p.y - pinch.y;
      zoomTo(Z * p.d / pinch.d, p.x, p.y);
      pinch = p;
      return;
    }
    const p = e.touches[0];
    if (pan) { if (e.cancelable) e.preventDefault(); panMove(p.clientX, p.clientY); return; }
    dragMove(p.clientX, p.clientY);
  }
  function onTouchEnd(e) {
    if (pinch) {
      if (e.touches.length > 1) { pinch = twoFingers(e); return; }
      pinch = null;
      suppressClickUntil = Date.now() + 350;
      if (Z < 1.06) zoomOff(true);
      else if (e.touches.length) pan = { x: e.touches[0].clientX, y: e.touches[0].clientY }; // the finger that stays moves the page
      return;
    }
    if (pan) { panEnd(); return; }
    if (curlOn) { dragEnd(false); return; }
    if (!touch || e.changedTouches.length !== 1) { touch = null; return; }
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.x, dy = t.clientY - touch.y;
    const zoomed = window.visualViewport && window.visualViewport.scale > 1.01;
    touch = null;
    if (zoomed) return;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      suppressClickUntil = Date.now() + 450;
      step(dirOf(dx < 0));
    }
  }
  function onKey(e) {
    if (!root || root.hidden) return;
    const k = e.key;
    let handled = true;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ') next(); // the right arrow goes on in every book
    else if (k === 'ArrowLeft' || k === 'PageUp') prev();
    else if (k === 'Home') show(0, 'prev');
    else if (k === 'End') show(views.length - 1, 'next');
    else if ((k === '+' || k === '=' || k === ';') && !e.ctrlKey && !e.metaKey) zoomBy(1.4);
    else if (k === '-' && !e.ctrlKey && !e.metaKey) zoomBy(1 / 1.4);
    else if (k === 'Escape') { if (Z > 1) zoomOff(true); else close(); }
    else handled = false;
    if (handled) { e.preventDefault(); e.stopImmediatePropagation(); }
  }
  function onResize() {
    if (turn) turn.finish();
    if (!root || root.hidden) return;
    zoomOff();
    const s = wantSpread();
    if (s === spread) { sizeSheet(); return; }
    const page = views[viewIndex] ? views[viewIndex][0] : 0;
    spread = s;
    sizeSheet();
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
        <button type="button" class="obr-icon obr-zoom obr-zout" data-act="zoomout" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21M7.7 10.5h5.6"/></svg></button>
        <button type="button" class="obr-icon obr-zoom obr-zin" data-act="zoomin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21M10.5 7.7v5.6M7.7 10.5h5.6"/></svg></button>
        <button type="button" class="obr-icon obr-turn" data-act="turn" hidden></button>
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
    stage.addEventListener('touchmove', onTouchMove, { passive: false });
    stage.addEventListener('touchcancel', () => { pinch = pan = null; dragEnd(true); }, { passive: true });
    stage.addEventListener('gesturestart', e => e.preventDefault()); // Safari: no zoom of the whole window
    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('pointerdown', onMouseDown);
    window.addEventListener('pointermove', e => { if (pan && e.pointerType === 'mouse') { if (e.buttons & 1) panMove(e.clientX, e.clientY); else panEnd(); return; } if (drag && e.pointerType === 'mouse') { if (e.buttons & 1) dragMove(e.clientX, e.clientY); else dragEnd(true); } });
    window.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') { if (pan) panEnd(); else dragEnd(false); } });
    root.querySelectorAll('.obr-bar').forEach(bar => bar.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'prev') prev();
      else if (act === 'next') next();
      else if (act === 'close') close();
      else if (act === 'study') { const i = Number(b.dataset.ep); close(); if (opts.onStudy) opts.onStudy(i); }
      else if (act === 'fullscreen') toggleFullscreen();
      else if (act === 'turn') toggleCurl();
      else if (act === 'zoomin') { if (hasMouse()) zoomBy(1.4); else zoomButton(); }
      else if (act === 'zoomout') { if (hasMouse()) zoomBy(1 / 1.4); else zoomButton(); }
    }));
    root.querySelector('.obr-range').addEventListener('input', e => {
      const v = Number(e.target.value);
      if (v !== viewIndex) show(v, curlOn ? undefined : (v > viewIndex ? 'next' : 'prev'));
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
    setCurl();
    pages = buildPages(o);
    spread = wantSpread();
    buildViews();

    root.querySelector('.obr-title-main').innerHTML = esc(o.volLabel) + `<span class="obr-mode">${opts.mode ? ' · ' + esc(opts.mode) : L('　読書モード', ' · Read Mode')}</span>`;
    const rtl = isRtl();
    root.classList.toggle('is-rtl', rtl);
    root.querySelector('.obr-range').dir = rtl ? 'rtl' : 'ltr';
    root.querySelector('.obr-bottom [data-act="prev"]').textContent = rtl ? '›' : '‹';
    root.querySelector('.obr-bottom [data-act="next"]').textContent = rtl ? '‹' : '›';
    root.querySelector('.obr-title-sub').textContent = rtl
      ? (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches
        ? L('右から左へ読みます（→キーで次へ）', 'Read right to left (→ key: next)')
        : L('右から左へ読みます（←で次へ）', 'Read right to left (← next)'))
      : L('タップ・スワイプ・←→キーでめくる', 'Tap, swipe or use ← → to turn pages');
    root.querySelector('.obr-study').textContent = L('📘 この話を学習モードで', '📘 Study this episode');
    [['.obr-zin', L('大きくする', 'Zoom in')], ['.obr-zout', L('小さくする', 'Zoom out')]].forEach(([s, text]) => {
      const b = root.querySelector(s);
      b.title = text;
      b.setAttribute('aria-label', text);
    });
    const fs = root.querySelector('.obr-fs');
    fs.hidden = !root.requestFullscreen;
    fs.querySelector('.obr-lbl').textContent = L('全画面', 'Full screen');

    let startPage = 0;
    if (typeof o.startPage === 'number') startPage = o.startPage;
    else {
      try { startPage = Number(localStorage.getItem(o.storageKey)) || 0; } catch (e) {}
    }
    if (typeof o.startEpisode === 'number') startPage = Math.max(0, pages.findIndex(p => p.episodeIndex === o.startEpisode));
    if (startPage >= pages.length - 1) startPage = 0; // finished last time: start over
    document.documentElement.classList.add('obr-open');
    root.hidden = false;
    sizeSheet();
    viewIndex = -1;
    show(viewOfPage(Math.max(0, startPage)));
    setUi(true);
    clearTimeout(hideTimer);

    try {
      if (!(history.state && history.state.obr)) { history.pushState({ obr: 1 }, ''); pushedHistory = true; }
    } catch (e) {}

    const hintKey = isRtl() ? 'ohayo_reader_hint_rtl_v2' : 'ohayo_reader_hint_v2';
    let seenHint = false;
    try { seenHint = localStorage.getItem(hintKey) === '1'; } catch (e) {}
    if (!seenHint) {
      const hint = document.createElement('div');
      hint.className = 'obr-hint';
      hint.innerHTML = isRtl() ? `<b>Japanese manga reads right to left</b><br><b lang="ja">日本のマンガは右から左に読みます</b><br>${L(
        '👈 左側タップ・右へスワイプで次へ<br>👉 右側タップ・左へスワイプで前へ<br>まん中タップでメニュー表示<br>🔍 まん中ダブルタップ・2本指で拡大',
        '👈 Tap left or swipe right: next<br>👉 Tap right or swipe left: back<br>Tap the middle: show/hide menu<br>🔍 Double-tap the middle or pinch: zoom')}` : L('👉 右側タップ・左スワイプで次へ<br>👈 左側タップ・右スワイプで前へ<br>まん中タップでメニュー表示<br>🔍 まん中ダブルタップ・2本指で拡大', '👉 Tap right or swipe left: next<br>👈 Tap left or swipe right: back<br>Tap the middle: show/hide menu<br>🔍 Double-tap the middle or pinch: zoom');
      root.querySelector('.obr-stage').appendChild(hint);
      setTimeout(() => hint.classList.add('gone'), isRtl() ? 5000 : 2600);
      setTimeout(() => hint.remove(), isRtl() ? 5500 : 3100);
      try { localStorage.setItem(hintKey, '1'); } catch (e) {}
    }
    hideTimer = setTimeout(() => setUi(false), 3200);
    const closeBtn = root.querySelector('[data-act="close"]');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function close() {
    if (!root || root.hidden) return;
    clearTimeout(hideTimer);
    zoomOff();
    drag = null;
    if (turn) turn.finish();
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    root.hidden = true;
    root.querySelector('.obr-stage').innerHTML = '';
    document.documentElement.classList.remove('obr-open');
    pool = new Map();
    if (pushedHistory) {
      pushedHistory = false;
      try { if (history.state && history.state.obr) history.back(); } catch (e) {}
    }
    if (opts && opts.onClose) opts.onClose();
  }

  window.OhayoBookReader = { openBook: open, close, isOpen: () => !!(root && !root.hidden) };
})();
