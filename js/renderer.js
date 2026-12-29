'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS (v4.0.0 ULTIMATE ARCADE EDITION)
   - Dynamic Weather (Downtown Sunset->Midnight + Streetlamp Glow, Jungle Lightning)
   - Outlined & Shaded 16-bit Fighters (4 Heroes incl. CYBER-ROOK), Overdrive Aura,
     Overhead Carried Crates/Barrels, Friendly Triceratops & Locked Dino Cages
   - Arcade Attract Mode (Title -> Hall of Fame -> Boss Showcase)
   - 4-Hero + Mode + Difficulty + Stage Selector, Gold Garage Shop & Share Card UI
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  const { W, H, Z_MIN, Z_MAX, clamp, hash, mixColor, TAU } = R;
  let ctx = null;
  let vignetteGrad = null;

  function init(context) {
    ctx = context;
    vignetteGrad = ctx.createRadialGradient(W / 2, H / 2, H * 0.44, W / 2, H / 2, H * 0.88);
    vignetteGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vignetteGrad.addColorStop(1, 'rgba(0,0,0,0.42)');
  }

  function rect(x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function orect(x, y, w, h, fill, stroke) {
    rect(x, y, w, h, fill);
    ctx.strokeStyle = stroke || '#090d16';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w) - 1, Math.round(h) - 1);
  }

  function circ(x, y, r, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  function ocirc(x, y, r, fill, stroke) {
    circ(x, y, r, fill);
    ctx.strokeStyle = stroke || '#090d16';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function limb(x1, y1, x2, y2, w, color, outline) {
    ctx.lineCap = 'round';
    if (outline !== false) {
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = w + 3.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  const gradCache = Object.create(null);
  function cachedGrad(key, x0, y0, x1, y1, stops) {
    let g = gradCache[key];
    if (!g) {
      g = ctx.createLinearGradient(x0, y0, x1, y1);
      for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
      gradCache[key] = g;
    }
    return g;
  }

  // v17.0.0 #17 Lazy-build stage parallax cache: bake current stage static layers on demand,
  // free previous stage canvases immediately on stage transition!
  const lazyParallax = { activeStageKey: null, layers: Object.create(null), builds: 0, clears: 0 };
  function syncLazyParallaxStage(stageKey) {
    if (lazyParallax.activeStageKey !== stageKey) {
      for (const k in lazyParallax.layers) {
        const c = lazyParallax.layers[k];
        if (c) { c.width = 0; c.height = 0; }
      }
      lazyParallax.layers = Object.create(null);
      if (lazyParallax.activeStageKey !== null) lazyParallax.clears++;
      lazyParallax.activeStageKey = stageKey;
    }
  }
  function getLazyParallaxLayer(stageKey, layerId, w, h, buildFn) {
    syncLazyParallaxStage(stageKey);
    let c = lazyParallax.layers[layerId];
    if (!c) {
      c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      buildFn(g, w, h);
      lazyParallax.layers[layerId] = c;
      lazyParallax.builds++;
    }
    return c;
  }

  // Pre-rendered dual-ellipse contact shadow sprite (zero per-entity path/ellipse overhead!)
  let shadowStamp = null;
  function getShadowStamp() {
    if (shadowStamp) return shadowStamp;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 44;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(0,0,0,0.48)';
    g.beginPath();
    g.ellipse(64, 22, 60, 20, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,1)';
    g.beginPath();
    g.ellipse(64, 22, 44, 14, 0, 0, TAU);
    g.fill();
    shadowStamp = c;
    return c;
  }

  function shadow(x, y, rx, alpha) {
    const a = alpha == null ? 0.44 : alpha;
    const ry = Math.max(5.5, rx * 0.27);
    const stamp = getShadowStamp();
    const prev = ctx.globalAlpha;
    ctx.globalAlpha = prev * a;
    ctx.drawImage(stamp, (x - rx * 1.24) | 0, (y - ry * 1.24) | 0, Math.max(4, (rx * 2.48) | 0), Math.max(4, (ry * 2.48) | 0));
    ctx.globalAlpha = prev;
  }

  // Pre-rendered pixel-font string LRU cache (turns 100-400 fillRects into 1 drawImage!)
  const ptextCache = new Map();
  const PTEXT_CACHE_MAX = 360;

  function ptext(s, x, y, scale, color, align, shadowOn) {
    s = String(s).toUpperCase();
    const textScale = (R.Settings && R.Settings.data && R.Settings.data.textScale) || 1;
    scale = scale * textScale;
    const cw = 6 * scale;
    const tw = s.length * cw - scale;
    let sx = x;
    if (align === 'center') sx = x - tw / 2;
    else if (align === 'right') sx = x - tw;

    const col = color || '#ffffff';
    const sh = shadowOn !== false;
    if (s.length >= 2 && s.length <= 64 && scale >= 0.4 && scale <= 6) {
      const scKey = Math.round(scale * 20);
      const key = s + '|' + scKey + '|' + col + '|' + (sh ? 1 : 0);
      let entry = ptextCache.get(key);
      if (entry) {
        ctx.drawImage(entry.c, Math.round(sx), Math.round(y));
        return tw;
      }
      const sc = scKey / 20;
      const ccw = 6 * sc;
      const shOff = sh ? Math.max(2, Math.round(sc)) : 0;
      const bw = Math.max(2, Math.ceil(s.length * ccw - sc + shOff + 2));
      const bh = Math.max(2, Math.ceil(7 * sc + shOff + 2));
      const off = document.createElement('canvas');
      off.width = bw;
      off.height = bh;
      const gctx = off.getContext('2d');
      const drawPassOff = (ox, oy, c) => {
        gctx.fillStyle = c;
        const px = Math.ceil(sc);
        for (let i = 0; i < s.length; i++) {
          const g = R.FONT[s[i]] || R.FONT[' '];
          for (let row = 0; row < 7; row++) {
            const line = g[row];
            for (let colIdx = 0; colIdx < 5; colIdx++) {
              if (line[colIdx] === '1') {
                gctx.fillRect(
                  Math.round(i * ccw + colIdx * sc + ox),
                  Math.round(row * sc + oy),
                  px,
                  px
                );
              }
            }
          }
        }
      };
      if (sh) drawPassOff(shOff, shOff, 'rgba(4,6,14,0.88)');
      drawPassOff(0, 0, col);
      entry = { c: off };
      if (ptextCache.size >= PTEXT_CACHE_MAX) {
        const oldest = ptextCache.keys().next().value;
        ptextCache.delete(oldest);
      }
      ptextCache.set(key, entry);
      ctx.drawImage(off, Math.round(sx), Math.round(y));
      return tw;
    }

    const drawPass = (ox, oy, c) => {
      ctx.fillStyle = c;
      const px = Math.ceil(scale);
      for (let i = 0; i < s.length; i++) {
        const g = R.FONT[s[i]] || R.FONT[' '];
        for (let row = 0; row < 7; row++) {
          const line = g[row];
          for (let colIdx = 0; colIdx < 5; colIdx++) {
            if (line[colIdx] === '1') {
              ctx.fillRect(
                Math.round(sx + i * cw + colIdx * scale + ox),
                Math.round(y + row * scale + oy),
                px,
                px
              );
            }
          }
        }
      }
    };
    if (sh) drawPass(Math.max(2, scale), Math.max(2, scale), 'rgba(4,6,14,0.88)');
    drawPass(0, 0, col);
    return tw;
  }

  // #2 Auto-fit pixel text helper — shrinks scale cleanly so labels NEVER truncate or overflow!
  function ptextFit(s, x, y, maxW, baseScale, color, align, shadowOn) {
    const str = String(s || '').toUpperCase();
    const len = Math.max(1, str.length);
    const textScale = (R.Settings && R.Settings.data && R.Settings.data.textScale) || 1;
    const scaledBase = baseScale * textScale;
    const fullW = len * 6 * scaledBase - scaledBase;
    const shadowPad = shadowOn === false ? 0 : Math.max(2, scaledBase);
    const fitW = Math.max(8, maxW - shadowPad);
    const sc = fullW > fitW ? Math.max(0.28, (fitW / Math.max(1, fullW)) * scaledBase) : scaledBase;
    const yOff = (scaledBase - sc) * 3.5;
    return ptext(str, x, y + yOff, sc / textScale, color, align, shadowOn);
  }

  /* ------------------------------------------------------------------------
     4 DYNAMIC MULTI-LAYER PARALLAX WORLDS
     ------------------------------------------------------------------------ */
  const NEON_SIGNS = [
    ['GARAGE', '#38bdf8'],
    ['DINER', '#f472b6'],
    ['DINO BAR', '#facc15'],
    ['24H MART', '#fb923c'],
    ['ARCADE', '#4ade80'],
    ['MOTEL', '#c084fc']
  ];

  const dtFarStripCache = Object.create(null);
  function getDowntownFarStrip(dpStep, dpQ) {
    if (dtFarStripCache[dpStep]) return dtFarStripCache[dpStep];
    const fbw = 96;
    const tileW = fbw * 12; // 1152px seamless repeating skyline
    const c = document.createElement('canvas');
    c.width = tileW;
    c.height = Z_MIN;
    const g = c.getContext('2d');
    const bCol = dpQ > 0.5 ? '#0e1326' : '#1a1a35';
    const wCol = 'rgba(254,240,138,' + (0.62 + dpQ * 0.28).toFixed(2) + ')';
    for (let i = 0; i < 12; i++) {
      const bx = i * fbw;
      const bh = 95 + hash(i * 19) * 120;
      const bw = fbw - 10;
      g.fillStyle = bCol;
      g.fillRect(Math.round(bx), Math.round(Z_MIN - 72 - bh), bw, Math.round(bh + 72));
      g.fillStyle = wCol;
      const rows = Math.floor(bh / 22);
      for (let col = 0; col < 4; col++) {
        for (let r = 0; r < rows; r++) {
          if (hash(i * 53 + col * 11 + r * 29) > (0.58 - dpQ * 0.16)) {
            g.fillRect(Math.round(bx + 10 + col * 18), Math.round(Z_MIN - 62 - bh + r * 20), 9, 11);
          }
        }
      }
    }
    dtFarStripCache[dpStep] = c;
    return c;
  }

  let dtMidStripCache = null;
  function getDowntownMidStrip() {
    if (dtMidStripCache) return dtMidStripCache;
    const mbw = 220;
    const tileW = mbw * 6; // 1320px repeating storefronts
    const stripH = 152;
    const c = document.createElement('canvas');
    c.width = tileW;
    c.height = stripH;
    const g = c.getContext('2d');
    for (let i = 0; i < 6; i++) {
      const bx = i * mbw;
      const wallH = 124 + (hash(i * 31) > 0.5 ? 12 : 0);
      const top = stripH - wallH;
      g.fillStyle = i % 2 === 0 ? '#272438' : '#322636';
      g.fillRect(bx, top, mbw - 8, wallH);
      g.fillStyle = '#475569';
      g.fillRect(bx, top, mbw - 8, 7);
      g.fillStyle = '#0f172a';
      g.fillRect(bx + 16, stripH - 82, 76, 56);
      g.fillStyle = i % 3 === 0 ? '#1e3a5f' : '#312e81';
      g.fillRect(bx + 20, stripH - 78, 68, 48);
      g.fillStyle = '#334155';
      g.fillRect(bx + 112, stripH - 88, 82, 88);
      g.fillStyle = '#1e293b';
      for (let gr = 0; gr < 7; gr++) g.fillRect(bx + 114, stripH - 82 + gr * 11, 78, 2);
    }
    dtMidStripCache = c;
    return c;
  }

  // Dynamic Sunset -> Dusk -> Midnight Downtown!
  function drawDowntownBG(camX, t, dayProg) {
    const dp = clamp(dayProg || 0, 0, 1);
    const dpStep = Math.round(dp * 12);
    const dpQ = dpStep / 12;
    const sky = cachedGrad('dt_sky_' + dpStep, 0, 0, 0, Z_MIN, [
      0, mixColor([19, 24, 54], [4, 7, 22], dpQ),
      0.42, mixColor([76, 38, 88], [15, 23, 56], dpQ),
      0.78, mixColor([201, 76, 56], [42, 24, 62], dpQ),
      1, mixColor([245, 158, 11], [74, 34, 68], dpQ)
    ]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, Z_MIN);

    // Twinkling stars fade in as night falls!
    if (dp > 0.15) {
      const baseA = clamp((dp - 0.15) * 1.1, 0, 0.85);
      ctx.fillStyle = 'rgba(226,240,255,' + baseA.toFixed(2) + ')';
      for (let s = 0; s < 32; s++) {
        ctx.fillRect((hash(s * 17) * W) | 0, (hash(s * 29) * 155) | 0, 2, 2);
      }
    }

    // Setting sun transforms into glowing night moon!
    const orbY = R.lerp(165, 86, dp);
    circ(W * 0.72, orbY, R.lerp(58, 34, dp), mixColor([253, 224, 71], [224, 242, 254], dp));
    if (dp < 0.55) {
      ctx.fillStyle = 'rgba(201,76,56,' + (0.65 * (1 - dp * 1.6)).toFixed(2) + ')';
      for (let s = 0; s < 5; s++) ctx.fillRect((W * 0.72 - 64) | 0, (orbY + 9 + s * 10) | 0, 128, (3 + s * 0.6) | 0);
    }

    // Cached far skyline strip (2 drawImages instead of 500+ fillRects!)
    const farStrip = getDowntownFarStrip(dpStep, dpQ);
    const farW = farStrip.width;
    const farOff = ((camX * 0.18) % farW + farW) % farW;
    ctx.drawImage(farStrip, -farOff | 0, 0);
    if (farW - farOff < W) ctx.drawImage(farStrip, (farW - farOff) | 0, 0);

    // Cached mid storefront strip + crisp edge-safe animated neon signs
    const midStrip = getDowntownMidStrip();
    const midW = midStrip.width;
    const midOff = ((camX * 0.65) % midW + midW) % midW;
    ctx.drawImage(midStrip, -midOff | 0, Z_MIN - midStrip.height);
    if (midW - midOff < W) ctx.drawImage(midStrip, (midW - midOff) | 0, Z_MIN - midStrip.height);

    const mbw = 220;
    const mStart = Math.floor((camX * 0.65) / mbw) - 1;
    for (let i = mStart; i < mStart + 7; i++) {
      const bx = i * mbw - camX * 0.65;
      const wallH = 124 + (hash(((i % 6) + 6) % 6 * 31) > 0.5 ? 12 : 0);
      // #3 Never clip storefront neon signs at left/right viewport edges!
      const sign = NEON_SIGNS[((i % NEON_SIGNS.length) + NEON_SIGNS.length) % NEON_SIGNS.length];
      const signX = bx + 20;
      const signW = 128;
      const signY = Z_MIN - wallH + 14;
      if (signX >= 10 && signX + signW <= W - 10) {
        const edgeDist = Math.min(signX - 10, (W - 10) - (signX + signW));
        const edgeFade = clamp(edgeDist / 26, 0, 1);
        const flick = Math.sin(t * 18 + i * 7) > 0.94 ? 0.45 : 1;
        const prevA = ctx.globalAlpha;
        ctx.globalAlpha = prevA * flick * edgeFade;
        rect(signX, signY, signW, 22, '#090d1a');
        ctx.strokeStyle = sign[1];
        ctx.lineWidth = 2 + dp * 0.6;
        ctx.strokeRect(signX, signY, signW, 22);
        ptextFit(sign[0], signX + signW / 2, signY + 5, signW - 14, 1.5, sign[1], 'center', false);
        ctx.globalAlpha = prevA;
      }
    }

    rect(0, Z_MIN - 14, W, 24, '#64748b');
    rect(0, Z_MIN + 8, W, 5, '#334155');
    const tileOff = camX % 72;
    ctx.fillStyle = 'rgba(15,23,42,0.28)';
    for (let x = -tileOff; x < W; x += 72) ctx.fillRect(x, Z_MIN - 14, 2, 22);

    ctx.fillStyle = cachedGrad('dt_road', 0, Z_MIN + 12, 0, H, [
      0, '#2e3444', 0.55, '#202533', 1, '#121622'
    ]);
    ctx.fillRect(0, Z_MIN + 12, W, H - (Z_MIN + 12));

    const dashOff = camX % 130;
    for (let x = -dashOff; x < W; x += 130) rect(x, (Z_MIN + Z_MAX) * 0.5 + 8, 66, 7, 'rgba(250,204,21,0.52)');

    // Streetlamps kept below storefront neon sign band so poles never occlude sign letters!
    const lampOff = camX % 340;
    for (let x = -lampOff + 140; x < W + 80; x += 340) {
      rect(x, Z_MIN - 90, 5, 86, '#0f172a');
      rect(x, Z_MIN - 90, 24, 4, '#0f172a');
      if (dp > 0.25) {
        ctx.fillStyle = 'rgba(254,240,138,' + (0.14 * dp).toFixed(2) + ')';
        ctx.beginPath();
        ctx.moveTo(x + 22, Z_MIN - 86);
        ctx.lineTo(x - 14, Z_MIN + 24);
        ctx.lineTo(x + 62, Z_MIN + 24);
        ctx.closePath();
        ctx.fill();
      }
      circ(x + 22, Z_MIN - 86, 5, '#fde68a');
    }
  }

  function drawHighwayBG(dist, t) {
    ctx.fillStyle = cachedGrad('hw_sky', 0, 0, 0, Z_MIN, [
      0, '#1e1b4b', 0.4, '#9d174d', 0.75, '#ea580c', 1, '#fde047'
    ]);
    ctx.fillRect(0, 0, W, Z_MIN);

    circ(W * 0.52, Z_MIN - 68, 72, '#fef08a');

    const mesaOff = (dist * 0.08) % 320;
    ctx.fillStyle = '#3b153c';
    for (let x = -mesaOff - 320; x < W + 320; x += 320) {
      ctx.beginPath();
      ctx.moveTo(x, Z_MIN - 28);
      ctx.lineTo(x + 60, Z_MIN - 115);
      ctx.lineTo(x + 170, Z_MIN - 115);
      ctx.lineTo(x + 235, Z_MIN - 46);
      ctx.lineTo(x + 280, Z_MIN - 88);
      ctx.lineTo(x + 320, Z_MIN - 28);
      ctx.closePath();
      ctx.fill();
    }

    rect(0, Z_MIN - 44, W, 30, '#1d4ed8');
    rect(0, Z_MIN - 44, W, 5, 'rgba(253,224,71,0.55)');

    const palmOff = (dist * 0.65) % 240;
    for (let x = -palmOff; x < W + 60; x += 240) {
      limb(x, Z_MIN - 14, x - 12, Z_MIN - 118, 9, '#271a14', false);
      ctx.fillStyle = '#14532d';
      for (let a = 0; a < 5; a++) {
        const ang = -Math.PI * 0.9 + a * 0.45;
        ctx.beginPath();
        ctx.ellipse(x - 12 + Math.cos(ang) * 26, Z_MIN - 118 + Math.sin(ang) * 14, 28, 7, ang, 0, TAU);
        ctx.fill();
      }
    }

    rect(0, Z_MIN - 16, W, 12, '#cbd5e1');
    rect(0, Z_MIN - 11, W, 3, '#64748b');
    const postOff = dist % 80;
    for (let x = -postOff; x < W; x += 80) rect(x, Z_MIN - 16, 6, 22, '#475569');

    rect(0, Z_MIN + 4, W, H - Z_MIN, '#1f2937');
    rect(0, Z_MIN + 4, W, 5, '#f59e0b');
    rect(0, Z_MAX + 6, W, 5, '#f59e0b');
    const laneOff = dist % 110;
    for (let l = 1; l <= 2; l++) {
      const ly = Z_MIN + ((Z_MAX - Z_MIN) / 3) * l;
      for (let x = -laneOff; x < W; x += 110) rect(x, ly, 58, 5, '#f8fafc');
    }

    const spdOff = (t * 900) % 240;
    for (let x = -spdOff; x < W; x += 240) rect(x, H - 16, 74, 3, 'rgba(255,255,255,0.2)');
  }

  function drawTrainBG(camX, scroll, t) {
    ctx.fillStyle = cachedGrad('tr_sky', 0, 0, 0, Z_MIN, [0, '#040714', 0.55, '#0f172a', 1, '#1e1b4b']);
    ctx.fillRect(0, 0, W, Z_MIN);

    circ(W * 0.82, 74, 28, '#e0f2fe');
    for (let s = 0; s < 24; s++) rect(hash(s * 17) * W, hash(s * 29) * 165, 2, 2, 'rgba(226,232,240,0.65)');

    const cityOff = (scroll * 0.22 + camX * 0.15) % 110;
    for (let i = -1; i < 12; i++) {
      const bx = i * 110 - cityOff;
      const bh = 85 + hash(Math.floor((scroll * 0.22) / 110) + i * 13) * 115;
      rect(bx, Z_MIN - 46 - bh, 94, bh + 50, '#0b1024');
      for (let r = 0; r < 5; r++) {
        rect(bx + 12, Z_MIN - 38 - bh + r * 18, 12, 8, 'rgba(56,189,248,0.52)');
        rect(bx + 44, Z_MIN - 38 - bh + r * 18, 12, 8, 'rgba(250,204,21,0.45)');
      }
    }

    const archOff = (scroll * 1.15) % 380;
    for (let x = -archOff; x < W + 120; x += 380) {
      rect(x, 42, 16, Z_MIN - 38, '#1e293b');
      rect(x - 14, 42, 44, 10, '#334155');
      const lit = Math.sin(t * 10 + x) > 0;
      circ(x + 8, 92, 6, lit ? '#facc15' : '#38bdf8');
      ctx.fillStyle = lit ? 'rgba(250,204,21,0.16)' : 'rgba(56,189,248,0.16)';
      ctx.beginPath();
      ctx.arc(x + 8, 92, 34, 0, TAU);
      ctx.fill();
    }
    rect(0, 56, W, 2, '#64748b');

    const vibrate = Math.sin(t * 42) * 1.2;
    ctx.fillStyle = cachedGrad('tr_roof', 0, Z_MIN - 6, 0, Z_MAX + 12, [0, '#475569', 0.5, '#334155', 1, '#1e293b']);
    ctx.fillRect(0, Z_MIN - 6 + vibrate, W, Z_MAX - Z_MIN + 18);

    rect(0, Z_MIN - 8 + vibrate, W, 6, '#facc15');
    rect(0, Z_MAX + 6 + vibrate, W, 7, '#f59e0b');

    const carLen = 460;
    const carOff = camX % carLen;
    for (let x = -carOff; x < W + carLen; x += carLen) {
      rect(x - 14, Z_MIN - 6 + vibrate, 28, Z_MAX - Z_MIN + 18, '#0f172a');
      rect(x - 10, Z_MIN + 4 + vibrate, 20, Z_MAX - Z_MIN - 2, '#1e293b');
      rect(x + 90, Z_MIN + 4 + vibrate, 82, 22, '#1e293b');
      rect(x + 280, Z_MIN + 4 + vibrate, 82, 22, '#1e293b');
      for (let g = 0; g < 6; g++) {
        rect(x + 96 + g * 12, Z_MIN + 8 + vibrate, 6, 14, '#0f172a');
        rect(x + 286 + g * 12, Z_MIN + 8 + vibrate, 6, 14, '#0f172a');
      }
    }

    rect(0, Z_MAX + 13 + vibrate, W, H - (Z_MAX + 13), '#0f172a');
    const winOff = camX % 96;
    for (let x = -winOff; x < W; x += 96) rect(x + 12, Z_MAX + 18 + vibrate, 54, 14, '#38bdf8');

    ctx.fillStyle = 'rgba(226,232,240,0.18)';
    for (let i = 0; i < 12; i++) {
      const wx = W - (((scroll * 1.8 + hash(i * 41) * W) % (W + 160)) - 40);
      const wy = 90 + hash(i * 19) * (H - 120);
      ctx.fillRect(wx, wy, 56 + hash(i * 7) * 50, 2);
    }
  }

  // Dynamic Jungle Storm with Lightning Bolt & Rain!
  function drawJungleBG(camX, t, lightning, lightningX) {
    ctx.fillStyle = cachedGrad('jg_sky', 0, 0, 0, Z_MIN, [0, '#041d24', 0.5, '#0f3d3e', 1, '#1e6b52']);
    ctx.fillRect(0, 0, W, Z_MIN);

    circ(W * 0.22, 92, 34, '#d1fae5');

    // Jagged Lightning Bolt in the storm sky!
    if (lightning > 0.2) {
      ctx.save();
      ctx.strokeStyle = 'rgba(224,242,254,' + clamp(lightning, 0, 1).toFixed(2) + ')';
      ctx.lineWidth = 4;
      ctx.beginPath();
      let lx = lightningX || 520;
      ctx.moveTo(lx, 0);
      for (let seg = 1; seg <= 6; seg++) {
        lx += (seg % 2 === 0 ? -18 : 22);
        ctx.lineTo(lx, seg * 46);
      }
      ctx.stroke();
      ctx.restore();
    }

    const cliffOff = camX * 0.2;
    for (let i = Math.floor(cliffOff / 260) - 1; i < Math.floor(cliffOff / 260) + 6; i++) {
      const x = i * 260 - cliffOff;
      rect(x, 85, 220, Z_MIN - 85, '#0b2d2b');
      if (i % 2 === 0) {
        rect(x + 92, 95, 42, Z_MIN - 95, '#38bdf8');
        ctx.fillStyle = 'rgba(224,242,254,0.55)';
        for (let k = 0; k < 5; k++) {
          const wy = 98 + ((t * 150 + k * 44) % (Z_MIN - 108));
          ctx.fillRect(x + 96 + (k % 3) * 11, wy, 7, 18);
        }
      }
    }

    const midOff = camX * 0.65;
    const pw = 240;
    for (let i = Math.floor(midOff / pw) - 1; i < Math.floor(midOff / pw) + 7; i++) {
      const x = i * pw - midOff;
      rect(x + 12, Z_MIN - 175, 44, 175, '#334155');
      rect(x + 6, Z_MIN - 182, 56, 12, '#475569');
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 22, Z_MIN - 175);
      ctx.quadraticCurveTo(x + 56, Z_MIN - 120, x + 24, Z_MIN - 55);
      ctx.stroke();

      if (i % 2 !== 0) {
        rect(x + 110, Z_MIN - 115, 58, 105, '#1e293b');
        const pulse = 0.72 + Math.sin(t * 4 + i) * 0.2;
        ctx.fillStyle = 'rgba(245,158,11,' + pulse.toFixed(2) + ')';
        ctx.fillRect(x + 118, Z_MIN - 104, 42, 82);
        circ(x + 139, Z_MIN - 64, 12, 'rgba(120,53,15,0.55)');
      }
    }

    ctx.fillStyle = cachedGrad('jg_floor', 0, Z_MIN, 0, H, [0, '#374151', 0.5, '#1f2937', 1, '#111827']);
    ctx.fillRect(0, Z_MIN, W, H - Z_MIN);

    const slabOff = camX % 120;
    ctx.strokeStyle = 'rgba(15,23,42,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = -slabOff; x < W; x += 120) {
      ctx.moveTo(x, Z_MIN);
      ctx.lineTo(x - 24, H);
    }
    ctx.stroke();
    rect(0, Z_MIN, W, 6, '#15803d');

    ctx.strokeStyle = 'rgba(186,230,253,0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 36; i++) {
      const rx = ((hash(i * 19) * W - t * 170) % W + W) % W;
      const ry = (hash(i * 23) * H + t * 520) % H;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 16);
    }
    ctx.stroke();

    if (lightning > 0.05) {
      ctx.fillStyle = 'rgba(224,242,254,' + (lightning * 0.28).toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

  // Stage 5: VOLCANO CORE LAB (Molten Magma Sky, Obsidian Lab & Bubbling Lava River!)
  function drawVolcanoBG(camX, t) {
    ctx.fillStyle = cachedGrad('vc_sky', 0, 0, 0, Z_MIN, [0, '#18050a', 0.45, '#450a0a', 0.82, '#9a3412', 1, '#ea580c']);
    ctx.fillRect(0, 0, W, Z_MIN);

    // Distant volcanic caldera peaks
    const peakOff = (camX * 0.14) % 340;
    ctx.fillStyle = '#27090d';
    for (let x = -peakOff - 340; x < W + 340; x += 340) {
      ctx.beginPath();
      ctx.moveTo(x, Z_MIN);
      ctx.lineTo(x + 95, 78);
      ctx.lineTo(x + 150, 78);
      ctx.lineTo(x + 250, Z_MIN);
      ctx.closePath();
      ctx.fill();
      // Glowing crater mouth
      rect(x + 104, 78, 38, 8, '#fde047');
    }

    // Mid-layer Obsidian Lab Pillars & Glowing Magma Pipes
    const midOff = camX * 0.58;
    const pw = 220;
    for (let i = Math.floor(midOff / pw) - 1; i < Math.floor(midOff / pw) + 7; i++) {
      const x = i * pw - midOff;
      rect(x, Z_MIN - 188, 52, 188, '#1e293b');
      rect(x + 8, Z_MIN - 180, 36, 170, '#0f172a');
      // Pulsing lava vat window
      const glow = 0.65 + Math.sin(t * 5 + i) * 0.28;
      ctx.fillStyle = 'rgba(249,115,22,' + glow.toFixed(2) + ')';
      ctx.fillRect(x + 14, Z_MIN - 146, 24, 92);
      rect(x + 52, Z_MIN - 130, pw - 52, 12, '#334155');
      rect(x + 52, Z_MIN - 127, pw - 52, 4, '#f97316');
    }

    // Steel Grate Bridge Roadway
    ctx.fillStyle = cachedGrad('vc_floor', 0, Z_MIN, 0, Z_MAX + 6, [0, '#334155', 0.5, '#1e293b', 1, '#0f172a']);
    ctx.fillRect(0, Z_MIN, W, Z_MAX - Z_MIN + 8);
    rect(0, Z_MIN, W, 6, '#f97316');
    rect(0, Z_MAX + 2, W, 5, '#ea580c');

    const grateOff = camX % 96;
    ctx.strokeStyle = 'rgba(249,115,22,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = -grateOff; x < W; x += 96) {
      ctx.moveTo(x, Z_MIN + 6);
      ctx.lineTo(x, Z_MAX + 2);
    }
    ctx.stroke();

    // Bubbling Molten Lava River at bottom edge!
    rect(0, Z_MAX + 7, W, H - (Z_MAX + 7), '#dc2626');
    for (let b = 0; b < 14; b++) {
      const bx = ((b * 82 - camX * 0.9 + Math.sin(t * 2 + b) * 18) % (W + 80) + W + 80) % (W + 80) - 40;
      const by = Z_MAX + 18 + (b % 3) * 10;
      const r = 5 + Math.abs(Math.sin(t * 4 + b * 1.7)) * 7;
      circ(bx, by, r, b % 2 === 0 ? '#f97316' : '#fde047');
    }

    // Floating Volcanic Embers
    for (let i = 0; i < 24; i++) {
      const ex = ((hash(i * 31) * W + Math.sin(t * 2 + i) * 28) % W + W) % W;
      const ey = ((H - ((t * 75 + hash(i * 19) * H) % H)) + H) % H;
      rect(ex, ey, 3, 3, i % 2 === 0 ? '#fde047' : '#f97316');
    }
  }

  // #19 Postgame Stage 6: NEON DINO ZOO BIODOME!
  function drawZooBG(camX, t) {
    ctx.fillStyle = cachedGrad('zoo_sky', 0, 0, 0, Z_MIN, [0, '#09031f', 0.5, '#1e1048', 1, '#3b0764']);
    ctx.fillRect(0, 0, W, Z_MIN);

    // Distant geodesic dome glass arches
    const domeOff = (camX * 0.22) % 240;
    ctx.strokeStyle = 'rgba(34,211,238,0.28)';
    ctx.lineWidth = 3;
    for (let x = -domeOff - 240; x < W + 240; x += 240) {
      ctx.beginPath();
      ctx.arc(x + 120, Z_MIN, 130, Math.PI, 0);
      ctx.stroke();
    }

    // Mid-layer Neon Containment Enclosures & Holographic Dino Tanks!
    const midOff = camX * 0.62;
    const pw = 240;
    for (let i = Math.floor(midOff / pw) - 1; i < Math.floor(midOff / pw) + 7; i++) {
      const x = i * pw - midOff;
      rect(x + 10, Z_MIN - 178, 200, 178, '#130b2e');
      ctx.strokeStyle = i % 2 === 0 ? '#e879f9' : '#22d3ee';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 14, Z_MIN - 170, 192, 162);
      // Glowing bio-glass window
      const pulse = 0.25 + Math.sin(t * 4 + i) * 0.1;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(232,121,249,' + pulse.toFixed(2) + ')' : 'rgba(34,211,238,' + pulse.toFixed(2) + ')';
      ctx.fillRect(x + 26, Z_MIN - 132, 168, 92);
      ptext(i % 2 === 0 ? 'BIODOME' : 'APEX ZOO', x + 110, Z_MIN - 160, 1.5, i % 2 === 0 ? '#f0abfc' : '#67e8f9', 'center', false);
    }

    // Neon Grid Walkway Floor
    ctx.fillStyle = cachedGrad('zoo_floor', 0, Z_MIN, 0, H, [0, '#1e1b4b', 0.55, '#0f172a', 1, '#090d1a']);
    ctx.fillRect(0, Z_MIN, W, H - Z_MIN);
    rect(0, Z_MIN, W, 5, '#e879f9');
    rect(0, Z_MAX + 4, W, 4, '#22d3ee');

    const tileOff = camX % 96;
    ctx.strokeStyle = 'rgba(34,211,238,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = -tileOff; x < W; x += 96) {
      ctx.moveTo(x, Z_MIN + 5);
      ctx.lineTo(x - 28, H);
    }
    ctx.stroke();
  }

  // #31 Stage 10: Dino Museum Night Heist BG + Alarm Lasers!
  function drawMuseumBG(camX, t) {
    const Wd = R.World;
    ctx.fillStyle = cachedGrad('mus_sky', 0, 0, 0, Z_MIN, [0, '#090d1f', 1, '#1e1b4b']);
    ctx.fillRect(0, 0, W, Z_MIN);

    // Grand marble hall columns & fossil skeleton displays
    const colOff = (camX * 0.45) % 240;
    for (let x = -colOff - 40; x < W + 240; x += 240) {
      orect(x, 42, 34, Z_MIN - 42, '#cbd5e1', '#1e293b');
      rect(x + 6, 48, 8, Z_MIN - 52, '#f8fafc');
      // Illuminated T-Rex fossil pedestal in display alcove
      orect(x + 76, 174, 118, 128, 'rgba(15,23,42,0.85)', '#facc15');
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 96, 266);
      ctx.lineTo(x + 124, 214);
      ctx.lineTo(x + 168, 206);
      ctx.stroke();
      for (let r = 0; r < 4; r++) rect(x + 114 + r * 12, 222, 4, 22, '#e2e8f0');
      orect(x + 154, 192, 28, 18, '#f8fafc', '#0f172a');
    }
    // Red Heist Alarm Sweep!
    if (Wd.alarmActive) {
      const a = 0.16 + Math.abs(Math.sin(t * 10)) * 0.22;
      ctx.fillStyle = 'rgba(239,68,68,' + a.toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let ly = 84; ly < Z_MIN; ly += 68) {
        ctx.moveTo(0, ly);
        ctx.lineTo(W, ly + Math.sin(t * 4 + ly) * 24);
      }
      ctx.stroke();
    }
    // Polished museum marble floor
    rect(0, Z_MIN, W, H - Z_MIN, '#1e293b');
    rect(0, Z_MIN, W, 6, '#facc15');
    const tileOff = camX % 96;
    ctx.strokeStyle = 'rgba(248,250,252,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = -tileOff; x < W; x += 96) {
      ctx.moveTo(x, Z_MIN + 6);
      ctx.lineTo(x - 24, H);
    }
    ctx.stroke();
  }

  // #32 Stage 11: Toxic Sewer Flood BG + Rising Water Level!
  function drawSewerBG(camX, t) {
    const Wd = R.World;
    rect(0, 0, W, Z_MIN, '#0b1914');
    const archOff = (camX * 0.5) % 210;
    for (let x = -archOff - 40; x < W + 210; x += 210) {
      orect(x, 38, 180, Z_MIN - 38, '#143326', '#052e16');
      ctx.fillStyle = '#071a12';
      ctx.beginPath();
      ctx.arc(x + 90, 148, 58, Math.PI, 0);
      ctx.lineTo(x + 148, Z_MIN);
      ctx.lineTo(x + 32, Z_MIN);
      ctx.closePath();
      ctx.fill();
      // Overhead toxic slime pipe
      orect(x + 10, 62, 160, 18, '#3f6212', '#052e16');
      circ(x + 90, 86 + ((t * 90 + x) % 160), 4, '#a3e635');
    }
    rect(0, Z_MIN, W, H - Z_MIN, '#1f2937');
    rect(0, Z_MIN, W, 8, '#4d7c0f');
    // Rising translucent toxic flood surge!
    if ((Wd.floodLevel || 0) > 0.02) {
      const fh = Math.round((H - Z_MIN) * Wd.floodLevel);
      const fy = H - fh;
      ctx.fillStyle = 'rgba(22, 163, 74, 0.36)';
      ctx.fillRect(0, fy, W, fh);
      ctx.strokeStyle = '#a3e635';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let wx = 0; wx <= W; wx += 32) {
        const wy = fy + Math.sin(t * 7 + wx * 0.04) * 4;
        if (wx === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }
  }

  // #33 Stage 12: Sky Bridge High-Altitude Gale BG!
  function drawSkyBG(camX, t) {
    const Wd = R.World;
    ctx.fillStyle = cachedGrad('sky_sky', 0, 0, 0, Z_MIN, [0, '#0284c7', 0.65, '#38bdf8', 1, '#e0f2fe']);
    ctx.fillRect(0, 0, W, Z_MIN);
    // Soaring parallax clouds
    const clOff = (camX * 0.2 + t * 28) % 320;
    for (let x = -clOff - 80; x < W + 320; x += 320) {
      circ(x + 80, 92, 34, 'rgba(255,255,255,0.75)');
      circ(x + 114, 86, 40, 'rgba(255,255,255,0.85)');
      circ(x + 150, 96, 30, 'rgba(255,255,255,0.75)');
    }
    // Suspension bridge towers & steel cables
    const towOff = (camX * 0.55) % 360;
    for (let x = -towOff - 60; x < W + 360; x += 360) {
      orect(x, 22, 30, Z_MIN - 22, '#dc2626', '#450a0a');
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let c = 1; c <= 4; c++) {
        ctx.moveTo(x + 15, 44);
        ctx.lineTo(x + 15 + c * 62, Z_MIN);
        ctx.moveTo(x + 15, 44);
        ctx.lineTo(x + 15 - c * 62, Z_MIN);
      }
      ctx.stroke();
    }
    // High-altitude steel deck
    rect(0, Z_MIN, W, H - Z_MIN, '#334155');
    rect(0, Z_MIN, W, 8, '#fde047');
    // Active gale wind streaks!
    if (Wd.windForce) {
      ctx.strokeStyle = 'rgba(224,242,254,0.68)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const dir = Math.sign(Wd.windForce);
        const wx = ((i * 97 + t * 620 * dir) % (W + 140) + (W + 140)) % (W + 140) - 70;
        const wy = 90 + (i * 29) % (H - 120);
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + dir * 68, wy);
      }
      ctx.stroke();
    }
  }

  // #19 Stage 13: Orbital Dino Carrier — Deep Space, Planet Horizon, Carrier Deck!
  function drawOrbitalBG(camX, t) {
    ctx.fillStyle = cachedGrad('orb_sky', 0, 0, 0, Z_MIN, [0, '#020617', 0.55, '#0f172a', 1, '#1e1b4b']);
    ctx.fillRect(0, 0, W, Z_MIN);
    // Twinkling starfield
    for (let s = 0; s < 56; s++) {
      const sx = ((hash(s * 31) * W * 2 - camX * 0.08) % W + W) % W;
      const sy = hash(s * 47) * (Z_MIN - 40);
      const a = 0.4 + 0.6 * Math.sin(t * 2.5 + s);
      ctx.fillStyle = 'rgba(224,242,254,' + a.toFixed(2) + ')';
      ctx.fillRect(sx, sy, s % 5 === 0 ? 3 : 2, s % 5 === 0 ? 3 : 2);
    }
    // Glowing blue Earth/Planet arc below horizon
    ctx.save();
    ctx.fillStyle = '#0369a1';
    ctx.beginPath();
    ctx.arc(W * 0.5, Z_MIN + 270, 390, Math.PI * 1.15, Math.PI * 1.85);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();
    // Hangar steel window struts
    const bayOff = (camX * 0.45) % 240;
    for (let x = -bayOff - 40; x < W + 240; x += 240) {
      orect(x, 0, 26, Z_MIN, '#1e293b', '#090d16');
      rect(x + 8, 22, 10, 48, '#38bdf8');
      rect(x + 8, 110, 10, 48, '#f43f5e');
    }
    rect(0, 0, W, 18, '#0f172a');
    rect(0, Z_MIN - 14, W, 14, '#334155');
    // Orbital Flight Deck with glowing cyan caution lines
    rect(0, Z_MIN, W, H - Z_MIN, '#1e293b');
    rect(0, Z_MIN, W, 6, '#38bdf8');
    const deckOff = camX % 120;
    ctx.strokeStyle = 'rgba(56,189,248,0.22)';
    ctx.lineWidth = 2;
    for (let x = -deckOff; x < W + 120; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, Z_MIN + 8);
      ctx.lineTo(x - 36, H);
      ctx.stroke();
    }
  }

  // v17.0.0 #5 Stage 7: Rust Dockyards — Harbor Sky, Gantry Cranes, Smuggler Barge, Timber/Concrete Pier!
  function drawDockyardsBG(camX, t) {
    const Wd = R.World;
    const sway = (Wd && Wd.bargeSway) || 0;
    const stageKey = 'dockyards_' + (Wd ? Wd.stageIdx : 9);
    // 1. Lazy-baked far harbor sky + distant port silhouette + cranes
    const farLayer = getLazyParallaxLayer(stageKey, 'far', 960, Z_MIN, (g, lw, lh) => {
      const sky = g.createLinearGradient(0, 0, 0, lh);
      sky.addColorStop(0, '#0b192c');
      sky.addColorStop(0.5, '#1e3a5f');
      sky.addColorStop(0.84, '#334155');
      sky.addColorStop(1, '#0f2942');
      g.fillStyle = sky;
      g.fillRect(0, 0, lw, lh);
      // Distant industrial skyline & shipping gantry cranes
      g.fillStyle = '#0f172a';
      for (let x = 0; x < lw; x += 160) {
        g.fillRect(x + 14, lh - 122, 46, 62);
        g.fillRect(x + 76, lh - 96, 62, 36);
        // Gantry crane silhouette
        g.fillStyle = '#1e293b';
        g.fillRect(x + 102, lh - 188, 10, 128);
        g.fillRect(x + 62, lh - 186, 94, 8);
        g.fillStyle = '#7c2d12';
        g.fillRect(x + 104, lh - 182, 6, 120);
        g.fillStyle = '#0f172a';
      }
      // Harbor water horizon band
      const water = g.createLinearGradient(0, lh - 64, 0, lh);
      water.addColorStop(0, '#0c4a6e');
      water.addColorStop(1, '#082f49');
      g.fillStyle = water;
      g.fillRect(0, lh - 64, lw, 64);
    });
    const farOff = Math.floor((camX * 0.22) % 960);
    ctx.drawImage(farLayer, -farOff, 0);
    if (farOff > 0) ctx.drawImage(farLayer, 960 - farOff, 0);

    // Animated harbor lighthouse beam + moonlight water shimmer
    ctx.save();
    const beamAngle = Math.sin(t * 0.85) * 0.42;
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(140, 88);
    ctx.lineTo(140 + Math.cos(beamAngle) * 520, 88 + Math.sin(beamAngle) * 260);
    ctx.lineTo(140 + Math.cos(beamAngle + 0.18) * 520, 88 + Math.sin(beamAngle + 0.18) * 260);
    ctx.closePath();
    ctx.fill();
    // Water wave glints
    ctx.globalAlpha = 0.34;
    for (let i = 0; i < 16; i++) {
      const wx = ((i * 74 - camX * 0.35 + Math.sin(t * 1.8 + i) * 14) % W + W) % W;
      const wy = Z_MIN - 52 + (i % 4) * 12;
      rect(wx, wy, 28 + (i % 3) * 10, 2, '#7dd3fc');
    }
    ctx.restore();

    // 2. Lazy-baked mid-ground rusted shipping containers & smuggler barge hull
    const midLayer = getLazyParallaxLayer(stageKey, 'mid', 960, Z_MIN, (g, lw, lh) => {
      const colors = [['#9a3412', '#c2410c', '#7c2d12'], ['#1e3a8a', '#2563eb', '#172554'], ['#14532d', '#15803d', '#052e16'], ['#7f1d1d', '#b91c1c', '#450a0a']];
      for (let i = 0; i < 5; i++) {
        const cx = i * 195 + 16;
        const pal = colors[i % colors.length];
        // Stacked shipping containers
        g.fillStyle = '#090d16';
        g.fillRect(cx - 2, lh - 118, 152, 86);
        g.fillStyle = pal[0];
        g.fillRect(cx, lh - 116, 148, 82);
        g.fillStyle = pal[1];
        g.fillRect(cx + 2, lh - 114, 144, 14);
        // Corrugated ribs
        g.fillStyle = pal[2];
        for (let r = 8; r < 142; r += 12) g.fillRect(cx + r, lh - 98, 4, 62);
        // Rust stains & stencil
        g.fillStyle = 'rgba(180,83,9,0.55)';
        g.fillRect(cx + 12, lh - 46, 38, 10);
        g.fillStyle = '#e2e8f0';
        g.fillRect(cx + 104, lh - 108, 30, 6);
        // Top second-tier container on alternate stacks
        if (i % 2 === 0) {
          const p2 = colors[(i + 2) % colors.length];
          g.fillStyle = '#090d16';
          g.fillRect(cx + 12, lh - 178, 128, 62);
          g.fillStyle = p2[0];
          g.fillRect(cx + 14, lh - 176, 124, 58);
          g.fillStyle = p2[2];
          for (let r = 8; r < 118; r += 12) g.fillRect(cx + 14 + r, lh - 168, 4, 46);
        }
      }
      // Dockside steel bollard & safety curb
      g.fillStyle = '#1e293b';
      g.fillRect(0, lh - 32, lw, 32);
      g.fillStyle = '#f59e0b';
      for (let x = 0; x < lw; x += 44) g.fillRect(x, lh - 32, 22, 6);
      g.fillStyle = '#0f172a';
      for (let x = 22; x < lw; x += 44) g.fillRect(x, lh - 32, 22, 6);
    });
    const midOff = Math.floor((camX * 0.58) % 960);
    ctx.drawImage(midLayer, -midOff, Math.round(sway * 0.5));
    if (midOff > 0) ctx.drawImage(midLayer, 960 - midOff, Math.round(sway * 0.5));

    // 3. Walkable weathered concrete & steel dock pier deck
    rect(0, Z_MIN, W, H - Z_MIN, '#293240');
    rect(0, Z_MIN, W, 6, '#64748b');
    const deckOff = camX % 110;
    ctx.fillStyle = '#1e293b';
    for (let x = -deckOff; x < W + 110; x += 110) {
      ctx.fillRect(x, Z_MIN + 6, 4, H - Z_MIN);
      // Rusted tie-down rings on pier
      rect(x + 48, Z_MIN + 26, 16, 6, '#475569');
      rect(x + 52, Z_MIN + 28, 8, 3, '#9a3412');
    }
    // Wet pier puddles reflecting harbor lamps
    ctx.save();
    ctx.globalAlpha = 0.24;
    for (let x = -((camX * 1.0) % 280); x < W + 280; x += 280) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(x + 120, Z_MIN + 78, 56, 12, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // v17.0.0 #6 Stage 8: Amber Quarry — Daylight Fossil Canyon, Mesa Cliffs, Excavation Cranes & Amber Pools!
  function drawQuarryBG(camX, t) {
    const Wd = R.World;
    const stageKey = 'quarry_' + (Wd ? Wd.stageIdx : 10);
    // 1. Lazy-baked daylight desert sky + tiered red-ochre canyon mesas
    const farLayer = getLazyParallaxLayer(stageKey, 'far', 960, Z_MIN, (g, lw, lh) => {
      const sky = g.createLinearGradient(0, 0, 0, lh);
      sky.addColorStop(0, '#0284c7');
      sky.addColorStop(0.42, '#38bdf8');
      sky.addColorStop(0.76, '#fcd34d');
      sky.addColorStop(1, '#f59e0b');
      g.fillStyle = sky;
      g.fillRect(0, 0, lw, lh);
      // Blazing desert sun
      g.fillStyle = '#fef9c3';
      g.beginPath();
      g.arc(760, 74, 34, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(254,240,138,0.28)';
      g.beginPath();
      g.arc(760, 74, 58, 0, TAU);
      g.fill();
      // Far stepped canyon mesas
      g.fillStyle = '#b45309';
      g.beginPath();
      g.moveTo(0, lh);
      g.lineTo(0, 148);
      g.lineTo(130, 148);
      g.lineTo(175, 118);
      g.lineTo(360, 118);
      g.lineTo(420, 162);
      g.lineTo(540, 162);
      g.lineTo(590, 112);
      g.lineTo(790, 112);
      g.lineTo(845, 152);
      g.lineTo(lw, 152);
      g.lineTo(lw, lh);
      g.closePath();
      g.fill();
      // Sedimentary rock strata bands
      g.fillStyle = '#92400e';
      g.fillRect(0, 180, lw, 16);
      g.fillStyle = '#d97706';
      g.fillRect(0, 210, lw, 12);
    });
    const farOff = Math.floor((camX * 0.2) % 960);
    ctx.drawImage(farLayer, -farOff, 0);
    if (farOff > 0) ctx.drawImage(farLayer, 960 - farOff, 0);

    // 2. Lazy-baked mid-ground fossil excavation cliff wall + embedded T-Rex ribcage + timber scaffolding
    const midLayer = getLazyParallaxLayer(stageKey, 'mid', 960, Z_MIN, (g, lw, lh) => {
      // Mid canyon wall
      g.fillStyle = '#78350f';
      g.fillRect(0, lh - 134, lw, 134);
      g.fillStyle = '#92400e';
      g.fillRect(0, lh - 134, lw, 18);
      g.fillStyle = '#451a03';
      for (let x = 0; x < lw; x += 120) g.fillRect(x, lh - 116, 4, 116);
      // Giant embedded prehistoric ribcage & fossil skull carved into quarry rock!
      for (let f = 0; f < 2; f++) {
        const fx = f * 480 + 130;
        g.strokeStyle = '#fef3c7';
        g.lineWidth = 7;
        for (let r = 0; r < 6; r++) {
          g.beginPath();
          g.arc(fx + r * 22, lh - 72, 26, Math.PI * 1.1, Math.PI * 1.88);
          g.stroke();
        }
        // Embedded amber crystal vein
        g.fillStyle = '#f59e0b';
        g.beginPath();
        g.moveTo(fx + 190, lh - 112);
        g.lineTo(fx + 224, lh - 90);
        g.lineTo(fx + 206, lh - 46);
        g.lineTo(fx + 178, lh - 68);
        g.closePath();
        g.fill();
        g.fillStyle = '#fde68a';
        g.fillRect(fx + 192, lh - 98, 10, 26);
      }
      // Wooden quarry scaffolding & minecart rail
      g.fillStyle = '#451a03';
      for (let x = 40; x < lw; x += 192) {
        g.fillRect(x, lh - 148, 8, 148);
        g.fillRect(x + 68, lh - 148, 8, 148);
        g.fillRect(x - 6, lh - 102, 88, 7);
      }
      // Cliff lip
      g.fillStyle = '#b45309';
      g.fillRect(0, lh - 14, lw, 14);
    });
    const midOff = Math.floor((camX * 0.56) % 960);
    ctx.drawImage(midLayer, -midOff, 0);
    if (midOff > 0) ctx.drawImage(midLayer, 960 - midOff, 0);

    // 3. Walkable sunlit sandstone quarry floor
    ctx.fillStyle = cachedGrad('quarry_floor', 0, Z_MIN, 0, H, [0, '#c27834', 0.55, '#a16228', 1, '#7c471b']);
    ctx.fillRect(0, Z_MIN, W, H - Z_MIN);
    rect(0, Z_MIN, W, 5, '#fde68a');
    // Pebble & excavation track marks
    const trkOff = camX % 90;
    ctx.fillStyle = 'rgba(69,26,3,0.28)';
    for (let x = -trkOff; x < W + 90; x += 90) {
      ctx.fillRect(x + 12, Z_MIN + 28, 34, 4);
      ctx.fillRect(x + 48, Z_MIN + 94, 42, 5);
    }

    // 4. Glowing Sticky Amber Pools (world-space)
    if (Wd && Wd.amberPools && Wd.amberPools.length) {
      const pulse = 0.78 + 0.22 * Math.sin(t * 4);
      for (const ap of Wd.amberPools) {
        const sx = ap.x - camX;
        if (sx < -120 || sx > W + 120) continue;
        ctx.save();
        ctx.fillStyle = '#92400e';
        ctx.beginPath();
        ctx.ellipse(sx, ap.z, ap.rx + 4, ap.rz + 3, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.ellipse(sx, ap.z, ap.rx, ap.rz, 0, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = pulse;
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.ellipse(sx - ap.rx * 0.22, ap.z - 4, ap.rx * 0.42, ap.rz * 0.42, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // v17.0.0 #7 Stage 9: Blackout Substation — Storm Sky, Transformer Pylons, Steel Grate & Cycling Tesla Floor Grids!
  function drawSubstationBG(camX, t) {
    const Wd = R.World;
    const reducedFlash = R.Settings && R.Settings.data && R.Settings.data.reducedFlash;
    const stageKey = 'substation_' + (Wd ? Wd.stageIdx : 11);
    // 1. Lazy-baked stormy night sky + distant cooling towers + high-voltage pylons
    const farLayer = getLazyParallaxLayer(stageKey, 'far', 960, Z_MIN, (g, lw, lh) => {
      const sky = g.createLinearGradient(0, 0, 0, lh);
      sky.addColorStop(0, '#020617');
      sky.addColorStop(0.55, '#0f172a');
      sky.addColorStop(1, '#1e293b');
      g.fillStyle = sky;
      g.fillRect(0, 0, lw, lh);
      // Distant power plant towers & lattice transmission pylons
      g.strokeStyle = '#334155';
      g.lineWidth = 2;
      for (let x = 60; x < lw; x += 220) {
        g.beginPath();
        g.moveTo(x - 24, lh);
        g.lineTo(x, lh - 188);
        g.lineTo(x + 24, lh);
        g.moveTo(x - 36, lh - 148);
        g.lineTo(x + 36, lh - 148);
        g.moveTo(x - 28, lh - 112);
        g.lineTo(x + 28, lh - 112);
        g.stroke();
      }
      // Sagging overhead power cables
      g.strokeStyle = '#475569';
      g.lineWidth = 1.5;
      for (let x = 60; x < lw; x += 220) {
        g.beginPath();
        g.moveTo(x, lh - 148);
        g.quadraticCurveTo(x + 110, lh - 118, x + 220, lh - 148);
        g.stroke();
      }
    });
    const farOff = Math.floor((camX * 0.24) % 960);
    ctx.drawImage(farLayer, -farOff, 0);
    if (farOff > 0) ctx.drawImage(farLayer, 960 - farOff, 0);

    // 2. Lazy-baked mid-ground transformer banks, ceramic insulators & Tesla coils
    const midLayer = getLazyParallaxLayer(stageKey, 'mid', 960, Z_MIN, (g, lw, lh) => {
      g.fillStyle = '#0f172a';
      g.fillRect(0, lh - 146, lw, 146);
      for (let x = 24; x < lw; x += 192) {
        // Heavy transformer housing
        g.fillStyle = '#1e293b';
        g.fillRect(x, lh - 134, 118, 122);
        g.strokeStyle = '#090d16';
        g.lineWidth = 2;
        g.strokeRect(x, lh - 134, 118, 122);
        // Cooling fins
        g.fillStyle = '#334155';
        for (let f = 10; f < 108; f += 12) g.fillRect(x + f, lh - 120, 5, 96);
        // Ceramic Tesla insulator spire
        g.fillStyle = '#475569';
        g.fillRect(x + 138, lh - 156, 18, 144);
        g.fillStyle = '#38bdf8';
        for (let r = 0; r < 5; r++) g.fillRect(x + 132, lh - 148 + r * 18, 30, 6);
        // Hazard sign
        g.fillStyle = '#eab308';
        g.fillRect(x + 42, lh - 96, 32, 24);
        g.fillStyle = '#090d16';
        g.fillRect(x + 54, lh - 91, 8, 14);
      }
      g.fillStyle = '#38bdf8';
      g.fillRect(0, lh - 10, lw, 4);
      g.fillStyle = '#1e293b';
      g.fillRect(0, lh - 6, lw, 6);
    });
    const midOff = Math.floor((camX * 0.56) % 960);
    ctx.drawImage(midLayer, -midOff, 0);
    if (midOff > 0) ctx.drawImage(midLayer, 960 - midOff, 0);

    // Live crackling blue overhead Tesla arc between coils (respects reducedFlash)
    if (!reducedFlash && Math.sin(t * 9) > 0.35) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.4;
      const ax = ((170 - (camX * 0.56)) % 192 + 192) % 192;
      for (let x = ax; x < W; x += 192) {
        ctx.beginPath();
        ctx.moveTo(x, Z_MIN - 148);
        ctx.lineTo(x + 48, Z_MIN - 160 + Math.sin(t * 32 + x) * 10);
        ctx.lineTo(x + 96, Z_MIN - 142 - Math.cos(t * 28 + x) * 9);
        ctx.lineTo(x + 192, Z_MIN - 148);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Walkable industrial steel grate substation deck
    rect(0, Z_MIN, W, H - Z_MIN, '#162032');
    rect(0, Z_MIN, W, 5, '#38bdf8');
    const grateOff = camX % 64;
    ctx.strokeStyle = 'rgba(56,189,248,0.16)';
    ctx.lineWidth = 1.5;
    for (let x = -grateOff; x < W + 64; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, Z_MIN + 5);
      ctx.lineTo(x - 24, H);
      ctx.stroke();
    }

    // 4. Cycling Telegraphed Tesla Floor Grids (world-space)
    if (Wd && Wd.teslaZones && Wd.teslaZones.length) {
      for (const tz of Wd.teslaZones) {
        const sx = tz.x - camX;
        if (sx + tz.w < -40 || sx > W + 40) continue;
        ctx.save();
        // Recessed floor copper conductor pad
        orect(sx, Z_MIN + 14, tz.w, Z_MAX - Z_MIN - 10, '#1e293b', tz.active ? '#38bdf8' : tz.warn ? '#facc15' : '#475569');
        if (tz.warn) {
          const wPulse = reducedFlash ? 0.32 : 0.25 + 0.25 * Math.sin(t * 16);
          ctx.fillStyle = 'rgba(250,204,21,' + wPulse.toFixed(2) + ')';
          ctx.fillRect(sx + 2, Z_MIN + 16, tz.w - 4, Z_MAX - Z_MIN - 14);
          ptext('VOLT!', sx + tz.w / 2, Z_MIN + 24, 1.4, '#facc15', 'center');
        } else if (tz.active) {
          ctx.fillStyle = reducedFlash ? 'rgba(56,189,248,0.34)' : 'rgba(56,189,248,0.46)';
          ctx.fillRect(sx + 2, Z_MIN + 16, tz.w - 4, Z_MAX - Z_MIN - 14);
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 2.5;
          for (let row = 0; row < 3; row++) {
            const zy = Z_MIN + 38 + row * 44;
            ctx.beginPath();
            ctx.moveTo(sx + 4, zy);
            ctx.lineTo(sx + tz.w * 0.35, zy + (reducedFlash ? 0 : Math.sin(t * 36 + row) * 8));
            ctx.lineTo(sx + tz.w * 0.68, zy - (reducedFlash ? 0 : Math.cos(t * 32 + row) * 8));
            ctx.lineTo(sx + tz.w - 4, zy);
            ctx.stroke();
          }
          ptext('ACTIVE!', sx + tz.w / 2, Z_MIN + 24, 1.4, '#e0f2fe', 'center');
        }
        ctx.restore();
      }
    }
  }

  // #40 Background World Events: Dino Stampede, Police Chase, Fireworks!
  function drawWorldEvents(t) {
    const Wd = R.World;
    if (!Wd.worldEvents || Wd.worldEvents.length === 0) return;
    for (const ev of Wd.worldEvents) {
      ctx.save();
      if (ev.kind === 'stampede') {
        ctx.globalAlpha = 0.55;
        for (let k = 0; k < 3; k++) {
          const sx = ev.x - k * 62;
          const sy = ev.y + Math.abs(Math.sin(t * 14 + k)) * -8;
          orect(sx, sy - 26, 38, 18, '#0f172a', '#4ade80');
          orect(sx + 30, sy - 38, 16, 14, '#0f172a', '#4ade80');
        }
      } else if (ev.kind === 'police') {
        orect(ev.x, ev.y - 22, 58, 18, '#0f172a', '#ffffff');
        rect(ev.x + 14, ev.y - 30, 26, 10, '#f8fafc');
        circ(ev.x + 27, ev.y - 33, 5, (Math.floor(t * 16) & 1) ? '#ef4444' : '#3b82f6');
      } else if (ev.kind === 'fireworks') {
        const prog = clamp(ev.t / ev.life, 0, 1);
        const cols = ['#fde047', '#f43f5e', '#22d3ee', '#4ade80', '#c084fc'];
        ctx.globalAlpha = 1 - prog;
        for (let ray = 0; ray < 10; ray++) {
          const ang = (ray / 10) * TAU;
          const r = 10 + prog * 58;
          circ(ev.x + Math.cos(ang) * r, ev.y + Math.sin(ang) * r, 3.5, cols[ray % cols.length]);
        }
      }
      ctx.restore();
    }
  }

  // #22 Moving Cargo Elevator Vertical Shaft Overlay
  function drawElevatorOverlay(scroll, t) {
    // Left & right moving elevator girders & cables
    const off = scroll % 80;
    for (let side = 0; side < 2; side++) {
      const sx = side === 0 ? 0 : W - 26;
      rect(sx, 0, 26, H, '#0f172a');
      rect(sx + 8, 0, 4, H, '#64748b');
      for (let y = -80 + off; y < H + 80; y += 80) {
        rect(sx + 2, y, 22, 18, '#facc15');
        rect(sx + 2, y + 6, 22, 6, '#111827');
      }
    }
    // Bottom steel platform edge
    rect(0, H - 18, W, 18, '#334155');
    for (let x = 0; x < W; x += 48) {
      rect(x, H - 18, 24, 5, (Math.floor(t * 6) & 1) ? '#facc15' : '#f97316');
    }
  }

  // #43 Foreground Parallax Silhouettes + Wet-Street Reflections (skipped in Low Quality)
  function drawForegroundAndReflections(camX, t, theme, weather) {
    if (R.World && R.World.lowQualityActive) return;

    // Wet-street puddle neon shimmer reflections on rain/downtown/zoo
    if (weather === 'rain' || theme === 'downtown' || theme === 'zoo') {
      ctx.save();
      const reflOff = (camX * 0.92) % 210;
      for (let x = -reflOff; x < W + 60; x += 210) {
        const col = theme === 'zoo' ? 'rgba(232,121,249,0.14)' : 'rgba(56,189,248,0.12)';
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(x + 60, Z_MAX + 12, 56 + Math.sin(t * 3 + x) * 6, 9, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    if (R.V14 && R.V14.lighting && R.V14.lighting.drawForegroundDepth) {
      R.V14.lighting.drawForegroundDepth(ctx, camX, t, theme, W, H);
      return;
    }
    // Foreground fast parallax street silhouettes (lamp bases, girders, ferns)
    ctx.save();
    ctx.fillStyle = 'rgba(4,7,16,0.72)';
    const fgOff = (camX * 1.48) % 520;
    for (let x = -fgOff + 180; x < W + 120; x += 520) {
      if (theme === 'jungle') {
        ctx.beginPath();
        ctx.moveTo(x - 40, H);
        ctx.lineTo(x - 10, H - 56);
        ctx.lineTo(x + 18, H - 36);
        ctx.lineTo(x + 48, H);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(x, H - 48, 22, 48);
        ctx.fillRect(x - 8, H - 54, 38, 8);
      }
    }
    ctx.restore();
  }

  let fogGradCache = null;
  let fogCacheX = -999;
  let fogCacheY = -999;

  // #25 Weather Visual Effects & #44 Wave Palette/Day-Cycle Atmospheric Tint
  function drawWeatherOverlay(weather, t, dayProg, playerScreenX, playerScreenY) {
    const lowQ = R.World && R.World.lowQualityActive;
    // #44 Subtle palette warmth/dusk shift across waves
    if (dayProg > 0.05 && !lowQ) {
      ctx.fillStyle = 'rgba(30,27,75,' + (dayProg * 0.14).toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    if (weather === 'rain') {
      ctx.save();
      ctx.strokeStyle = 'rgba(186,230,253,0.34)';
      ctx.lineWidth = 1.5;
      const count = lowQ ? 18 : 44;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const rx = ((hash(i * 17) * W - t * 210) % W + W) % W;
        const ry = (hash(i * 31) * H + t * 580) % H;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 6, ry + 18);
      }
      ctx.stroke();
      ctx.restore();
    } else if (weather === 'fog') {
      const px = Math.round(clamp(playerScreenX || W / 2, 100, W - 100) / 8) * 8;
      const py = Math.round(clamp(playerScreenY || 380, 140, H - 60) / 8) * 8;
      if (!fogGradCache || px !== fogCacheX || py !== fogCacheY) {
        fogGradCache = ctx.createRadialGradient(px, py, 140, px, py, 460);
        fogGradCache.addColorStop(0, 'rgba(15,23,42,0)');
        fogGradCache.addColorStop(1, 'rgba(15,23,42,0.58)');
        fogCacheX = px;
        fogCacheY = py;
      }
      ctx.fillStyle = fogGradCache;
      ctx.fillRect(0, 0, W, H);
    } else if (weather === 'heat') {
      const a = 0.08 + Math.sin(t * 4) * 0.03;
      ctx.fillStyle = 'rgba(249,115,22,' + a.toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

  // Environmental Stage Traps: Stage 4 Quicksand Mud & Stage 5 Lava Vents!
  function drawTraps(t) {
    const traps = R.World.traps || [];
    for (const tr of traps) {
      if (tr.type === 'mud') {
        ctx.save();
        ctx.translate(tr.x, tr.z);
        ctx.fillStyle = '#451a03';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 0, tr.w * 0.5, 26, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
        for (let b = -2; b <= 2; b++) {
          const br = 3 + Math.abs(Math.sin(t * 3.5 + b * 2)) * 5;
          circ(b * 26, Math.sin(b * 4) * 9, br, '#92400e');
        }
        ptext('MUD', 0, -6, 1.2, 'rgba(254,243,199,0.55)', 'center', false);
        ctx.restore();
      } else if (tr.type === 'lavaVent') {
        const warn = tr.timer >= 3.0 && tr.timer < 4.0;
        const erupt = tr.timer >= 4.0;
        ctx.save();
        ctx.translate(tr.x, tr.z);
        orect(-28, -10, 56, 20, '#1e293b', warn || erupt ? '#fde047' : '#64748b');
        rect(-20, -6, 40, 12, erupt ? '#fde047' : warn ? '#f97316' : '#7f1d1d');
        if (warn) {
          ptext('!', 0, -44, 2.5, (Math.floor(t * 14) & 1) ? '#fde047' : '#ef4444', 'center');
        } else if (erupt) {
          const h = 115 + Math.sin(t * 36) * 14;
          ctx.fillStyle = 'rgba(239,68,68,0.82)';
          ctx.fillRect(-20, -h, 40, h);
          ctx.fillStyle = 'rgba(253,224,71,0.9)';
          ctx.fillRect(-10, -h, 20, h);
          circ(0, -h, 22, '#f97316');
        }
        ctx.restore();
      }
    }
  }

  // Stage 3 Subway Express Overhead Low Tunnel Warning & Sweeping Girder!
  function drawTunnelSign(t) {
    const ts = R.World.tunnelSign;
    if (!ts) return;
    if (ts.warnT > 0) {
      const blink = (Math.floor(t * 12) & 1) === 0;
      ctx.fillStyle = blink ? 'rgba(239,68,68,0.22)' : 'rgba(250,204,21,0.16)';
      ctx.fillRect(0, Z_MIN - 4, W, 405 - Z_MIN);
      rr(W / 2 - 235, 114, 470, 34, 8);
      ctx.fillStyle = blink ? '#dc2626' : '#854d0e';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ptext('WARNING: LOW TUNNEL! MOVE DOWN!', W / 2, 124, 1.65, '#ffffff', 'center');
    } else if (ts.sweepT > 0) {
      const prog = 1 - ts.sweepT / 0.62;
      const gx = W - prog * (W + 260);
      orect(gx, 0, 220, 396, '#1e293b', '#facc15');
      for (let s = 0; s < 5; s++) rect(gx + 16 + s * 40, 372, 24, 18, '#facc15');
    }
  }

  /* ------------------------------------------------------------------------
     16-BIT PIXEL-ART SPRITES (delegated to R.Sprites) & TRICERATOPS
     ------------------------------------------------------------------------ */
  function drawFighterBody(pal, opts) {
    if (R.Sprites && R.Sprites.drawFighter) {
      R.Sprites.drawFighter(ctx, pal, Object.assign({}, opts, { ptext }));
    }
  }

  function drawDinosaur(e) {
    if (R.Sprites && R.Sprites.drawDinosaur) {
      R.Sprites.drawDinosaur(ctx, e, ptext);
    }
  }

  // Charging Friendly Triceratops Ally!
  function drawTriceratops(a) {
    const step = Math.sin(a.anim);
    shadow(a.x, a.z + 10, 74, 0.5);
    ctx.save();
    ctx.translate(a.x, a.z + Math.abs(step) * 3);
    limb(-34, -32, -40 - step * 18, -4, 15, '#15803d');
    limb(24, -32, 30 + step * 18, -4, 15, '#15803d');
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-6, -46, 52, 28, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    limb(-54, -44, -84, -36 + step * 6, 12, '#15803d');
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(38, -58, 16, 30, -0.25, 0, TAU);
    ctx.fill();
    ctx.stroke();
    orect(40, -64, 34, 24, '#15803d');
    ocirc(54, -55, 4, '#fde047');
    ctx.fillStyle = '#fef9c3';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2;
    [
      [48, -64, 86, -78, 52, -56],
      [52, -60, 88, -66, 56, -52],
      [68, -56, 86, -54, 72, -48]
    ].forEach((h) => {
      ctx.beginPath();
      ctx.moveTo(h[0], h[1]);
      ctx.lineTo(h[2], h[3]);
      ctx.lineTo(h[4], h[5]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawSyndicateCar(x, z, hp, maxHp, wobble, flash, t) {
    const wob = wobble > 0 ? Math.sin(wobble * 60) * 5 : 0;
    const dmgFrac = 1 - clamp(hp / maxHp, 0, 1);
    shadow(x, z + 10, 92, 0.5);
    ctx.save();
    ctx.translate(x + wob, z);
    const f = flash > 0 ? '#ffffff' : null;

    if (dmgFrac >= 1) {
      orect(-78, -22, 156, 18, '#1e293b');
      orect(-44, -36, 86, 16, '#334155');
      for (let i = 0; i < 4; i++) {
        const fh = 18 + Math.sin(t * 22 + i * 2) * 8;
        circ(-40 + i * 26, -26 - fh * 0.4, 12, i % 2 === 0 ? '#f97316' : '#fde047');
      }
      ctx.restore();
      return;
    }

    orect(-84, -40, 168, 30, f || '#6d28d9');
    rect(-80, -36, 160, 7, f || '#8b5cf6');
    orect(-46, -66, 92, 28, f || '#5b21b6');
    orect(-38, -61, 34, 20, dmgFrac > 0.35 ? '#334155' : '#7dd3fc');
    orect(4, -61, 34, 20, dmgFrac > 0.6 ? '#1e293b' : '#7dd3fc');
    if (dmgFrac > 0.3) {
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-32, -58);
      ctx.lineTo(-14, -44);
      ctx.moveTo(12, -56);
      ctx.lineTo(30, -45);
      ctx.stroke();
    }
    if (dmgFrac > 0.6) {
      ctx.save();
      ctx.translate(54, -40);
      ctx.rotate(-0.42);
      orect(0, -6, 36, 8, '#6d28d9');
      ctx.restore();
      circ(68, -56 - Math.sin(t * 14) * 6, 10, 'rgba(148,163,184,0.65)');
    }
    orect(-90, -24, 12, 12, '#cbd5e1');
    orect(78, -24, 12, 12, '#cbd5e1');
    rect(78, -36, 7, 10, '#fde047');
    rect(-85, -36, 7, 10, '#ef4444');
    [-50, 50].forEach((wx) => {
      ocirc(wx, -10, 16, '#0f172a');
      circ(wx, -10, 7, '#cbd5e1');
    });
    ctx.restore();
  }

  function drawProp(pr, t) {
    // v15.0 Telegraphed hazard floor danger ring (explosive barrels/gas pumps/chain crates & falling neon signs!)
    if (pr.armed && pr.armT > 0 && !pr._broken) {
      const rad = pr.type === 'gasPump' ? 175 : pr.type === 'neonSign' ? 120 : 145;
      const frac = clamp(1 - pr.armT / Math.max(0.05, pr.armMax || 0.85), 0, 1);
      const pulse = 0.5 + 0.5 * Math.sin(t * 28);
      const col = pr.type === 'neonSign' ? '#22d3ee' : '#ef4444';
      ctx.save();
      ctx.fillStyle = pr.type === 'neonSign'
        ? 'rgba(34,211,238,' + (0.12 + pulse * 0.14).toFixed(2) + ')'
        : 'rgba(239,68,68,' + (0.14 + pulse * 0.16).toFixed(2) + ')';
      ctx.beginPath();
      ctx.ellipse(pr.x, pr.z, rad, rad * 0.34, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = pulse > 0.5 ? '#fde047' : col;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(pr.x, pr.z, Math.max(12, rad * (1 - frac)), Math.max(4, rad * 0.34 * (1 - frac)), 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    if (pr.type === 'parkedCar') {
      drawSyndicateCar(pr.x, pr.z, pr.hp, pr.maxHp, pr.wobble, 0, t);
      if (pr.alarmT > 0) {
        const ring = (t * 2.4) % 1;
        ctx.save();
        ctx.strokeStyle = 'rgba(250,204,21,' + (1 - ring).toFixed(2) + ')';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(pr.x, pr.z - 22, 46 + ring * 130, 18 + ring * 44, 0, 0, TAU);
        ctx.stroke();
        if (Math.floor(t * 10) % 2 === 0) {
          circ(pr.x + 76, pr.z - 24, 9, '#fef08a');
          circ(pr.x - 76, pr.z - 22, 7, '#ef4444');
        }
        ptext('HONK! LURE', pr.x, pr.z - 76, 1.18, '#fde047', 'center');
        ctx.restore();
      }
      return;
    }
    const wob = pr.wobble > 0 ? Math.sin(pr.wobble * 60) * 4 : 0;
    shadow(pr.x, pr.z + 4, pr.type === 'dinoCage' ? 40 : pr.type === 'hydrant' ? 18 : 28, 0.46);
    if (R.V14 && R.V14.props && R.V14.props.drawDetailedProp && R.V14.props.drawDetailedProp(ctx, pr, t, ptext)) {
      if (pr.armed && pr.armT > 0) {
        const warnCol = Math.floor(t * 18) % 2 === 0 ? '#fde047' : '#ef4444';
        ocirc(pr.x, pr.z - 86, 13, warnCol, '#090d16');
        ptext('!', pr.x, pr.z - 93, 1.9, '#090d16', 'center', false);
      }
      return;
    }
    ctx.save();
    ctx.translate(pr.x + wob, pr.z);

    if (pr.type === 'dinoCage') {
      orect(-36, -64, 72, 64, '#1e293b');
      rect(-28, -54, 56, 46, '#052e16');
      const blink = Math.sin(t * 5) > -0.85;
      if (blink) {
        circ(-10, -34, 4, '#fde047');
        circ(10, -34, 4, '#fde047');
      }
      for (let b = -24; b <= 24; b += 12) rect(b - 2, -62, 4, 60, '#94a3b8');
      orect(-38, -68, 76, 10, '#f59e0b');
      ptext('DINO', 0, -58, 1.3, '#4ade80', 'center');
    } else if (pr.type === 'hydrant') {
      orect(-11, -36, 22, 36, '#dc2626');
      orect(-16, -28, 32, 9, '#ef4444');
      ocirc(0, -38, 10, '#facc15');
      rect(-13, -6, 26, 6, '#991b1b');
    } else if (pr.type === 'flameBarrel') {
      orect(-20, -54, 40, 54, '#334155');
      rect(-20, -44, 40, 6, '#f97316');
      rect(-20, -18, 40, 6, '#f97316');
      ptext('TNT', 0, -35, 1.3, '#fde047', 'center', false);
      const f1 = 10 + Math.sin(t * 24) * 4;
      const f2 = 12 + Math.cos(t * 20) * 4;
      circ(-6, -58 - f1 * 0.4, 9, '#f97316');
      circ(6, -58 - f2 * 0.4, 9, '#ef4444');
      circ(0, -60 - f1 * 0.5, 7, '#fde047');
    } else if (pr.type === 'barrel') {
      orect(-20, -54, 40, 54, '#b91c1c');
      rect(-20, -44, 40, 6, '#e2e8f0');
      rect(-20, -18, 40, 6, '#e2e8f0');
      ptext('OIL', 0, -35, 1.3, '#fde047', 'center', false);
    } else if (pr.type === 'gasPump') {
      orect(-18, -62, 36, 62, '#dc2626', '#fde047');
      orect(-12, -52, 24, 16, '#0f172a');
      rect(-9, -49, 18, 10, '#4ade80');
      ptext('GAS', 0, -28, 1.35, '#fde047', 'center', false);
      limb(18, -42, 24, -18, 4, '#111827');
    } else if (pr.type === 'neonSign') {
      orect(-22, -78, 44, 78, '#1e293b', '#e879f9');
      const blink = (Math.floor(t * 7) & 1) === 0;
      rect(-16, -68, 32, 36, blink ? '#e879f9' : '#38bdf8');
      ptext('ZAP!', 0, -56, 1.3, '#090d16', 'center', false);
    } else if (pr.type === 'chainCrate') {
      orect(-24, -50, 48, 50, '#b45309', '#facc15');
      rect(-24, -34, 48, 8, '#ef4444');
      ptext('BOOM', 0, -20, 1.2, '#fde047', 'center', false);
    } else if (pr.type === 'secretVault') {
      orect(-30, -68, 60, 68, '#334155', '#fde047');
      orect(-22, -58, 44, 48, '#1e293b', '#facc15');
      ocirc(0, -34, 14, '#475569', '#fde047');
      const pulse = (Math.floor(t * 5) & 1) === 0;
      ptext('?', 0, -42, 2.2, pulse ? '#fde047' : '#38bdf8', 'center', false);
    } else if (pr.type === 'pullSign') {
      // #16 Environmental Pullable Street Signpost
      orect(-4, -84, 8, 84, '#94a3b8');
      orect(-24, -92, 48, 22, '#dc2626', '#ffffff');
      ptext('STOP', 0, -86, 1.15, '#ffffff', 'center', false);
      ptext('[E] PULL', 0, -108, 1.0, '#fde047', 'center');
    } else if (pr.type === 'pullPipe') {
      // #16 Environmental Pullable Heavy Valve Pipe
      orect(-6, -68, 12, 68, '#64748b', '#090d16');
      ocirc(0, -56, 12, '#ef4444', '#fde047');
      rect(-10, -58, 20, 4, '#fde047');
      ptext('[E] PULL', 0, -84, 1.0, '#38bdf8', 'center');
    } else {
      orect(-23, -48, 46, 48, '#92400e');
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-22, -47);
      ctx.lineTo(22, -1);
      ctx.moveTo(22, -47);
      ctx.lineTo(-22, -1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGeyser(g, t) {
    const h = 135 + Math.sin(t * 36) * 16;
    ctx.save();
    ctx.translate(g.x, g.z);
    ctx.fillStyle = 'rgba(56,189,248,0.68)';
    ctx.fillRect(-10, -h, 20, h);
    ctx.fillStyle = 'rgba(224,242,254,0.85)';
    ctx.fillRect(-5, -h, 10, h);
    circ(0, -h, 18, 'rgba(186,230,253,0.8)');
    ctx.restore();
  }

  function drawPickup(pk) {
    const py = pk.z - pk.y;
    const glow = 0.65 + Math.sin(pk.t * 8) * 0.35;
    shadow(pk.x, pk.z + 4, 18, 0.35);
    ctx.save();
    ctx.translate(pk.x, py - 12);

    if (pk.kind === 'weapon') {
      const wp = R.WEAPONS[pk.id];
      ctx.strokeStyle = 'rgba(56,189,248,' + glow.toFixed(2) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 4, 26, 10, 0, 0, TAU);
      ctx.stroke();
      if (R.V14 && R.V14.props && R.V14.props.getPickupCanvas) {
        const bmp = R.V14.props.getPickupCanvas('weapon', pk.id);
        ctx.drawImage(bmp, -38, -26);
        ptext((wp && wp.short) || String(pk.id || 'WPN').toUpperCase(), 0, -25, 1.35, (wp && wp.accent) || '#7dd3fc', 'center');
        const _pl = R.World && R.World.player;
        if (_pl && _pl.weapon && Math.abs(pk.x - _pl.x) < 70 && Math.abs(pk.z - _pl.z) < 44) {
          ptext('[E] SWAP', 0, -42, 1.25, '#fde047', 'center');
        }
        ctx.restore();
        return;
      }
      if (pk.id === 'pipe' || pk.id === 'env_pipe') {
        orect(-24, -4, 48, 7, '#cbd5e1');
        rect(12, -5, 10, 9, pk.id === 'env_pipe' ? '#ef4444' : '#38bdf8');
      } else if (pk.id === 'env_signpost') {
        orect(-26, -3, 40, 6, '#94a3b8');
        orect(10, -10, 18, 18, '#dc2626', '#ffffff');
      } else if (pk.id === 'katana') {
        orect(-24, -3, 12, 6, '#1e293b');
        orect(-12, -6, 4, 12, '#facc15');
        orect(-8, -3, 34, 5, '#e0f2fe');
      } else if (pk.id === 'taser') {
        orect(-18, -4, 28, 8, '#1e3a8a');
        rect(4, -4, 12, 8, '#38bdf8');
        circ(18, 0, 5, '#fde047');
      } else if (pk.id === 'flamethrower') {
        orect(-22, -7, 38, 10, '#ea580c');
        orect(-12, 2, 16, 7, '#991b1b');
        circ(18, -2, 5, '#fde047');
      } else if (pk.id === 'knife') {
        orect(-14, -2, 10, 5, '#78350f');
        orect(-4, -3, 20, 5, '#f1f5f9');
      } else if (pk.id === 'uzi') {
        orect(-12, -6, 22, 9, '#334155');
        orect(-4, 2, 6, 10, '#0f172a');
      } else if (pk.id === 'bazooka') {
        orect(-24, -7, 46, 11, '#3f6212');
        circ(23, -1.5, 5, '#ef4444');
      } else if (pk.id === 'dynamite') {
        orect(-12, -6, 24, 10, '#ef4444');
        circ(15, -6, 4, '#fde047');
      } else if (pk.id === 'cryo_bomb') {
        ocirc(0, -1, 10, '#06b6d4', '#e0f2fe');
        circ(0, -1, 4, '#ffffff');
      } else {
        orect(-18, -5, 32, 7, '#475569');
        orect(-14, 1, 9, 9, '#78350f');
      }
      ptext((wp && wp.short) || String(pk.id || 'WPN').toUpperCase(), 0, -25, 1.35, (wp && wp.accent) || '#7dd3fc', 'center');
      const _pl = R.World && R.World.player;
      if (_pl && _pl.weapon && Math.abs(pk.x - _pl.x) < 70 && Math.abs(pk.z - _pl.z) < 44) {
        ptext('[E] SWAP', 0, -42, 1.25, '#fde047', 'center');
      }
    } else {
      const item = R.ITEMS[pk.id];
      if (pk.id !== 'lore' && R.V14 && R.V14.props && R.V14.props.getPickupCanvas) {
        const bmp = R.V14.props.getPickupCanvas('item', pk.id);
        ctx.drawImage(bmp, -38, -26);
        ctx.restore();
        return;
      }
      if (pk.id === 'lore') {
        orect(-13, -16, 26, 30, '#0ea5e9', '#fde047');
        rect(-9, -10, 18, 4, '#e0f2fe');
        rect(-9, -3, 14, 3, '#bae6fd');
        rect(-9, 3, 16, 3, '#bae6fd');
        ptext('LORE', 0, -28, 1.25, '#67e8f9', 'center');
      } else if (pk.id === 'bbq') {
        ctx.fillStyle = '#c2410c';
        ctx.beginPath();
        ctx.ellipse(-3, 0, 16, 10, -0.2, 0, TAU);
        ctx.fill();
        rect(10, -3, 12, 6, '#fef3c7');
        circ(22, -3, 4, '#fef3c7');
        circ(22, 3, 4, '#fef3c7');
      } else if (pk.id === 'burger') {
        orect(-13, -8, 26, 6, '#f59e0b');
        rect(-14, -2, 28, 4, '#78350f');
        rect(-13, 2, 26, 4, '#22c55e');
        orect(-13, 6, 26, 5, '#f59e0b');
      } else if (pk.id === 'soda') {
        orect(-7, -12, 14, 22, '#0284c7');
        rect(-6, -4, 12, 5, '#f8fafc');
      } else {
        orect(-14, -7, 28, 14, item ? item.color : '#facc15');
        rect(-10, -4, 20, 4, '#fef9c3');
      }
    }
    ctx.restore();
  }

  function drawCadillac(c, hero, t) {
    const cy = c.z - c.y;
    const bounce = c.y <= 0 ? Math.sin(t * 28) * 1.5 : 0;
    shadow(c.x, c.z + 10, 74, 0.48);
    if (c.invuln > 0 && Math.floor(t * 18) % 2 === 0 && c.boostT <= 0) ctx.globalAlpha = 0.5;

    ctx.save();
    ctx.translate(c.x, cy + bounce);

    if (c.boostT > 0) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-76, -16);
      ctx.lineTo(-132 - Math.sin(t * 50) * 16, -12);
      ctx.lineTo(-76, -6);
      ctx.closePath();
      ctx.fill();
    }

    const pal = R.getHeroPalette ? R.getHeroPalette(hero, R.World.skinIdx) : hero.palette;
    ocirc(-6, -46, 11, pal.skin);
    orect(-15, -56, 20, 7, pal.cap || pal.hair);
    rect(0, -48, 8, 3, '#111827');

    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, -36);
    ctx.lineTo(26, -54);
    ctx.stroke();

    ctx.fillStyle = c.hurtT > 0 ? '#fca5a5' : '#dc2626';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-76, -14);
    ctx.lineTo(-78, -42);
    ctx.lineTo(-34, -34);
    ctx.lineTo(68, -34);
    ctx.lineTo(78, -18);
    ctx.lineTo(76, -8);
    ctx.lineTo(-76, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    rect(-70, -21, 142, 5, '#e2e8f0');
    orect(68, -28, 12, 16, '#cbd5e1');
    rect(-80, -34, 6, 12, '#fde047');
    ctx.fillStyle = 'rgba(254,240,138,0.22)';
    ctx.beginPath();
    ctx.moveTo(78, -24);
    ctx.lineTo(210, -42);
    ctx.lineTo(210, 4);
    ctx.lineTo(78, -12);
    ctx.closePath();
    ctx.fill();

    [-44, 44].forEach((wx) => {
      ocirc(wx, -8, 16, '#0f172a');
      circ(wx, -8, 11, '#f8fafc');
      circ(wx, -8, 6, '#94a3b8');
    });

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawWarRig(b, t) {
    shadow(b.x, b.z + 12, 92, 0.5);
    ctx.save();
    ctx.translate(b.x, b.z + Math.sin(t * 20) * 1.5);
    const f = b.flash > 0 ? '#ffffff' : null;
    orect(-82, -74, 164, 58, f || '#334155');
    orect(-88, -56, 36, 40, f || '#475569');
    orect(-76, -68, 28, 18, '#38bdf8');
    orect(-96, -24, 18, 10, '#ef4444');
    for (let s = 0; s < 5; s++) rect(-34 + s * 22, -70, 12, 8, '#facc15');
    [-54, 12, 56].forEach((wx) => {
      ocirc(wx, -12, 19, '#0f172a');
      circ(wx, -12, 9, '#64748b');
    });
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     ARCADE HUD, BOSS DIALOGUE, GARAGE SHOP, ATTRACT MODE & SHARE CARD
     ------------------------------------------------------------------------ */
  function drawBar(x, y, w, h, frac, fg, bg) {
    rect(x - 2, y - 2, w + 4, h + 4, '#020617');
    rect(x, y, w, h, bg || '#7f1d1d');
    const fw = Math.max(0, w * clamp(frac, 0, 1));
    rect(x, y, fw, h, fg);
    rect(x, y, fw, Math.max(2, h * 0.35), 'rgba(255,255,255,0.35)');
  }

  function drawHeroPortrait(x, y, r, hero) {
    if (R.V14 && R.V14.portraits && R.V14.portraits.drawCircularHeroPortrait) {
      const pl = R.World && R.World.player;
      const mood = pl && pl.flash > 0 ? 'hurt' : pl && pl.rageT > 0 ? 'rage' : 'idle';
      R.V14.portraits.drawCircularHeroPortrait(ctx, x, y, r, hero, mood);
      return;
    }
    const pal = R.getHeroPalette ? R.getHeroPalette(hero, R.World.skinIdx) : hero.palette;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.clip();
    rect(x - r, y - r, r * 2, r * 2, hero.id === 'cyber' ? '#082f49' : '#1e3a5f');
    circ(x, y + 6, r * 0.62, pal.skin);
    ctx.fillStyle = pal.cap || pal.hair;
    ctx.beginPath();
    ctx.arc(x, y - 2, r * 0.65, Math.PI, TAU);
    ctx.fill();
    rect(x + 2, y + 2, 10, 4, hero.id === 'cyber' ? '#22d3ee' : '#111827');
    ctx.restore();
    ctx.strokeStyle = pal.accent || '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.stroke();
  }

  function drawBossDialogue() {
    const d = R.World.bossDialog;
    if (!d) return;
    rect(0, 0, W, 54, 'rgba(4,7,18,0.88)');
    rect(0, H - 146, W, 146, 'rgba(4,7,18,0.92)');
    rect(0, H - 146, W, 3, '#ef4444');

    rr(26, H - 130, 108, 108, 10);
    ctx.fillStyle = '#450a0a';
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.translate(80, H - 40);
    if (d.type === 'boss_rex' || d.type === 'boss_apex') {
      ctx.scale(0.8, 0.8);
      drawDinosaur({ type: d.type, def: R.ENEMY_TYPES[d.type], anim: 0, state: 'telegraph', flash: 0 });
    } else if (d.type === 'boss_secret' && R.Sprites && R.Sprites.drawMechaTriceratops) {
      ctx.scale(0.68, 0.68);
      R.Sprites.drawMechaTriceratops(ctx, { anim: 0, state: 'idle', flash: 0 }, ptext);
    } else if (d.type === 'boss_fessenden' && R.Sprites && R.Sprites.drawFessenden) {
      ctx.scale(0.82, 0.82);
      R.Sprites.drawFessenden(ctx, { type: 'boss_fessenden', def: R.ENEMY_TYPES.boss_fessenden, anim: 0, state: 'idle', flash: 0, mutated: false }, ptext);
    } else if (d.type === 'war_rig') {
      ctx.scale(0.52, 0.52);
      drawWarRig({ x: 0, z: 0, flash: 0 }, R.World.time);
    } else {
      const def = R.ENEMY_TYPES[d.type] || R.ENEMY_TYPES.boss_vice;
      drawFighterBody(def.colors || def.palette, { enemyType: d.type, anim: 0, state: 'idle', scale: 0.85, flash: 0, isBoss: true, isFlamer: !!def.flamer, isRival: d.type === 'boss_rival' });
    }
    ctx.restore();

    ptext(d.role, 154, H - 124, 1.7, '#f87171');
    ptext(d.name, 154, H - 102, 2.8, '#fde047');
    ptext('"' + d.quote + '"', 154, H - 64, 2.1, '#ffffff');
    ptext('TAP OR ENTER TO CLASH!', W - 26, H - 28, 1.4, '#94a3b8', 'right');
  }

  // #18 Interactive Boss-Intro Clash QTE Overlay!
  function drawClashQTE() {
    const q = R.World.clashQte;
    if (!q) return;
    rect(0, 0, W, H, 'rgba(4,7,18,0.62)');
    const shakeX = q.mashPulse > 0 ? Math.sin(R.World.time * 80) * 8 * q.mashPulse : 0;
    ctx.save();
    ctx.translate(shakeX, 0);

    rr(150, 148, W - 300, 232, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.stroke();

    ptext('BOSS CLASH QTE!!', W / 2, 170, 3.6, '#fde047', 'center');
    ptext('VS ' + q.bossName, W / 2, 214, 1.85, '#f87171', 'center');

    // Tug-of-war clash bar
    const bx = 210;
    const bw = W - 420;
    const by = 256;
    rect(bx - 3, by - 3, bw + 6, 30, '#020617');
    const pW = bw * clamp(q.power / 100, 0, 1);
    rect(bx, by, pW, 24, '#38bdf8');
    rect(bx + pW, by, bw - pW, 24, '#dc2626');
    // Win threshold marker at 56%
    rect(bx + bw * 0.56 - 2, by - 6, 4, 36, '#fde047');
    // Sparks at clash point
    ocirc(bx + pW, by + 12, 12 + q.mashPulse * 6, '#fde047', '#ffffff');

    const blink = (Math.floor(R.World.time * 12) & 1) === 0;
    ptext('MASH ATTACK / SPACE / TAP!!', W / 2, 304, 2.1, blink ? '#fde047' : '#ffffff', 'center');
    ptext('WIN FOR +2500 & FULL RAGE · ' + q.t.toFixed(1) + 'S', W / 2, 344, 1.35, '#94a3b8', 'center');
    ctx.restore();
  }

  // #36 Endless Survival Mutator Draft Screen (Pick 1 of 3!)
  function drawMutatorDraft() {
    const d = R.World.mutatorDraft;
    if (!d) return;
    rect(0, 0, W, H, 'rgba(4,7,18,0.88)');
    ptext('WAVE ' + R.World.endlessWave + ' CLEARED · PICK A MUTATOR!', W / 2, 52, 2.9, '#fde047', 'center');
    ptext('LEFT/RIGHT + ENTER OR CLICK A CARD', W / 2, 94, 1.45, '#94a3b8', 'center');

    const cardW = 264;
    const gap = 22;
    const startX = (W - (cardW * 3 + gap * 2)) / 2;

    d.picks.forEach((m, i) => {
      const cx = startX + i * (cardW + gap);
      const cy = 140;
      const sel = i === (d.sel || 0);
      rr(cx, cy, cardW, 250, 14);
      ctx.fillStyle = sel ? 'rgba(30,58,138,0.92)' : 'rgba(15,23,42,0.92)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : m.color;
      ctx.lineWidth = sel ? 4 : 2.2;
      ctx.stroke();

      ocirc(cx + cardW / 2, cy + 56, 26, m.color, '#fde047');
      ptext(String(i + 1), cx + cardW / 2, cy + 45, 2.6, '#090d16', 'center', false);
      ptextFit(m.name, cx + cardW / 2, cy + 108, cardW - 24, 1.75, m.color, 'center');
      ptextFit(m.desc, cx + cardW / 2, cy + 150, cardW - 24, 1.25, '#e2e8f0', 'center');

      rr(cx + 42, cy + 194, cardW - 84, 34, 8);
      ctx.fillStyle = sel ? '#16a34a' : '#334155';
      ctx.fill();
      ptext(sel ? 'SELECT >' : 'PICK', cx + cardW / 2, cy + 205, 1.45, '#ffffff', 'center', false);
    });

    const activeNames = (R.World.activeMutators || []).map((x) => x.name).join(' · ');
    if (activeNames) {
      ptext('ACTIVE: ' + activeNames, W / 2, 434, 1.25, '#4ade80', 'center');
    }
  }

  // #39 Photo Mode Overlay (Filters, Frames & Clean Capture!)
  function drawPhotoModeOverlay(hideHelp) {
    const Wd = R.World;
    const fIdx = Wd.photoFilter || 0;
    const frIdx = Wd.photoFrame || 0;

    // Color Filters: 0=NONE, 1=ARCADE WARM, 2=CYBER NOIR, 3=CRT SEPIA, 4=NEON PULSE
    if (fIdx === 1) {
      ctx.fillStyle = 'rgba(245,158,11,0.16)';
      ctx.fillRect(0, 0, W, H);
    } else if (fIdx === 2) {
      ctx.fillStyle = 'rgba(14,165,233,0.2)';
      ctx.fillRect(0, 0, W, H);
    } else if (fIdx === 3) {
      ctx.fillStyle = 'rgba(120,53,15,0.28)';
      ctx.fillRect(0, 0, W, H);
    } else if (fIdx === 4) {
      ctx.fillStyle = 'rgba(192,38,211,0.18)';
      ctx.fillRect(0, 0, W, H);
    }

    // Frames: 0=NONE, 1=CINEMA BARS, 2=ARCADE BEZEL
    if (frIdx === 1) {
      rect(0, 0, W, 52, '#020617');
      rect(0, H - 52, W, 52, '#020617');
      ptext('ROOK: DINO STREETS · PHOTO SNAP', W - 20, H - 30, 1.35, '#fde047', 'right');
    } else if (frIdx === 2) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, W - 10, H - 10);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.strokeRect(14, 14, W - 28, H - 28);
      ptext('ROOK: DINO STREETS v' + R.VERSION + '', 26, H - 34, 1.4, '#fde047');
    }

    if (!hideHelp) {
      const filterNames = ['NONE', 'WARM', 'CYBER', 'SEPIA', 'NEON'];
      const frameNames = ['NONE', 'CINEMA', 'ARCADE'];
      rr(W / 2 - 360, H - 44, 720, 34, 8);
      ctx.fillStyle = 'rgba(4,7,18,0.88)';
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ptext(
        'PHOTO MODE · F:FILTER(' + filterNames[fIdx] + ') · G:FRAME(' + frameNames[frIdx] + ') · DRAG: PAN · PINCH/WHEEL/±: ZOOM · S:SAVE · ESC:EXIT',
        W / 2,
        H - 33,
        1.15,
        '#fde047',
        'center',
        false
      );
    }
  }

  // #40 KO Instant Replay Slow-Motion Playback!
  function drawInstantReplay() {
    const rp = R.World.replayPlay;
    if (!rp || !rp.frames || !rp.frames.length) return;
    const fr = rp.frames[clamp(rp.idx, 0, rp.frames.length - 1)];
    const st = R.STAGES[R.World.stageIdx] || R.STAGES[0];
    const camX = fr.camX || 0;

    if (st.theme === 'downtown') drawDowntownBG(camX, R.World.time * 0.4, R.World.dayProgress);
    else if (st.theme === 'train') drawTrainBG(camX, R.World.trainScroll, R.World.time * 0.4);
    else if (st.theme === 'volcano') drawVolcanoBG(camX, R.World.time * 0.4);
    else if (st.theme === 'zoo') drawZooBG(camX, R.World.time * 0.4);
    else drawJungleBG(camX, R.World.time * 0.4, 0, 480);

    ctx.save();
    ctx.translate(-camX, 0);
    // Hero in replay frame
    if (R.World.player) {
      const pal = R.getHeroPalette ? R.getHeroPalette(R.World.player.hero, R.World.skinIdx) : R.World.player.hero.palette;
      ctx.save();
      ctx.translate(fr.px, fr.pz - fr.py);
      ctx.scale(fr.pf || 1, 1);
      drawFighterBody(pal, { heroId: R.World.player.hero ? R.World.player.hero.id : 'rook', isHero: true, anim: rp.idx * 0.8, state: fr.ps || 'attack', comboStep: 4, scale: 1.08, flash: 0, rageOn: true });
      ctx.restore();
    }
    // Enemies/Bosses in replay frame
    for (const e of fr.enemies || []) {
      const def = R.ENEMY_TYPES[e.type];
      if (!def) continue;
      ctx.save();
      ctx.translate(e.x, e.z - e.y);
      ctx.scale(e.facing || -1, 1);
      if (e.type === 'boss_fessenden' && R.Sprites) R.Sprites.drawFessenden(ctx, { type: e.type, def, anim: rp.idx, state: 'hurt', flash: e.flash, mutated: e.mutated }, null);
      else if (e.type === 'boss_secret' && R.Sprites) R.Sprites.drawMechaTriceratops(ctx, { anim: rp.idx, state: 'hurt', flash: e.flash }, null);
      else if (def.dino) drawDinosaur({ type: e.type, def, anim: rp.idx, state: 'hurt', flash: e.flash });
      else drawFighterBody(def.colors || def.palette, { enemyType: e.type, anim: rp.idx, state: 'hurt', scale: def.scale || 1, flash: e.flash, isBoss: !!def.boss });
      ctx.restore();
    }
    ctx.restore();

    // Cinema replay bars & blinking REC indicator
    rect(0, 0, W, 44, 'rgba(4,7,18,0.88)');
    rect(0, H - 44, W, 44, 'rgba(4,7,18,0.88)');
    if ((Math.floor(R.World.time * 4) & 1) === 0) circ(36, 22, 7, '#ef4444');
    ptext('KO INSTANT REPLAY · SLOW-MO', 54, 15, 1.75, '#fde047');
    ptext('ENTER / TAP TO SKIP', W - 20, 16, 1.35, '#94a3b8', 'right');
  }

  // Boss Phase 2 Diagonal Comic Enraged Cut-In Banner!
  function drawEnrageCutIn() {
    const ec = R.World.enrageCutIn;
    if (!ec) return;
    const a = clamp(ec.t / 0.3, 0, 1);
    ctx.save();
    ctx.globalAlpha = a * 0.94;
    ctx.translate(W / 2, H / 2 - 20);
    ctx.rotate(-0.07);
    rect(-W * 0.6, -42, W * 1.2, 84, '#090d16');
    rect(-W * 0.6, -38, W * 1.2, 76, ec.color || '#dc2626');
    rect(-W * 0.6, -38, W * 1.2, 6, '#fde047');
    rect(-W * 0.6, 32, W * 1.2, 6, '#fde047');
    ptext(ec.name + ' ENRAGED!!', 0, -24, 3.4, '#fde047', 'center');
    ptext(ec.quote || 'FULL POWER!', 0, 12, 1.85, '#ffffff', 'center');
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawHUD() {
    const Wd = R.World;
    const p = Wd.player;
    const st = R.STAGES[Wd.stageIdx] || R.STAGES[0];
    const mode = R.MODES[Wd.modeIdx] || R.MODES[0];
    const hp = st.mode === 'cadillac' && Wd.car ? Wd.car.hp : p.hp;
    const maxHp = st.mode === 'cadillac' && Wd.car ? Wd.car.maxHp : p.maxHp;

    const touchOn = !!(typeof document !== 'undefined' && document.body && document.body.classList.contains('touch'));
    const touchLand = !!(touchOn && typeof window !== 'undefined' && window.innerWidth > window.innerHeight);
    const bottomSafe = touchLand ? 82 : 0;

    // Top-left Player HUD Zone (strictly x: 10..296, y: 8..96 — 12px clearance to Center Stage Header!)
    rr(10, 8, 286, 88, 10);
    ctx.fillStyle = 'rgba(6,10,24,0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    drawHeroPortrait(38, 42, 21, p.hero);
    const heroTags = p.hero.name + (Wd.ngPlus ? ' NG+' : '') + (Wd.turbo15x ? ' 1.5X' : '');
    ptextFit(heroTags, 66, 12, 166, 1.72, '#fde047');
    ptextFit(mode.id === 'dojo' ? 'INF' : 'x' + Wd.lives, 288, 12, 48, 1.72, mode.id === 'dojo' ? '#38bdf8' : '#ffffff', 'right');
    const hpFrac = clamp(hp / Math.max(1, maxHp), 0, 1);
    const inDanger = hpFrac <= 0.2 && hp > 0 && st.mode !== 'cadillac';
    drawBar(66, 31, 222, 11, hpFrac, inDanger ? '#ef4444' : hpFrac > 0.3 ? '#facc15' : '#ef4444', '#7f1d1d');
    if (inDanger && Math.floor(Wd.time * 6) % 2 === 0) {
      ptext('DANGER +15% CRIT', 177, 33, 0.85, '#ffffff', 'center', false);
    }

    const hudTs = (R.Settings && R.Settings.data && R.Settings.data.textScale) || 1;
    const rageFrac = p.rageT > 0 ? p.rageT / 8.0 : p.rage / 100;
    const rageCol = p.rageT > 0 ? '#fde047' : p.rage >= 100 ? '#f97316' : '#ea580c';
    if (st.mode === 'cadillac' && Wd.car) {
      ptextFit('TURBO', 66, 50, 48, 1.05, '#38bdf8');
      drawBar(118, 50, 170, 8, Wd.car.nitro / 100, '#22d3ee', '#082f49');
    } else if (st.mode === 'raptorChase' && Wd.raptorChase) {
      const rc = Wd.raptorChase;
      ptextFit('CHASE', 66, 50, 48, 1.05, '#4ade80');
      drawBar(118, 50, 170, 8, clamp(rc.dist / rc.goal, 0, 1), '#4ade80', '#052e16');
      ptextFit('HIT:BITE · JUMP:LOG · SP:SPRINT', 66, 68, 222, 0.96, '#fde047');
    } else {
      ptextFit(p.rageT > 0 ? 'OVRD' : 'RAGE', 66, 48, 42, 0.92, p.rageT > 0 ? '#fde047' : '#fb923c');
      drawBar(112, 49, 110, 7, rageFrac, rageCol, '#431407');
      if (p.rage >= 100 && p.rageT <= 0 && Math.floor(Wd.time * 5) % 2 === 0) {
        ptextFit('SUPER!', 288, 48, 60, 0.92, '#fde047', 'right');
      } else {
        // #8 AI Striker Cooldown Indicator right-aligned with clean clearance!
        const strkHero = R.HEROES[Wd.strikerIdx] || R.HEROES[1];
        const cd = Math.max(0, Wd.strikerCd || 0);
        const sTxt = cd > 0.1 ? 'B:' + Math.ceil(cd) + 'S' : 'B:' + strkHero.name.slice(0, 4);
        ptextFit(sTxt, 288, 48, 60, 0.9, cd > 0.1 ? '#64748b' : '#38bdf8', 'right');
      }
      // #1 Guard Meter Bar + Stance Pill cleanly spaced on its own row (y=63)!
      const gFrac = p.maxGuard > 0 ? clamp(p.guard / p.maxGuard, 0, 1) : 1;
      ptextFit('GUARD', 66, 63, 42, 0.88, p.guardBreakT > 0 ? '#ef4444' : '#38bdf8');
      drawBar(112, 64, 110, 6, gFrac, p.guardBreakT > 0 ? R.getUiColor('danger') : R.getUiColor('stagger'), '#082f49');
      const stCol = p.stance === 'power' ? '#f97316' : '#22d3ee';
      ptextFit(p.stance === 'power' ? 'PWR' : 'SPD', 288, 63, 56, 0.92, stCol, 'right');

      // Mounted Dino (+ Live Stamina Meter!) / Held Weapon (+ Infusion #11) / Carrying Status (y=79)
      if (p.mountedRaptor) {
        const mk = (p.mountedRaptor && p.mountedRaptor.kind) || p.mountKind || 'raptor';
        const mName = mk === 'stego' ? 'STEGO' : mk === 'dilo' ? 'DILO' : 'RAPTOR';
        const maxSta = p.mountedRaptor.maxStamina || 100;
        const sta = p.mountedRaptor.stamina != null ? p.mountedRaptor.stamina : maxSta;
        const staFrac = clamp(sta / Math.max(1, maxSta), 0, 1);
        const lowSta = staFrac <= 0.25;
        const staCol = lowSta ? (Math.floor(Wd.time * 10) % 2 === 0 ? '#ef4444' : '#facc15') : '#4ade80';
        ptextFit(lowSta ? 'LOW STA!' : mName + ' ' + p.mountedRaptor.hp + '/' + (p.mountedRaptor.maxHp || 3), 66, 79, 98, 0.92, lowSta ? '#ef4444' : R.getUiColor('safe'));
        drawBar(168, 81, 80, 6, staFrac, staCol, '#052e16');
        ptextFit('L:SK E:OFF', 288, 79, 36, 0.78, '#94a3b8', 'right');
      } else if (p.weapon) {
        const wp = R.WEAPONS[p.weapon.id] || { short: 'WPN', accent: '#38bdf8', uses: 8 };
        const maxU = p.weapon.maxUses || wp.uses || 10;
        const infLabel = p.weapon.elemName || (p.weapon.infusion ? p.weapon.infusion.slice(0, 4).toUpperCase() : '');
        const infTag = infLabel ? '[' + infLabel + '] ' : '';
        ptextFit(infTag + wp.short + ' x' + p.weapon.uses, 66, 79, 130, 1.0, p.weapon.elemColor || wp.accent || '#38bdf8');
        drawBar(202, 81, 86, 6, p.weapon.uses / maxU, p.weapon.elemColor || wp.accent || '#38bdf8', '#0f172a');
      } else if (p.carrying) {
        ptextFit('HOLDING ' + p.carrying.type + ' (HIT TO THROW)', 66, 79, 222, 0.94, '#fbbf24');
      }
    }

    // #8 High-Contrast Readable Target Enemy HP + Stagger Bar (strictly y: 102..136, x: 14..200)
    const targetE = (Wd.lastHitEnemy && !Wd.lastHitEnemy.def.boss && Wd.lastHitEnemy.hp > 0)
      ? Wd.lastHitEnemy
      : (Wd.lockTarget && !Wd.lockTarget.def.boss && Wd.lockTarget.hp > 0 ? Wd.lockTarget : null);
    if (targetE) {
      const eName = (targetE.isNemesis ? 'NEMESIS ' : targetE.elite ? targetE.elite.toUpperCase() + ' ' : '') + targetE.def.name;
      rr(14, 102, 186, targetE.maxArmor > 0 ? 32 : 24, 5);
      ctx.fillStyle = 'rgba(7,11,22,0.86)';
      ctx.fill();
      ptextFit(eName, 20, 105, 174, 1.05, targetE.isNemesis || targetE.elite === 'gold' ? '#fde047' : '#ffffff');
      drawBar(20, 117, 174, 6, targetE.hp / targetE.maxHp, R.getUiColor('enemyHp'), R.getUiColor('enemyHpBg'));
      if (targetE.maxArmor > 0) {
        drawBar(20, 126, 174, 4, (targetE.armor || 0) / targetE.maxArmor, targetE.staggerBrokenT > 0 ? R.getUiColor('danger') : R.getUiColor('stagger'), '#082f49');
      }
    }

    // Top-Center Header Zone (strictly x: 308..652, y: 8..52 — 12px gap to Left HUD, 100px+ to Right HUD!)
    let headerText = st.code + ' · ' + st.title;
    let headerCol = '#e2e8f0';
    if (Wd.inSecretRoute) {
      headerText = 'SECRET VAULT · MECHA-TRICERATOPS';
      headerCol = '#fde047';
    } else if (mode.id === 'story') {
      const node = R.STORY_NODES && R.STORY_NODES[Wd.storyNodeIdx];
      const ch = node && R.STORY_CHAPTERS && R.STORY_CHAPTERS[node.chapterIdx];
      headerText = (ch ? 'CH ' + ch.num + ': ' : 'STORY · ') + (Wd.storyStageTitle || (node && node.label) || st.title);
      headerCol = '#fde047';
    } else if (mode.id === 'tower' && Wd.tower) {
      headerText = 'DINO TOWER · FLOOR ' + Wd.tower.floor + '/10';
      headerCol = '#f97316';
    } else if (mode.id === 'bossrush' || mode.id === 'bossrushex') {
      const mins = Math.floor(Wd.rushTimer / 60);
      const secs = (Wd.rushTimer % 60).toFixed(1).padStart(4, '0');
      const totalB = R.Engine && R.Engine.getRushRoster ? R.Engine.getRushRoster().length : 4;
      headerText = (mode.id === 'bossrushex' ? 'RUSH EX ' : 'RUSH ') + (Wd.rushIdx + 1) + '/' + totalB + ' · ' + mins + ':' + secs;
      headerCol = mode.id === 'bossrushex' ? '#f43f5e' : '#fca5a5';
    } else if (mode.id === 'endless') {
      headerText = 'ENDLESS SURVIVAL · WAVE ' + Wd.endlessWave;
      headerCol = '#4ade80';
    } else if (mode.id === 'daily') {
      headerText = 'DAILY ' + (Wd.resumedDailyDate || Wd.dailyDate || (R.Daily && R.Daily.dateKey) || '') + ': ' + (Wd.dailyMod ? Wd.dailyMod.name : 'RUN') + ' · W' + Wd.endlessWave;
      headerCol = '#f43f5e';
    } else if (mode.id === 'weekly') {
      headerText = 'WEEKLY ' + (R.Weekly ? R.Weekly.mod.name : 'RUN');
      headerCol = '#c084fc';
    } else if (mode.id === 'ironman') {
      headerText = 'IRONMAN (1 LIFE) · ' + st.code;
      headerCol = '#fb7185';
    } else if (mode.id === 'timeattack') {
      const best = Wd.taGhostBest ? ' · BEST ' + Wd.taGhostBest.time.toFixed(1) + 'S' : '';
      headerText = 'TIME ATTACK · ' + Wd.taTimer.toFixed(2) + 'S' + best;
      headerCol = '#facc15';
    } else if (mode.id === 'randomizer') {
      headerText = 'RANDOM #' + (R.Randomizer ? R.Randomizer.seed : '0') + ' · ' + st.code;
      headerCol = '#c084fc';
    } else if (mode.id === 'dojo') {
      headerText = 'DOJO · H HITBOX · V STANCE · 1-3 SPAWN';
      headerCol = '#38bdf8';
    } else {
      const rmx = Wd.stageRemixIdx === 2 ? ' [MIRROR]' : Wd.stageRemixIdx === 1 ? ' [NIGHT]' : '';
      headerText = st.code + ' · ' + st.title + rmx;
    }
    rr(W / 2 - 172, 8, 344, 44, 8);
    ctx.fillStyle = 'rgba(5,9,20,0.72)';
    ctx.fill();
    ptextFit(headerText, W / 2, 13, mode.id === 'dojo' ? 296 : 332, 1.45, headerCol, 'center');

    // Sub-header line (y: 32): Alarm / Flood / Wind / Low-G / Bounty Hunter / Weather
    const bountyActive = Wd.enemies && Wd.enemies.find((e) => e.def && e.def.bountyHunter && e.state !== 'dead');
    if (bountyActive) {
      ptextFit('BOUNTY HUNTER! KO IN ' + Math.max(0, bountyActive.escapeTimer || 0).toFixed(1) + 'S FOR MYTHIC!', W / 2, 32, 336, 1.05, '#fde047', 'center');
    } else if (Wd.alarmActive) {
      ptextFit('!! MUSEUM ALARM ACTIVE !!', W / 2, 32, 332, 1.05, '#ef4444', 'center');
    } else if (Wd.floodLevel > 0.15) {
      ptextFit('TOXIC FLOOD: ' + Math.round(Wd.floodLevel * 100) + '% · JUMP/VALVE!', W / 2, 32, 332, 1.05, '#a3e635', 'center');
    } else if (Wd.windForce) {
      ptextFit(Wd.windForce < 0 ? '<< GALE WIND PUSHING LEFT <<' : '>> GALE WIND PUSHING RIGHT >>', W / 2, 32, 332, 1.05, '#7dd3fc', 'center');
    } else if (st.lowGZones && st.lowGZones.length) {
      ptextFit('ORBITAL LOW-G ZONES & LASER GRIDS ACTIVE', W / 2, 32, 332, 1.02, '#38bdf8', 'center');
    } else if (Wd.weather && !(Wd.bossRef && Wd.bossRef.hp > 0)) {
      const wMap = { rain: 'RAIN: SLIPPERY', fog: 'FOG: LOW VIS', heat: 'HEAT: +35% RAGE', wind: 'SKY GALE: GUSTS' };
      const wCol = { rain: '#7dd3fc', fog: '#cbd5e1', heat: '#fb923c', wind: '#38bdf8' };
      ptextFit(wMap[Wd.weather] || '', W / 2, 32, 332, 1.04, wCol[Wd.weather] || '#94a3b8', 'center');
    }

    if (R.Challenge && R.Challenge.active) {
      if (Wd.challengeBannerT > 0) {
        rr(W / 2 - 170, 56, 340, 20, 5);
        ctx.fillStyle = 'rgba(22,163,74,0.92)';
        ctx.fill();
        ptextFit('CHALLENGE BEATEN!! +2000', W / 2, 61, 320, 1.15, '#ffffff', 'center', false);
      }
    }

    // Top-Right Score, HI, Gold, R-O-O-K, Combo & Style Zone (strictly x: 740..948, y: 12..168 — 130% textScale safe!)
    if (mode.id === 'dojo') {
      ptextFit('COMBO DMG ' + Wd.dojoDmg, W - 16, 12, 224, 1.75, '#fde047', 'right');
      ptextFit('BEST DMG ' + Wd.dojoMaxDmg, W - 16, 33, 224, 1.35, '#4ade80', 'right');
      const fd = Wd.dojoFrameData;
      rr(W - 238, 52, 224, 52, 7);
      ctx.fillStyle = 'rgba(7,11,22,0.88)';
      ctx.fill();
      ctx.strokeStyle = Wd.dojoHitboxes ? '#4ade80' : '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ptextFit('HITBOX [H]: ' + (Wd.dojoHitboxes ? 'ON' : 'OFF'), W - 228, 59, 206, 1.02, Wd.dojoHitboxes ? '#4ade80' : '#94a3b8');
      if (fd) {
        ptextFit(fd.move + ' · DMG ' + fd.dmg, W - 228, 74, 206, 1.0, '#fde047');
        ptextFit('ST:' + fd.startup + 'F ACT:' + fd.active + 'F REC:' + fd.recovery + 'F', W - 228, 89, 206, 0.95, '#38bdf8');
      } else {
        ptextFit('STRIKE TO INSPECT FRAMES', W - 228, 80, 206, 0.95, '#64748b');
      }
      const trial = Wd.dojoTrial;
      if (trial) {
        const def = (R.DojoTools && R.DojoTools.trials[trial.idx]) || { name: 'TRIAL', goal: '' };
        rr(250, 168, 460, 52, 8);
        ctx.fillStyle = 'rgba(7,11,22,0.9)';
        ctx.fill();
        ctx.strokeStyle = trial.result === 'CLEAR' ? '#4ade80' : trial.result === 'FAIL' ? '#ef4444' : '#fde047';
        ctx.lineWidth = 2;
        ctx.stroke();
        ptextFit(trial.result ? trial.result + ' · ' + def.name : def.name + ' · ' + Math.max(0, trial.t).toFixed(1) + 'S', 480, 176, 430, 1.2, '#fde047', 'center');
        ptextFit(def.goal, 480, 196, 430, 1.05, '#e2e8f0', 'center');
      }
      const dummyMode = (Wd.dojoDummyMode || 'stand').toUpperCase();
      ptextFit('4 TRIAL · 5 BOSS · 6 DUMMY:' + dummyMode + ' · 7 INPUT', W / 2, 512 - bottomSafe, 520, 0.95, '#94a3b8', 'center');
    } else {
      ptextFit('SCORE ' + String(Math.floor(Wd.score)).padStart(7, '0'), W - 16, 12, 212, 1.75, '#ffffff', 'right');
      ptextFit('HI ' + String(Math.floor(Wd.hi)).padStart(7, '0'), W - 16, 33, 212, 1.32, '#94a3b8', 'right');
      if (mode.id === 'arcade' || mode.id === 'story' || mode.id === 'tower' || mode.id === 'randomizer' || mode.id === 'weekly' || mode.id === 'ironman') {
        const shardTxt = Wd.lifeShards > 0 ? ' SHD ' + Wd.lifeShards + '/3' : '';
        ptextFit('GOLD ' + Wd.gold + 'G' + shardTxt, W - 16, 50, 196, 1.12, '#facc15', 'right');
        if (Wd.rookLetters && Wd.rookLetters.length === 4) {
          Wd.rookLetters.forEach((rl, i) => {
            const lx = W - 92 + i * 19;
            rr(lx, 68, 16, 16, 3);
            ctx.fillStyle = rl.found ? '#facc15' : 'rgba(15,23,42,0.75)';
            ctx.fill();
            ctx.strokeStyle = rl.found ? '#ffffff' : '#475569';
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ptextFit(rl.letter, lx + 8, 71, 14, 1.0, rl.found ? '#0f172a' : '#64748b', 'center', false);
          });
        }
      }
    }

    // Bonus Stage Center Bars (strictly y: 54..104)
    if (st.mode === 'bonusCar' && Wd.bonusCar) {
      const secs = Math.ceil(Wd.bonusTimer);
      ptextFit('TIME ' + String(secs).padStart(2, '0'), W / 2, 54, 240, 2.3, secs <= 8 ? '#ef4444' : '#fde047', 'center');
      drawBar(W / 2 - 150, 80, 300, 11, Wd.bonusCar.hp / Wd.bonusCar.maxHp, '#a855f7', '#1e1b4b');
      ptextFit('CAR INTEGRITY', W / 2, 95, 280, 1.1, '#e2e8f0', 'center');
    } else if (st.mode === 'bonusTarget') {
      const secs = Math.ceil(Wd.bonusTimer);
      ptextFit('TIME ' + String(secs).padStart(2, '0'), W / 2, 54, 240, 2.3, secs <= 6 ? '#ef4444' : '#fde047', 'center');
      drawBar(W / 2 - 150, 80, 300, 11, clamp(Wd.bonusHits / 15, 0, 1), '#4ade80', '#1e293b');
      ptextFit('DRONES: ' + Wd.bonusHits + ' / 15 (+1UP)', W / 2, 95, 280, 1.1, '#fde047', 'center');
    } else if (st.mode === 'bonusRescue') {
      // #22 Baby Dino Stampede Rescue HUD!
      const secs = Math.ceil(Wd.rescueTimer || 0);
      const saved = Wd.rescueCount || 0;
      const goal = Wd.rescueGoal || 8;
      ptextFit('RESCUE ' + String(secs).padStart(2, '0') + 'S', W / 2, 54, 240, 2.2, secs <= 7 ? '#ef4444' : '#4ade80', 'center');
      drawBar(W / 2 - 150, 80, 300, 11, clamp(saved / goal, 0, 1), '#4ade80', '#052e16');
      ptextFit('BABY DINOS SAVED: ' + saved + ' / ' + goal + ' (+1UP)', W / 2, 95, 300, 1.08, '#fde047', 'center');
    }

    // Right-aligned Combo & Style Rank (strictly y: 94..166 — cleanly below R-O-O-K 68..84, zero overlap at 130% scale!)
    if (Wd.combo >= 2) {
      const s = 1.85 + Math.sin(Wd.time * 14) * 0.08;
      ptextFit(Wd.combo + ' HIT COMBO!', W - 16, 94, 206, s, '#38bdf8', 'right');
    }
    if (Wd.stylePts >= 15 && R.Engine && R.Engine.getStyleRank) {
      const sr = R.Engine.getStyleRank();
      const rankY = Math.round(118 + Math.max(0, hudTs - 1) * 8);
      ptextFit(sr.rank, W - 20, rankY, 64, 2.4, sr.color, 'right');
      ptextFit(sr.label + ' x' + sr.mult.toFixed(1), W - 20, rankY + Math.round(26 * Math.min(1.22, hudTs)), 190, 1.0, sr.color, 'right');
    }

    if (Wd.goArrowTimer > 0 && Math.floor(Wd.time * 5) % 2 === 0) {
      const goScale = (R.Settings && R.Settings.data && R.Settings.data.textScale) || 1;
      const gx = Math.min(W - 102, W - 56 - 22 * goScale);
      const gy = 238;
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(gx - 34, gy - 12);
      ctx.lineTo(gx + 14, gy - 12);
      ctx.lineTo(gx + 14, gy - 24);
      ctx.lineTo(gx + 48, gy);
      ctx.lineTo(gx + 14, gy + 24);
      ctx.lineTo(gx + 14, gy + 12);
      ctx.lineTo(gx - 34, gy + 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ptext('GO!', gx - 6, gy - 8, 2.1, '#991b1b', 'center', false);
    }

    // #1 & #13 Compact Center Boss HP + Stagger / Breakable Part / Titan 3-Part Bars (strictly y: 54..102!)
    const activeBoss = Wd.roadBoss || (Wd.raptorChase && Wd.raptorChase.boss) || (Wd.bossRef && Wd.bossRef.hp > 0 ? Wd.bossRef : null);
    if (activeBoss) {
      const bName = activeBoss.mutated
        ? 'MUTANT FESSENDEN'
        : activeBoss.rivalHero
          ? 'DARK ' + activeBoss.rivalHero.name
          : (activeBoss.name || (activeBoss.def && activeBoss.def.name) || 'BOSS');
      const bw = 320;
      const bx = W / 2 - bw / 2;
      const by = 68;
      const weakTag = activeBoss.weakElem ? ' · WEAK:' + activeBoss.weakElem.toUpperCase() : '';
      ptextFit(bName + (activeBoss.desperation ? ' [DESP]' : '') + weakTag, W / 2, by - 13, 336, 1.1, activeBoss.mutated ? '#c084fc' : activeBoss.desperation ? R.getUiColor('danger') : '#fca5a5', 'center');
      drawBar(bx, by, bw, 11, activeBoss.hp / activeBoss.maxHp, activeBoss.mutated ? '#a855f7' : activeBoss.hp < activeBoss.maxHp * 0.35 ? R.getUiColor('danger') : R.getUiColor('enemyHp'), R.getUiColor('enemyHpBg'));

      if (activeBoss.titanParts) {
        // #13 Multi-Part Titan Boss 3 Independent Part HP Mini-Bars cleanly inside y: 82..100!
        const tp = activeBoss.titanParts;
        const pList = [
          { lbl: 'CLAW', p: tp.leftClaw, col: '#fb923c' },
          { lbl: 'CORE', p: tp.core, col: '#f43f5e' },
          { lbl: 'CANNON', p: tp.rightCannon, col: '#38bdf8' }
        ];
        pList.forEach((item, i) => {
          const px = bx + i * 108;
          drawBar(px, by + 14, 102, 6, item.p.broken ? 0 : item.p.hp / item.p.maxHp, item.col, '#0f172a');
          ptextFit(item.p.broken ? item.lbl + ' OFF' : item.lbl, px + 51, by + 22, 100, 0.9, item.p.broken ? '#64748b' : item.col, 'center');
        });
      } else {
        if (activeBoss.maxArmor > 0) {
          drawBar(bx + 4, by + 14, bw * 0.46, 5, (activeBoss.armor || 0) / activeBoss.maxArmor, activeBoss.staggerBrokenT > 0 ? R.getUiColor('danger') : R.getUiColor('stagger'), '#082f49');
        }
        if (activeBoss.partName && !activeBoss.partBroken && activeBoss.partMaxHp > 0) {
          drawBar(bx + bw * 0.52, by + 14, bw * 0.46, 5, (activeBoss.partHp || 0) / activeBoss.partMaxHp, '#fde047', '#422006');
          ptextFit('PART:' + activeBoss.partName, bx + bw * 0.75, by + 21, 146, 0.88, '#fde047', 'center');
        }
      }
    }

    // Bottom Strip: Tutorial OR #29 First-Encounter 1-Line Tactical Tip (lifted & narrowed on mobile landscape for zero overlap!)
    const hasMedalToast = Wd.medalToasts && Wd.medalToasts.length > 0;
    const tutY = H - 54 - bottomSafe;
    const tipY = H - 38 - bottomSafe;
    const stripW = touchLand ? 420 : 560;
    if (!hasMedalToast && Wd.tutorial && !Wd.tutorial.finished && Wd.state === 'playing') {
      const dev = Wd.inputDevice || (touchOn ? 'touch' : 'keyboard');
      const stepsByDev = {
        touch: [
          '1/8 MOVE: DRAG LEFT THUMBSTICK',
          '2/8 LIGHT ATTACK: TAP [HIT]',
          '3/8 HEAVY ATTACK: TAP [HVY] OR HOLD',
          '4/8 DODGE / BLITZ: FLICK STICK OR [DASH]',
          '5/8 BLOCK / PARRY: TAP [BLK] BEFORE HIT',
          '6/8 EX / SUPER: TAP [SPEC] WITH METER',
          '7/8 PICKUP: STAND OVER WEAPON + [ACT]/[HIT]',
          '8/8 MOUNT DINO: WALK INTO RING + [ACT]'
        ],
        gamepad: [
          '1/8 MOVE: PUSH LEFT STICK OR D-PAD',
          '2/8 LIGHT ATTACK: PRESS [X]',
          '3/8 HEAVY ATTACK: PRESS [B] / [RB]',
          '4/8 DODGE / BLITZ: PRESS [RB] / DOUBLE-TAP',
          '5/8 BLOCK / PARRY: HOLD [LB] BEFORE HIT',
          '6/8 EX / SUPER: PRESS [Y] (EX WITH 50+ RAGE)',
          '7/8 PICKUP: STAND OVER ITEM + [X] / [UP]',
          '8/8 MOUNT DINO: WALK INTO RING + [UP]'
        ],
        keyboard: [
          '1/8 MOVE: USE [WASD] OR [ARROW KEYS]',
          '2/8 LIGHT ATTACK: PRESS [J] TO STRIKE',
          '3/8 HEAVY ATTACK: PRESS [U] FOR HEAVY / LAUNCH',
          '4/8 DODGE / BLITZ: [SHIFT] OR DOUBLE-TAP DIR',
          '5/8 BLOCK / PARRY: HOLD [Q] TO GUARD / PARRY',
          '6/8 EX / SUPER: PRESS [L] (EX WITH 50+ RAGE)',
          '7/8 PICKUP: WALK OVER ITEM + PRESS [E] OR [J]',
          '8/8 MOUNT DINO: WALK INTO RING + PRESS [E]'
        ]
      };
      const steps = stepsByDev[dev] || stepsByDev.keyboard;
      const sx = W / 2 - stripW / 2;
      rr(sx, tutY, stripW, 46, 9);
      ctx.fillStyle = 'rgba(7,11,22,0.94)';
      ctx.fill();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Progress fill bar along bottom of strip
      const progW = Math.round(((stripW - 16) * (Wd.tutorial.step || 0)) / 8);
      rect(sx + 8, tutY + 40, stripW - 16, 3, 'rgba(148,163,184,0.25)');
      if (progW > 0) rect(sx + 8, tutY + 40, progW, 3, '#4ade80');
      ptextFit(steps[Wd.tutorial.step] || steps[0], sx + (stripW - 76) / 2 + 6, tutY + 6, stripW - 92, 1.0, '#fde047', 'center');
      ptextFit('TRAINING · ' + (dev === 'touch' ? 'TAP SKIP ->' : '[BACKSPACE] OR CLICK SKIP'), sx + (stripW - 76) / 2 + 6, tutY + 24, stripW - 92, 0.82, '#94a3b8', 'center');
      // Tappable/clickable SKIP pill on right edge
      const skipX = sx + stripW - 66;
      rr(skipX, tutY + 8, 58, 26, 6);
      ctx.fillStyle = 'rgba(239,68,68,0.22)';
      ctx.fill();
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ptextFit('SKIP', skipX + 29, tutY + 15, 50, 0.9, '#fecaca', 'center', false);
      Wd._tutSkipRect = { x: skipX, y: tutY + 8, w: 58, h: 26 };
    } else if (!hasMedalToast && Wd.activeTip && Wd.activeTipT > 0 && Wd.state === 'playing') {
      // #29 First-Encounter 1-Line Tactical Tip
      rr(W / 2 - stripW / 2, tipY, stripW, 28, 8);
      ctx.fillStyle = 'rgba(7,11,22,0.92)';
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ptextFit(Wd.activeTip, W / 2, tipY + 9, stripW - 22, 1.02, '#7dd3fc', 'center');
    }

    // #50 & #6 FPS Counter + Auto Performance Indicator (clear of touch cluster in mobile landscape!)
    const cfg = R.Settings && R.Settings.data;
    if ((cfg && cfg.showFps) || Wd.lowQualityActive) {
      const tierTag = (R.V14 && R.V14.perf && R.V14.perf.tier) ? ' [' + R.V14.perf.tier.toUpperCase() + ']' : (Wd.lowQualityActive ? ' [LOW]' : '');
      const fpsTxt = (Wd.fps || 60) + ' FPS' + tierTag;
      const fpsY = touchLand ? 168 : H - 16;
      ptext(fpsTxt, W - 14, fpsY, 1.05, Wd.fps < 45 ? '#facc15' : '#4ade80', 'right');
    }

    // Contracts cleanly placed in Left Sub-HUD column so they NEVER collide with Center Boss or Objective Pill!
    if (Wd.state === 'playing' && Wd.contracts && Wd.contracts.length) {
      const textScale = (R.Settings && R.Settings.data && R.Settings.data.textScale) || 1;
      const lineH = Math.ceil(7 * 0.9 * textScale) + 6;
      const contractX = 16;
      const contractY = targetE ? (targetE.maxArmor > 0 ? 140 : 132) : 104;
      Wd.contracts.forEach((c, i) => {
        const col = c.failed ? '#f87171' : c.done ? '#4ade80' : '#fde047';
        ptextFit((c.done ? 'OK ' : c.failed ? 'X ' : '') + c.name, contractX, contractY + i * lineH, 210, 0.88, col);
      });
    }
    if (Wd.splitMsgT > 0 && Wd.splitMsg) {
      ptextFit(Wd.splitMsg, W / 2, 188, 360, 1.15, '#22d3ee', 'center');
    }

    if (Wd.soundCaptionT > 0 && Wd.soundCaption) {
      const tutorialUp = !hasMedalToast && Wd.tutorial && !Wd.tutorial.finished && Wd.state === 'playing';
      const tipUp = !hasMedalToast && Wd.activeTip && Wd.activeTipT > 0 && Wd.state === 'playing';
      const capY = (hasMedalToast ? H - 108 : tutorialUp ? H - 104 : tipUp ? H - 88 : H - 48) - bottomSafe;
      rr(W / 2 - 150, capY - 6, 300, 22, 6);
      ctx.fillStyle = 'rgba(7,11,22,0.88)';
      ctx.fill();
      ptextFit(Wd.soundCaption, W / 2, capY, 280, 1.05, '#fde047', 'center');
    }

    if (Wd.inputDisplay && R.InputDisplay) {
      rr(12, 168, 210, 96, 8);
      ctx.fillStyle = 'rgba(7,11,22,0.88)';
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ptext('INPUT DISPLAY', 22, 174, 1.0, '#38bdf8');
      (R.InputDisplay.recent || []).slice(0, 5).forEach((row, i) => {
        ptextFit(row, 22, 190 + i * 14, 190, 0.95, i === 0 ? '#fde047' : '#cbd5e1');
      });
    }

    if (Wd.storyActive && Wd.storyBark && Wd.state === 'playing') {
      rr(168, 168, 624, 36, 8);
      ctx.fillStyle = 'rgba(6,10,24,0.82)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ptextFit((Wd.storyBark.speaker || '') + ': ' + (Wd.storyBark.text || ''), W / 2, 178, 600, 1.12, '#fde047', 'center');
    }
  }

  function drawLeaderboardTable(cx, y, limit) {
    const board = R.World.leaderboard || [];
    const tag = 'HALL OF FAME';
    ptext(tag, cx, y, 2.0, '#fde047', 'center');
    board.slice(0, limit || 5).forEach((row, idx) => {
      const ry = y + 26 + idx * 20;
      const col = idx === 0 ? '#fde047' : idx === 1 ? '#e2e8f0' : '#94a3b8';
      const line = (idx + 1) + '. ' + row.name + '  ' + String(row.score).padStart(7, '0') + '  ' + row.hero;
      ptext(line, cx, ry, 1.55, col, 'center');
    });
  }

  // Comic Story Intro Cutscene (3 Panels!)
  function drawStoryIntro() {
    const Wd = R.World;
    const panels = [
      {
        title: 'YEAR 2513 · THE GREAT CATACLYSM',
        lines: ['AFTER RISING SEAS FLOODED THE OLD WORLD,', 'PREHISTORIC DINOSAURS WALKED AGAIN.'],
        col: '#38bdf8'
      },
      {
        title: 'THE BLACK MARKET SYNDICATE',
        lines: ['MAD GENETICIST DR. FESSENDEN HIJACKED', 'THE DINOS TO RULE NEO-DOWNTOWN!'],
        col: '#ef4444'
      },
      {
        title: 'ROOK & CREW ROLL OUT!',
        lines: ['REV THE 1953 CADILLAC AND FIGHT TO', 'THE VOLCANO CORE LAB TO STOP HIM!'],
        col: '#fde047'
      }
    ];
    const p = panels[clamp(Wd.storyPanel || 0, 0, 2)];
    if (Wd.storyPanel === 0) drawDowntownBG(Wd.time * 28, Wd.time, 0.25);
    else if (Wd.storyPanel === 1) drawVolcanoBG(Wd.time * 32, Wd.time);
    else drawHighwayBG(Wd.time * 220, Wd.time);

    rect(0, 0, W, H, 'rgba(4,7,18,0.58)');
    rr(80, 120, W - 160, 270, 14);
    ctx.fillStyle = 'rgba(9,13,26,0.92)';
    ctx.fill();
    ctx.strokeStyle = p.col;
    ctx.lineWidth = 4;
    ctx.stroke();

    ptext('PANEL ' + ((Wd.storyPanel || 0) + 1) + ' / 3', W / 2, 146, 1.6, '#94a3b8', 'center');
    ptext(p.title, W / 2, 184, 3.0, p.col, 'center');
    ptext(p.lines[0], W / 2, 248, 2.0, '#ffffff', 'center');
    ptext(p.lines[1], W / 2, 284, 2.0, '#e2e8f0', 'center');
    ptext('TAP OR PRESS ENTER TO SKIP >', W / 2, 434, 1.7, '#fde047', 'center');
  }

  // Retro Stage World Route Map Cutscene (All 9 Stages!)
  function drawWorldMap() {
    const Wd = R.World;
    const target = clamp(Wd.nextStageTarget || 0, 0, R.STAGES.length - 1);
    rect(0, 0, W, H, '#070d1c');
    ctx.strokeStyle = 'rgba(56,189,248,0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    ptext('OPERATION ROUTE MAP', W / 2, 34, 3.6, '#fde047', 'center');
    const nodes = [
      { x: 46, y: 300, label: 'CITY' },
      { x: 112, y: 214, label: 'CAR' },
      { x: 178, y: 300, label: 'HWY' },
      { x: 244, y: 214, label: 'SUBWAY' },
      { x: 310, y: 300, label: 'CHASE' },
      { x: 376, y: 214, label: 'DRONES' },
      { x: 442, y: 300, label: 'SWAMP' },
      { x: 508, y: 214, label: 'VOLCANO' },
      { x: 574, y: 300, label: 'ZOO' },
      { x: 640, y: 214, label: 'MUSEUM' },
      { x: 706, y: 300, label: 'SEWER' },
      { x: 772, y: 214, label: 'SKY' },
      { x: 838, y: 300, label: 'RESCUE' },
      { x: 904, y: 214, label: 'ORBIT' }
    ];

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    nodes.forEach((n, i) => {
      if (i === 0) ctx.moveTo(n.x, n.y);
      else ctx.lineTo(n.x, n.y);
    });
    ctx.stroke();

    nodes.forEach((n, i) => {
      const done = i < target;
      const cur = i === target;
      const r = cur ? 19 + Math.sin(Wd.time * 12) * 3 : 13;
      ocirc(n.x, n.y, r, cur ? '#fde047' : done ? '#22c55e' : '#1e293b', cur ? '#ef4444' : '#38bdf8');
      ptext(String(i + 1), n.x, n.y - 7, 1.65, cur || done ? '#090d16' : '#94a3b8', 'center', false);
      rr(n.x - 32, n.y + 24, 64, 16, 5);
      ctx.fillStyle = 'rgba(5,9,20,0.78)';
      ctx.fill();
      ptextFit(n.label, n.x, n.y + 27, 62, 1.25, cur ? '#fde047' : '#cbd5e1', 'center');
    });

    const st = R.STAGES[target] || R.STAGES[0];
    rr(140, 392, W - 280, 78, 12);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ptextFit('NEXT: ' + st.code + ' · ' + st.title, W / 2, 410, W - 300, 2.0, '#fde047', 'center');
    ptextFit(st.subtitle || '', W / 2, 442, W - 300, 1.35, '#38bdf8', 'center');
    ptextFit('ENTER OR TAP TO LAUNCH', W / 2, 496, W - 300, 1.4, '#94a3b8', 'center');
  }

  // #3 & #11 Between-Stage Gold Garage Shop (5 items incl. Elemental Infusion + explicit focusable NEXT STAGE!)
  function drawShop() {
    const Wd = R.World;
    const p = Wd.player;
    const items = R.SHOP_ITEMS || [];
    const leaveIdx = items.length;
    rect(0, 0, W, H, '#080e1d');
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1e293b');
    bg.addColorStop(1, '#090d1a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ptext('DOWNTOWN GARAGE SHOP', W / 2, 24, 3.6, '#fde047', 'center');
    const infLbl = p && p.weapon ? (p.weapon.elemName || (p.weapon.infusion ? p.weapon.infusion.toUpperCase() : '')) : '';
    const wpnTxt = p && p.weapon ? ' · WPN: ' + (R.WEAPONS[p.weapon.id] ? R.WEAPONS[p.weapon.id].short : p.weapon.id) + (infLbl ? '[' + infLbl + ']' : '') : '';
    ptextFit('GOLD: ' + Wd.gold + 'G  ·  HP: ' + Math.ceil(p ? p.hp : 100) + '/' + (p ? p.maxHp : 100) + '  ·  LIVES: x' + Wd.lives + wpnTxt, W / 2, 68, W - 80, 1.65, '#38bdf8', 'center');

    const count = items.length || 5;
    const cardW = count > 5 ? 142 : 168;
    const gap = count > 5 ? 8 : 12;
    const startX = (W - (cardW * count + gap * (count - 1))) / 2;

    items.forEach((it, i) => {
      const cx = startX + i * (cardW + gap);
      const cy = 118;
      const sel = i === Wd.shopSel;
      const itCost = (R.V13 && R.V13.gameplay) ? R.V13.gameplay.cost(it.cost) : it.cost;
      const canAfford = Wd.gold >= itCost;
      rr(cx, cy, cardW, 218, 12);
      ctx.fillStyle = sel ? 'rgba(30,58,138,0.92)' : 'rgba(15,23,42,0.86)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : canAfford ? it.color : '#334155';
      ctx.lineWidth = sel ? 3.5 : 2;
      ctx.stroke();

      ptextFit(it.name, cx + cardW / 2, cy + 24, cardW - 18, 1.5, it.color, 'center');
      ptextFit(it.desc, cx + cardW / 2, cy + 68, cardW - 16, 1.15, '#e2e8f0', 'center');
      ptext(itCost + 'G', cx + cardW / 2, cy + 122, 2.5, canAfford ? '#fde047' : '#ef4444', 'center');
      rr(cx + 18, cy + 168, cardW - 36, 32, 6);
      ctx.fillStyle = canAfford ? '#16a34a' : '#334155';
      ctx.fill();
      ptextFit(sel ? '[ENTER] BUY' : canAfford ? 'BUY' : 'LOW GOLD', cx + cardW / 2, cy + 178, cardW - 44, 1.25, '#ffffff', 'center', false);
    });

    if (Wd.shopMsgT > 0 && Wd.shopMsg) {
      ptextFit(Wd.shopMsg, W / 2, 358, W - 80, 2.0, '#4ade80', 'center');
    }

    const leaveSel = Wd.shopSel === leaveIdx;
    const leaveLabel = Wd.shopReturnState ? 'BACK TO MENU >' : 'NEXT STAGE >';
    rr(W / 2 - 155, 404, 310, 48, 10);
    ctx.fillStyle = leaveSel ? '#f97316' : '#c2410c';
    ctx.fill();
    ctx.strokeStyle = leaveSel ? '#ffffff' : '#fde047';
    ctx.lineWidth = leaveSel ? 4 : 2.5;
    ctx.stroke();
    ptextFit((leaveSel ? '> ' : '') + leaveLabel, W / 2, 420, 286, 2.1, '#ffffff', 'center');
    ptextFit('LEFT/RIGHT: SELECT · ENTER: BUY ITEM · SELECT EXIT OR ESC TO LEAVE', W / 2, 476, W - 60, 1.25, '#94a3b8', 'center');
  }

  function drawNameEntry() {
    const Wd = R.World;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    rect(0, 0, W, H, '#070b16');
    rr(150, 58, W - 300, H - 116, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('NEW HIGH SCORE!', W / 2, 84, 3.8, '#fde047', 'center');
    ptext('SCORE ' + String(Math.floor(Wd.score)).padStart(7, '0'), W / 2, 134, 2.6, '#38bdf8', 'center');
    ptext('ENTER YOUR 3-LETTER INITIALS', W / 2, 174, 1.7, '#cbd5e1', 'center');

    const startX = W / 2 - 140;
    for (let i = 0; i < 3; i++) {
      const sx = startX + i * 110;
      const sel = i === Wd.entryPos;
      ptext('^', sx + 30, 212, 2.4, sel ? '#fde047' : '#64748b', 'center');
      rr(sx, 240, 62, 74, 8);
      ctx.fillStyle = sel ? 'rgba(30,58,138,0.88)' : 'rgba(15,23,42,0.9)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : '#475569';
      ctx.lineWidth = sel ? 3 : 2;
      ctx.stroke();
      const ch = chars[Wd.entryLetters[i] % chars.length];
      ptext(ch, sx + 31, 258, 5.2, sel ? '#fde047' : '#ffffff', 'center');
      ptext('V', sx + 30, 326, 2.4, sel ? '#fde047' : '#64748b', 'center');
    }

    rr(W / 2 - 110, 374, 220, 44, 10);
    ctx.fillStyle = '#16a34a';
    ctx.fill();
    ctx.strokeStyle = '#bbf7d0';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('SAVE SCORE', W / 2, 389, 2.2, '#ffffff', 'center');

    ptext('UP/DOWN: LETTER · LEFT/RIGHT: SLOT · ENTER: SAVE', W / 2, 438, 1.35, '#94a3b8', 'center');
  }

  // Interactive Pause Menu (7 buttons incl. #39 PHOTO MODE & #33 ACHIEVEMENTS!)
  function drawPauseMenu() {
    const Wd = R.World;
    const achCount = R.Achievements ? R.Achievements.load().length : 0;
    const achTotal = R.ACHIEVEMENT_LIST ? R.ACHIEVEMENT_LIST.length : 48;
    rect(0, 0, W, H, 'rgba(4,7,18,0.78)');

    rr(276, 30, 408, 468, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('PAUSED', W / 2, 48, 3.8, '#fde047', 'center');

    const items = [
      { label: 'RESUME', col: '#4ade80' },
      { label: 'RESTART', col: '#38bdf8' },
      { label: 'PHOTO MODE', col: '#f472b6' },
      { label: 'MOVE LIST', col: '#fbbf24' },
      { label: 'ACHIEVEMENTS (' + achCount + '/' + achTotal + ')', col: '#c084fc' },
      { label: 'SETTINGS', col: '#22d3ee' },
      { label: 'MAIN MENU', col: '#f87171' }
    ];

    items.forEach((it, idx) => {
      const by = 98 + idx * 52;
      const sel = idx === (Wd.pauseSel || 0);
      rr(310, by, 340, 42, 10);
      ctx.fillStyle = sel ? 'rgba(30,58,138,0.94)' : 'rgba(15,23,42,0.88)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : it.col;
      ctx.lineWidth = sel ? 3 : 1.8;
      ctx.stroke();
      ptextFit((sel ? '> ' : '') + it.label, W / 2, by + 13, 312, 1.7, sel ? '#fde047' : it.col, 'center');
    });

    ptextFit('UP/DOWN + ENTER OR CLICK · ESC TO RESUME', W / 2, 474, 380, 1.15, '#94a3b8', 'center');
  }

  // In-Game Move List Reference Modal (v9.0.0 Story & Titan Edition!)
  function drawMoveList() {
    rect(0, 0, W, H, '#070b16');
    rr(42, 18, W - 84, H - 36, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptextFit('COMBAT MOVE LIST (v' + R.VERSION + ' ARCADE FEEL & BALANCE)', W / 2, 34, W - 120, 2.55, '#fde047', 'center');

    const leftMoves = [
      ['COMMAND NORMALS', 'FWD+U: TACKLE · DN+U: SWEEP · AIR DN+J: DIVEKICK'],
      ['AI STRIKER ASSIST', 'B / STRK: INACTIVE HERO JUMP-IN (10S CD)'],
      ['WAKE-UP TECH', 'K/SHIFT ON LAND: ROLL · L ON LAND: REVERSAL'],
      ['ROOK & JACK EX/SUPER', 'ROOK: HURRICANE BURN · JACK: QUAKE STUN + CADILLAC'],
      ['HANNA & CYBER EX/SUPER', 'HANNA: 6-KUNAI POISON · CYBER: EMP ANTI-SHOT BEAM'],
      ['KAI EX/SUPER & BREAKER', 'KAI: VENOM PACK STAMPEDE · L WHILE HIT: BREAKER']
    ];
    const rightMoves = [
      ['3 DINO MOUNTS + SKILLS', 'RAPTOR: SPIN · STEGO: QUAKE · DILO: ACID POOL'],
      ['MOUNT STAMINA & I-FRAMES', 'TRUST SCALES STAMINA · E DISMOUNT = 0.75S I-FRAMES'],
      ['STAGE HAZARDS', 'HIT BARRELS/SIGNS FOR TELEGRAPH · CARS LURE THUGS'],
      ['PARRY, REFLECT & DISARM', 'TAP Q = PARRY/REFLECT · HEAVY SHATTERS SHIELDS'],
      ['CHARGE, STANCE & LOCK', 'HOLD U (3 TIERS) · V: SPD/PWR · TAB: LOCK TARGET'],
      ['DOJO FRAME/HITBOX', 'H:HITBOXES · 1:WPN · 2:CYCLE MOUNT · 3:FOE']
    ];

    leftMoves.forEach((m, i) => {
      const y = 84 + i * 58;
      rr(62, y, 408, 49, 8);
      ctx.fillStyle = 'rgba(30,41,59,0.75)';
      ctx.fill();
      ptextFit(m[0], 74, y + 8, 380, 1.38, '#fde047');
      ptextFit(m[1], 74, y + 29, 380, 1.02, '#e2e8f0');
    });

    rightMoves.forEach((m, i) => {
      const y = 84 + i * 58;
      rr(490, y, 408, 49, 8);
      ctx.fillStyle = 'rgba(30,41,59,0.75)';
      ctx.fill();
      ptextFit(m[0], 502, y + 8, 380, 1.38, '#38bdf8');
      ptextFit(m[1], 502, y + 29, 380, 1.02, '#e2e8f0');
    });

    rr(W / 2 - 96, 452, 192, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', W / 2, 465, 2.0, '#ffffff', 'center', false);
  }

  // Arcade Jukebox / Sound Test Room (8 Chiptune Tracks!)
  function drawJukebox() {
    rect(0, 0, W, H, '#070b16');
    rr(42, 20, W - 84, H - 40, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('ARCADE JUKEBOX & SOUND TEST', W / 2, 34, 3.0, '#fde047', 'center');
    ptext('MUSIC TRACKS (CLICK TO PLAY)', 268, 76, 1.4, '#38bdf8', 'center');
    ptext('CLASSIC SFX SAMPLES', 690, 76, 1.4, '#f97316', 'center');

    const tracks = R.Audio.TRACK_LIST || [];
    tracks.forEach((tr, i) => {
      const y = 96 + i * 28;
      const active = R.Audio.currentTrack === tr.id;
      rr(68, y, 400, 26, 8);
      ctx.fillStyle = active ? 'rgba(88,28,135,0.88)' : 'rgba(30,41,59,0.75)';
      ctx.fill();
      ctx.strokeStyle = active ? '#fde047' : '#475569';
      ctx.lineWidth = active ? 2.5 : 1.5;
      ctx.stroke();
      ptextFit((active ? '> ' : '') + (i + 1) + '. ' + tr.title, 84, y + 7, 368, 1.2, active ? '#fde047' : '#e2e8f0');
    });

    const sfxList = R.Audio.SFX_LIST || [];
    sfxList.forEach((sx, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = 492 + col * 204;
      const by = 98 + row * 52;
      rr(bx, by, 192, 42, 8);
      ctx.fillStyle = 'rgba(30,41,59,0.82)';
      ctx.fill();
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ptextFit(sx.label, bx + 96, by + 14, 176, 1.35, '#fef08a', 'center');
    });

    rr(280, 448, 186, 40, 10);
    ctx.fillStyle = '#dc2626';
    ctx.fill();
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('STOP MUSIC', 373, 461, 1.65, '#ffffff', 'center', false);

    rr(494, 448, 186, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', 587, 461, 1.85, '#ffffff', 'center', false);
  }

  // Lifetime Career Stats Screen!
  function drawStats() {
    const st = R.Stats ? R.Stats.load() : { totalKOs: 0, maxCombo: 0, totalDodges: 0, stagesCleared: 0, runs: 0, bestGrade: 'C', heroPicks: {} };
    const achCount = R.Achievements ? R.Achievements.load().length : 0;
    const achTotal = R.ACHIEVEMENT_LIST ? R.ACHIEVEMENT_LIST.length : 48;
    const sp = R.SkillTree ? R.SkillTree.load().sp : 0;
    let favHero = 'ROOK';
    let bestPick = 0;
    Object.keys(st.heroPicks || {}).forEach((k) => {
      if (st.heroPicks[k] > bestPick) {
        bestPick = st.heroPicks[k];
        favHero = k;
      }
    });

    rect(0, 0, W, H, '#070b16');
    rr(46, 24, W - 92, H - 48, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('LIFETIME CAREER STATS · ' + sp + ' SP', W / 2, 42, 3.1, '#fde047', 'center');

    const cards = [
      ['TOTAL ENEMIES KO', String(st.totalKOs || 0), '#f97316'],
      ['BEST HIT COMBO', String(st.maxCombo || 0) + ' HITS', '#38bdf8'],
      ['PERFECT DODGES', String(st.totalDodges || 0), '#22d3ee'],
      ['STAGES CLEARED', String(st.stagesCleared || 0), '#4ade80'],
      ['ARCADE RUNS PLAYED', String(st.runs || 0), '#fde047'],
      ['BEST STAGE GRADE', st.bestGrade || 'C', '#f43f5e'],
      ['FAVORITE FIGHTER', favHero, '#c084fc'],
      ['ACHIEVEMENTS', achCount + ' / ' + achTotal, '#facc15']
    ];

    cards.forEach((c, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = 76 + col * 412;
      const by = 98 + row * 82;
      rr(bx, by, 392, 70, 10);
      ctx.fillStyle = 'rgba(30,41,59,0.78)';
      ctx.fill();
      ctx.strokeStyle = c[2];
      ctx.lineWidth = 2;
      ctx.stroke();
      ptext(c[0], bx + 18, by + 16, 1.45, '#cbd5e1');
      ptext(c[1], bx + 374, by + 24, 2.3, c[2], 'right');
    });

    rr(W / 2 - 96, 446, 192, 42, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', W / 2, 460, 2.1, '#ffffff', 'center', false);
  }

  // Settings Menu: Touch, Shader (#26), Camera Zoom (#24), Tactical Tips (#29), Touch Layout Editor (#27), Colorblind (#8), Voice Pack (#49) & Key Remap!
  function drawSettings() {
    const Wd = R.World;
    const cfg = R.Settings ? R.Settings.data : { touchScale: 1, touchOpacity: 0.9, screenShake: true, reducedFlash: false, autoCombo: false, showFps: false, lowQuality: 'auto', colorblind: false, cameraZoom: true, shader: 'cps2', tacticalTips: true, keys: {} };
    const conflicts = R.Settings && R.Settings.findKeyConflicts ? R.Settings.findKeyConflicts() : {};
    const voiceName = R.VoicePacks ? (R.VOICE_PACKS.find((v) => v.id === R.VoicePacks.getSelected()) || R.VOICE_PACKS[0]).name : 'CLASSIC';
    const shaderDef = (R.SHADERS && R.SHADERS.find((s) => s.id === (cfg.shader || 'cps2'))) || { name: 'CPS-2 CRISP' };

    rect(0, 0, W, H, '#070b16');
    rr(34, 14, W - 68, H - 28, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('SETTINGS, SHADERS & CONTROLS', W / 2, 24, 2.6, '#fde047', 'center');
    ptext('OPTIONS (CLICK / ENTER)', 260, 58, 1.15, '#38bdf8', 'center');
    ptext('KEY REMAP · SHIFT+CLICK = GAMEPAD', 696, 58, 1.05, '#fbbf24', 'center');

    const curDiff = R.DIFFICULTIES[Wd.diffIdx] || R.DIFFICULTIES[1];
    const leftRows = [
      ['TOUCH SIZE', Math.round((cfg.touchScale || 1) * 100) + '%', '#38bdf8'],
      ['TOUCH OPACITY', Math.round((cfg.touchOpacity || 0.9) * 100) + '%', '#38bdf8'],
      ['SCREEN SHAKE', cfg.screenShake ? Math.round((cfg.shakeIntensity == null ? 1 : cfg.shakeIntensity) * 100) + '%' : 'OFF', cfg.screenShake ? '#4ade80' : '#f87171'],
      ['REDUCED FLASH', cfg.reducedFlash ? 'ON' : 'OFF', cfg.reducedFlash ? '#4ade80' : '#94a3b8'],
      ['HOLD TO ATTACK', cfg.autoCombo ? 'ON' : 'OFF', cfg.autoCombo ? '#4ade80' : '#94a3b8'],
      ['QUALITY TIER', (cfg.lowQuality === 'auto' ? 'AUTO(' + ((R.V14 && R.V14.perf && R.V14.perf.tier) || 'high').slice(0, 3).toUpperCase() + ')' : String(cfg.lowQuality || 'auto').toUpperCase()) + (cfg.showFps ? ' · FPS' : ''), '#facc15'],
      ['COLORBLIND', cfg.colorblind ? 'ON' : 'OFF', cfg.colorblind ? '#56b4e9' : '#94a3b8'],
      ['VOICE PACK', voiceName, '#c084fc'],
      ['CAMERA ZOOM', cfg.cameraZoom !== false ? 'ON' : 'OFF', cfg.cameraZoom !== false ? '#4ade80' : '#94a3b8'],
      ['SHADER PRESET', shaderDef.name, '#f472b6'],
      ['TACTICAL TIPS', cfg.tacticalTips !== false ? 'ON' : 'OFF', cfg.tacticalTips !== false ? '#4ade80' : '#94a3b8'],
      ['HAPTICS', cfg.haptics !== false ? 'ON' : 'OFF', cfg.haptics !== false ? '#4ade80' : '#94a3b8'],
      ['WAKE LOCK', cfg.wakeLock !== false ? 'ON' : 'OFF', cfg.wakeLock !== false ? '#4ade80' : '#94a3b8'],
      ['LEFT-HANDED', cfg.leftHanded ? 'ON' : 'OFF', cfg.leftHanded ? '#4ade80' : '#94a3b8'],
      ['GAME SPEED', (cfg.gameSpeed === 0.75 ? '75%' : '100%'), '#fde047'],
      ['TEXT SCALE', Math.round((cfg.textScale || 1) * 100) + '%', '#38bdf8'],
      ['TOGGLE BLOCK', cfg.toggleBlock ? 'ON' : 'OFF', cfg.toggleBlock ? '#4ade80' : '#94a3b8'],
      ['SOUND CAPTIONS', cfg.soundCaptions ? 'ON' : 'OFF', cfg.soundCaptions ? '#4ade80' : '#94a3b8'],
      ['DIFFICULTY', curDiff.name, curDiff.color || '#38bdf8'],
      ['TRAINING TUTORIAL', 'REPLAY ->', '#4ade80']
    ];

    const page = (Wd.settingsSel || 0) >= 11 ? 1 : 0;
    const visibleRows = leftRows.slice(page * 11, page * 11 + 11);
    visibleRows.forEach((row, i) => {
      const y = 76 + i * 32;
      const abs = page * 11 + i;
      const focused = (Wd.settingsSel || 0) === abs;
      rr(54, y, 412, 28, 6);
      ctx.fillStyle = focused ? 'rgba(51,65,85,0.94)' : 'rgba(30,41,59,0.8)';
      ctx.fill();
      ctx.strokeStyle = focused ? '#fde047' : row[2];
      ctx.lineWidth = focused ? 2.2 : 1.3;
      ctx.stroke();
      ptext((focused ? '> ' : '') + row[0], 66, y + 8, 1.15, focused ? '#fde047' : '#e2e8f0');
      ptext(row[1], 454, y + 8, 1.15, row[2], 'right');
    });
    ptextFit('PAGE ' + (page + 1) + '/2 · DOWN PAST LAST FOR MORE', 260, 430, 400, 0.95, '#94a3b8', 'center');

    const keyRows = [
      ['attack', 'LIGHT ATTACK'],
      ['heavy', 'HEAVY / CHARGE'],
      ['jump', 'JUMP / DOUBLE'],
      ['special', 'SPECIAL / EX'],
      ['block', 'BLOCK / PARRY'],
      ['action', 'ACTION / PICKUP-SWAP'],
      ['rage', 'RAGE / SUPER'],
      ['taunt', 'TAUNT (+RAGE)'],
      ['striker', 'AI STRIKER (#8)']
    ];

    keyRows.forEach((kr, i) => {
      const y = 76 + i * 36;
      const listening = Wd.remapAction === kr[0];
      const hasConf = !!conflicts[kr[0]];
      rr(492, y, 414, 31, 6);
      ctx.fillStyle = listening ? 'rgba(180,83,9,0.88)' : hasConf ? 'rgba(127,29,29,0.86)' : 'rgba(30,41,59,0.8)';
      ctx.fill();
      ctx.strokeStyle = listening ? '#fde047' : hasConf ? '#ef4444' : '#fbbf24';
      ctx.lineWidth = listening || hasConf ? 2.2 : 1.3;
      ctx.stroke();
      ptext(kr[1] + (hasConf ? ' [!]' : ''), 504, y + 9, 1.18, hasConf ? '#fca5a5' : '#e2e8f0');
      const code = (cfg.keys && cfg.keys[kr[0]]) || '';
      const disp = listening ? 'PRESS KEY...' : code.replace(/^Key/, '').replace(/^Digit/, '');
      ptextFit(disp, 894, y + 9, 130, 1.25, listening ? '#fde047' : hasConf ? '#ef4444' : '#38bdf8', 'right');
    });

    const confKeys = Object.keys(conflicts);
    if (Wd.keyConflictT > 0 && Wd.keyConflictMsg) {
      ptextFit('WARNING: ' + Wd.keyConflictMsg, 698, 412, 410, 1.08, '#ef4444', 'center');
    } else if (confKeys.length > 0) {
      ptextFit('KEY CONFLICT ON: ' + confKeys.join(', ').toUpperCase(), 698, 412, 410, 1.05, '#fca5a5', 'center');
    } else {
      ptextFit('V:STANCE · TAB:LOCK · B:STRIKER · NO CONFLICTS', 698, 412, 410, 1.0, '#4ade80', 'center');
    }

    // 4 Bottom Action Buttons (Save Slots, Edit Touch Layout, Reset Defaults, Back)
    const botBtns = [
      { x: 54, w: 196, label: 'SAVE SLOTS', fill: '#7c3aed', stroke: '#e879f9' },
      { x: 264, w: 204, label: 'TOUCH LAYOUT', fill: '#0f766e', stroke: '#5eead4' },
      { x: 482, w: 204, label: 'RESET DEFAULTS', fill: '#475569', stroke: '#cbd5e1' },
      { x: 700, w: 206, label: 'BACK', fill: '#0284c7', stroke: '#7dd3fc' }
    ];
    botBtns.forEach((b) => {
      rr(b.x, 448, b.w, 38, 9);
      ctx.fillStyle = b.fill;
      ctx.fill();
      ctx.strokeStyle = b.stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
      ptextFit(b.label, b.x + b.w / 2, 460, b.w - 16, 1.45, '#ffffff', 'center', false);
    });
  }

  // #33 Expanded 32 Achievements Showcase (4 Pages x 8 Cards + SP Rewards!)
  function drawMedals() {
    const Wd = R.World;
    const all = R.ACHIEVEMENT_LIST || R.MEDALS;
    const unlocked = R.Achievements ? R.Achievements.load() : (R.Medals ? R.Medals.load() : []);
    const perPage = 8;
    const pages = Math.max(1, Math.ceil(all.length / perPage));
    const page = clamp(Wd.achPage || 0, 0, pages - 1);
    const slice = all.slice(page * perPage, page * perPage + perPage);

    rect(0, 0, W, H, '#070b16');
    rr(40, 20, W - 80, H - 40, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.stroke();

    const sp = R.SkillTree ? R.SkillTree.load().sp : 0;
    ptext('ACHIEVEMENTS (' + unlocked.length + '/' + all.length + ') · ' + sp + ' SP', W / 2, 36, 2.8, '#fde047', 'center');

    slice.forEach((m, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = 66 + col * 422;
      const by = 88 + row * 84;
      const has = unlocked.includes(m.id);

      rr(bx, by, 404, 72, 10);
      ctx.fillStyle = has ? 'rgba(30,58,138,0.68)' : 'rgba(15,23,42,0.85)';
      ctx.fill();
      ctx.strokeStyle = has ? m.color : '#334155';
      ctx.lineWidth = has ? 2.5 : 1.5;
      ctx.stroke();

      ocirc(bx + 32, by + 36, 18, has ? m.color : '#1e293b', has ? '#fde047' : '#475569');
      ptext(has ? '*' : '?', bx + 32, by + 28, 2.2, has ? '#090d16' : '#64748b', 'center', false);

      ptext(m.name, bx + 62, by + 13, 1.5, has ? m.color : '#94a3b8');
      if (m.reward) ptext(m.reward, bx + 392, by + 13, 1.2, has ? '#4ade80' : '#facc15', 'right');
      ptext(m.desc, bx + 62, by + 40, 1.15, has ? '#e2e8f0' : '#64748b');
    });

    // Pagination + Back buttons
    rr(140, 444, 150, 40, 10);
    ctx.fillStyle = '#334155';
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('< PREV', 215, 457, 1.65, '#ffffff', 'center', false);

    ptext('PAGE ' + (page + 1) + ' / ' + pages, 360, 457, 1.55, '#fde047', 'center');

    rr(424, 444, 150, 40, 10);
    ctx.fillStyle = '#334155';
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('NEXT >', 499, 457, 1.65, '#ffffff', 'center', false);

    rr(620, 444, 200, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', 720, 457, 1.9, '#ffffff', 'center', false);
  }

  // #45/#47 CHALLENGES HUB SCREEN (Daily, Weekly Seed, Randomizer, Friend Challenge Link, 40 Achievements!)
  function drawChallengesHub() {
    const Wd = R.World;
    const achCount = R.Achievements ? R.Achievements.load().length : 0;
    const achTotal = R.ACHIEVEMENT_LIST ? R.ACHIEVEMENT_LIST.length : 48;
    const daily = R.Daily || { dateKey: 'TODAY', mod: { name: 'HYPER RUSH', desc: 'FAST ARCADE CHALLENGE' } };
    const weekly = R.Weekly || { weekKey: 'WEEK', mod: { name: 'IRON GAUNTLET', desc: 'WEEKLY SEED' }, isClaimed: () => false };
    const seed = R.Randomizer ? R.Randomizer.seed : 'DINO77';
    const activeCh = R.Challenge && R.Challenge.active;

    rect(0, 0, W, H, '#070b16');
    rr(42, 20, W - 84, H - 40, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('CHALLENGES, WEEKLY & SEED HUB', W / 2, 36, 3.0, '#fde047', 'center');

    const cards = [
      {
        title: 'DAILY (' + daily.dateKey + ')',
        sub: daily.mod.name + ' · ' + (daily.mod.desc || 'DAILY SEED'),
        btn: 'PLAY DAILY RUN >',
        col: '#f43f5e'
      },
      {
        title: 'WEEKLY (' + weekly.weekKey + ')' + (weekly.isClaimed() ? ' [DONE]' : ' +2SP'),
        sub: weekly.mod.name + ' · ' + (weekly.mod.desc || 'WEEKLY REWARD'),
        btn: 'PLAY WEEKLY SEED >',
        col: '#c084fc'
      },
      {
        title: activeCh ? 'FRIEND: ' + activeCh.name + ' (' + activeCh.score + ')' : 'RANDOMIZER #' + seed,
        sub: activeCh ? 'BEAT FRIEND TARGET OR SHARE LINK!' : 'SCRAMBLED FOES, WEAPONS & MUSIC',
        btn: 'PLAY RANDOMIZER >',
        col: '#facc15'
      },
      {
        title: 'ACHIEVEMENTS (' + achCount + '/' + achTotal + ')',
        sub: 'EARN SKILL POINTS (SP), VOICE PACKS & KAI!',
        btn: 'OPEN ACHIEVEMENTS >',
        col: '#4ade80'
      }
    ];

    cards.forEach((c, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = 68 + col * 422;
      const by = 92 + row * 162;
      const sel = (Wd.chalSel || 0) === i;
      rr(bx, by, 402, 144, 12);
      ctx.fillStyle = sel ? 'rgba(30,58,138,0.85)' : 'rgba(30,41,59,0.78)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : c.col;
      ctx.lineWidth = sel ? 3.5 : 2;
      ctx.stroke();

      ptext(c.title, bx + 201, by + 22, 1.38, c.col, 'center');
      ptext(c.sub, bx + 201, by + 56, 1.02, '#e2e8f0', 'center');

      rr(bx + 56, by + 92, 290, 34, 8);
      ctx.fillStyle = c.col;
      ctx.fill();
      ptext(c.btn, bx + 201, by + 102, 1.35, '#090d16', 'center', false);
    });

    // Reroll Seed + Copy Friend Link + Copy Seed + Back
    rr(68, 444, 196, 40, 10);
    ctx.fillStyle = '#7e22ce';
    ctx.fill();
    ctx.strokeStyle = '#e9d5ff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('REROLL SEED', 166, 457, 1.4, '#ffffff', 'center', false);

    rr(278, 444, 210, 40, 10);
    ctx.fillStyle = Wd.copyMsgT > 0 ? '#16a34a' : '#d97706';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext(Wd.copyMsgT > 0 ? 'LINK COPIED!' : 'COPY FRIEND LINK', 383, 457, 1.32, '#ffffff', 'center', false);

    rr(502, 444, 196, 40, 10);
    ctx.fillStyle = '#b45309';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('COPY SEED LINK', 600, 457, 1.35, '#ffffff', 'center', false);

    rr(712, 444, 180, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', 802, 457, 1.85, '#ffffff', 'center', false);
  }

  // #28 PERMANENT HERO SKILL TREE SCREEN!
  function drawSkillTree() {
    const Wd = R.World;
    const hero = R.HEROES[Wd.heroIdx] || R.HEROES[0];
    const data = R.SkillTree ? R.SkillTree.load() : { sp: 0 };
    const levels = R.SkillTree ? R.SkillTree.getHeroLevels(hero.id) : { vitality: 0, power: 0, rage: 0, guard: 0 };

    rect(0, 0, W, H, '#070b16');
    rr(42, 20, W - 84, H - 40, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('HERO SKILL TREE · ' + hero.name, W / 2, 34, 3.0, '#fde047', 'center');
    ptext('AVAILABLE SKILL POINTS: ' + data.sp + ' SP   (EARNED BY CLEARS & ACHIEVEMENTS)', W / 2, 74, 1.35, '#4ade80', 'center');

    // Hero switch tabs
    R.HEROES.forEach((h, i) => {
      const tx = 80 + i * 164;
      const active = i === Wd.heroIdx;
      rr(tx, 100, 152, 34, 8);
      ctx.fillStyle = active ? '#1d4ed8' : 'rgba(30,41,59,0.85)';
      ctx.fill();
      ctx.strokeStyle = active ? '#fde047' : '#475569';
      ctx.lineWidth = active ? 2.5 : 1.5;
      ctx.stroke();
      ptext(h.name, tx + 76, 111, 1.35, active ? '#fde047' : '#cbd5e1', 'center');
    });

    (R.SKILL_DEFS || []).forEach((sk, i) => {
      const bx = 76 + i * 206;
      const by = 158;
      const lv = levels[sk.id] || 0;
      const maxed = lv >= sk.maxLv;
      const cost = maxed ? 0 : sk.cost[lv];
      const canBuy = !maxed && data.sp >= cost;
      const sel = (Wd.skillSel || 0) === i;

      rr(bx, by, 192, 250, 12);
      ctx.fillStyle = sel ? 'rgba(30,58,138,0.88)' : 'rgba(30,41,59,0.78)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : sk.color;
      ctx.lineWidth = sel ? 3.5 : 2;
      ctx.stroke();

      ptextFit(sk.name, bx + 96, by + 22, 176, 1.6, sk.color, 'center');
      ptextFit(sk.desc, bx + 96, by + 56, 176, 1.05, '#e2e8f0', 'center');

      // Level pips
      for (let p = 0; p < sk.maxLv; p++) {
        orect(bx + 32 + p * 46, by + 102, 36, 18, p < lv ? sk.color : '#0f172a', '#fde047');
      }
      ptext('LV ' + lv + ' / ' + sk.maxLv, bx + 96, by + 136, 1.6, '#ffffff', 'center');

      rr(bx + 24, by + 188, 144, 38, 8);
      ctx.fillStyle = maxed ? '#475569' : canBuy ? '#16a34a' : '#7f1d1d';
      ctx.fill();
      ptext(maxed ? 'MAXED' : 'UPGRADE (' + cost + 'SP)', bx + 96, by + 201, 1.25, '#ffffff', 'center', false);
    });

    rr(78, 444, 192, 40, 10);
    ctx.fillStyle = Wd.skillRespecConfirm ? '#991b1b' : '#7c2d12';
    ctx.fill();
    ctx.strokeStyle = '#fdba74';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext(Wd.skillRespecConfirm ? 'CONFIRM RESET' : 'RESPEC HERO', 174, 457, 1.35, '#ffffff', 'center', false);

    rr(W / 2 + 40, 444, 192, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', W / 2 + 136, 457, 2.0, '#ffffff', 'center', false);
  }

  // #29 CHARM / LOADOUT SCREEN (Equip 2 of 8 Perks before a Run!)
  function drawCharms() {
    const Wd = R.World;
    const equipped = R.CharmLoadout ? R.CharmLoadout.load() : [];

    rect(0, 0, W, H, '#070b16');
    rr(42, 20, W - 84, H - 40, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('CHARM LOADOUT (' + equipped.length + '/2 EQUIPPED)', W / 2, 36, 3.0, '#fde047', 'center');
    ptext('CLICK ANY CHARM TO EQUIP OR UNEQUIP (ACTIVE IN ALL RUNS)', W / 2, 74, 1.25, '#94a3b8', 'center');

    (R.CHARMS || []).forEach((ch, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = 66 + col * 422;
      const by = 100 + row * 82;
      const on = equipped.includes(ch.id);
      const sel = (Wd.charmSel || 0) === i;

      rr(bx, by, 404, 70, 10);
      ctx.fillStyle = on ? 'rgba(22,101,52,0.72)' : sel ? 'rgba(30,58,138,0.72)' : 'rgba(30,41,59,0.78)';
      ctx.fill();
      ctx.strokeStyle = on ? '#4ade80' : sel ? '#fde047' : ch.color;
      ctx.lineWidth = on || sel ? 3 : 1.6;
      ctx.stroke();

      ocirc(bx + 32, by + 35, 16, ch.color, on ? '#ffffff' : '#090d16');
      ptext(on ? 'ON' : '+', bx + 32, by + 29, 1.35, '#090d16', 'center', false);
      ptext(ch.name, bx + 62, by + 14, 1.55, ch.color);
      ptext(ch.desc, bx + 62, by + 40, 1.15, '#e2e8f0');
      if (on) ptext('EQUIPPED', bx + 390, by + 14, 1.2, '#4ade80', 'right');
    });

    rr(W / 2 - 96, 444, 192, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', W / 2, 467, 2.0, '#ffffff', 'center', false);
  }

  // #30 CUSTOM COSTUME PALETTE EDITOR PER HERO!
  function drawPaletteEditor() {
    const Wd = R.World;
    const hero = R.HEROES[Wd.heroIdx] || R.HEROES[0];
    const pal = R.getHeroPalette ? R.getHeroPalette(hero, 3) : hero.palette; // index 3 = CUSTOM skin
    const slots = [
      { key: 'jacket', label: 'JACKET' },
      { key: 'shirt', label: 'SHIRT' },
      { key: 'pants', label: 'PANTS' },
      { key: 'accent', label: 'ACCENT' },
      { key: 'hair', label: 'HAIR / CAP' }
    ];

    rect(0, 0, W, H, '#070b16');
    rr(42, 20, W - 84, H - 40, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('CUSTOM PALETTE STUDIO · ' + hero.name, W / 2, 34, 2.9, '#fde047', 'center');

    // Hero tabs
    R.HEROES.forEach((h, i) => {
      const tx = 80 + i * 164;
      const active = i === Wd.heroIdx;
      rr(tx, 76, 152, 32, 8);
      ctx.fillStyle = active ? '#7e22ce' : 'rgba(30,41,59,0.85)';
      ctx.fill();
      ctx.strokeStyle = active ? '#fde047' : '#475569';
      ctx.lineWidth = active ? 2.5 : 1.5;
      ctx.stroke();
      ptext(h.name, tx + 76, 86, 1.3, active ? '#fde047' : '#cbd5e1', 'center');
    });

    // Live Animated Preview Stage on Left
    rr(72, 126, 250, 294, 12);
    ctx.fillStyle = 'rgba(9,13,26,0.92)';
    ctx.fill();
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.save();
    ctx.translate(197, 340);
    shadow(0, 6, 36, 0.5);
    drawFighterBody(pal, { heroId: (R.HEROES[Wd.paletteHeroIdx || 0] || R.HEROES[0]).id, isHero: true, anim: Wd.time * 8, state: 'walk', scale: 1.65, flash: 0 });
    ctx.restore();
    ptext('EQUIPS ON CUSTOM SKIN', 197, 392, 1.15, '#c084fc', 'center');

    // Slot Selector on Right-Top
    slots.forEach((sl, i) => {
      const sy = 128 + i * 44;
      const active = (Wd.palSlot || 0) === i;
      rr(350, sy, 230, 36, 8);
      ctx.fillStyle = active ? 'rgba(88,28,135,0.88)' : 'rgba(30,41,59,0.82)';
      ctx.fill();
      ctx.strokeStyle = active ? '#fde047' : '#475569';
      ctx.lineWidth = active ? 2.5 : 1.5;
      ctx.stroke();
      orect(364, sy + 8, 24, 20, pal[sl.key] || '#ffffff', '#ffffff');
      ptext(sl.label, 400, sy + 12, 1.35, active ? '#fde047' : '#e2e8f0');
    });

    // 12 Color Swatches Grid
    ptext('PICK COLOR', 740, 130, 1.4, '#38bdf8', 'center');
    (R.PALETTE_SWATCHES || []).forEach((col, i) => {
      const c = i % 4;
      const r = Math.floor(i / 4);
      const sx = 608 + c * 68;
      const sy = 160 + r * 68;
      orect(sx, sy, 54, 54, col, '#fde047');
    });

    rr(240, 444, 210, 40, 10);
    ctx.fillStyle = '#475569';
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('RESET HERO', 345, 457, 1.6, '#ffffff', 'center', false);

    rr(496, 444, 210, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('USE & BACK', 601, 457, 1.7, '#ffffff', 'center', false);
  }

  // #4 & #34 COLLECTIBLE LORE CARDS (12/12) & DINO ENCYCLOPEDIA (16/16) — EVERY ENTRY NAMED + UNLOCK HINT!
  function drawCodex() {
    const Wd = R.World;
    const tab = Wd.codexTab || 0; // 0 = LORE CARDS, 1 = DINO CODEX
    const loreList = R.LORE_CARDS || [];
    const dinoList = R.DINO_CODEX || [];
    const ownedLore = R.Codex ? R.Codex.loadLore().filter((id) => loreList.some((x) => x.id === id)) : [];
    const seenDinos = R.Codex ? R.Codex.loadSeen().filter((id) => dinoList.some((x) => x.id === id)) : [];

    rect(0, 0, W, H, '#070b16');
    rr(42, 20, W - 84, H - 40, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('LORE ARCHIVE & DINO ENCYCLOPEDIA', W / 2, 34, 2.75, '#fde047', 'center');

    // Exact-count tabs matching entries shown!
    rr(160, 74, 300, 34, 8);
    ctx.fillStyle = tab === 0 ? '#0284c7' : '#1e293b';
    ctx.fill();
    ctx.strokeStyle = tab === 0 ? '#fde047' : '#475569';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('LORE CARDS (' + ownedLore.length + '/' + loreList.length + ')', 310, 85, 1.32, '#ffffff', 'center', false);

    rr(500, 74, 300, 34, 8);
    ctx.fillStyle = tab === 1 ? '#16a34a' : '#1e293b';
    ctx.fill();
    ctx.strokeStyle = tab === 1 ? '#fde047' : '#475569';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('DINO CODEX (' + seenDinos.length + '/' + dinoList.length + ')', 650, 85, 1.32, '#ffffff', 'center', false);

    const list = tab === 0 ? loreList : dinoList;
    const perPage = 12;
    const pages = Math.max(1, Math.ceil(list.length / perPage));
    const sel = clamp(Wd.codexSel || 0, 0, Math.max(0, list.length - 1));
    const page = Math.floor(sel / perPage);
    const slice = list.slice(page * perPage, page * perPage + perPage);

    // Left 2x6 grid — EVERY entry shows its real name + lock badge so players always know what exists!
    slice.forEach((item, idx) => {
      const i = page * perPage + idx;
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = 64 + col * 212;
      const by = 120 + row * 49;
      const unlocked = tab === 0 ? ownedLore.includes(item.id) : seenDinos.includes(item.id);
      const active = i === sel;
      rr(bx, by, 202, 42, 7);
      ctx.fillStyle = active ? 'rgba(30,58,138,0.92)' : unlocked ? 'rgba(30,41,59,0.82)' : 'rgba(15,23,42,0.82)';
      ctx.fill();
      ctx.strokeStyle = active ? '#fde047' : unlocked ? '#38bdf8' : '#475569';
      ctx.lineWidth = active ? 2.5 : 1.4;
      ctx.stroke();
      const rawName = (item.title || item.name || 'ENTRY');
      const prefix = unlocked ? '* ' : 'L ';
      ptextFit(prefix + rawName, bx + 10, by + 14, 182, 1.12, active ? '#fde047' : unlocked ? '#e2e8f0' : '#94a3b8');
    });

    // Right Detail Panel
    const cur = list[sel];
    rr(500, 120, 396, 298, 12);
    ctx.fillStyle = 'rgba(9,13,26,0.92)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (cur) {
      const unlocked = tab === 0 ? ownedLore.includes(cur.id) : seenDinos.includes(cur.id);
      const entryTitle = cur.title || cur.name || 'ENTRY';
      if (!unlocked) {
        ptext('LOCKED ENTRY (' + (sel + 1) + '/' + list.length + ')', 698, 146, 1.25, '#f87171', 'center');
        ptextFit(entryTitle, 698, 178, 368, 1.85, '#fde047', 'center');
        ptext('HOW TO UNLOCK:', 698, 224, 1.3, '#38bdf8', 'center');
        const hint = cur.hint || (tab === 0 ? 'Collect glowing Lore Cards during stages.' : 'Encounter this enemy in battle to scan.');
        const hWords = hint.split(' ');
        let hLine = '';
        let hY = 256;
        hWords.forEach((w) => {
          if ((hLine + ' ' + w).length > 30) {
            ptextFit(hLine.trim(), 698, hY, 368, 1.18, '#e2e8f0', 'center');
            hLine = w;
            hY += 24;
          } else hLine += ' ' + w;
        });
        if (hLine.trim()) ptextFit(hLine.trim(), 698, hY, 368, 1.18, '#e2e8f0', 'center');
      } else if (tab === 0) {
        ptextFit(cur.tag + ' · UNLOCKED', 698, 142, 368, 1.25, '#4ade80', 'center');
        ptextFit(cur.title, 698, 172, 368, 1.8, '#fde047', 'center');
        const words = cur.text.split(' ');
        let line = '';
        let ly = 216;
        words.forEach((w) => {
          if ((line + ' ' + w).length > 29) {
            ptextFit(line.trim(), 520, ly, 358, 1.18, '#e2e8f0');
            line = w;
            ly += 24;
          } else line += ' ' + w;
        });
        if (line.trim()) ptextFit(line.trim(), 520, ly, 358, 1.18, '#e2e8f0');
        if (cur.hint) ptextFit('SOURCE: ' + cur.hint, 698, 386, 372, 0.98, '#94a3b8', 'center');
      } else {
        ptextFit(cur.kind + ' · HP ' + cur.hp + ' · SCANNED', 698, 142, 368, 1.22, '#4ade80', 'center');
        ptextFit(cur.name, 698, 172, 368, 1.85, '#fde047', 'center');
        ptextFit('WEAKNESS: ' + cur.weak, 698, 208, 368, 1.18, '#f97316', 'center');
        const words = cur.desc.split(' ');
        let line = '';
        let ly = 244;
        words.forEach((w) => {
          if ((line + ' ' + w).length > 29) {
            ptextFit(line.trim(), 520, ly, 358, 1.18, '#e2e8f0');
            line = w;
            ly += 24;
          } else line += ' ' + w;
        });
        if (line.trim()) ptextFit(line.trim(), 520, ly, 358, 1.18, '#e2e8f0');
        if (cur.hint) ptextFit('HABITAT: ' + cur.hint, 698, 386, 372, 0.98, '#38bdf8', 'center');
      }
    }

    // Pagination + Back
    if (pages > 1) {
      rr(140, 444, 150, 40, 10);
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ptext('< PREV PG', 215, 457, 1.45, '#ffffff', 'center', false);

      ptext('PG ' + (page + 1) + '/' + pages, 360, 457, 1.45, '#fde047', 'center');

      rr(424, 444, 150, 40, 10);
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ptext('NEXT PG >', 499, 457, 1.45, '#ffffff', 'center', false);
    }

    rr(pages > 1 ? 620 : W / 2 - 96, 444, 192, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', pages > 1 ? 716 : W / 2, 457, 2.0, '#ffffff', 'center', false);
  }

  // #3 MODE OVERVIEW GRID SCREEN — ALL 12 MODES VISIBLE AT ONCE (4x3 GRID, ZERO TRUNCATION!)
  function drawModeGrid() {
    const Wd = R.World;
    const modes = R.MODES || [];
    rect(0, 0, W, H, '#070b16');
    rr(30, 14, W - 60, H - 28, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('ALL ' + modes.length + ' GAME MODES · PICK YOUR FIGHT', W / 2, 26, 2.55, '#fde047', 'center');
    ptext('STORY MODE · ROGUELIKE TOWER · ARCADE · BOSS RUSH · CLICK OR ENTER', W / 2, 58, 1.1, '#94a3b8', 'center');

    const cols = 4;
    const cardW = 210;
    const cardH = 104;
    const gapX = 12;
    const gapY = 10;
    const startX = (W - (cardW * cols + gapX * (cols - 1))) / 2;

    modes.forEach((m, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const bx = startX + col * (cardW + gapX);
      const by = 82 + row * (cardH + gapY);
      const sel = i === Wd.modeIdx;
      const mCol = m.color || '#38bdf8';

      rr(bx, by, cardW, cardH, 10);
      ctx.fillStyle = sel ? 'rgba(30,58,138,0.94)' : 'rgba(30,41,59,0.82)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : mCol;
      ctx.lineWidth = sel ? 3.2 : 1.7;
      ctx.stroke();

      ocirc(bx + 24, by + 26, 14, mCol, sel ? '#fde047' : '#090d16');
      ptextFit(m.icon || String(i + 1), bx + 24, by + 21, 22, 1.05, '#090d16', 'center', false);
      ptextFit(m.name, bx + 46, by + 20, cardW - 56, 1.25, sel ? '#fde047' : mCol);

      // Clean 2-line wrapped description with ptextFit (no truncation!)
      const words = (m.desc || '').split(' ');
      let l1 = '';
      let l2 = '';
      words.forEach((w) => {
        if ((l1 + ' ' + w).length <= 24) l1 += ' ' + w;
        else l2 += ' ' + w;
      });
      ptextFit(l1.trim(), bx + 12, by + 50, cardW - 24, 0.95, '#e2e8f0');
      if (l2.trim()) ptextFit(l2.trim(), bx + 12, by + 66, cardW - 24, 0.95, '#cbd5e1');

      if (sel) {
        rr(bx + 44, by + 82, cardW - 88, 16, 4);
        ctx.fillStyle = '#16a34a';
        ctx.fill();
        ptext('SELECTED', bx + cardW / 2, by + 85, 0.9, '#ffffff', 'center', false);
      }
    });

    rr(244, 434, 224, 40, 10);
    ctx.fillStyle = '#16a34a';
    ctx.fill();
    ctx.strokeStyle = '#bbf7d0';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('FIGHTER SELECT >', 356, 447, 1.55, '#ffffff', 'center', false);

    rr(494, 434, 224, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', 606, 447, 1.85, '#ffffff', 'center', false);
  }

  // #41/#42/#43 PROFILE CARD + HERO & WEAPON MASTERY + SHAREABLE PNG!
  function drawProfileScreen() {
    const Wd = R.World;
    const prof = R.Profile ? R.Profile.load() : { name: 'PLAYER 1', titleId: 'rookie', badgeId: 'claw' };
    const title = (R.PROFILE_TITLES && R.PROFILE_TITLES.find((t) => t.id === prof.titleId)) || (R.PROFILE_TITLES && R.PROFILE_TITLES[0]) || { name: 'ARCADE ROOKIE' };
    const badge = (R.PROFILE_BADGES && R.PROFILE_BADGES.find((b) => b.id === prof.badgeId)) || (R.PROFILE_BADGES && R.PROFILE_BADGES[0]) || { label: 'DINO CLAW', color: '#4ade80' };
    const st = R.Stats ? R.Stats.load() : { totalKOs: 0, maxCombo: 0, stagesCleared: 0, bestGrade: 'C' };

    rect(0, 0, W, H, '#070b16');
    rr(34, 18, W - 68, H - 36, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('PLAYER PROFILE & MASTERY (SLOT ' + (R.store ? R.store.getSlot() : 1) + ')', W / 2, 32, 2.6, '#fde047', 'center');

    // Left: Profile Card + Title/Badge Equippers
    rr(58, 78, 412, 166, 12);
    ctx.fillStyle = 'rgba(9,13,26,0.92)';
    ctx.fill();
    ctx.strokeStyle = badge.color || '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ocirc(108, 132, 30, badge.color || '#4ade80', '#fde047');
    ptext((badge.label || 'DC').slice(0, 2), 108, 122, 1.9, '#090d16', 'center', false);
    ptext(prof.name, 154, 98, 2.25, '#ffffff');
    ptext(title.name, 154, 128, 1.35, '#38bdf8');
    ptext('BADGE: ' + (badge.label || 'DINO CLAW'), 154, 150, 1.08, badge.color || '#4ade80');
    ptext('KOS:' + (st.totalKOs || 0) + '  MAX:' + (st.maxCombo || 0) + '  GRADE:' + (st.bestGrade || 'C'), 154, 170, 1.08, '#cbd5e1');

    rr(74, 194, 182, 34, 8);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ptext('NEXT TITLE >', 165, 205, 1.2, '#7dd3fc', 'center', false);

    rr(272, 194, 182, 34, 8);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ptext('NEXT BADGE >', 363, 205, 1.2, '#86efac', 'center', false);

    // #42 Weapon Mastery Levels (Bottom-Left)
    rr(58, 258, 412, 166, 12);
    ctx.fillStyle = 'rgba(9,13,26,0.92)';
    ctx.fill();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('WEAPON CLASS MASTERY (LV 1-5)', 264, 272, 1.35, '#fb923c', 'center');

    const wClasses = [
      { id: 'melee', label: 'MELEE', col: '#38bdf8' },
      { id: 'gun', label: 'FIREARMS', col: '#facc15' },
      { id: 'heavy', label: 'HEAVY', col: '#ef4444' },
      { id: 'env', label: 'ENV PROPS', col: '#4ade80' }
    ];
    wClasses.forEach((wc, i) => {
      const wy = 302 + i * 28;
      const info = R.WeaponMastery ? R.WeaponMastery.get(wc.id) : { level: 1, xp: 0, nextXp: 18 };
      const lv = info.level || 1;
      ptext(wc.label + ' LV' + lv, 74, wy, 1.15, wc.col);
      drawBar(214, wy + 2, 180, 10, info.xp / Math.max(1, info.nextXp), wc.col, '#1e293b');
      ptext('+' + Math.round((lv - 1) * 6) + '%', 454, wy, 1.1, '#fde047', 'right');
    });

    // #41 Hero Mastery Ranks (Right Panel)
    rr(490, 78, 412, 346, 12);
    ctx.fillStyle = 'rgba(9,13,26,0.92)';
    ctx.fill();
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('HERO MASTERY RANKS (LV 1-10)', 696, 94, 1.4, '#e9d5ff', 'center');

    R.HEROES.forEach((h, i) => {
      const hy = 128 + i * 56;
      const hm = R.HeroMastery ? R.HeroMastery.get(h.id) : { rank: 1, xp: 0, nextXp: 250 };
      rr(508, hy, 376, 46, 8);
      ctx.fillStyle = 'rgba(30,41,59,0.78)';
      ctx.fill();
      ctx.strokeStyle = h.palette.accent;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ptext(h.name + ' · RANK ' + hm.rank, 522, hy + 8, 1.3, h.palette.accent);
      ptext('ATK +' + Math.round((hm.rank - 1) * 2.5) + '%  RG +' + ((hm.rank - 1) * 3) + '%', 870, hy + 8, 1.05, '#4ade80', 'right');
      drawBar(522, hy + 28, 348, 8, hm.xp / Math.max(1, hm.nextXp), h.palette.accent, '#0f172a');
    });

    // Bottom buttons: EXPORT PROFILE PNG, ENDING GALLERY, BACK
    rr(112, 444, 240, 40, 10);
    ctx.fillStyle = '#16a34a';
    ctx.fill();
    ctx.strokeStyle = '#bbf7d0';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext(Wd.copyMsgT > 0 ? 'PNG DOWNLOADED!' : 'SHARE PROFILE PNG', 232, 457, 1.35, '#ffffff', 'center', false);

    rr(376, 444, 224, 40, 10);
    ctx.fillStyle = '#7c3aed';
    ctx.fill();
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('ENDING GALLERY', 488, 457, 1.45, '#ffffff', 'center', false);

    rr(624, 444, 224, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', 736, 457, 1.85, '#ffffff', 'center', false);
  }

  // #10 & #44 SAVE SLOTS (3 SLOTS) & EXPORT / IMPORT SAVE CODE SCREEN!
  function drawSaveSlotsScreen() {
    const Wd = R.World;
    const curSlot = R.store ? R.store.getSlot() : 1;
    const slots = R.SaveManager && R.SaveManager.getSlotSummaries
      ? R.SaveManager.getSlotSummaries()
      : [
          { slot: 1, active: true, hi: 0, ach: 0, sp: 0, cleared: false },
          { slot: 2, active: false, hi: 0, ach: 0, sp: 0, cleared: false },
          { slot: 3, active: false, hi: 0, ach: 0, sp: 0, cleared: false }
        ];
    const achTotal = R.ACHIEVEMENT_LIST ? R.ACHIEVEMENT_LIST.length : 48;

    rect(0, 0, W, H, '#070b16');
    rr(40, 18, W - 80, H - 36, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('SAVE SLOTS (SAVE SCHEMA 10) & BACKUP CODE', W / 2, 34, 2.65, '#fde047', 'center');
    ptext('EACH SLOT HAS SEPARATE PROGRESS, HERO MASTERY, SKILLS & STATS', W / 2, 70, 1.15, '#94a3b8', 'center');

    slots.forEach((s, i) => {
      const bx = 68 + i * 280;
      const by = 104;
      const active = s.slot === curSlot;
      rr(bx, by, 264, 226, 12);
      ctx.fillStyle = active ? 'rgba(30,58,138,0.88)' : 'rgba(30,41,59,0.78)';
      ctx.fill();
      ctx.strokeStyle = active ? '#fde047' : '#475569';
      ctx.lineWidth = active ? 3.5 : 2;
      ctx.stroke();

      ptext('SAVE SLOT ' + s.slot + (active ? ' [ACTIVE]' : ''), bx + 132, by + 20, 1.4, active ? '#fde047' : '#e2e8f0', 'center');
      ptext('HI SCORE:  ' + String(s.hi || 0).padStart(7, '0'), bx + 20, by + 60, 1.15, '#cbd5e1');
      ptext('CAMPAIGN:  ' + (s.cleared ? 'CLEARED!' : 'IN PROG'), bx + 20, by + 84, 1.15, s.cleared ? '#4ade80' : '#f97316');
      ptext('ACHIEV:    ' + (s.ach || 0) + '/' + achTotal, bx + 20, by + 108, 1.15, '#fde047');
      ptext('SKILL PTS: ' + (s.sp || 0) + ' SP', bx + 20, by + 132, 1.15, '#38bdf8');
      ptext('TOWER BEST: F' + (s.towerBest || 0), bx + 20, by + 150, 1.05, '#c084fc');

      rr(bx + 22, by + 166, 118, 36, 8);
      ctx.fillStyle = active ? '#16a34a' : '#0284c7';
      ctx.fill();
      ptext(active ? 'ACTIVE' : 'LOAD', bx + 81, by + 178, 1.3, '#ffffff', 'center', false);

      rr(bx + 150, by + 166, 92, 36, 8);
      ctx.fillStyle = '#991b1b';
      ctx.fill();
      ptext('CLEAR', bx + 196, by + 178, 1.25, '#ffffff', 'center', false);
    });

    // Save Code Export / Import buttons
    rr(88, 344, 376, 42, 10);
    ctx.fillStyle = '#d97706';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('EXPORT SAVE CODE', 276, 358, 1.45, '#ffffff', 'center', false);

    rr(496, 344, 376, 42, 10);
    ctx.fillStyle = '#7c3aed';
    ctx.fill();
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('IMPORT SAVE CODE', 684, 358, 1.45, '#ffffff', 'center', false);

    rr(88, 394, 376, 36, 8);
    ctx.fillStyle = '#0f766e'; ctx.fill();
    ptext('EXPORT BACKUP JSON', 276, 404, 1.25, '#ffffff', 'center', false);
    rr(496, 394, 376, 36, 8);
    ctx.fillStyle = '#0f766e'; ctx.fill();
    ptext('RESTORE BACKUP JSON', 684, 404, 1.25, '#ffffff', 'center', false);

    if (Wd.saveCodeMsgT > 0 && Wd.saveCodeMsg) {
      ptext(Wd.saveCodeMsg, W / 2, 436, 1.3, '#4ade80', 'center');
    } else {
      ptext('FORMAT: ROOK10-<CHECKSUM>-<DATA> · ROOK8/ROOK9 IMPORT', W / 2, 436, 1.1, '#94a3b8', 'center');
    }

    rr(W / 2 - 110, 458, 220, 34, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', W / 2, 457, 1.9, '#ffffff', 'center', false);
  }

  // #50 ENDING GALLERY SCREEN — REPLAY HERO EPILOGUES!
  function drawEndingGallery() {
    const Wd = R.World;
    const unlocked = R.EndingGallery ? R.EndingGallery.load() : [];
    const sel = clamp(Wd.endingSel || 0, 0, R.HEROES.length - 1);
    const hero = R.HEROES[sel] || R.HEROES[0];
    const has = unlocked.includes(hero.id);
    const epi = (R.HERO_EPILOGUES && R.HERO_EPILOGUES[hero.id]) || R.HERO_EPILOGUES.rook;

    rect(0, 0, W, H, '#070b16');
    rr(40, 18, W - 80, H - 36, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('HERO ENDING GALLERY (' + unlocked.length + '/' + R.HEROES.length + ')', W / 2, 34, 2.75, '#fde047', 'center');

    // Hero Tabs
    R.HEROES.forEach((h, i) => {
      const tx = 80 + i * 164;
      const active = i === sel;
      const got = unlocked.includes(h.id);
      rr(tx, 76, 152, 34, 8);
      ctx.fillStyle = active ? '#7c3aed' : 'rgba(30,41,59,0.85)';
      ctx.fill();
      ctx.strokeStyle = active ? '#fde047' : got ? '#4ade80' : '#475569';
      ctx.lineWidth = active ? 2.5 : 1.5;
      ctx.stroke();
      ptext((got ? '* ' : '') + h.name, tx + 76, 87, 1.25, active ? '#fde047' : got ? '#86efac' : '#94a3b8', 'center');
    });

    // Epilogue Stage Card
    rr(68, 126, W - 136, 292, 14);
    ctx.fillStyle = 'rgba(9,13,26,0.92)';
    ctx.fill();
    ctx.strokeStyle = has ? (epi.accent || '#fde047') : '#475569';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.save();
    ctx.translate(180, 330);
    shadow(0, 6, 32, 0.5);
    if (!has) ctx.globalAlpha = 0.25;
    const pal = R.getHeroPalette ? R.getHeroPalette(hero, 0) : hero.palette;
    drawFighterBody(pal, { heroId: hero.id, isHero: true, anim: Wd.time * 5, state: has ? 'victory' : 'idle', scale: 1.65, flash: 0, rageOn: has });
    ctx.restore();
    if (has && R.V14 && R.V14.portraits && R.V14.portraits.drawPortraitBox) {
      R.V14.portraits.drawPortraitBox(ctx, W - 160, 140, 76, 76, hero, pal, 'victory', epi.accent || '#fde047');
    }

    if (has) {
      ptextFit(epi.headline, 310, 152, 550, 1.95, epi.accent || '#fde047');
      ptextFit(epi.quote, 310, 194, 550, 1.4, '#ffffff');
      ptextFit(epi.lines[0], 310, 238, 550, 1.2, '#cbd5e1');
      ptextFit(epi.lines[1], 310, 266, 550, 1.2, '#cbd5e1');
      ptextFit('VICTORY POSE ANIMATING · CLEARED WITH ' + hero.name, 310, 314, 550, 1.12, '#4ade80');
    } else {
      ptext('ENDING LOCKED', 310, 178, 2.2, '#f87171');
      ptextFit('CLEAR STORY, ARCADE OR IRONMAN WITH ' + hero.name, 310, 226, 550, 1.25, '#e2e8f0');
      ptextFit('TO UNLOCK THIS HERO EPILOGUE & VICTORY POSE!', 310, 256, 550, 1.2, '#94a3b8');
      ptextFit('STORY INTRO CUTSCENE IS ALWAYS REPLAYABLE BELOW!', 310, 304, 550, 1.12, '#38bdf8');
    }

    // Story Mode Hero Intro Replay + Back Buttons
    rr(244, 444, 224, 40, 10);
    ctx.fillStyle = '#7c3aed';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptextFit('[I] REPLAY HERO INTRO', 356, 457, 206, 1.4, '#ffffff', 'center', false);

    rr(492, 444, 224, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', 604, 457, 1.9, '#ffffff', 'center', false);
  }

  // #36 ARCADE CONTINUE COUNTDOWN (9..0) OVERLAY!
  function drawContinueCountdown() {
    const Wd = R.World;
    const n = Math.max(0, Math.ceil(Wd.continueTimer || 0));
    rect(0, 0, W, H, 'rgba(4,7,18,0.88)');
    rr(190, 96, W - 380, 330, 18);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.stroke();

    ptext('CONTINUE?', W / 2, 120, 4.4, '#fde047', 'center');
    const pulse = 1 + Math.sin(Wd.time * 10) * 0.08;
    ctx.save();
    ctx.translate(W / 2, 236);
    ctx.scale(pulse, pulse);
    ptext(String(n), 0, -40, 10.5, n <= 3 ? '#ef4444' : '#38bdf8', 'center');
    ctx.restore();

    ptext('CREDITS LEFT: ' + Wd.continues + ' · CHECKPOINT SAVED!', W / 2, 312, 1.55, '#4ade80', 'center');
    const alpha = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(Wd.time * 5));
    ctx.save();
    ctx.globalAlpha = alpha;
    ptext('PRESS ENTER OR TAP TO CONTINUE', W / 2, 352, 2.0, '#fde047', 'center');
    ctx.restore();
    ptext('ESC TO GIVE UP', W / 2, 392, 1.25, '#94a3b8', 'center');
  }

  // #38 MID-STAGE NPC SHOP VAN OVERLAY!
  function drawShopVanOverlay() {
    const Wd = R.World;
    const sv = Wd.shopVan;
    if (!sv || !Wd.shopVanOpen) return;
    rect(0, 0, W, H, 'rgba(4,7,18,0.78)');
    rr(110, 88, W - 220, 344, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.97)';
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ptextFit('ROADSIDE RARE SHOP VAN · GOLD: ' + Wd.gold + 'G', W / 2, 108, W - 260, 2.4, '#fde047', 'center');
    ptextFit('PRESS [1]-[4] OR CLICK AN ITEM · ESC TO CLOSE', W / 2, 146, W - 260, 1.25, '#94a3b8', 'center');

    const vanItems = (sv && Array.isArray(sv.items) ? sv.items : null) || R.VAN_ITEMS || [];
    const vanCount = Math.max(1, vanItems.length);
    const vanGap = vanCount > 3 ? 8 : 16;
    const vanCardW = Math.min(vanCount > 3 ? 168 : 212, Math.floor((W - 248 - vanGap * (vanCount - 1)) / vanCount));
    const vanStart = (W - (vanCardW * vanCount + vanGap * (vanCount - 1))) / 2;
    vanItems.forEach((it, i) => {
      const bx = vanStart + i * (vanCardW + vanGap);
      const by = 180;
      const vCost = (R.V13 && R.V13.gameplay) ? R.V13.gameplay.cost(it.cost) : it.cost;
      const afford = !it.bought && Wd.gold >= vCost;
      rr(bx, by, vanCardW, 184, 12);
      ctx.fillStyle = it.bought ? 'rgba(15,23,42,0.7)' : 'rgba(30,41,59,0.92)';
      ctx.fill();
      ctx.strokeStyle = it.bought ? '#334155' : afford ? it.color : '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ptextFit('[' + (i + 1) + '] ' + it.name, bx + vanCardW / 2, by + 22, vanCardW - 16, 1.32, it.color, 'center');
      ptextFit(it.desc, bx + vanCardW / 2, by + 64, vanCardW - 16, 1.12, '#e2e8f0', 'center');
      ptext(it.bought ? 'SOLD' : vCost + 'G', bx + vanCardW / 2, by + 108, 2.2, it.bought ? '#64748b' : afford ? '#fde047' : '#ef4444', 'center');

      rr(bx + 18, by + 142, vanCardW - 36, 28, 7);
      ctx.fillStyle = it.bought ? '#334155' : afford ? '#16a34a' : '#7f1d1d';
      ctx.fill();
      ptextFit(it.bought ? 'OWNED' : afford ? 'BUY' : 'LOW GOLD', bx + vanCardW / 2, by + 150, vanCardW - 40, 1.2, '#ffffff', 'center', false);
    });

    rr(W / 2 - 96, 382, 192, 36, 9);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ptext('CLOSE [ESC]', W / 2, 394, 1.5, '#ffffff', 'center', false);
  }

  // #48 DOJO HITBOX & HURTBOX OVERLAY VIEWER!
  function drawDojoHitboxes(camX) {
    const Wd = R.World;
    if (!Wd.dojoHitboxes) return;
    ctx.save();
    ctx.translate(-camX, 0);
    const p = Wd.player;
    if (p) {
      // Green player hurtbox
      ctx.strokeStyle = '#4ade80';
      ctx.fillStyle = 'rgba(74,222,128,0.16)';
      ctx.lineWidth = 2;
      ctx.fillRect(p.x - 26, p.z - p.y - 84, 52, 84);
      ctx.strokeRect(p.x - 26, p.z - p.y - 84, 52, 84);
      // Red active attack hitbox
      if (p.state === 'attack' || p.state === 'special' || p.state === 'dashAtk' || p.state === 'jumpAtk' || p.state === 'tackle' || p.state === 'sweep' || p.state === 'divekick') {
        const reach = p.weapon ? (R.WEAPONS[p.weapon.id].reach || 92) : 84;
        const hx = p.facing > 0 ? p.x + 8 : p.x - reach - 8;
        ctx.strokeStyle = '#ef4444';
        ctx.fillStyle = 'rgba(239,68,68,0.28)';
        ctx.fillRect(hx, p.z - p.y - 68, reach, 54);
        ctx.strokeRect(hx, p.z - p.y - 68, reach, 54);
      }
    }
    for (const e of Wd.enemies) {
      if (e.state === 'dead') continue;
      const sc = e.def.scale || 1;
      const w = 48 * sc;
      const h = 82 * sc;
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = 'rgba(56,189,248,0.15)';
      ctx.lineWidth = 2;
      ctx.fillRect(e.x - w / 2, e.z - e.y - h, w, h);
      ctx.strokeRect(e.x - w / 2, e.z - e.y - h, w, h);
      if (e.state === 'attack' || e.state === 'telegraph') {
        const ax = e.facing > 0 ? e.x : e.x - 76 * sc;
        ctx.strokeStyle = '#f97316';
        ctx.fillStyle = 'rgba(249,115,22,0.25)';
        ctx.fillRect(ax, e.z - e.y - 60 * sc, 76 * sc, 48 * sc);
        ctx.strokeRect(ax, e.z - e.y - 60 * sc, 76 * sc, 48 * sc);
      }
    }
    ctx.restore();
  }

  // #1 UI OVERLAP FINAL FIX: Medal/Achievement Toast slides in at BOTTOM-CENTER (y = H - 62) in gameplay,
  // or TOP-CENTER (y = 8) during Story cutscenes so it NEVER covers NEXT PANEL / SKIP buttons!
  function drawMedalToasts() {
    const Wd = R.World;
    if (!Wd.medalToasts || Wd.medalToasts.length === 0) return;
    const mt = Wd.medalToasts[0];
    const inProg = clamp(mt.t / 0.35, 0, 1);
    const outProg = clamp((mt.life - mt.t) / 0.4, 0, 1);
    const alpha = Math.min(inProg, outProg);
    const useTop = Wd.state === 'storyDialogue' || Wd.state === 'chapterIntro';
    const touchLand = !!(typeof document !== 'undefined' && document.body && document.body.classList.contains('touch') && typeof window !== 'undefined' && window.innerWidth > window.innerHeight);
    const bottomSafe = touchLand ? 82 : 0;
    const y = useTop ? R.lerp(-58, 8, inProg) : R.lerp(H + 10, H - 62 - bottomSafe, inProg);

    ctx.save();
    ctx.globalAlpha = alpha;
    rr(W / 2 - 220, y, 440, 48, 10);
    ctx.fillStyle = 'rgba(6,10,24,0.95)';
    ctx.fill();
    ctx.strokeStyle = mt.color || '#fde047';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ocirc(W / 2 - 190, y + 24, 14, mt.color || '#fde047', '#ffffff');
    ptext('*', W / 2 - 190, y + 17, 1.9, '#090d16', 'center', false);
    ptextFit('MEDAL UNLOCKED: ' + mt.name, W / 2 + 16, y + 9, 360, 1.32, mt.color || '#fde047', 'center');
    ptextFit(mt.desc, W / 2 + 16, y + 28, 360, 1.05, '#e2e8f0', 'center');
    ctx.restore();
  }

  function drawKOAndParryOverlays() {
    const Wd = R.World;
    if (Wd.parrySlowT > 0) {
      ctx.save();
      const a = clamp(Wd.parrySlowT / 0.45, 0, 1) * 0.35;
      ctx.strokeStyle = 'rgba(34,211,238,' + a.toFixed(2) + ')';
      ctx.lineWidth = 22;
      ctx.strokeRect(0, 0, W, H);
      ctx.restore();
    }

    if (Wd.koBannerT > 0) {
      const a = clamp(Wd.koBannerT / 1.4, 0, 1);
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * TAU + Wd.time * 1.6;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(239,68,68,0.22)' : 'rgba(253,224,71,0.18)';
        ctx.beginPath();
        ctx.moveTo(W / 2, H / 2);
        ctx.lineTo(W / 2 + Math.cos(ang) * 680, H / 2 + Math.sin(ang) * 680);
        ctx.lineTo(W / 2 + Math.cos(ang + 0.14) * 680, H / 2 + Math.sin(ang + 0.14) * 680);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = Math.min(1, a * 1.4);
      ptext('K.O.!!', W / 2, H / 2 - 46, 9.0, '#fde047', 'center');
      ctx.restore();
    }
  }

  // #45 Animated Title Screen (v9.1: Zero Logo Truncation, 14s Clean Attract Mode, 14-Stage Consistency & Garage Shop CTA!)
  function drawTitle() {
    const Wd = R.World;
    const cycle = (Wd.titleIdle || 0) % 30;
    const inAttract = cycle >= 14;
    drawDowntownBG(Wd.time * 42, Wd.time, (Math.sin(Wd.time * 0.25) + 1) * 0.45);
    drawForegroundAndReflections(Wd.time * 42, Wd.time, 'downtown', 'rain');

    // #45 Live Playable Attract-Mode Fight behind the Title Menu!
    const at = Wd.attract;
    if (at && at.hero) {
      const attractLift = 92;
      shadow(at.hero.x, at.hero.z + 4 - attractLift, 24, 0.45);
      ctx.save();
      ctx.translate(at.hero.x, at.hero.z - attractLift);
      ctx.scale(at.hero.facing, 1);
      drawFighterBody(R.HEROES[0].palette, { heroId: 'rook', isHero: true, anim: at.hero.anim, state: at.hero.state, comboStep: 2, scale: 1.08, flash: 0 });
      ctx.restore();
      for (const f of at.foes || []) {
        shadow(f.x, f.z + 4 - attractLift, 24, 0.42);
        ctx.save();
        ctx.translate(f.x, f.z - attractLift);
        ctx.scale(f.facing, 1);
        if (f.type === 'raptor') drawDinosaur({ type: 'raptor', def: R.ENEMY_TYPES.raptor, anim: f.anim, state: 'approach', flash: f.flash });
        else drawFighterBody(R.ENEMY_TYPES.punk.colors, { enemyType: 'punk', anim: f.anim, state: 'walk', scale: 1.04, flash: f.flash });
        ctx.restore();
      }
      for (const sp of at.sparks || []) {
        const a = clamp(1 - sp.t / sp.life, 0, 1);
        ctx.save();
        ctx.globalAlpha = a;
        ocirc(sp.x, sp.y - 92, 16 * a + 4, '#fde047', '#f97316');
        ctx.restore();
      }
    } else {
      drawCadillac({ x: 250, z: 455, y: 0, boostT: 0, invuln: 0, hurtT: 0 }, R.HEROES[0], Wd.time);
    }

    ctx.fillStyle = 'rgba(4,7,18,0.46)';
    ctx.fillRect(0, 0, W, H);

    if (R.Challenge && R.Challenge.active) {
      const ch = R.Challenge.active;
      rr(W / 2 - 255, 6, 510, 26, 8);
      ctx.fillStyle = ch.beaten ? 'rgba(22,163,74,0.92)' : 'rgba(180,83,9,0.94)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.stroke();
      const chTxt = ch.beaten
        ? 'CHALLENGE BEATEN! YOU BEAT ' + ch.name + ' (' + ch.score + ')'
        : 'FRIEND CHALLENGE: BEAT ' + ch.name + ' SCORE ' + ch.score + '!';
      ptextFit(chTxt, W / 2, 13, 490, 1.35, '#ffffff', 'center', false);
    }

    if (inAttract && cycle < 22) {
      rr(155, 38, W - 310, 304, 14);
      ctx.fillStyle = 'rgba(6,10,24,0.94)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ptextFit('ARCADE ATTRACT · TOP FIGHTERS', W / 2, 54, W - 340, 1.9, '#38bdf8', 'center');
      drawLeaderboardTable(W / 2, 94, 6);
      rr(W / 2 - 230, 308, 460, 24, 7);
      ctx.fillStyle = 'rgba(30,58,138,0.92)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ptextFit('CLICK OR PRESS ANY KEY TO RETURN TO TITLE', W / 2, 315, 440, 1.05, '#fde047', 'center', false);
    } else if (inAttract) {
      rr(72, 38, W - 144, 304, 14);
      ctx.fillStyle = 'rgba(6,10,24,0.94)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ptextFit('WANTED: SYNDICATE BOSSES', W / 2, 54, W - 180, 2.2, '#f87171', 'center');
      const bosses = [
        { type: 'boss_vice', x: 185, label: 'VICE' },
        { type: 'boss_rex', x: 380, label: 'REX-MECH' },
        { type: 'boss_fessenden', x: 575, label: 'FESSENDEN' },
        { type: 'boss_apex', x: 770, label: 'APEX-REX' }
      ];
      bosses.forEach((b) => {
        ctx.save();
        ctx.translate(b.x, 248);
        if (b.type === 'boss_rex' || b.type === 'boss_apex') {
          ctx.scale(-0.66, 0.66);
          drawDinosaur({ type: b.type, def: R.ENEMY_TYPES[b.type], anim: Wd.time * 5, state: 'approach', flash: 0 });
        } else if (b.type === 'boss_fessenden' && R.Sprites && R.Sprites.drawFessenden) {
          ctx.scale(0.82, 0.82);
          R.Sprites.drawFessenden(ctx, { type: 'boss_fessenden', def: R.ENEMY_TYPES.boss_fessenden, anim: Wd.time * 4, state: 'idle', flash: 0, mutated: false }, ptext);
        } else {
          const def = R.ENEMY_TYPES[b.type];
          drawFighterBody(def.colors, { enemyType: b.type, anim: Wd.time * 4, state: 'idle', scale: 0.88, flash: 0, isBoss: true });
        }
        ctx.restore();
        ptextFit(b.label, b.x, 274, 160, 1.4, '#fde047', 'center');
      });
      rr(W / 2 - 230, 308, 460, 24, 7);
      ctx.fillStyle = 'rgba(153,27,27,0.92)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ptextFit('CLICK OR PRESS ANY KEY TO RETURN TO TITLE', W / 2, 315, 440, 1.05, '#fde047', 'center', false);
    } else {
      // #45 Animated Logo Slam entrance — auto-fitted so logo NEVER clips!
      const slam = Wd.titleSlamT || 0;
      const logoScale = 1 + slam * 0.14;
      const logoYOff = -slam * 42;
      ctx.save();
      ctx.translate(W / 2, 120 + logoYOff);
      ctx.scale(logoScale, logoScale);
      rr(-412, -74, 824, 148, 14);
      ctx.fillStyle = 'rgba(6,10,24,0.88)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(253,224,71,0.78)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ptextFit('ROOK: DINO STREETS', 0, -54, 770, 5.2, '#fde047', 'center');
      ptextFit('v' + R.VERSION + ' HEROIC ANATOMY & NEW FRONTIERS · 8 CHAPTERS · 31 MISSIONS · 17 STAGES', 0, 2, 780, 1.46, '#38bdf8', 'center');
      ptextFit('5 HEROES · 17 STAGES · STORY MODE · SANCTUARY · TITAN BOSS · DINO TOWER', 0, 34, 780, 1.18, '#e2e8f0', 'center');
      ctx.restore();
    }

    // v17.0.0 #13 Decluttered Title Screen: 4 clean Arcade Hubs (PLAY | EXTRAS | CITY HUB | SETTINGS)!
    const hubSel = Wd.titleCtaSel != null ? clamp(Wd.titleCtaSel, 0, 3) : 0;
    const startAlpha = 0.78 + 0.22 * (0.5 + 0.5 * Math.sin(Wd.time * 4.5));
    const slotNum = R.store ? R.store.getSlot() : 1;
    const hubs = [
      { x: 26, w: 216, label: 'PLAY', sub: 'STORY · ARCADE · 17 STAGES', fill: 'rgba(180,83,9,0.94)', col: '#fde047', border: '#fde047' },
      { x: 256, w: 216, label: 'EXTRAS', sub: 'MODES · CODEX · SKILLS · SHOP', fill: 'rgba(15,23,42,0.94)', col: '#38bdf8', border: '#38bdf8' },
      { x: 486, w: 216, label: 'CITY HUB', sub: 'SANCTUARY · SAFEHOUSE', fill: 'rgba(20,83,45,0.94)', col: '#4ade80', border: '#4ade80' },
      { x: 716, w: 218, label: 'SETTINGS', sub: 'AUDIO · QUALITY · CONTROLS', fill: 'rgba(59,7,100,0.92)', col: '#f472b6', border: '#f472b6' }
    ];
    hubs.forEach((b, idx) => {
      const isSel = idx === hubSel;
      ctx.save();
      ctx.globalAlpha = isSel ? startAlpha : 0.95;
      rr(b.x, 376, b.w, 60, 12);
      ctx.fillStyle = b.fill;
      ctx.fill();
      ctx.strokeStyle = isSel ? '#fde047' : b.border;
      ctx.lineWidth = isSel ? 3.4 : 2.2;
      ctx.stroke();
      const txt = isSel ? '> ' + b.label + ' <' : b.label;
      ptextFit(txt, b.x + b.w / 2, 388, b.w - 16, 2.05, isSel ? '#fde047' : b.col, 'center');
      ptextFit(b.sub, b.x + b.w / 2, 416, b.w - 16, 0.88, '#e2e8f0', 'center', false);
      ctx.restore();
    });

    // Clean secondary quick-bar: Story Quick-Launch + Stage Select (17) + Resume Run (if saved)
    const hasSuspend = !!(R.SuspendRun && R.SuspendRun.load());
    const quickBtns = [
      { x: 26, w: 292, label: 'STORY CAMPAIGN (8 CH · 31 MISSIONS)', col: '#facc15' },
      { x: 332, w: 294, label: 'STAGE SELECT (ALL 17 STAGES)', col: '#7dd3fc' },
      { x: 640, w: 294, label: hasSuspend ? 'RESUME SAVED RUN [F]' : 'GARAGE SHOP [W] · SLOT ' + slotNum, col: hasSuspend ? '#4ade80' : '#c084fc' }
    ];
    quickBtns.forEach((qb) => {
      rr(qb.x, 448, qb.w, 34, 8);
      ctx.fillStyle = 'rgba(15,23,42,0.9)';
      ctx.fill();
      ctx.strokeStyle = qb.col;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ptextFit(qb.label, qb.x + qb.w / 2, 459, qb.w - 16, 1.04, qb.col, 'center', false);
    });

    const champ = Wd.leaderboard && Wd.leaderboard[0];
    const foot = champ
      ? 'CHAMP: ' + champ.name + ' ' + String(champ.score).padStart(7, '0') + ' · SLOT ' + slotNum + ' · L/R HUB · ENTER SELECT · M MOVES'
      : 'SLOT ' + slotNum + ' · L/R HUB · ENTER SELECT · M MOVES · C CUSTOM RUN';
    ptextFit(foot, W / 2, 498, W - 40, 1.08, '#f59e0b', 'center');
  }

  // v17.0.0 #13 Tabbed EXTRAS HUB modal (cleanly organizes all non-core menus off the Title screen!)
  const EXTRAS_HUB_ITEMS = [
    { id: 'modeGrid', label: 'ALL MODES', desc: '10 GAME MODES GRID', col: '#38bdf8' },
    { id: 'stageSelect', label: 'STAGE SELECT', desc: 'ALL 17 STAGES CARDS', col: '#fde047' },
    { id: 'challenges', label: 'CHALLENGES', desc: 'DAILY / WEEKLY / FRIEND', col: '#facc15' },
    { id: 'skills', label: 'SKILL TREE', desc: 'PERMANENT HERO SP', col: '#4ade80' },
    { id: 'codex', label: 'CODEX & LORE', desc: 'DINOS · BOSSES · CARDS', col: '#67e8f9' },
    { id: 'profile', label: 'PROFILE CARD', desc: 'TITLES · BADGES · PNG', col: '#f97316' },
    { id: 'runHistory', label: 'RUN HISTORY', desc: 'LAST 10 RUNS LOG', col: '#fb923c' },
    { id: 'endings', label: 'ENDINGS GALLERY', desc: 'REPLAY 5 HERO EPILOGUES', col: '#e879f9' },
    { id: 'medals', label: 'ACHIEVEMENTS', desc: 'MEDALS & MILESTONES', col: '#facc15' },
    { id: 'saveSlots', label: 'SAVE SLOTS', desc: '3 SLOTS + EXPORT CODE', col: '#c084fc' },
    { id: 'shop', label: 'GARAGE SHOP', desc: 'GEAR & ELEMENT CORES', col: '#86efac' },
    { id: 'customRun', label: 'CUSTOM RUN', desc: 'PICK STAGES & MUTATORS', col: '#f472b6' }
  ];

  function drawExtrasHub() {
    const Wd = R.World;
    rect(0, 0, W, H, '#070b18');
    rr(24, 16, W - 48, 52, 12);
    ctx.fillStyle = 'rgba(15,23,42,0.95)';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ptextFit('EXTRAS HUB · MODES, PROGRESSION & ARCHIVES', W / 2, 26, W - 96, 1.85, '#fde047', 'center');
    ptextFit('CLICK ANY CARD OR USE ARROWS + ENTER · ESC TO RETURN', W / 2, 50, W - 96, 0.96, '#94a3b8', 'center');

    const sel = clamp(Wd.extrasSel || 0, 0, EXTRAS_HUB_ITEMS.length - 1);
    const achCount = R.Achievements ? R.Achievements.load().length : 0;
    const achTotal = R.ACHIEVEMENT_LIST ? R.ACHIEVEMENT_LIST.length : 48;
    const sp = R.SkillTree ? R.SkillTree.load().sp : 0;
    const slotNum = R.store ? R.store.getSlot() : 1;

    EXTRAS_HUB_ITEMS.forEach((it, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = 28 + col * 230;
      const y = 84 + row * 128;
      const isSel = i === sel;
      rr(x, y, 218, 114, 12);
      ctx.fillStyle = isSel ? 'rgba(30,58,138,0.95)' : 'rgba(15,23,42,0.92)';
      ctx.fill();
      ctx.strokeStyle = isSel ? '#fde047' : it.col;
      ctx.lineWidth = isSel ? 3.2 : 2;
      ctx.stroke();

      let badge = '';
      if (it.id === 'skills') badge = sp + ' SP READY';
      else if (it.id === 'medals') badge = achCount + '/' + achTotal + ' UNLOCKED';
      else if (it.id === 'saveSlots') badge = 'ACTIVE: SLOT ' + slotNum;
      else if (it.id === 'stageSelect') badge = R.STAGES.length + ' STAGES';

      ptextFit(it.label, x + 109, y + 24, 198, 1.55, isSel ? '#fde047' : it.col, 'center');
      ptextFit(it.desc, x + 109, y + 58, 198, 0.96, '#e2e8f0', 'center', false);
      if (badge) {
        rr(x + 28, y + 82, 162, 22, 6);
        ctx.fillStyle = 'rgba(2,6,23,0.85)';
        ctx.fill();
        ptextFit(badge, x + 109, y + 88, 152, 0.9, '#fde047', 'center', false);
      }
    });

    rr(W / 2 - 140, 484, 280, 38, 10);
    ctx.fillStyle = 'rgba(153,27,27,0.92)';
    ctx.fill();
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptextFit('BACK TO TITLE [ESC]', W / 2, 496, 260, 1.32, '#ffffff', 'center', false);
  }

  // v17.0.0 #15 Numbered 17-Stage Select Preview Cards (biome swatch, boss badge, grade, time, R-O-O-K, secret!)
  const BIOME_SWATCH = {
    downtown: '#3b82f6',
    highway: '#f97316',
    train: '#64748b',
    jungle: '#22c55e',
    volcano: '#ef4444',
    zoo: '#a855f7',
    dockyards: '#0284c7',
    quarry: '#d97706',
    substation: '#06b6d4',
    museum: '#eab308',
    sewer: '#16a34a',
    sky: '#38bdf8',
    orbital: '#6366f1'
  };

  function getStageBossBadge(st) {
    if (!st) return 'STAGE';
    if (st.mode === 'bonusCar') return 'BONUS: CAR SMASH';
    if (st.mode === 'bonusTarget') return 'BONUS: DRONES';
    if (st.mode === 'bonusRescue') return 'BONUS: RESCUE';
    if (st.mode === 'cadillac') return 'CADILLAC RUN';
    if (st.mode === 'raptorChase') return 'RAPTOR CHASE';
    const zones = st.zones || [];
    for (let i = zones.length - 1; i >= 0; i--) {
      if (zones[i].boss && zones[i].spawns && zones[i].spawns[0]) {
        const bt = zones[i].spawns[0].type;
        const def = R.ENEMY_TYPES && R.ENEMY_TYPES[bt];
        return 'BOSS: ' + (def ? def.name : bt.replace('boss_', '').toUpperCase());
      }
    }
    return 'ARCADE STAGE';
  }

  function drawStageSelect() {
    const Wd = R.World;
    rect(0, 0, W, H, '#060c1a');
    rr(20, 10, W - 40, 48, 10);
    ctx.fillStyle = 'rgba(15,23,42,0.95)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ptextFit('STAGE SELECT · ALL ' + R.STAGES.length + ' STAGES', W / 2, 18, W - 100, 1.85, '#fde047', 'center');
    ptextFit('CLICK ANY STAGE CARD OR USE ARROWS + ENTER TO LAUNCH · ESC BACK', W / 2, 41, W - 100, 0.94, '#94a3b8', 'center');

    const sel = clamp(Wd.stageIdx || 0, 0, R.STAGES.length - 1);
    const cols = 6;
    const cw = 148;
    const ch = 128;
    const gapX = 8;
    const gapY = 8;
    const startX = 16;
    const startY = 66;
    const s6Unlocked = R.Progress ? R.Progress.isStage6Unlocked() : true;

    R.STAGES.forEach((st, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (cw + gapX);
      const y = startY + row * (ch + gapY);
      const isSel = i === sel;
      const locked = !!(st.postgame && !s6Unlocked);
      const swatch = BIOME_SWATCH[st.theme] || '#38bdf8';
      const rec = R.StageRecords ? R.StageRecords.get(i) : { bestGrade: '-', bestTime: null, rookFound: 0, secretFound: false };

      rr(x, y, cw, ch, 10);
      ctx.fillStyle = locked ? 'rgba(15,23,42,0.68)' : isSel ? 'rgba(30,58,138,0.96)' : 'rgba(15,23,42,0.92)';
      ctx.fill();
      ctx.strokeStyle = isSel ? '#fde047' : locked ? '#475569' : swatch;
      ctx.lineWidth = isSel ? 3 : 1.8;
      ctx.stroke();

      // Top biome header band
      rr(x + 4, y + 4, cw - 8, 22, 6);
      ctx.fillStyle = locked ? '#334155' : swatch;
      ctx.fill();
      ptextFit(st.code, x + cw / 2, y + 10, cw - 14, 1.0, '#090d16', 'center', false);

      // Stage title + Boss badge
      ptextFit(st.title, x + cw / 2, y + 34, cw - 12, 1.02, locked ? '#64748b' : '#ffffff', 'center');
      ptextFit(locked ? 'CLEAR GAME TO UNLOCK' : getStageBossBadge(st), x + cw / 2, y + 56, cw - 12, 0.82, locked ? '#f87171' : '#7dd3fc', 'center', false);

      // Records row: Grade, Best Time, R-O-O-K, Secret
      const tStr = rec.bestTime ? rec.bestTime.toFixed(0) + 'S' : '--';
      ptextFit('GRD ' + (rec.bestGrade || '-') + ' · ' + tStr, x + cw / 2, y + 80, cw - 12, 0.88, '#fde047', 'center', false);
      ptextFit('ROOK ' + (rec.rookFound || 0) + '/4' + (rec.secretFound ? ' · ★' : ''), x + cw / 2, y + 102, cw - 12, 0.84, rec.secretFound ? '#4ade80' : '#94a3b8', 'center', false);
    });

    // Bottom slot #18 in 6x3 grid = BACK button!
    const bx = startX + 5 * (cw + gapX);
    const by = startY + 2 * (ch + gapY);
    rr(bx, by, cw, ch, 10);
    ctx.fillStyle = 'rgba(153,27,27,0.9)';
    ctx.fill();
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptextFit('BACK', bx + cw / 2, by + 44, cw - 16, 1.65, '#ffffff', 'center');
    ptextFit('[ESC]', bx + cw / 2, by + 74, cw - 16, 1.1, '#fca5a5', 'center', false);
  }

  // 5-Hero Character Select + #8 AI Striker + #21 Hyper Turbo 1.5x + #2 Zero-Truncation Labels!
  function drawCharSelect() {
    const Wd = R.World;
    const cyberUnlocked = R.Unlocks.isCyberUnlocked();
    const kaiUnlocked = R.Progress ? R.Progress.isKaiUnlocked() : false;
    const cleared = R.Progress ? R.Progress.hasClearedGame() : false;
    const eqCharms = R.CharmLoadout ? R.CharmLoadout.load().length : 0;
    const sp = R.SkillTree ? R.SkillTree.load().sp : 0;
    const strikerHero = R.HEROES[Wd.strikerIdx] || R.HEROES[1];

    rect(0, 0, W, H, '#080e1d');
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#172554');
    bg.addColorStop(1, '#090d1a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ptextFit('SELECT FIGHTER', 28, 12, 236, 2.15, '#fde047');
    ptextFit('ARROWS: HERO · ENTER: FIGHT', 28, 40, 236, 1.0, '#94a3b8');

    // Top-Right Quick Action Pills: MODES, SHOP, CHARMS, SKILLS, NG+, TURBO 1.5X, STRIKER, SKIN
    const topPills = [
      { x: 276, w: 68, label: 'MODES', col: '#38bdf8', fill: 'rgba(15,23,42,0.94)' },
      { x: 348, w: 62, label: 'SHOP', col: '#86efac', fill: 'rgba(20,83,45,0.94)' },
      { x: 414, w: 86, label: 'CHARM ' + eqCharms + '/2', col: '#f97316', fill: 'rgba(15,23,42,0.94)' },
      { x: 504, w: 60, label: 'SP:' + sp, col: '#4ade80', fill: 'rgba(15,23,42,0.94)' },
      { x: 568, w: 62, label: Wd.ngPlus ? 'NG+ ON' : 'NG+', col: cleared ? (Wd.ngPlus ? '#fde047' : '#f87171') : '#475569', fill: Wd.ngPlus ? '#991b1b' : 'rgba(15,23,42,0.94)' },
      { x: 634, w: 94, label: Wd.turbo15x ? 'TURBO 1.5X' : 'TURBO OFF', col: Wd.turbo15x ? '#fde047' : '#22d3ee', fill: Wd.turbo15x ? '#7c2d12' : 'rgba(15,23,42,0.94)' },
      { x: 732, w: 108, label: 'STRK:' + strikerHero.name, col: '#a855f7', fill: 'rgba(46,16,101,0.9)' },
      { x: 844, w: 92, label: 'SKIN:' + ((R.SKIN_PRESETS && R.SKIN_PRESETS[Wd.skinIdx]) || { name: 'CLSC' }).name, col: (R.isSkinUnlocked ? R.isSkinUnlocked(Wd.skinIdx) : true) ? '#c084fc' : '#64748b', fill: 'rgba(15,23,42,0.94)' }
    ];
    topPills.forEach((tp) => {
      rr(tp.x, 12, tp.w, 34, 7);
      ctx.fillStyle = tp.fill;
      ctx.fill();
      ctx.strokeStyle = tp.col;
      ctx.lineWidth = 2;
      ctx.stroke();
      ptextFit(tp.label, tp.x + tp.w / 2, 23, tp.w - 10, 1.02, tp.col, 'center');
    });

    // 5 Hero Cards neatly centered across 960px (5*172 + 4*10 = 900px)
    const cardW = 172;
    const gap = 10;
    const startX = (W - (cardW * R.HEROES.length + gap * (R.HEROES.length - 1))) / 2;

    R.HEROES.forEach((h, i) => {
      const cx = startX + i * (cardW + gap);
      const cy = 58;
      const locked = (h.secret && !cyberUnlocked) || (h.secretKai && !kaiUnlocked);
      const sel = i === Wd.heroIdx;
      const pal = R.getHeroPalette ? R.getHeroPalette(h, Wd.skinIdx) : h.palette;
      const hm = R.HeroMastery ? R.HeroMastery.getInfo(h.id) : { rank: 1 };

      rr(cx, cy, cardW, 316, 12);
      ctx.fillStyle = locked ? 'rgba(9,13,26,0.92)' : sel ? 'rgba(30,58,138,0.88)' : 'rgba(15,23,42,0.84)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : locked ? '#334155' : 'rgba(148,163,184,0.34)';
      ctx.lineWidth = sel ? 4 : 2;
      ctx.stroke();

      // #41 Mastery Rank Pill + Striker Tag
      if (!locked) {
        rr(cx + cardW - 52, cy + 8, 44, 18, 5);
        ctx.fillStyle = 'rgba(7,11,22,0.88)';
        ctx.fill();
        ptext('RK' + hm.rank, cx + cardW - 30, cy + 12, 1.0, '#fde047', 'center', false);
        if (i === Wd.strikerIdx) {
          rr(cx + 8, cy + 8, 58, 18, 5);
          ctx.fillStyle = '#6b21a8';
          ctx.fill();
          ptext('STRIKER', cx + 37, cy + 12, 0.85, '#fde047', 'center', false);
        }
      }

      if (!locked && R.V14 && R.V14.portraits && R.V14.portraits.drawPortraitBox) {
        R.V14.portraits.drawPortraitBox(ctx, cx + 10, cy + 32, 54, 54, h, pal, sel ? 'attack' : 'idle', sel ? '#fde047' : pal.accent);
      }
      ctx.save();
      ctx.translate(cx + (locked ? cardW / 2 : cardW * 0.68), cy + 144);
      shadow(0, 4, 24, 0.48);
      if (locked) ctx.globalAlpha = 0.25;
      drawFighterBody(pal, {
        heroId: h.id,
        anim: Wd.time * (sel && !locked ? 9 : 3),
        state: sel && !locked ? 'walk' : 'idle',
        isHero: true,
        scale: 1.08,
        flash: 0
      });
      ctx.restore();

      if (locked) {
        ptext('LOCKED', cx + cardW / 2, cy + 98, 2.0, '#f87171', 'center');
        ptextFit(h.name, cx + cardW / 2, cy + 168, cardW - 14, 1.6, '#64748b', 'center');
        ptextFit(h.secretKai ? '6 ACHIEVEMENTS' : 'CLEAR GAME OR', cx + cardW / 2, cy + 206, cardW - 14, 1.02, '#94a3b8', 'center');
        ptextFit(h.secretKai ? 'OR SECRET BOSS' : '15,000 SCORE', cx + cardW / 2, cy + 226, cardW - 14, 1.08, '#fde047', 'center');
        ptext('TO UNLOCK', cx + cardW / 2, cy + 248, 1.02, '#94a3b8', 'center');
      } else {
        ptextFit(h.name, cx + cardW / 2, cy + 158, cardW - 14, 1.75, sel ? '#fde047' : '#ffffff', 'center');
        ptextFit(h.title, cx + cardW / 2, cy + 184, cardW - 14, 1.0, pal.accent, 'center');
        const labels = [
          ['SPD', h.stats.speed, '#38bdf8'],
          ['PWR', h.stats.power, '#f97316'],
          ['TEC', h.stats.tech, '#4ade80']
        ];
        labels.forEach((row, rIdx) => {
          const sy = cy + 214 + rIdx * 21;
          ptext(row[0], cx + 12, sy, 1.15, '#cbd5e1');
          for (let b = 0; b < 5; b++) rect(cx + 52 + b * 22, sy, 18, 9, b < row[1] ? row[2] : '#1e293b');
        });
        // #2 Auto-fit full Super Move Name (never sliced!)
        ptextFit(h.superName, cx + cardW / 2, cy + 286, cardW - 14, 0.95, '#fde047', 'center');
      }
    });

    const mode = R.MODES[Wd.modeIdx] || R.MODES[0];
    const diff = R.DIFFICULTIES[Wd.diffIdx] || R.DIFFICULTIES[1];
    const st = R.STAGES[Wd.stageIdx] || R.STAGES[0];
    const stageLocked = st.postgame && !(R.Progress && R.Progress.isStage6Unlocked());

    rr(28, 388, 240, 38, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = mode.color || '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptextFit('MODE: ' + mode.name, 148, 401, 224, 1.28, mode.color || '#7dd3fc', 'center');

    rr(278, 388, 184, 38, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = diff.color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ptextFit('DIFF: ' + diff.name, 370, 401, 168, 1.28, diff.color, 'center');

    rr(472, 388, 460, 38, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = mode.id === 'arcade' || mode.id === 'timeattack' || mode.id === 'story' ? '#fde047' : mode.id === 'tower' ? '#f97316' : mode.id === 'randomizer' ? '#c084fc' : mode.id === 'weekly' ? '#c084fc' : mode.id === 'daily' ? '#f43f5e' : '#475569';
    ctx.lineWidth = 2;
    ctx.stroke();
    let stageTxt = mode.desc;
    if (mode.id === 'story') {
      const spg = R.StoryProgress ? R.StoryProgress.load() : { unlockedNode: 0, clearedNodes: [] };
      stageTxt = (R.STORY_CHAPTERS ? R.STORY_CHAPTERS.length : 8) + '-CHAPTER CAMPAIGN · ' + (spg.clearedIds ? spg.clearedIds.length : spg.clearedNodes.length) + '/' + (R.STORY_NODES ? R.STORY_NODES.length : 28) + ' CLEARED · ENTER FOR WORLD MAP';
    } else if (mode.id === 'tower') {
      stageTxt = '10-FLOOR ROGUELIKE TOWER · PICK BRANCHING ROOMS EACH FLOOR';
    } else if (mode.id === 'arcade' || mode.id === 'timeattack') {
      stageTxt = st.code + ': ' + st.title + (stageLocked ? ' [LOCKED]' : '');
    } else if (mode.id === 'randomizer' && R.Randomizer) {
      stageTxt = 'SEED #' + R.Randomizer.seed + ' · CLICK TO REROLL';
    } else if (mode.id === 'daily' && R.Daily) {
      stageTxt = R.Daily.dateKey + ' · ' + R.Daily.mod.name;
    } else if (mode.id === 'weekly' && R.Weekly) {
      stageTxt = R.Weekly.weekKey + ' · ' + R.Weekly.mod.name + ' (+2SP)';
    }
    ptextFit(stageTxt, 702, 401, 440, 1.2, stageLocked ? '#f87171' : '#fde047', 'center');

    // #34 STAGE SELECT PREVIEW CARD STRIP or #30 BOSS REMATCH MODIFIERS!
    if (mode.id === 'bossrush' || mode.id === 'bossrushex') {
      rr(28, 434, 904, 42, 8);
      ctx.fillStyle = 'rgba(15,23,42,0.92)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ptext('BOSS MODS (CLICK TO TOGGLE):', 44, 449, 1.12, '#fca5a5');
      (R.BOSS_MODS || []).forEach((bm, idx) => {
        const on = !!(Wd.bossMods && Wd.bossMods[bm.id]);
        const bx = 342 + idx * 194;
        rr(bx, 440, 182, 30, 7);
        ctx.fillStyle = on ? '#991b1b' : '#1e293b';
        ctx.fill();
        ctx.strokeStyle = on ? '#fde047' : bm.color;
        ctx.lineWidth = on ? 2.5 : 1.5;
        ctx.stroke();
        ptextFit((on ? '[ON] ' : '[ ] ') + bm.name, bx + 91, 450, 168, 1.05, on ? '#fde047' : bm.color, 'center', false);
      });
    } else {
      const rec = R.StageRecords ? R.StageRecords.get(Wd.stageIdx) : { bestGrade: '-', bestTime: null, rookFound: 0, secretFound: false };
      const swatch = BIOME_SWATCH[st.theme] || '#38bdf8';
      rr(28, 434, 904, 42, 8);
      ctx.fillStyle = 'rgba(15,23,42,0.92)';
      ctx.fill();
      ctx.strokeStyle = swatch;
      ctx.lineWidth = 2;
      ctx.stroke();
      rr(36, 442, 16, 26, 4);
      ctx.fillStyle = swatch;
      ctx.fill();
      const tStr = rec.bestTime ? rec.bestTime.toFixed(1) + 'S' : '--';
      ptextFit(
        st.code + ' · ' + getStageBossBadge(st) + '  |  GRD ' + (rec.bestGrade || '-') + '  ·  BEST ' + tStr + '  ·  ROOK ' + (rec.rookFound || 0) + '/4  ·  ' + (rec.secretFound ? 'SECRET ★' : 'SECRET ---') + '  [CLICK: ALL ' + R.STAGES.length + ' STAGES]',
        494,
        449,
        844,
        1.08,
        '#7dd3fc',
        'center'
      );
    }

    ptextFit('Q:MODE · E:DIFF · G:SHOP · T:TURBO · S:STRIKER · V:SKIN · UP/DN:STAGE · ESC:TITLE', W / 2, 490, W - 40, 1.05, '#94a3b8', 'center');
  }

  // Side-by-side DOWNLOAD SCORECARD & COPY CHALLENGE LINK buttons
  function drawShareButton(y) {
    const Wd = R.World;
    rr(W / 2 - 246, y, 236, 38, 8);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('DOWNLOAD SCORECARD', W / 2 - 128, y + 13, 1.45, '#ffffff', 'center', false);

    const copied = Wd.copyMsgT > 0;
    rr(W / 2 + 10, y, 236, 38, 8);
    ctx.fillStyle = copied ? '#16a34a' : '#d97706';
    ctx.fill();
    ctx.strokeStyle = copied ? '#bbf7d0' : '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext(copied ? 'LINK COPIED!' : 'COPY CHALLENGE LINK', W / 2 + 128, y + 13, 1.45, '#ffffff', 'center', false);
  }

  function drawParticlesAndPopups(camX) {
    const Wd = R.World;
    for (const pt of Wd.particles) {
      const a = clamp(1 - pt.t / pt.life, 0, 1);
      const sx = pt.x - camX;
      if (pt.shape === 'dust') {
        ctx.fillStyle = pt.color + (a * 0.34).toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(sx, pt.y, pt.size, 0, TAU);
        ctx.fill();
      } else if (pt.shape === 'star') {
        ctx.save();
        ctx.translate(sx, pt.y);
        ctx.rotate(pt.rot);
        ctx.globalAlpha = a;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const rad = i % 2 === 0 ? pt.size : pt.size * 0.4;
          const ang = (i / 10) * TAU;
          if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(sx, pt.y);
        ctx.rotate(pt.rot);
        ctx.globalAlpha = a;
        rect(-pt.size / 2, -pt.size / 2, pt.size, pt.size * 0.72, pt.color);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;

    // #1 & #5 STRICT POPUP NON-OVERLAP RENDERING: Max 2 active popups in open sky corridor
    // cleanly BELOW Top HUD / Boss HP bar and strictly ABOVE storefront neon signs & branch signposts!
    const visiblePopups = (Wd.popups || []).slice(0, 2);
    const hasBossBar = !!(Wd.bossActive && Wd.enemies && Wd.enemies.some((e) => !e.dead && e.def && e.def.boss));
    const laneYs = hasBossBar ? [110, 144, 178] : [102, 136, 170];
    const usedSlots = {};
    for (let idx = 0; idx < visiblePopups.length; idx++) {
      const pp = visiblePopups[idx];
      let sl = typeof pp.slot === 'number' && pp.slot >= 0 && pp.slot <= 2 ? pp.slot : idx;
      if (usedSlots[sl]) {
        sl = [0, 1, 2].find((k) => !usedSlots[k]);
        if (sl == null) sl = idx;
      }
      usedSlots[sl] = true;
      const alpha = clamp(1.3 - pp.t / pp.life, 0, 1);
      const sc = Math.min(1.65, pp.scale || 1.42);
      const textW = Math.min(320, Math.max(88, pp.text.length * (6.0 * sc) + 22));
      const minX = 248 + textW / 2;
      const maxX = W - 238 - textW / 2;
      const sx = minX < maxX ? clamp(pp.screenX != null ? pp.screenX : (pp.x - camX), minX, maxX) : W / 2;
      const drift = Math.min(5, (pp.t || 0) * 6);
      const sy = laneYs[sl] - drift;
      const pillH = Math.max(22, 8.5 * sc + 8);

      ctx.save();
      ctx.globalAlpha = alpha;
      rr(sx - textW / 2, sy - 4, textW, pillH, 7);
      ctx.fillStyle = 'rgba(5,9,20,0.92)';
      ctx.fill();
      ctx.strokeStyle = pp.color || '#fde047';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ptextFit(pp.text, sx, sy + 1, textW - 14, sc, pp.color || '#fde047', 'center', true);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  /* ------------------------------------------------------------------------
     v9.0 STORY MODE SCREENS, DINO TOWER MAP, RUN HISTORY & SHADERS
     ------------------------------------------------------------------------ */

  function storyMapLayout() {
    const nodes = R.STORY_NODES || [];
    const chs = R.STORY_CHAPTERS || [];
    const tabs = chs.map((c, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      return { idx: idx, x: 28 + col * 230, y: 78 + row * 32, w: 220, h: 28 };
    });
    return { nodes: nodes, tabs: tabs };
  }

  // STORY MODE — 8-Chapter World Map. Chapter tabs keep nodes readable on a phone.
  function drawStoryMap() {
    const Wd = R.World;
    const nodes = R.STORY_NODES || [];
    const chs = R.STORY_CHAPTERS || [];
    const prog = R.StoryProgress ? R.StoryProgress.load() : { unlockedNode: 0, clearedNodes: [], clearedIds: [] };
    const sel = clamp(Wd.storyNodeIdx != null ? Wd.storyNodeIdx : (Wd.storyMapSel || 0), 0, Math.max(0, nodes.length - 1));
    const curNode = nodes[sel] || nodes[0];
    if (curNode && Wd.storyMapChapter !== curNode.chapterIdx) Wd.storyMapChapter = curNode.chapterIdx;
    const chSel = clamp(Wd.storyMapChapter || 0, 0, Math.max(0, chs.length - 1));
    const curCh = chs[chSel] || chs[0];
    const curSt = R.STAGES[curNode ? curNode.stageIdx : 0] || R.STAGES[0];
    const unlocked = sel <= (prog.unlockedNode || 0);
    const cleared = R.StoryProgress ? R.StoryProgress.isCleared(sel) : false;
    const slotNum = R.SaveManager ? R.SaveManager.getActiveSlot() : 1;
    const clearedCount = prog.clearedIds ? prog.clearedIds.length : (prog.clearedNodes || []).length;
    const layout = storyMapLayout();

    rect(0, 0, W, H, '#060c1a');
    ctx.strokeStyle = 'rgba(56,189,248,0.1)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 36) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 36) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    rr(24, 12, W - 48, 58, 12);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = curCh ? (curCh.accent || '#fde047') : '#fde047';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ptextFit('STORY MODE · KING REX AND THE COLLARS', W / 2, 20, W - 100, 1.85, '#fde047', 'center');
    ptextFit('PROGRESS: ' + clearedCount + '/' + nodes.length + ' · SLOT ' + slotNum + ' · ' + (R.HEROES[Wd.heroIdx] ? R.HEROES[Wd.heroIdx].name : 'ROOK'), W / 2, 46, W - 100, 1.12, '#38bdf8', 'center');

    layout.tabs.forEach((tab) => {
      const c = chs[tab.idx];
      const col = (c && c.accent) || '#38bdf8';
      const active = tab.idx === chSel;
      rr(tab.x, tab.y, tab.w, tab.h, 6);
      ctx.fillStyle = active ? 'rgba(30,58,138,0.92)' : 'rgba(15,23,42,0.82)';
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = active ? 2.2 : 1.2;
      ctx.stroke();
      const shortTitle = String((c && c.title) || '').replace(/^CHAPTER \d+:\s*/, '');
      ptextFit('CH ' + ((c && c.num) || tab.idx + 1) + ' ' + shortTitle, tab.x + tab.w / 2, tab.y + 7, tab.w - 12, 0.92, col, 'center');
    });

    const chapterNodes = nodes.map((n, i) => ({ n: n, i: i })).filter((row) => row.n.chapterIdx === chSel);
    const count = Math.max(1, chapterNodes.length);
    chapterNodes.forEach((row, k) => {
      const n = row.n;
      const i = row.i;
      const nx = 90 + (k * (780 / Math.max(1, count - 1 || 1)));
      const ny = 230 + (k % 2 === 0 ? 0 : 36);
      n._mx = count === 1 ? W / 2 : nx;
      n._my = ny;
      if (k > 0) {
        const prev = chapterNodes[k - 1].n;
        ctx.strokeStyle = i <= (prog.unlockedNode || 0) ? '#4ade80' : '#334155';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(prev._mx, prev._my);
        ctx.lineTo(n._mx, n._my);
        ctx.stroke();
      }
      const isUnl = i <= (prog.unlockedNode || 0);
      const isClr = R.StoryProgress ? R.StoryProgress.isCleared(i) : false;
      const isSel = i === sel;
      const col = (curCh && curCh.accent) || n.accent || '#38bdf8';
      const rad = isSel ? 20 + Math.sin(Wd.time * 10) * 2 : 15;
      ocirc(n._mx, n._my, rad, isSel ? '#fde047' : isClr ? '#22c55e' : isUnl ? col : '#1e293b', isSel ? '#ef4444' : '#ffffff');
      ptext(isClr ? 'OK' : String(i + 1), n._mx, n._my - 6, 1.15, isSel || isClr || isUnl ? '#090d16' : '#64748b', 'center', false);
      ptextFit(n.label, n._mx, n._my + 22, 92, 0.95, isSel ? '#fde047' : isUnl ? '#e2e8f0' : '#475569', 'center');
    });

    rr(24, 368, W - 48, 156, 12);
    ctx.fillStyle = 'rgba(15,23,42,0.95)';
    ctx.fill();
    ctx.strokeStyle = unlocked ? '#fde047' : '#ef4444';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (curNode) {
      const chAccent = (curCh && curCh.accent) || '#fde047';
      ptextFit((curCh ? curCh.title : 'CHAPTER') + ' — ' + curNode.label, 40, 380, 880, 1.32, chAccent);
      ptextFit((curNode.brief || curSt.subtitle) + (cleared ? '  [CLEARED]' : unlocked ? '  [AVAILABLE]' : '  [LOCKED]'), 40, 406, 880, 1.08, unlocked ? '#e2e8f0' : '#f87171');
      ptextFit('ARROWS: NODE · UP/DOWN: CHAPTER · A ARCHIVE · G SHOP · ENTER LAUNCH', 40, 430, 880, 0.98, '#94a3b8');
    }

    rr(40, 468, 150, 42, 9);
    ctx.fillStyle = '#7c3aed';
    ctx.fill();
    ctx.strokeStyle = '#ddd6fe';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptextFit('ARCHIVE', 115, 481, 136, 1.35, '#ffffff', 'center', false);

    rr(206, 468, 120, 42, 9);
    ctx.fillStyle = '#15803d';
    ctx.fill();
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptextFit('SHOP', 266, 481, 108, 1.4, '#ffffff', 'center', false);

    rr(342, 468, 160, 42, 9);
    ctx.fillStyle = unlocked ? '#16a34a' : '#334155';
    ctx.fill();
    ctx.strokeStyle = unlocked ? '#bbf7d0' : '#64748b';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptextFit(unlocked ? 'LAUNCH >' : 'LOCKED', 422, 481, 148, 1.4, '#ffffff', 'center', false);

    rr(518, 468, 120, 42, 9);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptextFit('BACK', 578, 481, 108, 1.35, '#ffffff', 'center', false);
  }

  // STORY MODE — Chapter Intro Splash Card (Skippable!)
  function drawChapterIntro() {
    const Wd = R.World;
    const ci = Wd.chapterIntro || { chapterIdx: 0, panelIdx: 0 };
    const ch = (R.STORY_CHAPTERS && R.STORY_CHAPTERS[ci.chapterIdx]) || (R.STORY_CHAPTERS && R.STORY_CHAPTERS[0]);
    if (!ch) return;
    const accent = ch.accent || '#fde047';
    const panels = ci.panels || ch.introPanels || [];
    const pIdx = clamp(ci.panelIdx || 0, 0, Math.max(0, panels.length - 1));
    const pan = panels[pIdx];

    drawDowntownBG(Wd.time * 24, Wd.time, 0.55);
    rect(0, 0, W, H, 'rgba(4,7,18,0.84)');

    rr(68, 66, W - 136, 378, 16);
    ctx.fillStyle = 'rgba(11,18,36,0.96)';
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.stroke();

    ptext('CHAPTER ' + ch.num + ' OF ' + ((R.STORY_CHAPTERS && R.STORY_CHAPTERS.length) || 8) + '  ·  PANEL ' + (pIdx + 1) + ' / ' + Math.max(1, panels.length), W / 2, 90, 1.55, '#94a3b8', 'center');
    ptextFit(ch.title, W / 2, 126, W - 180, 3.0, accent, 'center');
    ptextFit(ch.subtitle, W / 2, 174, W - 180, 1.45, '#38bdf8', 'center');
    rect(W / 2 - 220, 206, 440, 3, accent);

    if (pan) {
      ptextFit(pan.speaker || ch.villain || 'TRANSMISSION', W / 2, 224, W - 200, 1.65, pan.color || '#fde047', 'center');
      const words = String(pan.text || '').split(' ');
      let line = '';
      let ly = 264;
      words.forEach((w) => {
        if ((line + ' ' + w).length > 42) {
          ptextFit(line.trim(), W / 2, ly, W - 190, 1.45, '#ffffff', 'center');
          line = w;
          ly += 32;
        } else line += ' ' + w;
      });
      if (line.trim()) ptextFit(line.trim(), W / 2, ly, W - 190, 1.45, '#ffffff', 'center');
    }

    rr(88, 392, 200, 40, 9);
    ctx.fillStyle = pIdx > 0 ? '#334155' : '#1e293b';
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptextFit('< PREV', 188, 404, 180, 1.35, pIdx > 0 ? '#ffffff' : '#64748b', 'center', false);

    rr(300, 392, 220, 40, 9);
    ctx.fillStyle = '#16a34a';
    ctx.fill();
    ctx.strokeStyle = '#bbf7d0';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptextFit(pIdx + 1 < panels.length ? 'NEXT >' : 'CONTINUE >', 410, 404, 200, 1.35, '#ffffff', 'center', false);

    rr(532, 392, 200, 40, 9);
    ctx.fillStyle = '#475569';
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptextFit('SKIP', 632, 404, 180, 1.35, '#ffffff', 'center', false);
  }

  // STORY MODE — Comic-Panel Dialogue Cutscene (Hero Intro, Pre-Boss, Post-Boss — Skippable!)
  function drawStoryDialogue() {
    const Wd = R.World;
    const dlg = Wd.storyDialog;
    const panels = (dlg && dlg.panels) || Wd.storyDialogPanels || [];
    const idx = clamp((dlg ? dlg.idx : Wd.storyDialogIdx) || 0, 0, Math.max(0, panels.length - 1));
    const pan = panels[idx] || { speaker: 'ROOK', color: '#fde047', text: '...' };

    rect(0, 0, W, H, '#060a16');
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Comic Halftone Speed Lines
    ctx.save();
    ctx.strokeStyle = 'rgba(253,224,71,0.08)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 42);
      ctx.lineTo(W, i * 42 - 90);
      ctx.stroke();
    }
    ctx.restore();

    // Comic Panel Frame
    rr(64, 52, W - 128, 360, 16);
    ctx.fillStyle = 'rgba(9,13,26,0.96)';
    ctx.fill();
    ctx.strokeStyle = pan.color || '#fde047';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Portrait Badge + Speaker-Accurate Animated Sprite (Hero OR Villain!)
    const heroById = dlg && dlg.heroId ? R.HEROES.find((h) => h.id === dlg.heroId) : null;
    const spk = String(pan.speaker || '').toUpperCase();
    const heroBySpeaker = R.HEROES.find((h) => spk === h.name || spk.indexOf(h.name + ' ') === 0);
    const hero = heroBySpeaker || heroById || (Wd.player && Wd.player.hero) || R.HEROES[Wd.heroIdx] || R.HEROES[0];
    rr(90, 96, 178, 224, 12);
    ctx.fillStyle = 'rgba(30,41,59,0.9)';
    ctx.fill();
    ctx.strokeStyle = pan.color || '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.rect(92, 98, 174, 220);
    ctx.clip();
    ctx.translate(179, 272);
    shadow(0, 6, 28, 0.45);
    if (spk.includes('FESSENDEN') && R.Sprites && R.Sprites.drawFessenden) {
      ctx.scale(1.15, 1.15);
      R.Sprites.drawFessenden(ctx, { type: 'boss_fessenden', def: R.ENEMY_TYPES.boss_fessenden, anim: Wd.time * 4, state: 'idle', flash: 0, mutated: false }, ptext);
    } else if (spk.includes('VICE')) {
      drawFighterBody(R.ENEMY_TYPES.boss_vice.colors, { enemyType: 'boss_vice', anim: Wd.time * 4, state: 'idle', isBoss: true, scale: 1.32, flash: 0 });
    } else if (spk.includes('CONDUCTOR')) {
      drawFighterBody(R.ENEMY_TYPES.boss_conductor.colors, { enemyType: 'boss_conductor', anim: Wd.time * 4, state: 'idle', isBoss: true, scale: 1.32, flash: 0 });
    } else if (spk.includes('TITAN')) {
      ctx.scale(-0.62, 0.62);
      drawDinosaur({ type: 'boss_apex', def: R.ENEMY_TYPES.boss_apex, anim: Wd.time * 4, state: 'approach', flash: 0 });
    } else if (spk.includes('APEX')) {
      ctx.scale(-0.64, 0.64);
      drawDinosaur({ type: 'boss_apex', def: R.ENEMY_TYPES.boss_apex, anim: Wd.time * 4, state: 'approach', flash: 0 });
    } else if (spk.includes('REX')) {
      ctx.scale(-0.64, 0.64);
      drawDinosaur({ type: 'boss_rex', def: R.ENEMY_TYPES.boss_rex, anim: Wd.time * 4, state: 'approach', flash: 0 });
    } else {
      const pal = R.getHeroPalette ? R.getHeroPalette(hero, Wd.skinIdx || 0) : hero.palette;
      if (R.V14 && R.V14.portraits && R.V14.portraits.drawPortraitBox) {
        ctx.translate(-179, -272);
        R.V14.portraits.drawPortraitBox(ctx, 94, 100, 170, 216, hero, pal, 'idle', pan.color || '#38bdf8');
      } else {
        drawFighterBody(pal, { heroId: hero.id, anim: Wd.time * 4, state: 'idle', isHero: true, scale: 1.45, flash: 0 });
      }
    }
    ctx.restore();

    const headerTxt = (dlg && dlg.headline ? dlg.headline + ' · ' : 'STORY CUTSCENE · ') + 'PANEL ' + (idx + 1) + ' / ' + Math.max(1, panels.length);
    ptextFit(headerTxt, 296, 76, 560, 1.25, '#94a3b8');
    ptextFit(pan.speaker || 'TRANSMISSION', 296, 114, 560, 2.35, pan.color || '#fde047');
    if (pan.comp === 'radio') ptextFit('RADIO', 296, 148, 200, 1.05, '#38bdf8');
    if (pan.comp === 'wide') ptextFit('WIDE SHOT', 296, 148, 200, 1.05, '#94a3b8');
    if (pan.comp === 'close') ptextFit('CLOSE', 296, 148, 200, 1.05, '#94a3b8');

    const words = String(pan.text || '').split(' ');
    let line = '';
    let ly = pan.comp && pan.comp !== 'panel' ? 176 : 168;
    words.forEach((w) => {
      if ((line + ' ' + w).length > 34) {
        ptextFit(line.trim(), 296, ly, 566, 1.5, '#ffffff');
        line = w;
        ly += 32;
      } else line += ' ' + w;
    });
    if (line.trim()) ptextFit(line.trim(), 296, ly, 566, 1.5, '#ffffff');

    rr(64, 434, 200, 42, 10);
    ctx.fillStyle = idx > 0 ? '#334155' : '#1e293b';
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('< PREV', 164, 448, 1.5, idx > 0 ? '#ffffff' : '#64748b', 'center', false);

    rr(280, 434, 240, 42, 10);
    ctx.fillStyle = '#16a34a';
    ctx.fill();
    ctx.strokeStyle = '#bbf7d0';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext(idx + 1 < panels.length ? 'NEXT PANEL >' : 'CONTINUE >', 400, 448, 1.55, '#ffffff', 'center', false);

    rr(536, 434, 220, 42, 10);
    ctx.fillStyle = '#475569';
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('SKIP [ESC]', 646, 448, 1.55, '#ffffff', 'center', false);
  }

  function drawStoryChoice() {
    const Wd = R.World;
    const ch = Wd.storyChoice && Wd.storyChoice.choice;
    rect(0, 0, W, H, '#070b16');
    rr(48, 48, W - 96, H - 96, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.stroke();
    ptext('A CHOICE THAT STAYS', W / 2, 78, 2.1, '#fde047', 'center');
    ptextFit((ch && ch.prompt) || 'PICK A PATH', W / 2, 128, W - 160, 1.45, '#e2e8f0', 'center');

    rr(80, 190, 380, 180, 14);
    ctx.fillStyle = '#14532d';
    ctx.fill();
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ptextFit((ch && ch.a && ch.a.label) || 'OPTION A', 270, 240, 340, 1.55, '#ffffff', 'center');
    ptextFit((ch && ch.a && ch.a.hint) || '', 270, 286, 340, 1.15, '#bbf7d0', 'center');
    ptext('LEFT / TAP', 270, 330, 1.15, '#dcfce7', 'center');

    rr(500, 190, 380, 180, 14);
    ctx.fillStyle = '#1e3a8a';
    ctx.fill();
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ptextFit((ch && ch.b && ch.b.label) || 'OPTION B', 690, 240, 340, 1.55, '#ffffff', 'center');
    ptextFit((ch && ch.b && ch.b.hint) || '', 690, 286, 340, 1.15, '#bfdbfe', 'center');
    ptext('RIGHT / TAP', 690, 330, 1.15, '#dbeafe', 'center');
  }

  function drawStoryArchive() {
    const Wd = R.World;
    const list = R.StoryCampaign ? R.StoryCampaign.archiveList() : [];
    const sel = clamp(Wd.storyArchiveSel || 0, 0, Math.max(0, list.length - 1));
    const pageSize = 8;
    const page = Math.floor(sel / pageSize);
    const pages = Math.max(1, Math.ceil(list.length / pageSize));
    rect(0, 0, W, H, '#070b16');
    rr(28, 18, W - 56, H - 36, 14);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 3;
    ctx.stroke();
    ptext('STORY SCENE ARCHIVE', W / 2, 36, 2.2, '#fde047', 'center');
    ptextFit(list.length ? list.length + ' UNLOCKED SCENES · LOCKED SCENES STAY HIDDEN' : 'NO SCENES YET. PLAY STORY MODE TO UNLOCK.', W / 2, 68, W - 120, 1.15, '#c4b5fd', 'center');

    const start = page * pageSize;
    for (let i = 0; i < pageSize; i++) {
      const item = list[start + i];
      const y = 100 + i * 42;
      rr(56, y, W - 112, 38, 8);
      const active = item && start + i === sel;
      ctx.fillStyle = active ? '#4c1d95' : 'rgba(30,41,59,0.9)';
      ctx.fill();
      ctx.strokeStyle = active ? '#fde047' : '#475569';
      ctx.lineWidth = active ? 2.2 : 1.2;
      ctx.stroke();
      if (item) ptextFit(item.title, 76, y + 10, W - 160, 1.25, active ? '#fde047' : '#e2e8f0');
    }

    ptextFit('PAGE ' + (page + 1) + '/' + pages + ' · ENTER REPLAY · ESC BACK', W / 2, 448, W - 120, 1.15, '#94a3b8', 'center');
    rr(56, 478, 160, 36, 8);
    ctx.fillStyle = '#334155';
    ctx.fill();
    ptext('< PAGE', 136, 488, 1.25, '#ffffff', 'center', false);
    rr(744, 478, 160, 36, 8);
    ctx.fillStyle = '#334155';
    ctx.fill();
    ptext('PAGE >', 824, 488, 1.25, '#ffffff', 'center', false);
    rr(400, 478, 160, 36, 8);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ptext('BACK', 480, 488, 1.25, '#ffffff', 'center', false);
  }

  function drawCustomRun() {
    const Wd = R.World;
    const draft = (R.CustomRun && R.CustomRun.draft) || { stages: [], sel: 0 };
    rect(0, 0, W, H, '#070b16');
    rr(28, 16, W - 56, H - 32, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 3;
    ctx.stroke();
    ptext('CUSTOM RUN BUILDER', W / 2, 28, 2.6, '#fde047', 'center');
    ptextFit('TOGGLE STAGES · BOSSES · MODIFIERS · SAVE PRESET · START', W / 2, 58, W - 80, 1.15, '#94a3b8', 'center');
    R.STAGES.forEach((st, i) => {
      const col = i % 7;
      const row = Math.floor(i / 7);
      const x = 48 + col * 126;
      const y = 84 + row * 52;
      const on = draft.stages.indexOf(i) >= 0;
      const sel = (Wd.customSel || 0) === i;
      rr(x, y, 118, 44, 8);
      ctx.fillStyle = on ? 'rgba(30,58,138,0.92)' : 'rgba(30,41,59,0.8)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : on ? '#38bdf8' : '#475569';
      ctx.lineWidth = sel ? 2.4 : 1.4;
      ctx.stroke();
      ptextFit(st.code || ('ST ' + (i + 1)), x + 59, y + 8, 108, 1.05, on ? '#fde047' : '#cbd5e1', 'center');
      ptextFit(st.title || '', x + 59, y + 24, 108, 0.85, '#94a3b8', 'center');
    });
    const mods = [
      ['BOSSES ONLY', draft.bossesOnly ? 'ON' : 'OFF'],
      ['TURBO 1.5X', draft.turbo ? 'ON' : 'OFF'],
      ['NG+ REMIX', draft.ngPlus ? 'ON' : 'OFF'],
      ['STAGE REMIX', String(draft.remix || 0)],
      ['DIFFICULTY', String(draft.diffIdx == null ? 1 : draft.diffIdx)]
    ];
    mods.forEach((m, i) => {
      const x = 48 + i * 176;
      rr(x, 200, 168, 36, 8);
      ctx.fillStyle = 'rgba(30,41,59,0.88)';
      ctx.fill();
      ctx.strokeStyle = '#f472b6';
      ctx.stroke();
      ptextFit(m[0] + ' ' + m[1], x + 84, 210, 156, 1.0, '#f9a8d4', 'center');
    });
    const bossList = (R.DojoTools && R.DojoTools.bosses) || [];
    bossList.forEach((b, i) => {
      const col = i % 6;
      const row = Math.floor(i / 6);
      const x = 48 + col * 148;
      const y = 248 + row * 36;
      const on = (draft.bosses || []).indexOf(b.type) >= 0;
      rr(x, y, 140, 30, 6);
      ctx.fillStyle = on ? 'rgba(127,29,29,0.92)' : 'rgba(30,41,59,0.8)';
      ctx.fill();
      ctx.strokeStyle = on ? '#f87171' : '#475569';
      ctx.stroke();
      ptextFit(b.name, x + 70, y + 8, 128, 0.85, on ? '#fecaca' : '#cbd5e1', 'center');
    });
    const presets = R.CustomRun ? R.CustomRun.loadPresets() : [];
    const presetIdx = draft.presetIdx || 0;
    ptextFit('PRESET ' + (presets.length ? presetIdx + 1 : 0) + '/' + presets.length + ': ' + ((presets[presetIdx] && presets[presetIdx].name) || 'NONE') + ' · TAP TO CYCLE', W / 2, 328, W - 90, 1.05, '#67e8f9', 'center');
    const actions = ['SAVE PRESET', 'LOAD PRESET', 'START RUN', 'BACK'];
    actions.forEach((label, i) => {
      const x = 70 + i * 220;
      rr(x, 470, 200, 40, 8);
      ctx.fillStyle = i === 2 ? '#166534' : '#1e3a8a';
      ctx.fill();
      ptext(label, x + 100, 482, 1.25, '#ffffff', 'center');
    });
    ptextFit('ARROWS MOVE · ENTER TOGGLE/CONFIRM · S SAVE · L LOAD · ESC BACK', W / 2, 430, W - 80, 1.05, '#94a3b8', 'center');
  }

  // #18 ROGUELIKE DINO TOWER — 10-Floor Branching Room Picker!
  function drawTowerMap() {
    const Wd = R.World;
    const tw = Wd.tower || { floor: 1, maxFloor: 10, choices: [], sel: 0, buffs: [] };
    rect(0, 0, W, H, '#080b18');
    rr(34, 18, W - 68, H - 36, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('ROGUELIKE DINO TOWER · FLOOR ' + tw.floor + ' / ' + (tw.maxFloor || 10), W / 2, 32, 2.7, '#fde047', 'center');
    const bestFloor = R.TowerBest ? R.TowerBest.load() : 0;
    const p = Wd.player;
    ptextFit('HP: ' + Math.ceil(p ? p.hp : 100) + '/' + (p ? p.maxHp : 100) + '  ·  GOLD: ' + Wd.gold + 'G  ·  BEST F' + bestFloor + '  ·  PICK ROOM', W / 2, 72, W - 100, 1.3, '#38bdf8', 'center');

    // Floor Progress Bar (1..10)
    for (let f = 1; f <= 10; f++) {
      const fx = 110 + (f - 1) * 78;
      const done = f < tw.floor;
      const cur = f === tw.floor;
      rr(fx, 102, 62, 22, 5);
      ctx.fillStyle = cur ? '#f97316' : done ? '#16a34a' : '#1e293b';
      ctx.fill();
      ctx.strokeStyle = cur ? '#fde047' : '#475569';
      ctx.lineWidth = cur ? 2 : 1;
      ctx.stroke();
      ptext(f === 10 ? 'BOSS' : 'F' + f, fx + 31, 108, 1.05, cur || done ? '#ffffff' : '#64748b', 'center', false);
    }

    const choices = tw.choices || [];
    const cardW = 248;
    const gap = 22;
    const startX = (W - (cardW * choices.length + gap * Math.max(0, choices.length - 1))) / 2;

    choices.forEach((rm, i) => {
      const bx = startX + i * (cardW + gap);
      const by = 152;
      const sel = i === (tw.sel || 0);
      rr(bx, by, cardW, 248, 14);
      ctx.fillStyle = sel ? 'rgba(30,58,138,0.94)' : 'rgba(30,41,59,0.84)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : (rm.color || '#38bdf8');
      ctx.lineWidth = sel ? 4 : 2;
      ctx.stroke();

      ocirc(bx + cardW / 2, by + 56, 28, rm.color || '#38bdf8', sel ? '#fde047' : '#090d16');
      ptextFit(rm.icon || '!', bx + cardW / 2, by + 46, 44, 1.8, '#090d16', 'center', false);
      ptextFit(rm.name, bx + cardW / 2, by + 104, cardW - 22, 1.55, sel ? '#fde047' : (rm.color || '#ffffff'), 'center');
      ptextFit(rm.desc, bx + cardW / 2, by + 144, cardW - 24, 1.12, '#e2e8f0', 'center');

      rr(bx + 36, by + 194, cardW - 72, 34, 8);
      ctx.fillStyle = sel ? '#16a34a' : '#334155';
      ctx.fill();
      ptextFit(sel ? '[ENTER] GO' : 'SELECT', bx + cardW / 2, by + 204, cardW - 84, 1.3, '#ffffff', 'center', false);
    });

    ptextFit('LEFT/RIGHT OR CLICK A ROOM · ENTER TO ASCEND · ESC TO EXIT TOWER', W / 2, 434, W - 80, 1.18, '#94a3b8', 'center');
    rr(W / 2 - 96, 456, 192, 34, 8);
    ctx.fillStyle = '#dc2626';
    ctx.fill();
    ptext('ABANDON RUN', W / 2, 467, 1.25, '#ffffff', 'center', false);
  }

  // #30 RUN HISTORY LOG SCREEN — Last 10 Runs!
  function drawRunHistory() {
    const runs = R.RunHistory ? R.RunHistory.load() : [];
    rect(0, 0, W, H, '#070b16');
    rr(34, 16, W - 68, H - 32, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('RUN HISTORY LOG (LAST 10 RUNS)', W / 2, 28, 2.7, '#fde047', 'center');

    // Column Header
    rr(54, 68, W - 108, 28, 6);
    ctx.fillStyle = 'rgba(30,41,59,0.92)';
    ctx.fill();
    ptext('#', 72, 77, 1.1, '#94a3b8');
    ptext('HERO', 112, 77, 1.1, '#fde047');
    ptext('MODE', 240, 77, 1.1, '#38bdf8');
    ptext('SCORE', 430, 77, 1.1, '#ffffff');
    ptext('GRADE', 575, 77, 1.1, '#4ade80');
    ptext('TIME', 670, 77, 1.1, '#c084fc');
    ptext('RESULT', 785, 77, 1.1, '#fb923c');

    if (runs.length === 0) {
      ptext('NO COMPLETED RUNS YET — FINISH A RUN TO RECORD IT HERE!', W / 2, 240, 1.45, '#94a3b8', 'center');
    } else {
      runs.slice(0, 10).forEach((r, idx) => {
        const y = 104 + idx * 33;
        rr(54, y, W - 108, 28, 6);
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(15,23,42,0.85)' : 'rgba(30,41,59,0.65)';
        ctx.fill();
        ctx.strokeStyle = r.victory ? 'rgba(74,222,128,0.45)' : 'rgba(148,163,184,0.25)';
        ctx.lineWidth = 1;
        ctx.stroke();
        const mins = Math.floor((r.timeSec || 0) / 60);
        const secs = String((r.timeSec || 0) % 60).padStart(2, '0');
        ptext(String(idx + 1), 72, y + 8, 1.1, '#94a3b8');
        ptextFit(r.hero || 'ROOK', 112, y + 8, 118, 1.15, '#fde047');
        ptextFit(r.mode || 'ARCADE', 240, y + 8, 180, 1.1, '#38bdf8');
        ptext(String(r.score || 0).padStart(7, '0'), 430, y + 8, 1.15, '#ffffff');
        ptext(r.grade || 'C', 588, y + 8, 1.25, r.grade === 'S' ? '#fde047' : r.grade === 'A' ? '#4ade80' : '#cbd5e1');
        ptext(mins + ':' + secs, 670, y + 8, 1.1, '#c084fc');
        ptextFit(r.victory ? 'VICTORY' : 'KO', 785, y + 8, 105, 1.12, r.victory ? '#4ade80' : '#f87171');
      });
    }

    rr(W / 2 - 96, 446, 192, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', W / 2, 459, 2.0, '#ffffff', 'center', false);
  }

  // #12 Danger Zone Red Heartbeat Edge Vignette (<20% HP!)
  function drawDangerZoneVignette() {
    const Wd = R.World;
    const p = Wd.player;
    if (!p || Wd.state !== 'playing') return;
    if (p.hp <= 0 || p.hp > p.maxHp * 0.2) return;
    const pulse = 0.22 + 0.18 * Math.abs(Math.sin(Wd.time * 6.5));
    ctx.save();
    ctx.strokeStyle = 'rgba(220,38,38,' + pulse.toFixed(2) + ')';
    ctx.lineWidth = 26;
    ctx.strokeRect(0, 0, W, H);
    ctx.restore();
  }

  // #26 Shader Presets Canvas Post-Process Overlay (CPS-2 Crisp / CRT Scanline / Synthwave Neon!)
  function drawShaderOverlay() {
    const shader = (R.Settings && R.Settings.data && R.Settings.data.shader) || 'cps2';
    if (shader === 'crt') {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      for (let y = 0; y < H; y += 3) {
        ctx.fillRect(0, y, W, 1);
      }
      ctx.restore();
    } else if (shader === 'synthwave') {
      ctx.save();
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, 'rgba(236,72,153,0.12)');
      grad.addColorStop(0.5, 'rgba(56,189,248,0.04)');
      grad.addColorStop(1, 'rgba(139,92,246,0.14)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------------
     MAIN FRAME RENDER (v9.1.0 STORY & TITAN HOTFIX)
     ------------------------------------------------------------------------ */
  function render(photoClean) {
    const Wd = R.World;
    // Hard transform & alpha reset every frame so a caught error can NEVER leak an offset skyline!
    const dpr = ctx && ctx.canvas && ctx.canvas.width ? ctx.canvas.width / W : 1;
    if (ctx && ctx.setTransform) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.save();

    if (Wd.shake > 0.2 && !Wd.photoMode) {
      ctx.translate((Math.random() * 2 - 1) * Wd.shake, (Math.random() * 2 - 1) * Wd.shake * 0.65);
    }

    if (Wd.replayPlay) {
      drawInstantReplay();
      ctx.restore();
      return;
    }

    if (Wd.state === 'title') {
      drawTitle();
    } else if (Wd.state === 'extrasHub') {
      drawExtrasHub();
    } else if (Wd.state === 'stageSelect') {
      drawStageSelect();
    } else if (Wd.state === 'select') {
      drawCharSelect();
    } else if (Wd.state === 'modeGrid') {
      drawModeGrid();
    } else if (Wd.state === 'storyMap') {
      drawStoryMap();
    } else if (Wd.state === 'chapterIntro') {
      drawChapterIntro();
    } else if (Wd.state === 'storyDialogue') {
      drawStoryDialogue();
    } else if (Wd.state === 'storyChoice') {
      drawStoryChoice();
    } else if (Wd.state === 'storyArchive') {
      drawStoryArchive();
    } else if (Wd.state === 'towerMap') {
      drawTowerMap();
    } else if (Wd.state === 'runHistory') {
      drawRunHistory();
    } else if (Wd.state === 'profile') {
      drawProfileScreen();
    } else if (Wd.state === 'saveSlots') {
      drawSaveSlotsScreen();
    } else if (Wd.state === 'endings') {
      drawEndingGallery();
    } else if (Wd.state === 'storyIntro') {
      drawStoryIntro();
    } else if (Wd.state === 'worldMap') {
      drawWorldMap();
    } else if (Wd.state === 'shop') {
      drawShop();
    } else if (Wd.state === 'nameEntry') {
      drawNameEntry();
    } else if (Wd.state === 'moves') {
      drawMoveList();
    } else if (Wd.state === 'medals') {
      drawMedals();
    } else if (Wd.state === 'challenges') {
      drawChallengesHub();
    } else if (Wd.state === 'skills') {
      drawSkillTree();
    } else if (Wd.state === 'charms') {
      drawCharms();
    } else if (Wd.state === 'palette') {
      drawPaletteEditor();
    } else if (Wd.state === 'codex') {
      drawCodex();
    } else if (Wd.state === 'jukebox') {
      drawJukebox();
    } else if (Wd.state === 'stats') {
      drawStats();
    } else if (Wd.state === 'settings') {
      drawSettings();
    } else if (Wd.state === 'customRun') {
      drawCustomRun();
    } else {
      const st = R.STAGES[Wd.stageIdx] || R.STAGES[0];
      const camX = st.mode === 'cadillac' || st.mode === 'raptorChase' ? 0 : Wd.camX;
      const isMirrored = Wd.stageRemixIdx === 2 && st.mode !== 'cadillac' && st.mode !== 'raptorChase';

      ctx.save();
      if (Wd.photoMode) {
        const pz = Wd.photoZoom || 1;
        const px = Wd.photoPanX || 0;
        const py = Wd.photoPanY || 0;
        ctx.translate(W / 2 + px, H / 2 + py);
        ctx.scale(pz, pz);
        ctx.translate(-W / 2, -H / 2);
      }
      // #24 Dynamic Camera Micro-Zoom around dramatic focus point!
      if ((Wd.camZoom || 1) > 1.002 && !Wd.photoMode) {
        const z = Wd.camZoom;
        const zx = clamp(Wd.camZoomX || W / 2, 180, W - 180);
        const zy = clamp(Wd.camZoomY || H / 2, 120, H - 120);
        ctx.translate(zx, zy);
        ctx.scale(z, z);
        ctx.translate(-zx, -zy);
      }
      if (isMirrored) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }

      syncLazyParallaxStage(st.theme + '_' + Wd.stageIdx);
      if (st.theme === 'downtown') drawDowntownBG(camX, Wd.time, Wd.dayProgress);
      else if (st.theme === 'highway') drawHighwayBG(Wd.roadDist, Wd.time);
      else if (st.theme === 'train') drawTrainBG(camX, Wd.trainScroll, Wd.time);
      else if (st.theme === 'volcano') drawVolcanoBG(camX, Wd.time);
      else if (st.theme === 'zoo') drawZooBG(camX, Wd.time);
      else if (st.theme === 'dockyards') drawDockyardsBG(camX, Wd.time);
      else if (st.theme === 'quarry') drawQuarryBG(camX, Wd.time);
      else if (st.theme === 'substation') drawSubstationBG(camX, Wd.time);
      else if (st.theme === 'museum') drawMuseumBG(camX, Wd.time, Wd.alarmActive);
      else if (st.theme === 'sewer') drawSewerBG(camX, Wd.time, Wd.floodLevel);
      else if (st.theme === 'sky') drawSkyBG(camX, Wd.time, Wd.windForce);
      else if (st.theme === 'orbital') drawOrbitalBG(camX, Wd.time);
      else drawJungleBG(st.mode === 'raptorChase' ? Wd.raptorChase.dist : camX, Wd.time, Wd.lightning, Wd.lightningX);

      if (Wd.bossArenaPhase > 0 && !Wd.photoMode) {
        const pulse = 0.5 + 0.5 * Math.sin(Wd.time * (Wd.bossArenaPhase === 2 ? 8 : 4));
        ctx.save();
        ctx.globalAlpha = (Wd.bossArenaPhase === 2 ? 0.11 : 0.055) + pulse * 0.035;
        rect(0, 0, W, H, Wd.bossArenaPhase === 2 ? '#ef4444' : '#f59e0b');
        ctx.globalAlpha = 0.45 + pulse * 0.3;
        for (let i = 0; i < 6; i++) {
          const x = 72 + i * 164;
          rect(x, H - 92 - (i % 2) * 14, 6, 70 + (i % 2) * 14, Wd.bossArenaPhase === 2 ? '#fb7185' : '#fbbf24');
          rect(x - 8, H - 94 - (i % 2) * 14, 22, 4, '#fef3c7');
        }
        ctx.restore();
      }

      if (R.V14 && R.V14.lighting && R.V14.lighting.drawStageDepthAndLight) {
        R.V14.lighting.drawStageDepthAndLight(ctx, camX, Wd.time, st.theme, W, H, Z_MIN, Z_MAX);
      }
      // #40 Background World Events (Dino Stampede / Police Chase / Fireworks!)
      drawWorldEvents(Wd.time);

      if (st.mode === 'cadillac') {
        const list = [];
        if (Wd.chaseRex && Wd.chaseRex.x > -90 && R.Sprites) {
          list.push({ z: Wd.chaseRex.z, draw: () => R.Sprites.drawChaseRex(ctx, Wd.chaseRex.x, Wd.chaseRex.z, Wd.time) });
        }
        if (Wd.car) list.push({ z: Wd.car.z, draw: () => drawCadillac(Wd.car, Wd.player.hero, Wd.time) });
        for (const h of Wd.roadHazards) {
          list.push({
            z: h.z,
            draw: () => {
              if (h.type === 'ramp' && R.Sprites) {
                R.Sprites.drawRamp(ctx, h.x, h.z);
                return;
              }
              if (h.type === 'ring' && R.Sprites) {
                shadow(h.x, h.z + 6, 16, 0.28);
                R.Sprites.drawGoldRing(ctx, h.x, h.z, h.y || 108, Wd.time);
                return;
              }
              shadow(h.x, h.z + 6, 28, 0.42);
              ctx.save();
              ctx.translate(h.x, h.z);
              if (h.type === 'raptor') {
                ctx.scale(-1, 1);
                drawDinosaur({ type: 'raptor', def: R.ENEMY_TYPES.raptor, anim: h.t * 14, state: 'approach', flash: h.flash });
              } else if (h.type === 'biker') {
                ocirc(-18, -10, 12, '#0f172a');
                ocirc(18, -10, 12, '#0f172a');
                orect(-22, -26, 44, 14, h.flash > 0 ? '#fff' : '#7f1d1d');
                ocirc(2, -40, 10, '#e0a47d');
                orect(-6, -48, 16, 6, '#ec4899');
              } else if (h.type === 'barricade') {
                orect(-22, -36, 44, 36, '#f59e0b');
                rect(-22, -28, 44, 8, '#111827');
                rect(-22, -12, 44, 8, '#111827');
              } else {
                orect(-18, -30, 36, 28, '#16a34a');
                ptext('+', 0, -24, 2.4, '#ffffff', 'center', false);
              }
              ctx.restore();
            }
          });
        }
        if (Wd.roadBoss) list.push({ z: Wd.roadBoss.z, draw: () => drawWarRig(Wd.roadBoss, Wd.time) });
        list.sort((a, b) => a.z - b.z);
        list.forEach((o) => o.draw());

        for (const pr of Wd.projectiles) {
          if (pr.kind === 'barrelBomb') {
            ocirc(pr.x, pr.z - pr.y, 14, '#dc2626');
            circ(pr.x, pr.z - pr.y, 6, '#fde047');
          } else {
            rect(pr.x - 12, pr.z - pr.y - 3, 22, 6, pr.color || '#fde047');
          }
        }
      } else if (st.mode === 'raptorChase' && Wd.raptorChase) {
        // #23 Mounted Raptor Chase Stage Renderer!
        const rc = Wd.raptorChase;
        const p = Wd.player;
        const list = [];
        for (const ob of rc.obstacles) {
          list.push({
            z: ob.z,
            draw: () => {
              shadow(ob.x, ob.z + 6, 22, 0.4);
              ctx.save();
              ctx.translate(ob.x, ob.z);
              if (ob.kind === 'meat') {
                orect(-16, -24, 32, 16, '#c2410c', '#fde047');
                ptext('HP+', 0, -38, 1.3, '#4ade80', 'center');
              } else {
                orect(-26, -24, 52, 24, '#78350f', '#090d16');
                rect(-22, -20, 44, 6, '#92400e');
                ptext('JUMP!', 0, -38, 1.15, '#fde047', 'center');
              }
              ctx.restore();
            }
          });
        }
        for (const r of rc.riders) {
          if (r.dead) continue;
          list.push({
            z: r.z,
            draw: () => {
              shadow(r.x, r.z + 6, 30, 0.44);
              ctx.save();
              ctx.translate(r.x, r.z);
              ctx.scale(-1, 1);
              drawDinosaur({ type: 'raptor', def: R.ENEMY_TYPES.raptor, anim: r.anim, state: 'approach', flash: r.flash });
              ctx.translate(-2, -32);
              drawFighterBody(R.ENEMY_TYPES.punk.colors, { enemyType: 'punk', anim: r.anim, state: 'idle', scale: 0.85, flash: r.flash });
              ctx.restore();
            }
          });
        }
        if (rc.boss && rc.boss.hp > 0) {
          const b = rc.boss;
          list.push({
            z: b.z,
            draw: () => {
              shadow(b.x, b.z + 6, 42, 0.5);
              ctx.save();
              ctx.translate(b.x, b.z);
              ctx.scale(-1.2, 1.2);
              drawDinosaur({ type: 'raptor', def: { scale: 1.25, colors: { body: '#dc2626', bodyDark: '#7f1d1d', belly: '#fde047', stripe: '#090d16', eye: '#38bdf8' } }, anim: b.anim, state: 'charge', flash: b.flash });
              ctx.translate(-2, -32);
              drawFighterBody(R.ENEMY_TYPES.boss_vice.colors, { enemyType: 'boss_vice', anim: b.anim, state: 'attack', scale: 0.9, flash: b.flash, isBoss: true });
              ctx.restore();
            }
          });
        }
        if (p) {
          list.push({
            z: p.z,
            draw: () => {
              shadow(p.x, p.z + 6, 36, 0.45);
              ctx.save();
              ctx.translate(p.x, p.z - p.y);
              if (R.Sprites) R.Sprites.drawMountedHero(ctx, p, { anim: p.anim, state: 'walk', scale: 1.0, flash: p.flash, rageOn: rc.boostT > 0 });
              ctx.restore();
            }
          });
        }
        list.sort((a, b) => a.z - b.z);
        list.forEach((o) => o.draw());
        if (R.Sprites) for (const sl of Wd.slashes) R.Sprites.drawSlash(ctx, sl);
      } else {
        ctx.save();
        ctx.translate(-camX, 0);

        // Ground-layer Stage Traps, #26 Acid Pools & Combat Juice VFX
        drawTraps(Wd.time);
        for (const ap of Wd.acidPools || []) {
          const a = clamp(ap.t / 1.0, 0.2, 0.85);
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = '#84cc16';
          ctx.beginPath();
          ctx.ellipse(ap.x, ap.z, ap.r || 42, (ap.r || 42) * 0.38, 0, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = '#ecfccb';
          ctx.lineWidth = 2;
          ctx.stroke();
          circ(ap.x + Math.sin(Wd.time * 8 + ap.x) * 14, ap.z - 2, 4, '#ecfccb');
          ctx.restore();
        }
        if (R.Sprites) {
          for (const cr of Wd.cracks) R.Sprites.drawCrack(ctx, cr);
          for (const sw of Wd.shockwaves) R.Sprites.drawShockwave(ctx, sw);
          for (const rt of Wd.reticles) R.Sprites.drawReticle(ctx, rt, Wd.time);
          // #23 Sprite Juice: Ground Scorch Decals, Slash Smear Arcs & Shell Casings!
          if (R.Sprites.drawSmearsCasingsDecals) R.Sprites.drawSmearsCasingsDecals(ctx, Wd);
        }

        // v15.0 Boss Phase-2 Fair Floor Danger Telegraphs!
        for (const be of Wd.enemies || []) {
          if (!be || be.state !== 'p2Windup' || !be.p2Telegraph) continue;
          const tg = be.p2Telegraph;
          const pulse = 0.5 + 0.5 * Math.sin(Wd.time * 26);
          ctx.save();
          if (tg.kind === 'lane') {
            const lx = Math.min(tg.x1, tg.x2);
            const lw = Math.max(40, Math.abs(tg.x2 - tg.x1));
            ctx.fillStyle = 'rgba(239,68,68,' + (0.16 + pulse * 0.16).toFixed(2) + ')';
            ctx.fillRect(lx, tg.z - tg.halfZ, lw, tg.halfZ * 2);
            ctx.strokeStyle = pulse > 0.5 ? '#fde047' : tg.color;
            ctx.lineWidth = 2.5;
            ctx.setLineDash([10, 6]);
            ctx.strokeRect(lx, tg.z - tg.halfZ, lw, tg.halfZ * 2);
            ptext(tg.label || 'DANGER LANE!', lx + lw / 2, tg.z - tg.halfZ - 14, 1.12, '#fde047', 'center');
          } else if (tg.kind === 'quake') {
            ctx.fillStyle = 'rgba(249,115,22,' + (0.10 + pulse * 0.14).toFixed(2) + ')';
            ctx.beginPath();
            ctx.ellipse(tg.x, tg.z, tg.r, tg.r * 0.34, 0, 0, TAU);
            ctx.fill();
            ctx.strokeStyle = pulse > 0.5 ? '#fde047' : tg.color;
            ctx.lineWidth = 3;
            ctx.setLineDash([10, 6]);
            ctx.stroke();
            ptext(tg.label || 'JUMP!', tg.x, tg.z - tg.r * 0.34 - 14, 1.15, '#fde047', 'center');
          } else if (tg.kind === 'fan') {
            ctx.strokeStyle = pulse > 0.5 ? '#fde047' : tg.color;
            ctx.lineWidth = 3;
            ctx.setLineDash([8, 6]);
            for (const dz of [-82, 0, 82]) {
              ctx.beginPath();
              ctx.moveTo(tg.x, tg.z - 28);
              ctx.lineTo(tg.x + (tg.dir || -1) * 340, clamp(tg.z + dz, Z_MIN + 10, Z_MAX - 10) - 28);
              ctx.stroke();
            }
            ptext(tg.label || 'BARRAGE!', tg.x + (tg.dir || -1) * 140, tg.z - 64, 1.12, '#fde047', 'center');
          }
          ctx.restore();
        }

        // #19 Stage 13 Orbital Carrier & Tower Low-G Jump Pads & Cycling Laser Grids!
        const lowGList = (Wd.lowGZones && Wd.lowGZones.length) ? Wd.lowGZones : (st.lowGZones || []);
        if (lowGList.length) {
          for (const lz of lowGList) {
            const x1 = lz.x != null ? lz.x : (lz.x1 || 0);
            const lw = lz.w != null ? lz.w : ((lz.x2 || x1 + 180) - x1);
            const pulse = 0.22 + 0.14 * Math.sin(Wd.time * 6);
            ctx.save();
            ctx.fillStyle = 'rgba(56,189,248,' + pulse.toFixed(2) + ')';
            ctx.fillRect(x1, Z_MIN + 8, lw, Z_MAX - Z_MIN - 12);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 6]);
            ctx.strokeRect(x1, Z_MIN + 8, lw, Z_MAX - Z_MIN - 12);
            ptext('LOW-G ZONE', x1 + lw / 2, Z_MIN + 18, 1.15, '#7dd3fc', 'center');
            ctx.restore();
          }
        }
        const laserList = (Wd.laserGrids && Wd.laserGrids.length) ? Wd.laserGrids : (st.laserGrids || []);
        if (laserList.length) {
          for (const lg of laserList) {
            const active = lg.active != null ? lg.active : (((Wd.time + (lg.phase || 0)) % (lg.period || 4.0)) < 1.75);
            const warn = !!lg.warn;
            const lx = lg.x + (lg.w ? lg.w * 0.5 : 0);
            orect(lx - 8, Z_MIN - 44, 16, 44, '#334155', active ? '#ef4444' : warn ? '#facc15' : '#64748b');
            if (active) {
              ctx.save();
              ctx.fillStyle = 'rgba(239,68,68,0.34)';
              ctx.fillRect(lx - 10, Z_MIN, 20, Z_MAX - Z_MIN);
              ctx.fillStyle = '#fef08a';
              ctx.fillRect(lx - 3, Z_MIN, 6, Z_MAX - Z_MIN);
              ptext('LASER!', lx, Z_MIN - 60, 1.1, '#ef4444', 'center');
              ctx.restore();
            } else {
              ctx.save();
              ctx.strokeStyle = warn ? 'rgba(250,204,21,0.75)' : 'rgba(239,68,68,0.35)';
              ctx.setLineDash([4, 6]);
              ctx.beginPath();
              ctx.moveTo(lx, Z_MIN);
              ctx.lineTo(lx, Z_MAX);
              ctx.stroke();
              if (warn) ptext('WARN', lx, Z_MIN - 60, 0.95, '#fde047', 'center');
              ctx.restore();
            }
          }
        }

        // #35 Interactive Stage Switches (Crane Drop / Gate Trap / Sprinkler!)
        for (const sw of Wd.switches || []) {
          ctx.save();
          ctx.translate(sw.x, sw.z);
          const ready = sw.cd <= 0;
          orect(-12, -48, 24, 48, '#334155', ready ? '#fde047' : '#64748b');
          ocirc(0, -34, 8, ready ? (sw.kind === 'crane' ? '#facc15' : sw.kind === 'gate' ? '#ef4444' : '#38bdf8') : '#475569');
          const lbl = sw.kind === 'crane' ? 'CRANE' : sw.kind === 'gate' ? 'GATE' : 'VALVE';
          ptext(ready ? 'HIT ' + lbl : 'COOLING', 0, -64, 0.95, ready ? '#fde047' : '#94a3b8', 'center');
          ctx.restore();
        }

        // #38 Roadside NPC Shop Van parked in stage!
        if (Wd.shopVan && Wd.shopVan.active) {
          const sv = Wd.shopVan;
          ctx.save();
          ctx.translate(sv.x, sv.z);
          shadow(0, 6, 74, 0.45);
          orect(-68, -76, 136, 62, '#0284c7', '#fde047');
          orect(-62, -68, 80, 26, '#0f172a', '#38bdf8');
          orect(-74, -84, 148, 12, '#dc2626', '#fde047');
          ptext('RARE SHOP', -22, -60, 1.15, '#fde047', 'center', false);
          orect(28, -64, 32, 24, '#7dd3fc');
          ocirc(-42, -12, 14, '#0f172a', '#cbd5e1');
          ocirc(42, -12, 14, '#0f172a', '#cbd5e1');
          ptext('[E] OPEN SHOP VAN', 0, -104, 1.2, '#4ade80', 'center');
          ctx.restore();
        }

        // #39 Hidden R-O-O-K Collectible Letters!
        for (const rl of Wd.rookLetters || []) {
          if (rl.found) continue;
          const bob = Math.sin(Wd.time * 6 + rl.x) * 6;
          shadow(rl.x, rl.z + 4, 14, 0.32);
          ctx.save();
          ctx.translate(rl.x, rl.z - 28 + bob);
          ocirc(0, 0, 16, '#facc15', '#ffffff');
          ptext(rl.letter, 0, -8, 1.85, '#090d16', 'center', false);
          ctx.restore();
        }

        // #20 Branching Route Mid-Stage Signpost (positioned cleanly below storefront neon signs!)
        if (Wd.branchPrompt && !Wd.branchPrompt.triggered) {
          const labels = Wd.branchPrompt.labels || { upper: 'UPPER PATH', lower: 'LOWER PATH' };
          const upTxt = 'UP: ' + labels.upper;
          const dnTxt = 'DN: ' + labels.lower;
          const zoom = (!Wd.photoMode && (Wd.camZoom || 1) > 1.002) ? Wd.camZoom : 1;
          const zx = clamp(Wd.camZoomX || W / 2, 180, W - 180);
          const visL = zoom > 1 ? zx + (8 - zx) / zoom : 8;
          const visR = zoom > 1 ? zx + (W - 8 - zx) / zoom : W - 8;
          let signW = Math.min(248, Math.max(140, visR - visL - 8));
          const half = signW / 2;
          // Keep the full sign readable even when the fork sits near the camera edge or the camera zooms.
          let screenX = Wd.branchPrompt.x - camX;
          const minSx = visL + half + 4;
          const maxSx = visR - half - 4;
          if (screenX < minSx) screenX = minSx;
          if (screenX > maxSx) screenX = maxSx;
          const bx = screenX + camX;
          const signScale = ((R.Settings && R.Settings.data && R.Settings.data.textScale) || 1) > 1.05 ? 0.78 : 0.92;
          orect(Wd.branchPrompt.x - 5, Z_MIN - 58, 10, 58, '#475569');
          orect(bx - half, Z_MIN - 62, signW, 22, '#1e293b', '#fde047');
          ptextFit(upTxt, bx, Z_MIN - 56, signW - 16, signScale, '#fde047', 'center', false);
          orect(bx - half, Z_MIN - 37, signW, 22, '#1e293b', '#4ade80');
          ptextFit(dnTxt, bx, Z_MIN - 31, signW - 16, signScale, '#4ade80', 'center', false);
        }

        // #26 Glowing Secret Vault Portal!
        if (Wd.secretPortal) {
          const sp = Wd.secretPortal;
          const pulse = 1 + Math.sin(Wd.time * 9) * 0.14;
          ctx.save();
          ctx.translate(sp.x, sp.z - 34);
          ctx.fillStyle = 'rgba(168,85,247,0.45)';
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(0, 0, 26 * pulse, 44 * pulse, 0, 0, TAU);
          ctx.fill();
          ctx.stroke();
          ptext('SECRET VAULT!', 0, -60, 1.4, '#fde047', 'center');
          ctx.restore();
        }

        // #35 Time Attack Local Best-Time Ghost!
        if (Wd.taGhostBest && Wd.taGhostBest.ghost && Wd.taGhostBest.ghost.length > 0 && R.MODES[Wd.modeIdx].id === 'timeattack') {
          const gIdx = Math.min(Wd.taGhostBest.ghost.length - 1, Math.floor(Wd.taTimer / 0.16));
          const gf = Wd.taGhostBest.ghost[gIdx];
          if (gf) {
            ctx.save();
            ctx.globalAlpha = 0.36;
            ctx.translate(gf[0], gf[1] - gf[2]);
            ctx.scale(gf[3] || 1, 1);
            drawFighterBody({ skin: '#67e8f9', jacket: '#06b6d4', shirt: '#e0f2fe', pants: '#0e7490', boots: '#164e63', hair: '#22d3ee', accent: '#fde047' }, { heroId: (p && p.hero ? p.hero.id : 'rook'), isHero: true, anim: Wd.time * 10, state: 'walk', scale: 1.02, flash: 0 });
            ctx.restore();
            ptext('BEST GHOST', gf[0], gf[1] - gf[2] - 106, 1.1, '#67e8f9', 'center');
          }
        }

        const drawables = [];
        for (const pr of Wd.props) drawables.push({ z: pr.z, draw: () => drawProp(pr, Wd.time) });
        for (const g of Wd.geysers) drawables.push({ z: g.z + 1, draw: () => drawGeyser(g, Wd.time) });
        for (const pk of Wd.pickups) drawables.push({ z: pk.z, draw: () => drawPickup(pk) });
        for (const a of Wd.allies) drawables.push({ z: a.z, draw: () => drawTriceratops(a) });
        if (R.Sprites) {
          for (const c of Wd.civilians || []) {
            drawables.push({ z: c.z, draw: () => R.Sprites.drawCivilian(ctx, c, Wd.time, ptext) });
          }
          // #22 Baby Dino Stampede Rescue Critters!
          if (Wd.rescueBabies && Wd.rescueBabies.length && R.Sprites.drawBabyDino) {
            for (const bd of Wd.rescueBabies) {
              if (!bd.rescued) {
                drawables.push({ z: bd.z, draw: () => R.Sprites.drawBabyDino(ctx, bd, Wd.time, ptext) });
              }
            }
          }
          // #8 Active AI Striker Assist Hero!
          if (Wd.strikerEntity && R.Sprites.drawStriker) {
            const stEnt = Wd.strikerEntity;
            drawables.push({ z: stEnt.z, draw: () => R.Sprites.drawStriker(ctx, stEnt, Wd.time, ptext) });
          }
          for (const m of Wd.mounts) {
            drawables.push({ z: m.z, draw: () => R.Sprites.drawWildMount(ctx, m, Wd.time, ptext) });
          }
          for (const bt of Wd.bonusTargets) {
            if (!bt.dead) {
              drawables.push({
                z: bt.z,
                draw: () => {
                  shadow(bt.x, bt.z + 4, 16, 0.3);
                  R.Sprites.drawTargetDrone(ctx, bt, Wd.time);
                }
              });
            }
          }
        }

        if (Wd.bonusCar) {
          const bc = Wd.bonusCar;
          drawables.push({
            z: bc.z,
            draw: () => drawSyndicateCar(bc.x, bc.z, bc.hp, bc.maxHp, bc.wobble, bc.flash, Wd.time)
          });
        }

        const p = Wd.player;
        if (p) {
          drawables.push({
            z: p.z,
            draw: () => {
              const pal = R.getHeroPalette ? R.getHeroPalette(p.hero, Wd.skinIdx) : p.hero.palette;
              // #3 Dash-Cancel & #11 Air Dash Afterimage Ghosts!
              for (const ai of p.afterimages || []) {
                ctx.save();
                ctx.globalAlpha = clamp((1 - ai.t / 0.24) * 0.42, 0, 0.42);
                ctx.translate(ai.x, ai.z - ai.y);
                ctx.scale(ai.facing, 1);
                drawFighterBody(pal, { heroId: p.hero ? p.hero.id : 'rook', anim: p.anim, state: 'dash', isHero: true, scale: 1.04, flash: 0 });
                ctx.restore();
              }
              const airScale = clamp(1 - p.y / 280, 0.55, 1);
              shadow(p.x, p.z + 4, (p.mountedRaptor ? 38 : 24) * airScale, 0.44 * airScale);
              if (p.invuln > 0 && Math.floor(Wd.time * 18) % 2 === 0 && p.state !== 'special') ctx.globalAlpha = 0.45;
              ctx.save();
              ctx.translate(p.x, p.z - p.y);
              ctx.scale(p.facing, 1);
              const fOpts = {
                heroId: p.hero ? p.hero.id : 'rook',
                anim: p.anim,
                state: p.victoryPoseT > 0 ? 'victory' : p.state,
                stateT: p.stateT,
                comboStep: p.comboStep,
                weaponId: p.weapon ? p.weapon.id : null,
                elemColor: p.weapon ? p.weapon.elemColor : null,
                isHero: true,
                scale: 1.05,
                flash: p.flash,
                rageOn: p.rageT > 0,
                parryWindow: p.parryWindow,
                statuses: p.statuses,
                carrying: p.carrying,
                ptext
              };
              if (p.mountedRaptor && R.Sprites) {
                R.Sprites.drawMountedHero(ctx, p, fOpts);
              } else {
                drawFighterBody(pal, fOpts);
              }
              ctx.restore();
              // #12 Charge Ring, #14 Stance Aura & #50 Victory Pose Aura!
              if (R.Sprites && R.Sprites.drawPlayerV8Auras) {
                R.Sprites.drawPlayerV8Auras(ctx, p, Wd.time, ptext);
              }
              ctx.globalAlpha = 1;
            }
          });
        }

        for (const e of Wd.enemies) {
          drawables.push({
            z: e.z,
            draw: () => {
              if (e.state === 'dead' && Math.floor(Wd.time * 20) % 2 === 0) ctx.globalAlpha = 0.35;
              // #23 Underground Burrower skips standing sprite while submerged
              if (e.burrowed) {
                if (R.Sprites && R.Sprites.drawV8EnemyOverlay) R.Sprites.drawV8EnemyOverlay(ctx, e, Wd.time, ptext);
                return;
              }
              // #27 Disguised Mimic Crate renders as an ordinary wooden crate until revealed!
              if (e.type === 'mimic' && e.disguised && e.state !== 'dead') {
                drawProp({ x: e.x, z: e.z, type: 'crate', wobble: Math.sin(Wd.time * 2) > 0.92 ? 0.08 : 0 }, Wd.time);
                return;
              }
              const airScale = clamp(1 - e.y / 280, 0.55, 1);
              shadow(e.x, e.z + 4, (e.type === 'boss_titan' ? 96 : 26 * (e.def.scale || 1)) * airScale, 0.42 * airScale);
              ctx.save();
              ctx.translate(e.x, e.z - e.y);
              ctx.scale(e.type === 'boss_titan' ? 1 : e.facing, 1);
              if (e.type === 'boss_titan' && R.Sprites && R.Sprites.drawTitanBoss) {
                R.Sprites.drawTitanBoss(ctx, e, Wd.time, ptext);
              } else if (e.type === 'turret_boss' && R.Sprites && R.Sprites.drawTurretBoss) {
                R.Sprites.drawTurretBoss(ctx, e, Wd.time, ptext);
              } else if (e.type === 'boss_fessenden' && R.Sprites && R.Sprites.drawFessenden) {
                R.Sprites.drawFessenden(ctx, e, ptext);
              } else if (e.type === 'boss_secret' && R.Sprites && R.Sprites.drawMechaTriceratops) {
                R.Sprites.drawMechaTriceratops(ctx, e, ptext);
              } else if (e.def.flying && R.Sprites && R.Sprites.drawPterodactyl) {
                R.Sprites.drawPterodactyl(ctx, e, ptext);
              } else if (e.def.spikyTop && R.Sprites && R.Sprites.drawAnkylo) {
                R.Sprites.drawAnkylo(ctx, e, ptext);
              } else if (e.def.dino) {
                drawDinosaur(e);
              } else {
                const pal = e.rivalHero ? Object.assign({}, e.rivalHero.palette, { jacket: '#312e81', accent: '#c084fc', shirt: '#1e1b4b' }) : (e.def.colors || e.def.palette);
                if (e.def.lassoTrap && (e.lassoWindT > 0 || (Wd.player && Wd.player.lassoedBy === e))) {
                  ctx.save();
                  ctx.strokeStyle = e.lassoWindT > 0 ? '#fde047' : '#a3e635';
                  ctx.lineWidth = 3;
                  ctx.beginPath();
                  ctx.moveTo(18, -48);
                  const tx = Wd.player ? (Wd.player.x - e.x) * e.facing : 80;
                  const tz = Wd.player ? Wd.player.z - e.z : 0;
                  ctx.lineTo(tx, tz - 36);
                  ctx.stroke();
                  ctx.restore();
                }
                drawFighterBody(pal, {
                  enemyType: e.type,
                  rivalHeroId: e.rivalHero ? e.rivalHero.id : null,
                  anim: e.anim,
                  state: e.state,
                  stateT: e.stateT,
                  comboStep: 2,
                  weaponId: e.heldWeapon || (e.def.ranged ? 'revolver' : null),
                  scale: e.def.scale || 1,
                  flash: e.flash,
                  isBoss: !!e.def.boss,
                  bossPhase: e.phase || (e.enraged ? 2 : 1),
                  enraged: !!e.enraged,
                  armorFrac: e.maxArmor ? e.armor / e.maxArmor : 1,
                  shieldBroken: !!e.shieldBroken,
                  isKnife: !!e.def.hasKnife,
                  isFlamer: !!e.def.flamer,
                  isShield: !!e.def.shield,
                  isPhalanx: !!e.def.phalanx,
                  isSummoner: !!e.def.summoner,
                  isMedic: !!e.def.medic,
                  isRival: e.type === 'boss_rival',
                  stunned: e.stunT > 0,
                  statuses: e.statuses,
                  elite: e.elite
                });
              }
              ctx.restore();
              // #21-27 v8 Enemy Special Visual Overlays (Laser / Bomb Radius / Teleport / Acid!)
              if (R.Sprites && R.Sprites.drawV8EnemyOverlay) {
                R.Sprites.drawV8EnemyOverlay(ctx, e, Wd.time, ptext);
              }
              // v16.0.0 Elite Variant Non-Color-Only Visual Tells (Distinct Geometric Outline + Badge Icon!)
              if (e.eliteMod && e.state !== 'dead' && R.ELITE_MODIFIERS && R.ELITE_MODIFIERS[e.eliteMod]) {
                const em = R.ELITE_MODIFIERS[e.eliteMod];
                const redFlash = !!(R.Settings && R.Settings.data && R.Settings.data.reducedFlash);
                const pulse = redFlash ? 0.85 : 0.72 + 0.28 * Math.sin(Wd.time * 6);
                const ex = e.x;
                const ez = e.z + 2;
                const topY = e.z - e.y - 118 * (e.def.scale || 1);
                ctx.save();
                ctx.strokeStyle = em.color;
                ctx.lineWidth = 2.2;
                if (em.icon === 'hex') {
                  // Armored: solid double hexagonal ground ring
                  ctx.beginPath();
                  for (let k = 0; k < 6; k++) {
                    const a = (k * Math.PI) / 3;
                    const px = ex + Math.cos(a) * 32;
                    const py = ez + Math.sin(a) * 11;
                    if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
                  }
                  ctx.closePath();
                  ctx.stroke();
                } else if (em.icon === 'chevron') {
                  // Swift: dashed speed ring
                  ctx.setLineDash([7, 5]);
                  ctx.beginPath();
                  ctx.ellipse(ex, ez, 32, 11, 0, 0, TAU);
                  ctx.stroke();
                  ctx.setLineDash([]);
                } else if (em.icon === 'diamond') {
                  // Vampiric: concentric dotted rings
                  ctx.setLineDash([3, 4]);
                  ctx.beginPath();
                  ctx.ellipse(ex, ez, 34, 12, 0, 0, TAU);
                  ctx.stroke();
                  ctx.setLineDash([]);
                  ctx.beginPath();
                  ctx.ellipse(ex, ez, 23, 8, 0, 0, TAU);
                  ctx.stroke();
                } else {
                  // Explosive: pulsing dashed warning ellipse
                  ctx.globalAlpha = pulse;
                  ctx.setLineDash([8, 4]);
                  ctx.beginPath();
                  ctx.ellipse(ex, ez, 35, 13, 0, 0, TAU);
                  ctx.stroke();
                  ctx.setLineDash([]);
                }
                // Floating geometric emblem + text badge above enemy (readable even in grayscale!)
                ctx.globalAlpha = 0.94;
                rr(ex - 36, topY - 12, 72, 16, 4);
                ctx.fillStyle = 'rgba(7,11,22,0.92)';
                ctx.fill();
                ctx.strokeStyle = em.stroke;
                ctx.lineWidth = 1.5;
                ctx.stroke();
                // Draw distinct geometric shape icon on left of badge
                const ix = ex - 26;
                const iy = topY - 4;
                ctx.fillStyle = em.color;
                ctx.strokeStyle = '#090d16';
                ctx.lineWidth = 1;
                ctx.beginPath();
                if (em.icon === 'hex') {
                  for (let k = 0; k < 6; k++) {
                    const a = (k * Math.PI) / 3 - Math.PI / 6;
                    const px = ix + Math.cos(a) * 5;
                    const py = iy + Math.sin(a) * 5;
                    if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
                  }
                  ctx.closePath(); ctx.fill(); ctx.stroke();
                } else if (em.icon === 'chevron') {
                  ctx.strokeStyle = em.color; ctx.lineWidth = 2;
                  ctx.moveTo(ix - 4, iy - 4); ctx.lineTo(ix, iy); ctx.lineTo(ix - 4, iy + 4);
                  ctx.moveTo(ix + 1, iy - 4); ctx.lineTo(ix + 5, iy); ctx.lineTo(ix + 1, iy + 4);
                  ctx.stroke();
                } else if (em.icon === 'diamond') {
                  ctx.moveTo(ix, iy - 5); ctx.lineTo(ix + 5, iy); ctx.lineTo(ix, iy + 5); ctx.lineTo(ix - 5, iy);
                  ctx.closePath(); ctx.fill(); ctx.stroke();
                } else {
                  ctx.moveTo(ix, iy - 5); ctx.lineTo(ix + 5, iy + 4); ctx.lineTo(ix - 5, iy + 4);
                  ctx.closePath(); ctx.fill(); ctx.stroke();
                }
                ptextFit(em.badge, ex + 8, topY - 9, 46, 0.85, em.stroke, 'center', false);
                ctx.restore();
              }
              // v16.0.0 Color-Independent Geometric Enemy Telegraph Icons (readable in grayscale!)
              if (e.state !== 'dead' && (e.state === 'telegraph' || e.state === 'sniperAim' || e.state === 'p2Windup')) {
                const redFlash = !!(R.Settings && R.Settings.data && R.Settings.data.reducedFlash);
                const pulse = redFlash ? 1.0 : 0.8 + 0.2 * Math.sin(Wd.time * 16);
                const tx = e.x;
                const ty = e.z - e.y - 122 * (e.def.scale || 1) - (e.eliteMod ? 18 : 0);
                ctx.save();
                ctx.globalAlpha = pulse;
                ctx.lineWidth = 2;
                if (e.state === 'p2Windup' || e.def.boss) {
                  // Unblockable / Boss Heavy: Hollow double diamond + '!'
                  ctx.fillStyle = '#090d16';
                  ctx.strokeStyle = '#ffffff';
                  ctx.beginPath();
                  ctx.moveTo(tx, ty - 13); ctx.lineTo(tx + 13, ty); ctx.lineTo(tx, ty + 13); ctx.lineTo(tx - 13, ty);
                  ctx.closePath(); ctx.fill(); ctx.stroke();
                  ctx.strokeStyle = R.getUiColor('danger');
                  ctx.beginPath();
                  ctx.moveTo(tx, ty - 9); ctx.lineTo(tx + 9, ty); ctx.lineTo(tx, ty + 9); ctx.lineTo(tx - 9, ty);
                  ctx.closePath(); ctx.stroke();
                  ptextFit('!', tx, ty - 4, 10, 1.0, '#ffffff', 'center', false);
                } else if (e.state === 'sniperAim' || e.def.ranged) {
                  // Ranged / Sniper: Geometric Crosshair Reticle
                  ctx.strokeStyle = '#ffffff';
                  ctx.beginPath();
                  ctx.arc(tx, ty, 9, 0, TAU);
                  ctx.moveTo(tx - 13, ty); ctx.lineTo(tx + 13, ty);
                  ctx.moveTo(tx, ty - 13); ctx.lineTo(tx, ty + 13);
                  ctx.stroke();
                } else {
                  // Melee / Charge Windup: High-contrast Warning Triangle + '!'
                  ctx.fillStyle = '#090d16';
                  ctx.strokeStyle = '#ffffff';
                  ctx.beginPath();
                  ctx.moveTo(tx, ty - 12); ctx.lineTo(tx + 12, ty + 9); ctx.lineTo(tx - 12, ty + 9);
                  ctx.closePath(); ctx.fill(); ctx.stroke();
                  ctx.fillStyle = '#fde047';
                  ctx.fillRect(tx - 1.5, ty - 5, 3, 7);
                  ctx.fillRect(tx - 1.5, ty + 4, 3, 2.5);
                }
                ctx.restore();
              }
              // #8 Non-boss Visible Armor / Stagger Meter above armored enemies!
              if (!e.def.boss && e.maxArmor > 0 && e.state !== 'dead' && R.Sprites && R.Sprites.drawArmorBar) {
                ctx.save();
                ctx.translate(e.x, e.z - e.y);
                R.Sprites.drawArmorBar(ctx, e.armor, e.maxArmor, e.staggerBrokenT, -104 * (e.def.scale || 1));
                ctx.restore();
              }
              ctx.globalAlpha = 1;
            }
          });
        }

        drawables.sort((a, b) => a.z - b.z);
        for (const d of drawables) d.draw();

        // #17 Lock-On Indicator Reticle around nearest/selected enemy!
        if (Wd.lockTarget && Wd.lockTarget.hp > 0 && Wd.lockTarget.state !== 'dead') {
          const lt = Wd.lockTarget;
          const lPulse = 1 + Math.sin(Wd.time * 10) * 0.08;
          ctx.save();
          ctx.translate(lt.x, lt.z - lt.y - 48);
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          const r = 34 * lPulse;
          ctx.beginPath();
          ctx.moveTo(-r, -r + 10); ctx.lineTo(-r, -r); ctx.lineTo(-r + 10, -r);
          ctx.moveTo(r - 10, -r); ctx.lineTo(r, -r); ctx.lineTo(r, -r + 10);
          ctx.moveTo(-r, r - 10); ctx.lineTo(-r, r); ctx.lineTo(-r + 10, r);
          ctx.moveTo(r - 10, r); ctx.lineTo(r, r); ctx.lineTo(r, r - 10);
          ctx.stroke();
          ptext('LOCK', 0, -r - 14, 0.95, '#38bdf8', 'center');
          ctx.restore();
        }

        // #20 Finisher Prompt on Low-HP Elites & Bosses!
        if (Wd.finishPrompt && Wd.finishPrompt.enemy && Wd.finishPrompt.enemy.hp > 0) {
          const fe = Wd.finishPrompt.enemy;
          const blink = 0.65 + 0.35 * Math.sin(Wd.time * 14);
          ctx.save();
          ctx.globalAlpha = blink;
          rr(fe.x - 68, fe.z - fe.y - 134, 136, 24, 6);
          ctx.fillStyle = '#dc2626';
          ctx.fill();
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2;
          ctx.stroke();
          ptext('[E] EXECUTE!', fe.x, fe.z - fe.y - 127, 1.15, '#fde047', 'center', false);
          ctx.restore();
        }

        // Foreground Comic Melee Slash Arcs & Wall Bounce Rings
        if (R.Sprites) {
          for (const sl of Wd.slashes) R.Sprites.drawSlash(ctx, sl);
          for (const wb of Wd.wallBounces) R.Sprites.drawWallBounce(ctx, wb);
        }

        for (const pr of Wd.projectiles) {
          const py = pr.z - pr.y;
          if (pr.kind === 'thrownProp') {
            ctx.save();
            ctx.translate(pr.x, py);
            ctx.rotate(Wd.time * 12);
            if (pr.propType === 'barrel') orect(-18, -22, 36, 44, '#b91c1c');
            else orect(-20, -20, 40, 40, '#92400e');
            ctx.restore();
          } else if (pr.kind === 'thrownWeapon') {
            ctx.save();
            ctx.translate(pr.x, py);
            ctx.rotate(pr.rot || Wd.time * 18);
            orect(-20, -4, 40, 8, pr.color || '#38bdf8');
            rect(8, -5, 12, 10, '#fde047');
            ctx.restore();
          } else if (pr.kind === 'grenade') {
            const blink = (Math.floor(Wd.time * 18) & 1) === 0;
            ocirc(pr.x, py, 9, pr.from === 'player' ? '#38bdf8' : '#15803d', '#090d16');
            circ(pr.x, py - 8, 4, blink ? '#ef4444' : '#fde047');
          } else if (pr.kind === 'cryo_bomb') {
            ocirc(pr.x, py, 10, '#06b6d4', '#e0f2fe');
            circ(pr.x, py, 4, '#ffffff');
          } else if (pr.kind === 'flame') {
            circ(pr.x, py, 14, 'rgba(249,115,22,0.8)');
            circ(pr.x, py, 8, '#fde047');
          } else if (pr.kind === 'rocket') {
            orect(pr.x - 14, py - 5, 28, 10, '#64748b');
            circ(pr.x + Math.sign(pr.vx) * 15, py, 5.5, '#ef4444');
            circ(pr.x - Math.sign(pr.vx) * 16, py, 6, '#fde047');
          } else if (pr.kind === 'fireball') {
            circ(pr.x, py, 10, '#f97316');
            circ(pr.x, py, 5, '#fde047');
          } else if (pr.kind === 'dynamite') {
            ctx.save();
            ctx.translate(pr.x, py);
            ctx.rotate(Wd.time * 14);
            orect(-10, -4, 20, 8, '#ef4444');
            circ(12, -4, 4, '#fde047');
            ctx.restore();
          } else if (pr.kind === 'acid') {
            circ(pr.x, py, 8, '#84cc16');
            circ(pr.x, py, 4, '#ecfccb');
          } else if (pr.kind === 'laser') {
            rect(pr.x - 18, py - 4, 36, 8, pr.color || '#22d3ee');
            rect(pr.x - 12, py - 2, 24, 4, '#ffffff');
          } else {
            rect(pr.x - 10, py - 2.5, 20, 5, pr.color || '#fde047');
          }
        }

        ctx.restore();

        // #48 Dojo Hitbox & Hurtbox Overlay!
        drawDojoHitboxes(camX);

        // #43 Foreground Parallax Silhouettes + Wet-Street Reflections
        drawForegroundAndReflections(camX, Wd.time, st.theme, Wd.weather);

        // #22 Elevator Moving Shaft Overlay
        if (Wd.elevatorActive) drawElevatorOverlay(Wd.elevatorScroll, Wd.time);

        // Screen-space Cinematic Hero Super FX, Tunnel Warning & Offscreen Danger Arrows!
        if (R.Sprites) {
          for (const fx of Wd.superFX) R.Sprites.drawSuperFX(ctx, fx, camX);
          let leftWarn = null;
          let rightWarn = null;
          for (const e of Wd.enemies) {
            if (e.state === 'dead') continue;
            if (e.x < camX - 10) leftWarn = clamp(e.z - 40, 120, H - 56);
            else if (e.x > camX + W + 10) rightWarn = clamp(e.z - 40, 120, H - 56);
          }
          if (leftWarn != null && !Wd.photoMode) R.Sprites.drawOffscreenAlert(ctx, 'left', leftWarn, Wd.time, ptext);
          if (rightWarn != null && !Wd.photoMode) R.Sprites.drawOffscreenAlert(ctx, 'right', rightWarn, Wd.time, ptext);
        }
        drawTunnelSign(Wd.time);
      }

      // #37 Stage Remix Night Atmospheric Tint!
      if (Wd.stageRemixIdx === 1) {
        ctx.fillStyle = 'rgba(15,23,66,0.34)';
        ctx.fillRect(0, 0, W, H);
      }

      ctx.restore(); // End Mirror/World transform — HUD & Popups always upright!

      if (!Wd.photoMode) drawParticlesAndPopups(st.mode === 'cadillac' || st.mode === 'raptorChase' ? 0 : camX);

      // #25 Weather Overlay + #44 Day/Wave Atmospheric Shift
      const pScreenX = Wd.player ? (isMirrored ? W - (Wd.player.x - camX) : (Wd.player.x - camX)) : W / 2;
      const pScreenY = Wd.player ? Wd.player.z - Wd.player.y : 380;
      drawWeatherOverlay(Wd.weather, Wd.time, Wd.dayProgress, pScreenX, pScreenY);

      // #42 RGB Chromatic Flash on Supers (respects Reduced Flash!)
      if (Wd.chromaticT > 0 && !(R.Settings && R.Settings.data && R.Settings.data.reducedFlash)) {
        const ca = clamp(Wd.chromaticT / 0.35, 0, 1) * 0.24;
        ctx.fillStyle = 'rgba(239,68,68,' + ca.toFixed(2) + ')';
        ctx.fillRect(0, 0, W * 0.5, H);
        ctx.fillStyle = 'rgba(34,211,238,' + ca.toFixed(2) + ')';
        ctx.fillRect(W * 0.5, 0, W * 0.5, H);
      }

      if (Wd.photoMode) {
        drawPhotoModeOverlay(!!photoClean);
      } else {
        drawDangerZoneVignette();
        drawEnrageCutIn();
        drawKOAndParryOverlays();
        drawHUD();
      }

      if (Wd.shopVanOpen) {
        drawShopVanOverlay();
      } else if (Wd.state === 'continueCountdown') {
        drawContinueCountdown();
      } else if (Wd.state === 'bossDialogue') {
        drawBossDialogue();
      } else if (Wd.state === 'clashQte') {
        drawClashQTE();
      } else if (Wd.state === 'mutatorDraft') {
        drawMutatorDraft();
      } else if (Wd.state === 'stageIntro') {
        rect(0, 256, W, 118, 'rgba(4,7,18,0.92)');
        rect(0, 256, W, 4, '#fde047');
        rect(0, 370, W, 4, '#fde047');
        ptext(st.code, W / 2, 270, 2.8, '#38bdf8', 'center');
        ptextFit(st.title, W / 2, 300, W - 80, 3.8, '#fde047', 'center');
        ptextFit(st.subtitle, W / 2, 342, W - 80, 1.65, '#e2e8f0', 'center');
      } else if (Wd.state === 'stageClear') {
        rect(0, 112, W, 288, 'rgba(4,7,18,0.88)');
        rect(0, 112, W, 4, '#4ade80');
        rect(0, 396, W, 4, '#4ade80');
        ptext(st.code + ' CLEAR!', W / 2, 130, 4.0, '#4ade80', 'center');
        if (Wd.bonusResult) {
          let msg = '';
          if (Wd.bonusResult.saved != null) {
            msg = Wd.bonusResult.success
              ? 'PERFECT RESCUE! ' + Wd.bonusResult.saved + ' BABY DINOS SAVED (+1UP)!'
              : 'TIME UP! ' + Wd.bonusResult.saved + ' BABY DINOS RESCUED';
          } else if (Wd.bonusResult.hits != null) {
            msg = Wd.bonusResult.success ? 'PERFECT! ' + Wd.bonusResult.hits + ' DRONES +1UP!' : 'TIME UP! ' + Wd.bonusResult.hits + ' DRONES HIT';
          } else {
            msg = Wd.bonusResult.success ? 'PERFECT WRECK! +1 EXTRA LIFE!' : 'TIME UP! ' + Wd.bonusResult.pct + '% WRECKED';
          }
          ptextFit(msg, W / 2, 204, W - 100, 1.9, '#38bdf8', 'center');
          ptext('BONUS +' + Wd.bonusResult.bonus, W / 2, 248, 2.6, '#fde047', 'center');
        } else if (Wd.stageGrade) {
          const g = Wd.stageGrade;
          const gCol = g.grade === 'S' ? '#fde047' : g.grade === 'A' ? '#4ade80' : g.grade === 'B' ? '#38bdf8' : '#94a3b8';
          ocirc(246, 268, 56, '#0f172a', gCol);
          ptext('GRADE', 246, 224, 1.35, '#cbd5e1', 'center', false);
          ptext(g.grade, 246, 248, 6.2, gCol, 'center', false);
          ptext('CLEAR TIME:    ' + g.timeSec + 'S', 346, 204, 1.75, '#e2e8f0');
          ptext('MAX COMBO:     ' + g.maxCombo + ' HITS', 346, 236, 1.75, '#38bdf8');
          ptext('DODGES:        ' + g.dodges, 346, 268, 1.75, '#22d3ee');
          ptext('NO-DEATH:      ' + (g.noDeath ? 'YES (+BONUS)' : 'NO'), 346, 300, 1.75, g.noDeath ? '#4ade80' : '#94a3b8');
          ptext('GRADE BONUS:  +' + g.bonus + '  ·  NEXT: GARAGE SHOP', W / 2, 352, 1.7, '#fde047', 'center');
        }
      } else if (Wd.state === 'paused') {
        drawPauseMenu();
      } else if (Wd.state === 'gameover') {
        rect(0, 0, W, H, 'rgba(4,7,18,0.96)');
        ptextFit('GAME OVER', W / 2, 42, W - 80, 5.2, '#ef4444', 'center');
        const dailyMode = R.MODES[Wd.modeIdx] && R.MODES[Wd.modeIdx].id === 'daily';
        const dailyTag = dailyMode
          ? ('DAILY ' + (Wd.resumedDailyDate || Wd.dailyDate || '') + ' · ' + ((Wd.dailyMod && Wd.dailyMod.name) || 'RUN') + '  ·  ')
          : '';
        ptextFit(dailyTag + 'SCORE ' + String(Math.floor(Wd.score)).padStart(7, '0') + '  ·  KOS ' + Wd.kos, W / 2, 102, W - 80, 2.2, '#ffffff', 'center');
        drawLeaderboardTable(W / 2, 142, 5);
        drawShareButton(310);
        const pAlpha = 0.52 + 0.48 * (0.5 + 0.5 * Math.sin(Wd.time * 4.5));
        ctx.save();
        ctx.globalAlpha = pAlpha;
        if (Wd.continues > 0) {
          ptext('CONTINUES LEFT: ' + Wd.continues, W / 2, 368, 2.1, '#38bdf8', 'center');
          ptext('ENTER TO CONTINUE · R TO RESTART', W / 2, 404, 2.0, '#fde047', 'center');
        } else {
          ptext('PRESS ENTER OR TAP TO PLAY AGAIN', W / 2, 388, 2.2, '#fde047', 'center');
        }
        ctx.restore();
      } else if (Wd.state === 'victory') {
        // #31 Hero-Specific Ending & Epilogue Card + #46 Ironman Grade!
        const hero = (Wd.player && Wd.player.hero) || R.HEROES[0];
        const epi = (R.HERO_EPILOGUES && R.HERO_EPILOGUES[hero.id]) || R.HERO_EPILOGUES.rook;
        const isIron = R.MODES[Wd.modeIdx] && R.MODES[Wd.modeIdx].id === 'ironman';
        const isStory = R.MODES[Wd.modeIdx] && R.MODES[Wd.modeIdx].id === 'story';
        const isTower = R.MODES[Wd.modeIdx] && R.MODES[Wd.modeIdx].id === 'tower';
        rect(0, 0, W, H, 'rgba(4,7,18,0.92)');
        const vTitle = isIron ? 'IRONMAN COMPLETE! [IRON S+]' : isTower ? 'DINO TOWER CONQUERED!' : isStory ? 'STORY CAMPAIGN COMPLETE!' : 'MISSION COMPLETE!';
        ptextFit(vTitle, W / 2, 26, W - 80, 3.6, '#fde047', 'center');
        const dailyVictory = (R.MODES[Wd.modeIdx] && R.MODES[Wd.modeIdx].id === 'daily')
          ? ('DAILY ' + (Wd.resumedDailyDate || Wd.dailyDate || '') + ' · ' + ((Wd.dailyMod && Wd.dailyMod.name) || 'RUN') + ' · ')
          : '';
        ptextFit(dailyVictory + 'FINAL SCORE ' + String(Math.floor(Wd.score)).padStart(7, '0') + ' · KOS ' + Wd.kos + ' · +2 SP', W / 2, 78, W - 80, 1.85, '#4ade80', 'center');

        // Hero Epilogue Card
        rr(62, 114, W - 124, 198, 14);
        ctx.fillStyle = 'rgba(15,23,42,0.95)';
        ctx.fill();
        ctx.strokeStyle = epi.accent || '#fde047';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.save();
        ctx.translate(154, 266);
        shadow(0, 6, 30, 0.5);
        const pal = R.getHeroPalette ? R.getHeroPalette(hero, Wd.skinIdx) : hero.palette;
        drawFighterBody(pal, { heroId: hero ? hero.id : 'rook', anim: Wd.time * 5, state: 'victory', isHero: true, scale: 1.38, flash: 0, rageOn: true });
        ctx.restore();

        ptextFit(epi.headline, 248, 134, 620, 1.95, epi.accent || '#fde047');
        ptextFit(epi.quote, 248, 174, 620, 1.4, '#ffffff');
        ptextFit(epi.lines[0], 248, 214, 620, 1.2, '#cbd5e1');
        ptextFit(epi.lines[1], 248, 242, 620, 1.2, '#cbd5e1');
        ptextFit('STAGE REMIXES, NG+ & ENDING GALLERY UNLOCKED!', 248, 278, 620, 1.2, '#38bdf8');

        drawShareButton(332);
        const vAlpha = 0.52 + 0.48 * (0.5 + 0.5 * Math.sin(Wd.time * 4.5));
        ctx.save();
        ctx.globalAlpha = vAlpha;
        ptext('PRESS ENTER OR TAP TO PLAY AGAIN', W / 2, 412, 2.1, '#fbbf24', 'center');
        ctx.restore();
      }
    }

    const medalOk = Wd.state === 'playing' || Wd.state === 'stageIntro' || Wd.state === 'stageClear' || Wd.state === 'storyDialogue' || Wd.state === 'chapterIntro' || Wd.state === 'bossDialogue';
    if (!Wd.photoMode && medalOk) {
      drawMedalToasts();
    }

    if (Wd.flash > 0 && !Wd.photoMode && !(R.Settings && R.Settings.data && R.Settings.data.reducedFlash)) {
      ctx.fillStyle = 'rgba(255,244,214,' + (Wd.flash * 0.55).toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    if (!Wd.photoMode) drawShaderOverlay();
    if (vignetteGrad && !Wd.photoMode) {
      ctx.fillStyle = vignetteGrad;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  R.Renderer = {
    init,
    render: () => render(false),
    renderPhotoClean: () => render(true),
    getParallaxStats: () => ({
      activeStageKey: lazyParallax.activeStageKey,
      layerCount: Object.keys(lazyParallax.layers).length,
      builds: lazyParallax.builds,
      clears: lazyParallax.clears
    })
  };
})(window.ROOK);
