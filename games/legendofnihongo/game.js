/* ==========================================================================
   LEGEND OF N — 16-Bit SNES Side-View Command Battle Engine
   Multi-Enemy Formations + No-Miss Summon Summon & Limit Break + Items + 16-bit BGM
   ========================================================================== */

(() => {
  'use strict';

  const TOTAL_BATTLES = 5;
  const MAX_HP = 100;
  const DAMAGE_PER_MISS = 32;
  // one HP bar for the whole party: about 9 misses on normal, 5 on HARD (3 correct in a row heals)
  const missDamageFor = form => {
    const isHard = state.difficulty === 'hard';
    if (form && form.isBoss) return isHard ? 90 : 58;
    if (form && form.isMidBoss) return isHard ? 72 : 45;
    return isHard ? 52 : DAMAGE_PER_MISS;
  };
  const TIME_LIMIT_CHOICE = 12.0;
  const TIME_LIMIT_TYPING = 16.0;

  // 5-Stage Fast-Paced retro RPGCampaign (Normal x3 [1-shot] + Mid-Boss [2 hits] + Final Boss [3 hits] = ~8 Qs / 1.5-2 min!)
  // Stages 1-3 each have 2 encounter patterns so classic monsters (Slime, Goblin, Skeleton, Orc, Sand Worm) also appear!
  const STAGE_VARIANTS = [
    [
      {
        label: 'SLIME & GOBLIN（スライムとゴブリン）',
        bg: 'bgPlains', tint: 'rgba(14, 165, 233, 0.06)', isBoss: false, oneShot: true,
        enemies: [
          { id: 'slime',  name: 'スライム', hp: 50, cx: 145, gy: 318, h: 138, yOff: 6 },
          { id: 'goblin', name: 'ゴブリン', hp: 50, cx: 342, gy: 326, h: 162, yOff: 4 }
        ]
      },
      {
        label: 'FIRE IMP & POISON SHROOM（炎の小悪魔と毒キノコ）',
        bg: 'bgPlains', tint: 'rgba(14, 165, 233, 0.06)', isBoss: false, oneShot: true,
        enemies: [
          { id: 'monFireImp',      name: 'ファイアインプ',     hp: 50, cx: 152, gy: 292, h: 142, yOff: 4 },
          { id: 'monPoisonShroom', name: 'ポイズンシュルーム', hp: 50, cx: 340, gy: 324, h: 132, yOff: 6 }
        ]
      }
    ],
    [
      {
        label: 'SKELETON & ORC（スケルトンとオーク）',
        bg: 'bgPlains', tint: 'rgba(15, 23, 42, 0.20)', isBoss: false, oneShot: true,
        enemies: [
          { id: 'skeleton', name: 'スケルトン', hp: 50, cx: 152, gy: 316, h: 166, yOff: 2 },
          { id: 'orc',      name: 'オーク',     hp: 50, cx: 344, gy: 328, h: 184, yOff: 4 }
        ]
      },
      {
        label: 'ICE WOLF & HARPY（氷狼と蒼翼のハーピー）',
        bg: 'bgPlains', tint: 'rgba(15, 23, 42, 0.20)', isBoss: false, oneShot: true,
        enemies: [
          { id: 'monHarpy',   name: 'ハーピー',     hp: 50, cx: 152, gy: 278, h: 150, yOff: -8 },
          { id: 'monIceWolf', name: 'アイスウルフ', hp: 50, cx: 342, gy: 324, h: 160, yOff: 4 }
        ]
      }
    ],
    [
      {
        label: 'SAND WORM & MINOTAUR（サンドワームと牛頭鬼）',
        bg: 'bgPlains', tint: 'rgba(49, 46, 129, 0.28)', isBoss: false, oneShot: true,
        enemies: [
          { id: 'monSandWorm', name: 'サンドワーム', hp: 50, cx: 150, gy: 316, h: 178, yOff: 0 },
          { id: 'monMinotaur', name: 'ミノタウロス', hp: 50, cx: 356, gy: 328, h: 182, yOff: 2 }
        ]
      },
      {
        label: 'MINOTAUR & GRIFFIN（牛頭鬼と聖獣グリフォン）',
        bg: 'bgPlains', tint: 'rgba(49, 46, 129, 0.28)', isBoss: false, oneShot: true,
        enemies: [
          { id: 'monGriffin',  name: 'グリフォン',   hp: 50, cx: 152, gy: 284, h: 158, yOff: -4 },
          { id: 'monMinotaur', name: 'ミノタウロス', hp: 50, cx: 352, gy: 326, h: 180, yOff: 2 }
        ]
      }
    ]
  ];

  const FORMATIONS = [
    STAGE_VARIANTS[0][0],
    STAGE_VARIANTS[1][0],
    STAGE_VARIANTS[2][0],
    {
      label: 'MID-BOSS: CHIMERA & SEA SERPENT（合成魔獣キメラ＆海竜）',
      bossTitle: '合成魔獣キメラ ＆ 海竜サーペント',
      omen: 'この先に、強大な気配が……。',
      bossLine: 'キメラ「グルル……ここから先へは、通さぬ！」',
      bg: 'bgBoss', tint: 'rgba(88, 28, 135, 0.24)', isMidBoss: true, isBoss: false, oneShot: false, maxHp: 300,
      enemies: [
        { id: 'monSeaSerpent', name: '海竜サーペント', hp: 150, cx: 120, gy: 314, h: 236, yOff: -4 },
        { id: 'monChimera',    name: 'キメラ',         hp: 150, cx: 365, gy: 332, h: 190, yOff: 0 }
      ]
    },
    {
      label: 'FINAL BOSS: FALLEN SERAPH & RED DRAGON（堕天使セラフ＆紅蓮竜）',
      bossTitle: '終焉の紅蓮竜 ＆ 堕天使セラフ',
      omen: '大地が震えている……。最後の敵が、待っている。',
      bossLine: '紅蓮竜「よくぞここまで来た、小さき勇者たちよ……。だが、旅はここで終わりだ！」',
      bg: 'bgBoss', tint: 'rgba(127, 29, 29, 0.24)', isMidBoss: false, isBoss: true, oneShot: false, maxHp: 450,
      enemies: [
        { id: 'dragon',          name: '終焉の紅蓮竜', hp: 300, cx: 142, gy: 326, h: 258, yOff: -10 },
        { id: 'monFallenSeraph', name: '堕天使セラフ', hp: 150, cx: 392, gy: 316, h: 196, yOff: -8 }
      ]
    }
  ];

  // HARD Mode: High-Level 5-Stage Gauntlet (No 1-shot sweeps, elite monsters, faster ATB, 2x rewards!)
  const HARD_FORMATIONS = [
    {
      label: 'HARD 1: LAVA GOLEM & DARK ELF（溶岩巨人＆闇エルフ）',
      bg: 'bgBoss', tint: 'rgba(127, 29, 29, 0.16)', isBoss: false, oneShot: false,
      enemies: [
        { id: 'monLavaGolem', name: '溶岩ゴーレム', hp: 100, cx: 168, gy: 306, h: 184, yOff: 2 },
        { id: 'monDarkElf',   name: 'ダークエルフ', hp: 100, cx: 314, gy: 322, h: 138, yOff: 4 }
      ]
    },
    {
      label: 'HARD 2: WRAITH & VOID EYE（死霊レイス＆虚無の魔眼）',
      bg: 'bgBoss', tint: 'rgba(49, 46, 129, 0.28)', isBoss: false, oneShot: false,
      enemies: [
        { id: 'monVoidEye', name: 'ヴォイドアイ', hp: 100, cx: 162, gy: 278, h: 142, yOff: -10 },
        { id: 'monWraith',  name: '死霊レイス',   hp: 100, cx: 302, gy: 312, h: 152, yOff: -4 }
      ]
    },
    {
      label: 'HARD 3: VAMPIRE LORD & CLOCKWORK SPIDER（吸血鬼卿＆機巧蜘蛛）',
      bg: 'bgBoss', tint: 'rgba(88, 28, 135, 0.28)', isBoss: false, oneShot: false,
      enemies: [
        { id: 'monVampireLord',     name: '吸血鬼卿', hp: 120, cx: 168, gy: 304, h: 164, yOff: 0 },
        { id: 'monClockworkSpider', name: '機巧蜘蛛', hp: 100, cx: 314, gy: 322, h: 138, yOff: 6 }
      ]
    },
    {
      label: 'HARD MID-BOSS: BEAST KING & CHAOS DEMON（魔獣王＆混沌魔人）',
      bossTitle: '魔獣王ガルボロス ＆ 混沌魔人',
      omen: 'この先に、強大な気配が……。',
      bossLine: '魔獣王「グオオオ……覚悟なき者は、ここで砕け散れ！」',
      bg: 'bgBoss', tint: 'rgba(127, 29, 29, 0.22)', isMidBoss: true, isBoss: false, oneShot: false, maxHp: 440,
      enemies: [
        { id: 'monBeastKing',  name: '魔獣王ガルボロス', hp: 220, cx: 146, gy: 316, h: 204, yOff: 0 },
        { id: 'monChaosDemon', name: 'カオスデーモン',   hp: 220, cx: 394, gy: 330, h: 196, yOff: -2 }
      ]
    },
    {
      label: 'HARD FINAL: TRUE RED DRAGON & FALLEN SERAPH（真・紅蓮竜＆堕天使）',
      bossTitle: '真・終焉の紅蓮竜 ＆ 堕天使セラフ',
      omen: '大地が震えている……。最後の敵が、待っている。',
      bossLine: '真・紅蓮竜「よくぞ修羅の道を選んだ……全力で迎え撃ってやろう！」',
      bg: 'bgBoss', tint: 'rgba(153, 27, 27, 0.30)', isMidBoss: false, isBoss: true, oneShot: false, maxHp: 640,
      enemies: [
        { id: 'dragon',          name: '終焉の紅蓮竜', hp: 420, cx: 142, gy: 326, h: 262, yOff: -10 },
        { id: 'monFallenSeraph', name: '堕天使セラフ', hp: 220, cx: 394, gy: 316, h: 198, yOff: -8 }
      ]
    }
  ];

  function buildRunFormations() {
    if (state.difficulty === 'hard') return HARD_FORMATIONS.slice();
    return [
      STAGE_VARIANTS[0][Math.floor(Math.random() * STAGE_VARIANTS[0].length)],
      STAGE_VARIANTS[1][Math.floor(Math.random() * STAGE_VARIANTS[1].length)],
      STAGE_VARIANTS[2][Math.floor(Math.random() * STAGE_VARIANTS[2].length)],
      FORMATIONS[3],
      FORMATIONS[4]
    ];
  }

  function getActiveFormation(idx) {
    const list = (state.runFormations && state.runFormations.length)
      ? state.runFormations
      : (state.difficulty === 'hard' ? HARD_FORMATIONS : FORMATIONS);
    return list[idx % list.length];
  }

  // 15 Playable Heroes (Unique base HP / ATK stats + Course-Clear Unlocks!)
  const UNLOCK_LABELS = {
    hiragana: '🌱クリア',
    katakana: '⚡クリア',
    verb:     '⚔️クリア',
    ultra:    '💀クリア'
  };
  const HERO_ROSTER = [
    { id: 'heroSword',       atkId: 'heroSwordAtk', name: '冒険者',       gender: 'm', src: 'assets/hero-sword.webp',         scale: 1.0,  baseHp: 100, baseAtk: 100, unlock: null },
    { id: 'hero',            atkId: 'heroAtk',      name: '魔法騎士',     gender: 'f', src: 'assets/hero.webp',               scale: 1.0,  baseHp: 110, baseAtk: 105, unlock: null },
    { id: 'heroMage',        atkId: 'heroMageAtk',  name: '魔法使い',       gender: 'f', src: 'assets/hero-mage.webp',          scale: 0.96, baseHp: 85,  baseAtk: 120, unlock: null },
    { id: 'heroArcher',      atkId: null,           name: '弓使い',       gender: 'm', src: 'assets/hero-archer.webp',        scale: 1.04, baseHp: 90,  baseAtk: 115, unlock: null },
    { id: 'heroMonk',        atkId: null,           name: 'モンク',       gender: 'm', src: 'assets/hero-monk.webp',          scale: 0.98, baseHp: 125, baseAtk: 105, unlock: null },
    { id: 'heroPriest',      atkId: null,           name: '僧侶',     gender: 'm', src: 'assets/hero-priest.webp',        scale: 0.94, baseHp: 95,  baseAtk: 90,  unlock: null },
    { id: 'heroSamurai',     atkId: null,           name: '侍',           gender: 'f', src: 'assets/hero-samurai.webp?v=2',   scale: 0.95, baseHp: 90,  baseAtk: 135, unlock: 'hiragana' },
    { id: 'heroNinja',       atkId: null,           name: '忍者',         gender: 'm', src: 'assets/hero-ninja.webp',         scale: 0.92, baseHp: 85,  baseAtk: 130, unlock: 'hiragana' },
    { id: 'heroBard',        atkId: null,           name: '吟遊詩人',     gender: 'm', src: 'assets/hero-bard.webp',          scale: 1.0,  baseHp: 100, baseAtk: 105, unlock: 'hiragana' },
    { id: 'heroPaladin',     atkId: null,           name: 'パラディン',   gender: 'm', src: 'assets/hero-paladin.webp',       scale: 1.06, baseHp: 145, baseAtk: 90,  unlock: 'katakana' },
    { id: 'heroAlchemist',   atkId: null,           name: '錬金術師',     gender: 'm', src: 'assets/hero-alchemist.webp',     scale: 0.9,  baseHp: 105, baseAtk: 115, unlock: 'katakana' },
    { id: 'heroDragoon',     atkId: null,           name: '竜騎士',       gender: 'f', src: 'assets/hero-dragoon.webp',       scale: 0.94, baseHp: 115, baseAtk: 135, unlock: 'verb' },
    { id: 'heroGunner',      atkId: null,           name: 'ガンナー',     gender: 'm', src: 'assets/hero-gunner.webp',        scale: 0.96, baseHp: 95,  baseAtk: 130, unlock: 'verb' },
    { id: 'heroNecromancer', atkId: null,           name: 'ネクロ',       gender: 'f', src: 'assets/hero-necromancer.webp',   scale: 0.96, baseHp: 95,  baseAtk: 150, unlock: 'ultra' },
    { id: 'heroTamer',       atkId: null,           name: 'テイマー',     gender: 'm', src: 'assets/hero-tamer.webp',         scale: 1.0,  baseHp: 135, baseAtk: 125, unlock: 'ultra' }
  ];
  const HERO_BY_ID = Object.fromEntries(HERO_ROSTER.map(h => [h.id, h]));
  const DEFAULT_PARTY = ['heroSword', 'hero', 'heroMage'];

  // =========================================================================
  // 1. ASSET LOADER (16-bit WebP Backgrounds, Monsters, Heroes & Firebird Summon)
  // =========================================================================
  const ASSETS = {};
  const ASSET_MANIFEST = {
    bgPlains:           'assets/bg-plains.webp',
    bgBoss:             'assets/bg-boss.webp',
    heroSword:          'assets/hero-sword.webp',
    heroSwordAtk:       'assets/hero-sword-atk.webp',
    hero:               'assets/hero.webp',
    heroAtk:            'assets/hero-atk.webp',
    heroMage:           'assets/hero-mage.webp',
    heroMageAtk:        'assets/hero-mage-atk.webp',
    heroAlchemist:      'assets/hero-alchemist.webp',
    heroArcher:         'assets/hero-archer.webp',
    heroBard:           'assets/hero-bard.webp',
    heroDragoon:        'assets/hero-dragoon.webp',
    heroGunner:         'assets/hero-gunner.webp',
    heroMonk:           'assets/hero-monk.webp',
    heroNecromancer:    'assets/hero-necromancer.webp',
    heroNinja:          'assets/hero-ninja.webp',
    heroPaladin:        'assets/hero-paladin.webp',
    heroPriest:         'assets/hero-priest.webp',
    heroSamurai:        'assets/hero-samurai.webp?v=2',
    heroTamer:          'assets/hero-tamer.webp',
    slime:              'assets/slime.webp',
    goblin:             'assets/goblin.webp',
    skeleton:           'assets/skeleton.webp',
    orc:                'assets/orc.webp',
    dragon:             'assets/dragon.webp',
    monBeastKing:        'assets/mon-beast-king.webp',
    monChaosDemon:      'assets/mon-chaos-demon.webp',
    monChimera:         'assets/mon-chimera.webp',
    monClockworkSpider: 'assets/mon-clockwork-spider.webp',
    monDarkElf:         'assets/mon-dark-elf.webp',
    monFallenSeraph:    'assets/mon-fallen-seraph.webp',
    monFireImp:         'assets/mon-fire-imp.webp',
    monGriffin:         'assets/mon-griffin.webp',
    monHarpy:           'assets/mon-harpy.webp',
    monIceWolf:         'assets/mon-ice-wolf.webp',
    monLavaGolem:       'assets/mon-lava-golem.webp',
    monMinotaur:        'assets/mon-minotaur.webp',
    monPoisonShroom:    'assets/mon-poison-shroom.webp',
    monSandWorm:        'assets/mon-sand-worm.webp',
    monSeaSerpent:      'assets/mon-sea-serpent.webp',
    monVampireLord:     'assets/mon-vampire-lord.webp',
    monVoidEye:         'assets/mon-void-eye.webp',
    monWraith:          'assets/mon-wraith.webp',
    summon:              'assets/summon.webp'
  };

  function preloadAssets() {
    Object.entries(ASSET_MANIFEST).forEach(([key, src]) => {
      const img = new Image();
      img.onload = () => { ASSETS[key] = img; };
      img.src = src;
    });
  }

  // =========================================================================
  // 2. RETRO 16-BIT AUDIO ENGINE (SFX + retro RPG Driving Battle BGM Sequencer)
  // =========================================================================
  const RetroAudio = (() => {
    let ctx = null;
    let sfxMuted = false;
    let bgmMuted = false;
    let bgmTimer = null;
    let bgmStep = 0;
    let currentBgmMode = null; // 'normal' | 'boss' | null
    let bgmAudioEl = null;     // External Lyria MP3 if present in audio/

    function ensureCtx() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }

    function playTone(freq, dur, type = 'square', gainVal = 0.10, delay = 0, slideTo = null, isBgm = false) {
      if (isBgm && bgmMuted) return;
      if (!isBgm && sfxMuted) return;
      const ac = ensureCtx();
      if (!ac) return;
      const t0 = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(gainVal, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }

    function playNoise(dur = 0.12, gainVal = 0.15, delay = 0, isBgm = false) {
      if (isBgm && bgmMuted) return;
      if (!isBgm && sfxMuted) return;
      const ac = ensureCtx();
      if (!ac) return;
      const t0 = ac.currentTime + delay;
      const bufSize = Math.floor(ac.sampleRate * dur);
      const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      const g = ac.createGain();
      g.gain.setValueAtTime(gainVal, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(g);
      g.connect(ac.destination);
      src.start(t0);
    }

    // --- Original 16-bit SNES JRPG Battle BGM (D-minor driving 152 BPM) ---
    function startBgm(mode = 'normal') {
      if (currentBgmMode === mode && (bgmTimer || bgmAudioEl)) return;
      stopBgm();
      currentBgmMode = mode;

      const isBossLike = mode === 'boss' || mode === 'midboss';

      const mp3Path = isBossLike
        ? 'audio/battle-boss.mp3'
        : (mode === 'title'
          ? 'audio/title-theme.mp3'
          : (mode === 'hard' ? 'audio/battle-hard.mp3' : 'audio/battle-normal.mp3'));
      const el = new Audio(mp3Path);
      el.loop = true;
      el.volume = mode === 'boss' ? 0.56 : (mode === 'midboss' ? 0.48 : (mode === 'title' ? 0.42 : 0.44));
      if (mode === 'boss') {
        try { el.playbackRate = 1.07; } catch (e) {}
      }
      bgmAudioEl = el;

      // If the browser blocks autoplay, wait for the first tap/key and try the same MP3 again.
      const retryOnGesture = () => {
        const go = () => {
          document.removeEventListener('pointerdown', go); document.removeEventListener('keydown', go);
          if (bgmAudioEl === el && !bgmMuted) el.play().catch(() => {});
        };
        document.addEventListener('pointerdown', go); document.addEventListener('keydown', go);
      };
      el.onerror = () => {
        if (bgmAudioEl === el) {
          bgmAudioEl = null;
          if (mode === 'hard') startBgm('normal');
        }
      };
      if (!bgmMuted) {
        const p = el.play();
        if (p && typeof p.catch === 'function') p.catch(retryOnGesture);
      }
    }

    function stopBgm() {
      if (bgmAudioEl) {
        bgmAudioEl.pause();
        bgmAudioEl.currentTime = 0;
        bgmAudioEl = null;
      }
      if (bgmTimer) {
        clearInterval(bgmTimer);
        bgmTimer = null;
      }
      currentBgmMode = null;
    }

    return {
      isSfxMuted: () => sfxMuted,
      isBgmMuted: () => bgmMuted,
      setSfxMuted(v) { sfxMuted = !!v; },
      setBgmMuted(v) {
        bgmMuted = !!v;
        if (bgmAudioEl) {
          if (bgmMuted) bgmAudioEl.pause();
          else bgmAudioEl.play().catch(() => {});
        }
      },
      duck(ms) {
        const el = bgmAudioEl;
        if (!el || bgmMuted) return;
        if (el.baseVol === undefined) el.baseVol = el.volume;
        el.volume = el.baseVol * 0.3;
        clearTimeout(el.duckTimer);
        el.duckTimer = setTimeout(() => { el.volume = el.baseVol; }, ms);
      },
      startBgm,
      stopBgm,
      cursor() {
        playTone(987.77, 0.045, 'square', 0.08, 0);
        playTone(1318.5, 0.04, 'square', 0.06, 0.02);
      },
      keyHit(combo = 1) {
        const pitch = Math.min(1480, 620 + combo * 48);
        playTone(pitch, 0.05, 'square', 0.08, 0);
        playTone(pitch * 1.25, 0.04, 'triangle', 0.06, 0.015);
      },
      typo() {
        playTone(170, 0.08, 'sawtooth', 0.11, 0, 110);
      },
      confirm() {
        playTone(880, 0.055, 'square', 0.10, 0);
        playTone(1318.5, 0.09, 'square', 0.11, 0.05);
      },
      attackHit() {
        playNoise(0.12, 0.20, 0);
        playTone(560, 0.12, 'sawtooth', 0.13, 0.02, 130);
        playTone(784, 0.07, 'square', 0.10, 0.11);
        playTone(1046.5, 0.13, 'square', 0.11, 0.17);
      },
      limitSlash() {
        playNoise(0.16, 0.22, 0);
        playTone(660, 0.12, 'sawtooth', 0.14, 0.0, 220);
        playNoise(0.16, 0.22, 0.14);
        playTone(880, 0.14, 'sawtooth', 0.15, 0.14, 180);
        playTone(1318.5, 0.22, 'square', 0.13, 0.28);
      },
      summonGuardian() {
        // Shimmering cosmic summon chord + fiery blast
        const arps = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
        arps.forEach((f, idx) => playTone(f, 0.22, 'triangle', 0.12, idx * 0.07));
        playNoise(0.45, 0.24, 0.48);
        playTone(320, 0.45, 'sawtooth', 0.15, 0.48, 70);
        playTone(1046.5, 0.35, 'square', 0.12, 0.62);
      },
      heal() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          playTone(f, 0.14, 'triangle', 0.12, idx * 0.06);
        });
      },
      levelUp() {
        const seq = [
          [523.25, 0.09, 0.00], [659.25, 0.09, 0.08], [783.99, 0.09, 0.16],
          [1046.5, 0.12, 0.24], [880.00, 0.10, 0.36], [1046.5, 0.42, 0.46]
        ];
        seq.forEach(([f, d, t]) => {
          playTone(f, d, 'square', 0.12, t);
          playTone(f * 0.5, d, 'triangle', 0.10, t);
        });
      },
      itemUse() {
        playTone(698.46, 0.08, 'square', 0.09, 0);
        playTone(1046.5, 0.14, 'square', 0.10, 0.07);
      },
      heroHurt() {
        playNoise(0.18, 0.17, 0);
        playTone(210, 0.16, 'sawtooth', 0.14, 0, 82);
        playTone(155, 0.22, 'square', 0.12, 0.12, 68);
      },
      bossWarning(isFinal = false) {
        // Dramatic JRPG boss alarm siren + thunder rumble!
        const pulses = isFinal ? [0, 0.28, 0.56] : [0, 0.30];
        pulses.forEach(d => {
          playTone(isFinal ? 622.25 : 523.25, 0.20, 'sawtooth', 0.13, d, isFinal ? 311.13 : 349.23);
          playTone(isFinal ? 155.56 : 130.81, 0.22, 'square', 0.10, d);
        });
        const boomAt = isFinal ? 0.84 : 0.60;
        playNoise(isFinal ? 0.48 : 0.32, isFinal ? 0.24 : 0.18, boomAt);
        playTone(isFinal ? 110 : 130.81, isFinal ? 0.52 : 0.36, 'sawtooth', 0.16, boomAt, 55);
      },
      victoryFanfare() {
        stopBgm();
        const el = new Audio('audio/victory.mp3');
        el.loop = true;
        el.volume = 0.5;
        bgmAudioEl = el;
        let fellBack = false;
        const fallbackSynth = () => {
          if (fellBack) return;
          fellBack = true;
          if (bgmAudioEl === el) bgmAudioEl = null;
          const notes = [
            [523.25, 0.11, 0.00], [523.25, 0.11, 0.13], [523.25, 0.11, 0.26],
            [523.25, 0.30, 0.39], [415.30, 0.30, 0.72], [466.16, 0.30, 1.05],
            [523.25, 0.18, 1.38], [466.16, 0.12, 1.58], [523.25, 0.58, 1.72]
          ];
          notes.forEach(([f, d, t]) => {
            playTone(f, d, 'square', 0.11, t);
            playTone(f * 0.5, d, 'triangle', 0.10, t);
          });
        };
        el.onerror = fallbackSynth;
        if (!bgmMuted) {
          const p = el.play();
          if (p && typeof p.catch === 'function') p.catch(fallbackSynth);
        }
      },
      gameOver() {
        stopBgm();
        const notes = [
          [392.00, 0.26, 0.00], [349.23, 0.26, 0.28],
          [311.13, 0.26, 0.56], [261.63, 0.65, 0.84]
        ];
        notes.forEach(([f, d, t]) => playTone(f, d, 'triangle', 0.13, t));
      }
    };
  })();

  // =========================================================================
  // 3. PHRASE AUDIO & MALE RPG HERO BATTLE VOICES (VOICEVOX: 青山龍星)
  // =========================================================================
  let currentVoiceAudio = null;
  let lastHeroVoiceTime = 0;

  const HERO_VOICE_FILES = {
    hit1:      'audio/voice-hit1.mp3?v=5',
    hit2:      'audio/voice-hit2.mp3?v=5',
    hit3:      'audio/voice-hit3.mp3?v=5',
    fhit1:     'audio/voice-f-hit1.mp3?v=5',
    fhit2:     'audio/voice-f-hit2.mp3?v=5',
    fhit3:     'audio/voice-f-hit3.mp3?v=5',
    fheal:     'audio/voice-f-heal.mp3?v=5',
    finsight:    'audio/voice-f-insight.mp3',
    fstop:     'audio/voice-f-stop.mp3',
    fperfect:  'audio/voice-f-perfect.mp3?v=5',
    start:     'audio/voice-start.mp3',
    perfect:   'audio/voice-perfect.mp3',
    limit:     'audio/voice-limit.mp3',
    summon:    'audio/voice-summon.mp3',
    hurt:      'audio/voice-hurt.mp3?v=5',
    fhurt:     'audio/voice-f-hurt.mp3?v=5',
    levelup:   'audio/voice-levelup.mp3'
  };

  function playHeroVoice(key, minGapMs = 160) {
    if (RetroAudio.isSfxMuted()) return;
    const now = performance.now();
    if (now - lastHeroVoiceTime < minGapMs) return;
    const src = HERO_VOICE_FILES[key];
    if (!src) return;
    lastHeroVoiceTime = now;
    const a = new Audio(src);
    a.volume = (key === 'hurt' || key === 'fhurt') ? 1.0 : 0.92;
    a.play().catch(() => {});
  }

  function stopPhraseAudio() {
    if (currentVoiceAudio) { currentVoiceAudio.pause(); currentVoiceAudio = null; }
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (_) {} }
  }

  function playPhraseAudio(audioPath, fallbackText) {
    if (RetroAudio.isSfxMuted()) return;
    RetroAudio.duck(1500 + String(fallbackText || '').length * 130);
    if (currentVoiceAudio) {
      currentVoiceAudio.pause();
      currentVoiceAudio = null;
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }

    const speakFallback = () => {
      if (!('speechSynthesis' in window) || !fallbackText) return;
      try {
        const u = new SpeechSynthesisUtterance(fallbackText);
        u.lang = 'ja-JP';
        u.rate = 0.95;
        const voices = window.speechSynthesis.getVoices();
        const jpVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('ja'));
        if (jpVoice) u.voice = jpVoice;
        window.speechSynthesis.speak(u);
      } catch (_) {}
    };

    if (!audioPath) {
      speakFallback();
      return;
    }
    const audio = new Audio(audioPath);
    currentVoiceAudio = audio;
    let fellBack = false;
    const triggerFallback = () => {
      if (fellBack) return;
      fellBack = true;
      if (currentVoiceAudio === audio) currentVoiceAudio = null;
      speakFallback();
    };
    audio.onerror = triggerFallback;
    const p = audio.play();
    if (p && typeof p.catch === 'function') p.catch(triggerFallback);
  }

  // =========================================================================
  // 4. PARTICLE, RAPID SLASH COMBO (rapid combo), MINI DAMAGE & SUMMON FX
  // =========================================================================
  const particles = [];
  const quickSlashes = [];
  const floatingNums = [];

  function spawnQuickSlash(toX, toY, isFever, hitDmg, angleSeed) {
    const angles = [-0.75, 0.75, -0.35, 0.35, -1.15];
    quickSlashes.push({
      x: toX + (Math.random() - 0.5) * 34,
      y: toY + (Math.random() - 0.5) * 24,
      angle: angles[angleSeed % angles.length],
      prog: 0,
      isFever,
      color: isFever ? '#fde047' : (angleSeed % 2 === 0 ? '#7dd3fc' : '#f8fafc')
    });
    spawnParticles(toX, toY, isFever ? ['#fde047', '#fb923c', '#ffffff', '#38bdf8'] : ['#7dd3fc', '#fde047', '#ffffff'], isFever ? 14 : 9, 260);
    floatingNums.push({
      x: toX + (Math.random() - 0.5) * 44,
      y: toY - 12 + (Math.random() - 0.5) * 18,
      text: `${hitDmg}`,
      life: 0.65,
      maxLife: 0.65,
      color: isFever ? '#fde047' : '#ffffff',
      size: isFever ? 28 : 22
    });
  }

  function updateAndDrawQuickSlashes(ctx, dt) {
    for (let i = quickSlashes.length - 1; i >= 0; i--) {
      const s = quickSlashes[i];
      s.prog += dt * 6.5; // Crisp 150ms sword flash
      if (s.prog >= 1) {
        quickSlashes.splice(i, 1);
        continue;
      }
      const alpha = Math.sin(s.prog * Math.PI);
      const len = (s.isFever ? 115 : 86) * Math.min(1, s.prog * 1.6);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = alpha;
      ctx.lineCap = 'round';
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.isFever ? 11 : 7;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = s.isFever ? 22 : 14;
      ctx.beginPath();
      ctx.moveTo(-len * 0.5, 0);
      ctx.lineTo(len * 0.5, 0);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = s.isFever ? 4 : 3;
      ctx.beginPath();
      ctx.moveTo(-len * 0.42, 0);
      ctx.lineTo(len * 0.42, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  function updateAndDrawFloatingNums(ctx, dt) {
    for (let i = floatingNums.length - 1; i >= 0; i--) {
      const f = floatingNums[i];
      f.life -= dt;
      if (f.life <= 0) {
        floatingNums.splice(i, 1);
        continue;
      }
      f.y -= 58 * dt;
      const alpha = Math.min(1, (f.life / f.maxLife) * 1.5);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${f.size}px "DotGothic16", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#000000';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  function spawnParticles(cx, cy, colors, count = 28, gravity = 360) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = 90 + Math.random() * 260;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 50,
        size: 3 + Math.random() * 6,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        gravity,
        color: colors[i % colors.length]
      });
    }
  }

  function updateAndDrawParticles(ctx, dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }
  }

  function drawSlashArc(ctx, cx, cy, prog, isUltimate = false) {
    ctx.save();
    ctx.globalAlpha = Math.sin(prog * Math.PI);
    const scale = isUltimate ? 1.55 : 1.0;
    ctx.strokeStyle = isUltimate ? '#fde047' : '#7dd3fc';
    ctx.lineWidth = isUltimate ? 18 : 13;
    ctx.lineCap = 'round';
    ctx.shadowColor = isUltimate ? '#f59e0b' : '#38bdf8';
    ctx.shadowBlur = 26;

    const span = 135 * scale * Math.min(1, prog * 1.5);
    ctx.beginPath();
    ctx.moveTo(cx + 68 * scale, cy - 68 * scale);
    ctx.lineTo(cx + 68 * scale - span, cy - 68 * scale + span);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = isUltimate ? 8 : 5;
    ctx.beginPath();
    ctx.moveTo(cx + 68 * scale, cy - 68 * scale);
    ctx.lineTo(cx + 68 * scale - span, cy - 68 * scale + span);
    ctx.stroke();

    if (prog > 0.22) {
      const span2 = 120 * scale * Math.min(1, (prog - 0.22) * 1.8);
      ctx.strokeStyle = isUltimate ? '#fb923c' : '#fde047';
      ctx.lineWidth = isUltimate ? 12 : 8;
      ctx.beginPath();
      ctx.moveTo(cx - 56 * scale, cy - 48 * scale);
      ctx.lineTo(cx - 56 * scale + span2, cy - 48 * scale + span2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGuardianOverlay(ctx, W, H, prog, t) {
    // prog: 0 -> 1 over ~1.55s
    const fade = prog < 0.15 ? prog / 0.15 : (prog > 0.82 ? (1 - prog) / 0.18 : 1);
    ctx.save();
    // Cosmic dim
    ctx.fillStyle = `rgba(12, 4, 24, ${0.68 * fade})`;
    ctx.fillRect(0, 0, W, H);

    // Glowing rotating magic circle behind Summon
    const cx = W * 0.42;
    const cy = H * 0.46;
    const r = 95 + Math.sin(prog * Math.PI) * 55;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 2.4);
    ctx.globalAlpha = 0.78 * fade;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    // Hexagram lines
    for (let k = 0; k < 6; k++) {
      const a1 = (Math.PI / 3) * k;
      const a2 = a1 + (Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a1) * r, Math.sin(a1) * r);
      ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
      ctx.stroke();
    }
    ctx.restore();

    // Soaring 16-bit Firebird Summon sweeping across the battlefield!
    if (ASSETS.summon) {
      const ex = W * 0.72 - prog * (W * 0.56);
      const ey = H * 0.62 - Math.sin(prog * Math.PI) * 75;
      const eh = 245 + Math.sin(prog * Math.PI) * 35;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.shadowColor = '#fb923c';
      ctx.shadowBlur = 28;
      drawFittedSprite(ctx, ASSETS.summon, ex, ey + eh * 0.45, eh);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawGroundedShadow(ctx, cx, cy, rx, ry) {
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFittedSprite(ctx, img, cx, groundY, targetH, opts = {}) {
    if (!img) return;
    const ratio = img.naturalWidth / img.naturalHeight;
    const h = targetH * (opts.scaleY || 1);
    const w = targetH * ratio * (opts.scaleX || 1);
    const x = cx - w / 2;
    const y = groundY - h + (opts.yOff || 0);
    ctx.save();
    if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
    if (opts.hitWhite) ctx.filter = 'brightness(3.8) saturate(0.2)';
    if (opts.tilt) {
      ctx.translate(cx, groundY);
      ctx.rotate(opts.tilt);
      ctx.drawImage(img, -w / 2, -h + (opts.yOff || 0), w, h);
    } else {
      ctx.drawImage(img, x, y, w, h);
    }
    ctx.restore();
  }

  // =========================================================================
  // 5. GAME STATE & DOM REFERENCES
  // =========================================================================
  const $ = id => document.getElementById(id);

  const screenTitle    = $('screenTitle');
  const screenBattle   = $('screenBattle');
  const screenResult   = $('screenResult');
  const screenChallenge = $('screenChallenge');
  const btnBgm         = $('btnBgm');
  const btnMute        = $('btnMute');
  const btnHudTitle    = $('btnHudTitle');
  const btnHudPause    = $('btnHudPause');
  const btnStart       = $('btnStart');
  const courseButtons  = Array.from(document.querySelectorAll('.course-pill'));
  const btnModeTyping  = $('btnModeTyping');
  const btnModeChoice  = $('btnModeChoice');
  const btnDiffRelaxed = $('btnDiffRelaxed');
  const btnDiffNormal  = $('btnDiffNormal');
  const btnDiffHard    = $('btnDiffHard');
  const btnSwitchModeInBattle = $('btnSwitchModeInBattle');
  const typingPanel    = $('typingPanel');
  const typingHintTxt  = $('typingHintTxt');
  const typingCombo    = $('typingCombo');
  const typingSlots    = $('typingSlots');
  const typingInput    = $('typingInput');
  const cmdWin         = $('cmdWin');
  const choiceNextCue  = $('choiceNextCue');
  const cmdGrid        = $('cmdGrid');
  const btnRetry       = $('btnRetry');
  const btnBackTitle   = $('btnBackTitle');
  const btnReplayAudio = $('btnReplayAudio');
  const btnNextBattle  = $('btnNextBattle');

  const btnLimit       = $('btnLimit');
  const btnSummon       = $('btnSummon');
  const btnInsight       = $('btnInsight');
  const btnStop        = $('btnStop');
  const cntInsight       = $('cntInsight');
  const cntStop        = $('cntStop');

  const titleCanvas  = $('titleCanvas');
  const titleCtx     = titleCanvas.getContext('2d');
  const battleCanvas = $('battleCanvas');
  const battleCtx    = battleCanvas.getContext('2d');

  const battleStage  = $('battleStage');
  const flashOverlay = $('flashOverlay');
  const summonBanner  = $('summonBanner');
  const damagePopup  = $('damagePopup');
  const enemyHpHud   = $('enemyHpHud');
  const enemyHpLabel = $('enemyHpLabel');
  const enemyHpVal   = $('enemyHpVal');
  const enemyHpFill  = $('enemyHpFill');
  const tgaugeLabel     = $('tgaugeLabel');
  const tgaugeFill      = $('tgaugeFill');
  const tgaugeSec       = $('tgaugeSec');

  const qStageBadge  = $('qStageBadge');
  const qEnemyName   = $('qEnemyName');
  const qGroupBadge  = $('qGroupBadge');
  const qVerb        = $('qVerb');
  const qReading     = $('qReading');
  const qTarget      = $('qTarget');
  const qActionVerb  = $('qActionVerb');

  const feedbackWin  = $('feedbackWin');
  const fbHeadline   = $('fbHeadline');
  const fbExample    = $('fbExample');
  const fbTip        = $('fbTip');
  const cmdButtons   = Array.from(document.querySelectorAll('#cmdGrid .rpg-cmd-btn'));

  const titleSaveBadge = $('titleSaveBadge');
  const titleRoadmapTabs    = $('titleRoadmapTabs');
  const titleRoadmapTrack   = $('titleRoadmapTrack');
  const titleRoadmapSummary = $('titleRoadmapSummary');
  const resRoadmapTabs      = $('resRoadmapTabs');
  const resRoadmapTrack     = $('resRoadmapTrack');
  const resRoadmapSummary   = $('resRoadmapSummary');
  const heroRosterGrid = $('heroRosterGrid');
  const partySlotTabs  = Array.from(document.querySelectorAll('#partySlotTabs .slot-tab'));
  const slotNameEls    = [$('slotName0'), $('slotName1'), $('slotName2')];
  const btnRandomParty = $('btnRandomParty');
  const stJob        = $('stJob');
  const stLv         = $('stLv');
  const partyHpList  = $('partyHpList');
  const stExpTxt     = $('stExpTxt');
  const expFill      = $('expFill');
  const stScore      = $('stScore');
  const stSummonTxt   = $('stSummonTxt');
  const summonPips    = Array.from(document.querySelectorAll('#summonPips .pip'));

  const resEyebrow      = $('resEyebrow');
  const resTitle        = $('resTitle');
  const resRank         = $('resRank');
  const resScore        = $('resScore');
  const resThirdLabel   = $('resThirdLabel');
  const resDefeated     = $('resDefeated');
  const resUnlockBanner = $('resUnlockBanner');
  const resReviewList   = $('resReviewList');

  const SAVE_KEY = 'ohayo_legend_n_save_v1';
  const OLD_SAVE_KEY = 'ohayo_' + 'ff6' + '_verb_save_v1'; // earlier name, read once to keep progress

  const ROADMAP_WORLDS = [
    {
      id: 'hiragana', icon: '🌱', name: 'ひらがな',
      steps: [
        { id: 'hira_1',    step: 'STEP 1', icon: '🌱', name: '基礎単語',     area: '基本の道',   course: 'hiragana', tier: 1,    diff: 'normal' },
        { id: 'hira_2',    step: 'STEP 2', icon: '🌿', name: '日常単語',     area: '実践の道',   course: 'hiragana', tier: 2,    diff: 'normal' },
        { id: 'hira_3',    step: 'STEP 3', icon: '🌳', name: 'フレーズ',     area: '応用の道',   course: 'hiragana', tier: 3,    diff: 'normal' },
        { id: 'hira_hard', step: 'FINAL',  icon: '🔥', name: 'ひらがなHARD', area: '修羅の道',   course: 'hiragana', tier: null, diff: 'hard' }
      ]
    },
    {
      id: 'katakana', icon: '⚡', name: 'カタカナ',
      steps: [
        { id: 'kata_1',    step: 'STEP 1', icon: '⚡', name: '基本外来語',   area: '基本の道',   course: 'katakana', tier: 1,    diff: 'normal' },
        { id: 'kata_2',    step: 'STEP 2', icon: '⚡', name: '日常カタカナ', area: '実践の道',   course: 'katakana', tier: 2,    diff: 'normal' },
        { id: 'kata_3',    step: 'STEP 3', icon: '🌩️', name: '長めカタカナ', area: '応用の道',   course: 'katakana', tier: 3,    diff: 'normal' },
        { id: 'kata_hard', step: 'FINAL',  icon: '🔥', name: 'カタカナHARD', area: '修羅の道',   course: 'katakana', tier: null, diff: 'hard' }
      ]
    },
    {
      id: 'verb', icon: '⚔️', name: '動詞活用',
      steps: [
        { id: 'verb_te',   step: 'STEP 1', icon: '⚔️', name: 'て形',         area: '基本の道',   course: 'verb', targetForm: 'て形',               diff: 'normal' },
        { id: 'verb_nai',  step: 'STEP 2', icon: '🛡️', name: 'ない形',       area: '実践の道',   course: 'verb', targetForm: 'ない形',             diff: 'normal' },
        { id: 'verb_ta',   step: 'STEP 3', icon: '🗡️', name: 'た形・可能形', area: '応用の道',   course: 'verb', targetForms: ['た形', '可能形'],   diff: 'normal' },
        { id: 'verb_hard', step: 'FINAL',  icon: '🔥', name: '動詞総合HARD', area: '修羅の道',   course: 'verb', tier: null,                       diff: 'hard' }
      ]
    },
    {
      id: 'kanji', icon: '🈶', name: '漢字',
      steps: [
        { id: 'kanji_r1',   step: 'STEP 1', icon: '🈶', name: '基本よみ',   area: '基本の道',   course: 'kanji_read', tier: 1,      diff: 'normal' },
        { id: 'kanji_r2',   step: 'STEP 2', icon: '🈶', name: '上級よみ',   area: '実践の道',   course: 'kanji_read', tiers: [2, 3], diff: 'normal' },
        { id: 'kanji_pick', step: 'STEP 3', icon: '✍️', name: '漢字えらび', area: '応用の道',   course: 'kanji_pick', tier: null,   diff: 'normal' },
        { id: 'kanji_hard', step: 'FINAL',  icon: '🔥', name: '漢字HARD(N3+)', area: '修羅の道', course: 'kanji_hard', tier: null, diff: 'hard' }
      ]
    },
    {
      id: 'typing', icon: '⌨️', name: 'タイピング',
      steps: [
        { id: 'type_1',     step: 'STEP 1', icon: '⌨️', name: '短文スピード',   area: 'スピード特訓', course: 'hiragana', courses: ['hiragana', 'katakana'],         tier: 1,    diff: 'normal', forceTyping: true },
        { id: 'type_2',     step: 'STEP 2', icon: '⚡', name: '日常タイピング', area: '日常文',       course: 'hiragana', courses: ['hiragana', 'katakana', 'verb'], tier: 2,    diff: 'normal', forceTyping: true },
        { id: 'type_ultra', step: 'STEP 3', icon: '💀', name: '超上級長文',     area: '長文バトル',   course: 'ultra',    tier: null, diff: 'normal', forceTyping: true },
        { id: 'type_hard',  step: 'FINAL',  icon: '🔥', name: '超上級HARD',     area: '修羅の道',     course: 'ultra',    tier: null, diff: 'hard',   forceTyping: true }
      ]
    }
  ];
  const ROADMAP_ALL_STEPS = ROADMAP_WORLDS.flatMap(w => w.steps.map(s => ({ ...s, worldId: w.id })));
  const ROADMAP_STEP_BY_ID = Object.fromEntries(ROADMAP_ALL_STEPS.map(s => [s.id, s]));

  const ROADMAP_COURSES = [
    { id: 'hiragana',   step: 'AREA 1', icon: '🌱', name: 'ひらがな',   area: 'はじまりの草原' },
    { id: 'katakana',   step: 'AREA 2', icon: '⚡', name: 'カタカナ',   area: '雷鳴の遺跡' },
    { id: 'verb',       step: 'AREA 3', icon: '⚔️', name: '動詞活用',   area: '黒鉄の帝国城' },
    { id: 'kanji_read', step: 'AREA 4', icon: '🈶', name: '漢字よみ',   area: '漢字の神殿' },
    { id: 'kanji_pick', step: 'AREA 5', icon: '✍️', name: '漢字えらび', area: '筆の回廊' },
    { id: 'ultra',      step: 'FINAL',  icon: '💀', name: '超上級',     area: '終焉の塔' }
  ];
  const RANK_ORDER = { S: 4, A: 3, B: 2, C: 1, '': 0 };

  function makeEmptyCourseProgress() {
    return {
      hiragana:   { cleared: false, bestRank: '', bestStage: 0, clears: 0 },
      katakana:   { cleared: false, bestRank: '', bestStage: 0, clears: 0 },
      verb:       { cleared: false, bestRank: '', bestStage: 0, clears: 0 },
      kanji_read: { cleared: false, bestRank: '', bestStage: 0, clears: 0 },
      kanji_pick: { cleared: false, bestRank: '', bestStage: 0, clears: 0 },
      ultra:      { cleared: false, bestRank: '', bestStage: 0, clears: 0 }
    };
  }

  function getJobTitle(lv) {
    if (lv >= 11) return '伝説の勇者';
    if (lv >= 8)  return '召喚士';
    if (lv >= 5)  return '活用マスター';
    if (lv >= 3)  return '動詞ナイト';
    return '見習い剣士';
  }

  function getMaxHpForLv(lv) {
    return Math.min(250, MAX_HP + (lv - 1) * 10);
  }

  function getExpNeeded(lv) {
    return 80 + (lv - 1) * 35;
  }

  function loadProgress() {
    try {
      const raw = (localStorage.getItem(SAVE_KEY) || localStorage.getItem(OLD_SAVE_KEY));
      if (raw) {
        const d = JSON.parse(raw);
        if (typeof d.lv === 'number' && d.lv >= 1) state.lv = d.lv;
        if (typeof d.exp === 'number' && d.exp >= 0) state.exp = d.exp;
        if (typeof d.relaxed === 'boolean') state.relaxed = d.relaxed;
        if (typeof d.highScore === 'number' && d.highScore >= 0) state.highScore = d.highScore;
        if (Array.isArray(d.party) && d.party.length === 3 && d.party.every(id => HERO_BY_ID[id])) {
          state.party = d.party.slice();
        }
        if (d.courseProgress && typeof d.courseProgress === 'object') {
          ROADMAP_COURSES.forEach(c => {
            const p = d.courseProgress[c.id];
            if (p && typeof p === 'object') {
              state.courseProgress[c.id] = {
                cleared: !!p.cleared,
                bestRank: typeof p.bestRank === 'string' ? p.bestRank : '',
                bestStage: typeof p.bestStage === 'number' ? p.bestStage : 0,
                clears: typeof p.clears === 'number' ? p.clears : 0,
                hardCleared: !!p.hardCleared,
                hardBestRank: typeof p.hardBestRank === 'string' ? p.hardBestRank : ''
              };
            }
          });
        }
        if (d.roadmapProgress && typeof d.roadmapProgress === 'object') {
          state.roadmapProgress = {};
          ROADMAP_ALL_STEPS.forEach(s => {
            const rp = d.roadmapProgress[s.id];
            if (rp && typeof rp === 'object') {
              state.roadmapProgress[s.id] = {
                cleared: !!rp.cleared,
                bestRank: typeof rp.bestRank === 'string' ? rp.bestRank : '',
                bestStage: typeof rp.bestStage === 'number' ? rp.bestStage : 0
              };
            }
          });
        }
      }
    } catch (_) {}
    state.maxHp = getMaxHpForLv(state.lv);
    updateTitleSaveBadge();
    renderRoadmaps();
  }

  function saveProgress() {
    if (state.score > state.highScore) state.highScore = state.score;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        lv: state.lv,
        exp: state.exp,
        highScore: state.highScore,
        party: state.party,
        relaxed: state.relaxed,
        courseProgress: state.courseProgress,
        roadmapProgress: state.roadmapProgress
      }));
    } catch (_) {}
    updateTitleSaveBadge();
  }

  function selectRoadmapStep(stepId, startImmediately = false) {
    const s = ROADMAP_STEP_BY_ID[stepId];
    if (!s) return;
    state.activeRoadmapWorld = s.worldId;
    state.activeRoadmapStep = s.id;
    state.course = s.course;
    courseButtons.forEach(b => b.classList.toggle('active', b.dataset.course === s.course));
    setDifficulty(s.diff || 'normal');
    if (s.course === 'kanji_pick') {
      setPlayMode('choice', false);
    } else if (s.forceTyping) {
      setPlayMode('typing', false);
    } else {
      setPlayMode(state.preferredPlayMode, false);
    }
    renderRoadmaps();
    if (startImmediately) startNewGame();
  }

  function renderRoadmaps(justClearedStepId = null) {
    const clearedTotal = ROADMAP_ALL_STEPS.filter(s => state.roadmapProgress[s.id]?.cleared).length;
    const allDone = clearedTotal === ROADMAP_ALL_STEPS.length;
    const summaryText = allDone ? '🏆 ALL CLEAR! 全制覇' : `${clearedTotal} / ${ROADMAP_ALL_STEPS.length} CLEAR`;

    const activeWorld = ROADMAP_WORLDS.find(w => w.id === state.activeRoadmapWorld) || ROADMAP_WORLDS[0];

    const targets = [
      { tabs: titleRoadmapTabs, track: titleRoadmapTrack, summary: titleRoadmapSummary, isResult: false },
      { tabs: resRoadmapTabs,   track: resRoadmapTrack,   summary: resRoadmapSummary,   isResult: true }
    ];

    targets.forEach(({ tabs, track, summary, isResult }) => {
      if (summary) {
        summary.textContent = summaryText;
        summary.classList.toggle('complete', allDone);
      }
      if (tabs) {
        tabs.innerHTML = '';
        ROADMAP_WORLDS.forEach(w => {
          const wCleared = w.steps.filter(s => state.roadmapProgress[s.id]?.cleared).length;
          const tBtn = document.createElement('button');
          tBtn.type = 'button';
          tBtn.className = 'rm-tab'
            + (w.id === activeWorld.id ? ' active' : '')
            + (wCleared === w.steps.length ? ' done' : '');
          tBtn.setAttribute('role', 'tab');
          tBtn.setAttribute('aria-selected', w.id === activeWorld.id ? 'true' : 'false');
          tBtn.innerHTML = `<span>${w.icon} ${w.name}</span><span class="rm-tab-prog">${wCleared}/${w.steps.length}</span>`;
          tBtn.addEventListener('click', () => {
            RetroAudio.cursor();
            state.activeRoadmapWorld = w.id;
            // Select first uncleared step (or first step) in this world automatically
            const nextStep = w.steps.find(s => !state.roadmapProgress[s.id]?.cleared) || w.steps[0];
            selectRoadmapStep(nextStep.id, false);
          });
          tabs.appendChild(tBtn);
        });
      }
      if (!track) return;
      track.innerHTML = '';
      activeWorld.steps.forEach(s => {
        const p = state.roadmapProgress[s.id] || { cleared: false, bestRank: '', bestStage: 0 };
        const isSel = state.activeRoadmapStep === s.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rm-node'
          + (p.cleared ? ' cleared' : '')
          + (isSel ? ' selected' : '')
          + (isResult && justClearedStepId === s.id ? ' just-cleared' : '');
        btn.dataset.step = s.id;
        btn.title = `${s.name}（${s.area}）を選択`;

        const statusTxt = p.cleared
          ? `CLEAR ★${p.bestRank || 'C'}`
          : (p.bestStage > 0 ? `${Math.min(p.bestStage, TOTAL_BATTLES)}/${TOTAL_BATTLES}戦` : '未挑戦');

        btn.innerHTML = `
          ${p.cleared ? '<span class="rm-crown" aria-hidden="true">👑</span>' : ''}
          <span class="rm-step">${s.step}</span>
          <span class="rm-icon" aria-hidden="true">${s.icon}</span>
          <span class="rm-name">${s.name}</span>
          <span class="rm-area">${s.area}</span>
          <span class="rm-status">${statusTxt}</span>
          ${s.diff === 'hard' && p.cleared ? `<span class="rm-hard-badge">🔥 HARD ★${p.bestRank || 'C'}</span>` : ''}
        `;
        btn.addEventListener('click', () => {
          RetroAudio.cursor();
          selectRoadmapStep(s.id, isResult);
        });
        track.appendChild(btn);
      });
    });
  }

  function isHeroUnlocked(hero) {
    if (!hero || !hero.unlock) return true;
    return !!state.courseProgress[hero.unlock]?.cleared;
  }

  function getUnlockedHeroes() {
    return HERO_ROSTER.filter(isHeroUnlocked);
  }

  function sanitizeParty() {
    const unlockedIds = getUnlockedHeroes().map(h => h.id);
    const next = [];
    state.party.forEach(id => {
      if (unlockedIds.includes(id) && !next.includes(id)) next.push(id);
    });
    for (const id of unlockedIds) {
      if (next.length >= 3) break;
      if (!next.includes(id)) next.push(id);
    }
    state.party = next.slice(0, 3);
  }

  function initPartyMembers() {
    sanitizeParty();
    const lvBonusHp = (state.lv - 1) * 8;
    state.partyMembers = state.party.map((id, slot) => {
      const hero = HERO_BY_ID[id] || HERO_ROSTER[0];
      // Slight per-run random roll (±10%) so every adventure feels alive!
      const hpRoll = 0.90 + Math.random() * 0.20;
      const atkRoll = 0.90 + Math.random() * 0.20;
      const maxHp = Math.max(50, Math.round((hero.baseHp + lvBonusHp) * hpRoll));
      const atk = Math.max(70, Math.round(hero.baseAtk * atkRoll));
      return {
        slot,
        id: hero.id,
        hero,
        maxHp,
        atk,
        hurt: 0,
        fade: 1,
        dead: false
      };
    });
    state.maxHp = state.partyMembers.reduce((s, m) => s + m.maxHp, 0);
    state.hp = state.maxHp;
    state.healStreak = 0;
  }

  function getAliveParty() {
    return state.partyMembers.filter(m => !m.dead);
  }

  function getPartyAtkFactor() {
    const alive = getAliveParty();
    if (!alive.length) return 1.0;
    const avgAtk = alive.reduce((s, m) => s + m.atk, 0) / alive.length;
    return avgAtk / 100;
  }

  // 3 correct answers in a row = the party recovers (a priest heals more)
  function rewardStreak() {
    if (state.challenge) return;
    state.healStreak += 1;
    if (state.healStreak % 3 !== 0 || state.hp >= state.maxHp) return;
    const rate = state.partyMembers.some(m => m.id === 'heroPriest') ? 0.25 : 0.15;
    const before = state.hp;
    state.hp = Math.min(state.maxHp, state.hp + Math.round(state.maxHp * rate));
    const healed = state.hp - before;
    setTimeout(() => {
      if (state.screen !== 'battle') return;
      RetroAudio.heal();
      spawnParticles(690, 250, ['#4ade80', '#bbf7d0', '#ffffff'], 24, -180);
      showBanner(`💚 3問連続正解！ HP ${healed} 回復！`);
    }, 700);
  }

  function renderPartyPicker() {
    if (!heroRosterGrid) return;
    sanitizeParty();
    const badges = ['①', '②', '③'];
    partySlotTabs.forEach((tab, idx) => {
      tab.classList.toggle('active', idx === state.activePartySlot);
      const hero = HERO_BY_ID[state.party[idx]] || HERO_ROSTER[0];
      if (slotNameEls[idx]) slotNameEls[idx].textContent = hero.name;
    });

    heroRosterGrid.innerHTML = '';
    HERO_ROSTER.forEach(hero => {
      const unlocked = isHeroUnlocked(hero);
      const slotIdx = unlocked ? state.party.indexOf(hero.id) : -1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hero-card' + (slotIdx !== -1 ? ' picked' : '') + (!unlocked ? ' locked' : '');
      btn.dataset.heroId = hero.id;
      btn.disabled = !unlocked;
      btn.title = unlocked
        ? `${hero.name}（HP ${hero.baseHp} / ATK ${hero.baseAtk}）をパーティに編成`
        : `未解放：${UNLOCK_LABELS[hero.unlock] || 'クリア'}で仲間に！`;
      btn.innerHTML = `
        ${slotIdx !== -1 ? `<span class="hero-slot-badge">${badges[slotIdx]}</span>` : ''}
        ${!unlocked ? `<span class="hero-lock-badge">🔒${UNLOCK_LABELS[hero.unlock] || ''}</span>` : ''}
        <img src="${hero.src}" alt="${hero.name}" loading="lazy">
        <span class="hero-card-name">${hero.name}</span>
        <span class="hero-card-stats">${unlocked ? `HP${hero.baseHp} 攻${hero.baseAtk}` : '???'}</span>
      `;
      if (unlocked) {
        btn.addEventListener('click', () => {
          RetroAudio.cursor();
          const existingSlot = state.party.indexOf(hero.id);
          if (existingSlot !== -1) {
            if (existingSlot !== state.activePartySlot) {
              const tmp = state.party[state.activePartySlot];
              state.party[state.activePartySlot] = hero.id;
              state.party[existingSlot] = tmp;
            }
            state.activePartySlot = (state.activePartySlot + 1) % 3;
          } else {
            state.party[state.activePartySlot] = hero.id;
            state.activePartySlot = (state.activePartySlot + 1) % 3;
          }
          saveProgress();
          renderPartyPicker();
        });
      }
      heroRosterGrid.appendChild(btn);
    });
  }

  function updateTitleSaveBadge() {
    if (!titleSaveBadge) return;
    titleSaveBadge.textContent = `LV ${state.lv} ${getJobTitle(state.lv)} ／ HIGH SCORE: ${state.highScore}`;
  }

  function addScore(pts) {
    if (state.challenge) return; // the challenge has its own points
    state.score += state.difficulty === 'hard' ? pts * 2 : pts;
  }

  function gainExp(amount) {
    if (state.challenge) return;
    if (state.difficulty === 'hard') amount *= 2;
    state.exp += amount;
    let leveledUp = false;
    while (state.exp >= getExpNeeded(state.lv)) {
      state.exp -= getExpNeeded(state.lv);
      state.lv += 1;
      leveledUp = true;
    }
    if (leveledUp) {
      state.maxHp += 24;
      state.hp = state.maxHp;
      RetroAudio.levelUp();
      playHeroVoice('levelup', 0);
      spawnParticles(655, 290, ['#fde047', '#fef08a', '#38bdf8', '#ffffff'], 34, -220);
      showBanner(`⭐ LEVEL UP!! LV ${state.lv}「${getJobTitle(state.lv)}」（HP上昇＆全回復！）`);
    }
    saveProgress();
    return leveledUp;
  }

  const state = {
    screen: 'title',
    course: 'hiragana', // 'hiragana' | 'katakana' | 'verb' | 'kanji_read' | 'kanji_pick' | 'ultra'
    playMode: 'typing', // 'typing' | 'choice'
    preferredPlayMode: 'typing',
    difficulty: 'normal', // 'normal' | 'hard'
    challenge: null,      // weekly challenge run { level, mode, goal, logs, ... } or null
    relaxed: true,        // no time limit (never applies to HARD)
    healStreak: 0,        // every 3 correct answers in a row heal the party
    sayTimer: null,
    party: DEFAULT_PARTY.slice(), // [front, mid, back]
    partyMembers: [],             // Battle runtime instances [{ slot, id, hero, hp, maxHp, atk, hurt, fade, dead }]
    activePartySlot: 0,
    courseProgress: makeEmptyCourseProgress(),
    roadmapProgress: {},
    activeRoadmapWorld: 'hiragana',
    activeRoadmapStep: 'hira_1',
    allQuestions: [],
    runQuestions: [],
    battleIdx: 0,
    currentQ: null,
    enemies: [],       // Individual enemy instances { id, name, hp, maxHp, cx, gy, h, yOff, blink, fade, dying }
    slashTargets: [],  // Enemies hit by current slash arc
    enemyHp: 100,
    enemyMaxHp: 100,
    hp: MAX_HP,
    maxHp: MAX_HP,
    lv: 1,
    exp: 0,
    highScore: 0,
    score: 0,
    noMissStreak: 0,
    defeated: 0,
    cursorIdx: 0,
    phase: 'choosing',
    answeredAt: 0,
    timeLimit: TIME_LIMIT_TYPING,
    timeLeft: TIME_LIMIT_TYPING,
    paused: false,
    tgaugeFrozen: false,
    introFreeze: 0,
    bossIntroTimer: null,
    insightUsedThisTurn: false,
    items: { insight: 2, stop: 1 },
    currentChoices: [],
    // Typing state
    typedRomaji: '',
    activeTargetRomaji: '',
    typosThisWord: 0,
    keyCombo: 0,
    totalKeysHit: 0,
    totalKeysMiss: 0,
    logs: [],
    // Animation state
    heroDash: 0,
    partyLunge: [0, 0, 0], // [sword, knight, mage] rapid forward attack lunges!
    mageCast: 0,
    heroHurt: 0,
    enemyBlink: 0,
    enemyFade: 1,
    enemyDying: false,
    enemyDieTimer: null,
    autoNextTimer: null,
    slashProg: 0,
    slashUltimate: false,
    summonProg: 0
  };

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function switchScreen(name) {
    try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
    state.screen = name;
    clearTimeout(state.sayTimer);
    stopPhraseAudio();
    state.paused = false;
    screenTitle.classList.toggle('active', name === 'title');
    screenBattle.classList.toggle('active', name === 'battle');
    screenResult.classList.toggle('active', name === 'result');
    screenChallenge.classList.toggle('active', name === 'challenge');
    screenBattle.classList.toggle('challenge', !!state.challenge);
    if (btnHudTitle) btnHudTitle.classList.toggle('hidden', name !== 'battle');
    if (btnHudPause) {
      btnHudPause.classList.toggle('hidden', name !== 'battle' || !!state.challenge); // no pausing in the ranking
      btnHudPause.textContent = '⏸️ 停止';
    }
  }

  function showBanner(text) {
    summonBanner.className = 'summon-banner';
    summonBanner.textContent = text;
    void summonBanner.offsetWidth;
    summonBanner.classList.add('show');
  }

  function getAliveEnemies() {
    return state.enemies.filter(e => e.hp > 0);
  }

  // Target front-most alive enemy (rightmost in formation) one by one!
  function getTargetEnemy() {
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      if (state.enemies[i].hp > 0) return state.enemies[i];
    }
    return state.enemies[0] || null;
  }

  function updateEnemyHpUI() {
    const form = getActiveFormation(state.battleIdx);
    const alive = getAliveEnemies();
    const totalHp = state.enemies.reduce((s, e) => s + Math.max(0, e.hp), 0);
    const totalMax = state.enemies.reduce((s, e) => s + e.maxHp, 0) || 100;
    state.enemyHp = totalHp;
    state.enemyMaxHp = totalMax;

    if (!enemyHpHud) return;
    const target = getTargetEnemy();
    const showHp = target ? Math.max(0, target.hp) : 0;
    const showMax = target ? target.maxHp : totalMax;
    const isBossLike = form.isBoss || form.isMidBoss;
    enemyHpHud.classList.toggle('boss', isBossLike || showMax >= 200);
    if (alive.length > 0 && target) {
      const icon = form.isBoss ? '💀' : (form.isMidBoss ? '👑' : '🎯');
      enemyHpLabel.textContent = `${icon} ${target.name}（残${alive.length}体）`;
      enemyHpVal.textContent = `${showHp} / ${showMax}`;
      enemyHpFill.style.width = `${Math.max(0, (showHp / showMax) * 100)}%`;
    } else {
      enemyHpLabel.textContent = form.isBoss ? 'FINAL BOSS DEFEATED!' : (form.isMidBoss ? 'MID-BOSS DEFEATED!' : 'ALL CLEAR!');
      enemyHpVal.textContent = `0 / ${showMax}`;
      enemyHpFill.style.width = '0%';
    }
  }

  function getStepQuestionPool() {
    const step = state.activeRoadmapStep ? ROADMAP_STEP_BY_ID[state.activeRoadmapStep] : null;
    if (step) {
      let pool = state.allQuestions.filter(q => {
        const c = q.course || 'verb';
        if (Array.isArray(step.courses)) return step.courses.includes(c);
        return c === step.course;
      });
      if (step.targetForm) {
        const sub = pool.filter(q => q.targetForm === step.targetForm);
        if (sub.length >= TOTAL_BATTLES) pool = sub;
      } else if (Array.isArray(step.targetForms)) {
        const sub = pool.filter(q => step.targetForms.includes(q.targetForm));
        if (sub.length >= TOTAL_BATTLES) pool = sub;
      } else if (typeof step.tier === 'number') {
        const sub = pool.filter(q => getQuestionTier(q) === step.tier);
        if (sub.length >= TOTAL_BATTLES) pool = sub;
      } else if (Array.isArray(step.tiers)) {
        const sub = pool.filter(q => step.tiers.includes(getQuestionTier(q)));
        if (sub.length >= TOTAL_BATTLES) pool = sub;
      }
      if (pool.length >= TOTAL_BATTLES) return pool;
    }
    const fallback = state.allQuestions.filter(q => (q.course || 'verb') === state.course);
    return fallback.length >= TOTAL_BATTLES ? fallback : state.allQuestions;
  }

  function pickExtraQuestion(excludeId) {
    const pool = getStepQuestionPool().filter(q => q.id !== excludeId);
    const list = pool.length ? pool : state.allQuestions;
    return list[Math.floor(Math.random() * list.length)];
  }

  function updateStatusAndTacticalUI() {
    stLv.textContent = state.lv;
    if (stJob) stJob.textContent = getJobTitle(state.lv);

    if (partyHpList && state.challenge) {
      const { points, goal } = state.challenge;
      partyHpList.innerHTML = `
        <div class="pm-row">
          <div class="pm-head">
            <span class="pm-name">⭐ ${points}</span>
            <span class="pm-heal"></span>
            <span class="pm-hp-txt">👑 ${goal === null ? '—' : goal}</span>
          </div>
          <div class="pm-bar-track"><div class="pm-bar-fill" style="width:${Math.min(100, (points / (goal || 1500)) * 100)}%;"></div></div>
        </div>`;
    } else if (partyHpList) {
      const pct = Math.max(0, (state.hp / state.maxHp) * 100);
      const cls = pct <= 25 ? 'low' : (pct <= 50 ? 'mid' : '');
      const left = 3 - (state.healStreak % 3);
      partyHpList.innerHTML = `
        <div class="pm-row${state.heroHurt > 0.2 ? ' hurt' : ''}">
          <div class="pm-head">
            <span class="pm-name">HP</span>
            <span class="pm-heal">${state.hp < state.maxHp && state.hp > 0 ? `💚 あと${left}問連続で回復` : ''}</span>
            <span class="pm-hp-txt">${Math.max(0, state.hp)} / ${state.maxHp}</span>
          </div>
          <div class="pm-bar-track"><div class="pm-bar-fill ${cls}" style="width:${pct}%;"></div></div>
        </div>`;
    }

    const need = getExpNeeded(state.lv);
    if (stExpTxt) stExpTxt.textContent = `${state.exp} / ${need}`;
    if (expFill) expFill.style.width = `${Math.min(100, (state.exp / need) * 100)}%`;
    stScore.textContent = state.score;

    const pipsVal = Math.min(3, state.noMissStreak);
    stSummonTxt.textContent = `${pipsVal} / 3`;
    summonPips.forEach((p, i) => p.classList.toggle('on', i < pipsVal));

    const choosing = state.phase === 'choosing';
    const limitReady = choosing && state.noMissStreak >= 2;
    const summonReady = choosing && state.noMissStreak >= 3;

    btnLimit.disabled = !limitReady;
    btnLimit.classList.toggle('ready', limitReady);
    btnSummon.disabled = !summonReady;
    btnSummon.classList.toggle('ready', summonReady);
    const unlockText = need => (state.noMissStreak >= need ? 'OK!' : `あと${need - state.noMissStreak}問`);
    const limitReqEl = document.getElementById('limitReq');
    const summonReqEl = document.getElementById('summonReq');
    if (limitReqEl) limitReqEl.textContent = unlockText(2);
    if (summonReqEl) summonReqEl.textContent = unlockText(3);

    cntInsight.textContent = state.items.insight;
    cntStop.textContent = state.items.stop;

    btnInsight.disabled = !choosing || state.items.insight <= 0 || state.insightUsedThisTurn;
    btnStop.disabled = !choosing || state.items.stop <= 0 || state.tgaugeFrozen;
  }

  function setCursor(idx, playSfx = false) {
    if (idx < 0) {
      state.cursorIdx = -1;
      cmdButtons.forEach(b => b.classList.remove('selected'));
      return;
    }
    const n = Math.max(1, state.currentChoices.length || 4);
    state.cursorIdx = ((idx % n) + n) % n;
    cmdButtons.forEach((b, i) => b.classList.toggle('selected', i === state.cursorIdx));
    if (playSfx) RetroAudio.cursor();
  }

  function triggerDamagePopup(text, mode = 'enemy') {
    damagePopup.className = 'damage-popup';
    if (mode === 'hero') damagePopup.classList.add('hero-side');
    else if (mode === 'heal') damagePopup.classList.add('heal');
    else if (mode === 'crit') damagePopup.classList.add('crit');
    damagePopup.textContent = text;
    void damagePopup.offsetWidth;
    damagePopup.classList.add('pop');
  }

  function triggerFlash(kind) {
    flashOverlay.className = 'flash-overlay';
    void flashOverlay.offsetWidth;
    flashOverlay.classList.add(kind);
  }

  function triggerShake() {
    battleStage.classList.remove('shake');
    void battleStage.offsetWidth;
    battleStage.classList.add('shake');
  }

  // =========================================================================
  // 6. BATTLE FLOW, TYPING ENGINE, SKILLS & ITEMS
  // =========================================================================
  function setPlayMode(mode, remember = false) {
    const choiceOnly = state.course === 'kanji_pick' && !state.challenge;
    if (remember && !choiceOnly) {
      state.preferredPlayMode = mode === 'choice' ? 'choice' : 'typing';
    }
    state.playMode = choiceOnly ? 'choice' : (mode === 'choice' ? 'choice' : 'typing');
    btnModeTyping.classList.toggle('active', state.playMode === 'typing');
    btnModeChoice.classList.toggle('active', state.playMode === 'choice');
    btnModeTyping.disabled = choiceOnly;
    typingPanel.classList.toggle('hidden', state.playMode !== 'typing');
    cmdGrid.classList.toggle('hidden', state.playMode !== 'choice');
    if (state.playMode !== 'choice') {
      choiceNextCue.classList.add('hidden');
      cmdWin.classList.remove('is-choice-feedback');
    } else if (state.phase === 'feedback' && typingPanel.classList.contains('is-feedback')) {
      choiceNextCue.classList.remove('hidden');
      cmdWin.classList.add('is-choice-feedback');
    }
    btnSwitchModeInBattle.disabled = choiceOnly;
    btnSwitchModeInBattle.textContent = choiceOnly
      ? '✍️ 3択専用'
      : (state.playMode === 'typing' ? '👆 選択へ' : '⌨️ タイピングへ');
    if (qActionVerb) {
      qActionVerb.textContent = state.playMode === 'typing' ? 'を打て！' : 'を選べ！';
    }
    if (state.screen === 'battle' && state.phase === 'choosing' && state.playMode === 'typing') {
      typingInput.focus();
    }
  }

  const ROMAJI_EQUIV_PAIRS = [
    ['chi', 'ti'], ['tsu', 'tu'], ['shi', 'si'], ['fu', 'hu'], ['ji', 'zi'],
    ['sha', 'sya'], ['shu', 'syu'], ['sho', 'syo'],
    ['cha', 'tya'], ['chu', 'tyu'], ['cho', 'tyo'],
    ['ja', 'zya'], ['ju', 'zyu'], ['jo', 'zyo']
  ];

  function getRomajiCandidates(q) {
    const base = [q.romaji];
    if (Array.isArray(q.romajiAlt)) base.push(...q.romajiAlt);
    const out = new Set();
    base.forEach(raw => {
      if (!raw) return;
      const s = raw.replace(/\s+/g, '').toLowerCase();
      out.add(s);
      // Generate Kunrei-shiki / Hepburn variants (full conversion + single-rule variants)
      let allAlt = s;
      ROMAJI_EQUIV_PAIRS.forEach(([hep, kun]) => {
        if (s.includes(hep)) {
          out.add(s.split(hep).join(kun));
          allAlt = allAlt.split(hep).join(kun);
        }
        if (s.includes(kun)) {
          out.add(s.split(kun).join(hep));
        }
      });
      out.add(allAlt);
    });
    return Array.from(out);
  }

  function getActiveQ() {
    return state.currentQ || state.runQuestions[state.battleIdx];
  }

  function renderTypingSlots() {
    const q = getActiveQ();
    if (!q) return;
    const target = state.activeTargetRomaji || q.romaji;
    const typed = state.typedRomaji;
    const hintCount = state.insightUsedThisTurn ? Math.ceil(target.length * 0.55) : 0;

    // Find word-break positions from spaced display answer (visual gaps only; no spacebar needed!)
    const spaceAfterIdx = new Set();
    if (q.answer && q.answer.includes(' ') && q.answer.replace(/\s+/g, '').toLowerCase() === target.toLowerCase()) {
      let charPos = 0;
      for (const ch of q.answer) {
        if (ch === ' ') spaceAfterIdx.add(charPos);
        else charPos++;
      }
    }

    const compact = target.length >= 12;
    typingSlots.innerHTML = '';
    for (let i = 0; i < target.length; i++) {
      if (spaceAfterIdx.has(i)) {
        const gap = document.createElement('span');
        gap.className = 't-space';
        gap.setAttribute('aria-hidden', 'true');
        typingSlots.appendChild(gap);
      }
      const sp = document.createElement('span');
      sp.className = compact ? 't-slot compact' : 't-slot';
      if (i < typed.length) {
        sp.classList.add('typed');
        sp.textContent = typed[i];
      } else if (i === typed.length) {
        sp.classList.add('current');
        if (i < hintCount) {
          sp.classList.add('ghost');
          sp.textContent = target[i];
        } else {
          sp.textContent = '•';
        }
      } else if (i < hintCount) {
        sp.classList.add('ghost');
        sp.textContent = target[i];
      } else {
        sp.textContent = '•';
      }
      typingSlots.appendChild(sp);
    }
    const isFever = state.keyCombo >= 15;
    battleStage.classList.toggle('fever', isFever);
    typingCombo.textContent = isFever
      ? `🔥 FEVER ×2!! ${state.keyCombo} HIT!`
      : (state.keyCombo >= 2 ? `🔥 ${state.keyCombo} HIT!` : '');
  }

  function handleTypingChar(ch) {
    if (state.phase !== 'choosing' || state.playMode !== 'typing') return;
    const q = getActiveQ();
    const form = getActiveFormation(state.battleIdx);
    const nextStr = state.typedRomaji + ch.toLowerCase();
    const cands = getRomajiCandidates(q);
    const matchedCand = cands.find(c => c.startsWith(nextStr));

    if (matchedCand) {
      typingSlots.classList.remove('typo-shake');
      state.typedRomaji = nextStr;
      state.activeTargetRomaji = matchedCand;
      state.keyCombo += 1;
      state.totalKeysHit += 1;
      const isFever = state.keyCombo >= 15;
      RetroAudio.keyHit(state.keyCombo);

      // Direct retro RPGrapid sword-slash combo focused on the current single target!
      const targetEnemy = getTargetEnemy() || form.enemies[form.enemies.length - 1];
      const aliveParty = getAliveParty();
      const attackerMember = aliveParty.length ? aliveParty[(state.keyCombo - 1) % aliveParty.length] : state.partyMembers[0];
      const attackerSlot = attackerMember ? attackerMember.slot : 0;
      const atkMult = attackerMember ? (attackerMember.atk / 100) : 1.0;
      const hitDmg = Math.round(((isFever ? 220 : 85) + Math.floor(Math.random() * 55) + state.keyCombo * 3) * atkMult);
      state.partyLunge[attackerSlot] = 1.0;
      if (targetEnemy) {
        spawnQuickSlash(
          targetEnemy.cx,
          targetEnemy.gy - targetEnemy.h * 0.45,
          isFever,
          hitDmg,
          state.keyCombo
        );
        targetEnemy.blink = Math.max(targetEnemy.blink || 0, 0.25);
      }
      addScore(isFever ? 24 : 10);
      stScore.textContent = state.score;

      // Party shouts every 3rd hit matched to the living attacker's gender!
      if (state.keyCombo % 3 === 1 && attackerMember) {
        const maleShouts = ['hit1', 'hit2', 'hit3'];
        const femaleShouts = ['fhit1', 'fhit2', 'fhit3'];
        if (attackerMember.hero.gender === 'm') {
          playHeroVoice(maleShouts[Math.floor(state.keyCombo / 3) % maleShouts.length], 400);
        } else {
          playHeroVoice(femaleShouts[Math.floor(state.keyCombo / 3) % femaleShouts.length], 400);
        }
      }

      typingInput.value = state.typedRomaji;
      renderTypingSlots();

      if (state.typedRomaji === matchedCand) {
        completeTypingVictory();
      }
    } else {
      // Typo! Buzz + red shake + shave 0.8s off Time gauge (no backspace needed!)
      state.typosThisWord += 1;
      state.totalKeysMiss += 1;
      state.keyCombo = 0;
      if (!state.tgaugeFrozen) {
        state.timeLeft = Math.max(0.2, state.timeLeft - 0.8);
        updateTgaugeUI();
      }
      RetroAudio.typo();
      typingSlots.classList.remove('typo-shake');
      void typingSlots.offsetWidth;
      typingSlots.classList.add('typo-shake');
      typingInput.value = state.typedRomaji;
      renderTypingSlots();
    }
  }

  const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const toRuby = s => escHtml(s).replace(/([一-鿿々]+)\[([^\]]+)\]/g, '<ruby>$1<rt>$2</rt></ruby>');
  const isEnglish = () => !!window.LegendLang && window.LegendLang.get() === 'en';

  // Example (with furigana), tip in the player's language, then the word is read aloud
  function showStudyNote(q) {
    fbExample.innerHTML = `<span class="fb-jp" lang="ja">${toRuby(q.exampleRuby || q.example)}</span><span class="fb-en">${escHtml(q.exampleEn)}</span>`;
    fbTip.textContent = `💡 ${isEnglish() && q.tipEn ? q.tipEn : q.tip}`;
    clearTimeout(state.sayTimer);
    state.sayTimer = setTimeout(() => {
      if (state.screen === 'battle' && state.phase === 'feedback') playPhraseAudio(q.audio, getSpeakText(q));
    }, 900);
  }

  // "umi（umi）" -> "umi", but keep "見ない（minai）"
  const answerLabel = q => (q.answer.replace(/\s+/g, '').toLowerCase() === q.romaji ? q.answer : `${q.answer}（${q.romaji}）`);

  // Enough time to read the example. The "next" button fills up; tap / Enter goes on at once.
  function scheduleNext(q) {
    clearAutoNext();
    if (state.paused) return;
    const ms = isRelaxed() ? Math.min(8500, 4000 + q.example.length * 110) : 2800;
    const curBattle = state.battleIdx;
    btnNextBattle.style.setProperty('--auto-ms', `${ms}ms`);
    btnNextBattle.classList.add('auto-next');
    state.autoNextTimer = setTimeout(() => {
      if (state.screen === 'battle' && state.phase === 'feedback' && state.battleIdx === curBattle) advanceBattle();
    }, ms);
  }

  function clearAutoNext() {
    btnNextBattle.classList.remove('auto-next');
    if (state.autoNextTimer) {
      clearTimeout(state.autoNextTimer);
      state.autoNextTimer = null;
    }
  }

  function completeTypingVictory() {
    if (state.phase !== 'choosing') return;
    state.phase = 'feedback';
    state.answeredAt = performance.now();

    const q = getActiveQ();
    const form = getActiveFormation(state.battleIdx);
    // Ensure the final typed letter is visibly rendered in golden slots & input!
    state.typedRomaji = state.activeTargetRomaji || q.romaji;
    typingInput.value = state.typedRomaji;
    renderTypingSlots();
    typingInput.disabled = true;

    const isPerfect = state.typosThisWord === 0;
    const speedBonus = isRelaxed() ? 0 : Math.round(state.timeLeft * 55);
    const atkFactor = getPartyAtkFactor();
    const hpDmg = Math.max(100, Math.round((isPerfect ? 120 : 100) * atkFactor));
    const dmg = Math.round((isPerfect ? 999 : 520 + Math.floor(Math.random() * 140)) * atkFactor);

    // Normal stages (oneShot) clear the whole squad in 1 answer; Bosses take targeted hits!
    const aliveBefore = getAliveEnemies();
    const target = getTargetEnemy();
    const hitTargets = form.oneShot ? aliveBefore : (target ? [target] : []);
    const killedThisHit = [];
    hitTargets.forEach(e => {
      e.hp = Math.max(0, e.hp - hpDmg);
      e.blink = 1.1;
      if (e.hp <= 0) killedThisHit.push(e);
    });
    const targetKilled = killedThisHit.length > 0;
    const formationCleared = getAliveEnemies().length === 0;
    updateEnemyHpUI();

    if (isPerfect) state.noMissStreak += 1;
    rewardStreak();
    addScore((isPerfect ? 320 : 180) + speedBonus + state.noMissStreak * 60);
    if (formationCleared) {
      state.defeated += 1;
      const expGain = (form.isBoss ? 120 : (state.enemyMaxHp >= 200 ? 80 : 55)) + (isPerfect ? 25 : 0);
      gainExp(expGain);
    }
    state.logs.push({ q, ok: true });

    state.heroDash = 1.0;
    state.slashProg = 0.01;
    state.slashUltimate = isPerfect || form.oneShot;
    state.slashTargets = hitTargets;
    RetroAudio.attackHit();
    if (isPerfect) playHeroVoice(state.battleIdx % 2 === 0 ? 'perfect' : 'fperfect', 0);
    triggerFlash('white-flash');
    triggerDamagePopup(isPerfect ? `PERFECT! ${dmg}` : `HIT! ${dmg}`, isPerfect ? 'crit' : 'enemy');
    hitTargets.forEach(e => {
      spawnParticles(e.cx, e.gy - e.h * 0.45, isPerfect ? ['#fde047', '#ffffff', '#38bdf8'] : ['#7dd3fc', '#ffffff'], form.oneShot ? 16 : 24);
    });

    if (killedThisHit.length > 0) {
      const battleIdAtHit = state.battleIdx;
      state.enemyDieTimer = setTimeout(() => {
        if (state.battleIdx === battleIdAtHit && state.phase === 'feedback') {
          killedThisHit.forEach(e => { if (e.hp <= 0) e.dying = true; });
        }
      }, 360);
    }

    let streakNote = '';
    if (isPerfect && state.noMissStreak === 2) streakNote = '（⚡全体必殺技が解放！）';
    else if (isPerfect && state.noMissStreak >= 3) streakNote = '（🔥全体守護獣召喚が解放！）';

    const dispWord = q.course === 'verb' ? q.answer : q.dict;
    const remCount = getAliveEnemies().length;
    fbHeadline.className = 'fb-headline';
    if (!formationCleared) {
      if (targetKilled && target) {
        fbHeadline.textContent = `⚔️ ${target.name}を撃破！「${dispWord}（${q.romaji}）」— 残り${remCount}体！${streakNote}`;
      } else if (target) {
        fbHeadline.textContent = `⚔️ ${target.name}に大ダメージ！「${dispWord}（${q.romaji}）」— 残HP ${target.hp}！${streakNote}`;
      }
    } else {
      fbHeadline.textContent = isPerfect
        ? `⚔️ PERFECT!! 「${dispWord}（${q.romaji}）」 敵部隊を殲滅！${streakNote}`
        : `⚔️ 撃破！ 「${dispWord}（${q.romaji}）」（ミス ${state.typosThisWord}回）`;
    }
    if (state.challenge) markChallenge(q, true);
    showStudyNote(q);

    updateStatusAndTacticalUI();
    btnReplayAudio.onclick = () => {
      clearAutoNext();
      playPhraseAudio(q.audio, getSpeakText(q));
    };
    const isLast = formationCleared && state.battleIdx >= totalBattles() - 1;
    btnNextBattle.textContent = !formationCleared ? '次の敵へ追撃 ▶︎' : (isLast ? '勝利リザルト ▶︎' : 'つぎのステージ ▶︎');
    if (state.challenge) btnNextBattle.textContent = challengeNextText();
    feedbackWin.classList.remove('hidden');

    scheduleNext(q);
  }

  const isRelaxed = () => state.relaxed && state.difficulty !== 'hard' && !state.challenge;
  const totalBattles = () => (state.challenge ? state.runQuestions.length : TOTAL_BATTLES);

  // byPlayer: the player tapped a pill. Map steps only switch normal / hard and keep the chosen pace.
  function setDifficulty(diff, byPlayer = false) {
    state.difficulty = diff === 'hard' ? 'hard' : 'normal';
    if (byPlayer && diff !== 'hard') { state.relaxed = diff === 'relaxed'; saveProgress(); }
    btnDiffRelaxed.classList.toggle('active', isRelaxed());
    if (btnDiffNormal) btnDiffNormal.classList.toggle('active', state.difficulty === 'normal' && !state.relaxed);
    if (btnDiffHard) btnDiffHard.classList.toggle('active', state.difficulty === 'hard');
  }

  function setCourse(course) {
    state.course = course;
    state.activeRoadmapStep = null;
    const worldMap = { hiragana: 'hiragana', katakana: 'katakana', verb: 'verb', kanji_read: 'kanji', kanji_pick: 'kanji', kanji_hard: 'kanji', ultra: 'typing' };
    if (worldMap[course]) state.activeRoadmapWorld = worldMap[course];
    courseButtons.forEach(b => b.classList.toggle('active', b.dataset.course === course));
    if (course === 'kanji_pick') {
      setPlayMode('choice', false);
    } else {
      setPlayMode(state.preferredPlayMode, false);
    }
    renderRoadmaps();
  }

  function getSpeakText(q) {
    return q.course === 'verb' ? q.answer : q.dict;
  }

  function getQuestionTier(q) {
    if (typeof q.tier === 'number') return q.tier;
    if (q.romaji.length >= 10) return 3;
    if (q.romaji.length >= 6) return 2;
    return 1;
  }

  function pickLevelScaledRun(source) {
    const t1 = shuffle(source.filter(q => getQuestionTier(q) === 1));
    const t2 = shuffle(source.filter(q => getQuestionTier(q) === 2));
    const t3 = shuffle(source.filter(q => getQuestionTier(q) === 3));
    const picked = [];
    const take = (...pools) => {
      for (const p of pools) {
        while (p.length) {
          const cand = p.pop();
          if (!picked.includes(cand)) return cand;
        }
      }
      return null;
    };

    // Scale 5-battle difficulty smoothly with player LV (HARD mode prioritizes Tier 3 & Tier 2!)
    let plan;
    if (state.difficulty === 'hard') {
      plan = [
        [t2,t3,t1],[t3,t2,t1],[t3,t2,t1],[t3,t2,t1],[t3,t2,t1]
      ];
    } else if (state.lv <= 1) {
      plan = [
        [t1,t2,t3],[t1,t2,t3],[t2,t1,t3],[t2,t3,t1],[t3,t2,t1]
      ];
    } else if (state.lv <= 3) {
      plan = [
        [t1,t2,t3],[t2,t1,t3],[t2,t3,t1],[t3,t2,t1],[t3,t2,t1]
      ];
    } else {
      plan = [
        [t2,t1,t3],[t2,t3,t1],[t3,t2,t1],[t3,t2,t1],[t3,t2,t1]
      ];
    }

    for (const pools of plan) {
      const q = take(...pools);
      if (q) picked.push(q);
    }
    return picked;
  }

  function startNewGame() {
    if (!state.allQuestions.length) return;
    RetroAudio.confirm();
    playHeroVoice('start', 0);
    const source = getStepQuestionPool();
    state.runQuestions = pickLevelScaledRun(source);
    state.runFormations = buildRunFormations();
    state.battleIdx = 0;
    initPartyMembers();
    state.score = 0;
    state.noMissStreak = 0;
    state.defeated = 0;
    state.keyCombo = 0;
    state.totalKeysHit = 0;
    state.totalKeysMiss = 0;
    state.items = state.difficulty === 'hard'
      ? { insight: 1, stop: 0 }
      : { insight: 2, stop: 1 };
    state.logs = [];
    flashOverlay.className = 'flash-overlay'; // no leftover hit flash from the last game
    battleStage.classList.remove('shake');
    switchScreen('battle');
    setPlayMode(state.playMode);
    loadBattle(0);
  }

  function loadBattle(idx, continueSameEnemy = false) {
    clearAutoNext();
    if (state.enemyDieTimer) {
      clearTimeout(state.enemyDieTimer);
      state.enemyDieTimer = null;
    }
    const form = getActiveFormation(idx);
    if (!continueSameEnemy) {
      state.enemies = form.enemies.map(e => ({
        ...e,
        hp: e.hp || 100,
        maxHp: e.hp || 100,
        blink: 0,
        fade: 1,
        dying: false
      }));
      state.currentQ = state.runQuestions[idx];
    } else {
      // Ensure already-dead enemies stay hidden on follow-up questions
      state.enemies.forEach(e => {
        if (e.hp <= 0) { e.dying = true; e.fade = 0; }
        e.blink = 0;
      });
      state.currentQ = pickExtraQuestion(state.currentQ ? state.currentQ.id : '');
    }
    const q = state.currentQ;
    state.battleIdx = idx;
    state.phase = 'choosing';
    // Scale Time gauge generously for long Tier 3 & Ultra typing phrases (HARD mode: 0.72x faster!)
    const baseTimeLimit = state.playMode === 'typing'
      ? Math.min(38.0, Math.max(14.0, 9.5 + q.romaji.length * 0.78))
      : TIME_LIMIT_CHOICE;
    state.timeLimit = state.difficulty === 'hard'
      ? Math.max(state.playMode === 'typing' ? 10.5 : 8.5, +(baseTimeLimit * 0.72).toFixed(1))
      : baseTimeLimit;
    if (state.challenge) state.timeLimit = state.playMode === 'typing' ? Math.max(20, 12 + q.romaji.length) : 20;
    state.timeLeft = state.timeLimit;
    state.tgaugeFrozen = isRelaxed(); // no countdown at all in the relaxed pace
    screenBattle.classList.toggle('relaxed', isRelaxed());
    btnStop.classList.toggle('hidden', isRelaxed() || state.difficulty === 'hard');
    clearTimeout(state.sayTimer);
    stopPhraseAudio();
    state.insightUsedThisTurn = false;
    state.enemyDying = false;
    state.enemyFade = 1;
    state.enemyBlink = 0;
    state.heroDash = 0;
    state.mageCast = 0;
    state.heroHurt = 0;
    state.slashProg = 0;
    state.slashUltimate = false;
    state.slashTargets = [];
    state.summonProg = 0;

    state.typedRomaji = '';
    state.activeTargetRomaji = q.romaji;
    state.typosThisWord = 0;

    battleStage.classList.toggle('midboss', !!form.isMidBoss);
    battleStage.classList.toggle('finalboss', !!form.isBoss);
    qStageBadge.classList.toggle('midboss', !!form.isMidBoss);
    qStageBadge.classList.toggle('finalboss', !!form.isBoss);

    updateEnemyHpUI();
    const bossIntroEl = document.getElementById('bossIntroOverlay');
    if (state.bossIntroTimer) {
      clearTimeout(state.bossIntroTimer);
      state.bossIntroTimer = null;
    }
    if (bossIntroEl) bossIntroEl.classList.add('hidden');
    state.introFreeze = 0;

    if (!continueSameEnemy) {
      const bgmMode = form.isBoss ? 'boss' : (form.isMidBoss ? 'midboss' : (state.difficulty === 'hard' ? 'hard' : 'normal'));
      RetroAudio.startBgm(bgmMode);
      if (form.isBoss || form.isMidBoss) {
        // 1) a dark "omen" line, 2) the WARNING banner, 3) the boss speaks — the timer waits for all of it
        const OMEN_MS = 1500, WARN_MS = 1450;
        state.introFreeze = (OMEN_MS + WARN_MS) / 1000 + 1.0;
        typingInput.value = '';
        if (bossIntroEl) {
          const kicker = document.getElementById('bossIntroKicker');
          const nameEl = document.getElementById('bossIntroName');
          const subEl = document.getElementById('bossIntroSub');
          bossIntroEl.className = 'boss-intro-overlay omen';
          if (kicker) kicker.textContent = '';
          if (nameEl) nameEl.textContent = form.omen || '……';
          if (subEl) subEl.textContent = '';
          void bossIntroEl.offsetWidth;
          state.bossIntroTimer = setTimeout(() => {
            RetroAudio.bossWarning(!!form.isBoss);
            triggerFlash(form.isBoss ? 'red-flash' : 'white-flash');
            triggerShake();
            bossIntroEl.className = 'boss-intro-overlay' + (form.isMidBoss ? ' midboss' : '');
            if (kicker) kicker.textContent = form.isBoss ? '🔥 WARNING!! FINAL BOSS' : '⚠️ WARNING!! MID-BOSS';
            if (nameEl) nameEl.textContent = form.bossTitle || form.label;
            if (subEl) subEl.textContent = form.isBoss ? '♪ FINAL BOSS BGM — 最後の決戦！ 連続正解で撃破せよ！' : '♪ BOSS BGM START — 強敵出現！';
            void bossIntroEl.offsetWidth;
            state.bossIntroTimer = setTimeout(() => {
              bossIntroEl.classList.add('hidden');
              if (form.bossLine) showBanner(form.bossLine);
              state.bossIntroTimer = null;
            }, WARN_MS);
          }, OMEN_MS);
        }
      }
    }

    const diffTag = state.difficulty === 'hard' ? '🔥 HARD ' : '';
    qStageBadge.textContent = form.isBoss
      ? `🔥 ${diffTag}FINAL ${idx + 1} / ${TOTAL_BATTLES}`
      : (form.isMidBoss ? `⚠️ ${diffTag}MID-BOSS ${idx + 1} / ${TOTAL_BATTLES}` : `${diffTag}BATTLE ${idx + 1} / ${TOTAL_BATTLES}`);
    if (state.challenge) qStageBadge.textContent = `🏆 ${idx + 1} / ${totalBattles()}`;
    if (!continueSameEnemy && idx === 0 && state.difficulty === 'hard') {
      showBanner('🔥 HARD MODE START!! 強敵部隊＆報酬×2！');
    }
    qEnemyName.textContent = form.label;
    qGroupBadge.textContent = q.group;
    qVerb.textContent = q.dict;
    if (q.course === 'hiragana' || q.course === 'katakana' || q.course === 'ultra') {
      qReading.textContent = `（${q.meaning}）`;
      qTarget.textContent = q.course === 'ultra' ? '【超上級ローマ字】' : '【ローマ字】';
    } else if (q.course === 'kanji_read' || q.course === 'kanji_hard') {
      qReading.textContent = `（${q.meaning}）`;
      qTarget.textContent = '【ひらがな】';
    } else if (q.course === 'kanji_pick') {
      qReading.textContent = `（${q.meaning}）`;
      qTarget.textContent = '【漢字】';
    } else {
      const VERB_FORM_LABELS = {
        'て形': 'て形 / Te-form',
        'ない形': 'ない形 / Not (Nai)',
        'た形': 'た形 / Past (Ta)',
        '可能形': '可能形 / Can'
      };
      qReading.textContent = `（${q.reading} / ${q.meaning}）`;
      qTarget.textContent = `【${VERB_FORM_LABELS[q.targetForm] || q.targetForm}】`;
    }

    tgaugeLabel.textContent = 'TIME';
    summonBanner.className = 'summon-banner';
    damagePopup.className = 'damage-popup';
    feedbackWin.classList.add('hidden');
    state.currentChoices = shuffle(q.choices);
    const numChoices = state.currentChoices.length;
    cmdGrid.classList.toggle('choices-3', numChoices === 3);

    cmdButtons.forEach((btn, i) => {
      if (i < numChoices) {
        btn.disabled = false;
        btn.className = 'rpg-cmd-btn';
        btn.querySelector('.cmd-text').textContent = state.currentChoices[i];
      } else {
        btn.disabled = true;
        btn.className = 'rpg-cmd-btn hidden';
        btn.querySelector('.cmd-text').textContent = '';
      }
    });
    setCursor(-1, false); // nothing selected until the player chooses
    // long questions / long answers get a more compact layout on small screens
    const longest = Math.max(...state.currentChoices.map(c => String(c).length));
    screenBattle.classList.toggle('long-choices', longest >= 14);
    cmdGrid.classList.toggle('wide-ans', numChoices === 3 && longest >= 6);
    // text width in "em" so the CSS can use the largest size that still fits on one line
    const emWidth = s => Array.from(String(s)).reduce((w, c) => w + (c.charCodeAt(0) < 128 ? 0.64 : 1), 0);
    screenBattle.style.setProperty('--q-em', Math.max(2, emWidth(q.dict)).toFixed(2));
    screenBattle.style.setProperty('--a-em', Math.max(2, ...state.currentChoices.map(emWidth)).toFixed(2));
    screenBattle.classList.toggle('long-ans', (q.romaji || '').length >= 14);
    screenBattle.classList.toggle('long-q', (q.dict + q.meaning).length >= 26);

    // Reset Typing Panel (always clear lingering typo-shake error border!)
    typingPanel.classList.remove('is-feedback');
    choiceNextCue.classList.add('hidden');
    cmdWin.classList.remove('is-choice-feedback');
    btnNextBattle.classList.remove('needs-action');
    typingSlots.classList.remove('typo-shake');
    typingInput.disabled = false;
    typingInput.value = '';
    typingInput.placeholder = (window.LegendLang && window.LegendLang.get() === 'en')
      ? 'Type in romaji… (e.g. tabete)'
      : 'ローマ字で入力… (例: tabete)';
    if (qActionVerb) {
      qActionVerb.textContent = state.playMode === 'typing' ? 'を打て！' : 'を選べ！';
    }
    typingHintTxt.textContent = `⌨️ ローマ字 ${q.romaji.length}文字で打て！（スペース不要・ひらがな・カタカナ＋EnterもOK）`;
    renderTypingSlots();
    if (state.playMode === 'typing') {
      setTimeout(() => typingInput.focus(), 40);
    }

    updateTgaugeUI();
    updateStatusAndTacticalUI();
  }

  function updateTgaugeUI() {
    const pct = Math.max(0, (state.timeLeft / state.timeLimit) * 100);
    tgaugeFill.style.width = `${pct}%`;
    tgaugeFill.classList.toggle('warn', !state.tgaugeFrozen && pct <= 45 && pct > 22);
    tgaugeFill.classList.toggle('danger', !state.tgaugeFrozen && pct <= 22);
    tgaugeSec.textContent = state.tgaugeFrozen ? 'STOP' : Math.max(0, state.timeLeft).toFixed(1);
  }

  // --- Item Handlers ---
  function useInsight() {
    if (state.phase !== 'choosing' || state.items.insight <= 0 || state.insightUsedThisTurn) return;
    const q = getActiveQ();
    state.items.insight -= 1;
    state.insightUsedThisTurn = true;
    state.mageCast = 1.0;
    RetroAudio.itemUse();
    playHeroVoice('finsight', 0);
    spawnParticles(710, 290, ['#38bdf8', '#fde047', '#ffffff'], 20, -140);

    if (state.playMode === 'typing') {
      renderTypingSlots();
      showBanner('🔮 魔法使いのヒント！ ローマ字のヒントが出現！');
      typingInput.focus();
    } else {
      const wrongIndices = [];
      state.currentChoices.forEach((c, i) => { if (c !== q.answer) wrongIndices.push(i); });
      const elimCount = state.currentChoices.length <= 3 ? 1 : 2;
      const toEliminate = shuffle(wrongIndices).slice(0, elimCount);
      toEliminate.forEach(i => {
        cmdButtons[i].classList.add('eliminated');
        cmdButtons[i].disabled = true;
      });
      showBanner(`🔮 魔法使いのヒント！ 誤答を${elimCount}つ見抜いた！`);
      setCursor(-1, false);
    }
    updateStatusAndTacticalUI();
  }

  function useStopClock() {
    if (state.phase !== 'choosing' || state.items.stop <= 0 || state.tgaugeFrozen) return;
    state.items.stop -= 1;
    state.tgaugeFrozen = true;
    state.mageCast = 1.0;
    tgaugeLabel.textContent = 'STOP ❄';
    RetroAudio.itemUse();
    playHeroVoice('fstop', 0);
    spawnParticles(710, 290, ['#7dd3fc', '#e0f2fe', '#ffffff'], 20, -120);
    showBanner('⏱️ 魔法使いのストップ！ 時間の流れが止まった！');
    updateTgaugeUI();
    updateStatusAndTacticalUI();
  }

  // --- Special Moves (Require No-Miss Streak!) ---
  function unleashSpecial(kind) {
    if (state.phase !== 'choosing') return;
    if (kind === 'limit' && state.noMissStreak < 2) return;
    if (kind === 'summon' && state.noMissStreak < 3) return;

    state.phase = 'feedback';
    typingInput.disabled = true;
    const q = getActiveQ();
    const form = getActiveFormation(state.battleIdx);

    cmdButtons.forEach((btn, i) => {
      btn.disabled = true;
      if (state.currentChoices[i] === q.answer) btn.classList.add('correct');
    });

    const hpDmg = kind === 'summon' ? 999 : 200;
    // AoE ALL-ENEMY SPECIAL ATTACK! Hits every alive enemy at once!
    const aliveBefore = getAliveEnemies();
    const killedThisHit = [];
    aliveBefore.forEach(e => {
      e.hp = Math.max(0, e.hp - hpDmg);
      e.blink = kind === 'summon' ? 1.4 : 1.1;
      if (e.hp <= 0) killedThisHit.push(e);
    });
    const formationCleared = getAliveEnemies().length === 0;
    updateEnemyHpUI();

    state.logs.push({ q, ok: true });
    if (formationCleared) {
      state.defeated += 1;
      gainExp(form.isBoss ? 120 : 70);
    }

    if (kind === 'summon') {
      state.noMissStreak = 0; // Consumes full 3-streak Summon gauge
      addScore(1200);
      state.mageCast = 1.4;
      state.summonProg = 0.01;
      RetroAudio.summonGuardian();
      playHeroVoice('summon', 0);
      triggerFlash('white-flash');
      triggerShake();
      showBanner('🔥 守護獣召喚：不死鳥 — 転生の炎（全体攻撃）!!');
      setTimeout(() => {
        triggerDamagePopup('9999 ALL!', 'crit');
        aliveBefore.forEach(e => {
          spawnParticles(e.cx, e.gy - e.h * 0.4, ['#fde047', '#fb923c', '#ef4444', '#ffffff'], 24);
        });
      }, 480);

      fbHeadline.className = 'fb-headline';
      fbHeadline.textContent = `🔥 守護獣「不死鳥」発動！ 正解「${q.answer}」— 敵全体9999ダメージで殲滅！`;
    } else {
      state.noMissStreak -= 2; // Consumes 2-streak Limit gauge
      addScore(750);
      state.heroDash = 1.0;
      state.slashProg = 0.01;
      state.slashUltimate = true;
      state.slashTargets = aliveBefore.slice();
      RetroAudio.limitSlash();
      playHeroVoice('limit', 0);
      triggerFlash('white-flash');
      triggerShake();
      showBanner('⚡ 必殺技：天穿斬り（全体攻撃）!!');
      triggerDamagePopup('3999 ALL!', 'crit');
      aliveBefore.forEach(e => {
        spawnParticles(e.cx, e.gy - e.h * 0.45, ['#7dd3fc', '#fde047', '#ffffff'], 22);
      });

      fbHeadline.className = 'fb-headline';
      fbHeadline.textContent = formationCleared
        ? `⚡ 天穿斬り炸裂！ 正解「${q.answer}」— 敵全体をまとめて一掃！`
        : `⚡ 天穿斬り炸裂！ 正解「${q.answer}」— 敵全体に200ダメージ！`;
    }

    if (killedThisHit.length > 0) {
      const battleIdAtHit = state.battleIdx;
      state.enemyDieTimer = setTimeout(() => {
        if (state.battleIdx === battleIdAtHit && state.phase === 'feedback') {
          killedThisHit.forEach(e => { if (e.hp <= 0) e.dying = true; });
        }
      }, kind === 'summon' ? 780 : 420);
    }

    if (state.challenge) markChallenge(q, true);
    showStudyNote(q);

    updateStatusAndTacticalUI();
    btnReplayAudio.onclick = () => {
      clearAutoNext();
      playPhraseAudio(q.audio, getSpeakText(q));
    };
    const isLast = formationCleared && state.battleIdx >= totalBattles() - 1;
    btnNextBattle.textContent = !formationCleared ? '追撃する ▶︎' : (isLast ? '勝利リザルト ▶︎' : 'つぎのステージ ▶︎');
    feedbackWin.classList.remove('hidden');

    scheduleNext(q);
  }

  // --- Standard Verb Command Attack ---
  function submitChoice(choiceIdx) {
    if (state.phase !== 'choosing') return;
    if (state.introFreeze > 0 && choiceIdx >= 0) return;
    if (choiceIdx >= 0 && cmdButtons[choiceIdx].disabled) return;
    state.phase = 'feedback';
    state.answeredAt = performance.now();
    typingInput.disabled = true;
    typingInput.value = '';
    typingSlots.classList.remove('typo-shake');

    const q = getActiveQ();
    const form = getActiveFormation(state.battleIdx);
    const chosen = choiceIdx >= 0 ? state.currentChoices[choiceIdx] : null;
    const isCorrect = chosen === q.answer;
    const isTimeout = choiceIdx < 0;

    cmdButtons.forEach((btn, i) => {
      btn.disabled = true;
      const txt = state.currentChoices[i];
      if (txt === q.answer) btn.classList.add('correct');
      else if (i === choiceIdx && !isCorrect) btn.classList.add('wrong');
    });

    state.logs.push({ q, ok: isCorrect });
    let formationCleared = false;

    if (isCorrect) {
      const speedBonus = isRelaxed() ? 0 : Math.round(state.timeLeft * 50);
      const isCrit = isRelaxed() ? state.noMissStreak >= 1 : state.timeLeft >= state.timeLimit * 0.65;
      const atkFactor = getPartyAtkFactor();
      const dmg = Math.round((isCrit ? 999 : 480 + Math.floor(Math.random() * 140)) * atkFactor);
      const hpDmg = Math.max(100, Math.round((isCrit ? 120 : 100) * atkFactor));

      // Normal stages (oneShot) clear the whole squad in 1 answer; Bosses take targeted hits!
      const aliveBefore = getAliveEnemies();
      const target = getTargetEnemy();
      const hitTargets = form.oneShot ? aliveBefore : (target ? [target] : []);
      const killedThisHit = [];
      hitTargets.forEach(e => {
        e.hp = Math.max(0, e.hp - hpDmg);
        e.blink = 1.0;
        if (e.hp <= 0) killedThisHit.push(e);
      });
      const targetKilled = killedThisHit.length > 0;
      formationCleared = getAliveEnemies().length === 0;
      updateEnemyHpUI();

      state.noMissStreak += 1;
      rewardStreak();
      addScore(200 + speedBonus + state.noMissStreak * 60);
      if (formationCleared) {
        state.defeated += 1;
        gainExp((form.isBoss ? 120 : 60) + (isCrit ? 20 : 0));
      }

      state.heroDash = 1.0;
      state.slashProg = 0.01;
      state.slashUltimate = form.oneShot;
      state.slashTargets = hitTargets;
      RetroAudio.attackHit();
      const livingParty = state.partyMembers.filter(m => !m.dead);
      const speaker = livingParty.length ? livingParty[(state.defeated + state.noMissStreak) % livingParty.length] : null;
      if (speaker) {
        const pool = speaker.hero.gender === 'f' ? ['fhit1', 'fhit2', 'fhit3'] : ['hit1', 'hit2', 'hit3'];
        playHeroVoice(pool[(state.battleIdx + state.noMissStreak) % pool.length], 200);
      }
      triggerFlash('white-flash');
      triggerDamagePopup(isCrit ? `CRIT! ${dmg}` : `${dmg}`, isCrit ? 'crit' : 'enemy');
      hitTargets.forEach(e => {
        spawnParticles(e.cx, e.gy - e.h * 0.45, isCrit ? ['#fde047', '#ffffff', '#38bdf8'] : ['#7dd3fc', '#ffffff'], form.oneShot ? 14 : 20);
      });

      if (killedThisHit.length > 0) {
        const battleIdAtHit = state.battleIdx;
        state.enemyDieTimer = setTimeout(() => {
          if (state.battleIdx === battleIdAtHit && state.phase === 'feedback') {
            killedThisHit.forEach(e => { if (e.hp <= 0) e.dying = true; });
          }
        }, 360);
      }

      let streakNote = '';
      if (state.noMissStreak === 2) streakNote = '（⚡全体必殺技が解放！）';
      else if (state.noMissStreak >= 3) streakNote = '（🔥全体守護獣召喚が解放！）';

      const remCount = getAliveEnemies().length;
      fbHeadline.className = 'fb-headline';
      if (!formationCleared) {
        fbHeadline.textContent = targetKilled && target
          ? `⚔️ ${target.name}を撃破！「${q.answer}」— 残り${remCount}体！${streakNote}`
          : `⚔️ 正解！「${q.answer}」— ${target ? target.name : '敵'}の残HP ${target ? target.hp : 0}！${streakNote}`;
      } else {
        fbHeadline.textContent = `⚔️ 正解！ 「${q.answer}」 — ${isCrit ? 'CRITICAL 殲滅!' : '部隊撃破！'}${streakNote}`;
      }
      showStudyNote(q);
    } else {
      // Pick one living party member to take the hit (front-row slightly more likely!)
      const alive = getAliveParty();
      let victim = alive[0];
      if (alive.length > 1) {
        const weights = alive.map(m => (m.slot === 0 ? 2 : 1));
        const totalW = weights.reduce((a, b) => a + b, 0);
        let r = Math.random() * totalW;
        for (let i = 0; i < alive.length; i++) {
          r -= weights[i];
          if (r <= 0) { victim = alive[i]; break; }
        }
      }
      const missDmg = state.challenge ? 0 : missDamageFor(form); // no game over in the challenge
      state.hp = Math.max(0, state.hp - missDmg);
      state.healStreak = 0;
      if (victim) victim.hurt = 1.0; // who flinches in the picture; the HP bar is shared
      if (state.hp <= 0) state.partyMembers.forEach(m => { m.dead = true; });

      state.noMissStreak = 0; // Miss resets no-miss Summon gauge!
      state.heroHurt = 1.0;
      RetroAudio.heroHurt();
      playHeroVoice(victim && victim.hero.gender === 'f' ? 'fhurt' : 'hurt', 0);
      triggerFlash('red-flash');
      triggerShake();
      triggerDamagePopup(state.challenge ? 'MISS' : `HP -${missDmg}`, 'hero');
      spawnParticles(655, 240, ['#f87171', '#fca5a5', '#ffffff'], 20);

      fbHeadline.className = 'fb-headline wrong';
      fbHeadline.textContent = isTimeout
        ? `⏰ TIME UP! ${missDmg}ダメージ！正解「${answerLabel(q)}」`
        : `💥 ミス！ ${missDmg}ダメージ！正解「${answerLabel(q)}」`;
      showStudyNote(q);

      // Clearly switch typing / choice area into "press Enter / tap to continue" state
      typingPanel.classList.add('is-feedback');
      typingHintTxt.textContent = isTimeout
        ? '⏰ 時間切れ！ Enterキー またはクリックで次へ'
        : '💥 ミス！ Enterキー またはクリックで次へ';
      typingInput.placeholder = (window.LegendLang && window.LegendLang.get() === 'en')
        ? 'Press Enter or click here to continue ▶︎'
        : 'Enterキー または ここをクリックで次へ ▶︎';

      choiceNextCue.textContent = isTimeout
        ? '⏰ 時間切れ！ タップ または Enter で次へ ▶︎'
        : '💥 ミス！ タップ または Enter で次へ ▶︎';
      if (state.playMode === 'choice') {
        choiceNextCue.classList.remove('hidden');
        cmdWin.classList.add('is-choice-feedback');
      }
    }

    if (state.challenge) markChallenge(q, isCorrect, isTimeout);
    updateStatusAndTacticalUI();
    btnReplayAudio.onclick = (ev) => {
      if (ev) ev.stopPropagation();
      clearAutoNext();
      playPhraseAudio(q.audio, getSpeakText(q));
    };

    const isGameOver = state.hp <= 0;
    const isLast = formationCleared && state.battleIdx >= totalBattles() - 1;
    btnNextBattle.textContent = isGameOver ? 'リザルトへ ▶︎' : (!formationCleared ? '次の敵へ追撃 ▶︎' : (isLast ? '勝利リザルト ▶︎' : 'つぎのステージ ▶︎'));
    if (state.challenge) btnNextBattle.textContent = challengeNextText();
    btnNextBattle.classList.toggle('needs-action', !isCorrect || isGameOver);
    feedbackWin.classList.remove('hidden');

    clearAutoNext();
    if (isCorrect && !isGameOver) scheduleNext(q);
  }

  // ---- weekly challenge (screens and ranking are in challenge.js) ----
  function challengeFormations() {
    const all = [].concat(...STAGE_VARIANTS);
    const list = [];
    for (let i = 0; i < window.LegendChallenge.TOTAL - 1; i++) list.push(all[i % all.length]);
    list.push(FORMATIONS[4]);
    // one answer = one enemy party, no boss intro, so that the pace is the same for everyone
    return list.map(f => ({ ...f, label: f.label, isBoss: false, isMidBoss: false, oneShot: true, enemies: f.enemies.map(e => ({ ...e, hp: 50 })) }));
  }

  function startChallenge({ level, mode, questions, goal, run }) {
    if (questions.length < window.LegendChallenge.TOTAL) return;
    RetroAudio.confirm();
    playHeroVoice('start', 0);
    state.challenge = { level, mode, goal, run, points: 0, correct: 0, logs: [], prevDifficulty: state.difficulty, prevMode: state.playMode };
    state.difficulty = 'normal';
    state.runQuestions = questions;
    state.runFormations = challengeFormations();
    initPartyMembers();
    state.noMissStreak = 0;
    state.defeated = 0;
    state.keyCombo = 0;
    state.logs = [];
    flashOverlay.className = 'flash-overlay';
    battleStage.classList.remove('shake');
    switchScreen('battle');
    setPlayMode(mode);
    loadBattle(0);
  }

  // 100 points for a correct answer + up to 50 for the time that is left
  function markChallenge(q, ok, isTimeout) {
    const c = state.challenge;
    const pts = ok ? 100 + Math.round(50 * Math.max(0, state.timeLeft) / state.timeLimit) : 0;
    c.points += pts;
    if (ok) c.correct += 1;
    c.logs.push({ q, ok, pts });
    fbHeadline.textContent = ok ? `⭕ 正解！「${answerLabel(q)}」 +${pts}点` : `${isTimeout ? '⏰ 時間切れ！' : '❌ ざんねん！'} 正解「${answerLabel(q)}」`;
  }

  const challengeNextText = () => (state.battleIdx >= totalBattles() - 1 ? '結果を見る ▶︎' : 'つぎの問題 ▶︎');

  // Back to the normal game settings; returns the finished run
  function leaveChallenge() {
    const c = state.challenge;
    state.challenge = null;
    state.difficulty = c.prevDifficulty;
    state.runFormations = [];
    setPlayMode(c.prevMode);
    return c;
  }

  function finishChallenge() {
    const { level, mode, goal, run, points, correct, logs } = leaveChallenge();
    const beat = window.LegendChallenge.finish({ level, mode, goal, run, points, correct, logs });
    RetroAudio.stopBgm();
    if (beat || correct >= 7) RetroAudio.victoryFanfare();
    else RetroAudio.startBgm('title');
  }

  function advanceBattle() {
    if (state.phase !== 'feedback') return;
    clearAutoNext();
    RetroAudio.confirm();
    if (state.challenge) {
      if (state.battleIdx >= totalBattles() - 1) finishChallenge();
      else loadBattle(state.battleIdx + 1);
    } else if (state.hp <= 0) {
      showResult();
    } else if (state.enemyHp > 0) {
      // Mid-Boss / Final Boss still standing! Launch follow-up question!
      loadBattle(state.battleIdx, true);
    } else if (state.battleIdx >= TOTAL_BATTLES - 1) {
      showFinale();
    } else {
      loadBattle(state.battleIdx + 1, false);
    }
  }

  function showFinale() {
    state.phase = 'finale';
    const el = document.getElementById('bossIntroOverlay');
    if (state.bossIntroTimer) { clearTimeout(state.bossIntroTimer); state.bossIntroTimer = null; }
    triggerFlash('white-flash');
    triggerShake();
    try { RetroAudio.levelUp(); } catch (e) { /* ignore */ }
    if (el) {
      el.className = 'boss-intro-overlay finale';
      document.getElementById('bossIntroKicker').textContent = 'LEGEND OF 「N」';
      document.getElementById('bossIntroName').textContent = 'CLEAR!!';
      document.getElementById('bossIntroSub').textContent = '終焉の紅蓮竜を倒した！ 世界に光がもどった。';
      void el.offsetWidth;
    }
    setTimeout(() => {
      if (el) el.classList.add('hidden');
      if (state.screen === 'battle') showResult();
    }, 3200);
  }

  function showResult() {
    const victory = state.hp > 0;
    switchScreen('result');

    resEyebrow.textContent = victory ? 'VICTORY FANFARE' : 'DEFEATED...';
    resTitle.textContent = victory ? 'ALL FORMATIONS DEFEATED!' : 'GAME OVER';
    resTitle.classList.toggle('gameover', !victory);

    let rank = 'C';
    if (victory && state.defeated === TOTAL_BATTLES && state.hp === state.maxHp) rank = 'S';
    else if (victory && state.defeated >= Math.max(1, TOTAL_BATTLES - 1)) rank = 'A';
    else if (victory && state.defeated >= Math.max(1, TOTAL_BATTLES - 2)) rank = 'B';

    // Track newly unlocked heroes before updating courseProgress!
    const unlockedBefore = new Set(getUnlockedHeroes().map(h => h.id));

    // Update World Adventure Roadmap progress for the played course!
    const cp = state.courseProgress[state.course] || { cleared: false, bestRank: '', bestStage: 0, clears: 0 };
    const reachedStage = victory ? TOTAL_BATTLES : Math.min(TOTAL_BATTLES, state.defeated);
    if (reachedStage > cp.bestStage) cp.bestStage = reachedStage;
    if (victory) {
      cp.cleared = true;
      cp.clears = (cp.clears || 0) + 1;
      if ((RANK_ORDER[rank] || 0) >= (RANK_ORDER[cp.bestRank] || 0)) {
        cp.bestRank = rank;
      }
      if (state.difficulty === 'hard') {
        cp.hardCleared = true;
        if ((RANK_ORDER[rank] || 0) >= (RANK_ORDER[cp.hardBestRank] || 0)) {
          cp.hardBestRank = rank;
        }
      }
    }
    state.courseProgress[state.course] = cp;

    // Also record progress on the active Roadmap step (if selected)
    const stepId = state.activeRoadmapStep;
    if (stepId && ROADMAP_STEP_BY_ID[stepId]) {
      const rp = state.roadmapProgress[stepId] || { cleared: false, bestRank: '', bestStage: 0 };
      if (reachedStage > rp.bestStage) rp.bestStage = reachedStage;
      if (victory) {
        rp.cleared = true;
        if ((RANK_ORDER[rank] || 0) >= (RANK_ORDER[rp.bestRank] || 0)) {
          rp.bestRank = rank;
        }
      }
      state.roadmapProgress[stepId] = rp;
    }

    saveProgress();
    renderRoadmaps(victory ? stepId : null);
    renderPartyPicker();

    const newlyUnlocked = getUnlockedHeroes().filter(h => !unlockedBefore.has(h.id));
    if (resUnlockBanner) {
      if (newlyUnlocked.length > 0) {
        const names = newlyUnlocked.map(h => h.name).join('・');
        resUnlockBanner.textContent = `🎉 NEW HERO UNLOCKED!!「${names}」がパーティ編成で選べるようになった！`;
        resUnlockBanner.classList.remove('hidden');
      } else {
        resUnlockBanner.classList.add('hidden');
      }
    }

    resRank.textContent = rank;
    resRank.className = rank === 'S' ? 'rank-s' : '';
    resScore.textContent = state.score;
    const totalTyped = state.totalKeysHit + state.totalKeysMiss;
    if (state.playMode === 'typing' && totalTyped > 0) {
      const acc = Math.round((state.totalKeysHit / totalTyped) * 100);
      resThirdLabel.textContent = 'ACCURACY';
      resDefeated.textContent = `${acc}%`;
    } else {
      resThirdLabel.textContent = 'DEFEATED';
      resDefeated.textContent = `${state.defeated} / ${TOTAL_BATTLES}`;
    }

    resReviewList.innerHTML = '';
    state.logs.forEach(({ q, ok }) => {
      const row = document.createElement('div');
      row.className = 'res-item';
      row.innerHTML = `
        <div class="res-item-main">
          <span class="res-mark ${ok ? 'ok' : 'ng'}">${ok ? '⭕' : '❌'}</span>
          <strong>${q.dict}</strong>
          <span>(${q.targetForm}) →</span>
          <strong style="color:#fde047;">${q.answer}</strong>
        </div>
        <button type="button" class="rpg-mini-btn" aria-label="再生">🔊</button>
      `;
      row.querySelector('button').onclick = () => playPhraseAudio(q.audio, getSpeakText(q));
      resReviewList.appendChild(row);
    });

    if (victory) RetroAudio.victoryFanfare();
    else RetroAudio.gameOver();
  }

  // =========================================================================
  // 7. CINEMATIC 16-BIT RENDER LOOP
  // =========================================================================
  let lastTs = 0;

  function drawCoverBg(ctx, img, W, H, tint) {
    if (img) {
      const ir = img.naturalWidth / img.naturalHeight;
      const cr = W / H;
      let dw = W, dh = H;
      if (ir > cr) { dh = H; dw = H * ir; }
      else { dw = W; dh = W / ir; }
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0f172a');
      g.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    if (tint) {
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function drawAmbientMotes(ctx, W, H, t, isBoss) {
    for (let i = 0; i < 16; i++) {
      const x = ((i * 89 + t * (isBoss ? 22 : 12)) % (W + 40)) - 20;
      const y = H - ((i * 53 + t * (isBoss ? 38 : 16)) % H);
      const a = 0.25 + 0.5 * Math.abs(Math.sin(t * 2.5 + i));
      ctx.fillStyle = isBoss ? `rgba(251, 146, 60, ${a})` : `rgba(186, 230, 253, ${a})`;
      ctx.fillRect(x, y, isBoss ? 3 : 2, isBoss ? 3 : 2);
    }
  }

  function renderTitleCanvas(t) {
    const W = titleCanvas.width;
    const H = titleCanvas.height;
    drawCoverBg(titleCtx, ASSETS.bgBoss || ASSETS.bgPlains, W, H, 'rgba(2, 6, 23, 0.22)');
    drawAmbientMotes(titleCtx, W, H, t, true);

    const bob = Math.sin(t * 3.2) * 4;
    drawGroundedShadow(titleCtx, 155, 212, 72, 14);
    drawFittedSprite(titleCtx, ASSETS.dragon, 155, 210 + bob, 162);

    drawGroundedShadow(titleCtx, 286, 216, 44, 10);
    drawFittedSprite(titleCtx, ASSETS.monFallenSeraph || ASSETS.skeleton, 286, 214 - bob * 0.6, 118);

    const h0 = HERO_BY_ID[state.party[0]] || HERO_ROSTER[0];
    const h1 = HERO_BY_ID[state.party[1]] || HERO_ROSTER[1];
    const h2 = HERO_BY_ID[state.party[2]] || HERO_ROSTER[2];

    drawGroundedShadow(titleCtx, 575, 198, 34, 8);
    drawFittedSprite(titleCtx, ASSETS[h1.id], 575, 198 - bob * 0.3, 94 * (h1.scale || 1));

    drawGroundedShadow(titleCtx, 445, 206, 36, 9);
    drawFittedSprite(titleCtx, ASSETS[h0.id], 445, 206 - bob * 0.5, 98 * (h0.scale || 1));

    drawGroundedShadow(titleCtx, 515, 222, 36, 9);
    drawFittedSprite(titleCtx, ASSETS[h2.id], 515, 222 - bob * 0.4, 92 * (h2.scale || 1));
  }

  function renderBattleCanvas(t, dt) {
    const W = battleCanvas.width;
    const H = battleCanvas.height;
    const form = getActiveFormation(state.battleIdx);

    drawCoverBg(battleCtx, ASSETS[form.bg], W, H, form.tint);
    drawAmbientMotes(battleCtx, W, H, t, form.isBoss);

    if (state.heroDash > 0) state.heroDash = Math.max(0, state.heroDash - dt * 2.4);
    for (let k = 0; k < 3; k++) {
      if (state.partyLunge[k] > 0) state.partyLunge[k] = Math.max(0, state.partyLunge[k] - dt * 5.2);
    }
    if (state.mageCast > 0) state.mageCast = Math.max(0, state.mageCast - dt * 1.8);
    if (state.heroHurt > 0) state.heroHurt = Math.max(0, state.heroHurt - dt * 2.2);
    if (state.enemyBlink > 0) state.enemyBlink = Math.max(0, state.enemyBlink - dt * 1.4);
    if (state.enemyDying && state.enemyFade > 0) {
      state.enemyFade = Math.max(0, state.enemyFade - dt * 2.1);
    }
    if (state.slashProg > 0) {
      state.slashProg += dt * 3.2;
      if (state.slashProg > 1) state.slashProg = 0;
    }
    if (state.summonProg > 0) {
      state.summonProg += dt * 0.65;
      if (state.summonProg > 1) state.summonProg = 0;
    }

    // Draw ALL Enemies Individually (each with its own HP, blink, fade & target arrow!)
    const activeTarget = state.phase === 'choosing' ? getTargetEnemy() : null;
    state.enemies.forEach((e, i) => {
      if (e.blink > 0) e.blink = Math.max(0, e.blink - dt * 1.4);
      if (e.dying && e.fade > 0) e.fade = Math.max(0, e.fade - dt * 2.3);
      if (e.fade <= 0.01) return;

      const bob = Math.sin(t * 3.1 + i * 1.4) * 3.5;
      const breathe = 1 + Math.sin(t * 3.1 + i * 1.4) * 0.025;
      const blinkSkip = e.blink > 0 && Math.floor(t * 28) % 2 === 0;

      // Pulsing boss aura ring under Mid-Boss & Final Boss!
      if ((form.isBoss || form.isMidBoss) && e.hp > 0) {
        const pulse = 0.65 + 0.35 * Math.sin(t * (form.isBoss ? 5.5 : 4.0) + i);
        battleCtx.save();
        battleCtx.globalAlpha = e.fade * pulse * 0.85;
        const rx = e.h * 0.48;
        const ry = 18;
        const grad = battleCtx.createRadialGradient(e.cx, e.gy + 2, 6, e.cx, e.gy + 2, rx);
        if (form.isBoss) {
          grad.addColorStop(0, 'rgba(253, 224, 71, 0.75)');
          grad.addColorStop(0.55, 'rgba(239, 68, 68, 0.55)');
          grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        } else {
          grad.addColorStop(0, 'rgba(233, 213, 255, 0.72)');
          grad.addColorStop(0.55, 'rgba(168, 85, 247, 0.5)');
          grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
        }
        battleCtx.fillStyle = grad;
        battleCtx.beginPath();
        battleCtx.ellipse(e.cx, e.gy + 2, rx, ry, 0, 0, Math.PI * 2);
        battleCtx.fill();
        battleCtx.strokeStyle = form.isBoss ? 'rgba(253, 224, 71, 0.7)' : 'rgba(216, 180, 254, 0.7)';
        battleCtx.lineWidth = 2;
        battleCtx.beginPath();
        battleCtx.ellipse(e.cx, e.gy + 2, rx * (0.72 + 0.1 * pulse), ry * 0.75, 0, 0, Math.PI * 2);
        battleCtx.stroke();
        battleCtx.restore();
      }

      drawGroundedShadow(battleCtx, e.cx, e.gy + 4, e.h * 0.42, 13);
      if (!blinkSkip) {
        drawFittedSprite(battleCtx, ASSETS[e.id], e.cx, e.gy + bob, e.h, {
          yOff: e.yOff,
          scaleY: breathe,
          alpha: e.fade,
          hitWhite: e.blink > 0.45
        });
      }

      // Draw retro golden target arrow ▼ above the currently targeted enemy!
      if (activeTarget === e && e.hp > 0) {
        const ay = e.gy - e.h + (e.yOff || 0) - 10 + Math.sin(t * 7.5) * 5;
        battleCtx.save();
        battleCtx.fillStyle = '#fde047';
        battleCtx.strokeStyle = '#0f172a';
        battleCtx.lineWidth = 3;
        battleCtx.shadowColor = '#f59e0b';
        battleCtx.shadowBlur = 10;
        battleCtx.beginPath();
        battleCtx.moveTo(e.cx, ay + 12);
        battleCtx.lineTo(e.cx - 10, ay);
        battleCtx.lineTo(e.cx + 10, ay);
        battleCtx.closePath();
        battleCtx.stroke();
        battleCtx.fill();
        battleCtx.restore();
      }

      // Draw mini HP bar under damaged or multi-hit enemies
      if (e.hp > 0 && (e.hp < e.maxHp || e.maxHp > 100)) {
        const bw = 66, bh = 6;
        const bx = e.cx - bw / 2, by = e.gy + 8;
        battleCtx.save();
        battleCtx.fillStyle = 'rgba(2, 6, 23, 0.85)';
        battleCtx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
        battleCtx.fillStyle = e.maxHp >= 200 ? '#f97316' : '#ef4444';
        battleCtx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), bh);
        battleCtx.restore();
      }
    });

    // Slash Effect on struck target(s) only (single enemy for normal, all alive for AoE!)
    if (state.slashProg > 0) {
      const targets = state.slashTargets.length ? state.slashTargets : [getTargetEnemy()].filter(Boolean);
      targets.forEach(e => {
        drawSlashArc(battleCtx, e.cx, e.gy - e.h * 0.45, state.slashProg, state.slashUltimate);
      });
    }

    // Classic retro RPG3-Hero Staggered Party Formation (Right Side — individual HP/KO fade!)
    const dashOffset = Math.sin(state.heroDash * Math.PI) * 160;
    const mageStep = Math.sin(Math.min(1, state.mageCast) * Math.PI) * 75;

    const lunge0 = Math.sin(state.partyLunge[0] * Math.PI);
    const lunge1 = Math.sin(state.partyLunge[1] * Math.PI);
    const lunge2 = Math.sin(state.partyLunge[2] * Math.PI);

    // Update per-member hurt flash & KO fade-out
    state.partyMembers.forEach(m => {
      if (m.hurt > 0) m.hurt = Math.max(0, m.hurt - dt * 2.2);
      if (m.dead && m.fade > 0) m.fade = Math.max(0, m.fade - dt * 2.1);
    });

    const m0 = state.partyMembers[0] || { hero: HERO_BY_ID[state.party[0]] || HERO_ROSTER[0], hurt: 0, fade: 1, dead: false };
    const m1 = state.partyMembers[1] || { hero: HERO_BY_ID[state.party[1]] || HERO_ROSTER[1], hurt: 0, fade: 1, dead: false };
    const m2 = state.partyMembers[2] || { hero: HERO_BY_ID[state.party[2]] || HERO_ROSTER[2], hurt: 0, fade: 1, dead: false };
    const h0 = m0.hero, h1 = m1.hero, h2 = m2.hero;

    const getHeroImg = (h, attacking) => {
      if (attacking && h.atkId && ASSETS[h.atkId]) return ASSETS[h.atkId];
      return ASSETS[h.id];
    };

    // 1. Back-Top: Slot ② (中衛)
    if (m1.fade > 0.01) {
      const mHurtOff = Math.sin(m1.hurt * Math.PI * 3) * 14;
      const mHurtWhite = m1.hurt > 0 && Math.floor(t * 24) % 2 === 0;
      const midAttacking = !m1.dead && (state.partyLunge[1] > 0.05 || (state.slashUltimate && state.heroDash > 0.05));
      const midCx = 742 - (state.slashUltimate ? dashOffset * 0.7 : 0) - lunge1 * 58 + mHurtOff;
      drawGroundedShadow(battleCtx, midCx, 274, 44 * m1.fade, 10 * m1.fade);
      drawFittedSprite(battleCtx, getHeroImg(h1, midAttacking), midCx, 272 - lunge1 * 6, (midAttacking ? 128 : 122) * (h1.scale || 1), {
        scaleY: 1 + Math.sin(t * 3.6 + 1) * 0.02,
        tilt: (midAttacking && !h1.atkId) ? -0.14 * Math.max(lunge1, 0.5) : 0,
        alpha: m1.fade,
        hitWhite: mHurtWhite
      });
    }

    // 2. Front-Middle: Slot ① (前衛・リーダー)
    if (m0.fade > 0.01) {
      const mHurtOff = Math.sin(m0.hurt * Math.PI * 3) * 14;
      const mHurtWhite = m0.hurt > 0 && Math.floor(t * 24) % 2 === 0;
      const frontAttacking = !m0.dead && (state.partyLunge[0] > 0.05 || state.heroDash > 0.05);
      const frontCx = 626 - (m0.dead ? 0 : dashOffset) - lunge0 * 64 + mHurtOff;
      drawGroundedShadow(battleCtx, frontCx, 306, 46 * m0.fade, 11 * m0.fade);
      drawFittedSprite(battleCtx, getHeroImg(h0, frontAttacking), frontCx, 304 - lunge0 * 8, (frontAttacking ? 132 : 128) * (h0.scale || 1), {
        scaleY: 1 + Math.sin(t * 4.2) * 0.022,
        tilt: (frontAttacking && !h0.atkId) ? -0.15 * Math.max(lunge0, Math.sin(state.heroDash * Math.PI)) : 0,
        alpha: m0.fade,
        hitWhite: mHurtWhite
      });
    }

    // 3. Back-Bottom: Slot ③ (後衛)
    if (m2.fade > 0.01) {
      const mHurtOff = Math.sin(m2.hurt * Math.PI * 3) * 14;
      const mHurtWhite = m2.hurt > 0 && Math.floor(t * 24) % 2 === 0;
      const backAttacking = !m2.dead && (state.partyLunge[2] > 0.05 || state.mageCast > 0.05);
      const backCx = 718 - (m2.dead ? 0 : mageStep) - lunge2 * 52 + mHurtOff;
      drawGroundedShadow(battleCtx, backCx, 336, 42 * m2.fade, 10 * m2.fade);
      drawFittedSprite(battleCtx, getHeroImg(h2, backAttacking), backCx, 334 - lunge2 * 6, (backAttacking ? 126 : 118) * (h2.scale || 1), {
        scaleY: 1 + Math.sin(t * 3.8 + 2) * 0.022,
        tilt: (backAttacking && !h2.atkId) ? -0.14 * Math.max(lunge2, 0.5) : 0,
        alpha: m2.fade,
        hitWhite: mHurtWhite
      });
    }

    // Summon Summon Cinematic Overlay!
    if (state.summonProg > 0) {
      drawGuardianOverlay(battleCtx, W, H, state.summonProg, t);
    }

    updateAndDrawQuickSlashes(battleCtx, dt);
    updateAndDrawParticles(battleCtx, dt);
    updateAndDrawFloatingNums(battleCtx, dt);
  }

  function tick(ts) {
    const dt = lastTs ? Math.min(0.1, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    const t = ts / 1000;

    if (state.screen === 'title') {
      renderTitleCanvas(t);
    } else if (state.screen === 'battle') {
      if (state.introFreeze > 0) {
        state.introFreeze = Math.max(0, state.introFreeze - dt);
      } else if (state.phase === 'choosing' && !state.tgaugeFrozen && !state.paused) {
        state.timeLeft -= dt;
        updateTgaugeUI();
        if (state.timeLeft <= 0) {
          state.timeLeft = 0;
          updateTgaugeUI();
          submitChoice(-1);
        }
      }
      renderBattleCanvas(t, dt);
    }
    requestAnimationFrame(tick);
  }

  // =========================================================================
  // 8. INPUT HANDLING (Keyboard + Mouse + Touch)
  // =========================================================================
  const isPhone = () => window.matchMedia('(max-width: 600px)').matches;
  // phones: the party window is folded to one line; tap to show EXP / summon / score details
  const statusWin = document.querySelector('.status-win');
  if (statusWin) {
    statusWin.setAttribute('role', 'button'); statusWin.setAttribute('tabindex', '0'); statusWin.setAttribute('aria-expanded', 'false');
    const toggleStatus = () => { const open = statusWin.classList.toggle('st-open'); statusWin.setAttribute('aria-expanded', String(open)); };
    statusWin.addEventListener('click', toggleStatus);
    statusWin.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); toggleStatus(); } });
  }
  typingInput.addEventListener('focus', () => { if (isPhone()) document.body.classList.add('kb-open'); setTimeout(() => window.scrollTo(0, 0), 60); });
  typingInput.addEventListener('blur', () => document.body.classList.remove('kb-open'));

  btnBgm.addEventListener('click', () => {
    const next = !RetroAudio.isBgmMuted();
    RetroAudio.setBgmMuted(next);
    btnBgm.textContent = next ? '🔇 BGM' : '🎵 BGM';
    btnBgm.classList.toggle('muted', next);
  });

  btnMute.addEventListener('click', () => {
    const next = !RetroAudio.isSfxMuted();
    RetroAudio.setSfxMuted(next);
    btnMute.textContent = next ? '🔇 SFX' : '🔊 SFX';
    btnMute.classList.toggle('muted', next);
    if (!next) RetroAudio.cursor();
  });

  btnStart.addEventListener('click', startNewGame);
  courseButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      RetroAudio.cursor();
      setCourse(btn.dataset.course);
    });
  });
  btnModeTyping.addEventListener('click', () => { RetroAudio.cursor(); setPlayMode('typing', true); });
  btnModeChoice.addEventListener('click', () => { RetroAudio.cursor(); setPlayMode('choice', true); });
  if (btnDiffNormal) btnDiffNormal.addEventListener('click', () => { RetroAudio.cursor(); setDifficulty('normal', true); });
  btnDiffRelaxed.addEventListener('click', () => { RetroAudio.cursor(); setDifficulty('relaxed', true); });
  if (btnDiffHard) btnDiffHard.addEventListener('click', () => { RetroAudio.cursor(); setDifficulty('hard', true); });

  partySlotTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      RetroAudio.cursor();
      state.activePartySlot = idx;
      renderPartyPicker();
    });
  });

  if (btnRandomParty) {
    btnRandomParty.addEventListener('click', () => {
      RetroAudio.cursor();
      state.party = shuffle(getUnlockedHeroes()).slice(0, 3).map(h => h.id);
      saveProgress();
      renderPartyPicker();
    });
  }
  btnSwitchModeInBattle.addEventListener('click', () => {
    RetroAudio.cursor();
    setPlayMode(state.playMode === 'typing' ? 'choice' : 'typing', true);
  });

  // Kana answers: hiragana, katakana (full or half width) and any mix of them are all the same answer
  const foldKana = s => String(s || '').normalize('NFKC').replace(/\s+/g, '')
    .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const isKanaAnswer = (val, q) => {
    const v = foldKana(val);
    return v !== '' && (v === foldKana(q.answer) || v === foldKana(q.answerKana));
  };

  // Confirming the Japanese keyboard's conversion with the right answer is enough
  typingInput.addEventListener('compositionend', () => setTimeout(() => {
    if (state.phase !== 'choosing' || state.playMode !== 'typing' || state.introFreeze > 0) return;
    const q = getActiveQ();
    if (q && isKanaAnswer(typingInput.value, q)) completeTypingVictory();
  }, 0));

  // Real-time typing input (supports both direct Romaji with/without spaces & Japanese IME Kana!)
  typingInput.addEventListener('input', (e) => {
    if (state.phase !== 'choosing' || state.playMode !== 'typing') return;
    if (state.introFreeze > 0) { typingInput.value = ''; return; }
    if (e.isComposing) return;
    const rawVal = typingInput.value;
    const q = getActiveQ();
    if (!q) return;

    // Direct Kana or Kanji match (if user typed with Japanese IME)
    if (isKanaAnswer(rawVal, q)) {
      completeTypingVictory();
      return;
    }
    // Kana still on the way (word by word): wait for the rest or for Enter, not a typo
    if (/[^\x00-\x7f]/.test(rawVal)) return;

    // Strip spaces automatically so pressing Space between words in Ultra mode never stalls!
    const val = rawVal.replace(/\s+/g, '');
    if (val !== rawVal) {
      typingInput.value = val;
    }

    // Allow Backspace / deletion cleanly (including clearing to empty string)
    if (val.length === 0) {
      state.typedRomaji = '';
      renderTypingSlots();
      return;
    }

    // ASCII Romaji live keystroke matching
    if (/^[a-zA-Z]+$/.test(val)) {
      if (val.length < state.typedRomaji.length) {
        state.typedRomaji = val.toLowerCase();
        renderTypingSlots();
      } else if (val.length > state.typedRomaji.length) {
        const added = val.slice(state.typedRomaji.length);
        for (const ch of added) {
          if (state.phase !== 'choosing') break;
          handleTypingChar(ch);
        }
      }
    }
  });

  typingInput.addEventListener('keydown', (e) => {
    if (state.phase !== 'choosing' || state.playMode !== 'typing') return;
    if (state.introFreeze > 0) { e.preventDefault(); return; }
    // Ignore Spacebar gracefully in Romaji typing mode (word gaps are visual)
    if (e.key === ' ' && !e.isComposing) {
      e.preventDefault();
      return;
    }
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      const val = typingInput.value.trim();
      const valNoSpace = val.normalize('NFKC').replace(/\s+/g, '').toLowerCase();
      const q = getActiveQ();
      if (!q) return;
      const cands = getRomajiCandidates(q);
      if (isKanaAnswer(val, q) || cands.includes(valNoSpace)) {
        completeTypingVictory();
      } else if (val.length > 0) {
        RetroAudio.typo();
        typingSlots.classList.remove('typo-shake');
        void typingSlots.offsetWidth;
        typingSlots.classList.add('typo-shake');
      }
    }
  });

  btnRetry.addEventListener('click', startNewGame);
  btnBackTitle.addEventListener('click', () => {
    clearAutoNext();
    RetroAudio.cursor();
    switchScreen('title');
    RetroAudio.startBgm('title');
  });

  if (btnHudTitle) {
    btnHudTitle.addEventListener('click', () => {
      clearAutoNext();
      if (state.enemyDieTimer) { clearTimeout(state.enemyDieTimer); state.enemyDieTimer = null; }
      if (state.challenge) { // give up: nothing is sent to the ranking
        leaveChallenge();
        RetroAudio.cursor();
        window.LegendChallenge.open();
        RetroAudio.startBgm('title');
        return;
      }
      const cp = state.courseProgress[state.course];
      if (cp && state.defeated > cp.bestStage) {
        cp.bestStage = Math.min(TOTAL_BATTLES, state.defeated);
      }
      if (state.activeRoadmapStep && ROADMAP_STEP_BY_ID[state.activeRoadmapStep]) {
        const rp = state.roadmapProgress[state.activeRoadmapStep] || { cleared: false, bestRank: '', bestStage: 0 };
        if (state.defeated > rp.bestStage) {
          rp.bestStage = Math.min(TOTAL_BATTLES, state.defeated);
          state.roadmapProgress[state.activeRoadmapStep] = rp;
        }
      }
      saveProgress();
      renderRoadmaps();
      RetroAudio.cursor();
      switchScreen('title');
      RetroAudio.startBgm('title');
    });
  }

  if (btnHudPause) {
    btnHudPause.addEventListener('click', () => {
      if (state.screen !== 'battle') return;
      state.paused = !state.paused;
      if (state.paused) clearAutoNext(); // the next question waits for a tap
      btnHudPause.textContent = state.paused ? '▶️ 再開' : '⏸️ 停止';
      tgaugeLabel.textContent = state.paused ? 'PAUSE' : (state.tgaugeFrozen ? 'STOP ❄' : 'TIME');
      RetroAudio.cursor();
      if (!state.paused && state.playMode === 'typing' && state.phase === 'choosing') {
        typingInput.focus();
      }
    });
  }

  // PRESS START: the first tap unlocks sound in the browser, so the title theme starts right away
  const pressStart = document.getElementById('pressStart');
  function closePressStart(withSound) {
    if (!pressStart || pressStart.classList.contains('hidden')) return;
    pressStart.classList.add('hidden');
    if (!withSound) {
      if (!RetroAudio.isBgmMuted()) btnBgm.click();
      if (!RetroAudio.isSfxMuted()) btnMute.click();
    } else {
      RetroAudio.startBgm('title');
      RetroAudio.confirm();
    }
  }
  if (pressStart) {
    document.getElementById('btnPressStart').addEventListener('click', () => closePressStart(true));
    document.getElementById('btnPressSilent').addEventListener('click', () => closePressStart(false));
    document.addEventListener('keydown', (e) => {
      if (!pressStart.classList.contains('hidden') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); closePressStart(true); }
    }, true);
  }

  // Start Title theme on first user click on the Title Screen (browser autoplay-safe)
  screenTitle.addEventListener('pointerdown', () => {
    if (state.screen === 'title') {
      RetroAudio.startBgm('title');
    }
  });
  btnNextBattle.addEventListener('click', (e) => {
    e.stopPropagation();
    advanceBattle();
  });
  feedbackWin.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('#btnReplayAudio')) return;
    if (state.screen === 'battle' && state.phase === 'feedback') advanceBattle();
  });
  typingPanel.addEventListener('click', () => {
    if (state.screen === 'battle' && state.phase === 'feedback') advanceBattle();
  });
  choiceNextCue.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.screen === 'battle' && state.phase === 'feedback') advanceBattle();
  });
  cmdWin.addEventListener('click', () => {
    if (performance.now() - state.answeredAt < 500) return; // a quick double tap must not skip the answer
    if (state.screen === 'battle' && state.phase === 'feedback' && state.playMode === 'choice') advanceBattle();
  });

  btnLimit.addEventListener('click', () => unleashSpecial('limit'));
  btnSummon.addEventListener('click', () => unleashSpecial('summon'));
  btnInsight.addEventListener('click', useInsight);
  btnStop.addEventListener('click', useStopClock);

  cmdButtons.forEach((btn, idx) => {
    btn.addEventListener('mouseenter', () => {
      const canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (canHover && state.phase === 'choosing' && !btn.disabled && state.cursorIdx !== idx) {
        setCursor(idx, true);
      }
    });
    btn.addEventListener('mouseleave', () => {
      if (state.phase === 'choosing' && state.cursorIdx === idx) {
        setCursor(-1, false);
      }
    });
    btn.addEventListener('click', (e) => {
      if (state.phase === 'choosing' && !btn.disabled) {
        e.stopPropagation(); // otherwise the same tap also counts as "next" and hides the answer
        setCursor(-1, false);
        submitChoice(idx);
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (state.screen === 'title' || state.screen === 'result') {
      if (e.key === 'Enter' || e.key === ' ') {
        // A button reached with the Tab key does its own job
        const el = document.activeElement;
        if (el && el.matches('button:focus-visible, a:focus-visible')) return;
        e.preventDefault();
        startNewGame();
      }
      return;
    }

    if (state.screen === 'battle') {
      if (state.phase === 'choosing') {
        if (state.playMode === 'typing') {
          // If user starts typing a-z anywhere on screen, route directly to typing engine!
          if (document.activeElement !== typingInput && /^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            typingInput.focus();
            handleTypingChar(e.key);
          }
          return;
        }
        const n = Math.max(1, state.currentChoices.length);
        if (/^[1-4]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const btn = cmdButtons[Number(e.key) - 1];
          if (!state.paused && Number(e.key) <= n && btn && !btn.disabled && !btn.classList.contains('hidden')) {
            e.preventDefault();
            submitChoice(Number(e.key) - 1);
          }
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setCursor(state.cursorIdx < 0 ? 0 : (state.cursorIdx + 1) % n, true);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setCursor(state.cursorIdx < 0 ? 0 : (state.cursorIdx - 1 + n) % n, true);
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          setCursor(state.cursorIdx < 0 ? 0 : (n === 3 ? (state.cursorIdx + (e.key === 'ArrowDown' ? 1 : -1) + n) % n : (state.cursorIdx + 2) % n), true);
        } else if (e.key === 'Enter' || e.key === ' ') {
          if (state.cursorIdx >= 0) {
            e.preventDefault();
            submitChoice(state.cursorIdx);
          }
        }
      } else if (state.phase === 'feedback') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (performance.now() - state.answeredAt > 350) advanceBattle();
        } else if (e.key.toLowerCase() === 'r') {
          e.preventDefault();
          btnReplayAudio.click();
        }
      }
    }
  });

  async function init() {
    loadProgress();
    setDifficulty('normal');
    // Auto-select 4-choice mode on mobile / touch screens for comfortable thumb play!
    const isMobile = window.matchMedia && window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
    setPlayMode(isMobile ? 'choice' : 'typing', true);
    renderPartyPicker();
    preloadAssets();
    try {
      const res = await fetch('data/questions.json?v=20261223e');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.allQuestions = await res.json();
    } catch (err) {
      console.error('Failed to load questions.json:', err);
      btnStart.disabled = true;
      btnStart.textContent = 'データ読み込みエラー';
    }
    window.LegendChallenge.init({
      questions: () => state.allQuestions,
      isMobile: () => isMobile,
      isOpen: () => state.screen === 'challenge',
      start: startChallenge,
      say: q => playPhraseAudio(q.audio, getSpeakText(q)),
      show: () => { if (state.screen === 'title') RetroAudio.cursor(); switchScreen('challenge'); },
      back: () => { RetroAudio.cursor(); switchScreen('title'); RetroAudio.startBgm('title'); }
    });
    requestAnimationFrame(tick);
  }

  init();
})();
