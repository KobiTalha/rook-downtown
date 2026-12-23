'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS (v4.0.0 ULTIMATE ARCADE EDITION)
   Core Configuration, Difficulty Modes, Game Modes (Arcade / Boss Rush / Endless),
   4 Heroes (incl. Unlockable CYBER-ROOK), Gold Shop, Global/Local Leaderboard &
   Shareable Arcade Scorecard PNG Generator
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  R.VERSION = '6.0.0';
  R.W = 960;
  R.H = 540;

  R.Z_MIN = 318;
  R.Z_MAX = 508;
  R.Z_HIT_DEPTH = 30;
  R.GRAVITY = 2100;

  R.CLOUD_CONFIG = {
    projectId: '',
    databaseId: '',
    apiKey: ''
  };

  R.store = {
    get(k, fallback) {
      try {
        const v = window.localStorage.getItem(k);
        return v === null ? fallback : v;
      } catch (_) {
        return fallback;
      }
    },
    set(k, v) {
      try {
        window.localStorage.setItem(k, String(v));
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

  // #16 Unlockable Hero Color Skins (unlock via Medals!)
  R.SKIN_PRESETS = [
    { id: 'classic', name: 'CLASSIC', reqMedals: 0, color: '#fde047' },
    { id: 'neon', name: 'CYBER NEON', reqMedals: 2, color: '#22d3ee' },
    { id: 'gold', name: 'GOLD LEGEND', reqMedals: 5, color: '#facc15' }
  ];

  R.isSkinUnlocked = function (idx) {
    const sk = R.SKIN_PRESETS[idx] || R.SKIN_PRESETS[0];
    return R.Medals.load().length >= sk.reqMedals;
  };

  R.getHeroPalette = function (hero, skinIdx) {
    const base = hero.palette;
    const sk = R.SKIN_PRESETS[skinIdx || 0];
    if (!sk || sk.id === 'classic') return base;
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

  // #20 Customizable Settings, Touch Layout Scale/Opacity & Key Remapping
  const DEFAULT_SETTINGS = {
    touchScale: 1.0,
    touchOpacity: 0.88,
    screenShake: true,
    reducedFlash: false,
    autoCombo: false,
    keys: {
      attack: 'KeyJ',
      jump: 'Space',
      special: 'KeyL',
      action: 'KeyE',
      rage: 'KeyR'
    }
  };

  R.Settings = (() => {
    let cur = null;
    function load() {
      try {
        const raw = R.store.get('rook_dino_settings', null);
        if (!raw) return Object.assign({}, DEFAULT_SETTINGS, { keys: Object.assign({}, DEFAULT_SETTINGS.keys) });
        const d = JSON.parse(raw);
        return Object.assign({}, DEFAULT_SETTINGS, d, { keys: Object.assign({}, DEFAULT_SETTINGS.keys, d.keys || {}) });
      } catch (_) {
        return Object.assign({}, DEFAULT_SETTINGS, { keys: Object.assign({}, DEFAULT_SETTINGS.keys) });
      }
    }
    cur = load();
    return {
      get data() {
        return cur;
      },
      save() {
        R.store.set('rook_dino_settings', JSON.stringify(cur));
      },
      set(key, val) {
        cur[key] = val;
        this.save();
      },
      setKey(action, code) {
        if (!cur.keys) cur.keys = Object.assign({}, DEFAULT_SETTINGS.keys);
        cur.keys[action] = code;
        this.save();
      },
      reset() {
        cur = Object.assign({}, DEFAULT_SETTINGS, { keys: Object.assign({}, DEFAULT_SETTINGS.keys) });
        this.save();
      }
    };
  })();

  // Difficulty Presets
  R.DIFFICULTIES = [
    { id: 'easy', name: 'EASY', enemyHp: 0.75, enemyDmg: 0.7, lives: 5, scoreMult: 0.85, color: '#4ade80' },
    { id: 'arcade', name: 'ARCADE', enemyHp: 1.0, enemyDmg: 1.0, lives: 3, scoreMult: 1.0, color: '#fde047' },
    { id: 'maniac', name: 'MANIAC', enemyHp: 1.35, enemyDmg: 1.35, lives: 2, scoreMult: 1.5, color: '#ef4444' }
  ];

  // 5 Game Modes (Arcade, Boss Rush, Endless, Daily Challenge, Training Dojo)
  R.MODES = [
    { id: 'arcade', name: 'ARCADE', desc: '7 STAGES + SHOP' },
    { id: 'bossrush', name: 'BOSS RUSH', desc: '4 BOSS GAUNTLET' },
    { id: 'endless', name: 'ENDLESS', desc: 'SURVIVAL ARENA' },
    { id: 'daily', name: 'DAILY RUN', desc: R.Daily.mod.name },
    { id: 'dojo', name: 'DOJO MODE', desc: 'FREE PRACTICE' }
  ];

  // Between-Stage Gold Garage Shop Items
  R.SHOP_ITEMS = [
    { id: 'heal', name: 'FULL BBQ FEAST', desc: 'RESTORE 100% HP', cost: 140, color: '#4ade80' },
    { id: 'power', name: 'TURBO GLOVES', desc: '+18% ATTACK POWER', cost: 220, color: '#f97316' },
    { id: 'bazooka', name: 'BAZOOKA CRATE', desc: 'START WITH BAZOOKA', cost: 200, color: '#38bdf8' },
    { id: 'life', name: 'EXTRA LIFE 1UP', desc: '+1 ARCADE LIFE', cost: 340, color: '#fde047' }
  ];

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

  // Top-10 Hall of Fame Leaderboard (Local + Global Firestore REST sync when configured)
  const DEFAULT_BOARD = [
    { name: 'ROK', score: 24000, hero: 'ROOK', mode: 'ARCADE' },
    { name: 'JCK', score: 18500, hero: 'JACK', mode: 'ARCADE' },
    { name: 'HNA', score: 14000, hero: 'HANNA', mode: 'ENDLESS' },
    { name: 'REX', score: 9500, hero: 'ROOK', mode: 'BOSS RUSH' },
    { name: 'DNO', score: 5000, hero: 'JACK', mode: 'ARCADE' }
  ];

  R.Leaderboard = {
    isCloudActive() {
      return !!(R.CLOUD_CONFIG.projectId && R.CLOUD_CONFIG.databaseId);
    },
    load() {
      try {
        const raw = R.store.get('rook_dino_board', null);
        if (!raw) return DEFAULT_BOARD.map((e) => Object.assign({}, e));
        const arr = JSON.parse(raw);
        if (!Array.isArray(arr) || arr.length === 0) return DEFAULT_BOARD.map((e) => Object.assign({}, e));
        return arr.slice(0, 10);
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
      const entry = {
        name: clean,
        score: Math.floor(score),
        hero: heroName || 'ROOK',
        mode: modeName || 'ARCADE'
      };
      list.push(entry);
      list.sort((a, b) => b.score - a.score);
      const top = list.slice(0, 10);
      R.store.set('rook_dino_board', JSON.stringify(top));
      if (this.isCloudActive()) this.pushCloud(entry);
      return top;
    },
    async fetchCloud() {
      if (!this.isCloudActive()) return null;
      try {
        const c = R.CLOUD_CONFIG;
        const url =
          'https://firestore.googleapis.com/v1/projects/' +
          encodeURIComponent(c.projectId) +
          '/databases/' +
          encodeURIComponent(c.databaseId) +
          '/documents/scores?pageSize=25' +
          (c.apiKey ? '&key=' + encodeURIComponent(c.apiKey) : '');
        const res = await fetch(url);
        if (!res.ok) return null;
        const data = await res.json();
        const docs = Array.isArray(data.documents) ? data.documents : [];
        const rows = docs
          .map((d) => {
            const f = d.fields || {};
            return {
              name: (f.name && f.name.stringValue) || 'AAA',
              score: Number((f.score && (f.score.integerValue || f.score.doubleValue)) || 0),
              hero: (f.hero && f.hero.stringValue) || 'ROOK',
              mode: (f.mode && f.mode.stringValue) || 'ARCADE'
            };
          })
          .filter((r) => r.score > 0);
        rows.sort((a, b) => b.score - a.score);
        if (rows.length > 0 && R.World) {
          R.World.leaderboard = rows.slice(0, 10);
          R.World.cloudSynced = true;
        }
        return rows.slice(0, 10);
      } catch (_) {
        return null;
      }
    },
    async pushCloud(entry) {
      if (!this.isCloudActive()) return false;
      try {
        const c = R.CLOUD_CONFIG;
        const url =
          'https://firestore.googleapis.com/v1/projects/' +
          encodeURIComponent(c.projectId) +
          '/databases/' +
          encodeURIComponent(c.databaseId) +
          '/documents/scores' +
          (c.apiKey ? '?key=' + encodeURIComponent(c.apiKey) : '');
        const body = {
          fields: {
            name: { stringValue: entry.name },
            score: { integerValue: String(entry.score) },
            hero: { stringValue: entry.hero },
            mode: { stringValue: entry.mode },
            createdAt: { integerValue: String(Date.now()) }
          }
        };
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        if (res.ok) this.fetchCloud();
        return res.ok;
      } catch (_) {
        return false;
      }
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
    }
  ];

  // Pickable Street Weapons (10 total!)
  R.WEAPONS = {
    pipe: {
      name: 'STEEL PIPE',
      short: 'PIPE',
      kind: 'melee',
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
      damage: 65,
      reach: 260,
      uses: 3,
      knockdown: true,
      color: '#ef4444',
      accent: '#fde047'
    }
  };

  // Food & Treasure Items (Treasure also awards spendable Gold!)
  R.ITEMS = {
    bbq: { name: 'ROAST BBQ', kind: 'heal', value: 58, score: 300, gold: 25, color: '#f97316' },
    burger: { name: 'BURGER', kind: 'heal', value: 34, score: 200, gold: 15, color: '#fbbf24' },
    soda: { name: 'COLA', kind: 'heal', value: 20, score: 150, gold: 10, color: '#38bdf8' },
    gold: { name: 'GOLD BAR', kind: 'score', value: 1500, gold: 120, color: '#fde047' },
    watch: { name: 'GOLD WATCH', kind: 'score', value: 900, gold: 75, color: '#f59e0b' },
    token: { name: 'ARCADE COIN', kind: 'score', value: 1200, gold: 95, color: '#22d3ee' }
  };

  // Enemy, Dinosaur & Boss Archetypes
  R.ENEMY_TYPES = {
    punk: {
      name: 'FERRIS',
      role: 'STREET PUNK',
      hp: 65,
      speed: 128,
      zSpeed: 86,
      damage: 9,
      reach: 60,
      score: 450,
      gold: 25,
      scale: 1.0,
      grabable: true,
      colors: { skin: '#e0a47d', skinShade: '#b87c58', hair: '#ec4899', shirt: '#334155', jacketDark: '#1e293b', pants: '#475569', accent: '#f472b6' }
    },
    knifer: {
      name: 'BLADE',
      role: 'KNIFE THUG',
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
      colors: { skin: '#d89b74', skinShade: '#ad724e', hair: '#111827', shirt: '#7f1d1d', jacketDark: '#450a0a', pants: '#1f2937', accent: '#ef4444' }
    },
    brawler: {
      name: 'CRUSHER',
      role: 'HEAVY BRAWLER',
      hp: 130,
      speed: 104,
      zSpeed: 72,
      damage: 17,
      reach: 72,
      score: 900,
      gold: 55,
      scale: 1.2,
      armor: 1,
      grabable: true,
      colors: { skin: '#c98863', skinShade: '#9e6241', hair: '#fbbf24', shirt: '#14532d', jacketDark: '#052e16', pants: '#1e293b', accent: '#4ade80' }
    },
    gunner: {
      name: 'POACHER',
      role: 'RIFLE POACHER',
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
      hp: 120,
      speed: 102,
      zSpeed: 76,
      damage: 15,
      reach: 70,
      score: 1050,
      gold: 65,
      scale: 1.14,
      shield: true,
      grabable: true,
      colors: { skin: '#d69c78', skinShade: '#9e6949', hair: '#0f172a', shirt: '#1e3a8a', jacketDark: '#0f172a', pants: '#1e293b', accent: '#38bdf8' }
    },
    raptor: {
      name: 'VELOCIRAPTOR',
      role: 'WILD DINO',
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
      grabable: false,
      colors: { body: '#9a3412', bodyDark: '#431407', belly: '#fed7aa', stripe: '#fde047', eye: '#ef4444' }
    },
    dummy: {
      name: 'DOJO DUMMY',
      role: 'PRACTICE BOT',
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
      grabable: false,
      colors: { skin: '#d58c6a', skinShade: '#9e5d40', hair: '#ef4444', shirt: '#1e1b4b', jacketDark: '#0f172a', pants: '#111827', accent: '#f59e0b' }
    },
    boss_conductor: {
      name: 'IRON CONDUCTOR',
      role: 'SUBWAY BOSS',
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
      grabable: false,
      colors: { skin: '#c48362', skinShade: '#8c5338', hair: '#cbd5e1', shirt: '#334155', jacketDark: '#0f172a', pants: '#1e293b', accent: '#f97316' }
    },
    boss_rex: {
      name: 'REX-MECH ALPHA',
      role: 'SWAMP BOSS',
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
      grabable: false,
      colors: { body: '#991b1b', bodyDark: '#631010', belly: '#fca5a5', stripe: '#450a0a', metal: '#64748b', eye: '#22d3ee' }
    },
    boss_fessenden: {
      name: 'DR. FESSENDEN',
      role: 'FINAL VOLCANO BOSS',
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
