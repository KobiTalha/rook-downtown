'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS
   16-bit Procedural Canvas Renderer:
   - 3 Multi-Layer Parallax Worlds (Downtown, Jurassic Highway, Swamp Citadel)
   - Depth-Sorted Fighters, Dinosaurs, Bosses, 1953 Cadillac & Props
   - Authentic Capcom-Style Arcade HUD, Title, Character Select & Victory UI
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  const { W, H, Z_MIN, Z_MAX, clamp, hash, TAU } = R;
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

  function circ(x, y, r, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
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

  function limb(x1, y1, x2, y2, w, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function shadow(x, y, rx, alpha) {
    ctx.fillStyle = 'rgba(0,0,0,' + (alpha == null ? 0.42 : alpha) + ')';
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
     PARALLAX WORLDS (3 DISTINCT STAGE THEMES)
     ------------------------------------------------------------------------ */
  const NEON_SIGNS = [
    ['GARAGE', '#38bdf8'],
    ['DINER', '#f472b6'],
    ['DINO BAR', '#facc15'],
    ['24H MART', '#fb923c'],
    ['ARCADE', '#4ade80'],
    ['MOTEL', '#c084fc']
  ];

  function drawDowntownBG(camX, t) {
    // Sunset-to-dusk retro arcade sky
    const sky = ctx.createLinearGradient(0, 0, 0, Z_MIN);
    sky.addColorStop(0, '#131836');
    sky.addColorStop(0.42, '#4c2658');
    sky.addColorStop(0.78, '#c94c38');
    sky.addColorStop(1, '#f59e0b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, Z_MIN);

    // Big retro sunset sun
    circ(W * 0.72, 165, 58, '#fde047');
    ctx.fillStyle = 'rgba(201,76,56,0.45)';
    for (let s = 0; s < 5; s++) rect(W * 0.72 - 64, 174 + s * 10, 128, 3 + s * 0.6, 'rgba(201,76,56,0.65)');

    // Far ruined skyline
    const farOff = camX * 0.18;
    const fbw = 96;
    const fStart = Math.floor(farOff / fbw) - 1;
    for (let i = fStart; i < fStart + 13; i++) {
      const bx = i * fbw - farOff;
      const bh = 95 + hash(i * 19) * 120;
      const bw = fbw - 10;
      rect(bx, Z_MIN - 72 - bh, bw, bh + 72, '#1a1a35');
      // lit windows
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < Math.floor(bh / 22); r++) {
          if (hash(i * 53 + c * 11 + r * 29) > 0.58) {
            rect(bx + 10 + c * 18, Z_MIN - 62 - bh + r * 20, 9, 11, 'rgba(254,240,138,0.65)');
          }
        }
      }
    }

    // Midground storefronts + brick walls + neon signs
    const midOff = camX * 0.65;
    const mbw = 220;
    const mStart = Math.floor(midOff / mbw) - 1;
    for (let i = mStart; i < mStart + 7; i++) {
      const bx = i * mbw - midOff;
      const wallH = 148 + (hash(i * 31) > 0.5 ? 24 : 0);
      const wallCol = i % 2 === 0 ? '#272438' : '#322636';
      rect(bx, Z_MIN - wallH, mbw - 8, wallH, wallCol);
      rect(bx, Z_MIN - wallH, mbw - 8, 8, '#475569'); // cornice
      // Storefront window / shutter
      rect(bx + 16, Z_MIN - 88, 76, 62, '#0f172a');
      rect(bx + 20, Z_MIN - 84, 68, 54, i % 3 === 0 ? '#1e3a5f' : '#312e81');
      // Metal roll-down door
      rect(bx + 112, Z_MIN - 96, 82, 96, '#334155');
      for (let g = 0; g < 8; g++) rect(bx + 114, Z_MIN - 90 + g * 11, 78, 2, '#1e293b');
      // Neon sign
      const sign = NEON_SIGNS[Math.abs(i) % NEON_SIGNS.length];
      const flick = Math.sin(t * 18 + i * 7) > 0.94 ? 0.35 : 1;
      ctx.save();
      ctx.globalAlpha = flick;
      rect(bx + 18, Z_MIN - wallH + 18, 124, 24, '#090d1a');
      ctx.strokeStyle = sign[1];
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 18, Z_MIN - wallH + 18, 124, 24);
      ptext(sign[0], bx + 80, Z_MIN - wallH + 24, 1.7, sign[1], 'center', false);
      ctx.restore();
    }

    // Sidewalk & Curb
    rect(0, Z_MIN - 14, W, 24, '#64748b');
    rect(0, Z_MIN + 8, W, 5, '#334155');
    const tileOff = camX % 72;
    ctx.fillStyle = 'rgba(15,23,42,0.28)';
    for (let x = -tileOff; x < W; x += 72) ctx.fillRect(x, Z_MIN - 14, 2, 22);

    // Walkable 2.5D Asphalt Street
    const roadGrad = ctx.createLinearGradient(0, Z_MIN + 12, 0, H);
    roadGrad.addColorStop(0, '#2e3444');
    roadGrad.addColorStop(0.55, '#202533');
    roadGrad.addColorStop(1, '#121622');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, Z_MIN + 12, W, H - (Z_MIN + 12));

    // Yellow street dashes
    const dashOff = camX % 130;
    for (let x = -dashOff; x < W; x += 130) {
      rect(x, (Z_MIN + Z_MAX) * 0.5 + 8, 66, 7, 'rgba(250,204,21,0.52)');
    }

    // Foreground streetlamps
    const lampOff = camX % 340;
    for (let x = -lampOff + 140; x < W + 80; x += 340) {
      rect(x, Z_MIN - 140, 6, 136, '#0f172a');
      rect(x, Z_MIN - 140, 28, 5, '#0f172a');
      circ(x + 26, Z_MIN - 134, 6, '#fde68a');
    }
  }

  function drawHighwayBG(dist, t) {
    // Blazing sunset desert/coastal sky
    const sky = ctx.createLinearGradient(0, 0, 0, Z_MIN);
    sky.addColorStop(0, '#1e1b4b');
    sky.addColorStop(0.4, '#9d174d');
    sky.addColorStop(0.75, '#ea580c');
    sky.addColorStop(1, '#fde047');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, Z_MIN);

    // Giant low sun
    circ(W * 0.52, Z_MIN - 68, 72, '#fef08a');

    // Distant volcanic mesas & dino silhouettes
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

    // Coastal ocean strip
    rect(0, Z_MIN - 44, W, 30, '#1d4ed8');
    rect(0, Z_MIN - 44, W, 5, 'rgba(253,224,71,0.55)');

    // Passing palm trees & guardrail
    const palmOff = (dist * 0.65) % 240;
    for (let x = -palmOff; x < W + 60; x += 240) {
      limb(x, Z_MIN - 14, x - 12, Z_MIN - 118, 9, '#271a14');
      ctx.fillStyle = '#14532d';
      for (let a = 0; a < 5; a++) {
        const ang = -Math.PI * 0.9 + a * 0.45;
        ctx.beginPath();
        ctx.ellipse(x - 12 + Math.cos(ang) * 26, Z_MIN - 118 + Math.sin(ang) * 14, 28, 7, ang, 0, TAU);
        ctx.fill();
      }
    }

    // Highway guardrail
    rect(0, Z_MIN - 16, W, 12, '#cbd5e1');
    rect(0, Z_MIN - 11, W, 3, '#64748b');
    const postOff = dist % 80;
    for (let x = -postOff; x < W; x += 80) rect(x, Z_MIN - 16, 6, 22, '#475569');

    // Fast 3-lane highway asphalt
    rect(0, Z_MIN + 4, W, H - Z_MIN, '#1f2937');
    rect(0, Z_MIN + 4, W, 5, '#f59e0b');
    rect(0, Z_MAX + 6, W, 5, '#f59e0b');
    const laneOff = dist % 110;
    for (let l = 1; l <= 2; l++) {
      const ly = Z_MIN + ((Z_MAX - Z_MIN) / 3) * l;
      for (let x = -laneOff; x < W; x += 110) rect(x, ly, 58, 5, '#f8fafc');
    }

    // Speed lines on edges
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    const spdOff = (t * 900) % 240;
    for (let x = -spdOff; x < W; x += 240) rect(x, H - 16, 74, 3, 'rgba(255,255,255,0.2)');
  }

  function drawJungleBG(camX, t) {
    // Prehistoric emerald mist sky
    const sky = ctx.createLinearGradient(0, 0, 0, Z_MIN);
    sky.addColorStop(0, '#041d24');
    sky.addColorStop(0.5, '#0f3d3e');
    sky.addColorStop(1, '#1e6b52');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, Z_MIN);

    // Glowing prehistoric moon
    circ(W * 0.22, 92, 34, '#d1fae5');

    // Distant waterfalls & jungle cliff
    const cliffOff = camX * 0.2;
    for (let i = Math.floor(cliffOff / 260) - 1; i < Math.floor(cliffOff / 260) + 6; i++) {
      const x = i * 260 - cliffOff;
      rect(x, 85, 220, Z_MIN - 85, '#0b2d2b');
      if (i % 2 === 0) {
        // Animated waterfall
        rect(x + 92, 95, 42, Z_MIN - 95, '#38bdf8');
        ctx.fillStyle = 'rgba(224,242,254,0.55)';
        for (let k = 0; k < 5; k++) {
          const wy = 98 + ((t * 150 + k * 44) % (Z_MIN - 108));
          ctx.fillRect(x + 96 + (k % 3) * 11, wy, 7, 18);
        }
      }
    }

    // Ancient stone temple pillars + bio-lab amber vats
    const midOff = camX * 0.65;
    const pw = 240;
    for (let i = Math.floor(midOff / pw) - 1; i < Math.floor(midOff / pw) + 7; i++) {
      const x = i * pw - midOff;
      rect(x + 12, Z_MIN - 175, 44, 175, '#334155');
      rect(x + 6, Z_MIN - 182, 56, 12, '#475569');
      // Vines
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 22, Z_MIN - 175);
      ctx.quadraticCurveTo(x + 56, Z_MIN - 120, x + 24, Z_MIN - 55);
      ctx.stroke();

      // Glowing amber dino-lab canister
      if (i % 2 !== 0) {
        rect(x + 110, Z_MIN - 115, 58, 105, '#1e293b');
        const pulse = 0.72 + Math.sin(t * 4 + i) * 0.2;
        ctx.fillStyle = 'rgba(245,158,11,' + pulse.toFixed(2) + ')';
        ctx.fillRect(x + 118, Z_MIN - 104, 42, 82);
        // tiny embryo silhouette inside
        circ(x + 139, Z_MIN - 64, 12, 'rgba(120,53,15,0.55)');
      }
    }

    // Stone ruin floor
    const floorGrad = ctx.createLinearGradient(0, Z_MIN, 0, H);
    floorGrad.addColorStop(0, '#374151');
    floorGrad.addColorStop(0.5, '#1f2937');
    floorGrad.addColorStop(1, '#111827');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, Z_MIN, W, H - Z_MIN);

    // Cracked temple floor slabs + moss
    const slabOff = camX % 120;
    ctx.strokeStyle = 'rgba(15,23,42,0.55)';
    ctx.lineWidth = 2;
    for (let x = -slabOff; x < W; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, Z_MIN);
      ctx.lineTo(x - 24, H);
      ctx.stroke();
    }
    rect(0, Z_MIN, W, 6, '#15803d'); // mossy edge

    // Light jungle rain
    ctx.strokeStyle = 'rgba(186,230,253,0.22)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 28; i++) {
      const rx = ((hash(i * 19) * W - t * 140) % W + W) % W;
      const ry = ((hash(i * 23) * H + t * 480) % H);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 14);
      ctx.stroke();
    }
  }

  /* ------------------------------------------------------------------------
     PROCEDURAL 16-BIT CHARACTERS, DINOSAURS, BOSSES, CADILLAC & PROPS
     ------------------------------------------------------------------------ */
  function drawFighterBody(pal, opts) {
    // Draws an expressive Capcom-style brawler centered at (0,0) = feet on ground
    const { anim, state, comboStep, weaponId, scale, flash, isBoss, isKnife } = opts;
    ctx.scale(scale || 1, scale || 1);

    const f = flash > 0 ? '#ffffff' : null;
    const skin = f || pal.skin;
    const jacket = f || (pal.jacket || pal.shirt);
    const pants = f || pal.pants;
    const boots = f || (pal.boots || '#111827');
    const hair = f || pal.hair;

    if (state === 'down' || state === 'dead' || state === 'thrown') {
      // Knocked down flat / tumbling pose
      ctx.save();
      ctx.translate(0, -14);
      ctx.rotate(state === 'thrown' ? anim * 0.8 : -Math.PI * 0.46);
      rect(-11, -36, 22, 34, jacket);
      rect(-9, -4, 18, 28, pants);
      circ(0, -47, 11, skin);
      ctx.restore();
      return;
    }

    const walk = state === 'walk' || state === 'dash' || state === 'approach' ? Math.sin(anim) : 0;
    const bob = state === 'walk' || state === 'dash' ? Math.abs(Math.sin(anim)) * 4 : Math.sin(anim * 0.5) * 1.6;
    const hipY = -36 - bob;
    const shY = -66 - bob;
    const attacking = state === 'attack' || state === 'dashAttack' || state === 'jumpKick' || state === 'special' || state === 'charge';

    if (state === 'special') {
      // Hurricane spin kick aura!
      ctx.save();
      ctx.strokeStyle = pal.accent || '#38bdf8';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, -48, 62, 18, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -36, 48, 13, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    // Back leg
    const backFootX = state === 'jumpKick' || state === 'dashAttack' ? -18 : -walk * 16;
    limb(-3, hipY, backFootX, -6, 11, pants);
    rect(backFootX - 6, -9, 16, 9, boots);

    // Front leg (extends forward on kicks!)
    const kicking = state === 'jumpKick' || state === 'dashAttack' || state === 'special' || (state === 'attack' && comboStep >= 3);
    if (kicking) {
      limb(4, hipY, 36, hipY - 8, 12, pants);
      rect(32, hipY - 14, 16, 11, boots);
    } else {
      const frontFootX = walk * 17;
      limb(4, hipY, frontFootX, -6, 11.5, pants);
      rect(frontFootX - 5, -9, 17, 9, boots);
    }

    // Torso (broad arcade shoulders + jacket + shirt)
    rect(-14, shY - 2, 28, 32, jacket);
    rect(-5, shY, 12, 28, f || (pal.shirt || '#f8fafc')); // inner tee
    rect(-14, hipY - 6, 28, 7, '#0f172a'); // belt
    rect(0, hipY - 6, 7, 7, pal.accent || '#fbbf24'); // buckle

    // Head + hair / cap / bandana
    circ(2, shY - 13, 12, skin);
    if (pal.cap) {
      ctx.fillStyle = f || pal.cap;
      ctx.beginPath();
      ctx.arc(1, shY - 16, 12.5, Math.PI, TAU);
      ctx.fill();
      rect(-2, shY - 18, 22, 4, f || pal.cap); // cap visor
    } else if (isBoss) {
      // Mohawk!
      rect(-5, shY - 34, 12, 16, hair);
      rect(4, shY - 16, 10, 4, '#ef4444'); // cyber visor
    } else {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.arc(0, shY - 15, 12.5, Math.PI * 0.85, TAU);
      ctx.fill();
      if (pal.accent && !pal.cap) rect(-9, shY - 19, 21, 3.5, pal.accent); // headband
    }
    // Eyes
    rect(6, shY - 15, 5, 3, '#111827');

    // Punching / Weapon Arm
    const punchReach = attacking && !kicking ? (comboStep === 4 ? 44 : 36) : 14;
    const armY = attacking ? shY + 8 : shY + 18 - walk * 5;
    limb(5, shY + 6, punchReach, armY, 10, jacket);
    circ(punchReach + 3, armY, 6.5, skin); // fist

    // Held weapon rendering
    if (weaponId === 'pipe') {
      ctx.save();
      ctx.translate(punchReach + 2, armY);
      ctx.rotate(attacking ? 0.15 : -0.65);
      rect(0, -3, 46, 6, '#cbd5e1');
      rect(36, -4, 10, 8, '#38bdf8');
      ctx.restore();
    } else if (weaponId === 'knife' || isKnife) {
      ctx.save();
      ctx.translate(punchReach + 2, armY);
      rect(0, -2, 8, 5, '#78350f');
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(8, -3);
      ctx.lineTo(28, 0);
      ctx.lineTo(8, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (weaponId === 'revolver' || weaponId === 'shotgun') {
      const len = weaponId === 'shotgun' ? 34 : 20;
      rect(punchReach, armY - 4, len, 6, '#334155');
      rect(punchReach + 2, armY + 1, 7, 8, '#78350f');
    } else if (weaponId === 'dynamite') {
      rect(punchReach, armY - 6, 14, 7, '#ef4444');
      circ(punchReach + 16, armY - 6, 3, '#fde047');
    } else if (isBoss) {
      // Dual heavy cleaver!
      ctx.save();
      ctx.translate(punchReach, armY);
      ctx.rotate(attacking ? 0.45 : -0.4);
      rect(0, -12, 34, 16, '#cbd5e1');
      rect(0, 2, 34, 4, '#ef4444');
      ctx.restore();
    }

    // Telegraph warning exclamation!
    if (state === 'telegraph') {
      ptext('!', 0, shY - 44, 3, '#ef4444', 'center');
    }
  }

  function drawDinosaur(e) {
    const f = e.flash > 0 ? '#ffffff' : null;
    const c = e.def.colors;
    const isRex = e.type === 'boss_rex';
    const isSpitter = e.type === 'spitter';
    const s = e.def.scale || 1.1;

    ctx.save();
    ctx.scale(s, s);
    if (e.state === 'down' || e.state === 'dead') {
      ctx.translate(0, -18);
      ctx.rotate(-Math.PI * 0.48);
    }

    const walk = Math.sin(e.anim);
    const bodyCol = f || c.body;
    const bellyCol = f || c.belly;
    const stripeCol = f || c.stripe;

    // Thick sweeping tail
    ctx.strokeStyle = bodyCol;
    ctx.lineWidth = isRex ? 18 : 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -42);
    ctx.quadraticCurveTo(-48, -48 + walk * 7, -76, -34 - walk * 6);
    ctx.stroke();

    // Muscular legs
    limb(-6, -34, -14 - walk * 16, -6, isRex ? 15 : 10, bodyCol);
    limb(8, -34, 12 + walk * 16, -6, isRex ? 15 : 10, bodyCol);
    // Claws
    rect(-18 - walk * 16, -8, 16, 7, '#fef08a');
    rect(8 + walk * 16, -8, 16, 7, '#fef08a');

    // Dino torso
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.ellipse(2, -46, 30, 18, -0.25, 0, TAU);
    ctx.fill();
    ctx.fillStyle = bellyCol;
    ctx.beginPath();
    ctx.ellipse(4, -39, 22, 10, -0.2, 0, TAU);
    ctx.fill();

    // Back stripes / armor plates
    for (let k = -1; k <= 1; k++) {
      rect(-6 + k * 11, -60, 6, 12, stripeCol);
    }

    // Neck & fierce jaw
    limb(18, -54, 34, -74, isRex ? 18 : 13, bodyCol);
    if (isSpitter) {
      // Colorful Dilophosaur neck frill!
      ctx.fillStyle = f || '#f97316';
      ctx.beginPath();
      ctx.ellipse(24, -72, 10, 20, -0.2, 0, TAU);
      ctx.fill();
    }

    // Head + snapping jaw
    const bite = e.state === 'attack' || e.state === 'charge' || e.state === 'telegraph' ? 8 : 2;
    rect(26, -88, 32, 14, bodyCol); // upper skull
    rect(28, -74 + bite, 26, 8, bodyCol); // lower jaw
    // Teeth
    ctx.fillStyle = '#ffffff';
    for (let t = 0; t < 4; t++) ctx.fillRect(34 + t * 5, -75, 3, 5);
    // Glowing eye
    circ(42, -82, 3.6, c.eye || '#fde047');

    // Rex-Mech cybernetic armor & cannon
    if (isRex) {
      rect(-14, -64, 36, 16, f || c.metal);
      rect(26, -90, 24, 7, f || c.metal);
      circ(43, -82, 4.5, '#22d3ee');
      rect(14, -66, 26, 8, '#334155'); // shoulder cannon
    }

    if (e.state === 'telegraph') ptext('!', 36, -114, 2.8, '#ef4444', 'center');
    ctx.restore();
  }

  function drawProp(pr) {
    const wob = pr.wobble > 0 ? Math.sin(pr.wobble * 60) * 4 : 0;
    shadow(pr.x, pr.z + 4, 26, 0.45);
    ctx.save();
    ctx.translate(pr.x + wob, pr.z);
    if (pr.type === 'barrel') {
      rect(-20, -54, 40, 54, '#b91c1c');
      rect(-21, -44, 42, 6, '#e2e8f0');
      rect(-21, -18, 42, 6, '#e2e8f0');
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.ellipse(0, -54, 20, 6, 0, 0, TAU);
      ctx.fill();
      ptext('OIL', 0, -35, 1.3, '#fde047', 'center', false);
    } else {
      rect(-23, -48, 46, 48, '#92400e');
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 3;
      ctx.strokeRect(-23, -48, 46, 48);
      ctx.beginPath();
      ctx.moveTo(-23, -48);
      ctx.lineTo(23, 0);
      ctx.moveTo(23, -48);
      ctx.lineTo(-23, 0);
      ctx.stroke();
    }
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
      ctx.ellipse(0, 4, 24, 10, 0, 0, TAU);
      ctx.stroke();
      if (pk.id === 'pipe') {
        rect(-22, -4, 44, 6, '#cbd5e1');
        rect(12, -5, 10, 8, '#38bdf8');
      } else if (pk.id === 'knife') {
        rect(-14, -2, 10, 5, '#78350f');
        rect(-4, -3, 20, 5, '#f1f5f9');
      } else if (pk.id === 'dynamite') {
        rect(-12, -6, 24, 10, '#ef4444');
        circ(15, -6, 4, '#fde047');
      } else {
        rect(-18, -5, 32, 7, '#475569');
        rect(-14, 1, 9, 9, '#78350f');
      }
      ptext(wp.short, 0, -24, 1.3, '#7dd3fc', 'center');
    } else {
      const item = R.ITEMS[pk.id];
      if (pk.id === 'bbq') {
        // Roast meat drumstick!
        ctx.fillStyle = '#c2410c';
        ctx.beginPath();
        ctx.ellipse(-3, 0, 16, 10, -0.2, 0, TAU);
        ctx.fill();
        rect(10, -3, 12, 6, '#fef3c7');
        circ(22, -3, 4, '#fef3c7');
        circ(22, 3, 4, '#fef3c7');
      } else if (pk.id === 'burger') {
        rect(-13, -8, 26, 6, '#f59e0b');
        rect(-14, -2, 28, 4, '#78350f');
        rect(-13, 2, 26, 4, '#22c55e');
        rect(-13, 6, 26, 5, '#f59e0b');
      } else if (pk.id === 'soda') {
        rect(-7, -12, 14, 22, '#0284c7');
        rect(-7, -4, 14, 5, '#f8fafc');
      } else {
        // Gold / treasure
        rect(-14, -7, 28, 14, item.color);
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

    // Classic 1953 Cadillac Convertible (cherry red + chrome tailfins!)
    // Nitro exhaust flame
    if (c.boostT > 0) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-76, -16);
      ctx.lineTo(-132 - Math.sin(t * 50) * 16, -12);
      ctx.lineTo(-76, -6);
      ctx.closePath();
      ctx.fill();
    }

    // Driver head in convertible seat
    circ(-6, -46, 11, hero.palette.skin);
    rect(-15, -56, 20, 7, hero.palette.cap || hero.palette.hair);
    rect(0, -48, 8, 3, '#111827');

    // Windshield
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, -36);
    ctx.lineTo(26, -54);
    ctx.stroke();

    // Car body + iconic tailfin
    ctx.fillStyle = c.hurtT > 0 ? '#fca5a5' : '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-76, -14);
    ctx.lineTo(-78, -42); // tailfin!
    ctx.lineTo(-34, -34);
    ctx.lineTo(68, -34);
    ctx.lineTo(78, -18);
    ctx.lineTo(76, -8);
    ctx.lineTo(-76, -8);
    ctx.closePath();
    ctx.fill();

    // Chrome side trim & grille
    rect(-70, -21, 142, 5, '#e2e8f0');
    rect(68, -28, 12, 16, '#cbd5e1');
    rect(-80, -34, 6, 12, '#fde047'); // tail light
    // Headlight beam
    ctx.fillStyle = 'rgba(254,240,138,0.22)';
    ctx.beginPath();
    ctx.moveTo(78, -24);
    ctx.lineTo(210, -42);
    ctx.lineTo(210, 4);
    ctx.lineTo(78, -12);
    ctx.closePath();
    ctx.fill();

    // Spinning whitewall tires
    [-44, 44].forEach((wx) => {
      circ(wx, -8, 16, '#0f172a');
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
    // Giant armored poacher war-truck facing left
    rect(-82, -74, 164, 58, f || '#334155');
    rect(-88, -56, 36, 40, f || '#475569');
    rect(-76, -68, 28, 18, '#38bdf8'); // cab windshield
    rect(-96, -24, 18, 10, '#ef4444'); // front ram bumper
    // Spikes & hazard stripes
    for (let s = 0; s < 5; s++) rect(-34 + s * 22, -70, 12, 8, '#facc15');
    // Giant wheels
    [-54, 12, 56].forEach((wx) => {
      circ(wx, -12, 19, '#0f172a');
      circ(wx, -12, 9, '#64748b');
    });
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     ARCADE HUD (Capcom-Style Portraits, Bars, Enemy HP, Boss HP, GO ->)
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
    rect(x - r, y - r, r * 2, r * 2, '#1e3a5f');
    circ(x, y + 6, r * 0.62, hero.palette.skin);
    ctx.fillStyle = hero.palette.cap || hero.palette.hair;
    ctx.beginPath();
    ctx.arc(x, y - 2, r * 0.65, Math.PI, TAU);
    ctx.fill();
    rect(x + 2, y + 2, 10, 4, '#111827');
    ctx.restore();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.stroke();
  }

  function drawHUD() {
    const Wd = R.World;
    const p = Wd.player;
    const st = R.STAGES[Wd.stageIdx];
    const hp = st.mode === 'cadillac' && Wd.car ? Wd.car.hp : p.hp;
    const maxHp = st.mode === 'cadillac' && Wd.car ? Wd.car.maxHp : p.maxHp;

    // Player HUD (top-left)
    drawHeroPortrait(44, 42, 24, p.hero);
    ptext(p.hero.name, 78, 18, 2.4, '#fde047');
    ptext('x' + Wd.lives, 178, 19, 2.2, '#ffffff');
    drawBar(78, 42, 210, 15, hp / maxHp, hp > maxHp * 0.3 ? '#facc15' : '#ef4444', '#7f1d1d');

    // Weapon / Nitro bar under HP
    if (st.mode === 'cadillac' && Wd.car) {
      ptext('TURBO', 78, 63, 1.5, '#38bdf8');
      drawBar(140, 62, 148, 10, Wd.car.nitro / 100, '#22d3ee', '#082f49');
    } else if (p.weapon) {
      const wp = R.WEAPONS[p.weapon.id];
      ptext(wp.short + ' x' + p.weapon.uses, 78, 64, 1.7, '#38bdf8');
    } else {
      ptext('SP: ' + p.hero.specialName, 78, 64, 1.4, '#94a3b8');
    }

    // Last-hit regular enemy HP bar (classic Cadillacs & Dinosaurs feature!)
    if (Wd.lastHitEnemy && !Wd.lastHitEnemy.def.boss && Wd.lastHitEnemy.hp > 0) {
      const e = Wd.lastHitEnemy;
      ptext(e.def.name, 78, 86, 1.6, '#fca5a5');
      drawBar(78, 102, 156, 9, e.hp / e.maxHp, '#f97316', '#450a0a');
    }

    // Center Stage Label + Score
    ptext(st.code + ' · ' + st.title, W / 2, 16, 1.8, '#e2e8f0', 'center');
    ptext('SCORE ' + String(Math.floor(Wd.score)).padStart(7, '0'), W - 20, 18, 2.2, '#ffffff', 'right');
    ptext('HI ' + String(Math.floor(Wd.hi)).padStart(7, '0'), W - 20, 42, 1.7, '#94a3b8', 'right');

    // Combo Counter
    if (Wd.combo >= 2) {
      const s = 2.4 + Math.sin(Wd.time * 14) * 0.2;
      ptext(Wd.combo + ' HIT COMBO!', W - 20, 72, s, '#38bdf8', 'right');
    }

    // Flashing Arcade "GO ->" Arrow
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

    // Boss Multi-Segment HP Bar (bottom-center or top-center)
    const activeBoss = Wd.roadBoss || (Wd.bossRef && Wd.bossRef.hp > 0 ? Wd.bossRef : null);
    if (activeBoss) {
      const bName = activeBoss.name || activeBoss.def.name;
      const bw = 420;
      const bx = W / 2 - bw / 2;
      const by = 64;
      ptext(bName, W / 2, by - 18, 2.1, '#fca5a5', 'center');
      drawBar(bx, by, bw, 14, activeBoss.hp / activeBoss.maxHp, activeBoss.hp < activeBoss.maxHp * 0.45 ? '#ef4444' : '#f97316', '#450a0a');
    }
  }

  /* ------------------------------------------------------------------------
     SCREENS: TITLE, CHARACTER SELECT, STAGE INTRO, CLEAR, GAME OVER, VICTORY
     ------------------------------------------------------------------------ */
  function drawTitle() {
    const Wd = R.World;
    drawDowntownBG(Wd.time * 36, Wd.time);
    // Showcase Cadillac + Hero + Raptor silhouette on the road
    drawCadillac({ x: 250, z: 455, y: 0, boostT: 0, invuln: 0, hurtT: 0 }, R.HEROES[0], Wd.time);
    ctx.save();
    ctx.translate(720, 462);
    ctx.scale(-1, 1);
    drawDinosaur({ type: 'raptor', def: R.ENEMY_TYPES.raptor, anim: Wd.time * 7, state: 'approach', flash: 0 });
    ctx.restore();

    ctx.fillStyle = 'rgba(4,7,18,0.42)';
    ctx.fillRect(0, 0, W, H);

    // High-contrast arcade marquee panel behind logo block
    rr(96, 54, W - 192, 146, 14);
    ctx.fillStyle = 'rgba(6,10,24,0.82)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(253,224,71,0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Bold arcade logo
    ptext('ROOK: DINO STREETS', W / 2, 74, 6.0, '#fde047', 'center');
    ptext('CADILLACS & DINOSAURS INSPIRED BEAT-EM-UP', W / 2, 134, 1.9, '#38bdf8', 'center');
    ptext('3 HEROES · 3 STAGES · TURBO CADILLAC · BOSSES', W / 2, 168, 1.6, '#e2e8f0', 'center');

    if (Math.floor(Wd.time * 2.5) % 2 === 0) {
      ptext('PRESS ENTER OR TAP TO START', W / 2, 266, 3.2, '#fbbf24', 'center');
    }
    ptext('WASD/ARROWS MOVE · J/Z/X HIT · SPACE JUMP · L/SHIFT SPECIAL', W / 2, 326, 1.5, '#e2e8f0', 'center');
    if (Wd.hi > 0) ptext('HI SCORE ' + String(Math.floor(Wd.hi)).padStart(7, '0'), W / 2, 496, 2.2, '#f59e0b', 'center');
  }

  function drawCharSelect() {
    const Wd = R.World;
    rect(0, 0, W, H, '#080e1d');
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#172554');
    bg.addColorStop(1, '#090d1a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ptext('SELECT YOUR FIGHTER', W / 2, 26, 4.0, '#fde047', 'center');
    ptext('LEFT/RIGHT: HERO · UP/DOWN: STAGE · ENTER: FIGHT', W / 2, 70, 1.65, '#94a3b8', 'center');

    const cardW = 264;
    const gap = 28;
    const startX = (W - (cardW * 3 + gap * 2)) / 2;

    R.HEROES.forEach((h, i) => {
      const cx = startX + i * (cardW + gap);
      const cy = 104;
      const sel = i === Wd.heroIdx;
      rr(cx, cy, cardW, 336, 12);
      ctx.fillStyle = sel ? 'rgba(30,58,138,0.85)' : 'rgba(15,23,42,0.82)';
      ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : 'rgba(148,163,184,0.32)';
      ctx.lineWidth = sel ? 4 : 2;
      ctx.stroke();

      // Animated fighter preview
      ctx.save();
      ctx.translate(cx + cardW / 2, cy + 162);
      shadow(0, 4, 28, 0.45);
      drawFighterBody(h.palette, {
        anim: Wd.time * (sel ? 10 : 3),
        state: sel ? 'walk' : 'idle',
        scale: 1.45,
        flash: 0
      });
      ctx.restore();

      ptext(h.name, cx + cardW / 2, cy + 184, 3.2, sel ? '#fde047' : '#ffffff', 'center');
      ptext(h.title, cx + cardW / 2, cy + 218, 1.5, h.palette.accent, 'center');
      ptext(h.bio, cx + cardW / 2, cy + 240, 1.25, '#cbd5e1', 'center');

      // Stat bars
      const labels = [
        ['SPD', h.stats.speed, '#38bdf8'],
        ['PWR', h.stats.power, '#f97316'],
        ['TEC', h.stats.tech, '#4ade80']
      ];
      labels.forEach((row, rIdx) => {
        const sy = cy + 266 + rIdx * 20;
        ptext(row[0], cx + 22, sy, 1.5, '#cbd5e1');
        for (let b = 0; b < 5; b++) {
          rect(cx + 76 + b * 32, sy, 26, 10, b < row[1] ? row[2] : '#1e293b');
        }
      });
    });

    // Starting Stage Selector bar (lets players jump straight to Stage 1, 2 Cadillac, or 3 Citadel)
    const st = R.STAGES[Wd.stageIdx] || R.STAGES[0];
    rr(W / 2 - 270, 456, 540, 34, 8);
    ctx.fillStyle = 'rgba(15,23,42,0.92)';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ptext('< START: ' + st.code + ' · ' + st.title + ' >', W / 2, 467, 1.75, '#7dd3fc', 'center');
    ptext('CLICK STAGE BAR OR PRESS UP/DOWN TO CHANGE STAGE', W / 2, 504, 1.4, '#94a3b8', 'center');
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
    } else {
      const st = R.STAGES[Wd.stageIdx];
      const camX = st.mode === 'cadillac' ? 0 : Wd.camX;

      if (st.theme === 'downtown') drawDowntownBG(camX, Wd.time);
      else if (st.theme === 'highway') drawHighwayBG(Wd.roadDist, Wd.time);
      else drawJungleBG(camX, Wd.time);

      if (st.mode === 'cadillac') {
        // Depth-sort Cadillac, hazards, War Rig
        const list = [];
        if (Wd.car) list.push({ z: Wd.car.z, draw: () => drawCadillac(Wd.car, Wd.player.hero, Wd.time) });
        for (const h of Wd.roadHazards) {
          list.push({
            z: h.z,
            draw: () => {
              shadow(h.x, h.z + 6, 28, 0.42);
              ctx.save();
              ctx.translate(h.x, h.z);
              if (h.type === 'raptor') {
                ctx.scale(-1, 1);
                drawDinosaur({ type: 'raptor', def: R.ENEMY_TYPES.raptor, anim: h.t * 14, state: 'approach', flash: h.flash });
              } else if (h.type === 'biker') {
                // Enemy motorbike rider
                circ(-18, -10, 12, '#0f172a');
                circ(18, -10, 12, '#0f172a');
                rect(-22, -26, 44, 14, h.flash > 0 ? '#fff' : '#7f1d1d');
                circ(2, -40, 10, '#e0a47d');
                rect(-6, -48, 16, 6, '#ec4899');
              } else if (h.type === 'barricade') {
                rect(-22, -36, 44, 36, '#f59e0b');
                rect(-22, -28, 44, 8, '#111827');
                rect(-22, -12, 44, 8, '#111827');
              } else {
                // Repair wrench box
                rect(-18, -30, 36, 28, '#16a34a');
                ptext('+', 0, -24, 2.4, '#ffffff', 'center', false);
              }
              ctx.restore();
            }
          });
        }
        if (Wd.roadBoss) list.push({ z: Wd.roadBoss.z, draw: () => drawWarRig(Wd.roadBoss, Wd.time) });
        list.sort((a, b) => a.z - b.z);
        list.forEach((o) => o.draw());

        // Highway projectiles
        for (const pr of Wd.projectiles) {
          if (pr.kind === 'barrelBomb') {
            circ(pr.x, pr.z - pr.y, 14, '#dc2626');
            circ(pr.x, pr.z - pr.y, 6, '#fde047');
          } else {
            rect(pr.x - 12, pr.z - pr.y - 3, 22, 6, pr.color || '#fde047');
          }
        }
        drawParticlesAndPopups(0);
      } else {
        // World-space brawler rendering (depth-sorted by Z!)
        ctx.save();
        ctx.translate(-camX, 0);

        const drawables = [];
        for (const pr of Wd.props) drawables.push({ z: pr.z, draw: () => drawProp(pr) });
        for (const pk of Wd.pickups) drawables.push({ z: pk.z, draw: () => drawPickup(pk) });

        // Player
        const p = Wd.player;
        if (p) {
          drawables.push({
            z: p.z,
            draw: () => {
              const airScale = clamp(1 - p.y / 280, 0.55, 1);
              shadow(p.x, p.z + 4, 24 * airScale, 0.44 * airScale);
              if (p.invuln > 0 && Math.floor(Wd.time * 18) % 2 === 0 && p.state !== 'special') ctx.globalAlpha = 0.45;
              ctx.save();
              ctx.translate(p.x, p.z - p.y);
              ctx.scale(p.facing, 1);
              drawFighterBody(p.hero.palette, {
                anim: p.anim,
                state: p.state,
                comboStep: p.comboStep,
                weaponId: p.weapon ? p.weapon.id : null,
                scale: 1.05,
                flash: p.flash
              });
              ctx.restore();
              ctx.globalAlpha = 1;
            }
          });
        }

        // Enemies & Dinosaurs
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
                  isKnife: !!e.def.hasKnife
                });
              }
              ctx.restore();
              ctx.globalAlpha = 1;
            }
          });
        }

        drawables.sort((a, b) => a.z - b.z);
        for (const d of drawables) d.draw();

        // Projectiles in world space
        for (const pr of Wd.projectiles) {
          const py = pr.z - pr.y;
          if (pr.kind === 'dynamite') {
            ctx.save();
            ctx.translate(pr.x, py);
            ctx.rotate(Wd.time * 14);
            rect(-10, -4, 20, 8, '#ef4444');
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

      drawHUD();

      // Overlays
      if (Wd.state === 'stageIntro') {
        rect(0, 184, W, 134, 'rgba(4,7,18,0.78)');
        rect(0, 184, W, 4, '#fde047');
        rect(0, 314, W, 4, '#fde047');
        ptext(st.code, W / 2, 202, 3.2, '#38bdf8', 'center');
        ptext(st.title, W / 2, 236, 4.4, '#fde047', 'center');
        ptext(st.subtitle, W / 2, 282, 2.0, '#e2e8f0', 'center');
      } else if (Wd.state === 'stageClear') {
        rect(0, 165, W, 185, 'rgba(4,7,18,0.82)');
        ptext(st.code + ' CLEAR!', W / 2, 192, 4.6, '#4ade80', 'center');
        ptext('SCORE ' + String(Math.floor(Wd.score)).padStart(7, '0'), W / 2, 250, 2.8, '#fde047', 'center');
        ptext('MAX COMBO ' + Wd.maxCombo + '   KOS ' + Wd.kos, W / 2, 294, 2.1, '#cbd5e1', 'center');
      } else if (Wd.state === 'paused') {
        rect(0, 0, W, H, 'rgba(4,7,18,0.68)');
        ptext('PAUSED', W / 2, 210, 6, '#ffffff', 'center');
        ptext('PRESS P / ESC TO RESUME', W / 2, 286, 2.2, '#cbd5e1', 'center');
      } else if (Wd.state === 'gameover') {
        rect(0, 0, W, H, 'rgba(4,7,18,0.78)');
        ptext('GAME OVER', W / 2, 132, 6.5, '#ef4444', 'center');
        ptext('SCORE ' + String(Math.floor(Wd.score)).padStart(7, '0'), W / 2, 216, 3.2, '#ffffff', 'center');
        ptext('KOS ' + Wd.kos + '   MAX COMBO ' + Wd.maxCombo, W / 2, 260, 2.1, '#cbd5e1', 'center');
        if (Wd.continues > 0) {
          ptext('CONTINUES LEFT: ' + Wd.continues, W / 2, 314, 2.4, '#38bdf8', 'center');
          if (Math.floor(Wd.time * 2.5) % 2 === 0) {
            ptext('PRESS ENTER TO CONTINUE · R TO RESTART', W / 2, 362, 2.2, '#fde047', 'center');
          }
        } else if (Math.floor(Wd.time * 2.5) % 2 === 0) {
          ptext('PRESS ENTER OR TAP TO PLAY AGAIN', W / 2, 344, 2.4, '#fde047', 'center');
        }
      } else if (Wd.state === 'victory') {
        rect(0, 0, W, H, 'rgba(4,7,18,0.8)');
        ptext('MISSION COMPLETE!', W / 2, 118, 5.2, '#fde047', 'center');
        ptext('DOWNTOWN & THE SWAMP CITADEL ARE SAVED!', W / 2, 182, 2.0, '#4ade80', 'center');
        ptext('FINAL SCORE ' + String(Math.floor(Wd.score)).padStart(7, '0'), W / 2, 240, 3.2, '#ffffff', 'center');
        ptext('KOS ' + Wd.kos + '   MAX COMBO ' + Wd.maxCombo, W / 2, 286, 2.2, '#38bdf8', 'center');
        if (Math.floor(Wd.time * 2.5) % 2 === 0) {
          ptext('PRESS ENTER OR TAP TO PLAY AGAIN', W / 2, 362, 2.4, '#fbbf24', 'center');
        }
      }
    }

    // Screen flash & cached vignette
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
