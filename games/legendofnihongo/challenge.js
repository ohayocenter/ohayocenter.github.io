/* ==========================================================================
   今週の先生に挑戦！ / Beat the Teacher — weekly 10-question challenge
   - Everyone gets the same 10 questions; they change every Monday 00:00 UTC (9:00 in Japan)
   - Names are picked from lists (no free text), so no real names and no bad words
   - Scores are kept by the ranking server (server/legend-ranking/worker.js).
     Its address is the data-api attribute of this file's <script> tag.
   - The teacher signs in at ?teacher
   ========================================================================== */
(() => {
  'use strict';
  const TOTAL = 10;
  const MAX_POINTS = TOTAL * 150;
  const WEEK_MS = 7 * 864e5;
  const MONDAY0 = Date.UTC(2024, 0, 1); // a Monday
  const NAME_KEY = 'ohayo_legend_n_nick_v1';
  const PLAYER_KEY = 'ohayo_legend_n_player_v1';
  const TEACHER_KEY = 'ohayo_legend_n_teacher_v1';
  const API = (document.currentScript && document.currentScript.dataset.api || '').replace(/\/$/, '');

  const FIRST = [
    ['げんきな', 'Cheerful'], ['つよい', 'Strong'], ['かわいい', 'Cute'], ['はやい', 'Fast'], ['やさしい', 'Kind'], ['しずかな', 'Quiet'],
    ['ねむい', 'Sleepy'], ['あかるい', 'Bright'], ['まじめな', 'Serious'], ['かしこい', 'Clever'], ['のんきな', 'Easygoing'], ['ゆうかんな', 'Brave']
  ];
  const ANIMALS = [
    ['たぬき', 'Tanuki', '🦝'], ['きつね', 'Fox', '🦊'], ['ねこ', 'Cat', '🐱'], ['いぬ', 'Dog', '🐶'], ['くま', 'Bear', '🐻'], ['うさぎ', 'Rabbit', '🐰'],
    ['パンダ', 'Panda', '🐼'], ['ペンギン', 'Penguin', '🐧'], ['ふくろう', 'Owl', '🦉'], ['かめ', 'Turtle', '🐢'], ['さる', 'Monkey', '🐵'], ['とら', 'Tiger', '🐯'],
    ['りゅう', 'Dragon', '🐲'], ['いるか', 'Dolphin', '🐬'], ['かえる', 'Frog', '🐸'], ['ひつじ', 'Sheep', '🐑']
  ];

  const $ = id => document.getElementById(id);
  const isEn = () => !window.LegendLang || window.LegendLang.get() === 'en';
  const L = (ja, en) => (isEn() ? en : ja);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (_) { return fallback; } };
  const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch (_) { /* private mode */ } };

  // ---- the week and its questions -----------------------------------------
  let clockGap = 0; // server clock - this device's clock
  const nowMs = () => Date.now() + clockGap;
  const weekNo = () => Math.floor((nowMs() - MONDAY0) / WEEK_MS);
  function timeLeftText() {
    const ms = MONDAY0 + (weekNo() + 1) * WEEK_MS - nowMs();
    const d = Math.floor(ms / 864e5), h = Math.max(1, Math.floor(ms / 36e5));
    if (d >= 1) return L(`あと${d}日`, `${d} ${d === 1 ? 'day' : 'days'} left`);
    return L(`あと${h}時間`, `${h} ${h === 1 ? 'hour' : 'hours'} left`);
  }
  // Same seed, same numbers, on every device
  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const RECIPES = {
    beginner: [['hiragana', 5], ['katakana', 5]],
    advanced: [['verb', 4], ['kanji_read', 3], ['kanji_hard', 1], ['ultra', 2]]
  };
  function weeklyQuestions(all, level, week = weekNo()) {
    const rnd = seeded(week * 7919 + (level === 'beginner' ? 1 : 2));
    const out = [];
    RECIPES[level].forEach(([course, n]) => {
      // questions added later join from their own week, so a running week never changes
      const pool = all.filter(q => q.course === course && (q.since || 0) <= week);
      for (let i = 0; i < n && pool.length; i++) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    });
    // easy to hard: the longest answers come last
    return out.sort((a, b) => a.romaji.length - b.romaji.length || (a.id < b.id ? -1 : 1));
  }

  // ---- my name -------------------------------------------------------------
  const pick = n => Math.floor(Math.random() * n);
  let me = read(NAME_KEY, null);
  if (!me || !FIRST[me.a] || !ANIMALS[me.b]) {
    me = { a: pick(FIRST.length), b: pick(ANIMALS.length), n: 10 + pick(90) };
    write(NAME_KEY, me);
  }
  const nameJa = p => `${FIRST[p.a][0]} ${ANIMALS[p.b][0]} ${p.n}`;
  const nameEn = p => `${FIRST[p.a][1]} ${ANIMALS[p.b][1]} ${p.n}`;

  // ---- ranking server ---------------------------------------------------------
  // A random key kept in this browser says which row is mine
  let player = read(PLAYER_KEY, '');
  if (!/^[0-9a-f]{32}$/.test(player)) {
    player = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
    write(PLAYER_KEY, player);
  }
  let teacher = read(TEACHER_KEY, '');

  async function post(route, data = {}) {
    if (!API) throw new Error('no_server');
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 10000);
    try {
      const res = await fetch(`${API}/${route}`, {
        method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player, ...(teacher ? { teacher } : {}), ...data })
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || 'server_error');
      if (out.now) clockGap = out.now - Date.now();
      return out;
    } finally { clearTimeout(timer); }
  }

  const boards = {}; // 'level-mode' -> { data, at, failed }
  const boardOf = (level, mode) => boards[`${level}-${mode}`] || {};
  const goalOf = (level, mode) => (boardOf(level, mode).data ? boardOf(level, mode).data.goal : null);
  function keep(level, mode, data) {
    if (teacher && !data.teacher) { teacher = ''; write(TEACHER_KEY, ''); } // the sign-in has ended
    boards[`${level}-${mode}`] = { data, at: Date.now() };
  }
  async function loadBoard(level, mode, force) {
    const old = boardOf(level, mode);
    if (old.data && old.data.week === weekNo() && !force && Date.now() - old.at < 30000) return;
    try { keep(level, mode, await post('board', { level, mode })); }
    catch (_) { boards[`${level}-${mode}`] = { failed: true }; }
    if (ui.level === level && ui.mode === mode) render();
  }

  // ---- screen ---------------------------------------------------------------
  let api = null;
  const ui = { level: 'beginner', mode: 'choice', result: null, note: '', removing: '' };
  const wantsTeacher = new URLSearchParams(location.search).has('teacher');

  function rowHtml(r, rank) {
    const place = ['🥇', '🥈', '🥉'][rank - 1] || rank;
    const who = r.teacher
      ? `<span class="ch-face">👑</span><span class="ch-who"><strong>${L('OHAYO先生', 'OHAYO Teacher')}</strong></span>`
      : `<span class="ch-face">${ANIMALS[r.b][2]}</span><span class="ch-who"><strong lang="ja">${nameJa(r)}</strong>${isEn() ? `<small>${nameEn(r)}</small>` : ''}</span>`;
    return `<li class="ch-row${r.teacher ? ' teacher' : ''}${r.me ? ' me' : ''}"><span class="ch-place">${place}</span>${who}${r.me ? `<span class="ch-you">${L('あなた', 'YOU')}</span>` : ''}<span class="ch-pts">${r.points}</span>${r.id ? `<button type="button" class="ch-del${ui.removing === r.id ? ' sure' : ''}" data-remove="${esc(r.id)}">${ui.removing === r.id ? L('消す？', 'Remove?') : '✕'}</button>` : ''}</li>`;
  }

  function boardHtml() {
    const { data, failed } = boardOf(ui.level, ui.mode);
    if (failed) return `<p class="ch-empty">${L('ランキングを読みこめませんでした。', 'The ranking could not be loaded.')} <button type="button" class="rpg-mini-btn" data-act="reload">${L('もういちど', 'Try again')}</button></p>`;
    if (!data) return `<p class="ch-empty">${L('読みこみ中…', 'Loading…')}</p>`;
    if (!data.rows.length) return `<p class="ch-empty">${L('まだ だれも いません。一番のりを めざそう！', 'No scores yet. Be the first!')}</p>`;
    let html = data.rows.map((r, i) => rowHtml(r, i + 1)).join('');
    if (data.me && data.me.rank > 10) html += `<li class="ch-gap" aria-hidden="true">⋯</li>${rowHtml({ ...data.me, me: true, teacher: data.teacher }, data.me.rank)}`;
    return `<ol class="ch-board">${html}</ol>`;
  }

  function resultHtml() {
    const r = ui.result;
    const goal = goalOf(r.level, r.mode) === null ? r.goal : goalOf(r.level, r.mode);
    const gap = goal - r.points;
    const won = !teacher && goal !== null && gap < 0;
    const msg = teacher ? L('先生の点数 👑', 'Teacher’s score 👑')
      : goal === null ? L('先生の点数を待っています！', 'Waiting for the teacher’s score!')
      : won ? L('先生に勝った！🎉', 'You beat the teacher! 🎉')
      : gap === 0 ? L('先生と同点！ すごい！', 'A tie with the teacher! Wow!')
      : L(`先生まで あと${gap}点！`, `${gap} ${gap === 1 ? 'point' : 'points'} behind the teacher!`);
    const mine = boardOf(r.level, r.mode).data && boardOf(r.level, r.mode).data.me;
    const saved = r.saving ? L('ランキングに送っています…', 'Sending your score…')
      : r.failed ? `${L('ランキングに送れませんでした。', 'Your score was not sent.')}${r.canRetry ? ` <button type="button" class="rpg-mini-btn" data-act="resend">${L('もういちど送る', 'Send again')}</button>` : ''}`
      : r.best ? L('✨ 自己ベスト！', '✨ Your best score!')
      : mine ? L(`自己ベスト ${mine.points}`, `Your best: ${mine.points}`) : '';
    const place = !r.saving && !r.failed && mine ? ` ・ ${L(`${mine.rank}位`, `Rank ${mine.rank}`)}` : '';
    const items = r.logs.map(({ q, ok, pts }, i) => `
      <li class="ch-ans"><span>${ok ? '⭕' : '❌'}</span><span class="ch-ans-main" lang="ja"><strong>${esc(q.dict)}</strong> → ${esc(q.answer)}<small lang="en">${esc(q.meaning)}</small></span><span class="ch-ans-pts">+${pts}</span><button type="button" class="rpg-mini-btn" data-say="${i}" aria-label="${L('発音を聞く', 'Hear pronunciation')}">🔊</button></li>`).join('');
    return `
      <div class="ch-result${won ? ' win' : ''}" role="status">
        <p class="ch-result-pts"><strong>${r.points}</strong><span> / ${MAX_POINTS}</span></p>
        <p class="ch-result-msg">${msg}</p>
        <p class="ch-result-sub">${L(`正解 ${r.correct} / ${TOTAL}`, `${r.correct} / ${TOTAL} correct`)}${place}</p>
        <p class="ch-result-sub">${saved}</p>
      </div>
      <details class="ch-review"><summary>${L('答えをふりかえる', 'Review the answers')}</summary><ol>${items}</ol></details>`;
  }

  const tab = (kind, value, label) => `<button type="button" class="ch-tab${ui[kind] === value ? ' active' : ''}" aria-pressed="${ui[kind] === value}" data-${kind}="${value}">${label}</button>`;
  const options = (list, sel) => list.map((x, i) => `<option value="${i}"${i === sel ? ' selected' : ''}>${x[2] ? x[2] + ' ' : ''}${x[0]}${isEn() ? ` (${x[1]})` : ''}</option>`).join('');

  const nameHtml = () => `
      <div class="ch-name">
        <p class="ch-name-now">${L('あなたの名前', 'Your name')}: <strong lang="ja">${ANIMALS[me.b][2]} ${nameJa(me)}</strong></p>
        <div class="ch-name-pick">
          <select id="chFirst" aria-label="${L('名前（まえ）', 'Name, first part')}">${options(FIRST, me.a)}</select>
          <select id="chAnimal" aria-label="${L('名前（どうぶつ）', 'Name, animal')}">${options(ANIMALS, me.b)}</select>
          <button type="button" class="rpg-mini-btn" data-act="dice">🎲 ${L('おまかせ', 'Random')}</button>
        </div>
        <p class="ch-note">${L('この名前と点数は、ランキングでみんなに見えます。', 'Everyone can see this name and your score in the ranking.')}</p>
      </div>`;

  function teacherHtml() {
    if (teacher) return `<div class="ch-name"><p>👑 <strong>${L('先生として参加中', 'Playing as the teacher')}</strong></p><p class="ch-note">${L('✕を2回押すと、その記録を今週のランキングから消せます。', 'Press ✕ twice to remove a score from this week’s ranking.')}</p><button type="button" class="rpg-mini-btn" data-act="logout">${L('先生をやめる', 'Sign out')}</button></div>`;
    return `<form class="ch-name" id="chLogin"><label for="chPass">👑 ${L('先生用パスワード', 'Teacher password')}</label><div class="ch-name-pick"><input type="password" id="chPass" autocomplete="current-password" required><button type="submit" class="rpg-mini-btn">${L('ログイン', 'Sign in')}</button></div><p class="ch-note" role="alert">${ui.note}</p></form>`;
  }

  function render() {
    const box = $('challengeBody');
    if (!box) return;
    const showResult = ui.result && ui.result.level === ui.level && ui.result.mode === ui.mode;
    // the ranking may arrive while someone is typing the password or reading the answers
    const pass = $('chPass'), typed = pass ? pass.value : '', typing = pass && document.activeElement === pass;
    const reading = !!box.querySelector('.ch-review[open]');
    box.innerHTML = `
      <div class="ch-head">
        <h2>${L('今週の先生に挑戦！', 'Beat the Teacher!')}</h2>
        <span class="ch-left">⏳ ${timeLeftText()}</span>
      </div>
      ${showResult ? resultHtml() : `<p class="ch-lead">${L('みんな同じ10問！ 正解すると100点、速いほどボーナス。何度でも挑戦できます。', 'Everyone gets the same 10 questions. 100 points for each correct answer, plus a speed bonus. Try as many times as you like!')}</p>`}
      <div class="ch-tabs" role="group" aria-label="${L('レベル', 'Level')}">${tab('level', 'beginner', L('🌱 ひらがな・<wbr>カタカナ', '🌱 Hiragana & Katakana'))}${tab('level', 'advanced', L('⚔️ 動詞・漢字・文', '⚔️ Verbs, Kanji & Sentences'))}</div>
      <div class="ch-tabs" role="group" aria-label="${L('答え方', 'How to answer')}">${tab('mode', 'choice', L('👆 選択', '👆 Multiple choice'))}${tab('mode', 'typing', L('⌨️ タイピング', '⌨️ Typing'))}</div>
      <button type="button" class="rpg-cmd-btn title-start-btn selected ch-start" data-act="start"${ui.starting ? ' disabled' : ''}><span class="cursor-hand" aria-hidden="true">☞</span><span>${ui.starting ? L('じゅんび中…', 'Getting ready…') : showResult ? L('もういちど挑戦', 'Try again') : L('挑戦する', 'Start')}</span></button>
      <h3 class="ch-board-title">🏆 ${L('今週のランキング', 'This week’s ranking')}</h3>
      ${boardHtml()}
      ${teacher || wantsTeacher ? teacherHtml() : ''}
      ${teacher ? '' : nameHtml()}
      <button type="button" class="rpg-mini-btn ch-back" data-act="back">${L('タイトルへ', 'Back to title')}</button>`;
    if ($('chPass')) { $('chPass').value = typed; if (typing) $('chPass').focus({ preventScroll: true }); }
    if (reading && box.querySelector('.ch-review')) box.querySelector('.ch-review').open = true;
  }

  function renderEntry() {
    const btn = $('btnChallenge');
    if (btn) btn.innerHTML = `<span class="ch-entry-main">🏆 ${L('今週の先生に挑戦！', 'Beat the Teacher!')}</span><small>${L('毎週かわる10問ランキング', 'Weekly 10-question ranking')} ・ ${timeLeftText()}</small>`;
  }

  function open() { ui.result = null; render(); api.show(); loadBoard(ui.level, ui.mode); }

  async function start() {
    if (ui.starting) return;
    const { level, mode } = ui;
    ui.starting = true;
    render();
    let run = null;
    // no connection: the 10 questions can still be played, the score is just not sent
    try { [run] = await Promise.all([post('start', { level, mode }).then(x => x.run), loadBoard(level, mode)]); } catch (_) { /* played without the ranking */ }
    ui.starting = false;
    if (!api.isOpen()) return; // the player went back to the title
    api.start({ level, mode, run, goal: goalOf(level, mode), questions: weeklyQuestions(api.questions(), level) });
  }

  async function send(r) {
    r.saving = true; r.failed = false;
    render();
    try {
      const out = await post('score', { run: r.run, results: r.logs.map(x => x.pts), a: me.a, b: me.b, n: me.n });
      r.best = out.best;
      keep(r.level, r.mode, out);
    } catch (e) {
      r.failed = true;
      r.canRetry = !!r.run && !/^(bad_|too_)/.test(e.message);
      loadBoard(r.level, r.mode, true);
    }
    r.saving = false;
    if (ui.result === r) render();
  }

  function finish(r) {
    ui.level = r.level; ui.mode = r.mode;
    ui.result = r;
    api.show();
    send(r);
    return !teacher && r.goal !== null && r.points > r.goal;
  }

  let nameTimer = null;
  function setName(next) {
    me = next;
    write(NAME_KEY, me);
    Object.values(boards).forEach(({ data }) => { // show the new name at once
      if (data) [...data.rows.filter(x => x.me && !x.teacher), ...(data.me ? [data.me] : [])].forEach(x => Object.assign(x, me));
    });
    clearTimeout(nameTimer);
    nameTimer = setTimeout(() => post('name', { a: me.a, b: me.b, n: me.n }).catch(() => {}), 1200);
  }

  async function login(form) {
    const field = form.querySelector('input');
    const password = field.value;
    field.value = '';
    try {
      ({ teacher } = await post('login', { password }));
      write(TEACHER_KEY, teacher);
      ui.note = '';
      Object.keys(boards).forEach(k => delete boards[k]);
      loadBoard(ui.level, ui.mode, true);
    } catch (e) {
      ui.note = e.message === 'wrong_password' ? L('パスワードがちがいます。', 'Wrong password.')
        : e.message === 'too_many' ? L('まちがいが多いので、1時間後にためしてください。', 'Too many tries. Please wait an hour.')
        : L('ログインできませんでした。', 'Could not sign in.');
    }
    render();
  }

  async function removeRow(id) {
    if (ui.removing !== id) { ui.removing = id; render(); return; }
    ui.removing = '';
    const { level, mode } = ui;
    try { keep(level, mode, await post('remove', { level, mode, id })); } catch (_) { loadBoard(level, mode, true); }
    render();
  }

  function init(gameApi) {
    api = gameApi;
    ui.mode = api.isMobile() ? 'choice' : 'typing';
    renderEntry();
    if (wantsTeacher) setTimeout(() => $('btnChallenge').scrollIntoView({ block: 'center' }), 0);
    $('btnChallenge').addEventListener('click', open);
    const lang = $('btnLang');
    if (lang) lang.addEventListener('click', () => setTimeout(() => { renderEntry(); render(); }, 0));
    const box = $('challengeBody');
    box.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.say) { const { q } = ui.result.logs[Number(b.dataset.say)]; api.say(q); return; }
      if (b.dataset.remove) { removeRow(b.dataset.remove); return; }
      ui.removing = '';
      if (b.dataset.act === 'start') { start(); return; }
      if (b.dataset.act === 'back') { api.back(); return; }
      if (b.dataset.act === 'resend') { send(ui.result); return; }
      if (b.dataset.act === 'reload') { loadBoard(ui.level, ui.mode, true); return; }
      if (b.dataset.act === 'logout') { teacher = ''; write(TEACHER_KEY, ''); loadBoard(ui.level, ui.mode, true); }
      if (b.dataset.act === 'dice') setName({ a: pick(FIRST.length), b: pick(ANIMALS.length), n: 10 + pick(90) });
      if (!b.dataset.act && !b.dataset.level && !b.dataset.mode) return;
      if (b.dataset.level) ui.level = b.dataset.level;
      if (b.dataset.mode) ui.mode = b.dataset.mode;
      // keep keyboard focus on the button that was pressed
      if (b.dataset.level || b.dataset.mode) loadBoard(ui.level, ui.mode);
      const key = ['act', 'level', 'mode'].find(k => b.dataset[k]);
      const sel = `[data-${key}="${b.dataset[key]}"]`;
      render();
      const again = box.querySelector(sel);
      if (again) again.focus({ preventScroll: true });
    });
    box.addEventListener('submit', e => { e.preventDefault(); login(e.target); });
    box.addEventListener('change', e => {
      if (e.target.id !== 'chFirst' && e.target.id !== 'chAnimal') return;
      setName({ a: Number($('chFirst').value), b: Number($('chAnimal').value), n: me.n });
      const id = e.target.id;
      render();
      $(id).focus({ preventScroll: true });
    });
  }

  window.LegendChallenge = { init, finish, open, weeklyQuestions, weekNo, TOTAL };
})();
