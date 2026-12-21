'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS
   Core Configuration, Data Tables, Pixel Font & Helpers
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  R.VERSION = '2.0.0';
  R.W = 960;
  R.H = 540;

  // 2.5D belt-scroller walkable depth band (screen Y = z - yHeight)
  R.Z_MIN = 318;
  R.Z_MAX = 508;
  R.Z_HIT_DEPTH = 30;
  R.GRAVITY = 2100;

  // Safe persistent storage (never crashes on file:// or private mode)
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

  // 3 Playable Arcade Heroes (Mustapha / Jack / Hannah inspired originals)
  R.HEROES = [
    {
      id: 'rook',
      name: 'ROOK',
      title: 'STREET STRIKER',
      bio: 'BLITZ SPEED & FLYING KICKS',
      speed: 265,
      zSpeed: 165,
      power: 1.0,
      weaponBonus: 1.0,
      jumpV: 720,
      maxHp: 120,
      specialName: 'CYCLONE KICK',
      stats: { speed: 5, power: 3, tech: 4 },
      palette: {
        skin: '#e8b08a',
        hair: '#1f161c',
        jacket: '#eab308',
        jacketDark: '#a16207',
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
      speed: 230,
      zSpeed: 148,
      power: 1.25,
      weaponBonus: 1.05,
      jumpV: 690,
      maxHp: 140,
      specialName: 'TIGER UPPERCUT',
      stats: { speed: 3, power: 5, tech: 3 },
      palette: {
        skin: '#df9f76',
        hair: '#2a1a12',
        jacket: '#b91c1c',
        jacketDark: '#7f1d1d',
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
      speed: 252,
      zSpeed: 168,
      power: 0.95,
      weaponBonus: 1.45,
      jumpV: 750,
      maxHp: 115,
      specialName: 'TEMPEST SPIN',
      stats: { speed: 4, power: 3, tech: 5 },
      palette: {
        skin: '#f0bc96',
        hair: '#7c2d12',
        jacket: '#0ea5e9',
        jacketDark: '#0369a1',
        shirt: '#fef3c7',
        pants: '#1e293b',
        pantsDark: '#0f172a',
        boots: '#92400e',
        accent: '#22d3ee',
        cap: null
      }
    }
  ];

  // Weapons that can be picked up off the street or dropped from crates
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
      reach: 78,
      uses: 7,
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
      knockdown: true,
      bulletSpeed: 980,
      pierce: false,
      color: '#94a3b8',
      accent: '#fbbf24'
    },
    shotgun: {
      name: 'RIOT SHOTGUN',
      short: 'SHOTGUN',
      kind: 'gun',
      damage: 42,
      reach: 420,
      uses: 5,
      knockdown: true,
      bulletSpeed: 880,
      pierce: true,
      spread: 3,
      color: '#475569',
      accent: '#f97316'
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
    bbq: { name: 'ROAST BBQ', kind: 'heal', value: 55, score: 300, color: '#f97316' },
    burger: { name: 'BURGER', kind: 'heal', value: 32, score: 200, color: '#fbbf24' },
    soda: { name: 'COLA', kind: 'heal', value: 18, score: 150, color: '#38bdf8' },
    gold: { name: 'GOLD BAR', kind: 'score', value: 1500, color: '#fde047' },
    watch: { name: 'GOLD WATCH', kind: 'score', value: 900, color: '#f59e0b' },
    token: { name: 'ARCADE COIN', kind: 'score', value: 1200, color: '#22d3ee' }
  };

  // Enemy & Dinosaur Archetypes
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
      colors: { skin: '#e0a47d', hair: '#ec4899', shirt: '#334155', pants: '#475569', accent: '#f472b6' }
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
      colors: { skin: '#d89b74', hair: '#111827', shirt: '#7f1d1d', pants: '#1f2937', accent: '#ef4444' }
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
      colors: { skin: '#c98863', hair: '#fbbf24', shirt: '#14532d', pants: '#1e293b', accent: '#4ade80' }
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
      colors: { skin: '#d6a07d', hair: '#451a03', shirt: '#713f12', pants: '#365314', accent: '#facc15' }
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
      colors: { body: '#15803d', belly: '#bef264', stripe: '#052e16', eye: '#facc15' }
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
      colors: { body: '#0f766e', belly: '#99f6e4', stripe: '#f97316', eye: '#fde047' }
    },
    boss_vice: {
      name: 'VICE THE BUTCHER',
      role: 'STAGE 1 BOSS',
      hp: 360,
      speed: 146,
      zSpeed: 96,
      damage: 20,
      reach: 88,
      score: 5000,
      scale: 1.38,
      boss: true,
      grabable: false,
      colors: { skin: '#d58c6a', hair: '#ef4444', shirt: '#1e1b4b', pants: '#111827', accent: '#f59e0b' }
    },
    boss_rex: {
      name: 'REX-MECH ALPHA',
      role: 'FINAL BOSS',
      hp: 540,
      speed: 152,
      zSpeed: 95,
      damage: 24,
      reach: 118,
      score: 12000,
      scale: 1.65,
      dino: true,
      boss: true,
      grabable: false,
      colors: { body: '#991b1b', belly: '#fca5a5', stripe: '#450a0a', metal: '#64748b', eye: '#22d3ee' }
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
    '·': ['00000', '00000', '00100', '01110', '00100', '00000', '00000']
  };
})(window.ROOK);
