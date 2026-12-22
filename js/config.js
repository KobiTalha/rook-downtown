'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS (v3.0.0 ARCADE DELUXE)
   Core Configuration, Heroes, Weapons (incl. UZI & Bazooka), Enemies,
   Boss Dialogues, Top-5 Arcade Leaderboard & 5x7 Pixel Font
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  R.VERSION = '3.0.0';
  R.W = 960;
  R.H = 540;

  // 2.5D belt-scroller walkable depth band (screen Y = z - yHeight)
  R.Z_MIN = 318;
  R.Z_MAX = 508;
  R.Z_HIT_DEPTH = 30;
  R.GRAVITY = 2100;

  // Safe persistent storage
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

  // Classic 3-Letter Arcade Hall of Fame Leaderboard (Top 5)
  const DEFAULT_BOARD = [
    { name: 'ROK', score: 24000, hero: 'ROOK' },
    { name: 'JCK', score: 18500, hero: 'JACK' },
    { name: 'HNA', score: 14000, hero: 'HANNA' },
    { name: 'REX', score: 9500, hero: 'ROOK' },
    { name: 'DNO', score: 5000, hero: 'JACK' }
  ];

  R.Leaderboard = {
    load() {
      try {
        const raw = R.store.get('rook_dino_board', null);
        if (!raw) return DEFAULT_BOARD.map((e) => Object.assign({}, e));
        const arr = JSON.parse(raw);
        if (!Array.isArray(arr) || arr.length === 0) return DEFAULT_BOARD.map((e) => Object.assign({}, e));
        return arr.slice(0, 5);
      } catch (_) {
        return DEFAULT_BOARD.map((e) => Object.assign({}, e));
      }
    },
    qualifies(score) {
      if (score <= 0) return false;
      const list = this.load();
      return list.length < 5 || score > list[list.length - 1].score;
    },
    add(initials, score, heroName) {
      const list = this.load();
      const clean = String(initials || 'AAA').toUpperCase().replace(/[^A-Z0-9]/g, 'A').slice(0, 3).padEnd(3, 'A');
      list.push({ name: clean, score: Math.floor(score), hero: heroName || 'ROOK' });
      list.sort((a, b) => b.score - a.score);
      const top = list.slice(0, 5);
      R.store.set('rook_dino_board', JSON.stringify(top));
      return top;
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

  // 3 Playable Arcade Heroes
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
      bio: 'HEAVY KNUCKLES & POWER THROWS',
      speed: 234,
      zSpeed: 150,
      power: 1.25,
      weaponBonus: 1.08,
      jumpV: 695,
      maxHp: 140,
      specialName: 'TIGER UPPERCUT',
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
      bio: 'WEAPON MASTER & ACROBATICS',
      speed: 256,
      zSpeed: 170,
      power: 0.96,
      weaponBonus: 1.45,
      jumpV: 755,
      maxHp: 115,
      specialName: 'TEMPEST SPIN',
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
    }
  ];

  // Pickable Street Weapons (including new UZI SMG & BAZOOKA!)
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

  // Food & Treasure items
  R.ITEMS = {
    bbq: { name: 'ROAST BBQ', kind: 'heal', value: 58, score: 300, color: '#f97316' },
    burger: { name: 'BURGER', kind: 'heal', value: 34, score: 200, color: '#fbbf24' },
    soda: { name: 'COLA', kind: 'heal', value: 20, score: 150, color: '#38bdf8' },
    gold: { name: 'GOLD BAR', kind: 'score', value: 1500, color: '#fde047' },
    watch: { name: 'GOLD WATCH', kind: 'score', value: 900, color: '#f59e0b' },
    token: { name: 'ARCADE COIN', kind: 'score', value: 1200, color: '#22d3ee' }
  };

  // Enemy, Dinosaur & Boss Archetypes (with Boss Intro Dialogues!)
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
      scale: 1.02,
      grabable: true,
      colors: { skin: '#d6a07d', skinShade: '#a67554', hair: '#451a03', shirt: '#713f12', jacketDark: '#422006', pants: '#365314', accent: '#facc15' }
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
      scale: 1.08,
      dino: true,
      ranged: true,
      spit: true,
      grabable: false,
      colors: { body: '#0f766e', bodyDark: '#115e59', belly: '#99f6e4', stripe: '#f97316', eye: '#fde047' }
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
      scale: 1.42,
      boss: true,
      flamer: true,
      grabable: false,
      colors: { skin: '#c48362', skinShade: '#8c5338', hair: '#cbd5e1', shirt: '#334155', jacketDark: '#0f172a', pants: '#1e293b', accent: '#f97316' }
    },
    boss_rex: {
      name: 'REX-MECH ALPHA',
      role: 'FINAL BOSS',
      quote: 'APEX CYBORG ONLINE... ROAAAR!!',
      hp: 560,
      speed: 154,
      zSpeed: 96,
      damage: 24,
      reach: 118,
      score: 12000,
      scale: 1.65,
      dino: true,
      boss: true,
      grabable: false,
      colors: { body: '#991b1b', bodyDark: '#631010', belly: '#fca5a5', stripe: '#450a0a', metal: '#64748b', eye: '#22d3ee' }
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
    '^': ['00100', '01010', '10001', '00000', '00000', '00000', '00000']
  };
})(window.ROOK);
