'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS (v17.1.0 HEROIC ANATOMY & NEW FRONTIERS EDITION)
   Core Configuration, Story Mode, 12 Game Modes, 5 Heroes, AI Strikers,
   3 Dino Mounts, Elemental Infusions, Multi-Part Titan Boss & Settings
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  R.VERSION = '17.1.0';
  R.W = 960;
  R.H = 540;

  R.Z_MIN = 318;
  R.Z_MAX = 508;
  R.Z_HIT_DEPTH = 30;
  R.GRAVITY = 2100;

  // #44 3 Save Slots (Slot 1 preserves legacy keys seamlessly; Slots 2 & 3 use rook_s2_ / rook_s3_)
  const GLOBAL_STORE_KEYS = {
    rook_dino_settings: 1,
    rook_dino_muted: 1,
    rook_dino_crt: 1,
    rook_dino_bgm: 1,
    rook_dino_sfx: 1,
    rook_dino_touch: 1,
    rook_v8_active_slot: 1
  };
  let activeSlot = 1;
  try {
    const savedSlot = parseInt(window.localStorage.getItem('rook_v8_active_slot') || '1', 10);
    if (savedSlot >= 1 && savedSlot <= 3) activeSlot = savedSlot;
  } catch (_) {}

  function slotKey(k) {
    if (activeSlot === 1 || GLOBAL_STORE_KEYS[k]) return k;
    return 'rook_s' + activeSlot + '_' + k;
  }

  R.store = {
    getSlot() {
      return activeSlot;
    },
    setSlot(s) {
      activeSlot = Math.max(1, Math.min(3, parseInt(s, 10) || 1));
      try {
        window.localStorage.setItem('rook_v8_active_slot', String(activeSlot));
      } catch (_) {}
      return activeSlot;
    },
    get(k, fallback) {
      try {
        const v = window.localStorage.getItem(slotKey(k));
        return v === null ? fallback : v;
      } catch (_) {
        return fallback;
      }
    },
    set(k, v) {
      try {
        window.localStorage.setItem(slotKey(k), String(v));
      } catch (_) {}
    },
    remove(k) {
      try {
        window.localStorage.removeItem(slotKey(k));
      } catch (_) {}
    }
  };

  // Serverless Friend Challenge URL Parser (?challenge=ROK-18500)
  R.Challenge = (() => {
    let target = null;
    try {
      const sp = new URLSearchParams(window.location.search);
      const raw = sp.get('challenge');
      if (raw) {
        const m = raw.trim().match(/^([A-Za-z0-9]{1,8})[-:_](\d{1,8})$/);
        if (m) {
          target = { name: m[1].toUpperCase(), score: parseInt(m[2], 10), beaten: false };
        }
      }
    } catch (_) {}
    return {
      get active() {
        return target;
      },
      buildUrl(name, score) {
        const clean = String(name || 'ROOK').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'ROOK';
        const base =
          window.location.origin && window.location.origin.startsWith('http')
            ? window.location.origin + window.location.pathname
            : 'https://kobitalha.github.io/rook-downtown/';
        return base + '?challenge=' + encodeURIComponent(clean + '-' + Math.floor(score));
      }
    };
  })();

  // 8 Unlockable Arcade Achievements / Medals
  R.MEDALS = [
    { id: 'first10', name: 'STREET CLEANER', desc: 'SCORE 10 KOS IN ONE RUN', color: '#38bdf8' },
    { id: 'combo8', name: 'COMBO MASTER', desc: 'LAND AN 8+ HIT COMBO', color: '#fde047' },
    { id: 'bosskill', name: 'BOSS SLAYER', desc: 'DEFEAT ANY STAGE BOSS', color: '#f97316' },
    { id: 'carwreck', name: 'CAR WRECKER', desc: '100% SMASH THE BONUS CAR', color: '#c084fc' },
    { id: 'dinorider', name: 'DINO TAMER', desc: 'RIDE A RAPTOR OR CALL TRICERATOPS', color: '#4ade80' },
    { id: 'parry', name: 'SHADOW COUNTER', desc: 'LAND A PERFECT DODGE SLOW-MO', color: '#22d3ee' },
    { id: 'overdrive', name: 'FULL OVERDRIVE', desc: 'ACTIVATE RAGE OVERDRIVE MODE', color: '#ef4444' },
    { id: 'maniac', name: 'MANIAC LEGEND', desc: 'DEFEAT A BOSS ON MANIAC', color: '#fbbf24' }
  ];

  R.Medals = {
    load() {
      try {
        const raw = R.store.get('rook_dino_medals', '[]');
        const arr = JSON.parse(raw);
        return Array.isArray(arr) ? arr : [];
      } catch (_) {
        return [];
      }
    },
    has(id) {
      return this.load().includes(id);
    },
    unlock(id) {
      const list = this.load();
      if (list.includes(id)) return null;
      const meta = R.MEDALS.find((m) => m.id === id);
      if (!meta) return null;
      list.push(id);
      R.store.set('rook_dino_medals', JSON.stringify(list));
      return meta;
    }
  };

  // #5 Combo Style Rank Tiers (D -> SSS)
  R.STYLE_RANKS = [
    { id: 'D', rank: 'D', name: 'D · DULL', label: 'DULL', min: 0, mult: 1.0, color: '#94a3b8' },
    { id: 'C', rank: 'C', name: 'C · COOL', label: 'COOL', min: 22, mult: 1.15, color: '#38bdf8' },
    { id: 'B', rank: 'B', name: 'B · BRUTAL', label: 'BRUTAL', min: 52, mult: 1.35, color: '#4ade80' },
    { id: 'A', rank: 'A', name: 'A · AWESOME', label: 'AWESOME', min: 92, mult: 1.55, color: '#facc15' },
    { id: 'S', rank: 'S', name: 'S · SAVAGE!', label: 'SAVAGE!', min: 145, mult: 1.8, color: '#f97316' },
    { id: 'SSS', rank: 'SSS', name: 'SSS · SUPREME!!', label: 'SUPREME!!', min: 215, mult: 2.0, color: '#f43f5e' }
  ];

  // #16 & #30 Unlockable Hero Color Skins + Custom Palette Editor Skin!
  R.SKIN_PRESETS = [
    { id: 'classic', name: 'CLASSIC', reqMedals: 0, color: '#fde047' },
    { id: 'neon', name: 'CYBER NEON', reqMedals: 2, color: '#22d3ee' },
    { id: 'gold', name: 'GOLD LEGEND', reqMedals: 5, color: '#facc15' },
    { id: 'custom', name: 'CUSTOM', reqMedals: 0, color: '#f472b6' }
  ];

  R.isSkinUnlocked = function (idx) {
    const sk = R.SKIN_PRESETS[idx] || R.SKIN_PRESETS[0];
    if (sk.reqMedals <= 0) return true;
    const count = R.Achievements ? R.Achievements.load().length : R.Medals.load().length;
    return count >= sk.reqMedals;
  };

  R.getHeroPalette = function (hero, skinIdx) {
    const base = hero.palette;
    const sk = R.SKIN_PRESETS[skinIdx || 0];
    if (!sk || sk.id === 'classic') return base;
    if (sk.id === 'custom' && R.CustomPalettes) {
      const cust = R.CustomPalettes.get(hero.id);
      if (cust) {
        return Object.assign({}, base, cust, {
          cap: base.cap ? cust.accent || cust.jacket || base.cap : null
        });
      }
      return base;
    }
    if (sk.id === 'neon') {
      return Object.assign({}, base, {
        jacket: '#7c3aed',
        jacketDark: '#4c1d95',
        jacketLight: '#c084fc',
        shirt: '#0f172a',
        pants: '#0284c7',
        boots: '#ec4899',
        accent: '#22d3ee',
        cap: base.cap ? '#22d3ee' : null
      });
    }
    return Object.assign({}, base, {
      jacket: '#f59e0b',
      jacketDark: '#b45309',
      jacketLight: '#fef08a',
      shirt: '#ffffff',
      pants: '#1e1b4b',
      boots: '#fde047',
      accent: '#fde047',
      cap: base.cap ? '#fde047' : null
    });
  };

  // #18 Serverless Daily Seeded Challenge (deterministic from UTC date)
  R.Daily = (() => {
    const today = new Date().toISOString().slice(0, 10);
    let h = 2166136261;
    for (let i = 0; i < today.length; i++) {
      h ^= today.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const seed = Math.abs(h);
    const mods = [
      { id: 'turbo', name: 'TURBO SPEED', desc: '1.35X SPEED & FAST BGM', speedMult: 1.35, dmgMult: 1.0, tempo: 1.15 },
      { id: 'weapons', name: 'WEAPONS RAIN', desc: 'EXTRA HEAVY WEAPONS', speedMult: 1.0, dmgMult: 1.15, tempo: 1.05 },
      { id: 'glass', name: 'GLASS CANNON', desc: '2X PLAYER & ENEMY DMG', speedMult: 1.1, dmgMult: 2.0, tempo: 1.12 },
      { id: 'dino', name: 'DINO CHAOS', desc: 'ALL-DINOSAUR SWARM!', speedMult: 1.08, dmgMult: 1.25, tempo: 1.1 }
    ];
    const mod = mods[seed % mods.length];
    return {
      date: today,
      dateKey: today,
      seed,
      heroIdx: seed % 3,
      mod
    };
  })();

  // #19 Persistent Career Statistics
  const DEFAULT_STATS = {
    totalKOs: 0,
    maxCombo: 0,
    totalDodges: 0,
    stagesCleared: 0,
    runs: 0,
    bestGrade: 'C',
    heroPicks: { ROOK: 0, JACK: 0, HANNA: 0, 'CYBER-ROOK': 0 }
  };

  const GRADE_ORDER = { C: 1, B: 2, A: 3, S: 4 };

  R.Stats = {
    load() {
      try {
        const raw = R.store.get('rook_dino_stats', null);
        if (!raw) return Object.assign({}, DEFAULT_STATS, { heroPicks: Object.assign({}, DEFAULT_STATS.heroPicks) });
        const d = JSON.parse(raw);
        return Object.assign({}, DEFAULT_STATS, d, { heroPicks: Object.assign({}, DEFAULT_STATS.heroPicks, d.heroPicks || {}) });
      } catch (_) {
        return Object.assign({}, DEFAULT_STATS, { heroPicks: Object.assign({}, DEFAULT_STATS.heroPicks) });
      }
    },
    save(st) {
      R.store.set('rook_dino_stats', JSON.stringify(st));
    },
    record(fn) {
      const st = this.load();
      fn(st);
      this.save(st);
      return st;
    },
    recordRun(heroName) {
      return this.record((st) => {
        st.runs = (st.runs || 0) + 1;
        if (heroName) st.heroPicks[heroName] = (st.heroPicks[heroName] || 0) + 1;
      });
    },
    recordCombo(combo) {
      if (!combo || combo <= 0) return;
      return this.record((st) => {
        if (combo > (st.maxCombo || 0)) st.maxCombo = combo;
      });
    },
    recordKO() {
      return this.record((st) => {
        st.totalKOs = (st.totalKOs || 0) + 1;
      });
    },
    recordDodge() {
      return this.record((st) => {
        st.totalDodges = (st.totalDodges || 0) + 1;
      });
    },
    recordStageClear(grade) {
      return this.record((st) => {
        st.stagesCleared = (st.stagesCleared || 0) + 1;
        if (grade && (GRADE_ORDER[grade] || 0) > (GRADE_ORDER[st.bestGrade] || 0)) {
          st.bestGrade = grade;
        }
      });
    }
  };

  // #8, #9, #20, #24, #26, #29 & #50 Customizable Settings, Shader Presets, Camera Zoom, Tips & Key Remapping
  const DEFAULT_SETTINGS = {
    touchScale: 1.0,
    touchOpacity: 0.88,
    screenShake: true,
    shakeIntensity: 1,
    gamepadButtons: { attack: 2, heavy: 1, jump: 0, special: 3, block: 4, dash: 5, lift: 6, rage: 7, taunt: 8, pause: 9, stance: 10, lockSwitch: 11, action: 12, striker: 13, confirm: 0, cancel: 1 },
    reducedFlash: false,
    autoCombo: false,
    showFps: false,
    lowQuality: 'auto',
    colorblind: false,
    cameraZoom: true,
    shader: 'cps2',
    tacticalTips: true,
    haptics: true,
    wakeLock: true,
    leftHanded: false,
    gameSpeed: 1,
    textScale: 1,
    toggleBlock: false,
    soundCaptions: false,
    difficulty: 'normal',
    keys: {
      attack: 'KeyJ',
      heavy: 'KeyU',
      block: 'KeyQ',
      jump: 'Space',
      special: 'KeyL',
      action: 'KeyE',
      rage: 'KeyR',
      taunt: 'KeyT',
      striker: 'KeyB'
    }
  };

  R.SHADERS = [
    { id: 'cps2', name: 'CPS-2 CRISP', desc: 'SHARP ARCADE PIXELS', color: '#fde047' },
    { id: 'crt', name: 'CRT SCANLINE', desc: 'CURVED PHOSPHOR SCANLINES', color: '#38bdf8' },
    { id: 'synthwave', name: 'SYNTHWAVE NEON', desc: 'MAGENTA-CYAN RETRO GLOW', color: '#f472b6' }
  ];

  R.Settings = (() => {
    let cur = null;
    function detectReducedMotion() {
      try {
        return !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (_) {
        return false;
      }
    }
    function load() {
      const base = Object.assign({}, DEFAULT_SETTINGS, {
        keys: Object.assign({}, DEFAULT_SETTINGS.keys),
        gamepadButtons: Object.assign({}, DEFAULT_SETTINGS.gamepadButtons)
      });
      try {
        const raw = R.store.get('rook_dino_settings', null);
        if (!raw) {
          if (detectReducedMotion()) {
            base.reducedFlash = true;
            base.cameraZoom = false;
            base.shakeIntensity = 0.35;
            base.autoReducedMotion = true;
          }
          return base;
        }
        const d = JSON.parse(raw);
        return Object.assign(base, d, {
          keys: Object.assign({}, DEFAULT_SETTINGS.keys, d.keys || {}),
          gamepadButtons: Object.assign({}, DEFAULT_SETTINGS.gamepadButtons, d.gamepadButtons || {})
        });
      } catch (_) {
        if (detectReducedMotion()) {
          base.reducedFlash = true;
          base.cameraZoom = false;
          base.shakeIntensity = 0.35;
        }
        return base;
      }
    }
    cur = load();
    return {
      get data() {
        return cur;
      },
      detectReducedMotion,
      reload() {
        cur = load();
        return cur;
      },
      save() {
        R.store.set('rook_dino_settings', JSON.stringify(cur));
      },
      set(key, val) {
        cur[key] = val;
        this.save();
      },
      findKeyConflicts() {
        const keys = cur.keys || DEFAULT_SETTINGS.keys;
        const seen = {};
        const conflicts = {};
        Object.keys(keys).forEach((act) => {
          const code = keys[act];
          if (seen[code]) {
            conflicts[act] = seen[code];
            conflicts[seen[code]] = act;
          } else {
            seen[code] = act;
          }
        });
        return conflicts;
      },
      setKey(action, code) {
        if (!cur.keys) cur.keys = Object.assign({}, DEFAULT_SETTINGS.keys);
        const conflicts = [];
        Object.keys(cur.keys).forEach((k) => {
          if (k !== action && cur.keys[k] === code) conflicts.push(k);
        });
        cur.keys[action] = code;
        this.save();
        return { conflicts, conflictWith: conflicts[0] || null };
      },
      reset() {
        cur = Object.assign({}, DEFAULT_SETTINGS, { keys: Object.assign({}, DEFAULT_SETTINGS.keys), gamepadButtons: Object.assign({}, DEFAULT_SETTINGS.gamepadButtons) });
        this.save();
      }
    };
  })();

  // #8 Colorblind-Safe Palette Helper (Okabe-Ito high-contrast palette when Colorblind Mode is ON)
  R.getUiColor = function (role) {
    const cb = !!(R.Settings && R.Settings.data && R.Settings.data.colorblind);
    if (cb) {
      const map = {
        hpHigh: '#56b4e9',
        hpMid: '#e69f00',
        hpLow: '#d55e00',
        enemyHp: '#d55e00',
        enemyHpBg: '#1c1917',
        stagger: '#f0e442',
        poison: '#cc79a7',
        burn: '#e69f00',
        freeze: '#56b4e9',
        shock: '#f0e442',
        danger: '#d55e00',
        safe: '#009e73'
      };
      return map[role] || '#f0e442';
    }
    const def = {
      hpHigh: '#4ade80',
      hpMid: '#facc15',
      hpLow: '#ef4444',
      enemyHp: '#f97316',
      enemyHpBg: '#27120a',
      stagger: '#38bdf8',
      poison: '#4ade80',
      burn: '#f97316',
      freeze: '#67e8f9',
      shock: '#fde047',
      danger: '#ef4444',
      safe: '#4ade80'
    };
    return def[role] || '#fde047';
  };

  // v16.0.0 4 Balanced Difficulty Presets (persisted in R.Settings + save)
  R.DIFFICULTIES = [
    { id: 'easy', name: 'EASY', enemyHp: 0.75, enemyDmg: 0.65, aggression: 0.78, maxAttackers: 1, spawnMult: 0.85, lives: 5, scoreMult: 0.85, goldMult: 1.0, exGainMult: 1.2, heroDmgMult: 1.1, color: '#4ade80' },
    { id: 'normal', name: 'NORMAL', enemyHp: 1.0, enemyDmg: 0.95, aggression: 1.0, maxAttackers: 2, spawnMult: 1.0, lives: 3, scoreMult: 1.0, goldMult: 1.0, exGainMult: 1.05, heroDmgMult: 1.0, color: '#38bdf8' },
    { id: 'hard', name: 'HARD', enemyHp: 1.25, enemyDmg: 1.25, aggression: 1.22, maxAttackers: 3, spawnMult: 1.15, lives: 3, scoreMult: 1.35, goldMult: 1.25, exGainMult: 1.18, heroDmgMult: 1.06, color: '#ef4444' },
    { id: 'arcade', name: 'ARCADE', enemyHp: 1.12, enemyDmg: 1.15, aggression: 1.12, maxAttackers: 2, spawnMult: 1.1, lives: 3, scoreMult: 1.25, goldMult: 1.15, exGainMult: 1.0, heroDmgMult: 1.0, color: '#fde047' }
  ];

  R.getDifficultyIndex = function (idOrIdx) {
    if (typeof idOrIdx === 'number' && Number.isFinite(idOrIdx)) {
      return Math.max(0, Math.min(R.DIFFICULTIES.length - 1, Math.floor(idOrIdx)));
    }
    const id = String(idOrIdx || 'normal').toLowerCase();
    // Backward compatibility with v15 'maniac' -> 'hard'
    const mapped = id === 'maniac' ? 'hard' : id;
    const idx = R.DIFFICULTIES.findIndex((d) => d.id === mapped);
    return idx >= 0 ? idx : 1;
  };

  R.setDifficulty = function (idOrIdx) {
    const idx = R.getDifficultyIndex(idOrIdx);
    const d = R.DIFFICULTIES[idx] || R.DIFFICULTIES[1];
    if (R.World) R.World.diffIdx = idx;
    if (R.Settings && R.Settings.set) R.Settings.set('difficulty', d.id);
    return d;
  };

  // v16.0.0 Telegraphed Elite Enemy Variants (distinct icon + outline pattern, never color-only!)
  R.ELITE_MODIFIERS = {
    armored: { id: 'armored', name: 'ARMORED', badge: 'SHLD', icon: 'hex', color: '#93c5fd', stroke: '#e0f2fe', hpMult: 1.45, armorAdd: 80, speedMult: 0.94, goldMult: 2.6, drop: { kind: 'weapon', id: 'katana' }, counter: 'HEAVY / EX SHATTERS ARMOR' },
    swift: { id: 'swift', name: 'SWIFT', badge: 'FAST', icon: 'chevron', color: '#fde047', stroke: '#fef9c3', hpMult: 1.25, armorAdd: 35, speedMult: 1.26, goldMult: 2.5, drop: { kind: 'item', id: 'goldbar' }, counter: 'PARRY / SWEEP EXTENDS STUN' },
    vampiric: { id: 'vampiric', name: 'VAMPIRIC', badge: 'LEECH', icon: 'diamond', color: '#f472b6', stroke: '#fbcfe8', hpMult: 1.35, armorAdd: 45, speedMult: 1.05, goldMult: 2.8, drop: { kind: 'item', id: 'steak' }, counter: 'BLOCK DENIES HEAL' },
    explosive: { id: 'explosive', name: 'EXPLOSIVE', badge: 'BOMB', icon: 'tri', color: '#fb923c', stroke: '#ffedd5', hpMult: 1.32, armorAdd: 40, speedMult: 1.04, goldMult: 2.8, drop: { kind: 'item', id: 'goldbar' }, counter: 'CLEAR BLAST RING ON KO' }
  };
  R.ELITE_MOD_KEYS = Object.keys(R.ELITE_MODIFIERS);

  // v9.0 12 Game Modes (Includes Story Mode & Roguelike Dino Tower! No Heaven or Hell!)
  R.MODES = [
    { id: 'arcade', name: 'ARCADE', desc: '17 STAGES + SHOP', tag: 'CLASSIC', color: '#fde047' },
    { id: 'story', name: 'STORY MODE', desc: '8 CHAPTERS · WORLD MAP', tag: 'CAMPAIGN', color: '#facc15' },
    { id: 'tower', name: 'DINO TOWER', desc: '10-FLOOR ROGUELIKE', tag: 'TOWER', color: '#c084fc' },
    { id: 'bossrush', name: 'BOSS RUSH', desc: '4 BOSSES + MODS', tag: 'GAUNTLET', color: '#f97316' },
    { id: 'bossrushex', name: 'BOSS RUSH EX', desc: '7 BOSSES · NO HEAL', tag: 'EXTREME', color: '#ef4444' },
    { id: 'endless', name: 'ENDLESS', desc: 'MUTATOR SURVIVAL', tag: 'ROGUELITE', color: '#4ade80' },
    { id: 'daily', name: 'DAILY RUN', desc: R.Daily.mod.name, tag: 'DAILY', color: '#38bdf8' },
    { id: 'weekly', name: 'WEEKLY RUN', desc: 'WEEKLY SEED + 3 SP', tag: 'WEEKLY', color: '#a855f7' },
    { id: 'timeattack', name: 'TIME ATTACK', desc: 'GHOST SPEEDRUN', tag: 'SPEED', color: '#22d3ee' },
    { id: 'randomizer', name: 'RANDOMIZER', desc: 'SEEDED CHAOS', tag: 'SEED', color: '#f472b6' },
    { id: 'ironman', name: 'IRONMAN', desc: '1 LIFE · NO CONTINUE', tag: 'HARDCORE', color: '#fb7185' },
    { id: 'dojo', name: 'DOJO MODE', desc: 'HITBOX + FRAME DATA', tag: 'PRACTICE', color: '#94a3b8' }
  ];

  // #30 Boss Rematch Modifiers (Selectable in Boss Rush / Boss Rush EX!)
  R.BOSS_MODS = [
    { id: 'speed', name: 'TURBO BOSS', desc: '+30% BOSS SPEED', scoreMult: 1.25, color: '#38bdf8' },
    { id: 'armor', name: 'TITAN ARMOR', desc: '+60% STAGGER ARMOR', scoreMult: 1.25, color: '#facc15' },
    { id: 'minions', name: 'MINION SWARM', desc: 'PERIODIC BACKUP FOES', scoreMult: 1.3, color: '#f43f5e' }
  ];

  // #37 Stage Remix Variants (Unlocked after clearing game!)
  R.STAGE_REMIXES = [
    { id: 'normal', name: 'STANDARD', desc: 'ORIGINAL LIGHTING', color: '#94a3b8' },
    { id: 'night', name: 'NIGHT REMIX', desc: 'NEON NIGHT + ELITES', color: '#818cf8' },
    { id: 'mirrored', name: 'MIRRORED', desc: 'FLIPPED ARENA + 1.2X', color: '#f472b6' }
  ];

  // Between-Stage Gold Garage Shop Items + #11 Elemental Weapon Infusion
  R.SHOP_ITEMS = [
    { id: 'heal', name: 'FULL BBQ FEAST', desc: 'RESTORE 100% HP', cost: 140, color: '#4ade80' },
    { id: 'power', name: 'TURBO GLOVES', desc: '+18% ATTACK POWER', cost: 220, color: '#f97316' },
    { id: 'bazooka', name: 'BAZOOKA CRATE', desc: 'START WITH BAZOOKA', cost: 200, color: '#38bdf8' },
    { id: 'life', name: 'EXTRA LIFE 1UP', desc: '+1 ARCADE LIFE', cost: 340, color: '#fde047' },
    { id: 'infuse', name: 'ELEM INFUSION', desc: 'FIRE/CRYO/VOLT/VENOM', cost: 120, color: '#22d3ee' },
    { id: 'repair', name: 'WEAPON REPAIR', desc: 'RESTORE HELD WEAPON USES', cost: 90, color: '#67e8f9' }
  ];

  // #11 Elemental Weapon Infusion Cores
  R.ELEM_INFUSIONS = [
    { id: 'burn', name: 'FIRE CORE', short: 'FIRE', color: '#f97316', dmgBonus: 1.18 },
    { id: 'freeze', name: 'CRYO CORE', short: 'CRYO', color: '#38bdf8', dmgBonus: 1.14 },
    { id: 'shock', name: 'VOLT CORE', short: 'VOLT', color: '#fde047', dmgBonus: 1.16 },
    { id: 'poison', name: 'VENOM CORE', short: 'VENOM', color: '#4ade80', dmgBonus: 1.15 }
  ];

  // #8 Single-Player AI Striker Assist Signatures (100% AI, NO co-op)
  R.STRIKER_MOVES = {
    rook: { name: 'CYCLONE DROP-IN', dmg: 44, elem: 'burn', color: '#facc15', desc: 'SPINNING HURRICANE KNOCKDOWN' },
    jack: { name: 'NITRO TURBO SLIDE', dmg: 46, elem: 'shock', color: '#f97316', desc: 'FLAMING WRENCH DASH STRIKE' },
    hanna: { name: 'CRESCENT BLADE WAVE', dmg: 42, elem: 'freeze', color: '#38bdf8', desc: 'PIERCING CRYO KATANA ARC' },
    cyber: { name: 'ORBITAL PLASMA BEAM', dmg: 48, elem: 'shock', color: '#22d3ee', desc: 'SHOCKWAVE LASER SWEEP' },
    kai: { name: 'PACK ALPHA STAMPEDE', dmg: 44, elem: 'poison', color: '#4ade80', desc: 'SONIC WHIP + VENOM CLAW' }
  };

  // #15 Three Playable Dino Mounts (Raptor, Armored Stegosaurus, Acid Dilophosaurus)
  R.MOUNT_TYPES = {
    raptor: { id: 'raptor', name: 'VELOCIRAPTOR', hp: 85, speed: 345, meleeDmg: 32, ranged: false, color: '#16a34a', accent: '#fde047', desc: 'FAST CHOMP & TAIL SWEEP' },
    stego: { id: 'stego', name: 'ARMORED STEGO', hp: 145, speed: 245, meleeDmg: 48, armor: true, ranged: false, color: '#0284c7', accent: '#f97316', desc: 'HEAVY TANK · SPIKE TAIL SMASH' },
    dilo: { id: 'dilo', name: 'ACID DILO', hp: 95, speed: 310, meleeDmg: 26, ranged: true, acidSpit: true, color: '#7c3aed', accent: '#a3e635', desc: 'RANGED VENOM ACID SPIT' }
  };

  // Unlockable 4th Hero Persistence (Clear game OR reach 15,000 score!)
  R.Unlocks = {
    isCyberUnlocked() {
      return R.store.get('rook_unlock_cyber', '0') === '1' || Number(R.store.get('rook_dino_hi', '0')) >= 15000;
    },
    unlockCyber() {
      const already = R.store.get('rook_unlock_cyber', '0') === '1';
      R.store.set('rook_unlock_cyber', '1');
      return !already;
    }
  };

  // Top-10 local-only Hall of Fame. No network leaderboard integration.
  const DEFAULT_BOARD = [
    { name: 'ROK', score: 24000, hero: 'ROOK', mode: 'ARCADE' },
    { name: 'JCK', score: 18500, hero: 'JACK', mode: 'ARCADE' },
    { name: 'HNA', score: 14000, hero: 'HANNA', mode: 'ENDLESS' },
    { name: 'REX', score: 9500, hero: 'ROOK', mode: 'BOSS RUSH' },
    { name: 'DNO', score: 5000, hero: 'JACK', mode: 'ARCADE' }
  ];

  R.Leaderboard = {
    load() {
      try {
        const raw = R.store.get('rook_dino_board', null);
        if (!raw) return DEFAULT_BOARD.map((e) => Object.assign({}, e));
        const arr = JSON.parse(raw);
        if (!Array.isArray(arr) || arr.length === 0) return DEFAULT_BOARD.map((e) => Object.assign({}, e));
        return arr.filter((e) => e && Number.isFinite(Number(e.score)) && Number(e.score) >= 0)
          .map((e) => ({ name: String(e.name || 'AAA').slice(0, 3), score: Math.floor(Number(e.score)), hero: String(e.hero || 'ROOK'), mode: String(e.mode || 'ARCADE') }))
          .sort((a, b) => b.score - a.score).slice(0, 10);
      } catch (_) {
        return DEFAULT_BOARD.map((e) => Object.assign({}, e));
      }
    },
    qualifies(score) {
      if (score <= 0) return false;
      const list = this.load();
      return list.length < 10 || score > list[list.length - 1].score;
    },
    add(initials, score, heroName, modeName) {
      const list = this.load();
      const clean = String(initials || 'AAA').toUpperCase().replace(/[^A-Z0-9]/g, 'A').slice(0, 3).padEnd(3, 'A');
      list.push({ name: clean, score: Math.max(0, Math.floor(Number(score) || 0)), hero: heroName || 'ROOK', mode: modeName || 'ARCADE' });
      list.sort((a, b) => b.score - a.score);
      const top = list.slice(0, 10);
      R.store.set('rook_dino_board', JSON.stringify(top));
      return top;
    }
  };

  // Shareable Retro Arcade Scorecard PNG Generator
  R.Scorecard = {
    download(world) {
      try {
        const c = document.createElement('canvas');
        c.width = 800;
        c.height = 420;
        const g = c.getContext('2d');
        const bg = g.createLinearGradient(0, 0, 0, 420);
        bg.addColorStop(0, '#0f172a');
        bg.addColorStop(0.55, '#1e1b4b');
        bg.addColorStop(1, '#451a03');
        g.fillStyle = bg;
        g.fillRect(0, 0, 800, 420);

        // Retro border & scanlines
        g.strokeStyle = '#fde047';
        g.lineWidth = 6;
        g.strokeRect(14, 14, 772, 392);
        g.strokeStyle = '#38bdf8';
        g.lineWidth = 2;
        g.strokeRect(24, 24, 752, 372);

        g.fillStyle = '#fde047';
        g.font = '900 40px "Courier New", monospace';
        g.textAlign = 'center';
        g.fillText('ROOK: DINO STREETS', 400, 82);

        g.fillStyle = '#38bdf8';
        g.font = 'bold 18px "Courier New", monospace';
        const mode = R.MODES[world.modeIdx] || R.MODES[0];
        const diff = R.DIFFICULTIES[world.diffIdx] || R.DIFFICULTIES[1];
        g.fillText('OFFICIAL ARCADE SCORECARD · ' + mode.name + ' (' + diff.name + ')', 400, 114);

        // Big score box
        g.fillStyle = 'rgba(4,7,18,0.75)';
        g.fillRect(90, 140, 620, 118);
        g.strokeStyle = '#f59e0b';
        g.lineWidth = 2.5;
        g.strokeRect(90, 140, 620, 118);

        g.fillStyle = '#94a3b8';
        g.font = 'bold 16px "Courier New", monospace';
        g.fillText('FINAL SCORE', 400, 170);

        g.fillStyle = '#ffffff';
        g.font = '900 58px "Courier New", monospace';
        g.fillText(String(Math.floor(world.score)).padStart(7, '0'), 400, 232);

        // Stats row
        const hero = world.player ? world.player.hero : R.HEROES[world.heroIdx || 0];
        g.font = 'bold 20px "Courier New", monospace';
        g.fillStyle = '#4ade80';
        g.fillText('HERO: ' + hero.name, 190, 304);
        g.fillStyle = '#facc15';
        g.fillText('KOS: ' + world.kos, 400, 304);
        g.fillStyle = '#38bdf8';
        g.fillText('MAX COMBO: ' + world.maxCombo, 610, 304);

        g.fillStyle = '#e2e8f0';
        g.font = 'bold 16px "Courier New", monospace';
        g.fillText('BEAT MY SCORE AT  kobitalha.github.io/rook-downtown', 400, 368);

        const url = c.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url;
        a.download = 'rook-dino-score-' + Math.floor(world.score) + '.png';
        document.body.appendChild(a);
        a.click();
        a.remove();

        const chalUrl = R.Challenge.buildUrl(hero.name, world.score);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(
              'I scored ' +
                Math.floor(world.score) +
                ' as ' +
                hero.name +
                ' in ROOK: DINO STREETS (' +
                mode.name +
                ' / ' +
                diff.name +
                ')! Beat my score: ' +
                chalUrl
            )
            .catch(() => {});
        }
        return chalUrl;
      } catch (_) {
        return false;
      }
    },
    copyChallenge(world) {
      const hero = world.player ? world.player.hero : R.HEROES[world.heroIdx || 0];
      const url = R.Challenge.buildUrl(hero.name, world.score);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText('Beat my ' + Math.floor(world.score) + ' score in ROOK: DINO STREETS! ' + url).catch(() => {});
        }
      } catch (_) {}
      return url;
    }
  };

  // Math utilities
  R.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  R.lerp = (a, b, t) => a + (b - a) * t;
  R.rand = (a, b) => a + Math.random() * (b - a);
  R.irand = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  R.TAU = Math.PI * 2;
  R.hash = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  R.mixColor = (c1, c2, t) =>
    'rgb(' +
    Math.round(R.lerp(c1[0], c2[0], t)) + ',' +
    Math.round(R.lerp(c1[1], c2[1], t)) + ',' +
    Math.round(R.lerp(c1[2], c2[2], t)) + ')';

  // 4 Playable Heroes (4th Hero CYBER-ROOK unlocks on Victory or 15,000+ Score!)
  R.HEROES = [
    {
      id: 'rook',
      name: 'ROOK',
      title: 'STREET STRIKER',
      bio: 'BLITZ SPEED & FLYING KICKS',
      speed: 268,
      zSpeed: 168,
      power: 1.0,
      weaponBonus: 1.0,
      jumpV: 725,
      maxHp: 120,
      specialName: 'CYCLONE KICK',
      superName: 'METEOR DINO BREAKER',
      stats: { speed: 5, power: 3, tech: 4 },
      palette: {
        skin: '#e8b08a',
        skinShade: '#c6845c',
        hair: '#1f161c',
        jacket: '#eab308',
        jacketDark: '#a16207',
        jacketLight: '#fef08a',
        shirt: '#f8fafc',
        pants: '#1d4ed8',
        pantsDark: '#1e3a8a',
        boots: '#dc2626',
        accent: '#38bdf8',
        cap: '#facc15'
      }
    },
    {
      id: 'jack',
      name: 'JACK',
      title: 'GARAGE BRAWLER',
      bio: 'HEAVY KNUCKLES & THROWS',
      speed: 234,
      zSpeed: 150,
      power: 1.25,
      weaponBonus: 1.08,
      jumpV: 695,
      maxHp: 140,
      specialName: 'TIGER UPPERCUT',
      superName: 'CADILLAC STRIKE',
      stats: { speed: 3, power: 5, tech: 3 },
      palette: {
        skin: '#df9f76',
        skinShade: '#b5744e',
        hair: '#2a1a12',
        jacket: '#b91c1c',
        jacketDark: '#7f1d1d',
        jacketLight: '#f87171',
        shirt: '#e2e8f0',
        pants: '#334155',
        pantsDark: '#1e293b',
        boots: '#78350f',
        accent: '#fbbf24',
        cap: null
      }
    },
    {
      id: 'hanna',
      name: 'HANNA',
      title: 'BLADE RUNNER',
      bio: 'WEAPON MASTER & ACROBAT',
      speed: 256,
      zSpeed: 170,
      power: 0.96,
      weaponBonus: 1.45,
      jumpV: 755,
      maxHp: 115,
      specialName: 'TEMPEST SPIN',
      superName: 'BLADE STORM',
      stats: { speed: 4, power: 3, tech: 5 },
      palette: {
        skin: '#f0bc96',
        skinShade: '#c98e68',
        hair: '#7c2d12',
        jacket: '#0ea5e9',
        jacketDark: '#0369a1',
        jacketLight: '#7dd3fc',
        shirt: '#fef3c7',
        pants: '#1e293b',
        pantsDark: '#0f172a',
        boots: '#92400e',
        accent: '#22d3ee',
        cap: null
      }
    },
    {
      id: 'cyber',
      name: 'CYBER-ROOK',
      title: 'SECRET CYBORG',
      bio: 'MAX SPEED & PLASMA NOVA',
      secret: true,
      speed: 288,
      zSpeed: 182,
      power: 1.32,
      weaponBonus: 1.35,
      jumpV: 765,
      maxHp: 145,
      specialName: 'PLASMA NOVA',
      superName: 'ORBITAL PLASMA BEAM',
      stats: { speed: 5, power: 5, tech: 5 },
      palette: {
        skin: '#cbd5e1',
        skinShade: '#64748b',
        hair: '#06b6d4',
        jacket: '#0f172a',
        jacketDark: '#020617',
        jacketLight: '#22d3ee',
        shirt: '#38bdf8',
        pants: '#1e293b',
        pantsDark: '#0f172a',
        boots: '#f59e0b',
        accent: '#fde047',
        cap: '#22d3ee'
      }
    },
    {
      id: 'kai',
      name: 'KAI',
      title: 'DINO TAMER',
      bio: 'SONIC WHIP & RAPTOR PACK',
      secretKai: true,
      whipReach: 26,
      speed: 264,
      zSpeed: 174,
      power: 1.12,
      weaponBonus: 1.25,
      jumpV: 745,
      maxHp: 130,
      specialName: 'RAPTOR CALL',
      superName: 'PACK STAMPEDE',
      stats: { speed: 4, power: 4, tech: 5 },
      palette: {
        skin: '#d99a70',
        skinShade: '#ab6e48',
        hair: '#14532d',
        jacket: '#15803d',
        jacketDark: '#052e16',
        jacketLight: '#86efac',
        shirt: '#fef08a',
        pants: '#78350f',
        pantsDark: '#451a03',
        boots: '#f59e0b',
        accent: '#4ade80',
        cap: null
      }
    }
  ];

  // Pickable Street Weapons (11 total! Tagged with wClass + elemental properties)
  R.WEAPONS = {
    pipe: {
      name: 'STEEL PIPE',
      short: 'PIPE',
      kind: 'melee',
      wClass: 'melee',
      damage: 28,
      reach: 98,
      uses: 8,
      knockdown: true,
      color: '#cbd5e1',
      accent: '#38bdf8'
    },
    knife: {
      name: 'COMBAT KNIFE',
      short: 'KNIFE',
      kind: 'melee',
      wClass: 'melee',
      damage: 24,
      reach: 80,
      uses: 8,
      knockdown: false,
      color: '#e2e8f0',
      accent: '#f43f5e'
    },
    katana: {
      name: 'CYBER KATANA',
      short: 'KATANA',
      kind: 'melee',
      wClass: 'melee',
      damage: 36,
      reach: 112,
      uses: 12,
      critChance: 0.45,
      knockdown: true,
      color: '#f8fafc',
      accent: '#22d3ee'
    },
    taser: {
      name: 'SHOCK BATON',
      short: 'TASER',
      kind: 'melee',
      wClass: 'melee',
      elem: 'shock',
      damage: 22,
      reach: 90,
      uses: 10,
      stun: 2.2,
      knockdown: false,
      color: '#38bdf8',
      accent: '#fde047'
    },
    revolver: {
      name: 'MAGNUM .44',
      short: 'MAGNUM',
      kind: 'gun',
      wClass: 'gun',
      damage: 34,
      reach: 620,
      uses: 6,
      fireCd: 0.24,
      knockdown: true,
      bulletSpeed: 980,
      pierce: false,
      color: '#94a3b8',
      accent: '#fbbf24'
    },
    uzi: {
      name: 'UZI SMG',
      short: 'UZI',
      kind: 'gun',
      wClass: 'gun',
      damage: 16,
      reach: 560,
      uses: 18,
      fireCd: 0.085,
      burst: 2,
      knockdown: false,
      bulletSpeed: 1040,
      pierce: false,
      color: '#334155',
      accent: '#38bdf8'
    },
    shotgun: {
      name: 'RIOT SHOTGUN',
      short: 'SHOTGUN',
      kind: 'gun',
      wClass: 'gun',
      damage: 42,
      reach: 420,
      uses: 5,
      fireCd: 0.3,
      knockdown: true,
      bulletSpeed: 880,
      pierce: true,
      spread: 3,
      color: '#475569',
      accent: '#f97316'
    },
    flamethrower: {
      name: 'FLAMETHROWER',
      short: 'FLAMER',
      kind: 'flame',
      wClass: 'gun',
      elem: 'burn',
      damage: 14,
      reach: 260,
      uses: 24,
      fireCd: 0.075,
      knockdown: false,
      bulletSpeed: 560,
      color: '#ea580c',
      accent: '#fde047'
    },
    bazooka: {
      name: 'BAZOOKA',
      short: 'BAZOOKA',
      kind: 'rocket',
      wClass: 'heavy',
      elem: 'burn',
      damage: 78,
      reach: 640,
      uses: 4,
      fireCd: 0.44,
      knockdown: true,
      bulletSpeed: 640,
      color: '#3f6212',
      accent: '#ef4444'
    },
    dynamite: {
      name: 'DYNAMITE',
      short: 'BOMB',
      kind: 'throw',
      wClass: 'heavy',
      elem: 'burn',
      damage: 65,
      reach: 260,
      uses: 3,
      knockdown: true,
      color: '#ef4444',
      accent: '#fde047'
    },
    cryo_bomb: {
      name: 'CRYO CANISTER',
      short: 'CRYO',
      kind: 'throw',
      wClass: 'heavy',
      elem: 'freeze',
      damage: 44,
      reach: 270,
      uses: 4,
      knockdown: false,
      color: '#06b6d4',
      accent: '#e0f2fe'
    },
    // #16 Environmental Weapons (pulled from street signposts & pipes!)
    env_signpost: {
      name: 'STOP SIGNPOST',
      short: 'SIGN',
      kind: 'melee',
      wClass: 'env',
      damage: 36,
      reach: 108,
      uses: 8,
      knockdown: true,
      color: '#ef4444',
      accent: '#f8fafc'
    },
    env_pipe: {
      name: 'STEAM PIPE',
      short: 'STEAM',
      kind: 'melee',
      wClass: 'env',
      elem: 'burn',
      damage: 34,
      reach: 100,
      uses: 9,
      knockdown: true,
      color: '#64748b',
      accent: '#fb923c'
    },
    broken_shield: {
      name: 'SHIELD SHARD',
      short: 'SHARD',
      kind: 'thrown',
      wClass: 'env',
      damage: 38,
      reach: 440,
      uses: 2,
      knockdown: true,
      color: '#38bdf8',
      accent: '#e2e8f0'
    },
    mythic_blade: {
      name: 'MYTHIC REX-BLADE',
      short: 'MYTHIC',
      kind: 'melee',
      wClass: 'melee',
      elem: 'shock',
      mythic: true,
      damage: 56,
      reach: 122,
      uses: 24,
      knockdown: true,
      color: '#fde047',
      accent: '#f43f5e'
    },
    mythic_cannon: {
      name: 'MYTHIC NOVA RAIL',
      short: 'NOVA',
      kind: 'gun',
      wClass: 'heavy',
      elem: 'burn',
      mythic: true,
      damage: 58,
      reach: 620,
      uses: 14,
      knockdown: true,
      color: '#f472b6',
      accent: '#22d3ee'
    }
  };

  // Food & Treasure Items (Treasure also awards spendable Gold!)
  R.ITEMS = {
    bbq: { name: 'ROAST BBQ', kind: 'heal', value: 58, score: 300, gold: 25, color: '#f97316' },
    burger: { name: 'BURGER', kind: 'heal', value: 34, score: 200, gold: 15, color: '#fbbf24' },
    soda: { name: 'COLA', kind: 'heal', value: 20, score: 150, gold: 10, color: '#38bdf8' },
    gold: { name: 'GOLD BAR', kind: 'score', value: 1500, gold: 120, color: '#fde047' },
    watch: { name: 'GOLD WATCH', kind: 'score', value: 900, gold: 75, color: '#f59e0b' },
    token: { name: 'ARCADE COIN', kind: 'score', value: 1200, gold: 95, color: '#22d3ee' },
    lore: { name: 'LORE CARD', kind: 'lore', value: 1000, gold: 80, color: '#c084fc' }
  };

  // Enemy, Dinosaur & Boss Archetypes
  R.ENEMY_TYPES = {
    punk: {
      name: 'FERRIS',
      role: 'STREET PUNK',
      faction: 'syndicate',
      hp: 65,
      speed: 128,
      zSpeed: 86,
      damage: 9,
      reach: 60,
      score: 450,
      gold: 25,
      scale: 1.0,
      grabable: true,
      canPickupWeapon: true,
      colors: { skin: '#e0a47d', skinShade: '#b87c58', hair: '#ec4899', shirt: '#334155', jacketDark: '#1e293b', pants: '#475569', accent: '#f472b6' }
    },
    knifer: {
      name: 'BLADE',
      role: 'KNIFE THUG',
      faction: 'syndicate',
      hp: 75,
      speed: 158,
      zSpeed: 105,
      damage: 13,
      reach: 74,
      score: 650,
      gold: 35,
      scale: 1.0,
      grabable: true,
      hasKnife: true,
      canPickupWeapon: true,
      colors: { skin: '#d89b74', skinShade: '#ad724e', hair: '#111827', shirt: '#7f1d1d', jacketDark: '#450a0a', pants: '#1f2937', accent: '#ef4444' }
    },
    brawler: {
      name: 'CRUSHER',
      role: 'HEAVY BRAWLER',
      faction: 'syndicate',
      hp: 130,
      speed: 104,
      zSpeed: 72,
      damage: 17,
      reach: 72,
      score: 900,
      gold: 55,
      scale: 1.2,
      armor: 1,
      armorMax: 55,
      grabable: true,
      colors: { skin: '#c98863', skinShade: '#9e6241', hair: '#fbbf24', shirt: '#14532d', jacketDark: '#052e16', pants: '#1e293b', accent: '#4ade80' }
    },
    gunner: {
      name: 'POACHER',
      role: 'RIFLE POACHER',
      faction: 'syndicate',
      hp: 85,
      speed: 118,
      zSpeed: 88,
      damage: 14,
      reach: 380,
      ranged: true,
      score: 800,
      gold: 45,
      scale: 1.02,
      grabable: true,
      colors: { skin: '#d6a07d', skinShade: '#a67554', hair: '#451a03', shirt: '#713f12', jacketDark: '#422006', pants: '#365314', accent: '#facc15' }
    },
    grenadier: {
      name: 'BOMBER',
      role: 'GRENADIER',
      faction: 'syndicate',
      hp: 82,
      speed: 122,
      zSpeed: 88,
      damage: 20,
      reach: 340,
      grenadier: true,
      ranged: true,
      score: 950,
      gold: 55,
      scale: 1.05,
      grabable: true,
      colors: { skin: '#d89e7a', skinShade: '#a66e4c', hair: '#f97316', shirt: '#4d7c0f', jacketDark: '#365314', pants: '#1f2937', accent: '#ef4444' }
    },
    shielder: {
      name: 'AEGIS',
      role: 'RIOT SHIELD',
      faction: 'syndicate',
      hp: 120,
      speed: 102,
      zSpeed: 76,
      damage: 15,
      reach: 70,
      score: 1050,
      gold: 65,
      scale: 1.14,
      shield: true,
      armorMax: 60,
      grabable: true,
      colors: { skin: '#d69c78', skinShade: '#9e6949', hair: '#0f172a', shirt: '#1e3a8a', jacketDark: '#0f172a', pants: '#1e293b', accent: '#38bdf8' }
    },
    phalanx: {
      name: 'PHALANX',
      role: 'SHIELD WALL',
      faction: 'syndicate',
      hp: 145,
      speed: 92,
      zSpeed: 72,
      damage: 18,
      reach: 74,
      score: 1350,
      gold: 85,
      scale: 1.2,
      shield: true,
      phalanx: true,
      armor: 1,
      armorMax: 85,
      grabable: true,
      colors: { skin: '#cbd5e1', skinShade: '#94a3b8', hair: '#020617', shirt: '#0c4a6e', jacketDark: '#082f49', pants: '#0f172a', accent: '#22d3ee' }
    },
    summoner: {
      name: 'SIGNAL',
      role: 'TECH SUMMONER',
      faction: 'syndicate',
      hp: 92,
      speed: 112,
      zSpeed: 90,
      damage: 12,
      reach: 320,
      ranged: true,
      summoner: true,
      priority: true,
      score: 1400,
      gold: 90,
      scale: 1.04,
      grabable: true,
      colors: { skin: '#e2b190', skinShade: '#b38160', hair: '#a855f7', shirt: '#581c87', jacketDark: '#3b0764', pants: '#1e1b4b', accent: '#e879f9' }
    },
    medic: {
      name: 'DOC-X',
      role: 'BIO MEDIC',
      faction: 'syndicate',
      hp: 86,
      speed: 124,
      zSpeed: 96,
      damage: 10,
      reach: 260,
      medic: true,
      priority: true,
      score: 1300,
      gold: 85,
      scale: 1.02,
      grabable: true,
      colors: { skin: '#e6b89c', skinShade: '#b8886c', hair: '#14b8a6', shirt: '#f8fafc', jacketDark: '#cbd5e1', pants: '#0f766e', accent: '#4ade80' }
    },
    raptor: {
      name: 'VELOCIRAPTOR',
      role: 'WILD DINO',
      faction: 'dino',
      hp: 95,
      speed: 185,
      zSpeed: 120,
      damage: 15,
      reach: 78,
      score: 950,
      gold: 50,
      scale: 1.12,
      dino: true,
      pounce: true,
      grabable: false,
      colors: { body: '#15803d', bodyDark: '#0d5327', belly: '#bef264', stripe: '#052e16', eye: '#facc15' }
    },
    spitter: {
      name: 'DILOPHOSAUR',
      role: 'ACID DINO',
      faction: 'dino',
      hp: 100,
      speed: 140,
      zSpeed: 98,
      damage: 14,
      reach: 340,
      score: 1100,
      gold: 60,
      scale: 1.08,
      dino: true,
      ranged: true,
      spit: true,
      grabable: false,
      colors: { body: '#0f766e', bodyDark: '#115e59', belly: '#99f6e4', stripe: '#f97316', eye: '#fde047' }
    },
    pterodactyl: {
      name: 'PTERO SWOOPER',
      role: 'SKY DINO',
      faction: 'dino',
      hp: 62,
      speed: 196,
      zSpeed: 116,
      damage: 15,
      reach: 120,
      score: 900,
      gold: 50,
      scale: 1.05,
      dino: true,
      flyer: true,
      grabable: false,
      colors: { body: '#7c3aed', bodyDark: '#4c1d95', belly: '#e9d5ff', stripe: '#f59e0b', eye: '#fde047' }
    },
    ankylo: {
      name: 'ANKYLOSAURUS',
      role: 'SPIKED TANK',
      faction: 'dino',
      hp: 155,
      speed: 96,
      zSpeed: 68,
      damage: 20,
      reach: 84,
      score: 1350,
      gold: 80,
      scale: 1.24,
      dino: true,
      spikyTop: true,
      armor: 1,
      armorMax: 90,
      grabable: false,
      colors: { body: '#9a3412', bodyDark: '#431407', belly: '#fed7aa', stripe: '#fde047', eye: '#ef4444' }
    },
    dummy: {
      name: 'DOJO DUMMY',
      role: 'PRACTICE BOT',
      faction: 'neutral',
      hp: 9999,
      speed: 0,
      zSpeed: 0,
      damage: 0,
      reach: 40,
      score: 0,
      gold: 0,
      scale: 1.05,
      dummy: true,
      grabable: true,
      colors: { skin: '#cbd5e1', skinShade: '#94a3b8', hair: '#475569', shirt: '#334155', jacketDark: '#1e293b', pants: '#475569', accent: '#fde047' }
    },
    boss_vice: {
      name: 'VICE THE BUTCHER',
      role: 'STAGE 1 BOSS',
      faction: 'syndicate',
      quote: 'NOBODY LEAVES DOWNTOWN ALIVE!',
      hp: 360,
      speed: 146,
      zSpeed: 96,
      damage: 20,
      reach: 88,
      score: 5000,
      gold: 200,
      scale: 1.38,
      boss: true,
      weakElem: 'shock',
      partName: 'CLEAVER GUARD',
      partDrop: 'gold',
      armorMax: 110,
      grabable: false,
      colors: { skin: '#d58c6a', skinShade: '#9e5d40', hair: '#ef4444', shirt: '#1e1b4b', jacketDark: '#0f172a', pants: '#111827', accent: '#f59e0b' }
    },
    boss_conductor: {
      name: 'IRON CONDUCTOR',
      role: 'SUBWAY BOSS',
      faction: 'syndicate',
      quote: 'TICKETS PLEASE... END OF THE LINE!',
      hp: 440,
      speed: 156,
      zSpeed: 102,
      damage: 22,
      reach: 96,
      score: 7500,
      gold: 260,
      scale: 1.42,
      boss: true,
      flamer: true,
      weakElem: 'freeze',
      partName: 'FLAME TANK',
      partDrop: 'bbq',
      armorMax: 125,
      grabable: false,
      colors: { skin: '#c48362', skinShade: '#8c5338', hair: '#cbd5e1', shirt: '#334155', jacketDark: '#0f172a', pants: '#1e293b', accent: '#f97316' }
    },
    boss_rex: {
      name: 'REX-MECH ALPHA',
      role: 'SWAMP BOSS',
      faction: 'dino',
      quote: 'APEX CYBORG ONLINE... ROAAAR!!',
      hp: 520,
      speed: 154,
      zSpeed: 96,
      damage: 24,
      reach: 118,
      score: 10000,
      gold: 340,
      scale: 1.65,
      dino: true,
      boss: true,
      weakElem: 'shock',
      partName: 'CYBER JAW',
      partDrop: 'bazooka',
      armorMax: 145,
      grabable: false,
      colors: { body: '#991b1b', bodyDark: '#631010', belly: '#fca5a5', stripe: '#450a0a', metal: '#64748b', eye: '#22d3ee' }
    },
    boss_fessenden: {
      name: 'DR. FESSENDEN',
      role: 'VOLCANO LAB BOSS',
      faction: 'syndicate',
      quote: 'WITNESS EVOLUTION... MUTANT DINO FORM!!',
      hp: 640,
      speed: 160,
      zSpeed: 102,
      damage: 26,
      reach: 114,
      score: 16000,
      gold: 500,
      scale: 1.46,
      boss: true,
      mutantBoss: true,
      flamer: true,
      weakElem: 'freeze',
      partName: 'SERUM POD',
      partDrop: 'bbq',
      armorMax: 160,
      grabable: false,
      colors: {
        skin: '#cbd5e1',
        skinShade: '#64748b',
        hair: '#a855f7',
        shirt: '#f8fafc',
        jacketDark: '#475569',
        pants: '#1e1b4b',
        accent: '#22d3ee',
        body: '#7e22ce',
        bodyDark: '#3b0764',
        belly: '#fde047',
        stripe: '#ef4444',
        metal: '#94a3b8',
        eye: '#fde047'
      }
    },
    boss_rival: {
      name: 'DARK RIVAL',
      role: 'MIRROR BOSS',
      faction: 'syndicate',
      quote: 'I KNOW EVERY COMBO YOU HAVE!!',
      hp: 460,
      speed: 205,
      zSpeed: 132,
      damage: 21,
      reach: 90,
      score: 12000,
      gold: 380,
      scale: 1.18,
      boss: true,
      rival: true,
      weakElem: 'poison',
      partName: 'SHADOW VISOR',
      partDrop: 'gold',
      armorMax: 120,
      grabable: false,
      colors: { skin: '#94a3b8', skinShade: '#475569', hair: '#f43f5e', shirt: '#090d16', jacketDark: '#020617', pants: '#1e1b4b', accent: '#f43f5e' }
    },
    boss_apex: {
      name: 'APEX CYBER-REX',
      role: 'POSTGAME ZOO BOSS',
      faction: 'dino',
      quote: 'OMEGA BIO-TYRANT PROTOCOL ENGAGED!!',
      hp: 740,
      speed: 168,
      zSpeed: 108,
      damage: 28,
      reach: 124,
      score: 22000,
      gold: 650,
      scale: 1.74,
      dino: true,
      boss: true,
      apexBoss: true,
      weakElem: 'shock',
      partName: 'CRYO CREST',
      partDrop: 'cryo_bomb',
      armorMax: 180,
      grabable: false,
      colors: { body: '#0f172a', bodyDark: '#020617', belly: '#22d3ee', stripe: '#f43f5e', metal: '#e2e8f0', eye: '#fde047' }
    },
    boss_secret: {
      name: 'MECHA-TRICERATOPS',
      role: 'SECRET VAULT BOSS',
      faction: 'dino',
      quote: 'INTRUDER DETECTED... HORN RAMMING SPEED!!',
      hp: 580,
      speed: 175,
      zSpeed: 100,
      damage: 25,
      reach: 120,
      score: 18000,
      gold: 550,
      scale: 1.62,
      dino: true,
      boss: true,
      secretBoss: true,
      weakElem: 'burn',
      partName: 'TRI-HORN CROWN',
      partDrop: 'gold',
      armorMax: 165,
      grabable: false,
      colors: { body: '#1e3a8a', bodyDark: '#0f172a', belly: '#fde047', stripe: '#38bdf8', metal: '#f59e0b', eye: '#ef4444' }
    },
    // v17.1.0 Stages 7, 8 & 9 Main Bosses (#5, #6, #7)
    boss_ironjaw: {
      name: 'CAPTAIN IRONJAW',
      role: 'STAGE 7 HARBOR BOSS',
      faction: 'syndicate',
      quote: 'NOBODY TOUCHES MY CARGO BARGE! HOOK EM!',
      hp: 540,
      speed: 148,
      zSpeed: 96,
      damage: 23,
      reach: 108,
      score: 14500,
      gold: 420,
      scale: 1.24,
      boss: true,
      ironjawBoss: true,
      weakElem: 'shock',
      partName: 'HARPOON WINCH',
      partDrop: 'gold',
      armorMax: 145,
      grabable: false,
      colors: { skin: '#d89b74', skinShade: '#9a6244', hair: '#1e293b', shirt: '#1e3a8a', jacketDark: '#0f172a', pants: '#334155', boots: '#1c1917', accent: '#facc15' }
    },
    boss_crusher: {
      name: 'FOREMAN CRUSHER',
      role: 'STAGE 8 QUARRY BOSS',
      faction: 'syndicate',
      quote: 'DRILL RIG ONLINE! TIME TO BURY YOU IN AMBER!',
      hp: 620,
      speed: 136,
      zSpeed: 90,
      damage: 26,
      reach: 112,
      score: 16500,
      gold: 480,
      scale: 1.28,
      boss: true,
      crusherBoss: true,
      weakElem: 'freeze',
      partName: 'ROTARY DRILL',
      partDrop: 'gold',
      armorMax: 175,
      grabable: false,
      colors: { skin: '#c98863', skinShade: '#8c5334', hair: '#451a03', shirt: '#ca8a04', jacketDark: '#713f12', pants: '#292524', boots: '#1c1917', accent: '#fb923c' }
    },
    boss_warden: {
      name: 'OVERLOAD WARDEN',
      role: 'STAGE 9 SUBSTATION BOSS',
      faction: 'syndicate',
      quote: 'TEN MILLION VOLTS! STEP INTO MY CIRCUIT!',
      hp: 660,
      speed: 176,
      zSpeed: 112,
      damage: 25,
      reach: 116,
      score: 18500,
      gold: 520,
      scale: 1.22,
      boss: true,
      wardenBoss: true,
      weakElem: 'poison',
      partName: 'TESLA COIL PACK',
      partDrop: 'gold',
      armorMax: 155,
      grabable: false,
      colors: { skin: '#cbd5e1', skinShade: '#64748b', hair: '#0f172a', shirt: '#0e7490', jacketDark: '#083344', pants: '#1e293b', boots: '#0f172a', accent: '#22d3ee' }
    },
    // #21-28 New v8.0.0 Enemies & Mini-Boss!
    sniper: {
      name: 'DEADEYE',
      role: 'LASER SNIPER',
      faction: 'syndicate',
      hp: 76,
      speed: 112,
      zSpeed: 90,
      damage: 22,
      reach: 520,
      ranged: true,
      sniper: true,
      score: 1200,
      gold: 75,
      scale: 1.0,
      grabable: true,
      colors: { skin: '#d8a07a', skinShade: '#9e6a47', hair: '#0f172a', shirt: '#1e293b', jacketDark: '#020617', pants: '#334155', accent: '#ef4444' }
    },
    bomber_dino: {
      name: 'BOMB RAPTOR',
      role: 'SUICIDE BOMBER',
      faction: 'dino',
      hp: 74,
      speed: 196,
      zSpeed: 124,
      damage: 28,
      reach: 86,
      dino: true,
      bomberDino: true,
      score: 1150,
      gold: 70,
      scale: 1.04,
      grabable: true, // CAN BE GRABBED AND THROWN AWAY!
      colors: { body: '#dc2626', bodyDark: '#7f1d1d', belly: '#fde047', stripe: '#111827', eye: '#ffffff' }
    },
    burrower: {
      name: 'SAND BURROWER',
      role: 'UNDERGROUND DINO',
      faction: 'dino',
      hp: 96,
      speed: 158,
      zSpeed: 108,
      damage: 18,
      reach: 78,
      dino: true,
      burrower: true,
      score: 1250,
      gold: 75,
      scale: 1.08,
      grabable: false,
      colors: { body: '#b45309', bodyDark: '#78350f', belly: '#fde68a', stripe: '#451a03', eye: '#facc15' }
    },
    tele_ninja: {
      name: 'BLINK NINJA',
      role: 'TELEPORT ASSASSIN',
      faction: 'syndicate',
      hp: 86,
      speed: 176,
      zSpeed: 118,
      damage: 16,
      reach: 76,
      teleNinja: true,
      hasKnife: true,
      score: 1350,
      gold: 85,
      scale: 1.0,
      grabable: true,
      colors: { skin: '#cbd5e1', skinShade: '#64748b', hair: '#0f172a', shirt: '#312e81', jacketDark: '#1e1b4b', pants: '#0f172a', accent: '#c084fc' }
    },
    lasso_trap: {
      name: 'LASSO TRAPPER',
      role: 'RANGED ROOTER',
      faction: 'syndicate',
      hp: 92,
      speed: 108,
      zSpeed: 86,
      damage: 12,
      reach: 280,
      lassoTrap: true,
      score: 1320,
      gold: 88,
      scale: 1.02,
      grabable: true,
      colors: { skin: '#c4a484', skinShade: '#8a6a4a', hair: '#1e293b', shirt: '#365314', jacketDark: '#1a2e05', pants: '#1f2937', accent: '#a3e635' }
    },
    brute_grab: {
      name: 'TITAN GRABBER',
      role: 'GRAPPLER BRUTE',
      faction: 'syndicate',
      hp: 150,
      speed: 112,
      zSpeed: 82,
      damage: 20,
      reach: 76,
      bruteGrab: true,
      armor: 1,
      armorMax: 75,
      score: 1450,
      gold: 95,
      scale: 1.26,
      grabable: false,
      colors: { skin: '#b47852', skinShade: '#7c4d30', hair: '#facc15', shirt: '#7c2d12', jacketDark: '#431407', pants: '#1f2937', accent: '#fb923c' }
    },
    acid_spitter: {
      name: 'ACID HYDRA',
      role: 'ACID POOL DINO',
      faction: 'dino',
      hp: 105,
      speed: 136,
      zSpeed: 96,
      damage: 15,
      reach: 340,
      dino: true,
      ranged: true,
      acidPool: true,
      score: 1300,
      gold: 80,
      scale: 1.12,
      grabable: false,
      colors: { body: '#166534', bodyDark: '#052e16', belly: '#a3e635', stripe: '#facc15', eye: '#ef4444' }
    },
    mimic: {
      name: 'CRATE MIMIC',
      role: 'AMBUSH MIMIC',
      faction: 'dino',
      hp: 112,
      speed: 142,
      zSpeed: 96,
      damage: 19,
      reach: 76,
      dino: true,
      mimic: true,
      score: 1400,
      gold: 110,
      scale: 1.06,
      grabable: false,
      colors: { body: '#92400e', bodyDark: '#451a03', belly: '#f43f5e', stripe: '#fde047', eye: '#ef4444' }
    },
    turret_boss: {
      name: 'TURRET RIG MK-II',
      role: 'ARMORED MINI-BOSS',
      faction: 'syndicate',
      hp: 320,
      speed: 74,
      zSpeed: 54,
      damage: 22,
      reach: 420,
      ranged: true,
      turretBoss: true,
      boss: false,
      weakElem: 'shock',
      partName: 'GUN BARREL',
      partDrop: 'bazooka',
      armorMax: 120,
      score: 4500,
      gold: 220,
      scale: 1.48,
      grabable: false,
      colors: { body: '#334155', bodyDark: '#0f172a', belly: '#facc15', stripe: '#ef4444', metal: '#94a3b8', eye: '#22d3ee' }
    },
    // #31-33 New Stage 10-12 Bosses!
    boss_museum: {
      name: 'BONE WARDEN REX',
      role: 'STAGE 10 MUSEUM BOSS',
      faction: 'dino',
      quote: 'WELCOME TO THE NIGHT EXHIBIT — FOREVER!!',
      hp: 620,
      speed: 162,
      zSpeed: 102,
      damage: 25,
      reach: 120,
      score: 18500,
      gold: 520,
      scale: 1.68,
      dino: true,
      boss: true,
      weakElem: 'burn',
      partName: 'FOSSIL SKULL',
      partDrop: 'gold',
      armorMax: 165,
      grabable: false,
      colors: { body: '#e2e8f0', bodyDark: '#94a3b8', belly: '#fde047', stripe: '#475569', metal: '#f59e0b', eye: '#ef4444' }
    },
    boss_sewer: {
      name: 'SLUDGE HYDRA',
      role: 'STAGE 11 SEWER BOSS',
      faction: 'dino',
      quote: 'DROWN IN THE TOXIC FLOOD!!',
      hp: 660,
      speed: 152,
      zSpeed: 100,
      damage: 26,
      reach: 122,
      score: 20000,
      gold: 580,
      scale: 1.7,
      dino: true,
      boss: true,
      acidPool: true,
      weakElem: 'freeze',
      partName: 'TOXIC SAC',
      partDrop: 'bbq',
      armorMax: 170,
      grabable: false,
      colors: { body: '#15803d', bodyDark: '#052e16', belly: '#bef264', stripe: '#a855f7', metal: '#22d3ee', eye: '#fde047' }
    },
    boss_sky: {
      name: 'AERO-RAPTOR ACE',
      role: 'STAGE 12 SKY BOSS',
      faction: 'dino',
      quote: 'NO ONE SURVIVES THE SKY BRIDGE GALE!!',
      hp: 700,
      speed: 182,
      zSpeed: 112,
      damage: 27,
      reach: 116,
      score: 24000,
      gold: 700,
      scale: 1.56,
      dino: true,
      boss: true,
      flyer: true,
      weakElem: 'poison',
      partName: 'JET WING',
      partDrop: 'cryo_bomb',
      armorMax: 175,
      grabable: false,
      colors: { body: '#0284c7', bodyDark: '#0c4a6e', belly: '#e0f2fe', stripe: '#f97316', metal: '#fde047', eye: '#f43f5e' }
    },
    // #17 Timed 20s Bounty Hunter Assassin (drops guaranteed Mythic weapon!)
    bounty_hunter: {
      name: 'ZERO-CLAW',
      role: 'BOUNTY ASSASSIN',
      faction: 'syndicate',
      hp: 195,
      speed: 205,
      zSpeed: 132,
      damage: 19,
      reach: 84,
      bountyHunter: true,
      teleNinja: true,
      hasKnife: true,
      score: 5000,
      gold: 260,
      scale: 1.12,
      armorMax: 65,
      grabable: true,
      colors: { skin: '#e2e8f0', skinShade: '#94a3b8', hair: '#fde047', shirt: '#18181b', jacketDark: '#09090b', pants: '#27272a', accent: '#facc15' }
    },
    // #13 Multi-Part Screen-Spanning Omega Dino-Titan Boss (Left Claw / Right Cannon / Core Reactor)
    counterfighter: {
      name: 'MASON', role: 'COUNTERFIGHTER', faction: 'syndicate', hp: 112, speed: 116, zSpeed: 82, damage: 14, reach: 72, score: 850, gold: 42, scale: 1.04, grabable: true, counterfighter: true, colors: { skin: '#d6a17d', skinShade: '#a66f50', hair: '#111827', shirt: '#0f766e', jacketDark: '#134e4a', pants: '#334155', accent: '#2dd4bf' }
    },
    commander: {
      name: 'CAPTAIN VEX', role: 'SYNDICATE COMMANDER', faction: 'syndicate', hp: 148, speed: 102, zSpeed: 74, damage: 17, reach: 78, score: 1250, gold: 70, scale: 1.12, armorMax: 42, grabable: true, commander: true, colors: { skin: '#c58d6b', skinShade: '#8f5e45', hair: '#facc15', shirt: '#7f1d1d', jacketDark: '#450a0a', pants: '#1e293b', accent: '#f97316' }
    },
    boss_titan: {
      name: 'OMEGA DINO-TITAN',
      role: 'STAGE 13 ORBITAL BOSS',
      faction: 'dino',
      quote: 'ORBITAL DREADNOUGHT ONLINE — PREPARE FOR EXTINCTION!!',
      hp: 960,
      speed: 96,
      zSpeed: 74,
      damage: 30,
      reach: 160,
      score: 36000,
      gold: 1200,
      scale: 2.15,
      dino: true,
      boss: true,
      titanBoss: true,
      weakElem: 'shock',
      partName: 'TITAN CORE',
      partDrop: 'mythic_blade',
      armorMax: 220,
      grabable: false,
      colors: { body: '#1e1b4b', bodyDark: '#090d1f', belly: '#38bdf8', stripe: '#f43f5e', metal: '#facc15', eye: '#ef4444' }
    }
  };

  // 5x7 crisp bitmap arcade pixel font
  R.FONT = {
    A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
    B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
    C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
    D: ['11100', '10010', '10001', '10001', '10001', '10010', '11100'],
    E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
    F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
    G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
    H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
    I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
    J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
    K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
    L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
    M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
    N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
    O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
    Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
    R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
    S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
    T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
    U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
    V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
    W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
    X: ['10001', '01010', '00100', '00100', '00100', '01010', '10001'],
    Y: ['10001', '01010', '00100', '00100', '00100', '00100', '00100'],
    Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
    0: ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
    1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    2: ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
    3: ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
    4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
    5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
    7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
    8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
    9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
    ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
    '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
    '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
    '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
    '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
    '.': ['00000', '00000', '00000', '00000', '00000', '00000', '00100'],
    ':': ['00000', '00100', '00000', '00000', '00000', '00100', '00000'],
    '+': ['00000', '00100', '00100', '01110', '00100', '00100', '00000'],
    '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
    "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
    '>': ['01000', '00100', '00010', '00001', '00010', '00100', '01000'],
    '<': ['00010', '00100', '01000', '10000', '01000', '00100', '00010'],
    '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
    ',': ['00000', '00000', '00000', '00000', '00000', '00100', '01000'],
    '·': ['00000', '00000', '00100', '01110', '00100', '00000', '00000'],
    '"': ['01010', '01010', '00000', '00000', '00000', '00000', '00000'],
    '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
    ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
    '^': ['00100', '01010', '10001', '00000', '00000', '00000', '00000'],
    '*': ['00100', '10101', '01110', '11111', '01110', '10101', '00100']
  };
})(window.ROOK);
