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

  // Stage 5: VOLCANO CORE LAB (Molten Magma Sky, Obsidian Lab & Bubbling Lava River!)
  function drawVolcanoBG(camX, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, Z_MIN);
    sky.addColorStop(0, '#18050a');
    sky.addColorStop(0.45, '#450a0a');
    sky.addColorStop(0.82, '#9a3412');
    sky.addColorStop(1, '#ea580c');
    ctx.fillStyle = sky;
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
    const floorGrad = ctx.createLinearGradient(0, Z_MIN, 0, Z_MAX + 6);
    floorGrad.addColorStop(0, '#334155');
    floorGrad.addColorStop(0.5, '#1e293b');
    floorGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, Z_MIN, W, Z_MAX - Z_MIN + 8);
    rect(0, Z_MIN, W, 6, '#f97316');
    rect(0, Z_MAX + 2, W, 5, '#ea580c');

    const grateOff = camX % 96;
    ctx.strokeStyle = 'rgba(249,115,22,0.22)';
    ctx.lineWidth = 2;
    for (let x = -grateOff; x < W; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, Z_MIN + 6);
      ctx.lineTo(x, Z_MAX + 2);
      ctx.stroke();
    }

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
    const sky = ctx.createLinearGradient(0, 0, 0, Z_MIN);
    sky.addColorStop(0, '#09031f');
    sky.addColorStop(0.5, '#1e1048');
    sky.addColorStop(1, '#3b0764');
    ctx.fillStyle = sky;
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
    const floorGrad = ctx.createLinearGradient(0, Z_MIN, 0, H);
    floorGrad.addColorStop(0, '#1e1b4b');
    floorGrad.addColorStop(0.55, '#0f172a');
    floorGrad.addColorStop(1, '#090d1a');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, Z_MIN, W, H - Z_MIN);
    rect(0, Z_MIN, W, 5, '#e879f9');
    rect(0, Z_MAX + 4, W, 4, '#22d3ee');

    const tileOff = camX % 96;
    ctx.strokeStyle = 'rgba(34,211,238,0.22)';
    ctx.lineWidth = 2;
    for (let x = -tileOff; x < W; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, Z_MIN + 5);
      ctx.lineTo(x - 28, H);
      ctx.stroke();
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
      for (let i = 0; i < count; i++) {
        const rx = ((hash(i * 17) * W - t * 210) % W + W) % W;
        const ry = (hash(i * 31) * H + t * 580) % H;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 6, ry + 18);
        ctx.stroke();
      }
      ctx.restore();
    } else if (weather === 'fog') {
      ctx.save();
      const px = clamp(playerScreenX || W / 2, 100, W - 100);
      const py = clamp(playerScreenY || 380, 140, H - 60);
      const fg = ctx.createRadialGradient(px, py, 140, px, py, 460);
      fg.addColorStop(0, 'rgba(15,23,42,0)');
      fg.addColorStop(1, 'rgba(15,23,42,0.58)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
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
    if (pr.type === 'parkedCar') {
      drawSyndicateCar(pr.x, pr.z, pr.hp, pr.maxHp, pr.wobble, 0, t);
      return;
    }
    const wob = pr.wobble > 0 ? Math.sin(pr.wobble * 60) * 4 : 0;
    shadow(pr.x, pr.z + 4, pr.type === 'dinoCage' ? 40 : pr.type === 'hydrant' ? 18 : 26, 0.45);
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
      ptext(wp.short, 0, -25, 1.35, wp.accent || '#7dd3fc', 'center');
    } else {
      const item = R.ITEMS[pk.id];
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
      drawFighterBody(def.colors || def.palette, { anim: 0, state: 'idle', scale: 0.9, flash: 0, isBoss: true, isFlamer: !!def.flamer, isRival: d.type === 'boss_rival' });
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
      ptext(m.name, cx + cardW / 2, cy + 108, 1.75, m.color, 'center');
      ptext(m.desc, cx + cardW / 2, cy + 150, 1.25, '#e2e8f0', 'center');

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
      ptext('ROOK: DINO STREETS v7.0', 26, H - 34, 1.4, '#fde047');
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
        'PHOTO MODE · F:FILTER(' + filterNames[fIdx] + ') · G:FRAME(' + frameNames[frIdx] + ') · S:SAVE PNG · ESC:EXIT',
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
      drawFighterBody(pal, { anim: rp.idx * 0.8, state: fr.ps || 'attack', comboStep: 4, scale: 1.08, flash: 0, rageOn: true });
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
      else drawFighterBody(def.colors || def.palette, { anim: rp.idx, state: 'hurt', scale: def.scale || 1, flash: e.flash, isBoss: !!def.boss });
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
    const st = R.STAGES[Wd.stageIdx];
    const mode = R.MODES[Wd.modeIdx] || R.MODES[0];
    const hp = st.mode === 'cadillac' && Wd.car ? Wd.car.hp : p.hp;
    const maxHp = st.mode === 'cadillac' && Wd.car ? Wd.car.maxHp : p.maxHp;

    drawHeroPortrait(44, 42, 24, p.hero);
    ptext(p.hero.name + (Wd.ngPlus ? ' NG+' : ''), 78, 16, 2.0, '#fde047');
    ptext(mode.id === 'dojo' ? 'INF' : 'x' + Wd.lives, 232, 17, 2.0, mode.id === 'dojo' ? '#38bdf8' : '#ffffff');
    drawBar(78, 38, 210, 13, hp / maxHp, hp > maxHp * 0.3 ? '#facc15' : '#ef4444', '#7f1d1d');

    if (st.mode === 'cadillac' && Wd.car) {
      ptext('TURBO', 78, 58, 1.35, '#38bdf8');
      drawBar(138, 57, 150, 9, Wd.car.nitro / 100, '#22d3ee', '#082f49');
    } else if (st.mode === 'raptorChase' && Wd.raptorChase) {
      const rc = Wd.raptorChase;
      ptext('CHASE', 78, 58, 1.3, '#4ade80');
      drawBar(138, 57, 150, 9, clamp(rc.dist / rc.goal, 0, 1), '#4ade80', '#052e16');
      ptext('HIT:BITE · JUMP:LOG · SP:SPRINT', 78, 74, 1.15, '#fde047');
    } else {
      const rageFrac = p.rageT > 0 ? p.rageT / 8.0 : p.rage / 100;
      const rageCol = p.rageT > 0 ? '#fde047' : p.rage >= 100 ? '#f97316' : '#ea580c';
      ptext(p.rageT > 0 ? 'OVERDRIVE' : 'RAGE', 78, 56, p.rageT > 0 ? 1.05 : 1.25, p.rageT > 0 ? '#fde047' : '#fb923c');
      drawBar(150, 56, 110, 8, rageFrac, rageCol, '#431407');
      if (p.rage >= 100 && p.rageT <= 0 && Math.floor(Wd.time * 5) % 2 === 0) {
        ptext('SUPER!', 266, 56, 1.15, '#fde047');
      }
      // #1 Guard Meter Bar right below Rage!
      const gFrac = p.maxGuard > 0 ? clamp(p.guard / p.maxGuard, 0, 1) : 1;
      ptext('GUARD', 78, 70, 1.1, p.guardBreakT > 0 ? '#ef4444' : '#38bdf8');
      drawBar(150, 70, 110, 6, gFrac, p.guardBreakT > 0 ? '#ef4444' : '#38bdf8', '#082f49');

      // #49 Mounted Raptor Clear Controls Hint / Weapon / Carrying Status
      if (p.mountedRaptor) {
        ptext('RAPTOR HP ' + p.mountedRaptor.hp + '/' + (p.mountedRaptor.maxHp || 3) + ' · HIT:BITE · SP:TAIL · E:DISMOUNT', 78, 84, 1.15, '#4ade80');
      } else if (p.weapon) {
        const wp = R.WEAPONS[p.weapon.id];
        const maxU = p.weapon.maxUses || (wp ? wp.uses : 10);
        ptext(wp.short + ' x' + p.weapon.uses, 78, 84, 1.3, wp.accent || '#38bdf8');
        drawBar(176, 86, 86, 6, p.weapon.uses / maxU, wp.accent || '#38bdf8', '#0f172a');
      } else if (p.carrying) {
        ptext('HOLDING ' + p.carrying.type + ' (HIT TO THROW)', 78, 84, 1.25, '#fbbf24');
      }
    }

    if (Wd.lastHitEnemy && !Wd.lastHitEnemy.def.boss && Wd.lastHitEnemy.hp > 0) {
      const e = Wd.lastHitEnemy;
      const eName = (e.elite ? e.elite.toUpperCase() + ' ' : '') + e.def.name;
      ptext(eName, 78, 102, 1.35, e.elite === 'gold' ? '#fde047' : '#fca5a5');
      drawBar(78, 116, 156, 7, e.hp / e.maxHp, '#f97316', '#450a0a');
    }

    // Center Header (All 8 Modes + Secret Vault!)
    if (Wd.inSecretRoute) {
      ptext('SECRET VAULT · MECHA-TRICERATOPS', W / 2, 16, 1.7, '#fde047', 'center');
    } else if (mode.id === 'bossrush' || mode.id === 'bossrushex') {
      const mins = Math.floor(Wd.rushTimer / 60);
      const secs = (Wd.rushTimer % 60).toFixed(1).padStart(4, '0');
      const totalB = R.Engine && R.Engine.getRushRoster ? R.Engine.getRushRoster().length : 4;
      const tag = mode.id === 'bossrushex' ? 'BOSS RUSH EX ' : 'BOSS RUSH ';
      ptext(tag + (Wd.rushIdx + 1) + '/' + totalB + ' · ' + mins + ':' + secs, W / 2, 16, 1.65, mode.id === 'bossrushex' ? '#f43f5e' : '#fca5a5', 'center');
    } else if (mode.id === 'endless') {
      ptext('ENDLESS SURVIVAL · WAVE ' + Wd.endlessWave, W / 2, 16, 1.75, '#4ade80', 'center');
    } else if (mode.id === 'daily') {
      const modName = Wd.dailyMod ? Wd.dailyMod.name : 'DAILY RUN';
      ptext('DAILY: ' + modName + ' · WAVE ' + Wd.endlessWave, W / 2, 16, 1.65, '#f43f5e', 'center');
    } else if (mode.id === 'timeattack') {
      const best = Wd.taGhostBest ? ' · BEST ' + Wd.taGhostBest.time.toFixed(1) + 'S' : '';
      ptext('TIME ATTACK · ' + Wd.taTimer.toFixed(2) + 'S' + best, W / 2, 16, 1.65, '#facc15', 'center');
    } else if (mode.id === 'randomizer') {
      const seed = R.Randomizer ? R.Randomizer.seed : 'SEED';
      ptext('RANDOMIZER #' + seed + ' · ' + st.code, W / 2, 16, 1.65, '#c084fc', 'center');
    } else if (mode.id === 'dojo') {
      ptext('DOJO · Q:PARRY U:HEAVY T:TAUNT 1:WPN 2:RAPTOR 3:FOE', W / 2, 16, 1.35, '#38bdf8', 'center');
    } else {
      ptext(st.code + ' · ' + st.title, W / 2, 16, 1.7, '#e2e8f0', 'center');
    }

    // #25 Weather Gameplay Effect Tag!
    if (Wd.weather) {
      const wMap = { rain: 'RAIN: SLIPPERY', fog: 'FOG: LOW VIS', heat: 'HEAT: +35% RAGE' };
      const wCol = { rain: '#7dd3fc', fog: '#cbd5e1', heat: '#fb923c' };
      ptext(wMap[Wd.weather] || '', W / 2, 34, 1.15, wCol[Wd.weather] || '#94a3b8', 'center');
    }

    if (R.Challenge && R.Challenge.active) {
      const ch = R.Challenge.active;
      if (Wd.challengeBannerT > 0) {
        rr(W / 2 - 190, 48, 380, 24, 6);
        ctx.fillStyle = 'rgba(22,163,74,0.92)';
        ctx.fill();
        ptext('CHALLENGE BEATEN!! +2000', W / 2, 55, 1.45, '#ffffff', 'center', false);
      } else if (!ch.beaten) {
        ptext('TARGET ' + ch.name + ': ' + ch.score, W / 2, 48, 1.25, '#facc15', 'center');
      }
    }

    // Right Score, HI, Gold & Life Shards (or Dojo Damage Tracker!)
    if (mode.id === 'dojo') {
      ptext('COMBO DMG ' + Wd.dojoDmg, W - 20, 16, 2.0, '#fde047', 'right');
      ptext('BEST DMG  ' + Wd.dojoMaxDmg, W - 20, 38, 1.55, '#4ade80', 'right');
      ptext('L-H / L-L-H: BRANCH · Q:PARRY', W - 20, 56, 1.15, '#94a3b8', 'right');
    } else {
      ptext('SCORE ' + String(Math.floor(Wd.score)).padStart(7, '0'), W - 20, 16, 2.1, '#ffffff', 'right');
      ptext('HI ' + String(Math.floor(Wd.hi)).padStart(7, '0'), W - 20, 38, 1.55, '#94a3b8', 'right');
      if (mode.id === 'arcade' || mode.id === 'randomizer') {
        const shardTxt = Wd.lifeShards > 0 ? '  SHARD ' + Wd.lifeShards + '/3' : '';
        ptext('GOLD ' + Wd.gold + 'G' + shardTxt, W - 20, 56, 1.4, '#facc15', 'right');
      }
    }

    if (st.mode === 'bonusCar' && Wd.bonusCar) {
      const secs = Math.ceil(Wd.bonusTimer);
      ptext('TIME ' + String(secs).padStart(2, '0'), W / 2, 42, 3.4, secs <= 8 ? '#ef4444' : '#fde047', 'center');
      drawBar(W / 2 - 160, 78, 320, 12, Wd.bonusCar.hp / Wd.bonusCar.maxHp, '#a855f7', '#1e1b4b');
      ptext('CAR INTEGRITY', W / 2, 96, 1.35, '#e2e8f0', 'center');
    } else if (st.mode === 'bonusTarget') {
      const secs = Math.ceil(Wd.bonusTimer);
      ptext('TIME ' + String(secs).padStart(2, '0'), W / 2, 42, 3.4, secs <= 6 ? '#ef4444' : '#fde047', 'center');
      drawBar(W / 2 - 160, 78, 320, 12, clamp(Wd.bonusHits / 15, 0, 1), '#4ade80', '#1e293b');
      ptext('DRONES DESTROYED: ' + Wd.bonusHits + ' / 15 (+1UP)', W / 2, 96, 1.35, '#fde047', 'center');
    }

    if (Wd.combo >= 2) {
      const s = 2.3 + Math.sin(Wd.time * 14) * 0.2;
      ptext(Wd.combo + ' HIT COMBO!', W - 20, 76, s, '#38bdf8', 'right');
    }

    // Live Combo Style Rank Badge (D -> SSS)!
    if (Wd.stylePts >= 15 && R.Engine && R.Engine.getStyleRank) {
      const sr = R.Engine.getStyleRank();
      ptext(sr.rank, W - 24, 102, 3.6, sr.color, 'right');
      ptext(sr.label + ' x' + sr.mult.toFixed(1), W - 24, 132, 1.25, sr.color, 'right');
    }

    if (Wd.goArrowTimer > 0 && Math.floor(Wd.time * 5) % 2 === 0) {
      const gx = W - 115;
      const gy = 176;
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

    const activeBoss = Wd.roadBoss || (Wd.raptorChase && Wd.raptorChase.boss) || (Wd.bossRef && Wd.bossRef.hp > 0 ? Wd.bossRef : null);
    if (activeBoss) {
      const bName = activeBoss.mutated
        ? 'MUTANT FESSENDEN'
        : activeBoss.rivalHero
          ? 'DARK ' + activeBoss.rivalHero.name
          : (activeBoss.name || (activeBoss.def && activeBoss.def.name) || 'BOSS');
      const bw = 360;
      const bx = W / 2 - bw / 2;
      const by = 68;
      ptext(bName + (activeBoss.desperation ? ' [DESPERATION]' : ''), W / 2, by - 16, 1.75, activeBoss.mutated ? '#c084fc' : activeBoss.desperation ? '#ef4444' : '#fca5a5', 'center');
      drawBar(bx, by, bw, 12, activeBoss.hp / activeBoss.maxHp, activeBoss.mutated ? '#a855f7' : activeBoss.hp < activeBoss.maxHp * 0.35 ? '#ef4444' : '#f97316', '#450a0a');
      // #8 Visible Boss Stagger / Armor Meter!
      if (activeBoss.maxArmor > 0) {
        drawBar(bx + 40, by + 16, bw - 80, 5, (activeBoss.armor || 0) / activeBoss.maxArmor, activeBoss.staggerBrokenT > 0 ? '#ef4444' : '#38bdf8', '#082f49');
      }
    }

    // #50 FPS Counter & Auto Low-Quality Indicator!
    const cfg = R.Settings && R.Settings.data;
    if ((cfg && cfg.showFps) || Wd.lowQualityActive) {
      const fpsTxt = (Wd.fps || 60) + ' FPS' + (Wd.lowQualityActive ? ' [LOW-Q]' : '');
      ptext(fpsTxt, W - 14, H - 18, 1.2, Wd.fps < 42 ? '#facc15' : '#4ade80', 'right');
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
      { x: 74, y: 300, label: 'CITY' },
      { x: 174, y: 215, label: 'CAR' },
      { x: 274, y: 300, label: 'HWY' },
      { x: 374, y: 210, label: 'SUBWAY' },
      { x: 478, y: 300, label: 'CHASE' },
      { x: 580, y: 215, label: 'DRONES' },
      { x: 682, y: 300, label: 'SWAMP' },
      { x: 784, y: 210, label: 'VOLCANO' },
      { x: 886, y: 295, label: 'ZOO EX' }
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
      ptext(n.label, n.x, n.y + 28, 1.1, cur ? '#fde047' : '#cbd5e1', 'center');
    });

    const st = R.STAGES[target] || R.STAGES[0];
    rr(140, 392, W - 280, 78, 12);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ptext('NEXT: ' + st.code + ' · ' + st.title, W / 2, 410, 2.0, '#fde047', 'center');
    ptext(st.subtitle, W / 2, 442, 1.35, '#38bdf8', 'center');
    ptext('ENTER OR TAP TO LAUNCH', W / 2, 496, 1.4, '#94a3b8', 'center');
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

  // Interactive Pause Menu (7 buttons incl. #39 PHOTO MODE & #33 ACHIEVEMENTS!)
  function drawPauseMenu() {
    const Wd = R.World;
    const achCount = R.Achievements ? R.Achievements.load().length : 0;
    const achTotal = R.ACHIEVEMENT_LIST ? R.ACHIEVEMENT_LIST.length : 32;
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
      ptext((sel ? '> ' : '') + it.label, W / 2, by + 13, 1.7, sel ? '#fde047' : it.col, 'center');
    });

    ptext('UP/DOWN + ENTER OR CLICK · ESC TO RESUME', W / 2, 474, 1.15, '#94a3b8', 'center');
  }

  // In-Game Move List Reference Modal (v7.0.0 Combat Depth + #49 Mounted Raptor Moves!)
  function drawMoveList() {
    rect(0, 0, W, H, '#070b16');
    rr(42, 18, W - 84, H - 36, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('COMBAT MOVE LIST (v7.0)', W / 2, 34, 3.0, '#fde047', 'center');

    const leftMoves = [
      ['BRANCHING COMBOS', 'L-H GUARD CRUSH · L-L-H SLAM · L-L-L-H BOUNCE'],
      ['BLOCK & TIMED PARRY', 'HOLD Q / BLK · TAP RIGHT BEFORE HIT = PARRY!'],
      ['DASH-CANCEL & BACK', 'SHIFT MID-COMBO CANCEL · ATK FOE BEHIND YOU'],
      ['OTG & GRAB FINISHER', 'HEAVY ON DOWNED FOE · GRAB+ATK = HERO SLAM'],
      ['TAUNT & COUNTER-HIT', 'PRESS T (+RAGE!) · HIT WHIFFING FOE = SLOW-MO'],
      ['WEAPON FINISHERS', '3RD HIT: MELEE SPIN / GUN FAN / HEAVY SALVO']
    ];
    const rightMoves = [
      ['AIR LAUNCHER & WALL', 'UP+ATK LAUNCH · SMASH FOES INTO SCREEN EDGE'],
      ['CINEMATIC SUPER', 'R / SP AT 100% RAGE (5 HERO SUPERS!)'],
      ['MOUNT RAPTOR (#49)', 'WALK TO RAPTOR OR PRESS E NEARBY TO MOUNT'],
      ['MOUNTED: BITE / TAIL', 'MOUNTED HIT = BITE · MOUNTED SP = TAIL SWEEP'],
      ['MOUNTED: DISMOUNT', 'PRESS E / ACTION WHILE RIDING TO DISMOUNT'],
      ['TRAINING DOJO KEYS', '1:WEAPON · 2:RAPTOR · 3:FOE · PHOTO IN PAUSE']
    ];

    leftMoves.forEach((m, i) => {
      const y = 84 + i * 58;
      rr(62, y, 408, 49, 8);
      ctx.fillStyle = 'rgba(30,41,59,0.75)';
      ctx.fill();
      ptext(m[0], 76, y + 8, 1.45, '#fde047');
      ptext(m[1], 76, y + 29, 1.05, '#e2e8f0');
    });

    rightMoves.forEach((m, i) => {
      const y = 84 + i * 58;
      rr(490, y, 408, 49, 8);
      ctx.fillStyle = 'rgba(30,41,59,0.75)';
      ctx.fill();
      ptext(m[0], 504, y + 8, 1.45, '#38bdf8');
      ptext(m[1], 504, y + 29, 1.05, '#e2e8f0');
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
      const y = 98 + i * 42;
      const active = R.Audio.currentTrack === tr.id;
      rr(68, y, 400, 35, 8);
      ctx.fillStyle = active ? 'rgba(88,28,135,0.88)' : 'rgba(30,41,59,0.75)';
      ctx.fill();
      ctx.strokeStyle = active ? '#fde047' : '#475569';
      ctx.lineWidth = active ? 2.5 : 1.5;
      ctx.stroke();
      ptext((active ? '> ' : '') + (i + 1) + '. ' + tr.title, 84, y + 11, 1.35, active ? '#fde047' : '#e2e8f0');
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
      ptext(sx.label, bx + 96, by + 14, 1.4, '#fef08a', 'center');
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
    const achTotal = R.ACHIEVEMENT_LIST ? R.ACHIEVEMENT_LIST.length : 32;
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

  // Settings Menu: Touch, Accessibility, FPS/Quality (#50) & 8 Key Remaps!
  function drawSettings() {
    const Wd = R.World;
    const cfg = R.Settings ? R.Settings.data : { touchScale: 1, touchOpacity: 0.9, screenShake: true, reducedFlash: false, autoCombo: false, showFps: false, lowQuality: 'auto', keys: {} };

    rect(0, 0, W, H, '#070b16');
    rr(38, 18, W - 76, H - 36, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('SETTINGS & CONTROLS', W / 2, 32, 3.0, '#fde047', 'center');
    ptext('OPTIONS & PERFORMANCE (CLICK)', 262, 72, 1.35, '#38bdf8', 'center');
    ptext('KEY REMAP (CLICK THEN PRESS KEY)', 696, 72, 1.35, '#fbbf24', 'center');

    const leftRows = [
      ['TOUCH SIZE', Math.round((cfg.touchScale || 1) * 100) + '%', '#38bdf8'],
      ['TOUCH OPACITY', Math.round((cfg.touchOpacity || 0.9) * 100) + '%', '#38bdf8'],
      ['SCREEN SHAKE', cfg.screenShake ? 'ON' : 'OFF', cfg.screenShake ? '#4ade80' : '#f87171'],
      ['REDUCED FLASH', cfg.reducedFlash ? 'ON' : 'OFF', cfg.reducedFlash ? '#4ade80' : '#94a3b8'],
      ['AUTO-COMBO HOLD', cfg.autoCombo ? 'ON' : 'OFF', cfg.autoCombo ? '#4ade80' : '#94a3b8'],
      ['FPS COUNTER', cfg.showFps ? 'ON' : 'OFF', cfg.showFps ? '#4ade80' : '#94a3b8'],
      ['GRAPHICS QUALITY', String(cfg.lowQuality || 'auto').toUpperCase(), '#facc15']
    ];

    leftRows.forEach((row, i) => {
      const y = 94 + i * 48;
      const focused = (Wd.settingsSel || 0) === i;
      rr(58, y, 408, 41, 8);
      ctx.fillStyle = focused ? 'rgba(51,65,85,0.92)' : 'rgba(30,41,59,0.8)';
      ctx.fill();
      ctx.strokeStyle = focused ? '#fde047' : row[2];
      ctx.lineWidth = focused ? 2.6 : 1.6;
      ctx.stroke();
      ptext((focused ? '> ' : '') + row[0], 74, y + 14, 1.4, focused ? '#fde047' : '#e2e8f0');
      ptext(row[1], 450, y + 14, 1.55, row[2], 'right');
    });

    const keyRows = [
      ['attack', 'LIGHT ATTACK'],
      ['heavy', 'HEAVY / OTG'],
      ['jump', 'JUMP'],
      ['special', 'SPECIAL'],
      ['block', 'BLOCK / PARRY'],
      ['action', 'ACTION / MOUNT'],
      ['rage', 'RAGE / SUPER'],
      ['taunt', 'TAUNT (+RAGE)']
    ];

    keyRows.forEach((kr, i) => {
      const y = 94 + i * 42;
      const listening = Wd.remapAction === kr[0];
      rr(492, y, 410, 36, 7);
      ctx.fillStyle = listening ? 'rgba(180,83,9,0.88)' : 'rgba(30,41,59,0.8)';
      ctx.fill();
      ctx.strokeStyle = listening ? '#fde047' : '#fbbf24';
      ctx.lineWidth = listening ? 2.6 : 1.5;
      ctx.stroke();
      ptext(kr[1], 508, y + 12, 1.35, '#e2e8f0');
      const code = (cfg.keys && cfg.keys[kr[0]]) || '';
      const disp = listening ? 'PRESS KEY...' : code.replace(/^Key/, '').replace(/^Digit/, '');
      ptext(disp, 886, y + 12, 1.45, listening ? '#fde047' : '#38bdf8', 'right');
    });

    rr(264, 450, 210, 40, 10);
    ctx.fillStyle = '#475569';
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('RESET DEFAULTS', 369, 463, 1.55, '#ffffff', 'center', false);

    rr(496, 450, 192, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', 592, 463, 1.85, '#ffffff', 'center', false);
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

  // #47 CHALLENGES HUB SCREEN (Daily Run, Friend Challenge Links, Randomizer Seed, Achievements!)
  function drawChallengesHub() {
    const Wd = R.World;
    const achCount = R.Achievements ? R.Achievements.load().length : 0;
    const daily = R.Daily || { dateKey: 'TODAY', mod: { name: 'HYPER RUSH', desc: 'FAST ARCADE CHALLENGE' } };
    const seed = R.Randomizer ? R.Randomizer.seed : 'DINO77';
    const activeCh = R.Challenge && R.Challenge.active;

    rect(0, 0, W, H, '#070b16');
    rr(42, 20, W - 84, H - 40, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('CHALLENGES & SEED HUB', W / 2, 36, 3.2, '#fde047', 'center');

    const cards = [
      {
        title: 'DAILY CHALLENGE (' + daily.dateKey + ')',
        sub: daily.mod.name + ' · ' + (daily.mod.desc || 'DAILY SEED'),
        btn: 'PLAY DAILY RUN >',
        col: '#f43f5e'
      },
      {
        title: 'RANDOMIZER SEED #' + seed,
        sub: 'SCRAMBLED FOES, WEAPONS & MUSIC · CLICK TO PLAY',
        btn: 'PLAY RANDOMIZER >',
        col: '#c084fc'
      },
      {
        title: activeCh ? 'FRIEND TARGET: ' + activeCh.name + ' (' + activeCh.score + ')' : 'FRIEND CHALLENGE LINK',
        sub: activeCh ? (activeCh.beaten ? 'BEATEN! SHARE YOUR OWN NEW SCORE!' : 'BEAT THIS SCORE IN ANY MODE!') : 'COPY A SERVERLESS LINK WITH YOUR HIGH SCORE!',
        btn: Wd.copyMsgT > 0 ? 'LINK COPIED!' : 'COPY FRIEND LINK',
        col: '#facc15'
      },
      {
        title: 'ACHIEVEMENTS & REWARDS (' + achCount + '/32)',
        sub: 'EARN SKILL POINTS (SP) & UNLOCK 5TH HERO KAI!',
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

      ptext(c.title, bx + 201, by + 22, 1.45, c.col, 'center');
      ptext(c.sub, bx + 201, by + 56, 1.05, '#e2e8f0', 'center');

      rr(bx + 56, by + 92, 290, 34, 8);
      ctx.fillStyle = c.col;
      ctx.fill();
      ptext(c.btn, bx + 201, by + 102, 1.35, '#090d16', 'center', false);
    });

    // Reroll Seed + Copy Seed + Back
    rr(140, 444, 210, 40, 10);
    ctx.fillStyle = '#7e22ce';
    ctx.fill();
    ctx.strokeStyle = '#e9d5ff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('REROLL SEED', 245, 457, 1.55, '#ffffff', 'center', false);

    rr(376, 444, 210, 40, 10);
    ctx.fillStyle = '#d97706';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('COPY SEED LINK', 481, 457, 1.5, '#ffffff', 'center', false);

    rr(614, 444, 200, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', 714, 457, 1.9, '#ffffff', 'center', false);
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

      ptext(sk.name, bx + 96, by + 22, 1.6, sk.color, 'center');
      ptext(sk.desc, bx + 96, by + 56, 1.05, '#e2e8f0', 'center');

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

    rr(W / 2 - 96, 444, 192, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', W / 2, 457, 2.0, '#ffffff', 'center', false);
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
    ptext('BACK', W / 2, 457, 2.0, '#ffffff', 'center', false);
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
    drawFighterBody(pal, { anim: Wd.time * 8, state: 'walk', scale: 1.85, flash: 0 });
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

  // #34 COLLECTIBLE LORE CARDS & DINOSAUR ENCYCLOPEDIA (CODEX)!
  function drawCodex() {
    const Wd = R.World;
    const tab = Wd.codexTab || 0; // 0 = LORE CARDS, 1 = DINO CODEX
    const ownedLore = R.Codex ? R.Codex.loadLore() : [];
    const seenDinos = R.Codex ? R.Codex.loadSeen() : [];

    rect(0, 0, W, H, '#070b16');
    rr(42, 20, W - 84, H - 40, 16);
    ctx.fillStyle = 'rgba(15,23,42,0.96)';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();

    ptext('LORE ARCHIVE & DINO ENCYCLOPEDIA', W / 2, 34, 2.8, '#fde047', 'center');

    // Tabs
    rr(180, 74, 280, 34, 8);
    ctx.fillStyle = tab === 0 ? '#0284c7' : '#1e293b';
    ctx.fill();
    ctx.strokeStyle = tab === 0 ? '#fde047' : '#475569';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('LORE CARDS (' + ownedLore.length + '/12)', 320, 85, 1.35, '#ffffff', 'center', false);

    rr(500, 74, 280, 34, 8);
    ctx.fillStyle = tab === 1 ? '#16a34a' : '#1e293b';
    ctx.fill();
    ctx.strokeStyle = tab === 1 ? '#fde047' : '#475569';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('DINO CODEX (' + seenDinos.length + '/10)', 640, 85, 1.35, '#ffffff', 'center', false);

    const list = tab === 0 ? (R.LORE_CARDS || []) : (R.DINO_CODEX || []);
    const sel = clamp(Wd.codexSel || 0, 0, Math.max(0, list.length - 1));

    // Left scrollable/grid list (2 columns x 6 rows)
    list.forEach((item, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = 64 + col * 212;
      const by = 122 + row * 48;
      const unlocked = tab === 0 ? ownedLore.includes(item.id) : (seenDinos.includes(item.id) || i < 3);
      const active = i === sel;
      rr(bx, by, 202, 41, 7);
      ctx.fillStyle = active ? 'rgba(30,58,138,0.92)' : 'rgba(30,41,59,0.78)';
      ctx.fill();
      ctx.strokeStyle = active ? '#fde047' : unlocked ? '#38bdf8' : '#334155';
      ctx.lineWidth = active ? 2.5 : 1.4;
      ctx.stroke();
      const label = unlocked ? (item.title || item.name) : '??? LOCKED ???';
      ptext(label.slice(0, 17), bx + 10, by + 14, 1.15, active ? '#fde047' : unlocked ? '#e2e8f0' : '#64748b');
    });

    // Right Detail Panel
    const cur = list[sel];
    rr(500, 122, 396, 294, 12);
    ctx.fillStyle = 'rgba(9,13,26,0.92)';
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (cur) {
      const unlocked = tab === 0 ? ownedLore.includes(cur.id) : (seenDinos.includes(cur.id) || sel < 3);
      if (!unlocked) {
        ptext('ENCRYPTED DATA', 698, 224, 2.0, '#64748b', 'center');
        ptext(tab === 0 ? 'COLLECT LORE CARDS IN STAGES' : 'ENCOUNTER IN BATTLE TO SCAN', 698, 266, 1.15, '#94a3b8', 'center');
      } else if (tab === 0) {
        ptext(cur.tag, 698, 146, 1.35, '#38bdf8', 'center');
        ptext(cur.title, 698, 176, 1.9, '#fde047', 'center');
        const words = cur.text.split(' ');
        let line = '';
        let ly = 228;
        words.forEach((w) => {
          if ((line + ' ' + w).length > 29) {
            ptext(line.trim(), 522, ly, 1.25, '#e2e8f0');
            line = w;
            ly += 24;
          } else {
            line += ' ' + w;
          }
        });
        if (line.trim()) ptext(line.trim(), 522, ly, 1.25, '#e2e8f0');
      } else {
        ptext(cur.kind + ' · HP ' + cur.hp, 698, 144, 1.35, '#4ade80', 'center');
        ptext(cur.name, 698, 174, 2.0, '#fde047', 'center');
        ptext('WEAKNESS: ' + cur.weak, 698, 212, 1.25, '#f97316', 'center');
        const words = cur.desc.split(' ');
        let line = '';
        let ly = 252;
        words.forEach((w) => {
          if ((line + ' ' + w).length > 29) {
            ptext(line.trim(), 522, ly, 1.25, '#e2e8f0');
            line = w;
            ly += 24;
          } else {
            line += ' ' + w;
          }
        });
        if (line.trim()) ptext(line.trim(), 522, ly, 1.25, '#e2e8f0');
      }
    }

    rr(W / 2 - 96, 444, 192, 40, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('BACK', W / 2, 457, 2.0, '#ffffff', 'center', false);
  }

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

  // #45 Animated Title Screen (Logo Slam + Playable Attract-Mode Fight + #47 Challenges Hub!)
  function drawTitle() {
    const Wd = R.World;
    const cycle = Wd.titleIdle % 18;
    drawDowntownBG(Wd.time * 42, Wd.time, (Math.sin(Wd.time * 0.25) + 1) * 0.45);
    drawForegroundAndReflections(Wd.time * 42, Wd.time, 'downtown', 'rain');

    // #45 Live Playable Attract-Mode Fight behind the Title Menu!
    const at = Wd.attract;
    if (at && at.hero) {
      shadow(at.hero.x, at.hero.z + 4, 24, 0.45);
      ctx.save();
      ctx.translate(at.hero.x, at.hero.z);
      ctx.scale(at.hero.facing, 1);
      drawFighterBody(R.HEROES[0].palette, { anim: at.hero.anim, state: at.hero.state, comboStep: 2, scale: 1.04, flash: 0 });
      ctx.restore();
      for (const f of at.foes || []) {
        shadow(f.x, f.z + 4, 24, 0.42);
        ctx.save();
        ctx.translate(f.x, f.z);
        ctx.scale(f.facing, 1);
        if (f.type === 'raptor') drawDinosaur({ type: 'raptor', def: R.ENEMY_TYPES.raptor, anim: f.anim, state: 'approach', flash: f.flash });
        else drawFighterBody(R.ENEMY_TYPES.punk.colors, { anim: f.anim, state: 'walk', scale: 1.0, flash: f.flash });
        ctx.restore();
      }
      for (const sp of at.sparks || []) {
        const a = clamp(1 - sp.t / sp.life, 0, 1);
        ctx.save();
        ctx.globalAlpha = a;
        ocirc(sp.x, sp.y, 16 * a + 4, '#fde047', '#f97316');
        ctx.restore();
      }
    } else {
      drawCadillac({ x: 250, z: 455, y: 0, boostT: 0, invuln: 0, hurtT: 0 }, R.HEROES[0], Wd.time);
    }

    ctx.fillStyle = 'rgba(4,7,18,0.42)';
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
      ptext(chTxt, W / 2, 13, 1.35, '#ffffff', 'center', false);
    }

    if (cycle >= 8 && cycle < 13) {
      rr(165, 44, W - 330, 310, 14);
      ctx.fillStyle = 'rgba(6,10,24,0.9)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ptext('ARCADE ATTRACT · TOP FIGHTERS', W / 2, 66, 2.0, '#38bdf8', 'center');
      drawLeaderboardTable(W / 2, 110, 7);
    } else if (cycle >= 13) {
      rr(72, 44, W - 144, 310, 14);
      ctx.fillStyle = 'rgba(6,10,24,0.9)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ptext('WANTED: SYNDICATE BOSSES', W / 2, 66, 2.4, '#f87171', 'center');
      const bosses = [
        { type: 'boss_vice', x: 185, label: 'VICE' },
        { type: 'boss_rex', x: 380, label: 'REX-MECH' },
        { type: 'boss_fessenden', x: 575, label: 'FESSENDEN' },
        { type: 'boss_apex', x: 770, label: 'APEX-REX' }
      ];
      bosses.forEach((b) => {
        ctx.save();
        ctx.translate(b.x, 266);
        if (b.type === 'boss_rex' || b.type === 'boss_apex') {
          ctx.scale(-0.68, 0.68);
          drawDinosaur({ type: b.type, def: R.ENEMY_TYPES[b.type], anim: Wd.time * 5, state: 'approach', flash: 0 });
        } else if (b.type === 'boss_fessenden' && R.Sprites && R.Sprites.drawFessenden) {
          ctx.scale(0.84, 0.84);
          R.Sprites.drawFessenden(ctx, { type: 'boss_fessenden', def: R.ENEMY_TYPES.boss_fessenden, anim: Wd.time * 4, state: 'idle', flash: 0, mutated: false }, ptext);
        } else {
          const def = R.ENEMY_TYPES[b.type];
          drawFighterBody(def.colors, { anim: Wd.time * 4, state: 'idle', scale: 0.9, flash: 0, isBoss: true });
        }
        ctx.restore();
        ptext(b.label, b.x, 294, 1.5, '#fde047', 'center');
      });
    } else {
      // #45 Animated Logo Slam entrance!
      const slam = Wd.titleSlamT || 0;
      const logoScale = 1 + slam * 0.55;
      const logoYOff = -slam * 90;
      ctx.save();
      ctx.translate(W / 2, 114 + logoYOff);
      ctx.scale(logoScale, logoScale);
      rr(-412, -74, 824, 148, 14);
      ctx.fillStyle = 'rgba(6,10,24,0.86)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(253,224,71,0.72)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ptext('ROOK: DINO STREETS', 0, -56, 5.9, '#fde047', 'center');
      ptext('ULTIMATE v7.0 · 5 HEROES · 9 STAGES · 8 MODES', 0, 2, 1.65, '#38bdf8', 'center');
      ptext('PARRY · SKILL TREE · CHARMS · CLASH QTE · ZOO EX', 0, 36, 1.35, '#e2e8f0', 'center');
      ctx.restore();
    }

    if (Math.floor(Wd.time * 2.5) % 2 === 0) {
      ptext('PRESS ENTER OR TAP TO START', W / 2, 372, 2.8, '#fbbf24', 'center');
    }

    // Two clean rows of 4 Title Utility Buttons (zero overlap! #47 CHALLENGES HUB prominent!)
    const achCount = R.Achievements ? R.Achievements.load().length : 0;
    const sp = R.SkillTree ? R.SkillTree.load().sp : 0;
    const row1 = [
      { x: 40, w: 210, label: 'CHALLENGES', col: '#facc15' },
      { x: 264, w: 210, label: 'SKILLS (' + sp + 'SP)', col: '#4ade80' },
      { x: 488, w: 210, label: 'PALETTE', col: '#e879f9' },
      { x: 712, w: 208, label: 'CODEX & LORE', col: '#38bdf8' }
    ];
    const row2 = [
      { x: 40, w: 210, label: 'MOVES', col: '#fbbf24' },
      { x: 264, w: 210, label: 'ACHIEV (' + achCount + '/32)', col: '#fde047' },
      { x: 488, w: 210, label: 'JUKEBOX', col: '#c084fc' },
      { x: 712, w: 208, label: 'SETTINGS', col: '#22d3ee' }
    ];
    row1.forEach((b) => {
      rr(b.x, 412, b.w, 34, 8);
      ctx.fillStyle = 'rgba(15,23,42,0.92)';
      ctx.fill();
      ctx.strokeStyle = b.col;
      ctx.lineWidth = 2;
      ctx.stroke();
      ptext(b.label, b.x + b.w / 2, 423, 1.35, b.col, 'center');
    });
    row2.forEach((b) => {
      rr(b.x, 454, b.w, 34, 8);
      ctx.fillStyle = 'rgba(15,23,42,0.92)';
      ctx.fill();
      ctx.strokeStyle = b.col;
      ctx.lineWidth = 2;
      ctx.stroke();
      ptext(b.label, b.x + b.w / 2, 465, 1.3, b.col, 'center');
    });

    const champ = Wd.leaderboard && Wd.leaderboard[0];
    if (champ) {
      ptext('TOP CHAMPION: ' + champ.name + ' · ' + String(champ.score).padStart(7, '0') + ' (' + champ.hero + ')', W / 2, 502, 1.45, '#f59e0b', 'center');
    }
  }

  // 5-Hero Character Select + Charms + Skills + NG+ + Skin + 8 Modes / 9 Stages!
  function drawCharSelect() {
    const Wd = R.World;
    const cyberUnlocked = R.Unlocks.isCyberUnlocked();
    const kaiUnlocked = R.Progress ? R.Progress.isKaiUnlocked() : false;
    const cleared = R.Progress ? R.Progress.hasClearedGame() : false;
    const eqCharms = R.CharmLoadout ? R.CharmLoadout.load().length : 0;
    const sp = R.SkillTree ? R.SkillTree.load().sp : 0;

    rect(0, 0, W, H, '#080e1d');
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#172554');
    bg.addColorStop(1, '#090d1a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ptext('SELECT FIGHTER', 28, 18, 2.7, '#fde047');
    ptext('LEFT/RIGHT: HERO · ENTER OR DOUBLE-TAP: FIGHT', 28, 50, 1.2, '#94a3b8');

    // Top-Right Quick Action Pills: CHARMS, SKILLS, NG+, SKIN
    rr(424, 16, 128, 36, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('CHARMS ' + eqCharms + '/2', 488, 28, 1.15, '#fdba74', 'center');

    rr(560, 16, 118, 36, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('SKILLS ' + sp, 619, 28, 1.15, '#86efac', 'center');

    rr(686, 16, 92, 36, 8);
    ctx.fillStyle = Wd.ngPlus ? '#991b1b' : 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = cleared ? (Wd.ngPlus ? '#fde047' : '#f87171') : '#334155';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext(Wd.ngPlus ? 'NG+ ON' : 'NG+ OFF', 732, 28, 1.15, cleared ? '#fde047' : '#64748b', 'center');

    const skin = (R.SKIN_PRESETS && R.SKIN_PRESETS[Wd.skinIdx]) || { name: 'CLASSIC', reqMedals: 0 };
    const skinUnlocked = R.isSkinUnlocked ? R.isSkinUnlocked(Wd.skinIdx) : true;
    rr(786, 16, 146, 36, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = skinUnlocked ? '#c084fc' : '#64748b';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('SKIN:' + skin.name, 859, 28, 1.15, skinUnlocked ? '#e9d5ff' : '#94a3b8', 'center');

    // 5 Hero Cards neatly centered across 960px (5*172 + 4*10 = 900px)
    const cardW = 172;
    const gap = 10;
    const startX = (W - (cardW * R.HEROES.length + gap * (R.HEROES.length - 1))) / 2;

    R.HEROES.forEach((h, i) => {
      const cx = startX + i * (cardW + gap);
      const cy = 78;
      const locked = (h.secret && !cyberUnlocked) || (h.secretKai && !kaiUnlocked);
      const sel = i === Wd.heroIdx;
      const pal = R.getHeroPalette ? R.getHeroPalette(h, Wd.skinIdx) : h.palette;
      rr(cx, cy, cardW, 322, 12);
      ctx.fillStyle = locked ? 'rgba(9,13,26,0.92)' : sel ? 'rgba(30,58,138,0.88)' : 'rgba(15,23,42,0.84)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : locked ? '#334155' : 'rgba(148,163,184,0.34)';
      ctx.lineWidth = sel ? 4 : 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx + cardW / 2, cy + 146);
      shadow(0, 4, 22, 0.45);
      if (locked) ctx.globalAlpha = 0.25;
      drawFighterBody(pal, {
        anim: Wd.time * (sel && !locked ? 10 : 3),
        state: sel && !locked ? 'walk' : 'idle',
        scale: 1.24,
        flash: 0
      });
      ctx.restore();

      if (locked) {
        ptext('LOCKED', cx + cardW / 2, cy + 104, 2.2, '#f87171', 'center');
        ptext(h.name, cx + cardW / 2, cy + 174, 1.7, '#64748b', 'center');
        ptext(h.secretKai ? '6 ACHIEVEMENTS' : 'CLEAR GAME OR', cx + cardW / 2, cy + 212, 1.1, '#94a3b8', 'center');
        ptext(h.secretKai ? 'OR SECRET BOSS' : '15,000 SCORE', cx + cardW / 2, cy + 232, 1.15, '#fde047', 'center');
        ptext('TO UNLOCK', cx + cardW / 2, cy + 254, 1.1, '#94a3b8', 'center');
      } else {
        ptext(h.name, cx + cardW / 2, cy + 168, 1.85, sel ? '#fde047' : '#ffffff', 'center');
        ptext(h.title, cx + cardW / 2, cy + 196, 1.05, pal.accent, 'center');
        const labels = [
          ['SPD', h.stats.speed, '#38bdf8'],
          ['PWR', h.stats.power, '#f97316'],
          ['TEC', h.stats.tech, '#4ade80']
        ];
        labels.forEach((row, rIdx) => {
          const sy = cy + 226 + rIdx * 22;
          ptext(row[0], cx + 12, sy, 1.2, '#cbd5e1');
          for (let b = 0; b < 5; b++) rect(cx + 52 + b * 22, sy, 18, 10, b < row[1] ? row[2] : '#1e293b');
        });
        ptext(h.superName.slice(0, 15), cx + cardW / 2, cy + 296, 0.95, '#fde047', 'center');
      }
    });

    const mode = R.MODES[Wd.modeIdx] || R.MODES[0];
    const diff = R.DIFFICULTIES[Wd.diffIdx] || R.DIFFICULTIES[1];
    const st = R.STAGES[Wd.stageIdx] || R.STAGES[0];
    const stageLocked = st.postgame && !(R.Progress && R.Progress.isStage6Unlocked());

    rr(28, 418, 256, 42, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('MODE: ' + mode.name, 156, 433, 1.45, '#7dd3fc', 'center');

    rr(296, 418, 210, 42, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = diff.color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('DIFF: ' + diff.name, 401, 433, 1.45, diff.color, 'center');

    rr(518, 418, 414, 42, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.94)';
    ctx.fill();
    ctx.strokeStyle = mode.id === 'arcade' || mode.id === 'timeattack' ? '#fde047' : mode.id === 'randomizer' ? '#c084fc' : mode.id === 'daily' ? '#f43f5e' : '#475569';
    ctx.lineWidth = 2;
    ctx.stroke();
    let stageTxt = mode.desc;
    if (mode.id === 'arcade' || mode.id === 'timeattack') {
      stageTxt = st.code + ': ' + st.title + (stageLocked ? ' [LOCKED]' : '');
    } else if (mode.id === 'randomizer' && R.Randomizer) {
      stageTxt = 'SEED #' + R.Randomizer.seed + ' · CLICK TO REROLL';
    } else if (mode.id === 'daily' && R.Daily) {
      stageTxt = R.Daily.dateKey + ' · ' + R.Daily.mod.name;
    }
    ptext(stageTxt, 725, 433, 1.3, stageLocked ? '#f87171' : mode.id === 'randomizer' ? '#e9d5ff' : '#fde047', 'center');

    ptext('CLICK ANY PILL · Q:MODE · E:DIFF · V:SKIN · UP/DOWN:STAGE', W / 2, 484, 1.25, '#94a3b8', 'center');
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

    for (const pp of Wd.popups) {
      ctx.globalAlpha = clamp(1.25 - pp.t / pp.life, 0, 1);
      ptext(pp.text, pp.x - camX, pp.y, pp.scale, pp.color, 'center');
    }
    ctx.globalAlpha = 1;
  }

  /* ------------------------------------------------------------------------
     MAIN FRAME RENDER (v7.0.0)
     ------------------------------------------------------------------------ */
  function render(photoClean) {
    const Wd = R.World;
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
    } else if (Wd.state === 'select') {
      drawCharSelect();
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
    } else {
      const st = R.STAGES[Wd.stageIdx] || R.STAGES[0];
      const camX = st.mode === 'cadillac' || st.mode === 'raptorChase' ? 0 : Wd.camX;

      if (st.theme === 'downtown') drawDowntownBG(camX, Wd.time, Wd.dayProgress);
      else if (st.theme === 'highway') drawHighwayBG(Wd.roadDist, Wd.time);
      else if (st.theme === 'train') drawTrainBG(camX, Wd.trainScroll, Wd.time);
      else if (st.theme === 'volcano') drawVolcanoBG(camX, Wd.time);
      else if (st.theme === 'zoo') drawZooBG(camX, Wd.time);
      else drawJungleBG(st.mode === 'raptorChase' ? Wd.raptorChase.dist : camX, Wd.time, Wd.lightning, Wd.lightningX);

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
              drawFighterBody(R.ENEMY_TYPES.punk.colors, { anim: r.anim, state: 'idle', scale: 0.85, flash: r.flash });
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
              drawFighterBody(R.ENEMY_TYPES.boss_vice.colors, { anim: b.anim, state: 'attack', scale: 0.9, flash: b.flash, isBoss: true });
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
        drawParticlesAndPopups(0);
      } else {
        ctx.save();
        ctx.translate(-camX, 0);

        // Ground-layer Stage Traps & Combat Juice VFX
        drawTraps(Wd.time);
        if (R.Sprites) {
          for (const cr of Wd.cracks) R.Sprites.drawCrack(ctx, cr);
          for (const sw of Wd.shockwaves) R.Sprites.drawShockwave(ctx, sw);
          for (const rt of Wd.reticles) R.Sprites.drawReticle(ctx, rt, Wd.time);
        }

        // #20 Branching Route Mid-Stage Signpost!
        if (Wd.branchPrompt && !Wd.branchPrompt.triggered) {
          const bx = Wd.branchPrompt.x;
          orect(bx - 6, Z_MIN - 92, 12, 92, '#475569');
          orect(bx - 76, Z_MIN - 98, 152, 24, '#1e293b', '#fde047');
          ptext('UP: ' + Wd.branchPrompt.labels.upper.slice(0, 14), bx, Z_MIN - 91, 1.05, '#fde047', 'center', false);
          orect(bx - 76, Z_MIN - 70, 152, 24, '#1e293b', '#4ade80');
          ptext('DN: ' + Wd.branchPrompt.labels.lower.slice(0, 14), bx, Z_MIN - 63, 1.05, '#4ade80', 'center', false);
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
            drawFighterBody({ skin: '#67e8f9', jacket: '#06b6d4', shirt: '#e0f2fe', pants: '#0e7490', boots: '#164e63', hair: '#22d3ee', accent: '#fde047' }, { anim: Wd.time * 10, state: 'walk', scale: 1.02, flash: 0 });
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
              // #3 Dash-Cancel Afterimage Ghosts!
              for (const ai of p.afterimages || []) {
                ctx.save();
                ctx.globalAlpha = clamp((1 - ai.t / 0.24) * 0.42, 0, 0.42);
                ctx.translate(ai.x, ai.z - ai.y);
                ctx.scale(ai.facing, 1);
                drawFighterBody(pal, { anim: p.anim, state: 'dash', scale: 1.04, flash: 0 });
                ctx.restore();
              }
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
              if (e.type === 'boss_fessenden' && R.Sprites && R.Sprites.drawFessenden) {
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
                drawFighterBody(pal, {
                  anim: e.anim,
                  state: e.state,
                  comboStep: 2,
                  weaponId: e.heldWeapon || (e.def.ranged ? 'revolver' : null),
                  scale: e.def.scale || 1,
                  flash: e.flash,
                  isBoss: !!e.def.boss,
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
        if (!Wd.photoMode) drawParticlesAndPopups(camX);
      }

      // #25 Weather Overlay + #44 Day/Wave Atmospheric Shift
      const pScreenX = Wd.player ? Wd.player.x - camX : W / 2;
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
        drawEnrageCutIn();
        drawKOAndParryOverlays();
        drawHUD();
      }

      if (Wd.state === 'bossDialogue') {
        drawBossDialogue();
      } else if (Wd.state === 'clashQte') {
        drawClashQTE();
      } else if (Wd.state === 'mutatorDraft') {
        drawMutatorDraft();
      } else if (Wd.state === 'stageIntro') {
        rect(0, 184, W, 134, 'rgba(4,7,18,0.78)');
        rect(0, 184, W, 4, '#fde047');
        rect(0, 314, W, 4, '#fde047');
        ptext(st.code, W / 2, 202, 3.2, '#38bdf8', 'center');
        ptext(st.title, W / 2, 236, 4.4, '#fde047', 'center');
        ptext(st.subtitle, W / 2, 282, 1.85, '#e2e8f0', 'center');
      } else if (Wd.state === 'stageClear') {
        rect(0, 112, W, 288, 'rgba(4,7,18,0.88)');
        rect(0, 112, W, 4, '#4ade80');
        rect(0, 396, W, 4, '#4ade80');
        ptext(st.code + ' CLEAR!', W / 2, 130, 4.0, '#4ade80', 'center');
        if (Wd.bonusResult) {
          const msg = Wd.bonusResult.hits != null
            ? (Wd.bonusResult.success ? 'PERFECT! ' + Wd.bonusResult.hits + ' DRONES +1UP!' : 'TIME UP! ' + Wd.bonusResult.hits + ' DRONES HIT')
            : (Wd.bonusResult.success ? 'PERFECT WRECK! +1 EXTRA LIFE!' : 'TIME UP! ' + Wd.bonusResult.pct + '% WRECKED');
          ptext(msg, W / 2, 204, 2.0, '#38bdf8', 'center');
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
        // #31 Hero-Specific Ending & Epilogue Card!
        const hero = (Wd.player && Wd.player.hero) || R.HEROES[0];
        const epi = (R.HERO_EPILOGUES && R.HERO_EPILOGUES[hero.id]) || R.HERO_EPILOGUES.rook;
        rect(0, 0, W, H, 'rgba(4,7,18,0.92)');
        ptext('MISSION COMPLETE!', W / 2, 26, 4.2, '#fde047', 'center');
        ptext('FINAL SCORE ' + String(Math.floor(Wd.score)).padStart(7, '0') + ' · KOS ' + Wd.kos + ' · +2 SP', W / 2, 78, 1.85, '#4ade80', 'center');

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
        drawFighterBody(pal, { anim: Wd.time * 5, state: 'taunt', scale: 1.45, flash: 0, rageOn: true });
        ctx.restore();

        ptext(epi.headline, 248, 134, 2.0, epi.accent || '#fde047');
        ptext(epi.quote, 248, 174, 1.45, '#ffffff');
        ptext(epi.lines[0], 248, 214, 1.2, '#cbd5e1');
        ptext(epi.lines[1], 248, 242, 1.2, '#cbd5e1');
        ptext('STAGE 6 NEON ZOO & NG+ UNLOCKED!', 248, 278, 1.25, '#38bdf8');

        drawShareButton(332);
        if (Math.floor(Wd.time * 2.5) % 2 === 0) {
          ptext('PRESS ENTER OR TAP TO PLAY AGAIN', W / 2, 412, 2.1, '#fbbf24', 'center');
        }
      }
    }

    if (!Wd.photoMode) drawMedalToasts();

    if (Wd.flash > 0 && !Wd.photoMode) {
      ctx.fillStyle = 'rgba(255,244,214,' + (Wd.flash * 0.55).toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    if (vignetteGrad && !Wd.photoMode) {
      ctx.fillStyle = vignetteGrad;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  R.Renderer = {
    init,
    render: () => render(false),
    renderPhotoClean: () => render(true)
  };
})(window.ROOK);
