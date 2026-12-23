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

  function shadow(x, y, rx, alpha) {
    ctx.fillStyle = 'rgba(0,0,0,' + (alpha == null ? 0.44 : alpha) + ')';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, Math.max(5, rx * 0.25), 0, 0, TAU);
    ctx.fill();
  }

  function ptext(s, x, y, scale, color, align, shadowOn) {
    s = String(s).toUpperCase();
    const cw = 6 * scale;
    const tw = s.length * cw - scale;
    let sx = x;
    if (align === 'center') sx = x - tw / 2;
    else if (align === 'right') sx = x - tw;

    const drawPass = (ox, oy, c) => {
      ctx.fillStyle = c;
      for (let i = 0; i < s.length; i++) {
        const g = R.FONT[s[i]] || R.FONT[' '];
        for (let row = 0; row < 7; row++) {
          const line = g[row];
          for (let col = 0; col < 5; col++) {
            if (line[col] === '1') {
              ctx.fillRect(
                Math.round(sx + i * cw + col * scale + ox),
                Math.round(y + row * scale + oy),
                Math.ceil(scale),
                Math.ceil(scale)
              );
            }
          }
        }
      }
    };
    if (shadowOn !== false) drawPass(Math.max(2, scale), Math.max(2, scale), 'rgba(4,6,14,0.88)');
    drawPass(0, 0, color || '#ffffff');
    return tw;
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

  // Dynamic Sunset -> Dusk -> Midnight Downtown!
  function drawDowntownBG(camX, t, dayProg) {
    const dp = clamp(dayProg || 0, 0, 1);
    const sky = ctx.createLinearGradient(0, 0, 0, Z_MIN);
    sky.addColorStop(0, mixColor([19, 24, 54], [4, 7, 22], dp));
    sky.addColorStop(0.42, mixColor([76, 38, 88], [15, 23, 56], dp));
    sky.addColorStop(0.78, mixColor([201, 76, 56], [42, 24, 62], dp));
    sky.addColorStop(1, mixColor([245, 158, 11], [74, 34, 68], dp));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, Z_MIN);

    // Twinkling stars fade in as night falls!
    if (dp > 0.15) {
      for (let s = 0; s < 32; s++) {
        const a = clamp((dp - 0.15) * 1.1, 0, 0.85) * (0.55 + 0.45 * Math.sin(t * 3 + s));
        ctx.fillStyle = 'rgba(226,240,255,' + a.toFixed(2) + ')';
        ctx.fillRect(hash(s * 17) * W, hash(s * 29) * 155, 2, 2);
      }
    }

    // Setting sun transforms into glowing night moon!
    const orbY = R.lerp(165, 86, dp);
    circ(W * 0.72, orbY, R.lerp(58, 34, dp), mixColor([253, 224, 71], [224, 242, 254], dp));
    if (dp < 0.55) {
      for (let s = 0; s < 5; s++) rect(W * 0.72 - 64, orbY + 9 + s * 10, 128, 3 + s * 0.6, 'rgba(201,76,56,' + (0.65 * (1 - dp * 1.6)).toFixed(2) + ')');
    }

    const farOff = camX * 0.18;
    const fbw = 96;
    const fStart = Math.floor(farOff / fbw) - 1;
    for (let i = fStart; i < fStart + 13; i++) {
      const bx = i * fbw - farOff;
      const bh = 95 + hash(i * 19) * 120;
      const bw = fbw - 10;
      rect(bx, Z_MIN - 72 - bh, bw, bh + 72, dp > 0.5 ? '#0e1326' : '#1a1a35');
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < Math.floor(bh / 22); r++) {
          if (hash(i * 53 + c * 11 + r * 29) > (0.58 - dp * 0.16)) {
            rect(bx + 10 + c * 18, Z_MIN - 62 - bh + r * 20, 9, 11, 'rgba(254,240,138,' + (0.62 + dp * 0.28).toFixed(2) + ')');
          }
        }
      }
    }

    const midOff = camX * 0.65;
    const mbw = 220;
    const mStart = Math.floor(midOff / mbw) - 1;
    for (let i = mStart; i < mStart + 7; i++) {
      const bx = i * mbw - midOff;
      const wallH = 148 + (hash(i * 31) > 0.5 ? 24 : 0);
      const wallCol = i % 2 === 0 ? '#272438' : '#322636';
      rect(bx, Z_MIN - wallH, mbw - 8, wallH, wallCol);
      rect(bx, Z_MIN - wallH, mbw - 8, 8, '#475569');
      rect(bx + 16, Z_MIN - 88, 76, 62, '#0f172a');
      rect(bx + 20, Z_MIN - 84, 68, 54, i % 3 === 0 ? '#1e3a5f' : '#312e81');
      rect(bx + 112, Z_MIN - 96, 82, 96, '#334155');
      for (let g = 0; g < 8; g++) rect(bx + 114, Z_MIN - 90 + g * 11, 78, 2, '#1e293b');
      const sign = NEON_SIGNS[Math.abs(i) % NEON_SIGNS.length];
      const flick = Math.sin(t * 18 + i * 7) > 0.94 ? 0.35 : 1;
      ctx.save();
      ctx.globalAlpha = flick;
      rect(bx + 18, Z_MIN - wallH + 18, 124, 24, '#090d1a');
      ctx.strokeStyle = sign[1];
      ctx.lineWidth = 2 + dp * 0.8;
      ctx.strokeRect(bx + 18, Z_MIN - wallH + 18, 124, 24);
      ptext(sign[0], bx + 80, Z_MIN - wallH + 24, 1.7, sign[1], 'center', false);
      ctx.restore();
    }

    rect(0, Z_MIN - 14, W, 24, '#64748b');
    rect(0, Z_MIN + 8, W, 5, '#334155');
    const tileOff = camX % 72;
    ctx.fillStyle = 'rgba(15,23,42,0.28)';
    for (let x = -tileOff; x < W; x += 72) ctx.fillRect(x, Z_MIN - 14, 2, 22);

    const roadGrad = ctx.createLinearGradient(0, Z_MIN + 12, 0, H);
    roadGrad.addColorStop(0, '#2e3444');
    roadGrad.addColorStop(0.55, '#202533');
    roadGrad.addColorStop(1, '#121622');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, Z_MIN + 12, W, H - (Z_MIN + 12));

    const dashOff = camX % 130;
    for (let x = -dashOff; x < W; x += 130) rect(x, (Z_MIN + Z_MAX) * 0.5 + 8, 66, 7, 'rgba(250,204,21,0.52)');

    // Streetlamps with brighter warm light cones as night falls!
    const lampOff = camX % 340;
    for (let x = -lampOff + 140; x < W + 80; x += 340) {
      rect(x, Z_MIN - 140, 6, 136, '#0f172a');
      rect(x, Z_MIN - 140, 28, 5, '#0f172a');
      if (dp > 0.25) {
        ctx.fillStyle = 'rgba(254,240,138,' + (0.14 * dp).toFixed(2) + ')';
        ctx.beginPath();
        ctx.moveTo(x + 26, Z_MIN - 134);
        ctx.lineTo(x - 16, Z_MIN + 26);
        ctx.lineTo(x + 70, Z_MIN + 26);
        ctx.closePath();
        ctx.fill();
      }
      circ(x + 26, Z_MIN - 134, 6, '#fde68a');
    }
  }

  function drawHighwayBG(dist, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, Z_MIN);
    sky.addColorStop(0, '#1e1b4b');
    sky.addColorStop(0.4, '#9d174d');
    sky.addColorStop(0.75, '#ea580c');
    sky.addColorStop(1, '#fde047');
    ctx.fillStyle = sky;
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
    const sky = ctx.createLinearGradient(0, 0, 0, Z_MIN);
    sky.addColorStop(0, '#040714');
    sky.addColorStop(0.55, '#0f172a');
    sky.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = sky;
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
    const roofGrad = ctx.createLinearGradient(0, Z_MIN - 6, 0, Z_MAX + 12);
    roofGrad.addColorStop(0, '#475569');
    roofGrad.addColorStop(0.5, '#334155');
    roofGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = roofGrad;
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
    const sky = ctx.createLinearGradient(0, 0, 0, Z_MIN);
    sky.addColorStop(0, '#041d24');
    sky.addColorStop(0.5, '#0f3d3e');
    sky.addColorStop(1, '#1e6b52');
    ctx.fillStyle = sky;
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

    const floorGrad = ctx.createLinearGradient(0, Z_MIN, 0, H);
    floorGrad.addColorStop(0, '#374151');
    floorGrad.addColorStop(0.5, '#1f2937');
    floorGrad.addColorStop(1, '#111827');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, Z_MIN, W, H - Z_MIN);

    const slabOff = camX % 120;
    ctx.strokeStyle = 'rgba(15,23,42,0.55)';
    ctx.lineWidth = 2;
    for (let x = -slabOff; x < W; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, Z_MIN);
      ctx.lineTo(x - 24, H);
      ctx.stroke();
    }
    rect(0, Z_MIN, W, 6, '#15803d');

    ctx.strokeStyle = 'rgba(186,230,253,0.28)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 36; i++) {
      const rx = ((hash(i * 19) * W - t * 170) % W + W) % W;
      const ry = (hash(i * 23) * H + t * 520) % H;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 16);
      ctx.stroke();
    }

    if (lightning > 0.05) {
      ctx.fillStyle = 'rgba(224,242,254,' + (lightning * 0.28).toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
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
    // Heavy stomping legs
    limb(-34, -32, -40 - step * 18, -4, 15, '#15803d');
    limb(24, -32, 30 + step * 18, -4, 15, '#15803d');
    // Armored body
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-6, -46, 52, 28, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Tail
    limb(-54, -44, -84, -36 + step * 6, 12, '#15803d');
    // Iconic Triceratops Frill Shield!
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(38, -58, 16, 30, -0.25, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Head + 3 fierce ivory charging horns!
    orect(40, -64, 34, 24, '#15803d');
    ocirc(54, -55, 4, '#fde047');
    ctx.fillStyle = '#fef9c3';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2;
    // Two brow horns + nose horn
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
    if (pr.type === 'parkedCar') {
      drawSyndicateCar(pr.x, pr.z, pr.hp, pr.maxHp, pr.wobble, 0, t);
      return;
    }
    const wob = pr.wobble > 0 ? Math.sin(pr.wobble * 60) * 4 : 0;
    shadow(pr.x, pr.z + 4, pr.type === 'dinoCage' ? 40 : pr.type === 'hydrant' ? 18 : 26, 0.45);
    ctx.save();
    ctx.translate(pr.x + wob, pr.z);

    if (pr.type === 'dinoCage') {
      // Steel Dino Cage with glowing Triceratops eyes inside!
      orect(-36, -64, 72, 64, '#1e293b');
      rect(-28, -54, 56, 46, '#052e16');
      // Glowing dino eyes peering out!
      const blink = Math.sin(t * 5) > -0.85;
      if (blink) {
        circ(-10, -34, 4, '#fde047');
        circ(10, -34, 4, '#fde047');
      }
      // Steel cage bars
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
      if (pk.id === 'pipe') {
        orect(-22, -4, 44, 6, '#cbd5e1');
        rect(12, -4, 10, 6, '#38bdf8');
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
      } else {
        orect(-18, -5, 32, 7, '#475569');
        orect(-14, 1, 9, 9, '#78350f');
      }
      ptext(wp.short, 0, -25, 1.35, '#7dd3fc', 'center');
    } else {
      const item = R.ITEMS[pk.id];
      if (pk.id === 'bbq') {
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
        orect(-14, -7, 28, 14, item.color);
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

    ocirc(-6, -46, 11, hero.palette.skin);
    orect(-15, -56, 20, 7, hero.palette.cap || hero.palette.hair);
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
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.clip();
    rect(x - r, y - r, r * 2, r * 2, hero.id === 'cyber' ? '#082f49' : '#1e3a5f');
    circ(x, y + 6, r * 0.62, hero.palette.skin);
    ctx.fillStyle = hero.palette.cap || hero.palette.hair;
    ctx.beginPath();
    ctx.arc(x, y - 2, r * 0.65, Math.PI, TAU);
    ctx.fill();
    rect(x + 2, y + 2, 10, 4, hero.id === 'cyber' ? '#22d3ee' : '#111827');
    ctx.restore();
    ctx.strokeStyle = hero.id === 'cyber' ? '#22d3ee' : '#fbbf24';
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
    if (d.type === 'boss_rex') {
      ctx.scale(0.8, 0.8);
      drawDinosaur({ type: 'boss_rex', def: R.ENEMY_TYPES.boss_rex, anim: 0, state: 'telegraph', flash: 0 });
    } else if (d.type === 'war_rig') {
      ctx.scale(0.52, 0.52);
      drawWarRig({ x: 0, z: 0, flash: 0 }, R.World.time);
    } else {
      const def = R.ENEMY_TYPES[d.type] || R.ENEMY_TYPES.boss_vice;
      drawFighterBody(def.colors, { anim: 0, state: 'idle', scale: 0.9, flash: 0, isBoss: true, isFlamer: !!def.flamer });
    }
    ctx.restore();

    ptext(d.role, 154, H - 124, 1.7, '#f87171');
    ptext(d.name, 154, H - 102, 2.8, '#fde047');
    ptext('"' + d.quote + '"', 154, H - 64, 2.1, '#ffffff');
    ptext('TAP OR ENTER TO FIGHT', W - 26, H - 28, 1.4, '#94a3b8', 'right');
  }

  function drawHUD() {
    const Wd = R.World;
    const p = Wd.player;
    const st = R.STAGES[Wd.stageIdx];
    const mode = R.MODES[Wd.modeIdx] || R.MODES[0];
    const hp = st.mode === 'cadillac' && Wd.car ? Wd.car.hp : p.hp;
    const maxHp = st.mode === 'cadillac' && Wd.car ? Wd.car.maxHp : p.maxHp;

    drawHeroPortrait(44, 42, 24, p.hero);
    ptext(p.hero.name, 78, 16, 2.2, '#fde047');
    ptext('x' + Wd.lives, 212, 17, 2.1, '#ffffff');
    drawBar(78, 38, 210, 14, hp / maxHp, hp > maxHp * 0.3 ? '#facc15' : '#ef4444', '#7f1d1d');

    // RAGE / OVERDRIVE or TURBO gauge right under HP!
    if (st.mode === 'cadillac' && Wd.car) {
      ptext('TURBO', 78, 59, 1.4, '#38bdf8');
      drawBar(138, 58, 150, 9, Wd.car.nitro / 100, '#22d3ee', '#082f49');
    } else {
      const rageFrac = p.rageT > 0 ? p.rageT / 8.0 : p.rage / 100;
      const rageCol = p.rageT > 0 ? '#fde047' : p.rage >= 100 ? '#f97316' : '#ea580c';
      ptext(p.rageT > 0 ? 'OVERDRIVE' : 'RAGE', 78, 59, 1.35, p.rageT > 0 ? '#fde047' : '#fb923c');
      drawBar(148, 58, 112, 9, rageFrac, rageCol, '#431407');
      if (p.rage >= 100 && p.rageT <= 0 && Math.floor(Wd.time * 5) % 2 === 0) {
        ptext('MAX!', 266, 58, 1.25, '#fde047');
      }
      if (p.mountedRaptor) {
        ptext('RAPTOR MOUNT HP ' + p.mountedRaptor.hp + '/3', 78, 76, 1.45, '#4ade80');
      } else if (p.weapon) {
        const wp = R.WEAPONS[p.weapon.id];
        ptext(wp.short + ' x' + p.weapon.uses, 78, 76, 1.55, '#38bdf8');
      } else if (p.carrying) {
        ptext('HOLDING ' + p.carrying.type + ' (HIT TO THROW)', 78, 76, 1.35, '#fbbf24');
      }
    }

    if (Wd.lastHitEnemy && !Wd.lastHitEnemy.def.boss && Wd.lastHitEnemy.hp > 0) {
      const e = Wd.lastHitEnemy;
      ptext(e.def.name, 78, 96, 1.5, '#fca5a5');
      drawBar(78, 111, 156, 8, e.hp / e.maxHp, '#f97316', '#450a0a');
    }

    // Center Header (Mode-specific!)
    if (mode.id === 'bossrush') {
      const mins = Math.floor(Wd.rushTimer / 60);
      const secs = (Wd.rushTimer % 60).toFixed(1).padStart(4, '0');
      ptext('BOSS RUSH ' + (Wd.rushIdx + 1) + '/3 · ' + mins + ':' + secs, W / 2, 16, 1.75, '#fca5a5', 'center');
    } else if (mode.id === 'endless') {
      ptext('ENDLESS SURVIVAL · WAVE ' + Wd.endlessWave, W / 2, 16, 1.75, '#4ade80', 'center');
    } else {
      ptext(st.code + ' · ' + st.title, W / 2, 16, 1.7, '#e2e8f0', 'center');
    }

    // Serverless Friend Challenge Target Strip in HUD
    if (R.Challenge && R.Challenge.active) {
      const ch = R.Challenge.active;
      if (Wd.challengeBannerT > 0) {
        rr(W / 2 - 190, 34, 380, 24, 6);
        ctx.fillStyle = 'rgba(22,163,74,0.92)';
        ctx.fill();
        ptext('CHALLENGE BEATEN!! +2000', W / 2, 41, 1.45, '#ffffff', 'center', false);
      } else if (!ch.beaten) {
        ptext('TARGET ' + ch.name + ': ' + ch.score, W / 2, 36, 1.35, '#facc15', 'center');
      }
    }

    // Right Score, HI & Gold
    ptext('SCORE ' + String(Math.floor(Wd.score)).padStart(7, '0'), W - 20, 16, 2.1, '#ffffff', 'right');
    ptext('HI ' + String(Math.floor(Wd.hi)).padStart(7, '0'), W - 20, 38, 1.55, '#94a3b8', 'right');
    if (mode.id === 'arcade') ptext('GOLD ' + Wd.gold + 'G', W - 20, 56, 1.55, '#facc15', 'right');

    if (st.mode === 'bonusCar' && Wd.bonusCar) {
      const secs = Math.ceil(Wd.bonusTimer);
      ptext('TIME ' + String(secs).padStart(2, '0'), W / 2, 42, 3.4, secs <= 8 ? '#ef4444' : '#fde047', 'center');
      drawBar(W / 2 - 160, 78, 320, 12, Wd.bonusCar.hp / Wd.bonusCar.maxHp, '#a855f7', '#1e1b4b');
      ptext('CAR INTEGRITY', W / 2, 96, 1.35, '#e2e8f0', 'center');
    }

    if (Wd.combo >= 2) {
      const s = 2.3 + Math.sin(Wd.time * 14) * 0.2;
      ptext(Wd.combo + ' HIT COMBO!', W - 20, 78, s, '#38bdf8', 'right');
    }

    if (Wd.goArrowTimer > 0 && Math.floor(Wd.time * 5) % 2 === 0) {
      const gx = W - 115;
      const gy = 148;
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(gx - 38, gy - 14);
      ctx.lineTo(gx + 16, gy - 14);
      ctx.lineTo(gx + 16, gy - 28);
      ctx.lineTo(gx + 54, gy);
      ctx.lineTo(gx + 16, gy + 28);
      ctx.lineTo(gx + 16, gy + 14);
      ctx.lineTo(gx - 38, gy + 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ptext('GO!', gx - 8, gy - 9, 2.4, '#991b1b', 'center', false);
    }

    const activeBoss = Wd.roadBoss || (Wd.bossRef && Wd.bossRef.hp > 0 ? Wd.bossRef : null);
    if (activeBoss) {
      const bName = activeBoss.name || activeBoss.def.name;
      const bw = 360;
      const bx = W / 2 - bw / 2;
      const by = 66;
      ptext(bName, W / 2, by - 18, 1.9, '#fca5a5', 'center');
      drawBar(bx, by, bw, 13, activeBoss.hp / activeBoss.maxHp, activeBoss.hp < activeBoss.maxHp * 0.45 ? '#ef4444' : '#f97316', '#450a0a');
    }
  }

  function drawLeaderboardTable(cx, y, limit) {
    const board = R.World.leaderboard || [];
    const tag = R.Leaderboard.isCloudActive() && R.World.cloudSynced ? 'GLOBAL HALL OF FAME' : 'HALL OF FAME';
    ptext(tag, cx, y, 2.0, '#fde047', 'center');
    board.slice(0, limit || 5).forEach((row, idx) => {
      const ry = y + 26 + idx * 20;
      const col = idx === 0 ? '#fde047' : idx === 1 ? '#e2e8f0' : '#94a3b8';
      const line = (idx + 1) + '. ' + row.name + '  ' + String(row.score).padStart(7, '0') + '  ' + row.hero;
      ptext(line, cx, ry, 1.55, col, 'center');
    });
  }

  // Between-Stage Gold Garage Mini-Shop Screen!
  function drawShop() {
    const Wd = R.World;
    const p = Wd.player;
    rect(0, 0, W, H, '#080e1d');
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1e293b');
    bg.addColorStop(1, '#090d1a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ptext('DOWNTOWN GARAGE SHOP', W / 2, 26, 3.8, '#fde047', 'center');
    ptext('GOLD: ' + Wd.gold + 'G   ·   HP: ' + Math.ceil(p.hp) + '/' + p.maxHp + '   ·   LIVES: x' + Wd.lives, W / 2, 72, 1.85, '#38bdf8', 'center');

    const cardW = 204;
    const gap = 18;
    const startX = (W - (cardW * 4 + gap * 3)) / 2;

    R.SHOP_ITEMS.forEach((it, i) => {
      const cx = startX + i * (cardW + gap);
      const cy = 128;
      const sel = i === Wd.shopSel;
      const canAfford = Wd.gold >= it.cost;
      rr(cx, cy, cardW, 210, 12);
      ctx.fillStyle = sel ? 'rgba(30,58,138,0.88)' : 'rgba(15,23,42,0.86)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : canAfford ? it.color : '#334155';
      ctx.lineWidth = sel ? 3.5 : 2;
      ctx.stroke();

      ptext(it.name, cx + cardW / 2, cy + 28, 1.75, it.color, 'center');
      ptext(it.desc, cx + cardW / 2, cy + 72, 1.35, '#e2e8f0', 'center');
      ptext(it.cost + 'G', cx + cardW / 2, cy + 124, 2.8, canAfford ? '#fde047' : '#ef4444', 'center');
      rr(cx + 28, cy + 162, cardW - 56, 30, 6);
      ctx.fillStyle = canAfford ? '#16a34a' : '#334155';
      ctx.fill();
      ptext(canAfford ? 'BUY' : 'LOW GOLD', cx + cardW / 2, cy + 171, 1.5, '#ffffff', 'center', false);
    });

    if (Wd.shopMsgT > 0 && Wd.shopMsg) {
      ptext(Wd.shopMsg, W / 2, 366, 2.3, '#4ade80', 'center');
    }

    // Next Stage button
    rr(W / 2 - 140, 412, 280, 48, 10);
    ctx.fillStyle = '#ea580c';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ptext('NEXT STAGE >', W / 2, 428, 2.4, '#ffffff', 'center');
    ptext('CLICK ANY ITEM TO BUY · PRESS ENTER FOR NEXT STAGE', W / 2, 484, 1.4, '#94a3b8', 'center');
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

  // Interactive Pause Menu (5 selectable & clickable buttons)
  function drawPauseMenu() {
    const Wd = R.World;
    const unlockedCount = R.Medals ? R.Medals.load().length : 0;
    rect(0, 0, W, H, 'rgba(4,7,18,0.78)');

    rr(290, 68, 380, 398, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('PAUSED', W / 2, 92, 4.2, '#fde047', 'center');

    const items = [
      { label: 'RESUME', col: '#4ade80' },
      { label: 'RESTART', col: '#38bdf8' },
      { label: 'MOVE LIST', col: '#fbbf24' },
      { label: 'MEDALS (' + unlockedCount + '/8)', col: '#c084fc' },
      { label: 'MAIN MENU', col: '#f87171' }
    ];

    items.forEach((it, idx) => {
      const by = 152 + idx * 54;
      const sel = idx === (Wd.pauseSel || 0);
      rr(330, by, 300, 44, 10);
      ctx.fillStyle = sel ? 'rgba(30,58,138,0.94)' : 'rgba(15,23,42,0.88)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : it.col;
      ctx.lineWidth = sel ? 3 : 1.8;
      ctx.stroke();
      ptext((sel ? '> ' : '') + it.label, W / 2, by + 14, 2.0, sel ? '#fde047' : it.col, 'center');
    });

    ptext('UP/DOWN + ENTER OR CLICK · ESC TO RESUME', W / 2, 436, 1.25, '#94a3b8', 'center');
  }

  // In-Game Move List Reference Modal
  function drawMoveList() {
    rect(0, 0, W, H, '#070b16');
    rr(52, 26, W - 104, H - 52, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('COMBAT MOVE LIST', W / 2, 44, 3.4, '#fde047', 'center');

    const leftMoves = [
      ['4-HIT COMBO', 'J / Z / ATK x4'],
      ['JUMP KICK', 'SPACE + J (BEATS SHIELDS!)'],
      ['BLITZ DASH KICK', 'DOUBLE-TAP OR SHIFT + J'],
      ['GRAB & THROW', 'WALK INTO FOE + DIR + J'],
      ['LIFT & HURL PROP', 'E OR UP+J NEAR CRATE/OIL']
    ];
    const rightMoves = [
      ['PERFECT DODGE', 'TAP E OR DASH AS HIT LANDS'],
      ['SPECIAL ATTACK', 'L / C / SP (360 CLEAR)'],
      ['RAGE OVERDRIVE', 'R OR SP AT 100% RAGE'],
      ['RAPTOR MOUNT', 'WALK ONTO FRIENDLY RAPTOR'],
      ['CADILLAC RAMPS', 'DRIVE RAMP -> CATCH RINGS']
    ];

    leftMoves.forEach((m, i) => {
      const y = 104 + i * 62;
      rr(78, y, 386, 52, 8);
      ctx.fillStyle = 'rgba(30,41,59,0.72)';
      ctx.fill();
      ptext(m[0], 94, y + 10, 1.65, '#fde047');
      ptext(m[1], 94, y + 32, 1.28, '#e2e8f0');
    });

    rightMoves.forEach((m, i) => {
      const y = 104 + i * 62;
      rr(496, y, 386, 52, 8);
      ctx.fillStyle = 'rgba(30,41,59,0.72)';
      ctx.fill();
      ptext(m[0], 512, y + 10, 1.65, '#38bdf8');
      ptext(m[1], 512, y + 32, 1.28, '#e2e8f0');
    });

    rr(W / 2 - 96, 444, 192, 42, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', W / 2, 458, 2.1, '#ffffff', 'center', false);
  }

  // 8 Arcade Achievements / Medals Showcase Screen
  function drawMedals() {
    const unlocked = R.Medals ? R.Medals.load() : [];
    rect(0, 0, W, H, '#070b16');
    rr(46, 24, W - 92, H - 48, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('ARCADE MEDALS (' + unlocked.length + '/8)', W / 2, 42, 3.3, '#fde047', 'center');

    R.MEDALS.forEach((m, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = 76 + col * 412;
      const by = 96 + row * 82;
      const has = unlocked.includes(m.id);

      rr(bx, by, 392, 70, 10);
      ctx.fillStyle = has ? 'rgba(30,58,138,0.68)' : 'rgba(15,23,42,0.85)';
      ctx.fill();
      ctx.strokeStyle = has ? m.color : '#334155';
      ctx.lineWidth = has ? 2.5 : 1.5;
      ctx.stroke();

      // Medal emblem
      ocirc(bx + 36, by + 35, 20, has ? m.color : '#1e293b', has ? '#fde047' : '#475569');
      ptext(has ? '*' : '?', bx + 36, by + 26, 2.5, has ? '#090d16' : '#64748b', 'center', false);

      ptext(m.name, bx + 70, by + 16, 1.7, has ? m.color : '#64748b');
      ptext(m.desc, bx + 70, by + 42, 1.2, has ? '#e2e8f0' : '#475569');
    });

    rr(W / 2 - 96, 446, 192, 42, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', W / 2, 460, 2.1, '#ffffff', 'center', false);
  }

  // Live Medal Unlock Toast sliding cleanly at top-center
  function drawMedalToasts() {
    const Wd = R.World;
    if (!Wd.medalToasts || Wd.medalToasts.length === 0) return;
    const mt = Wd.medalToasts[0];
    const inProg = clamp(mt.t / 0.35, 0, 1);
    const outProg = clamp((mt.life - mt.t) / 0.4, 0, 1);
    const alpha = Math.min(inProg, outProg);
    const y = R.lerp(-58, 72, inProg);

    ctx.save();
    ctx.globalAlpha = alpha;
    rr(W / 2 - 200, y, 400, 56, 10);
    ctx.fillStyle = 'rgba(6,10,24,0.94)';
    ctx.fill();
    ctx.strokeStyle = mt.color || '#fde047';
    ctx.lineWidth = 3;
    ctx.stroke();
    ocirc(W / 2 - 168, y + 28, 16, mt.color || '#fde047', '#ffffff');
    ptext('*', W / 2 - 168, y + 20, 2.2, '#090d16', 'center', false);
    ptext('MEDAL UNLOCKED: ' + mt.name, W / 2 + 16, y + 12, 1.45, mt.color || '#fde047', 'center');
    ptext(mt.desc, W / 2 + 16, y + 34, 1.15, '#e2e8f0', 'center');
    ctx.restore();
  }

  // Boss K.O. Slow-Mo Radial Burst + Perfect Dodge Cyan Edge Glow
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
      // Red/Gold Arcade Finish Radial Burst!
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

  // Title Screen with Authentic Arcade Attract Mode Cycle + Challenge Banner + Moves/Medals!
  function drawTitle() {
    const Wd = R.World;
    const cycle = Wd.titleIdle % 16;
    drawDowntownBG(Wd.time * 36, Wd.time, (Math.sin(Wd.time * 0.25) + 1) * 0.45);
    drawCadillac({ x: 250, z: 455, y: 0, boostT: 0, invuln: 0, hurtT: 0 }, R.HEROES[0], Wd.time);
    ctx.save();
    ctx.translate(720, 462);
    ctx.scale(-1, 1);
    drawDinosaur({ type: 'raptor', def: R.ENEMY_TYPES.raptor, anim: Wd.time * 7, state: 'approach', flash: 0 });
    ctx.restore();

    ctx.fillStyle = 'rgba(4,7,18,0.44)';
    ctx.fillRect(0, 0, W, H);

    // Serverless Friend Challenge Banner at very top when ?challenge=NAME-SCORE is present!
    if (R.Challenge && R.Challenge.active) {
      const ch = R.Challenge.active;
      rr(W / 2 - 255, 8, 510, 28, 8);
      ctx.fillStyle = ch.beaten ? 'rgba(22,163,74,0.92)' : 'rgba(180,83,9,0.94)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.stroke();
      const chTxt = ch.beaten
        ? 'CHALLENGE BEATEN! YOU BEAT ' + ch.name + ' (' + ch.score + ')'
        : 'FRIEND CHALLENGE: BEAT ' + ch.name + ' SCORE ' + ch.score + '!';
      ptext(chTxt, W / 2, 16, 1.4, '#ffffff', 'center', false);
    }

    // Attract Mode Slide 2: Hall of Fame Showcase (6s..11s)
    if (cycle >= 6 && cycle < 11) {
      rr(165, 58, W - 330, 320, 14);
      ctx.fillStyle = 'rgba(6,10,24,0.9)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ptext('ARCADE ATTRACT · TOP FIGHTERS', W / 2, 82, 2.1, '#38bdf8', 'center');
      drawLeaderboardTable(W / 2, 128, 7);
    } else if (cycle >= 11) {
      // Attract Mode Slide 3: Boss Gallery Showcase (11s..16s)
      rr(110, 56, W - 220, 324, 14);
      ctx.fillStyle = 'rgba(6,10,24,0.9)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ptext('WANTED: SYNDICATE BOSSES', W / 2, 80, 2.6, '#f87171', 'center');
      const bosses = [
        { type: 'boss_vice', x: 245, label: 'VICE' },
        { type: 'boss_conductor', x: 480, label: 'CONDUCTOR' },
        { type: 'boss_rex', x: 715, label: 'REX-MECH' }
      ];
      bosses.forEach((b) => {
        ctx.save();
        ctx.translate(b.x, 286);
        if (b.type === 'boss_rex') {
          ctx.scale(-0.78, 0.78);
          drawDinosaur({ type: 'boss_rex', def: R.ENEMY_TYPES.boss_rex, anim: Wd.time * 5, state: 'approach', flash: 0 });
        } else {
          const def = R.ENEMY_TYPES[b.type];
          drawFighterBody(def.colors, { anim: Wd.time * 4, state: 'idle', scale: 1.0, flash: 0, isBoss: true, isFlamer: !!def.flamer });
        }
        ctx.restore();
        ptext(b.label, b.x, 314, 1.8, '#fde047', 'center');
      });
    } else {
      // Classic Title Marquee (0..6s)
      rr(72, 44, W - 144, 152, 14);
      ctx.fillStyle = 'rgba(6,10,24,0.84)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(253,224,71,0.65)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ptext('ROOK: DINO STREETS', W / 2, 62, 6.0, '#fde047', 'center');
      ptext('LEGENDARY v5 · ARCADE · BOSS RUSH · ENDLESS', W / 2, 122, 1.8, '#38bdf8', 'center');
      ptext('RAPTOR MOUNTS · PERFECT DODGE · MEDALS · BOSS KO', W / 2, 158, 1.4, '#e2e8f0', 'center');
    }

    if (Math.floor(Wd.time * 2.5) % 2 === 0) {
      ptext('PRESS ENTER OR TAP TO START', W / 2, 404, 3.0, '#fbbf24', 'center');
    }

    // Corner Quick Buttons: MOVE LIST (bottom-left) & MEDALS (bottom-right)
    rr(34, 448, 148, 36, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.92)';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('MOVE LIST', 108, 460, 1.5, '#7dd3fc', 'center');

    const medCount = R.Medals ? R.Medals.load().length : 0;
    rr(W - 210, 448, 176, 36, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.92)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('MEDALS (' + medCount + '/8)', W - 122, 460, 1.45, '#fde047', 'center');

    const champ = Wd.leaderboard && Wd.leaderboard[0];
    if (champ) {
      ptext('TOP CHAMPION: ' + champ.name + ' · ' + String(champ.score).padStart(7, '0') + ' (' + champ.hero + ')', W / 2, 502, 1.7, '#f59e0b', 'center');
    }
  }

  // 4-Hero Character Select + Mode / Difficulty / Stage Selectors!
  function drawCharSelect() {
    const Wd = R.World;
    const cyberUnlocked = R.Unlocks.isCyberUnlocked();
    rect(0, 0, W, H, '#080e1d');
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#172554');
    bg.addColorStop(1, '#090d1a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ptext('SELECT FIGHTER, MODE & DIFFICULTY', W / 2, 22, 3.2, '#fde047', 'center');
    ptext('LEFT/RIGHT: HERO · ENTER OR DOUBLE-TAP CARD: FIGHT', W / 2, 58, 1.45, '#94a3b8', 'center');

    const cardW = 212;
    const gap = 16;
    const startX = (W - (cardW * 4 + gap * 3)) / 2;

    R.HEROES.forEach((h, i) => {
      const cx = startX + i * (cardW + gap);
      const cy = 88;
      const locked = h.secret && !cyberUnlocked;
      const sel = i === Wd.heroIdx;
      rr(cx, cy, cardW, 316, 12);
      ctx.fillStyle = locked ? 'rgba(9,13,26,0.92)' : sel ? 'rgba(30,58,138,0.88)' : 'rgba(15,23,42,0.84)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : locked ? '#334155' : 'rgba(148,163,184,0.34)';
      ctx.lineWidth = sel ? 4 : 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx + cardW / 2, cy + 150);
      shadow(0, 4, 24, 0.45);
      if (locked) {
        ctx.globalAlpha = 0.25;
      }
      drawFighterBody(h.palette, {
        anim: Wd.time * (sel && !locked ? 10 : 3),
        state: sel && !locked ? 'walk' : 'idle',
        scale: 1.32,
        flash: 0
      });
      ctx.restore();

      if (locked) {
        ptext('LOCKED', cx + cardW / 2, cy + 104, 2.6, '#f87171', 'center');
        ptext('CYBER-ROOK', cx + cardW / 2, cy + 178, 2.1, '#64748b', 'center');
        ptext('CLEAR GAME OR', cx + cardW / 2, cy + 216, 1.35, '#94a3b8', 'center');
        ptext('15,000 SCORE', cx + cardW / 2, cy + 236, 1.5, '#fde047', 'center');
        ptext('TO UNLOCK', cx + cardW / 2, cy + 258, 1.35, '#94a3b8', 'center');
      } else {
        ptext(h.name, cx + cardW / 2, cy + 172, 2.35, sel ? '#fde047' : '#ffffff', 'center');
        ptext(h.title, cx + cardW / 2, cy + 202, 1.3, h.palette.accent, 'center');
        const labels = [
          ['SPD', h.stats.speed, '#38bdf8'],
          ['PWR', h.stats.power, '#f97316'],
          ['TEC', h.stats.tech, '#4ade80']
        ];
        labels.forEach((row, rIdx) => {
          const sy = cy + 230 + rIdx * 22;
          ptext(row[0], cx + 16, sy, 1.35, '#cbd5e1');
          for (let b = 0; b < 5; b++) rect(cx + 62 + b * 27, sy, 22, 10, b < row[1] ? row[2] : '#1e293b');
        });
      }
    });

    // Bottom 3 Interactive Config Pills: MODE | DIFFICULTY | STARTING STAGE
    const mode = R.MODES[Wd.modeIdx] || R.MODES[0];
    const diff = R.DIFFICULTIES[Wd.diffIdx] || R.DIFFICULTIES[1];
    const st = R.STAGES[Wd.stageIdx] || R.STAGES[0];

    rr(34, 422, 252, 42, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('MODE: ' + mode.name, 160, 437, 1.65, '#7dd3fc', 'center');

    rr(302, 422, 224, 42, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = diff.color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('DIFF: ' + diff.name, 414, 437, 1.65, diff.color, 'center');

    rr(542, 422, 384, 42, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = mode.id === 'arcade' ? '#fde047' : '#475569';
    ctx.lineWidth = 2;
    ctx.stroke();
    const stageTxt = mode.id === 'arcade' ? st.code + ': ' + st.title : mode.desc;
    ptext(stageTxt, 734, 437, 1.5, mode.id === 'arcade' ? '#fde047' : '#94a3b8', 'center');

    ptext('CLICK ANY PILL OR PRESS Q:MODE · E:DIFF · UP/DOWN:STAGE', W / 2, 486, 1.35, '#94a3b8', 'center');
  }

  // Side-by-side DOWNLOAD SCORECARD & COPY CHALLENGE LINK buttons
  function drawShareButton(y) {
    const Wd = R.World;
    // Left button: Download PNG Scorecard
    rr(W / 2 - 246, y, 236, 38, 8);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('DOWNLOAD SCORECARD', W / 2 - 128, y + 13, 1.45, '#ffffff', 'center', false);

    // Right button: Copy Serverless Friend Challenge Link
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

    for (const pp of Wd.popups) {
      ctx.globalAlpha = clamp(1.25 - pp.t / pp.life, 0, 1);
      ptext(pp.text, pp.x - camX, pp.y, pp.scale, pp.color, 'center');
    }
    ctx.globalAlpha = 1;
  }

  /* ------------------------------------------------------------------------
     MAIN FRAME RENDER
     ------------------------------------------------------------------------ */
  function render() {
    const Wd = R.World;
    ctx.save();

    if (Wd.shake > 0.2) {
      ctx.translate((Math.random() * 2 - 1) * Wd.shake, (Math.random() * 2 - 1) * Wd.shake * 0.65);
    }

    if (Wd.state === 'title') {
      drawTitle();
    } else if (Wd.state === 'select') {
      drawCharSelect();
    } else if (Wd.state === 'shop') {
      drawShop();
    } else if (Wd.state === 'nameEntry') {
      drawNameEntry();
    } else if (Wd.state === 'moves') {
      drawMoveList();
    } else if (Wd.state === 'medals') {
      drawMedals();
    } else {
      const st = R.STAGES[Wd.stageIdx];
      const camX = st.mode === 'cadillac' ? 0 : Wd.camX;

      if (st.theme === 'downtown') drawDowntownBG(camX, Wd.time, Wd.dayProgress);
      else if (st.theme === 'highway') drawHighwayBG(Wd.roadDist, Wd.time);
      else if (st.theme === 'train') drawTrainBG(camX, Wd.trainScroll, Wd.time);
      else drawJungleBG(camX, Wd.time, Wd.lightning, Wd.lightningX);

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
        drawParticlesAndPopups(0);
      } else {
        ctx.save();
        ctx.translate(-camX, 0);

        // Ground-layer Combat Juice VFX: Impact Cracks, Shockwaves & Boss Missile Reticles
        if (R.Sprites) {
          for (const cr of Wd.cracks) R.Sprites.drawCrack(ctx, cr);
          for (const sw of Wd.shockwaves) R.Sprites.drawShockwave(ctx, sw);
          for (const rt of Wd.reticles) R.Sprites.drawReticle(ctx, rt, Wd.time);
        }

        const drawables = [];
        for (const pr of Wd.props) drawables.push({ z: pr.z, draw: () => drawProp(pr, Wd.time) });
        for (const g of Wd.geysers) drawables.push({ z: g.z + 1, draw: () => drawGeyser(g, Wd.time) });
        for (const pk of Wd.pickups) drawables.push({ z: pk.z, draw: () => drawPickup(pk) });
        for (const a of Wd.allies) drawables.push({ z: a.z, draw: () => drawTriceratops(a) });
        if (R.Sprites) {
          for (const m of Wd.mounts) {
            drawables.push({ z: m.z, draw: () => R.Sprites.drawWildMount(ctx, m, Wd.time, ptext) });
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
              const airScale = clamp(1 - p.y / 280, 0.55, 1);
              shadow(p.x, p.z + 4, (p.mountedRaptor ? 38 : 24) * airScale, 0.44 * airScale);
              if (p.invuln > 0 && Math.floor(Wd.time * 18) % 2 === 0 && p.state !== 'special') ctx.globalAlpha = 0.45;
              ctx.save();
              ctx.translate(p.x, p.z - p.y);
              ctx.scale(p.facing, 1);
              const fOpts = {
                anim: p.anim,
                state: p.state,
                comboStep: p.comboStep,
                weaponId: p.weapon ? p.weapon.id : null,
                scale: 1.05,
                flash: p.flash,
                rageOn: p.rageT > 0,
                carrying: p.carrying,
                ptext
              };
              if (p.mountedRaptor && R.Sprites) {
                R.Sprites.drawMountedHero(ctx, p, fOpts);
              } else {
                drawFighterBody(p.hero.palette, fOpts);
              }
              ctx.restore();
              ctx.globalAlpha = 1;
            }
          });
        }

        for (const e of Wd.enemies) {
          drawables.push({
            z: e.z,
            draw: () => {
              if (e.state === 'dead' && Math.floor(Wd.time * 20) % 2 === 0) ctx.globalAlpha = 0.35;
              const airScale = clamp(1 - e.y / 280, 0.55, 1);
              shadow(e.x, e.z + 4, 26 * (e.def.scale || 1) * airScale, 0.42 * airScale);
              ctx.save();
              ctx.translate(e.x, e.z - e.y);
              ctx.scale(e.facing, 1);
              if (e.def.dino) {
                drawDinosaur(e);
              } else {
                drawFighterBody(e.def.colors, {
                  anim: e.anim,
                  state: e.state,
                  comboStep: 2,
                  weaponId: e.def.ranged ? 'revolver' : null,
                  scale: e.def.scale || 1,
                  flash: e.flash,
                  isBoss: !!e.def.boss,
                  isKnife: !!e.def.hasKnife,
                  isFlamer: !!e.def.flamer,
                  isShield: !!e.def.shield
                });
              }
              ctx.restore();
              ctx.globalAlpha = 1;
            }
          });
        }

        drawables.sort((a, b) => a.z - b.z);
        for (const d of drawables) d.draw();

        // Foreground Comic Melee Slash Arcs!
        if (R.Sprites) {
          for (const sl of Wd.slashes) R.Sprites.drawSlash(ctx, sl);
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
            rect(pr.x - 18, py - 4, 36, 8, '#22d3ee');
            rect(pr.x - 12, py - 2, 24, 4, '#ffffff');
          } else {
            rect(pr.x - 10, py - 2.5, 20, 5, pr.color || '#fde047');
          }
        }

        ctx.restore();
        drawParticlesAndPopups(camX);
      }

      drawKOAndParryOverlays();
      drawHUD();

      if (Wd.state === 'bossDialogue') {
        drawBossDialogue();
      } else if (Wd.state === 'stageIntro') {
        rect(0, 184, W, 134, 'rgba(4,7,18,0.78)');
        rect(0, 184, W, 4, '#fde047');
        rect(0, 314, W, 4, '#fde047');
        ptext(st.code, W / 2, 202, 3.2, '#38bdf8', 'center');
        ptext(st.title, W / 2, 236, 4.4, '#fde047', 'center');
        ptext(st.subtitle, W / 2, 282, 1.85, '#e2e8f0', 'center');
      } else if (Wd.state === 'stageClear') {
        rect(0, 152, W, 204, 'rgba(4,7,18,0.84)');
        ptext(st.code + ' CLEAR!', W / 2, 176, 4.4, '#4ade80', 'center');
        if (Wd.bonusResult) {
          ptext(Wd.bonusResult.success ? 'PERFECT WRECK! +1 EXTRA LIFE!' : 'TIME UP! ' + Wd.bonusResult.pct + '% WRECKED', W / 2, 226, 2.1, '#38bdf8', 'center');
          ptext('BONUS +' + Wd.bonusResult.bonus, W / 2, 260, 2.6, '#fde047', 'center');
        } else {
          ptext('SCORE ' + String(Math.floor(Wd.score)).padStart(7, '0'), W / 2, 238, 2.8, '#fde047', 'center');
          ptext('GOLD ' + Wd.gold + 'G   ·   NEXT: GARAGE SHOP', W / 2, 282, 2.0, '#38bdf8', 'center');
        }
      } else if (Wd.state === 'paused') {
        drawPauseMenu();
      } else if (Wd.state === 'gameover') {
        rect(0, 0, W, H, 'rgba(4,7,18,0.86)');
        ptext('GAME OVER', W / 2, 42, 5.2, '#ef4444', 'center');
        ptext('SCORE ' + String(Math.floor(Wd.score)).padStart(7, '0') + '  ·  KOS ' + Wd.kos, W / 2, 102, 2.2, '#ffffff', 'center');
        drawLeaderboardTable(W / 2, 142, 5);
        drawShareButton(310);
        if (Wd.continues > 0) {
          ptext('CONTINUES LEFT: ' + Wd.continues, W / 2, 368, 2.1, '#38bdf8', 'center');
          if (Math.floor(Wd.time * 2.5) % 2 === 0) {
            ptext('ENTER TO CONTINUE · R TO RESTART', W / 2, 404, 2.0, '#fde047', 'center');
          }
        } else if (Math.floor(Wd.time * 2.5) % 2 === 0) {
          ptext('PRESS ENTER OR TAP TO PLAY AGAIN', W / 2, 388, 2.2, '#fde047', 'center');
        }
      } else if (Wd.state === 'victory') {
        rect(0, 0, W, H, 'rgba(4,7,18,0.88)');
        ptext('MISSION COMPLETE!', W / 2, 38, 4.6, '#fde047', 'center');
        ptext('FINAL SCORE ' + String(Math.floor(Wd.score)).padStart(7, '0') + '  ·  KOS ' + Wd.kos, W / 2, 98, 2.2, '#4ade80', 'center');
        drawLeaderboardTable(W / 2, 138, 5);
        drawShareButton(312);
        if (Math.floor(Wd.time * 2.5) % 2 === 0) {
          ptext('PRESS ENTER OR TAP TO PLAY AGAIN', W / 2, 384, 2.2, '#fbbf24', 'center');
        }
      }
    }

    drawMedalToasts();

    if (Wd.flash > 0) {
      ctx.fillStyle = 'rgba(255,244,214,' + (Wd.flash * 0.55).toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    if (vignetteGrad) {
      ctx.fillStyle = vignetteGrad;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  R.Renderer = { init, render };
})(window.ROOK);
