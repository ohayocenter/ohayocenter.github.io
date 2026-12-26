/* ==========================================================================
   LEGEND OF N — Japanese / English UI switch
   The game is written in Japanese. In English mode this file swaps the
   interface text (menus, instructions, messages) while study content —
   the words, readings and example sentences — stays in Japanese.
   ========================================================================== */
(() => {
  'use strict';
  const KEY = 'ohayo_legend_n_lang';
  let lang = 'en';
  try { lang = localStorage.getItem(KEY) || 'en'; } catch (e) { /* storage off */ }

  /* Exact phrases (after trimming spaces). */
  const EN = {
    'OHAYO CENTER トップへ戻る': 'Back to OHAYO CENTER', 'タイトルへ戻る': 'Back to title', '🏠 タイトル': '🏠 Title',
    '一時停止': 'Pause', '⏸️ 停止': '⏸️ Pause', '▶️ 再開': '▶️ Resume', 'BGM切替': 'Music on/off', '効果音切替': 'Sound on/off',
    'レジェンド・オブ・エヌ — 日本語バトルRPG': 'A Japanese-learning battle RPG',
    '🗺️ 冒険ロードマップ': '🗺️ Adventure map', '冒険ロードマップ': 'Adventure map', 'クリア進捗ロードマップ': 'Progress map',
    'コースを選んで': 'Choose a course and defeat the enemy party by ', 'タイピング': 'typing',
    'で敵部隊を撃破せよ！': '!', 'ノーミス連続正解': 'Answer in a row without mistakes',
    'で「⚡ 必殺技」「🔥 守護獣召喚」が解放！': ' to unlock “⚡ Special” and “🔥 Guardian summon”!',
    '🌱 ひらがな': '🌱 Hiragana', '⚡ カタカナ': '⚡ Katakana', '⚔️ 動詞活用': '⚔️ Verb forms', '🈶 漢字よみ': '🈶 Kanji reading',
    '✍️ 漢字えらび': '✍️ Kanji choice', '💀 超上級': '💀 Expert', 'ひらがな': 'Hiragana', 'カタカナ': 'Katakana', '動詞活用': 'Verb forms',
    '漢字よみ': 'Kanji reading', '漢字えらび': 'Kanji choice', '超上級': 'Expert',
    '学習コース選択': 'Choose a course', 'プレイモード選択': 'Choose a play mode',
    '難易度選択': 'Choose difficulty', '🐢 ゆっくり': '🐢 Relaxed', '時間制限なし': 'No time limit', '時間制限あり': 'Timed', '強敵・報酬×2': 'Tough foes, 2x rewards',
    '魔獣王ガルボロス ＆ 混沌魔人': 'Beast King Garboros & Chaos Demon',
    '真・終焉の紅蓮竜 ＆ 堕天使セラフ': 'True Crimson Dragon & Fallen Seraph',
    '魔獣王「グオオオ……覚悟なき者は、ここで砕け散れ！」': 'Beast King: “ROAR… Those without resolve shall shatter here!”',
    '真・紅蓮竜「よくぞ修羅の道を選んだ……全力で迎え撃ってやろう！」': 'True Crimson Dragon: “So you chose the hard path… Face my full wrath!”',
    '🔥 HARD MODE START!! 強敵部隊＆報酬×2！': '🔥 HARD MODE!! Tough foes & 2x rewards!',
    'ロードマップ切替': 'Switch roadmap',
    'ひらがな強化': 'Hiragana', 'カタカナ強化': 'Katakana', '漢字強化': 'Kanji', 'タイピング強化': 'Typing',
    '基礎単語': 'Basic words', '日常単語': 'Daily words', 'フレーズ': 'Phrases', 'ひらがなHARD': 'Hiragana HARD',
    '基本外来語': 'Basic loanwords', '日常カタカナ': 'Daily katakana', '長めカタカナ': 'Long katakana', 'カタカナHARD': 'Katakana HARD',
    'て形': 'Te-form', 'ない形': 'Nai-form', 'た形・可能形': 'Ta & Can forms', '動詞総合HARD': 'All Verbs HARD',
    '基本よみ': 'Basic readings', '上級よみ': 'Higher readings', '漢字HARD': 'Kanji HARD', '漢字HARD(N3+)': 'Kanji HARD (N3+)',
    '短文スピード': 'Quick words', '日常タイピング': 'Daily typing', '超上級長文': 'Expert phrases', '超上級HARD': 'Expert HARD',
    'スピード特訓': 'Speed drill', '日常文': 'Daily phrases', '長文バトル': 'Long phrases', '修羅の道': 'Hard path',
    '基本の道': 'Basics', '実践の道': 'Practice', '応用の道': 'Applied', '決戦の道': 'Final trial',
    '⌨️ タイピング（PC向け）': '⌨️ Typing (for PC)', '👆 選択（スマホ向け）': '👆 Multiple choice (for phones)',
    '勇者パーティ編成': 'Build your party', '⚔️ パーティ編成（3人選択）': '⚔️ Your party (choose 3)', '編成スロット': 'Party slots',
    '①前衛:': '① Front:', '②中衛:': '② Middle:', '③後衛:': '③ Back:', 'ランダムに3人編成': 'Pick 3 at random', '🎲 おまかせ': '🎲 Random',
    '勇者一覧': 'Heroes',
    'ローマ字（例: tabete）でIME切替なし即入力OK ／ ひらがな・カタカナ＋Enterも対応': 'Type in romaji (e.g. tabete), no Japanese keyboard needed. Hiragana or katakana + Enter also works.',
    '🎓 先生と話してみる': '🎓 Talk with a teacher', '☕ 冒険を応援する': '☕ Support this adventure',
    'バトル画面': 'Battle', 'の': ' : ', 'を選べ！': 'Choose it!', 'を打て！': 'Type it!',
    '【ローマ字】': '[Romaji]', '【ひらがな】': '[Hiragana]', '【漢字】': '[Kanji]', '【超上級ローマ字】': '[Expert romaji]',
    '敵HPゲージ': 'Enemy HP', '制限時間ゲージ': 'Time limit', '必殺技・守護獣召喚・アイテム': 'Specials and items',
    'ノーミス2連続正解で解放！敵部隊に大ダメージ': 'Unlocks after 2 correct answers in a row. Big damage to all enemies!',
    'ノーミス3連続正解で解放！守護獣「不死鳥」召喚で敵全体9999ダメージ': 'Unlocks after 3 correct answers in a row. Summon the Firebird for 9999 damage!',
    '⚡ 必殺技': '⚡ Special', '🔥 守護獣召喚': '🔥 Summon', 
    'ヒント表示 / 誤答2つ消去': 'Show a hint / remove 2 wrong answers',
    '🔮 ヒント': '🔮 Hint', 'つぎの問題 ▶︎': 'Next question ▶︎', '結果を見る ▶︎': 'See the result ▶︎', 'この問題のタイマーを停止': 'Stop the timer for this question', '⏱️ ストップ': '⏱️ Stop',
    'タイピングと4択を切替': 'Switch typing / choices', '👆 4択へ': '👆 Choices', '👆 選択へ': '👆 Choices', '⌨️ タイピングへ': '⌨️ Typing', '✍️ 3択専用': '✍️ 3 choices only',
    '🔊 もう一度聞く': '🔊 Listen again', '🔊 発音を聞く': '🔊 Hear pronunciation', 'つぎへ ▶︎': 'Next ▶︎', '次の敵へ追撃 ▶︎': 'Next enemy ▶︎', '追撃する ▶︎': 'Attack ▶︎',
    'つぎのステージ ▶︎': 'Next stage ▶︎', 'リザルトへ ▶︎': 'Results ▶︎', '勝利リザルト ▶︎': 'Victory results ▶︎',
    '動詞活用コマンド入力': 'Answer', '⌨️ ローマ字で打て！（ひらがな・カタカナ＋EnterもOK）': '⌨️ Type in romaji! (hiragana / katakana + Enter also OK)',
    'ローマ字で入力… (例: tabete)': 'Type in romaji… (e.g. tabete)', 'パーティステータス': 'Party status', 'パーティのHP': 'Party HP',
    '⏰ 時間切れ！ Enterキー またはクリックで次へ': '⏰ TIME UP! Press Enter or click to continue',
    '💥 ミス！ Enterキー またはクリックで次へ': '💥 Miss! Press Enter or click to continue',
    'Enterキー または ここをクリックで次へ ▶︎': 'Press Enter or click here to continue ▶︎',
    '⏰ 時間切れ！ タップ または Enter で次へ ▶︎': '⏰ TIME UP! Tap here or press Enter to continue ▶︎',
    '💥 ミス！ タップ または Enter で次へ ▶︎': '💥 Miss! Tap here or press Enter to continue ▶︎',
    'SUMMON（ノーミス）': 'SUMMON (no-miss streak)', 'リザルト画面': 'Results', 'BATTLE LOG（クリックで音声再生）': 'BATTLE LOG (tap to listen)',
    'もういちど挑戦する': 'Try again', 'タイトルへ': 'Title', '未挑戦': 'Not tried', 'データ読み込みエラー': 'Could not load data',
    '🏆 ALL CLEAR! 全制覇': '🏆 ALL CLEAR!', '（⚡全体必殺技が解放！）': '(⚡ Special unlocked!)', '（🔥全体守護獣召喚が解放！）': '(🔥 Summon unlocked!)',
    '⚡ 必殺技：天穿斬り（全体攻撃）!!': '⚡ Special: Sky-Piercer Slash (all enemies)!!', '🔥 守護獣召喚：不死鳥 — 転生の炎（全体攻撃）!!': '🔥 Summon: Firebird, Flames of Rebirth (all enemies)!!',
    '⏱️ 魔法使いのストップ！ 時間の流れが止まった！': '⏱️ The mage’s Stop! Time stands still!',
    '🔮 魔法使いのヒント！ ローマ字のヒントが出現！': '🔮 Hint! Some romaji letters appear!',
    '⚠️ MID-BOSS 出現!! ♪ ボスBGM START!!': '⚠️ A MID-BOSS appears!!', '🔥 FINAL BOSS 降臨!! ♪ 決戦BGM START!!': '🔥 The FINAL BOSS descends!!',
    '♪ FINAL BOSS BGM — 最後の決戦！ 連続正解で撃破せよ！': '♪ FINAL BATTLE — answer in a row to win!', '♪ BOSS BGM START — 強敵出現！': '♪ A strong enemy appears!',
    '見習い剣士': 'Apprentice', '動詞ナイト': 'Verb Knight', '活用マスター': 'Conjugation Master', '召喚士': 'Summoner', '伝説の勇者': 'Legendary Hero',
    '冒険者': 'Adventurer', '魔法騎士': 'Spellblade', '魔法使い': 'Mage', '弓使い': 'Archer', 'モンク': 'Monk', '僧侶': 'Priest', '侍': 'Samurai',
    '忍者': 'Ninja', '吟遊詩人': 'Bard', 'パラディン': 'Paladin', '錬金術師': 'Alchemist', '竜騎士': 'Dragon Knight', 'ガンナー': 'Gunner',
    'ネクロ': 'Necromancer', 'テイマー': 'Tamer',
    'はじまりの草原': 'Meadow of Beginnings', '雷鳴の遺跡': 'Thunder Ruins', '黒鉄の帝国城': 'Iron Empire Castle', '漢字の神殿': 'Kanji Temple',
    '筆の回廊': 'Brush Corridor', '終焉の塔': 'Tower of the End',
    'スライム': 'Slime', 'ゴブリン': 'Goblin', 'スケルトン': 'Skeleton', 'オーク': 'Orc',
    'ファイアインプ': 'Fire Imp', 'ポイズンシュルーム': 'Poison Shroom', 'ハーピー': 'Harpy', 'アイスウルフ': 'Ice Wolf', 'サンドワーム': 'Sand Worm',
    '機巧蜘蛛': 'Clockwork Spider', 'グリフォン': 'Griffin', 'ミノタウロス': 'Minotaur', '海竜サーペント': 'Sea Serpent', 'キメラ': 'Chimera',
    '溶岩ゴーレム': 'Lava Golem', 'ダークエルフ': 'Dark Elf', 'ヴォイドアイ': 'Void Eye', '死霊レイス': 'Wraith', '吸血鬼卿': 'Vampire Lord',
    '暗黒騎士': 'Dark Knight', '魔獣王ガルボロス': 'Beast King Garboros', 'カオスデーモン': 'Chaos Demon', '終焉の紅蓮竜': 'Crimson Dragon of the End',
    '堕天使セラフ': 'Fallen Seraph', '合成魔獣キメラ ＆ 海竜サーペント': 'Chimera & Sea Serpent', '終焉の紅蓮竜 ＆ 堕天使セラフ': 'Crimson Dragon & Fallen Seraph',
    '・': '・',
    'この先に、強大な気配が……。': 'Something powerful waits ahead…',
    '大地が震えている……。最後の敵が、待っている。': 'The ground is shaking… The final enemy awaits.',
    'キメラ「グルル……ここから先へは、通さぬ！」': 'Chimera: “Grrr… You shall not pass!”',
    '紅蓮竜「よくぞここまで来た、小さき勇者たちよ……。だが、旅はここで終わりだ！」': 'Crimson Dragon: “So, little heroes, you made it this far… But your journey ends here!”',
    '終焉の紅蓮竜を倒した！ 世界に光がもどった。': 'The Crimson Dragon has fallen! Light returns to the world.',
    '🔇 音なしではじめる': '🔇 Start without sound', '🔊 BGMとボイスつき': '🔊 With music and voices',
    '⚡クリア': '⚡ clear', '🌱クリア': '🌱 clear', '⚔️クリア': '⚔️ clear', '💀クリア': '💀 clear'
  };
  /* Messages with variables. */
  const PAT = [
    [/^LV (\d+) (.+) ／ HIGH SCORE: (\d+)$/, (m, a, b, c) => `LV ${a} ${tr(b)} / HIGH SCORE: ${c}`],
    [/^⌨️ ローマ字 (\d+)文字で打て！（(スペース不要・)?ひらがな・カタカナ＋EnterもOK）$/, (m, n, sp) => `⌨️ Type ${n} romaji letters! (${sp ? "no spaces needed · " : ""}hiragana / katakana + Enter also OK)`],
    [/^([🎯👑💀] )?(.+)（残(\d+)体）$/u, (m, i, a, n) => `${i || ''}${tr0(a)} (${n} left)`],
    [/^💥 ミス！ (?:(.+)に)?(\d+)ダメージ！正解「(.+)」(.*)$/, (m, who, d, ans, rest) => `💥 Miss! ${who ? tr(who) + ' takes ' : ''}${d} damage! Answer: “${ans}”${trKo(rest)}`],
    [/^⏰ TIME UP! (?:(.+)に)?(\d+)ダメージ！正解「(.+)」(.*)$/, (m, who, d, ans, rest) => `⏰ TIME UP! ${who ? tr(who) + ' takes ' : ''}${d} damage! Answer: “${ans}”${trKo(rest)}`],
    [/^⚔️ (.+)に大ダメージ！「(.+)」— 残HP (\d+)！(.*)$/, (m, t, a, hp, s) => `⚔️ Big hit on ${tr0(t)}! “${a}” — HP left ${hp}! ${trS(s)}`],
    [/^⚔️ (.+)を撃破！「(.+)」— 残り(\d+)体！(.*)$/, (m, t, a, n, s) => `⚔️ ${tr0(t)} defeated! “${a}” — ${n} left! ${trS(s)}`],
    [/^⚔️ PERFECT!! 「(.+)」 敵部隊を殲滅！(.*)$/, (m, a, s) => `⚔️ PERFECT!! “${a}” The enemy party is wiped out! ${trS(s)}`],
    [/^⚔️ 撃破！ 「(.+)」（ミス (\d+)回）$/, (m, a, n) => `⚔️ Defeated! “${a}” (${n} typos)`],
    [/^⚔️ 正解！ 「(.+)」 — (CRITICAL 殲滅!|部隊撃破！)(.*)$/, (m, a, k, s) => `⚔️ Correct! “${a}” — ${k.startsWith('CRITICAL') ? 'CRITICAL wipe-out!' : 'Party defeated!'} ${trS(s)}`],
    [/^⚔️ 正解！「(.+)」— (.+)の残HP (\d+)！(.*)$/, (m, a, t, hp, s) => `⚔️ Correct! “${a}” — ${t === '敵' ? 'enemy' : tr0(t)} HP left ${hp}! ${trS(s)}`],
    [/^⚡ 天穿斬り炸裂！ 正解「(.+)」— 敵全体をまとめて一掃！$/, (m, a) => `⚡ Sky-Piercer Slash! Answer “${a}” — all enemies swept away!`],
    [/^⚡ 天穿斬り炸裂！ 正解「(.+)」— 敵全体に200ダメージ！$/, (m, a) => `⚡ Sky-Piercer Slash! Answer “${a}” — 200 damage to all enemies!`],
    [/^🔥 守護獣「不死鳥」発動！ 正解「(.+)」— 敵全体9999ダメージで殲滅！$/, (m, a) => `🔥 The Firebird rises! Answer “${a}” — 9999 damage to all enemies!`],
    [/^🔮 魔法使いのヒント！ 誤答を(\d+)つ見抜いた！$/, (m, n) => `🔮 Hint! ${n} wrong ${n === '1' ? 'answer' : 'answers'} removed!`],
    [/^⭕ 正解！「(.+)」 \+(\d+)点$/, (m, a, n) => `⭕ Correct! “${a}” +${n} points`],
    [/^(⏰ 時間切れ！|❌ ざんねん！) 正解「(.+)」$/, (m, k, a) => `${k[0] === '⏰' ? '⏰ Time’s up!' : '❌ Not quite!'} Answer: “${a}”`],
    [/^💚 3問連続正解！ HP (\d+) 回復！$/, (m, n) => `💚 3 in a row! The party recovers ${n} HP!`],
    [/^あと(\d)問$/, (m, n) => `${n} more`],
    [/^💚 あと(\d)問連続で回復$/, (m, n) => `💚 ${n} more in a row to heal`],
    [/^⭐ LEVEL UP!! LV (\d+)「(.+)」（HP上昇＆全回復！）$/, (m, n, j) => `⭐ LEVEL UP!! LV ${n} “${tr(j)}” (HP up and fully healed!)`],
    [/^🎉 NEW HERO UNLOCKED!!「(.+)」がパーティ編成で選べるようになった！$/, (m, n) => `🎉 NEW HERO UNLOCKED!! “${n.split('・').map(tr).join(' / ')}” can now join your party!`],
    [/^💀 (.+) (?:が倒れた|は力尽きた)！$/, (m, a) => `💀 ${tr(a)} is down!`],
    [/^未解放：(.+)で仲間に！$/, (m, a) => `Locked: ${tr(a)} to unlock!`],
    [/^(.+)（HP (\d+) \/ ATK (\d+)）をパーティに編成$/, (m, a, h, k) => `Add ${tr(a)} (HP ${h} / ATK ${k}) to your party`],
    [/^(.+)（(.+)）を選択$/, (m, a, b) => `Choose ${tr(a)} (${tr(b)})`],
    [/^(\d+)\/(\d+)戦$/, (m, a, b) => `${a}/${b} battles`],
    [/^攻(\d+)$/, (m, a) => `ATK ${a}`],
    [/^HP(\d+) 攻(\d+)$/, (m, a, b) => `HP${a} ATK${b}`],
    [/^🔒(.+)クリア$/, (m, a) => `🔒 ${a} clear`],
    [/^([A-Z][A-Z :&-]+[A-Z!])（.+）$/, (m, a) => a],
    [/^(\S+) (ひらがな|カタカナ|動詞活用|漢字よみ|漢字えらび|超上級|漢字) \(Lv\.(\d+)\)$/, (m, i, c, n) => `${i} ${EN[c] || c} (Lv.${n})`],
    [/^(🎯 )?(.+) \((\d+) left\)$/, (m, i, a, n) => `${i || ''}${tr0(a)} (${n} left)`],
    [/^(.+) -(\d+)$/, (m, a, n) => EN[a] ? `${EN[a]} -${n}` : m],
    [/^(.+)：(\d+)$/, (m, a, n) => EN[a] ? `${EN[a]}: ${n}` : m]
  ];
  function trS(s) { return s ? s.replace(/(\d+)連続ノーミス/g, '$1 in a row').replace(/[（(]⚡全体必殺技が解放！[）)]/g, '(⚡ Special unlocked!)').replace(/[（(]🔥全体守護獣召喚が解放！[）)]/g, '(🔥 Summon unlocked!)') : ''; }
  function trKo(s) { return s ? ' ' + s.replace(/💀 (.+?) (?:が倒れた|は力尽きた)！/g, (m, a) => `💀 ${tr(a)} is down!`) : ''; }
  function tr(t) {
    if (EN[t] !== undefined) return EN[t];
    for (const [re, fn] of PAT) { const m = t.match(re); if (m) return fn(...m); }
    return null;
  }
  function tr0(t) { const r = tr(t); return r == null ? t : r; }

  /* Study content keeps its Japanese. */
  const KEEP = '#qVerb, #qReading, .fb-example, .fb-tip, #cmdGrid, #typingSlots, .res-item-main, .title-logo, .hud-title, .title-credit, ruby, [data-noi18n]';
  const orig = new WeakMap();
  const wrote = new WeakMap(); // text we wrote ourselves (observer runs later, so a flag is not enough)
  const ATTRS = ['title', 'placeholder', 'aria-label'];
  function doNode(n) {
    if (n.nodeType === 3) {
      const p = n.parentElement;
      if (!p || p.closest(KEEP) || p.closest('script,style') || p.closest('[data-en]')) return;
      const raw = orig.has(n) ? orig.get(n) : n.nodeValue;
      if (!/[぀-ヿ一-鿿]/.test(raw)) return;
      if (!orig.has(n)) orig.set(n, raw);
      const lead = raw.match(/^\s*/)[0], tail = raw.match(/\s*$/)[0], core = raw.trim();
      const want = lang === 'en' ? lead + tr0(core) + tail : raw;
      if (n.nodeValue !== want) { wrote.set(n, want); n.nodeValue = want; }
    } else if (n.nodeType === 1) {
      if (n.matches && n.matches('script,style')) return;
      if (n.hasAttribute && n.hasAttribute('data-en')) {
        if (!n.hasAttribute('data-ja-html')) n.setAttribute('data-ja-html', n.innerHTML);
        const want = lang === 'en' ? n.getAttribute('data-en') : n.getAttribute('data-ja-html');
        if (n.innerHTML !== want) { busy = true; n.innerHTML = want; busy = false; }
        return;
      }
      ATTRS.forEach(a => {
        if (!n.hasAttribute(a)) return;
        const key = 'data-ja-' + a;
        if (!n.hasAttribute(key)) { const v = n.getAttribute(a); if (!/[぀-ヿ一-鿿]/.test(v)) return; n.setAttribute(key, v); }
        const ja = n.getAttribute(key), want = lang === 'en' ? tr0(ja) : ja;
        if (n.getAttribute(a) !== want) n.setAttribute(a, want);
      });
      n.childNodes.forEach(doNode);
    }
  }
  let busy = false;
  const mo = new MutationObserver(list => {
    if (busy) return;
    list.forEach(r => {
      if (r.type === 'characterData') {
        if (wrote.get(r.target) === r.target.nodeValue) return; // our own translation, keep the original Japanese
        orig.delete(r.target); doNode(r.target);
      }
      else r.addedNodes.forEach(n => { if (n.nodeType === 3) orig.delete(n); doNode(n); });
    });
  });
  function apply() {
    document.documentElement.lang = lang;
    document.body.classList.toggle('lang-en', lang === 'en');
    doNode(document.body);
    const b = document.getElementById('btnLang');
    if (b) { b.textContent = lang === 'en' ? '🌐 EN' : '🌐 日本語'; b.setAttribute('aria-label', lang === 'en' ? 'Language: English' : '言語：日本語'); }
  }
  function setLang(l) { lang = l; try { localStorage.setItem(KEY, l); } catch (e) { /* ignore */ } apply(); }
  window.LegendLang = { get: () => lang, set: setLang, toggle: () => setLang(lang === 'en' ? 'ja' : 'en') };
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('btnLang');
    if (b) b.addEventListener('click', () => window.LegendLang.toggle());
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    apply();
  });
})();
