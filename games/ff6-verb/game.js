/* ==========================================================================
   VERB FANTASY VI — 16-Bit SNES Side-View Command Battle Engine
   Multi-Enemy Formations + No-Miss Esper Summon & Limit Break + Items + 16-bit BGM
   ========================================================================== */

(() => {
  'use strict';

  const TOTAL_BATTLES = 10;
  const MAX_HP = 100;
  const DAMAGE_PER_MISS = 25;
  const TIME_LIMIT_CHOICE = 12.0;
  const TIME_LIMIT_TYPING = 16.0;

  // 10-Stage FF6 Campaign Formations (Mid-Boss at Battle 5, Final Boss at Battle 10!)
  const FORMATIONS = [
    {
      label: 'CRYSTAL SLIME ×2（スライム部隊）',
      bg: 'bgPlains', tint: 'rgba(14, 165, 233, 0.06)', isBoss: false,
      enemies: [
        { id: 'slime', cx: 165, gy: 286, h: 100, yOff: 6 },
        { id: 'slime', cx: 285, gy: 322, h: 118, yOff: 8 }
      ]
    },
    {
      label: 'GOBLIN SCOUTS ×2（ゴブリン偵察隊）',
      bg: 'bgPlains', tint: 'rgba(15, 23, 42, 0.22)', isBoss: false,
      enemies: [
        { id: 'goblin', cx: 168, gy: 288, h: 136, yOff: 4 },
        { id: 'goblin', cx: 302, gy: 320, h: 146, yOff: 4 }
      ]
    },
    {
      label: 'GOBLIN SQUAD ×3（ゴブリン襲撃隊）',
      bg: 'bgPlains', tint: 'rgba(15, 23, 42, 0.30)', isBoss: false,
      enemies: [
        { id: 'goblin', cx: 145, gy: 278, h: 130, yOff: 4 },
        { id: 'slime',  cx: 235, gy: 324, h: 98,  yOff: 6 },
        { id: 'goblin', cx: 318, gy: 306, h: 142, yOff: 4 }
      ]
    },
    {
      label: 'DARK SKELETON ×2（暗黒騎士団）',
      bg: 'bgPlains', tint: 'rgba(49, 46, 129, 0.36)', isBoss: false,
      enemies: [
        { id: 'skeleton', cx: 162, gy: 288, h: 152, yOff: 2 },
        { id: 'skeleton', cx: 298, gy: 322, h: 164, yOff: 2 }
      ]
    },
    {
      label: 'MID-BOSS: MAGITEK KNIGHT（魔導アーマー将軍）',
      bg: 'bgBoss', tint: 'rgba(15, 23, 42, 0.18)', isBoss: false, maxHp: 200,
      enemies: [
        { id: 'orc',    cx: 185, gy: 312, h: 186, yOff: 0 },
        { id: 'goblin', cx: 322, gy: 326, h: 132, yOff: 4 }
      ]
    },
    {
      label: 'CRYSTAL SWARM ×3（深淵スライム群）',
      bg: 'bgBoss', tint: 'rgba(14, 165, 233, 0.16)', isBoss: false,
      enemies: [
        { id: 'slime', cx: 142, gy: 278, h: 96,  yOff: 6 },
        { id: 'slime', cx: 236, gy: 324, h: 112, yOff: 8 },
        { id: 'slime', cx: 326, gy: 298, h: 104, yOff: 6 }
      ]
    },
    {
      label: 'SKELETON & GOBLIN（魔城の伏兵）',
      bg: 'bgBoss', tint: 'rgba(49, 46, 129, 0.24)', isBoss: false,
      enemies: [
        { id: 'skeleton', cx: 165, gy: 294, h: 158, yOff: 2 },
        { id: 'goblin',   cx: 295, gy: 324, h: 140, yOff: 4 }
      ]
    },
    {
      label: 'DARK LEGION ×3（暗黒騎士連隊）',
      bg: 'bgBoss', tint: 'rgba(30, 27, 75, 0.30)', isBoss: false,
      enemies: [
        { id: 'skeleton', cx: 140, gy: 282, h: 144, yOff: 2 },
        { id: 'orc',      cx: 245, gy: 320, h: 166, yOff: 0 },
        { id: 'skeleton', cx: 338, gy: 304, h: 148, yOff: 2 }
      ]
    },
    {
      label: 'MAGITEK GUARD ×2（親衛魔導騎士）',
      bg: 'bgBoss', tint: 'rgba(127, 29, 29, 0.12)', isBoss: false, maxHp: 200,
      enemies: [
        { id: 'orc', cx: 168, gy: 296, h: 174, yOff: 0 },
        { id: 'orc', cx: 306, gy: 322, h: 184, yOff: 0 }
      ]
    },
    {
      label: 'FINAL BOSS: RED DRAGON ＋ 骸骨騎士（終焉の紅蓮竜）',
      bg: 'bgBoss', tint: 'rgba(127, 29, 29, 0.16)', isBoss: true, maxHp: 300,
      enemies: [
        { id: 'dragon',   cx: 198, gy: 314, h: 228, yOff: -12 },
        { id: 'skeleton', cx: 342, gy: 326, h: 136, yOff: 2 }
      ]
    }
  ];

  // =========================================================================
  // 1. ASSET LOADER (16-bit WebP Backgrounds, Monsters, Hero & Phoenix Esper)
  // =========================================================================
  const ASSETS = {};
  const ASSET_MANIFEST = {
    bgPlains:     'assets/bg-plains.webp',
    bgBoss:       'assets/bg-boss.webp',
    heroSword:    'assets/hero-sword.webp',
    heroSwordAtk: 'assets/hero-sword-atk.webp',
    hero:         'assets/hero.webp',
    heroAtk:      'assets/hero-atk.webp',
    heroMage:     'assets/hero-mage.webp',
    heroMageAtk:  'assets/hero-mage-atk.webp',
    slime:        'assets/slime.webp',
    goblin:       'assets/goblin.webp',
    skeleton:     'assets/skeleton.webp',
    orc:          'assets/orc.webp',
    dragon:       'assets/dragon.webp',
    esper:        'assets/esper.webp'
  };

  function preloadAssets() {
    Object.entries(ASSET_MANIFEST).forEach(([key, src]) => {
      const img = new Image();
      img.onload = () => { ASSETS[key] = img; };
      img.src = src;
    });
  }

  // =========================================================================
  // 2. RETRO 16-BIT AUDIO ENGINE (SFX + FF6-Style Driving Battle BGM Sequencer)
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
    // Frequencies in Hz (0 = rest)
    const NORMAL_BASS = [
      146.83, 146.83, 220.00, 146.83, 174.61, 146.83, 196.00, 146.83,
      116.54, 116.54, 174.61, 116.54, 130.81, 130.81, 196.00, 130.81,
      146.83, 146.83, 220.00, 146.83, 174.61, 196.00, 220.00, 174.61,
      130.81, 130.81, 196.00, 130.81, 110.00, 110.00, 130.81, 138.59
    ];
    const NORMAL_LEAD = [
      587.33, 0, 659.25, 698.46, 880.00, 0, 783.99, 698.46,
      659.25, 0, 587.33, 523.25, 587.33, 0, 0, 440.00,
      587.33, 0, 698.46, 880.00, 1046.50, 0, 932.33, 880.00,
      783.99, 0, 698.46, 659.25, 587.33, 0, 659.25, 0
    ];

    // --- Boss Battle BGM (E-minor intense 164 BPM) ---
    const BOSS_BASS = [
      164.81, 164.81, 196.00, 164.81, 174.61, 164.81, 196.00, 220.00,
      164.81, 164.81, 246.94, 220.00, 196.00, 174.61, 164.81, 146.83,
      130.81, 130.81, 164.81, 196.00, 146.83, 146.83, 174.61, 220.00,
      155.56, 155.56, 196.00, 233.08, 246.94, 0, 246.94, 246.94
    ];
    const BOSS_LEAD = [
      659.25, 698.46, 659.25, 0, 783.99, 0, 698.46, 659.25,
      987.77, 0, 880.00, 783.99, 698.46, 659.25, 587.33, 0,
      523.25, 0, 659.25, 783.99, 587.33, 0, 698.46, 880.00,
      932.33, 0, 880.00, 783.99, 987.77, 0, 1318.51, 0
    ];

    // --- Title Crystal Prelude Arpeggio (C major shimmering harp) ---
    const PRELUDE_NOTES = [
      261.63, 293.66, 329.63, 392.00, 523.25, 587.33, 659.25, 783.99,
      1046.50, 783.99, 659.25, 587.33, 523.25, 392.00, 329.63, 293.66,
      220.00, 246.94, 261.63, 329.63, 440.00, 493.88, 523.25, 659.25,
      880.00, 659.25, 523.25, 493.88, 440.00, 329.63, 261.63, 246.94
    ];

    function startSynthBgmLoop(mode) {
      if (bgmTimer) return;
      bgmStep = 0;
      if (mode === 'title') {
        bgmTimer = setInterval(() => {
          if (bgmMuted) return;
          const f = PRELUDE_NOTES[bgmStep % PRELUDE_NOTES.length];
          playTone(f, 0.36, 'triangle', 0.065, 0, null, true);
          playTone(f * 2, 0.18, 'sine', 0.022, 0.02, null, true);
          bgmStep++;
        }, 165);
        return;
      }
      const stepMs = mode === 'boss' ? 182 : 196;
      const bass = mode === 'boss' ? BOSS_BASS : NORMAL_BASS;
      const lead = mode === 'boss' ? BOSS_LEAD : NORMAL_LEAD;

      bgmTimer = setInterval(() => {
        if (bgmMuted) return;
        const i = bgmStep % bass.length;
        const bFreq = bass[i];
        const lFreq = lead[i];

        if (bFreq > 0) {
          playTone(bFreq, 0.14, 'triangle', 0.075, 0, null, true);
          playTone(bFreq * 0.5, 0.12, 'sawtooth', 0.025, 0, null, true);
        }
        if (lFreq > 0) {
          playTone(lFreq, 0.16, 'square', 0.042, 0, null, true);
        }
        if (i % 4 === 2) playNoise(0.055, 0.045, 0, true);
        else if (i % 2 === 1) playNoise(0.022, 0.018, 0, true);

        bgmStep++;
      }, stepMs);
    }

    function startBgm(mode = 'normal') {
      if (currentBgmMode === mode && (bgmTimer || bgmAudioEl)) return;
      stopBgm();
      currentBgmMode = mode;

      // Update visible HUD BGM tag so player always knows which track is playing!
      const tag = document.getElementById('hudBgmTag');
      if (tag) {
        tag.classList.remove('hidden');
        tag.classList.toggle('boss', mode === 'boss');
        tag.textContent = mode === 'boss' ? '🔥 BOSS BGM' : (mode === 'title' ? '💎 CRYSTAL BGM' : '♪ BATTLE BGM');
      }

      const mp3Path = mode === 'boss'
        ? 'audio/battle-boss.mp3'
        : (mode === 'title' ? 'audio/title-prelude.mp3' : 'audio/battle-normal.mp3');
      const el = new Audio(mp3Path);
      el.loop = true;
      el.volume = mode === 'title' ? 0.42 : 0.45;
      bgmAudioEl = el;

      let fellBack = false;
      const fallbackToSynth = () => {
        if (fellBack || currentBgmMode !== mode) return;
        fellBack = true;
        if (bgmAudioEl === el) bgmAudioEl = null;
        if (mode === 'boss') {
          startBgm('normal');
          currentBgmMode = 'boss';
          return;
        }
        startSynthBgmLoop(mode);
      };

      el.onerror = fallbackToSynth;
      if (!bgmMuted) {
        const p = el.play();
        if (p && typeof p.catch === 'function') p.catch(fallbackToSynth);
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
      const tag = document.getElementById('hudBgmTag');
      if (tag) tag.classList.add('hidden');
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
      esperSummon() {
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
    hit1:      'audio/voice-hit1.mp3',
    hit2:      'audio/voice-hit2.mp3',
    hit3:      'audio/voice-hit3.mp3',
    fhit1:     'audio/voice-f-hit1.mp3',
    fhit2:     'audio/voice-f-hit2.mp3',
    fhit3:     'audio/voice-f-hit3.mp3',
    fheal:     'audio/voice-f-heal.mp3',
    flibra:    'audio/voice-f-libra.mp3',
    fstop:     'audio/voice-f-stop.mp3',
    fperfect:  'audio/voice-f-perfect.mp3',
    start:     'audio/voice-start.mp3',
    perfect:   'audio/voice-perfect.mp3',
    limit:     'audio/voice-limit.mp3',
    esper:     'audio/voice-esper.mp3',
    hurt:      'audio/voice-hurt.mp3',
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
    a.volume = 0.92;
    a.play().catch(() => {});
  }

  function playPhraseAudio(audioPath, fallbackText) {
    if (RetroAudio.isSfxMuted()) return;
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
  // 4. PARTICLE, RAPID SLASH COMBO (FF6乱れ打ち風), MINI DAMAGE & ESPER FX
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

  function drawEsperSummonOverlay(ctx, W, H, prog, t) {
    // prog: 0 -> 1 over ~1.55s
    const fade = prog < 0.15 ? prog / 0.15 : (prog > 0.82 ? (1 - prog) / 0.18 : 1);
    ctx.save();
    // Cosmic dim
    ctx.fillStyle = `rgba(12, 4, 24, ${0.68 * fade})`;
    ctx.fillRect(0, 0, W, H);

    // Glowing rotating magic circle behind Esper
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

    // Soaring 16-bit Phoenix Esper sweeping across the battlefield!
    if (ASSETS.esper) {
      const ex = W * 0.72 - prog * (W * 0.56);
      const ey = H * 0.62 - Math.sin(prog * Math.PI) * 75;
      const eh = 245 + Math.sin(prog * Math.PI) * 35;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.shadowColor = '#fb923c';
      ctx.shadowBlur = 28;
      drawFittedSprite(ctx, ASSETS.esper, ex, ey + eh * 0.45, eh);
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
  const btnBgm         = $('btnBgm');
  const btnMute        = $('btnMute');
  const btnHudTitle    = $('btnHudTitle');
  const btnHudPause    = $('btnHudPause');
  const btnStart       = $('btnStart');
  const courseButtons  = Array.from(document.querySelectorAll('.course-pill'));
  const btnModeTyping  = $('btnModeTyping');
  const btnModeChoice  = $('btnModeChoice');
  const btnSwitchModeInBattle = $('btnSwitchModeInBattle');
  const typingPanel    = $('typingPanel');
  const typingHintTxt  = $('typingHintTxt');
  const typingCombo    = $('typingCombo');
  const typingSlots    = $('typingSlots');
  const typingInput    = $('typingInput');
  const cmdGrid        = $('cmdGrid');
  const btnRetry       = $('btnRetry');
  const btnBackTitle   = $('btnBackTitle');
  const btnReplayAudio = $('btnReplayAudio');
  const btnNextBattle  = $('btnNextBattle');

  const btnLimit       = $('btnLimit');
  const btnEsper       = $('btnEsper');
  const btnPotion      = $('btnPotion');
  const btnLibra       = $('btnLibra');
  const btnStop        = $('btnStop');
  const cntPotion      = $('cntPotion');
  const cntLibra       = $('cntLibra');
  const cntStop        = $('cntStop');

  const titleCanvas  = $('titleCanvas');
  const titleCtx     = titleCanvas.getContext('2d');
  const battleCanvas = $('battleCanvas');
  const battleCtx    = battleCanvas.getContext('2d');

  const battleStage  = $('battleStage');
  const flashOverlay = $('flashOverlay');
  const esperBanner  = $('esperBanner');
  const damagePopup  = $('damagePopup');
  const enemyHpHud   = $('enemyHpHud');
  const enemyHpLabel = $('enemyHpLabel');
  const enemyHpVal   = $('enemyHpVal');
  const enemyHpFill  = $('enemyHpFill');
  const atbLabel     = $('atbLabel');
  const atbFill      = $('atbFill');
  const atbSec       = $('atbSec');

  const qStageBadge  = $('qStageBadge');
  const qEnemyName   = $('qEnemyName');
  const qGroupBadge  = $('qGroupBadge');
  const qVerb        = $('qVerb');
  const qReading     = $('qReading');
  const qTarget      = $('qTarget');

  const feedbackWin  = $('feedbackWin');
  const fbHeadline   = $('fbHeadline');
  const fbExample    = $('fbExample');
  const fbTip        = $('fbTip');
  const cmdButtons   = Array.from(document.querySelectorAll('#cmdGrid .ff-cmd-btn'));

  const titleSaveBadge = $('titleSaveBadge');
  const stJob        = $('stJob');
  const stLv         = $('stLv');
  const stHp         = $('stHp');
  const stMaxHp      = $('stMaxHp');
  const hpFill       = $('hpFill');
  const stExpTxt     = $('stExpTxt');
  const expFill      = $('expFill');
  const stScore      = $('stScore');
  const stEsperTxt   = $('stEsperTxt');
  const esperPips    = Array.from(document.querySelectorAll('#esperPips .pip'));

  const resEyebrow    = $('resEyebrow');
  const resTitle      = $('resTitle');
  const resRank       = $('resRank');
  const resScore      = $('resScore');
  const resThirdLabel = $('resThirdLabel');
  const resDefeated   = $('resDefeated');
  const resReviewList = $('resReviewList');

  const SAVE_KEY = 'ohayo_ff6_verb_save_v1';

  function getJobTitle(lv) {
    if (lv >= 11) return '伝説の勇者';
    if (lv >= 8)  return '幻獣召喚士';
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
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (typeof d.lv === 'number' && d.lv >= 1) state.lv = d.lv;
        if (typeof d.exp === 'number' && d.exp >= 0) state.exp = d.exp;
        if (typeof d.highScore === 'number' && d.highScore >= 0) state.highScore = d.highScore;
      }
    } catch (_) {}
    state.maxHp = getMaxHpForLv(state.lv);
    updateTitleSaveBadge();
  }

  function saveProgress() {
    if (state.score > state.highScore) state.highScore = state.score;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        lv: state.lv,
        exp: state.exp,
        highScore: state.highScore
      }));
    } catch (_) {}
    updateTitleSaveBadge();
  }

  function updateTitleSaveBadge() {
    if (!titleSaveBadge) return;
    titleSaveBadge.textContent = `LV ${state.lv} ${getJobTitle(state.lv)} ／ HIGH SCORE: ${state.highScore}`;
  }

  function gainExp(amount) {
    state.exp += amount;
    let leveledUp = false;
    while (state.exp >= getExpNeeded(state.lv)) {
      state.exp -= getExpNeeded(state.lv);
      state.lv += 1;
      leveledUp = true;
    }
    if (leveledUp) {
      state.maxHp = getMaxHpForLv(state.lv);
      state.hp = state.maxHp; // Full heal on Level Up!
      RetroAudio.levelUp();
      playHeroVoice('levelup', 0);
      spawnParticles(655, 290, ['#fde047', '#fef08a', '#38bdf8', '#ffffff'], 34, -220);
      showBanner(`⭐ LEVEL UP!! LV ${state.lv}「${getJobTitle(state.lv)}」（最大HP ${state.maxHp}＆全回復！）`);
    }
    saveProgress();
    return leveledUp;
  }

  const state = {
    screen: 'title',
    course: 'hiragana', // 'hiragana' | 'katakana' | 'verb'
    playMode: 'typing', // 'typing' | 'choice'
    allQuestions: [],
    runQuestions: [],
    battleIdx: 0,
    currentQ: null,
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
    timeLimit: TIME_LIMIT_TYPING,
    timeLeft: TIME_LIMIT_TYPING,
    paused: false,
    atbFrozen: false,
    libraUsedThisTurn: false,
    items: { potion: 2, libra: 2, stop: 1 },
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
    esperProg: 0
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
    state.screen = name;
    state.paused = false;
    screenTitle.classList.toggle('active', name === 'title');
    screenBattle.classList.toggle('active', name === 'battle');
    screenResult.classList.toggle('active', name === 'result');
    if (btnHudTitle) btnHudTitle.classList.toggle('hidden', name !== 'battle');
    if (btnHudPause) {
      btnHudPause.classList.toggle('hidden', name !== 'battle');
      btnHudPause.textContent = '⏸️ 停止';
    }
  }

  function showBanner(text) {
    esperBanner.className = 'esper-banner';
    esperBanner.textContent = text;
    void esperBanner.offsetWidth;
    esperBanner.classList.add('show');
  }

  function updateEnemyHpUI() {
    const form = FORMATIONS[state.battleIdx % FORMATIONS.length];
    if (!enemyHpHud) return;
    enemyHpHud.classList.toggle('boss', state.enemyMaxHp >= 200);
    enemyHpLabel.textContent = form.isBoss ? 'BOSS HP' : (state.enemyMaxHp >= 200 ? 'MID-BOSS HP' : 'ENEMY HP');
    enemyHpVal.textContent = `${Math.max(0, state.enemyHp)} / ${state.enemyMaxHp}`;
    enemyHpFill.style.width = `${Math.max(0, (state.enemyHp / state.enemyMaxHp) * 100)}%`;
  }

  function pickExtraQuestion(excludeId) {
    const pool = state.allQuestions.filter(q => (q.course || 'verb') === state.course && q.id !== excludeId);
    const list = pool.length ? pool : state.allQuestions;
    return list[Math.floor(Math.random() * list.length)];
  }

  function updateStatusAndTacticalUI() {
    stLv.textContent = state.lv;
    if (stJob) stJob.textContent = getJobTitle(state.lv);
    stHp.textContent = Math.max(0, state.hp);
    if (stMaxHp) stMaxHp.textContent = state.maxHp;
    const pct = Math.max(0, (state.hp / state.maxHp) * 100);
    hpFill.style.width = `${pct}%`;
    hpFill.classList.toggle('mid', pct <= 50 && pct > 25);
    hpFill.classList.toggle('low', pct <= 25);
    const need = getExpNeeded(state.lv);
    if (stExpTxt) stExpTxt.textContent = `${state.exp} / ${need}`;
    if (expFill) expFill.style.width = `${Math.min(100, (state.exp / need) * 100)}%`;
    stScore.textContent = state.score;

    const pipsVal = Math.min(3, state.noMissStreak);
    stEsperTxt.textContent = `${pipsVal} / 3`;
    esperPips.forEach((p, i) => p.classList.toggle('on', i < pipsVal));

    const choosing = state.phase === 'choosing';
    const limitReady = choosing && state.noMissStreak >= 2;
    const esperReady = choosing && state.noMissStreak >= 3;

    btnLimit.disabled = !limitReady;
    btnLimit.classList.toggle('ready', limitReady);
    btnEsper.disabled = !esperReady;
    btnEsper.classList.toggle('ready', esperReady);

    cntPotion.textContent = state.items.potion;
    cntLibra.textContent = state.items.libra;
    cntStop.textContent = state.items.stop;

    btnPotion.disabled = !choosing || state.items.potion <= 0 || state.hp >= state.maxHp;
    btnLibra.disabled = !choosing || state.items.libra <= 0 || state.libraUsedThisTurn;
    btnStop.disabled = !choosing || state.items.stop <= 0 || state.atbFrozen;
  }

  function setCursor(idx, playSfx = false) {
    state.cursorIdx = (idx + 4) % 4;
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
  function setPlayMode(mode) {
    state.playMode = mode === 'choice' ? 'choice' : 'typing';
    btnModeTyping.classList.toggle('active', state.playMode === 'typing');
    btnModeChoice.classList.toggle('active', state.playMode === 'choice');
    typingPanel.classList.toggle('hidden', state.playMode !== 'typing');
    cmdGrid.classList.toggle('hidden', state.playMode !== 'choice');
    btnSwitchModeInBattle.textContent = state.playMode === 'typing' ? '👆 4択へ' : '⌨️ タイピングへ';
    if (state.screen === 'battle' && state.phase === 'choosing' && state.playMode === 'typing') {
      typingInput.focus();
    }
  }

  function getRomajiCandidates(q) {
    const list = [q.romaji];
    if (Array.isArray(q.romajiAlt)) list.push(...q.romajiAlt);
    return list.map(s => s.toLowerCase());
  }

  function getActiveQ() {
    return state.currentQ || state.runQuestions[state.battleIdx];
  }

  function renderTypingSlots() {
    const q = getActiveQ();
    if (!q) return;
    const target = state.activeTargetRomaji || q.romaji;
    const typed = state.typedRomaji;
    const hintCount = state.libraUsedThisTurn ? Math.ceil(target.length * 0.55) : 0;

    const compact = target.length >= 12;
    typingSlots.innerHTML = '';
    for (let i = 0; i < target.length; i++) {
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
    const form = FORMATIONS[state.battleIdx % FORMATIONS.length];
    const nextStr = state.typedRomaji + ch.toLowerCase();
    const cands = getRomajiCandidates(q);
    const matchedCand = cands.find(c => c.startsWith(nextStr));

    if (matchedCand) {
      state.typedRomaji = nextStr;
      state.activeTargetRomaji = matchedCand;
      state.keyCombo += 1;
      state.totalKeysHit += 1;
      const isFever = state.keyCombo >= 15;
      RetroAudio.keyHit(state.keyCombo);

      // Direct FF6 rapid sword-slash combo on enemy + active party member lunges forward!
      const targetEnemy = form.enemies[state.keyCombo % form.enemies.length];
      const hitDmg = (isFever ? 220 : 85) + Math.floor(Math.random() * 55) + state.keyCombo * 3;
      const attackerSlot = (state.keyCombo - 1) % 3; // Rotate Sword -> Knight -> Mage
      state.partyLunge[attackerSlot] = 1.0;
      spawnQuickSlash(
        targetEnemy.cx,
        targetEnemy.gy - targetEnemy.h * 0.45,
        isFever,
        hitDmg,
        state.keyCombo
      );
      state.enemyBlink = Math.max(state.enemyBlink, 0.25);
      state.score += isFever ? 24 : 10;
      stScore.textContent = state.score;

      // Party shouts every 3rd hit (male adventurer + female heroines!)
      if (state.keyCombo % 3 === 1) {
        const maleShouts = ['hit1', 'hit2', 'hit3'];
        const femaleShouts = ['fhit1', 'fhit2', 'fhit3'];
        if (attackerSlot === 0) {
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
      // Typo! Buzz + red shake + shave 0.8s off ATB (no backspace needed!)
      state.typosThisWord += 1;
      state.totalKeysMiss += 1;
      state.keyCombo = 0;
      if (!state.atbFrozen) {
        state.timeLeft = Math.max(0.2, state.timeLeft - 0.8);
        updateAtbUI();
      }
      RetroAudio.typo();
      typingSlots.classList.remove('typo-shake');
      void typingSlots.offsetWidth;
      typingSlots.classList.add('typo-shake');
      typingInput.value = state.typedRomaji;
      renderTypingSlots();
    }
  }

  function clearAutoNext() {
    if (state.autoNextTimer) {
      clearTimeout(state.autoNextTimer);
      state.autoNextTimer = null;
    }
  }

  function completeTypingVictory() {
    if (state.phase !== 'choosing') return;
    state.phase = 'feedback';

    const q = getActiveQ();
    const form = FORMATIONS[state.battleIdx % FORMATIONS.length];
    // Ensure the final typed letter is visibly rendered in golden slots & input!
    state.typedRomaji = state.activeTargetRomaji || q.romaji;
    typingInput.value = state.typedRomaji;
    renderTypingSlots();
    typingInput.disabled = true;

    const isPerfect = state.typosThisWord === 0;
    const speedBonus = Math.round(state.timeLeft * 55);
    const hpDmg = isPerfect ? 120 : 100;
    const dmg = isPerfect ? 999 : 520 + Math.floor(Math.random() * 140);

    state.enemyHp = Math.max(0, state.enemyHp - hpDmg);
    const enemyKilled = state.enemyHp <= 0;
    updateEnemyHpUI();

    if (isPerfect) state.noMissStreak += 1;
    state.score += (isPerfect ? 320 : 180) + speedBonus + state.noMissStreak * 60;
    if (enemyKilled) {
      state.defeated += 1;
      const expGain = (form.isBoss ? 95 : (state.enemyMaxHp >= 200 ? 65 : 40)) + (isPerfect ? 25 : 0);
      gainExp(expGain);
    }
    state.logs.push({ q, ok: true });

    state.heroDash = 1.0;
    state.enemyBlink = 1.1;
    state.slashProg = 0.01;
    state.slashUltimate = isPerfect;
    RetroAudio.attackHit();
    if (isPerfect) playHeroVoice(state.battleIdx % 2 === 0 ? 'perfect' : 'fperfect', 0);
    triggerFlash('white-flash');
    triggerDamagePopup(isPerfect ? `PERFECT! ${dmg}` : `HIT! ${dmg}`, isPerfect ? 'crit' : 'enemy');
    form.enemies.forEach(e => {
      spawnParticles(e.cx, e.gy - e.h * 0.45, isPerfect ? ['#fde047', '#ffffff', '#38bdf8'] : ['#7dd3fc', '#ffffff'], 20);
    });

    if (enemyKilled) {
      const battleIdAtHit = state.battleIdx;
      state.enemyDieTimer = setTimeout(() => {
        if (state.battleIdx === battleIdAtHit && state.phase === 'feedback' && state.enemyHp <= 0) {
          state.enemyDying = true;
        }
      }, 380);
    }

    let streakNote = '';
    if (isPerfect && state.noMissStreak === 2) streakNote = '（⚡必殺技が解放！）';
    else if (isPerfect && state.noMissStreak >= 3) streakNote = '（🔥幻獣召喚が解放！）';

    const dispWord = q.course === 'verb' ? q.answer : q.dict;
    fbHeadline.className = 'fb-headline';
    if (!enemyKilled) {
      fbHeadline.textContent = `⚔️ 大ダメージ！「${dispWord}（${q.romaji}）」— 敵HP残り ${state.enemyHp}！追撃せよ！${streakNote}`;
    } else {
      fbHeadline.textContent = isPerfect
        ? `⚔️ PERFECT!! 「${dispWord}（${q.romaji}）」 ノーミス撃破！${streakNote}`
        : `⚔️ 撃破！ 「${dispWord}（${q.romaji}）」（ミス ${state.typosThisWord}回）`;
    }
    fbExample.textContent = `例文：${q.example}（${q.exampleEn}）`;
    fbTip.textContent = `💡 ${q.tip}`;

    setTimeout(() => playPhraseAudio(q.audio, getSpeakText(q)), 260);

    updateStatusAndTacticalUI();
    btnReplayAudio.onclick = () => {
      clearAutoNext();
      playPhraseAudio(q.audio, getSpeakText(q));
    };
    const isLast = enemyKilled && state.battleIdx >= TOTAL_BATTLES - 1;
    btnNextBattle.textContent = !enemyKilled ? '追撃する ▶' : (isLast ? '勝利リザルト ▶' : 'つぎの敵へ ▶');
    feedbackWin.classList.remove('hidden');

    // Smooth arcade auto-advance in Typing Mode (1.45s) so hands stay on keyboard!
    clearAutoNext();
    const curBattle = state.battleIdx;
    state.autoNextTimer = setTimeout(() => {
      if (state.screen === 'battle' && state.phase === 'feedback' && state.battleIdx === curBattle) {
        advanceBattle();
      }
    }, 1450);
  }

  function setCourse(course) {
    state.course = course;
    courseButtons.forEach(b => b.classList.toggle('active', b.dataset.course === course));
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

    // Scale 10-battle difficulty smoothly with player LV (escalating toward Mid-Boss 5 & Final Boss 10!)
    let plan;
    if (state.lv <= 1) {
      plan = [
        [t1,t2,t3],[t1,t2,t3],[t1,t2,t3],[t2,t1,t3],[t2,t1,t3],
        [t2,t1,t3],[t2,t3,t1],[t2,t3,t1],[t2,t3,t1],[t3,t2,t1]
      ];
    } else if (state.lv <= 3) {
      plan = [
        [t1,t2,t3],[t1,t2,t3],[t2,t1,t3],[t2,t1,t3],[t2,t3,t1],
        [t2,t3,t1],[t2,t3,t1],[t3,t2,t1],[t3,t2,t1],[t3,t2,t1]
      ];
    } else {
      plan = [
        [t2,t1,t3],[t2,t3,t1],[t2,t3,t1],[t3,t2,t1],[t3,t2,t1],
        [t2,t3,t1],[t3,t2,t1],[t3,t2,t1],[t3,t2,t1],[t3,t2,t1]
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
    const pool = state.allQuestions.filter(q => (q.course || 'verb') === state.course);
    const source = pool.length >= TOTAL_BATTLES ? pool : state.allQuestions;
    state.runQuestions = pickLevelScaledRun(source);
    state.battleIdx = 0;
    state.maxHp = getMaxHpForLv(state.lv);
    state.hp = state.maxHp;
    state.score = 0;
    state.noMissStreak = 0;
    state.defeated = 0;
    state.keyCombo = 0;
    state.totalKeysHit = 0;
    state.totalKeysMiss = 0;
    state.items = { potion: 2, libra: 2, stop: 1 };
    state.logs = [];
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
    const form = FORMATIONS[idx % FORMATIONS.length];
    if (!continueSameEnemy) {
      state.enemyMaxHp = form.maxHp || 100;
      state.enemyHp = state.enemyMaxHp;
      state.currentQ = state.runQuestions[idx];
    } else {
      state.currentQ = pickExtraQuestion(state.currentQ ? state.currentQ.id : '');
    }
    const q = state.currentQ;
    state.battleIdx = idx;
    state.phase = 'choosing';
    // Scale ATB generously for long Tier 3 & Ultra typing phrases (14s..38s)
    state.timeLimit = state.playMode === 'typing'
      ? Math.min(38.0, Math.max(14.0, 9.5 + q.romaji.length * 0.78))
      : TIME_LIMIT_CHOICE;
    state.timeLeft = state.timeLimit;
    state.atbFrozen = false;
    state.libraUsedThisTurn = false;
    state.enemyDying = false;
    state.enemyFade = 1;
    state.enemyBlink = 0;
    state.heroDash = 0;
    state.mageCast = 0;
    state.heroHurt = 0;
    state.slashProg = 0;
    state.slashUltimate = false;
    state.esperProg = 0;

    state.typedRomaji = '';
    state.activeTargetRomaji = q.romaji;
    state.typosThisWord = 0;

    if (!continueSameEnemy) {
      RetroAudio.startBgm(form.isBoss ? 'boss' : 'normal');
      if (form.isBoss) {
        showBanner('🔥 WARNING!! FINAL BOSS — ♪ BOSS BGM START!!');
      } else if (state.enemyMaxHp >= 200) {
        showBanner(`⚔️ 強敵出現！ HP ${state.enemyMaxHp} を削り切れ！`);
      }
    }
    updateEnemyHpUI();

    qStageBadge.textContent = `BATTLE ${idx + 1} / ${TOTAL_BATTLES}`;
    qEnemyName.textContent = form.label;
    qGroupBadge.textContent = q.group;
    qVerb.textContent = q.dict;
    if (q.course === 'hiragana' || q.course === 'katakana' || q.course === 'ultra') {
      qReading.textContent = `（${q.meaning}）`;
      qTarget.textContent = q.course === 'ultra' ? '【超上級ローマ字】' : '【ローマ字】';
    } else {
      qReading.textContent = `（${q.reading} / ${q.meaning}）`;
      qTarget.textContent = `【${q.targetForm}】`;
    }

    atbLabel.textContent = 'ATB';
    esperBanner.className = 'esper-banner';
    damagePopup.className = 'damage-popup';
    feedbackWin.classList.add('hidden');
    state.currentChoices = shuffle(q.choices);

    cmdButtons.forEach((btn, i) => {
      btn.disabled = false;
      btn.className = 'ff-cmd-btn';
      btn.querySelector('.cmd-text').textContent = state.currentChoices[i];
    });
    setCursor(0, false);

    // Reset Typing Panel
    typingInput.disabled = false;
    typingInput.value = '';
    typingHintTxt.textContent = `⌨️ ローマ字 ${q.romaji.length}文字で打て！（ひらがな＋EnterもOK）`;
    renderTypingSlots();
    if (state.playMode === 'typing') {
      setTimeout(() => typingInput.focus(), 40);
    }

    updateAtbUI();
    updateStatusAndTacticalUI();
  }

  function updateAtbUI() {
    const pct = Math.max(0, (state.timeLeft / state.timeLimit) * 100);
    atbFill.style.width = `${pct}%`;
    atbFill.classList.toggle('warn', !state.atbFrozen && pct <= 45 && pct > 22);
    atbFill.classList.toggle('danger', !state.atbFrozen && pct <= 22);
    atbSec.textContent = state.atbFrozen ? 'STOP' : Math.max(0, state.timeLeft).toFixed(1);
  }

  // --- Item Handlers ---
  function usePotion() {
    if (state.phase !== 'choosing' || state.items.potion <= 0 || state.hp >= state.maxHp) return;
    state.items.potion -= 1;
    const before = state.hp;
    state.hp = Math.min(state.maxHp, state.hp + 50);
    const healed = state.hp - before;
    RetroAudio.heal();
    playHeroVoice('fheal', 0);
    triggerDamagePopup(`+${healed}`, 'heal');
    spawnParticles(655, 250, ['#4ade80', '#bbf7d0', '#ffffff'], 24, -180);
    showBanner('🧪 ポーション！ HPが回復した！');
    updateStatusAndTacticalUI();
  }

  function useLibra() {
    if (state.phase !== 'choosing' || state.items.libra <= 0 || state.libraUsedThisTurn) return;
    const q = getActiveQ();
    state.items.libra -= 1;
    state.libraUsedThisTurn = true;
    state.mageCast = 1.0;
    RetroAudio.itemUse();
    playHeroVoice('flibra', 0);
    spawnParticles(710, 290, ['#38bdf8', '#fde047', '#ffffff'], 20, -140);

    if (state.playMode === 'typing') {
      renderTypingSlots();
      showBanner('🔮 黒魔道士のライブラ！ ローマ字のヒントが出現！');
      typingInput.focus();
    } else {
      const wrongIndices = [];
      state.currentChoices.forEach((c, i) => { if (c !== q.answer) wrongIndices.push(i); });
      const toEliminate = shuffle(wrongIndices).slice(0, 2);
      toEliminate.forEach(i => {
        cmdButtons[i].classList.add('eliminated');
        cmdButtons[i].disabled = true;
      });
      showBanner('🔮 黒魔道士のライブラ！ 誤答を2つ見抜いた！');
      const firstValid = cmdButtons.findIndex(b => !b.disabled);
      if (firstValid >= 0) setCursor(firstValid, false);
    }
    updateStatusAndTacticalUI();
  }

  function useStopClock() {
    if (state.phase !== 'choosing' || state.items.stop <= 0 || state.atbFrozen) return;
    state.items.stop -= 1;
    state.atbFrozen = true;
    state.mageCast = 1.0;
    atbLabel.textContent = 'STOP ❄';
    RetroAudio.itemUse();
    playHeroVoice('fstop', 0);
    spawnParticles(710, 290, ['#7dd3fc', '#e0f2fe', '#ffffff'], 20, -120);
    showBanner('⏱️ 黒魔道士のストップ！ 時間の流れが止まった！');
    updateAtbUI();
    updateStatusAndTacticalUI();
  }

  // --- Special Moves (Require No-Miss Streak!) ---
  function unleashSpecial(kind) {
    if (state.phase !== 'choosing') return;
    if (kind === 'limit' && state.noMissStreak < 2) return;
    if (kind === 'esper' && state.noMissStreak < 3) return;

    state.phase = 'feedback';
    typingInput.disabled = true;
    const q = getActiveQ();
    const form = FORMATIONS[state.battleIdx % FORMATIONS.length];

    cmdButtons.forEach((btn, i) => {
      btn.disabled = true;
      if (state.currentChoices[i] === q.answer) btn.classList.add('correct');
    });

    const hpDmg = kind === 'esper' ? 999 : 200;
    state.enemyHp = Math.max(0, state.enemyHp - hpDmg);
    const enemyKilled = state.enemyHp <= 0;
    updateEnemyHpUI();

    state.logs.push({ q, ok: true });
    if (enemyKilled) {
      state.defeated += 1;
      gainExp(form.isBoss ? 110 : 65);
    }

    if (kind === 'esper') {
      state.noMissStreak = 0; // Consumes full 3-streak Esper gauge
      state.score += 1200;
      state.mageCast = 1.4;
      state.esperProg = 0.01;
      state.enemyBlink = 1.4;
      RetroAudio.esperSummon();
      playHeroVoice('esper', 0);
      triggerFlash('white-flash');
      triggerShake();
      showBanner('🔥 幻獣召喚：フェニックス — 転生の炎!!');
      setTimeout(() => {
        triggerDamagePopup('9999 ALL!', 'crit');
        form.enemies.forEach(e => {
          spawnParticles(e.cx, e.gy - e.h * 0.4, ['#fde047', '#fb923c', '#ef4444', '#ffffff'], 24);
        });
      }, 480);

      fbHeadline.className = 'fb-headline';
      fbHeadline.textContent = `🔥 幻獣フェニックス発動！ 正解「${q.answer}」— 敵全体9999ダメージ！`;
    } else {
      state.noMissStreak -= 2; // Consumes 2-streak Limit gauge
      state.score += 750;
      state.heroDash = 1.0;
      state.enemyBlink = 1.1;
      state.slashProg = 0.01;
      state.slashUltimate = true;
      RetroAudio.limitSlash();
      playHeroVoice('limit', 0);
      triggerFlash('white-flash');
      triggerShake();
      showBanner('⚡ 必殺技：アルテマ斬り!!');
      triggerDamagePopup('3999 CRIT!', 'crit');
      form.enemies.forEach(e => {
        spawnParticles(e.cx, e.gy - e.h * 0.45, ['#7dd3fc', '#fde047', '#ffffff'], 22);
      });

      fbHeadline.className = 'fb-headline';
      fbHeadline.textContent = `⚡ アルテマ斬り炸裂！ 正解「${q.answer}」— 敵部隊を一掃！`;
    }

    if (enemyKilled) {
      const battleIdAtHit = state.battleIdx;
      state.enemyDieTimer = setTimeout(() => {
        if (state.battleIdx === battleIdAtHit && state.phase === 'feedback' && state.enemyHp <= 0) {
          state.enemyDying = true;
        }
      }, kind === 'esper' ? 780 : 420);
    }

    fbExample.textContent = `例文：${q.example}（${q.exampleEn}）`;
    fbTip.textContent = `💡 ${q.tip}`;
    setTimeout(() => playPhraseAudio(q.audio, getSpeakText(q)), kind === 'esper' ? 750 : 320);

    updateStatusAndTacticalUI();
    btnReplayAudio.onclick = () => {
      clearAutoNext();
      playPhraseAudio(q.audio, getSpeakText(q));
    };
    const isLast = state.battleIdx >= TOTAL_BATTLES - 1;
    btnNextBattle.textContent = isLast ? '勝利リザルト ▶' : 'つぎの敵へ ▶';
    feedbackWin.classList.remove('hidden');

    // Smooth arcade auto-advance in Typing Mode (1.45s) so hands stay on keyboard!
    clearAutoNext();
    const curBattle = state.battleIdx;
    state.autoNextTimer = setTimeout(() => {
      if (state.screen === 'battle' && state.phase === 'feedback' && state.battleIdx === curBattle) {
        advanceBattle();
      }
    }, 1450);
  }

  // --- Standard Verb Command Attack ---
  function submitChoice(choiceIdx) {
    if (state.phase !== 'choosing') return;
    if (choiceIdx >= 0 && cmdButtons[choiceIdx].disabled) return;
    state.phase = 'feedback';

    const q = getActiveQ();
    const form = FORMATIONS[state.battleIdx % FORMATIONS.length];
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
    let enemyKilled = false;

    if (isCorrect) {
      const speedBonus = Math.round(state.timeLeft * 50);
      const isCrit = state.timeLeft >= state.timeLimit * 0.65;
      const dmg = isCrit ? 999 : 480 + Math.floor(Math.random() * 140);
      const hpDmg = isCrit ? 120 : 100;
      state.enemyHp = Math.max(0, state.enemyHp - hpDmg);
      enemyKilled = state.enemyHp <= 0;
      updateEnemyHpUI();

      state.noMissStreak += 1;
      state.score += 200 + speedBonus + state.noMissStreak * 60;
      if (enemyKilled) {
        state.defeated += 1;
        gainExp((form.isBoss ? 90 : 40) + (isCrit ? 20 : 0));
      }

      state.heroDash = 1.0;
      state.enemyBlink = 1.0;
      state.slashProg = 0.01;
      state.slashUltimate = false;
      RetroAudio.attackHit();
      triggerFlash('white-flash');
      triggerDamagePopup(isCrit ? `CRIT! ${dmg}` : `${dmg}`, isCrit ? 'crit' : 'enemy');
      form.enemies.forEach(e => {
        spawnParticles(e.cx, e.gy - e.h * 0.45, isCrit ? ['#fde047', '#ffffff', '#38bdf8'] : ['#7dd3fc', '#ffffff'], 16);
      });

      if (enemyKilled) {
        const battleIdAtHit = state.battleIdx;
        state.enemyDieTimer = setTimeout(() => {
          if (state.battleIdx === battleIdAtHit && state.phase === 'feedback' && state.enemyHp <= 0) {
            state.enemyDying = true;
          }
        }, 380);
      }

      let streakNote = '';
      if (state.noMissStreak === 2) streakNote = '（⚡必殺技が解放！）';
      else if (state.noMissStreak >= 3) streakNote = '（🔥幻獣召喚が解放！）';

      fbHeadline.className = 'fb-headline';
      fbHeadline.textContent = `⚔️ 正解！ 「${q.answer}」 — ${isCrit ? 'CRITICAL HIT!' : '撃破！'}${streakNote}`;
      fbExample.textContent = `例文：${q.example}（${q.exampleEn}）`;
      fbTip.textContent = `💡 ${q.tip}`;

      setTimeout(() => playPhraseAudio(q.audio, getSpeakText(q)), 280);
    } else {
      state.hp = Math.max(0, state.hp - DAMAGE_PER_MISS);
      state.noMissStreak = 0; // Miss resets no-miss Esper gauge!
      state.heroHurt = 1.0;
      RetroAudio.heroHurt();
      playHeroVoice('hurt', 0);
      triggerFlash('red-flash');
      triggerShake();
      triggerDamagePopup(`-${DAMAGE_PER_MISS}`, 'hero');
      spawnParticles(655, 240, ['#f87171', '#fca5a5', '#ffffff'], 20);

      fbHeadline.className = 'fb-headline wrong';
      fbHeadline.textContent = isTimeout
        ? `⏰ TIME UP! 正解は「${q.answer}（${q.romaji}）」（ノーミス継続リセット）`
        : `💥 ミス！ 正解は「${q.answer}（${q.romaji}）」（ノーミス継続リセット）`;
      fbExample.textContent = `例文：${q.example}（${q.exampleEn}）`;
      fbTip.textContent = `💡 ${q.tip}`;
    }

    updateStatusAndTacticalUI();
    btnReplayAudio.onclick = () => playPhraseAudio(q.audio, getSpeakText(q));

    const isGameOver = state.hp <= 0;
    const isLast = state.battleIdx >= TOTAL_BATTLES - 1;
    btnNextBattle.textContent = isGameOver ? 'リザルトへ ▶' : (isLast ? '勝利リザルト ▶' : 'つぎの敵へ ▶');
    feedbackWin.classList.remove('hidden');
  }

  function advanceBattle() {
    if (state.phase !== 'feedback') return;
    clearAutoNext();
    RetroAudio.confirm();
    if (state.hp <= 0) {
      showResult();
    } else if (state.enemyHp > 0) {
      // Mid-Boss / Final Boss still standing! Launch follow-up question!
      loadBattle(state.battleIdx, true);
    } else if (state.battleIdx >= TOTAL_BATTLES - 1) {
      showResult();
    } else {
      loadBattle(state.battleIdx + 1, false);
    }
  }

  function showResult() {
    const victory = state.hp > 0;
    switchScreen('result');

    resEyebrow.textContent = victory ? 'VICTORY FANFARE' : 'DEFEATED...';
    resTitle.textContent = victory ? 'ALL FORMATIONS DEFEATED!' : 'GAME OVER';
    resTitle.classList.toggle('gameover', !victory);

    let rank = 'C';
    if (victory && state.defeated === TOTAL_BATTLES && state.hp === state.maxHp) rank = 'S';
    else if (victory && state.defeated >= 8) rank = 'A';
    else if (victory && state.defeated >= 6) rank = 'B';
    saveProgress();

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
        <button type="button" class="ff-mini-btn" aria-label="再生">🔊</button>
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
    drawGroundedShadow(titleCtx, 165, 212, 72, 14);
    drawFittedSprite(titleCtx, ASSETS.dragon, 165, 210 + bob, 165);

    drawGroundedShadow(titleCtx, 285, 216, 36, 9);
    drawFittedSprite(titleCtx, ASSETS.skeleton, 285, 214 - bob * 0.6, 102);

    drawGroundedShadow(titleCtx, 445, 206, 36, 9);
    drawFittedSprite(titleCtx, ASSETS.heroSword, 445, 206 - bob * 0.5, 96);

    drawGroundedShadow(titleCtx, 515, 222, 36, 9);
    drawFittedSprite(titleCtx, ASSETS.heroMage, 515, 222 - bob * 0.4, 92);

    drawGroundedShadow(titleCtx, 575, 198, 34, 8);
    drawFittedSprite(titleCtx, ASSETS.hero, 575, 198 - bob * 0.3, 94);
  }

  function renderBattleCanvas(t, dt) {
    const W = battleCanvas.width;
    const H = battleCanvas.height;
    const form = FORMATIONS[state.battleIdx % FORMATIONS.length];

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
    if (state.esperProg > 0) {
      state.esperProg += dt * 0.65;
      if (state.esperProg > 1) state.esperProg = 0;
    }

    // Draw ALL Enemies in Staggered FF6 Formation (Left side)
    if (state.enemyFade > 0.01) {
      const blinkSkip = state.enemyBlink > 0 && Math.floor(t * 28) % 2 === 0;
      form.enemies.forEach((e, i) => {
        const bob = Math.sin(t * 3.1 + i * 1.4) * 3.5;
        const breathe = 1 + Math.sin(t * 3.1 + i * 1.4) * 0.025;
        drawGroundedShadow(battleCtx, e.cx, e.gy + 4, e.h * 0.42, 13);
        if (!blinkSkip) {
          drawFittedSprite(battleCtx, ASSETS[e.id], e.cx, e.gy + bob, e.h, {
            yOff: e.yOff,
            scaleY: breathe,
            alpha: state.enemyFade,
            hitWhite: state.enemyBlink > 0.45
          });
        }
      });
    }

    // Slash Effect across formation
    if (state.slashProg > 0) {
      const targets = state.slashUltimate ? form.enemies : [form.enemies[form.enemies.length - 1]];
      targets.forEach(e => {
        drawSlashArc(battleCtx, e.cx, e.gy - e.h * 0.45, state.slashProg, state.slashUltimate);
      });
    }

    // Classic FF6 3-Hero Staggered Party Formation (Right Side!)
    const dashOffset = Math.sin(state.heroDash * Math.PI) * 160;
    const mageStep = Math.sin(Math.min(1, state.mageCast) * Math.PI) * 75;
    const hurtOffset = Math.sin(state.heroHurt * Math.PI * 3) * 14;
    const hurtWhite = state.heroHurt > 0 && Math.floor(t * 24) % 2 === 0;

    const lunge0 = Math.sin(state.partyLunge[0] * Math.PI);
    const lunge1 = Math.sin(state.partyLunge[1] * Math.PI);
    const lunge2 = Math.sin(state.partyLunge[2] * Math.PI);

    // 1. Back-Top: Mystic Knight (中衛) — switches to glowing rapier attack pose when lunging!
    const knightAttacking = state.partyLunge[1] > 0.05 || (state.slashUltimate && state.heroDash > 0.05);
    const knightCx = 742 - (state.slashUltimate ? dashOffset * 0.7 : 0) - lunge1 * 58 + hurtOffset;
    drawGroundedShadow(battleCtx, knightCx, 274, 44, 10);
    drawFittedSprite(battleCtx, knightAttacking ? (ASSETS.heroAtk || ASSETS.hero) : ASSETS.hero, knightCx, 272 - lunge1 * 6, knightAttacking ? 128 : 122, {
      scaleY: 1 + Math.sin(t * 3.6 + 1) * 0.02,
      hitWhite: hurtWhite
    });

    // 2. Front-Middle: Spiky-Haired Adventurer (主人公・前衛) — switches to sword-thrust pose when attacking!
    const swordAttacking = state.partyLunge[0] > 0.05 || state.heroDash > 0.05;
    const swordCx = 626 - dashOffset - lunge0 * 64 + hurtOffset;
    drawGroundedShadow(battleCtx, swordCx, 306, 46, 11);
    drawFittedSprite(battleCtx, swordAttacking ? (ASSETS.heroSwordAtk || ASSETS.heroSword) : ASSETS.heroSword, swordCx, 304 - lunge0 * 8, swordAttacking ? 132 : 128, {
      scaleY: 1 + Math.sin(t * 4.2) * 0.022,
      hitWhite: hurtWhite
    });

    // 3. Back-Bottom: Mystic Heroine (魔導ヒロイン・後衛) — switches to glowing crystal staff pose when casting/attacking!
    const mageAttacking = state.partyLunge[2] > 0.05 || state.mageCast > 0.05;
    const mageCx = 718 - mageStep - lunge2 * 52 + hurtOffset;
    drawGroundedShadow(battleCtx, mageCx, 336, 42, 10);
    drawFittedSprite(battleCtx, mageAttacking ? (ASSETS.heroMageAtk || ASSETS.heroMage) : ASSETS.heroMage, mageCx, 334 - lunge2 * 6, mageAttacking ? 126 : 118, {
      scaleY: 1 + Math.sin(t * 3.8 + 2) * 0.022,
      hitWhite: hurtWhite
    });

    // Esper Summon Cinematic Overlay!
    if (state.esperProg > 0) {
      drawEsperSummonOverlay(battleCtx, W, H, state.esperProg, t);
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
      if (state.phase === 'choosing' && !state.atbFrozen && !state.paused) {
        state.timeLeft -= dt;
        updateAtbUI();
        if (state.timeLeft <= 0) {
          state.timeLeft = 0;
          updateAtbUI();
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
  btnModeTyping.addEventListener('click', () => { RetroAudio.cursor(); setPlayMode('typing'); });
  btnModeChoice.addEventListener('click', () => { RetroAudio.cursor(); setPlayMode('choice'); });
  btnSwitchModeInBattle.addEventListener('click', () => {
    RetroAudio.cursor();
    setPlayMode(state.playMode === 'typing' ? 'choice' : 'typing');
  });

  // Real-time typing input (supports both direct Romaji & Japanese IME Kana!)
  typingInput.addEventListener('input', (e) => {
    if (state.phase !== 'choosing' || state.playMode !== 'typing') return;
    if (e.isComposing) return;
    const val = typingInput.value;
    const q = getActiveQ();
    if (!q) return;

    // Direct Kana or Kanji match (if user typed with Japanese IME)
    if (val === q.answer || val === q.answerKana) {
      completeTypingVictory();
      return;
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
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      const val = typingInput.value.trim();
      const q = getActiveQ();
      if (!q) return;
      const cands = getRomajiCandidates(q);
      if (val === q.answer || val === q.answerKana || cands.includes(val.toLowerCase())) {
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
      RetroAudio.cursor();
      switchScreen('title');
      RetroAudio.startBgm('title');
    });
  }

  if (btnHudPause) {
    btnHudPause.addEventListener('click', () => {
      if (state.screen !== 'battle') return;
      state.paused = !state.paused;
      btnHudPause.textContent = state.paused ? '▶️ 再開' : '⏸️ 停止';
      atbLabel.textContent = state.paused ? 'PAUSE' : (state.atbFrozen ? 'STOP ❄' : 'ATB');
      RetroAudio.cursor();
      if (!state.paused && state.playMode === 'typing' && state.phase === 'choosing') {
        typingInput.focus();
      }
    });
  }

  // Start Title Crystal Prelude on first user click on the Title Screen (browser autoplay-safe)
  screenTitle.addEventListener('pointerdown', () => {
    if (state.screen === 'title') {
      RetroAudio.startBgm('title');
    }
  });
  btnNextBattle.addEventListener('click', advanceBattle);

  btnLimit.addEventListener('click', () => unleashSpecial('limit'));
  btnEsper.addEventListener('click', () => unleashSpecial('esper'));
  btnPotion.addEventListener('click', usePotion);
  btnLibra.addEventListener('click', useLibra);
  btnStop.addEventListener('click', useStopClock);

  cmdButtons.forEach((btn, idx) => {
    btn.addEventListener('mouseenter', () => {
      if (state.phase === 'choosing' && !btn.disabled && state.cursorIdx !== idx) setCursor(idx, true);
    });
    btn.addEventListener('click', () => {
      if (state.phase === 'choosing' && !btn.disabled) {
        setCursor(idx, false);
        submitChoice(idx);
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (state.screen === 'title' || state.screen === 'result') {
      if (e.key === 'Enter' || e.key === ' ') {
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
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setCursor(state.cursorIdx % 2 === 0 ? state.cursorIdx + 1 : state.cursorIdx - 1, true);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setCursor(state.cursorIdx % 2 === 1 ? state.cursorIdx - 1 : state.cursorIdx + 1, true);
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          setCursor((state.cursorIdx + 2) % 4, true);
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          submitChoice(state.cursorIdx);
        }
      } else if (state.phase === 'feedback') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          advanceBattle();
        } else if (e.key.toLowerCase() === 'r') {
          e.preventDefault();
          btnReplayAudio.click();
        }
      }
    }
  });

  async function init() {
    loadProgress();
    preloadAssets();
    try {
      const res = await fetch('data/questions.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.allQuestions = await res.json();
    } catch (err) {
      console.error('Failed to load questions.json:', err);
      btnStart.disabled = true;
      btnStart.textContent = 'データ読み込みエラー';
    }
    requestAnimationFrame(tick);
  }

  init();
})();
