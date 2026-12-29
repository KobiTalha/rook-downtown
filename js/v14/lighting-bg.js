'use strict';
/* ============================================================================
   ROOK: DINO STREETS — v14.0.0 STAGE-MATCHED LIGHTING, PARALLAX & REFLECTIONS
   Adds horizon depth haze, directional streetlamp/ambient light cones aligned
   to sprite shading, subtle wet-asphalt reflections & curb/road detail, plus
   quality-scaled foreground parallax framing. Guaranteed 60fps.
   ============================================================================ */
(function (R) {
  const V14 = R.V14;
  if (!V14) return;

  const mistCache = Object.create(null);
  const washCache = Object.create(null);
  const coneStampCache = Object.create(null);

  function getMistGrad(ctx, theme, light, Z_MIN) {
    const k = theme + '|' + Z_MIN;
    if (mistCache[k]) return mistCache[k];
    const mist = ctx.createLinearGradient(0, 120, 0, Z_MIN);
    mist.addColorStop(0, 'rgba(0,0,0,0)');
    mist.addColorStop(0.55, light.amb);
    mist.addColorStop(1, 'rgba(0,0,0,0)');
    mistCache[k] = mist;
    return mist;
  }

  function getWashGrad(ctx, theme, light, W, H) {
    const k = theme + '|' + light.dir + '|' + W + '|' + H;
    if (washCache[k]) return washCache[k];
    const sx = light.dir > 0 ? W : 0;
    const ex = light.dir > 0 ? W * 0.52 : W * 0.48;
    const wash = ctx.createLinearGradient(sx, 0, ex, H * 0.65);
    wash.addColorStop(0, theme === 'volcano' ? 'rgba(249,115,22,0.11)' : 'rgba(253,230,138,0.07)');
    wash.addColorStop(1, 'rgba(0,0,0,0)');
    washCache[k] = wash;
    return wash;
  }

  function getConeStamp(theme, light, Z_MIN, Z_MAX) {
    const k = theme + '|' + light.dir + '|' + Z_MIN + '|' + Z_MAX;
    if (coneStampCache[k]) return coneStampCache[k];
    const skew = light.dir * 26;
    const padX = 110;
    const topY = 196;
    const w = padX * 2;
    const h = Math.max(40, (Z_MAX - topY) + 10);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const gctx = c.getContext('2d');
    const cx = padX;
    const g = gctx.createLinearGradient(cx, 0, cx + skew, (Z_MAX - 20) - topY);
    g.addColorStop(0, theme === 'volcano' ? 'rgba(251,146,60,0.15)' : theme === 'jungle' ? 'rgba(134,239,172,0.11)' : 'rgba(253,230,138,0.13)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    gctx.fillStyle = g;
    gctx.beginPath();
    gctx.moveTo(cx - 10, 0);
    gctx.lineTo(cx + 10, 0);
    gctx.lineTo(cx + 76 + skew, (Z_MAX - 15) - topY);
    gctx.lineTo(cx - 76 + skew, (Z_MAX - 15) - topY);
    gctx.closePath();
    gctx.fill();
    coneStampCache[k] = { canvas: c, ox: padX, oy: topY, skew };
    return coneStampCache[k];
  }

  function drawStageDepthAndLight(ctx, camX, t, theme, W, H, Z_MIN, Z_MAX) {
    const q = V14.getQuality();
    const light = V14.getStageLighting(theme);

    // 1. Mid-ground horizon atmospheric separation mist (cached gradient)
    ctx.fillStyle = getMistGrad(ctx, theme, light, Z_MIN);
    ctx.fillRect(0, 120, W, Z_MIN - 120);

    // 2. Crisp sidewalk curb bevel + asphalt depth gradient + storm grates
    const curbY = Z_MIN - 12;
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(0, curbY, W, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(0, curbY + 2, W, 5);

    const grateOff = ((camX * 0.96) % 280 + 280) % 280;
    ctx.fillStyle = 'rgba(2,6,23,0.48)';
    for (let x = -grateOff + 90; x < W + 60; x += 280) {
      ctx.fillRect(x, curbY + 8, 34, 8);
    }
    ctx.fillStyle = 'rgba(148,163,184,0.22)';
    for (let x = -grateOff + 90; x < W + 60; x += 280) {
      for (let g = 4; g < 32; g += 6) ctx.fillRect(x + g, curbY + 9, 2, 6);
    }

    if (q !== 'low') {
      // 3. Directional streetlamp / stage light cones via pre-rendered stamp (zero per-frame gradient!)
      const coneOff = ((camX * 0.85) % 320 + 320) % 320;
      const stamp = getConeStamp(theme, light, Z_MIN, Z_MAX);
      const skew = stamp.skew;
      for (let x = -coneOff + 140; x < W + 160; x += 320) {
        ctx.drawImage(stamp.canvas, (x - stamp.ox) | 0, stamp.oy);

        // Subtle wet-asphalt shimmer band right under each light cone / neon storefront
        const pulse = 0.78 + Math.sin(t * 2.4 + x * 0.02) * 0.22;
        ctx.globalAlpha = light.reflectAlpha * pulse;
        ctx.fillStyle = light.reflect;
        ctx.beginPath();
        ctx.ellipse(x + skew * 0.7, Z_MIN + 44, 54, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = light.reflectAlpha * 0.65 * pulse;
        ctx.fillStyle = light.key;
        ctx.beginPath();
        ctx.ellipse(x + skew * 0.9, Z_MAX - 24, 38, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 4. Subtle directional sky key-light wash from left or right edge (cached gradient)
      if (light.dir !== 0) {
        ctx.fillStyle = getWashGrad(ctx, theme, light, W, H);
        ctx.fillRect(0, 0, W, H * 0.7);
      }
    }
  }

  // Subtle top/edge foreground parallax framing (never covers fighters or mobile touch deck!)
  function drawForegroundDepth(ctx, camX, t, theme, W, H) {
    if (V14.getQuality() === 'low') return;
    ctx.save();
    const fgOff = ((camX * 1.45) % 560 + 560) % 560;
    ctx.fillStyle = 'rgba(4,7,18,0.52)';
    for (let x = -fgOff + 240; x < W + 160; x += 560) {
      if (theme === 'jungle') {
        // Subtle swaying canopy leaf silhouette at very bottom corners
        const sw = Math.sin(t * 2.2 + x) * 4;
        ctx.beginPath();
        ctx.moveTo(x - 42, H);
        ctx.quadraticCurveTo(x - 12 + sw, H - 38, x + 20 + sw, H - 24);
        ctx.lineTo(x + 48, H);
        ctx.closePath();
        ctx.fill();
      } else {
        // Subtle dark foreground street bollard / steel beam silhouette at bottom strip
        ctx.fillRect(x, H - 30, 14, 30);
        ctx.fillStyle = 'rgba(250,204,21,0.32)';
        ctx.fillRect(x + 2, H - 25, 10, 3);
        ctx.fillStyle = 'rgba(4,7,18,0.52)';
      }
    }
    ctx.restore();
  }

  V14.lighting = {
    drawStageDepthAndLight,
    drawForegroundDepth
  };
})(window.ROOK);
