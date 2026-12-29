'use strict';
/* ============================================================================
   ROOK: DINO STREETS — v14.0.0 GRAPHICS-FIRST FOUNDATION
   Stage-matched directional lighting, 3-tone color shading, offscreen sprite/
   portrait LRU cache, and 60fps performance quality guard. Zero dependencies.
   ============================================================================ */
(function (R) {
  const clamp = R.clamp || ((v, a, b) => Math.max(a, Math.min(b, v)));

  // Fast hex parser + 3-tone cel-shade cache so we never allocate regexes per frame
  const hexCache = Object.create(null);
  function parseHex(hex) {
    if (!hex || typeof hex !== 'string') return [148, 163, 184];
    if (hexCache[hex]) return hexCache[hex];
    let h = hex.trim();
    if (h[0] === '#') h = h.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h.slice(0, 6), 16);
    if (Number.isNaN(n)) return [148, 163, 184];
    const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    hexCache[hex] = rgb;
    return rgb;
  }

  const shadeCache = Object.create(null);
  function shade(hex, amt) {
    if (!hex || hex === '#ffffff' && amt > 0) return hex || '#ffffff';
    const key = hex + '|' + amt;
    if (shadeCache[key]) return shadeCache[key];
    const [r, g, b] = parseHex(hex);
    const nr = clamp(Math.round(amt >= 0 ? r + (255 - r) * amt : r * (1 + amt)), 0, 255);
    const ng = clamp(Math.round(amt >= 0 ? g + (255 - g) * amt : g * (1 + amt)), 0, 255);
    const nb = clamp(Math.round(amt >= 0 ? b + (255 - b) * amt : b * (1 + amt)), 0, 255);
    const out = '#' + ((1 << 24) + (nr << 16) + (ng << 8) + nb).toString(16).slice(1);
    shadeCache[key] = out;
    return out;
  }

  // Stage-specific directional lighting profiles shared by backgrounds AND sprites!
  // dir: -1 = key light from left, 0 = overhead, +1 = key light from right
  const STAGE_LIGHT = {
    downtown: { dir: 1, key: '#fde68a', rim: '#38bdf8', amb: 'rgba(15,23,42,0.16)', reflect: '#38bdf8', reflectAlpha: 0.12 },
    highway:  { dir: 1, key: '#fed7aa', rim: '#fb923c', amb: 'rgba(45,18,12,0.12)', reflect: '#f59e0b', reflectAlpha: 0.08 },
    train:    { dir: -1, key: '#fef08a', rim: '#f97316', amb: 'rgba(30,15,25,0.14)', reflect: '#f97316', reflectAlpha: 0.09 },
    jungle:   { dir: -1, key: '#bbf7d0', rim: '#4ade80', amb: 'rgba(6,36,24,0.18)', reflect: '#22c55e', reflectAlpha: 0.14 },
    volcano:  { dir: 1, key: '#fca5a5', rim: '#f97316', amb: 'rgba(55,14,10,0.20)', reflect: '#ef4444', reflectAlpha: 0.16 },
    zoo:      { dir: 1, key: '#a5f3fc', rim: '#e879f9', amb: 'rgba(18,12,42,0.16)', reflect: '#e879f9', reflectAlpha: 0.15 },
    museum:   { dir: 0, key: '#fef3c7', rim: '#60a5fa', amb: 'rgba(12,18,38,0.16)', reflect: '#38bdf8', reflectAlpha: 0.13 },
    sewer:    { dir: -1, key: '#86efac', rim: '#22d3ee', amb: 'rgba(8,28,26,0.22)', reflect: '#10b981', reflectAlpha: 0.18 },
    sky:      { dir: 1, key: '#e0f2fe', rim: '#fde047', amb: 'rgba(14,32,64,0.10)', reflect: '#93c5fd', reflectAlpha: 0.10 },
    orbital:  { dir: -1, key: '#67e8f9', rim: '#c084fc', amb: 'rgba(10,14,36,0.18)', reflect: '#22d3ee', reflectAlpha: 0.15 },
    dockyards:{ dir: -1, key: '#cbd5e1', rim: '#38bdf8', amb: 'rgba(12,24,42,0.17)', reflect: '#38bdf8', reflectAlpha: 0.14 },
    quarry:   { dir: 1, key: '#fef08a', rim: '#f59e0b', amb: 'rgba(58,32,12,0.11)', reflect: '#f59e0b', reflectAlpha: 0.08 },
    substation:{ dir: 1, key: '#bae6fd', rim: '#22d3ee', amb: 'rgba(10,20,44,0.18)', reflect: '#22d3ee', reflectAlpha: 0.16 }
  };

  function getStageLighting(theme) {
    const t = theme || (R.World && R.STAGES && R.STAGES[R.World.stageIdx] && R.STAGES[R.World.stageIdx].theme) || 'downtown';
    return STAGE_LIGHT[t] || STAGE_LIGHT.downtown;
  }

  // Offscreen Canvas LRU Cache for pre-rendered portraits, props, pickups & pose-frame sprite stamps
  const TIER_BUDGETS = {
    high:     { cacheMax: 420, particleScale: 1.0,  maxParticles: 240 },
    balanced: { cacheMax: 260, particleScale: 0.72, maxParticles: 150 },
    low:      { cacheMax: 140, particleScale: 0.42, maxParticles: 80 }
  };

  function detectDeviceTier() {
    try {
      const cores = (typeof navigator !== 'undefined' && Number(navigator.hardwareConcurrency)) || 4;
      const mem = (typeof navigator !== 'undefined' && Number(navigator.deviceMemory)) || 4;
      const smallScreen = typeof window !== 'undefined' && Math.min(window.innerWidth || 960, window.innerHeight || 540) <= 500;
      if (cores <= 2 || mem <= 2) return 'low';
      if (cores <= 4 || mem <= 4 || smallScreen) return 'balanced';
      return 'high';
    } catch (_) {
      return 'balanced';
    }
  }

  function normalizePref(pref) {
    const p = String(pref || 'auto').toLowerCase();
    if (p === 'on' || p === 'low') return 'low';
    if (p === 'balanced' || p === 'med' || p === 'medium') return 'balanced';
    if (p === 'off' || p === 'high') return 'high';
    return 'auto';
  }

  const deviceTier = detectDeviceTier();
  const initialPref = normalizePref(R.Settings && R.Settings.data ? R.Settings.data.lowQuality : 'auto');
  const perfState = {
    mode: initialPref,
    deviceTier,
    tier: initialPref === 'auto' ? deviceTier : initialPref,
    fps: 60,
    lowTimer: 0,
    highTimer: 0
  };

  const cacheMap = new Map();
  let cacheHits = 0;
  let cacheMisses = 0;

  function trimCacheToBudget() {
    const cap = (TIER_BUDGETS[perfState.tier] || TIER_BUDGETS.balanced).cacheMax;
    while (cacheMap.size > cap) {
      const oldest = cacheMap.keys().next().value;
      cacheMap.delete(oldest);
    }
  }

  function syncTierGlobals() {
    trimCacheToBudget();
    if (R.V12) {
      R.V12.quality = perfState.tier;
      R.V12.qualityLock = perfState.mode;
    }
    if (R.World) {
      R.World.lowQualityActive = perfState.tier === 'low';
      R.World.particleBudget = (TIER_BUDGETS[perfState.tier] || TIER_BUDGETS.balanced).maxParticles;
    }
  }

  function setPerfMode(mode) {
    perfState.mode = normalizePref(mode);
    perfState.lowTimer = 0;
    perfState.highTimer = 0;
    perfState.tier = perfState.mode === 'auto' ? perfState.deviceTier : perfState.mode;
    syncTierGlobals();
    return perfState.tier;
  }

  function samplePerf(fps, dt) {
    const f = Number(fps) || 60;
    perfState.fps = f;
    const step = Math.max(0.016, Number(dt) || 0.45);
    const pref = normalizePref(R.Settings && R.Settings.data ? R.Settings.data.lowQuality : perfState.mode);
    if (pref !== perfState.mode) {
      setPerfMode(pref);
    }
    if (perfState.mode !== 'auto') {
      perfState.tier = perfState.mode;
      syncTierGlobals();
      return perfState.tier;
    }
    // Auto tier hysteresis: step down on sustained <46 FPS, step up on sustained >=57 FPS
    if (f < 46) {
      perfState.lowTimer += step;
      perfState.highTimer = 0;
      if (perfState.lowTimer >= 1.8) {
        perfState.lowTimer = 0;
        if (perfState.tier === 'high') perfState.tier = 'balanced';
        else if (perfState.tier === 'balanced') perfState.tier = 'low';
      }
    } else if (f >= 57) {
      perfState.highTimer += step;
      perfState.lowTimer = Math.max(0, perfState.lowTimer - step);
      if (perfState.highTimer >= 3.0) {
        perfState.highTimer = 0;
        if (perfState.tier === 'low') perfState.tier = 'balanced';
        else if (perfState.tier === 'balanced' && perfState.deviceTier === 'high') perfState.tier = 'high';
      }
    } else {
      perfState.lowTimer = Math.max(0, perfState.lowTimer - step * 0.5);
      perfState.highTimer = Math.max(0, perfState.highTimer - step * 0.5);
    }
    syncTierGlobals();
    return perfState.tier;
  }

  function getCachedCanvas(key, w, h, drawFn) {
    const existing = cacheMap.get(key);
    if (existing) {
      cacheHits++;
      cacheMap.delete(key);
      cacheMap.set(key, existing);
      return existing;
    }
    cacheMisses++;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    if (g) {
      g.imageSmoothingEnabled = false;
      drawFn(g, w, h);
    }
    cacheMap.set(key, c);
    trimCacheToBudget();
    return c;
  }

  function clearCache() {
    cacheMap.clear();
  }

  function getCacheStats() {
    const total = cacheHits + cacheMisses;
    const budget = TIER_BUDGETS[perfState.tier] || TIER_BUDGETS.balanced;
    return {
      entries: cacheMap.size,
      maxEntries: budget.cacheMax,
      tier: perfState.tier,
      mode: perfState.mode,
      deviceTier: perfState.deviceTier,
      hits: cacheHits,
      misses: cacheMisses,
      hitRate: total ? Math.round((cacheHits / total) * 100) : 100
    };
  }

  function getQuality() {
    return perfState.tier;
  }

  R.V14 = {
    version: '16.0.0',
    OUTLINE: '#090d16',
    shade,
    parseHex,
    getStageLighting,
    getQuality,
    perf: {
      get mode() { return perfState.mode; },
      get tier() { return perfState.tier; },
      get deviceTier() { return perfState.deviceTier; },
      get fps() { return perfState.fps; },
      budgets: TIER_BUDGETS,
      detectDeviceTier,
      setMode: setPerfMode,
      sample: samplePerf,
      getBudget() { return TIER_BUDGETS[perfState.tier] || TIER_BUDGETS.balanced; }
    },
    cache: {
      get: getCachedCanvas,
      clear: clearCache,
      stats: getCacheStats
    }
  };
})(window.ROOK);
