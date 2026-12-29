'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS (v6.0.0 HYPER CPS-1 DEFINITIVE EDITION)
   Dedicated 16-Bit Pixel-Art Sprite Engine & Combat VFX Renderer
   - Offscreen-cached chunky 16-bit pixel-art heads AND full-body torso grids
   - New v6.0.0 Sprites: Pterodactyl, Ankylosaurus, Dr. Fessenden (Phase 1 & 2
     Mutant T-Rex), Target Drones, Katana, Taser, Flamethrower, Stun Bolts
   - Cinematic Hero Super FX, Wall Bounce Rings & Offscreen Danger Arrows
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  const { TAU, clamp } = R;
  const spriteCache = Object.create(null);

  // Offscreen pixel-grid rasterizer (crisp CPS-1 / Neo-Geo chunky pixels!)
  function getPixelSprite(key, grid, colorMap, px) {
    const ck = key + '|' + px + '|' + JSON.stringify(colorMap);
    if (spriteCache[ck]) return spriteCache[ck];
    const h = grid.length;
    const w = grid[0].length;
    const c = document.createElement('canvas');
    c.width = w * px;
    c.height = h * px;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      const row = grid[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        const col = colorMap[ch];
        if (!col) continue;
        g.fillStyle = col;
        g.fillRect(x * px, y * px, px, px);
      }
    }
    spriteCache[ck] = c;
    return c;
  }

  // Hand-crafted 12x10 pixel-art Fighter Head Grids
  const HEAD_CAP = [
    '..oooooooo..',
    '.oCCCCCCCCo.',
    'oCCCCCCCCCCo',
    'oCCCCoooooo.',
    '.oSSSSSSSo..',
    '.oSSoEEoSo..',
    '.oSSSSSSSo..',
    '.oSSddddSo..',
    '..oSSMMSo...',
    '...oooooo...'
  ];

  const HEAD_BAND = [
    '..oooooooo..',
    '.oHHHHHHHHo.',
    'oHHHHHHHHHHo',
    'oAAAAAAAAAAo',
    '.oSSSSSSSo..',
    '.oSSoEEoSo..',
    '.oSSSSSSSo..',
    '.oSSddddSo..',
    '..oSSMMSo...',
    '...oooooo...'
  ];

  const HEAD_MOHAWK = [
    '....oooo....',
    '...oHHHHo...',
    '...oHHHHo...',
    '..oHHHHHHo..',
    '.oSSSSSSSSo.',
    '.oSSoEEEEo..',
    '.oSSSSSSSSo.',
    '.oSSddddSo..',
    '..oSSMMSo...',
    '...oooooo...'
  ];

  const HEAD_HELMET = [
    '..oooooooo..',
    '.oMMMMMMMMo.',
    'oMMLLLLLLMMo',
    'oMMoEEEEoMMo',
    'oMMoEEEEoMMo',
    'oMMMMMMMMMMo',
    '.oMMddddMMo.',
    '..oooooooo..'
  ];

  // Full-Body 16-Bit Pixel-Art Torso Grids (12x12)
  const TORSO_JACKET = [
    '.oooooooooo.',
    'oDDJSSSSJJLo',
    'oDDJSSSSJJLo',
    'oDDJJSSJJJLo',
    'oDDJJSSJJJLo',
    'oDDJJSSJJJLo',
    'oDDJJSSJJJLo',
    'oDDJJSSJJJLo',
    'oDDJJJJJJJLo',
    'oBBBBAAABBB.',
    'oBBBBAAABBBo',
    '.oooooooooo.'
  ];

  const TORSO_ARMOR = [
    '.oooooooooo.',
    'oLLJJAAJJLLo',
    'oDDJJJJJJDDo',
    'oDDJLLLLJDDo',
    'oDDJJAAJJDDo',
    'oDDJJJJJJDDo',
    'oDDJLLLLJDDo',
    'oDDJJJJJJDDo',
    'oDDJJJJJJDDo',
    'oBBBBAAABBBo',
    'oBBBBAAABBBo',
    '.oooooooooo.'
  ];

  const TORSO_LABCOAT = [
    '.oooooooooo.',
    'oWWWSAAAWWWo',
    'oWWWSSSSWWWo',
    'oWWWSAAAWWWo',
    'oWWWSSSSWWWo',
    'oWWWSSSSWWWo',
    'oWWWSAAAWWWo',
    'oWWWWWWWWWWo',
    'oWWWWWWWWWWo',
    'oBBBBAAABBBo',
    'oWWWDWWWDWWo',
    '.oooooooooo.'
  ];

  // Hand-crafted 14x9 pixel-art Dinosaur Head Grid
  const DINO_HEAD = [
    '...ooooooooo..',
    '..oBBBBBBBBBo.',
    '.oBBLLBBEEBBBo',
    'oBBBBBBBBBBBBo',
    'oBBBBBBBBBBBBo',
    'oBBBBoWoWoWoWo',
    '.oBBBoooooooo.',
    '..oBBdBBBBBBo.',
    '...ooooooooo..'
  ];

  // Pixel helpers
  function rect(ctx, x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function orect(ctx, x, y, w, h, fill, stroke) {
    rect(ctx, x, y, w, h, fill);
    ctx.strokeStyle = stroke || '#090d16';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w) - 1, Math.round(h) - 1);
  }

  function circ(ctx, x, y, r, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  function ocirc(ctx, x, y, r, fill, stroke) {
    circ(ctx, x, y, r, fill);
    ctx.strokeStyle = stroke || '#090d16';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function limb(ctx, x1, y1, x2, y2, w, color) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = w + 3.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Electric stun spark & v7.0.0 Elemental Status Overlays (#7)
  function drawStunOverlay(ctx, yCenter) {
    const t = R.World ? R.World.time : 0;
    ctx.save();
    ctx.strokeStyle = (Math.floor(t * 24) & 1) ? '#38bdf8' : '#fde047';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      const ang = t * 14 + i * 2.1;
      const sx = Math.cos(ang) * 18;
      const sy = yCenter + Math.sin(ang * 1.4) * 20;
      ctx.beginPath();
      ctx.moveTo(sx - 8, sy - 6);
      ctx.lineTo(sx, sy + 2);
      ctx.lineTo(sx - 3, sy + 4);
      ctx.lineTo(sx + 8, sy + 12);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStatusOverlays(ctx, statuses, yCenter) {
    if (!statuses) return;
    const t = R.World ? R.World.time : 0;
    ctx.save();
    if (statuses.freeze > 0) {
      ctx.fillStyle = 'rgba(103,232,249,0.34)';
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, yCenter - 46);
      ctx.lineTo(28, yCenter - 16);
      ctx.lineTo(22, yCenter + 38);
      ctx.lineTo(-22, yCenter + 38);
      ctx.lineTo(-28, yCenter - 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (statuses.burn > 0) {
      for (let i = 0; i < 3; i++) {
        const fx = -14 + i * 14 + Math.sin(t * 16 + i) * 4;
        const fy = yCenter - 20 - ((t * 48 + i * 19) % 34);
        circ(ctx, fx, fy, 6, i % 2 === 0 ? '#f97316' : '#fde047');
      }
    }
    if (statuses.shock > 0) {
      drawStunOverlay(ctx, yCenter);
    }
    if (statuses.poison > 0) {
      for (let i = 0; i < 3; i++) {
        const px = -12 + i * 12 + Math.cos(t * 7 + i * 2) * 5;
        const py = yCenter + 12 - ((t * 32 + i * 16) % 42);
        ocirc(ctx, px, py, 4.5, '#4ade80', '#14532d');
      }
    }
    ctx.restore();
  }

  function drawEliteAura(ctx, elite) {
    if (!elite) return;
    const t = R.World ? R.World.time : 0;
    const isGold = elite === 'gold';
    const col = isGold ? '#facc15' : '#e2e8f0';
    const pulse = 1 + Math.sin(t * 10) * 0.08;
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -48, 32 * pulse, 54 * pulse, 0, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = isGold ? 'rgba(250,204,21,0.16)' : 'rgba(226,232,240,0.14)';
    ctx.fill();
    // Crown icon above head
    ctx.fillStyle = col;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, -104);
    ctx.lineTo(-12, -114);
    ctx.lineTo(-5, -109);
    ctx.lineTo(0, -117);
    ctx.lineTo(5, -109);
    ctx.lineTo(12, -114);
    ctx.lineTo(10, -104);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawArmorBar(ctx, armor, maxArmor, brokenT, yTop) {
    if (!maxArmor || maxArmor <= 0) return;
    const bw = 44;
    const bx = -bw / 2;
    const by = yTop || -106;
    ctx.save();
    rect(ctx, bx - 1, by - 1, bw + 2, 7, '#090d16');
    rect(ctx, bx, by, bw, 5, '#1e293b');
    const frac = clamp((armor || 0) / maxArmor, 0, 1);
    rect(ctx, bx, by, bw * frac, 5, brokenT > 0 ? '#ef4444' : '#38bdf8');
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     16-BIT FULL-BODY PIXEL-ART FIGHTER SPRITE
     ------------------------------------------------------------------------ */
  function drawFighter(ctx, pal, opts) {
    pal = pal || {
      skin: '#eab38f',
      jacket: '#334155',
      shirt: '#e2e8f0',
      pants: '#1e293b',
      boots: '#0f172a',
      hair: '#111827',
      accent: '#fde047'
    };
    const {
      anim,
      state,
      comboStep,
      weaponId,
      elemColor,
      isHero,
      scale,
      flash,
      isBoss,
      isKnife,
      isFlamer,
      isShield,
      isPhalanx,
      isSummoner,
      isMedic,
      isRival,
      isLabcoat,
      stunned,
      statuses,
      elite,
      rageOn,
      parryWindow,
      carrying,
      ptext
    } = opts;
    ctx.scale(scale || 1, scale || 1);

    const f = flash > 0 ? '#ffffff' : null;
    const skin = f || pal.skin;
    const skinShade = f || pal.skinShade || pal.skin;
    const jacket = f || pal.jacket || pal.shirt;
    const jacketDark = f || pal.jacketDark || '#0f172a';
    const jacketLight = f || pal.jacketLight || jacket;
    const shirt = f || pal.shirt || '#f8fafc';
    const pants = f || pal.pants;
    const boots = f || pal.boots || '#111827';
    const hair = f || pal.hair;
    const accent = f || pal.accent || '#fbbf24';

    if (elite) drawEliteAura(ctx, elite);

    // Rival Mirror Boss dark violet flame aura (#13)
    if (isRival) {
      ctx.save();
      const pulse = 1 + Math.sin((R.World ? R.World.time : 0) * 14) * 0.1;
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, -48, 32 * pulse, 54 * pulse, 0, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(168,85,247,0.2)';
      ctx.fill();
      ctx.restore();
    }

    // Blazing RAGE / OVERDRIVE aura
    if (rageOn) {
      ctx.save();
      const pulse = 1 + Math.sin(R.World.time * 18) * 0.09;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, -48, 30 * pulse, 52 * pulse, 0, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(249,115,22,0.18)';
      ctx.fill();
      ctx.restore();
    }

    if (state === 'down' || state === 'dead' || state === 'thrown') {
      ctx.save();
      ctx.translate(0, -14);
      ctx.rotate(state === 'thrown' ? anim * 0.8 : -Math.PI * 0.46);
      orect(ctx, -12, -36, 24, 34, jacket);
      orect(ctx, -10, -4, 20, 28, pants);
      ocirc(ctx, 0, -47, 11, skin);
      ctx.restore();
      return;
    }

    // #9 Wake-up Tech Roll tuck-spin silhouette
    if (state === 'techRoll') {
      ctx.save();
      ctx.translate(0, -28);
      ctx.rotate((R.World ? R.World.time : 0) * 22);
      ocirc(ctx, 0, 0, 20, jacket, '#22d3ee');
      orect(ctx, -12, -8, 24, 16, accent);
      ctx.restore();
      return;
    }

    const walk = state === 'walk' || state === 'dash' || state === 'approach' || state === 'tackle' ? Math.sin(anim) : 0;
    const bob = state === 'walk' || state === 'dash' ? Math.abs(Math.sin(anim)) * 4 : Math.sin(anim * 0.5) * 1.6;
    const hipY = state === 'sweep' ? -20 : -36 - bob;
    const shY = state === 'sweep' ? -44 : -66 - bob;
    const attacking = state === 'attack' || state === 'heavy' || state === 'backAttack' || state === 'dashAttack' || state === 'jumpKick' || state === 'special' || state === 'charge' || state === 'uppercut' || state === 'tackle' || state === 'sweep' || state === 'divekick' || state === 'reversal';

    if (state === 'special' || state === 'reversal') {
      ctx.save();
      ctx.strokeStyle = state === 'reversal' ? '#38bdf8' : (pal.accent || '#38bdf8');
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, -48, 64, 19, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -36, 50, 14, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    } else if (state === 'tackle') {
      // #7 Armored Shoulder Tackle kinetic lines
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(14, -48, 34, -0.9, 0.9);
      ctx.stroke();
      ctx.restore();
    } else if (state === 'taunt') {
      ctx.save();
      const pulse = 1 + Math.sin((R.World ? R.World.time : 0) * 16) * 0.14;
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -48, 36 * pulse, 16 * pulse, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    // #23 Flowing bandana / scarf cloth physics behind hero or rival!
    if (isHero || isRival || pal.accent) {
      const wt = (R.World ? R.World.time : 0) * (state === 'dash' || state === 'tackle' || state === 'divekick' ? 24 : 11);
      const len = state === 'dash' || state === 'tackle' || state === 'divekick' ? 34 : (state === 'walk' ? 24 : 16);
      const w1 = Math.sin(wt) * 5;
      const w2 = Math.cos(wt * 1.3) * 6;
      ctx.save();
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8, shY - 12);
      ctx.quadraticCurveTo(-8 - len * 0.55, shY - 10 + w1, -8 - len, shY - 6 + w2);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.restore();
    }

    // Back leg + shaded boot
    const backFootX = state === 'jumpKick' || state === 'dashAttack' || state === 'divekick' ? -18 : -walk * 16;
    limb(ctx, -3, hipY, backFootX, -6, 10.5, pants);
    orect(ctx, backFootX - 6, -10, 17, 10, boots);
    rect(ctx, backFootX - 4, -3, 13, 2, '#f8fafc');

    // Front leg (extended flying kick, low sweep, meteor divekick, or stride)
    const kicking = state === 'jumpKick' || state === 'dashAttack' || state === 'special' || state === 'backAttack' || state === 'sweep' || state === 'divekick' || (state === 'attack' && comboStep >= 3);
    if (state === 'sweep') {
      limb(ctx, 2, hipY + 4, 42, -6, 11.5, pants);
      orect(ctx, 36, -12, 18, 10, boots);
    } else if (state === 'divekick') {
      limb(ctx, 4, hipY, 34, hipY + 26, 12, pants);
      orect(ctx, 28, hipY + 20, 18, 12, '#fde047');
    } else if (kicking) {
      limb(ctx, 4, hipY, 37, hipY - 9, 11.5, pants);
      orect(ctx, 32, hipY - 16, 17, 12, boots);
    } else {
      const frontFootX = walk * 17;
      limb(ctx, 4, hipY, frontFootX, -6, 11, pants);
      orect(ctx, frontFootX - 5, -10, 18, 10, boots);
      rect(ctx, frontFootX - 3, -3, 14, 2, '#f8fafc');
    }

    // Back arm
    limb(ctx, -8, shY + 6, carrying ? -10 : state === 'taunt' ? -24 : -14 - walk * 8, carrying ? shY - 22 : state === 'taunt' ? shY - 16 : shY + 21, 8.5, jacketDark);

    // Full-Body Cached 16-Bit Pixel-Art Torso!
    const torsoGrid = isLabcoat || isMedic ? TORSO_LABCOAT : (isShield || isPhalanx || isBoss || isFlamer ? TORSO_ARMOR : TORSO_JACKET);
    const torsoKey = isLabcoat || isMedic ? 'lab' : (isShield || isPhalanx || isBoss || isFlamer ? 'armor' : 'jacket');
    const torsoBmp = getPixelSprite(
      torsoKey,
      torsoGrid,
      {
        o: '#090d16',
        J: jacket,
        D: jacketDark,
        L: jacketLight,
        S: shirt,
        A: accent,
        B: '#0f172a',
        W: f || '#f1f5f9'
      },
      2.8
    );
    ctx.drawImage(torsoBmp, -17, shY - 2);

    // Crisp Offscreen-Cached 16-Bit Pixel-Art Head!
    const mouthCol = attacking || state === 'hurt' || state === 'taunt' ? '#7f1d1d' : skinShade;
    const eyeCol = state === 'hurt' ? '#ffffff' : rageOn ? '#fde047' : isRival ? '#c084fc' : isBoss ? '#ef4444' : isFlamer ? '#f97316' : isMedic ? '#4ade80' : '#111827';
    let grid = HEAD_BAND;
    let gKey = 'band';
    if (pal.cap) {
      grid = HEAD_CAP;
      gKey = 'cap';
    } else if (isFlamer || isShield || isPhalanx || isSummoner) {
      grid = HEAD_HELMET;
      gKey = 'helm';
    } else if (isBoss) {
      grid = HEAD_MOHAWK;
      gKey = 'mohawk';
    }
    const headBmp = getPixelSprite(
      gKey,
      grid,
      {
        o: '#090d16',
        S: skin,
        d: skinShade,
        C: f || pal.cap || jacket,
        H: hair,
        A: accent,
        E: eyeCol,
        M: mouthCol,
        L: '#94a3b8'
      },
      2.6
    );
    ctx.drawImage(headBmp, -14, shY - 29);

    // Overhead Carried Crate / Barrel
    if (carrying) {
      limb(ctx, 6, shY + 4, 12, shY - 24, 9.5, jacket);
      if (carrying.type === 'barrel') {
        orect(ctx, -19, shY - 72, 38, 46, '#b91c1c');
        rect(ctx, -19, shY - 60, 38, 5, '#e2e8f0');
        rect(ctx, -19, shY - 40, 38, 5, '#e2e8f0');
      } else {
        orect(ctx, -21, shY - 68, 42, 42, '#92400e');
        rect(ctx, -16, shY - 62, 32, 30, '#b45309');
      }
      return;
    }

    // Launcher Uppercut / Reversal / Block / Taunt / Heavy poses!
    const isUpper = state === 'uppercut' || state === 'reversal';
    const isBlock = state === 'block';
    const isTaunt = state === 'taunt';
    const punchReach = isUpper ? 18 : isBlock ? 18 : isTaunt ? 22 : attacking && !kicking ? (state === 'heavy' || state === 'tackle' || comboStep === 4 ? 46 : 36) : 14;
    const armY = isUpper ? shY - 24 : isBlock ? shY + 4 : isTaunt ? shY - 18 : attacking ? shY + 8 : shY + 18 - walk * 5;
    limb(ctx, 5, shY + 6, punchReach, armY, 9.5, jacket);
    ocirc(ctx, punchReach + 3, armY, 6.5, skin);

    // #1 Dedicated Block / Timed Parry Shield Arc!
    if (isBlock) {
      ctx.save();
      const isParry = parryWindow > 0;
      ctx.strokeStyle = isParry ? '#fde047' : '#38bdf8';
      ctx.lineWidth = isParry ? 6 : 4;
      ctx.beginPath();
      ctx.arc(14, -46, 32, -1.1, 1.1);
      ctx.stroke();
      ctx.fillStyle = isParry ? 'rgba(253,224,71,0.22)' : 'rgba(56,189,248,0.18)';
      ctx.beginPath();
      ctx.arc(14, -46, 30, -1.0, 1.0);
      ctx.fill();
      ctx.restore();
    }

    // #16 Summoner floating tech orb & Medic bio-pack!
    if (isSummoner) {
      const t = R.World ? R.World.time : 0;
      orect(ctx, -18, shY - 10, 8, 22, '#6d28d9');
      ocirc(ctx, 26, shY - 22 + Math.sin(t * 7) * 5, 7, '#a855f7', '#fde047');
    } else if (isMedic) {
      orect(ctx, -20, shY + 2, 12, 26, '#f8fafc');
      rect(ctx, -17, shY + 12, 6, 6, '#22c55e');
      rect(ctx, -15, shY + 10, 2, 10, '#22c55e');
    }

    // #11 Elemental Infusion Weapon Aura Glow!
    if (weaponId && elemColor) {
      ctx.save();
      const pulse = 1 + Math.sin((R.World ? R.World.time : 0) * 18) * 0.2;
      ctx.globalAlpha = 0.55;
      circ(ctx, punchReach + 18, armY - 2, 14 * pulse, elemColor);
      ctx.restore();
    }

    // #17 Phalanx Tower Shield OR Riot Shield Enforcer!
    if (isPhalanx) {
      orect(ctx, 13, shY - 14, 19, 70, f || '#334155', '#facc15');
      rect(ctx, 16, shY - 10, 5, 62, '#fde047');
      orect(ctx, 15, shY + 4, 15, 12, '#38bdf8');
      rect(ctx, 16, shY + 28, 13, 6, '#facc15');
    } else if (isShield) {
      orect(ctx, 14, shY - 4, 15, 56, f || '#1e40af');
      rect(ctx, 16, shY - 2, 4, 52, '#38bdf8');
      orect(ctx, 15, shY + 6, 13, 10, '#bae6fd');
      rect(ctx, 16, shY + 26, 11, 5, '#facc15');
    } else if (weaponId === 'broken_shield') {
      // #10 Shattered Riot Shield (throwable!)
      orect(ctx, punchReach - 2, armY - 16, 14, 30, '#38bdf8', '#fde047');
      rect(ctx, punchReach + 1, armY - 8, 8, 4, '#090d16');
    } else if (weaponId === 'mythic_blade') {
      // #17 Mythic Plasma Saber
      ctx.save();
      ctx.translate(punchReach + 2, armY);
      ctx.rotate(attacking ? 0.3 : -0.75);
      orect(ctx, -6, -3.5, 14, 7, '#fde047');
      orect(ctx, 8, -5, 54, 10, '#f43f5e', '#fde047');
      rect(ctx, 10, -2, 48, 4, '#ffffff');
      ctx.restore();
    } else if (weaponId === 'mythic_cannon') {
      // #17 Mythic Rail Cannon
      orect(ctx, punchReach - 18, armY - 12, 56, 16, '#1e293b', '#fde047');
      rect(ctx, punchReach + 4, armY - 7, 30, 6, '#38bdf8');
      circ(ctx, punchReach + 40, armY - 4, 6, '#fde047');
    } else if (weaponId === 'pipe') {
      ctx.save();
      ctx.translate(punchReach + 2, armY);
      ctx.rotate(attacking ? 0.15 : -0.65);
      orect(ctx, 0, -3.5, 48, 7, '#cbd5e1');
      rect(ctx, 36, -4, 10, 8, elemColor || '#38bdf8');
      ctx.restore();
    } else if (weaponId === 'katana') {
      ctx.save();
      ctx.translate(punchReach + 2, armY);
      ctx.rotate(attacking ? 0.28 : -0.78);
      orect(ctx, -6, -3, 12, 6, '#1e293b');
      orect(ctx, 5, -7, 4, 14, '#facc15'); // gold tsuba guard
      ctx.fillStyle = elemColor || '#e0f2fe';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(9, -3.5);
      ctx.quadraticCurveTo(36, -5.5, 58, -1);
      ctx.lineTo(52, 3);
      ctx.lineTo(9, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (weaponId === 'taser') {
      ctx.save();
      ctx.translate(punchReach + 2, armY);
      ctx.rotate(attacking ? 0.1 : -0.5);
      orect(ctx, 0, -4, 34, 8, '#1e3a8a');
      rect(ctx, 22, -4, 14, 8, elemColor || '#38bdf8');
      circ(ctx, 38, 0, 5 + Math.sin((R.World ? R.World.time : 0) * 30) * 2, '#fde047');
      ctx.restore();
    } else if (weaponId === 'flamethrower') {
      orect(ctx, punchReach - 10, armY - 9, 44, 11, '#ea580c');
      orect(ctx, punchReach + 2, armY + 2, 18, 9, '#991b1b');
      orect(ctx, punchReach + 32, armY - 10, 9, 13, '#334155');
      circ(ctx, punchReach + 44, armY - 4, 4.5, elemColor || '#fde047');
    } else if (weaponId === 'knife' || isKnife) {
      ctx.save();
      ctx.translate(punchReach + 2, armY);
      orect(ctx, 0, -2.5, 9, 5, '#78350f');
      ctx.fillStyle = elemColor || '#f8fafc';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(9, -4);
      ctx.lineTo(30, 0);
      ctx.lineTo(9, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (weaponId === 'uzi') {
      orect(ctx, punchReach - 2, armY - 6, 22, 9, '#334155');
      orect(ctx, punchReach + 5, armY + 2, 6, 13, '#0f172a');
      rect(ctx, punchReach + 19, armY - 4, 8, 4, elemColor || '#94a3b8');
    } else if (weaponId === 'bazooka') {
      orect(ctx, punchReach - 26, armY - 12, 54, 13, '#3f6212');
      orect(ctx, punchReach + 24, armY - 14, 9, 17, '#1e293b');
      circ(ctx, punchReach + 34, armY - 5, 5, elemColor || '#ef4444');
    } else if (weaponId === 'revolver' || weaponId === 'shotgun') {
      const len = weaponId === 'shotgun' ? 36 : 22;
      orect(ctx, punchReach, armY - 4.5, len, 7, '#334155');
      orect(ctx, punchReach + 2, armY + 1, 7, 9, '#78350f');
    } else if (weaponId === 'dynamite') {
      orect(ctx, punchReach, armY - 6, 15, 8, '#ef4444');
      circ(ctx, punchReach + 17, armY - 6, 3.5, '#fde047');
    } else if (weaponId === 'cryo_bomb') {
      ocirc(ctx, punchReach + 6, armY - 2, 7, '#06b6d4', '#e0f2fe');
      circ(ctx, punchReach + 6, armY - 2, 3, '#ffffff');
    } else if (isFlamer) {
      orect(ctx, punchReach - 4, armY - 7, 36, 10, '#475569');
      orect(ctx, punchReach + 28, armY - 13, 14, 22, '#f97316');
    } else if (isBoss && !isRival) {
      ctx.save();
      ctx.translate(punchReach, armY);
      ctx.rotate(attacking ? 0.45 : -0.4);
      orect(ctx, 0, -13, 36, 17, '#cbd5e1');
      rect(ctx, 0, 1, 36, 4, '#ef4444');
      ctx.restore();
    }

    if (stunned) drawStunOverlay(ctx, -48);
    if (statuses) drawStatusOverlays(ctx, statuses, -48);
    if (state === 'telegraph' && ptext) ptext('!', 0, shY - 46, 3, '#ef4444', 'center');
  }

  /* ------------------------------------------------------------------------
     16-BIT PIXEL-ART DINOSAUR + NEW PTERODACTYL, ANKYLOSAURUS, DR. FESSENDEN
     ------------------------------------------------------------------------ */
  function drawDinosaur(ctx, e, ptext) {
    const f = e.flash > 0 ? '#ffffff' : null;
    const c = e.def.colors;
    const isRex = e.type === 'boss_rex' || e.type === 'boss_apex';
    const isApex = e.type === 'boss_apex';
    const isSpitter = e.type === 'spitter';
    const s = e.def.scale || 1.1;

    ctx.save();
    ctx.scale(s, s);
    if (e.elite) drawEliteAura(ctx, e.elite);
    if (e.state === 'down' || e.state === 'dead') {
      ctx.translate(0, -18);
      ctx.rotate(-Math.PI * 0.48);
    }

    const walk = Math.sin(e.anim);
    const bodyCol = f || c.body;
    const bodyDark = f || c.bodyDark || c.stripe || '#052e16';
    const bellyCol = f || c.belly;
    const stripeCol = f || c.stripe;

    // Sweeping outlined tail
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = (isRex ? 18 : 12) + 4;
    ctx.beginPath();
    ctx.moveTo(-14, -42);
    ctx.quadraticCurveTo(-48, -48 + walk * 7, -76, -34 - walk * 6);
    ctx.stroke();
    ctx.strokeStyle = bodyCol;
    ctx.lineWidth = isRex ? 18 : 12;
    ctx.stroke();

    // Muscular legs & claws
    limb(ctx, -6, -34, -14 - walk * 16, -6, isRex ? 15 : 10, bodyDark);
    limb(ctx, 8, -34, 12 + walk * 16, -6, isRex ? 15 : 10, bodyCol);
    orect(ctx, -18 - walk * 16, -9, 17, 8, '#fef08a');
    orect(ctx, 8 + walk * 16, -9, 17, 8, '#fef08a');

    // Outlined torso + belly
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(2, -46, 31, 19, -0.25, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = bellyCol;
    ctx.beginPath();
    ctx.ellipse(4, -39, 22, 10, -0.2, 0, TAU);
    ctx.fill();

    for (let k = -1; k <= 1; k++) orect(ctx, -6 + k * 11, -63, 7, 13, stripeCol);
    limb(ctx, 18, -54, 32, -72, isRex ? 18 : 13, bodyCol);

    if (isSpitter) {
      ctx.fillStyle = f || '#f97316';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(24, -72, 11, 21, -0.2, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }

    const dinoBmp = getPixelSprite(
      'dinoHead',
      DINO_HEAD,
      {
        o: '#090d16',
        B: bodyCol,
        d: bodyDark,
        L: isRex ? (f || c.metal || '#38bdf8') : bellyCol,
        E: c.eye || '#fde047',
        W: '#ffffff'
      },
      2.6
    );
    const biteOff = e.state === 'attack' || e.state === 'charge' || e.state === 'telegraph' ? 4 : 0;
    ctx.drawImage(dinoBmp, 22, -94 - biteOff);

    if (isRex) {
      orect(ctx, -14, -65, 38, 17, f || c.metal || '#38bdf8');
      orect(ctx, 14, -67, 28, 9, isApex ? '#e879f9' : '#334155');
      if (isApex) {
        circ(ctx, 42, -63, 5, '#22d3ee');
      }
    }

    if (e.stunT > 0) drawStunOverlay(ctx, -56);
    if (e.statuses) drawStatusOverlays(ctx, e.statuses, -56);
    if (e.state === 'telegraph' && ptext) ptext('!', 36, -116, 2.8, '#ef4444', 'center');
    ctx.restore();
  }

  // Flying Swooper: PTERODACTYL!
  function drawPterodactyl(ctx, e, ptext) {
    const f = e.flash > 0 ? '#ffffff' : null;
    const c = e.def.colors;
    const flap = Math.sin(e.anim * 1.4);
    ctx.save();
    ctx.scale(e.def.scale || 1.05, e.def.scale || 1.05);
    if (e.state === 'down' || e.state === 'dead') {
      ctx.translate(0, -14);
      ctx.rotate(-Math.PI * 0.48);
    }

    // Back wing
    ctx.fillStyle = f || c.wing;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-4, -36);
    ctx.lineTo(-42, -56 - flap * 22);
    ctx.lineTo(-24, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Torso
    ctx.fillStyle = f || c.body;
    ctx.beginPath();
    ctx.ellipse(0, -34, 20, 12, -0.15, 0, TAU);
    ctx.fill();
    ctx.stroke();

    // Sharp crested head & beak
    ctx.fillStyle = f || c.body;
    ctx.beginPath();
    ctx.moveTo(10, -40);
    ctx.lineTo(-14, -58); // rear crest
    ctx.lineTo(18, -46);
    ctx.lineTo(44, -32); // sharp beak tip
    ctx.lineTo(14, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    circ(ctx, 20, -38, 3.2, c.eye || '#fde047');

    // Front wing
    ctx.fillStyle = f || c.body;
    ctx.beginPath();
    ctx.moveTo(4, -34);
    ctx.lineTo(-22, -62 + flap * 28);
    ctx.lineTo(14, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Talons
    limb(ctx, -8, -24, -14, -10, 4, '#fde047');
    limb(ctx, 4, -24, 10, -10, 4, '#fde047');

    if (e.stunT > 0) drawStunOverlay(ctx, -36);
    if (e.state === 'telegraph' && ptext) ptext('!', 22, -74, 2.5, '#ef4444', 'center');
    ctx.restore();
  }

  // Spiked Tank: ANKYLOSAURUS (blocks Jump Kicks!)
  function drawAnkylo(ctx, e, ptext) {
    const f = e.flash > 0 ? '#ffffff' : null;
    const c = e.def.colors;
    const walk = Math.sin(e.anim);
    ctx.save();
    ctx.scale(e.def.scale || 1.24, e.def.scale || 1.24);
    if (e.state === 'down' || e.state === 'dead') {
      ctx.translate(0, -14);
      ctx.rotate(-Math.PI * 0.95);
    }

    // Heavy armored tail + bony mace club!
    limb(ctx, -26, -24, -64, -26 + walk * 6, 10, f || c.body);
    ocirc(ctx, -68, -26 + walk * 6, 11, f || c.spike);

    // Thick legs
    limb(ctx, -18, -20, -20 - walk * 10, -4, 12, f || c.belly);
    limb(ctx, 18, -20, 20 + walk * 10, -4, 12, f || c.belly);

    // Armored dome shell
    ctx.fillStyle = f || c.body;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, -28, 36, 20, 0, Math.PI, 0);
    ctx.lineTo(36, -18);
    ctx.lineTo(-36, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sharp dorsal spikes (visual cue: DON'T JUMP KICK!)
    ctx.fillStyle = f || c.spike;
    for (let sx = -24; sx <= 24; sx += 12) {
      ctx.beginPath();
      ctx.moveTo(sx - 5, -43);
      ctx.lineTo(sx, -57);
      ctx.lineTo(sx + 5, -43);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Horned head
    orect(ctx, 26, -34, 24, 16, f || c.body);
    circ(ctx, 42, -28, 3.2, c.eye || '#ef4444');
    rect(ctx, 46, -24, 5, 4, '#ffffff');

    if (e.stunT > 0) drawStunOverlay(ctx, -34);
    if (e.state === 'telegraph' && ptext) ptext('!', 34, -66, 2.6, '#ef4444', 'center');
    ctx.restore();
  }

  // Stage 5 Final Boss: DR. FESSENDEN (Phase 1 Mecha-Scientist -> Phase 2 Mutant Dino-Fessenden!)
  function drawFessenden(ctx, e, ptext) {
    const f = e.flash > 0 ? '#ffffff' : null;
    if (!e.mutated) {
      // Phase 1: Mecha-Labcoat Dr. Fessenden with shoulder plasma cannons!
      ctx.save();
      drawFighter(ctx, (e.def && (e.def.colors || e.def.palette)) || null, {
        anim: e.anim,
        state: e.state,
        comboStep: 1,
        scale: (e.def && e.def.scale) || 1.24,
        flash: e.flash,
        isBoss: true,
        isLabcoat: true,
        stunned: e.stunT > 0,
        ptext
      });
      // Glowing green Mutagen Tank + Twin Shoulder Plasma Cannons
      orect(ctx, -26, -98, 12, 26, f || '#22c55e');
      orect(ctx, 14, -92, 24, 10, f || '#475569');
      circ(ctx, 38, -87, 5, '#38bdf8');
      ctx.restore();
      return;
    }

    // Phase 2: GIANT MUTANT T-REX FESSENDEN!
    ctx.save();
    const mutDef = {
      scale: 1.65,
      colors: {
        body: '#7e22ce',
        bodyDark: '#4c1d95',
        belly: '#f43f5e',
        stripe: '#22c55e',
        metal: '#cbd5e1',
        eye: '#fde047'
      }
    };
    drawDinosaur(ctx, { type: 'boss_rex', def: mutDef, anim: e.anim * 1.25, state: e.state, flash: e.flash, stunT: e.stunT }, ptext);
    // Glowing neon mutagen spine crystals + crimson aura
    ctx.strokeStyle = 'rgba(244,63,94,0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, -82, 68, 86, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  // Bonus Stage 2 Target Drone
  function drawTargetDrone(ctx, d, t) {
    const bob = Math.sin(t * 7 + d.id) * 5;
    ctx.save();
    ctx.translate(d.x, d.z - d.y + bob);
    // Thruster flame
    circ(ctx, 0, 19, 6 + Math.sin(t * 25) * 2, '#f97316');
    // Outer ring
    ocirc(ctx, 0, 0, d.gold ? 22 : 18, d.gold ? '#facc15' : '#ef4444');
    ocirc(ctx, 0, 0, d.gold ? 14 : 11, '#f8fafc');
    ocirc(ctx, 0, 0, 6, d.gold ? '#dc2626' : '#ef4444');
    // Side stabilizer wings
    orect(ctx, -28, -4, 9, 8, '#334155');
    orect(ctx, 19, -4, 9, 8, '#334155');
    ctx.restore();
  }

  function drawMountBody(ctx, kind, anim, state, flash, scaleMult) {
    const f = flash > 0 ? '#ffffff' : null;
    if (kind === 'stego') {
      const stegoDef = {
        scale: 1.32 * (scaleMult || 1),
        colors: { body: '#b45309', bodyDark: '#78350f', belly: '#fde68a', stripe: '#f59e0b', eye: '#fef08a' }
      };
      drawDinosaur(ctx, { type: 'mount', def: stegoDef, anim, state, flash }, null);
      // Armored dorsal diamond plates + 4-spike tail thagomizer!
      ctx.save();
      ctx.fillStyle = f || '#f59e0b';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const px = -24 + i * 16;
        ctx.beginPath();
        ctx.moveTo(px - 7, -64);
        ctx.lineTo(px, -84 - (i === 1 || i === 2 ? 6 : 0));
        ctx.lineTo(px + 7, -64);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Tail spikes
      ctx.fillStyle = f || '#e2e8f0';
      [[-58, -42, -74, -56], [-64, -36, -82, -44]].forEach((s) => {
        ctx.beginPath();
        ctx.moveTo(s[0], s[1]);
        ctx.lineTo(s[2], s[3]);
        ctx.lineTo(s[0] + 6, s[1] + 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    } else if (kind === 'dilo') {
      const diloDef = {
        scale: 1.18 * (scaleMult || 1),
        colors: { body: '#0d9488', bodyDark: '#115e59', belly: '#99f6e4', stripe: '#a3e635', eye: '#f43f5e' }
      };
      drawDinosaur(ctx, { type: 'mount', def: diloDef, anim, state, flash }, null);
      // Flaring Acid Dilophosaurus neon frill!
      ctx.save();
      const flare = state === 'attack' ? 1.35 : 1 + Math.sin(anim * 2) * 0.1;
      ctx.fillStyle = f || '#a3e635';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(26, -78, 12 * flare, 20 * flare, -0.35, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = f || '#ec4899';
      ctx.beginPath();
      ctx.ellipse(26, -78, 6 * flare, 11 * flare, -0.35, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else {
      const raptorDef = {
        scale: 1.24 * (scaleMult || 1),
        colors: { body: '#16a34a', bodyDark: '#14532d', belly: '#bef264', stripe: '#facc15', eye: '#38bdf8' }
      };
      drawDinosaur(ctx, { type: 'mount', def: raptorDef, anim, state, flash }, null);
    }
  }

  // Friendly Saddled Dino Mounts (Raptor, Armored Stegosaurus, Acid Dilophosaurus)
  function drawMountedHero(ctx, p, opts) {
    const kind = (p.mountedRaptor && p.mountedRaptor.kind) || p.mountKind || 'raptor';
    // #2 Vivid 360-degree Tail-Attack Hitbox Flash so mounted hits are ultra-readable!
    if (p.mountTailFlashT > 0) {
      const prog = 1 - p.mountTailFlashT / 0.42;
      const ringCol = kind === 'stego' ? 'rgba(245,158,11,0.34)' : kind === 'dilo' ? 'rgba(163,230,53,0.3)' : 'rgba(74,222,128,0.28)';
      const strokeCol = kind === 'stego' ? '#fb923c' : kind === 'dilo' ? '#a3e635' : '#fde047';
      ctx.save();
      ctx.globalAlpha = clamp((1 - prog) * 0.85, 0, 1);
      ctx.fillStyle = ringCol;
      ctx.beginPath();
      ctx.ellipse(0, -10, kind === 'stego' ? 185 : 152, kind === 'stego' ? 76 : 62, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, -10, kind === 'stego' ? 185 : 152, kind === 'stego' ? 76 : 62, 0, prog * TAU, prog * TAU + Math.PI * 1.45);
      ctx.stroke();
      ctx.restore();
    }
    drawMountBody(ctx, kind, p.anim, p.state, p.flash, 1);
    orect(ctx, -14, -68, 28, 12, kind === 'stego' ? '#7c2d12' : '#92400e');
    ctx.save();
    ctx.translate(-2, -32);
    const pal = R.getHeroPalette ? R.getHeroPalette(p.hero, R.World.skinIdx) : p.hero.palette;
    drawFighter(ctx, pal, Object.assign({}, opts, { isHero: true, scale: 0.92, state: p.state === 'attack' ? 'attack' : 'idle' }));
    ctx.restore();
  }

  // #26 Secret Boss: MECHA-TRICERATOPS!
  function drawMechaTriceratops(ctx, e, ptext) {
    const f = e.flash > 0 ? '#ffffff' : null;
    const step = Math.sin(e.anim || 0);
    ctx.save();
    ctx.scale(1.18, 1.18);
    if (e.state === 'down' || e.state === 'dead') {
      ctx.translate(0, -18);
      ctx.rotate(-Math.PI * 0.45);
    }
    limb(ctx, -30, -30, -36 - step * 16, -4, 14, f || '#334155');
    limb(ctx, 22, -30, 28 + step * 16, -4, 14, f || '#475569');
    ctx.fillStyle = f || '#64748b';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-4, -44, 50, 27, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Glowing gold core reactor plate
    orect(ctx, -20, -56, 30, 18, f || '#1e293b', '#facc15');
    circ(ctx, -5, -47, 6, '#38bdf8');
    // Armored frill + visor
    ctx.fillStyle = f || '#475569';
    ctx.beginPath();
    ctx.ellipse(36, -56, 16, 30, -0.22, 0, TAU);
    ctx.fill();
    ctx.stroke();
    orect(ctx, 38, -62, 34, 24, f || '#334155', '#facc15');
    rect(ctx, 48, -56, 18, 6, '#ef4444'); // red laser visor
    // 3 Laser-tipped horns
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2;
    [
      [48, -62, 86, -78, 52, -54],
      [52, -58, 88, -66, 56, -50],
      [66, -54, 86, -52, 70, -46]
    ].forEach((h) => {
      ctx.beginPath();
      ctx.moveTo(h[0], h[1]);
      ctx.lineTo(h[2], h[3]);
      ctx.lineTo(h[4], h[5]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    if (e.statuses) drawStatusOverlays(ctx, e.statuses, -50);
    if (e.state === 'telegraph' && ptext) ptext('!', 54, -98, 2.8, '#ef4444', 'center');
    ctx.restore();
  }

  // #24 Rescuable Fleeing Civilian NPC!
  function drawCivilian(ctx, c, t, ptext) {
    const bob = Math.abs(Math.sin(t * 10 + (c.anim || 0))) * 4;
    ctx.save();
    ctx.translate(c.x, c.z - bob);
    ctx.scale(c.fleeDir || 1, 1);
    const wave = Math.sin(t * 14) * 10;
    limb(ctx, -3, -24, -8 - wave * 0.4, -4, 7, '#1d4ed8');
    limb(ctx, 3, -24, 8 + wave * 0.4, -4, 7, '#2563eb');
    orect(ctx, -10, -50, 20, 26, '#f8fafc', '#090d16');
    rect(ctx, -8, -42, 16, 6, '#38bdf8');
    // Waving arms overhead!
    limb(ctx, -9, -46, -16, -64 + wave * 0.5, 6, '#f8fafc');
    limb(ctx, 9, -46, 16, -64 - wave * 0.5, 6, '#f8fafc');
    ocirc(ctx, 0, -60, 10, '#f1c27d');
    rect(ctx, -10, -70, 20, 6, '#78350f');
    ctx.restore();
    if (ptext && Math.floor(t * 3) % 2 === 0) {
      // Backing plate + raised offset so HELP! never sits on the route signpost.
      orect(ctx, c.x - 34, c.z - 122 - bob, 68, 20, 'rgba(5,9,20,0.88)', '#4ade80');
      ptext('HELP!', c.x, c.z - 118 - bob, 1.4, '#4ade80', 'center', false);
    }
  }

  // #2 & #15 Wild Dino Mount (Raptor / Stegosaurus / Dilophosaurus) with Visible Range Ring!
  function drawWildMount(ctx, m, t, ptext) {
    const kind = m.kind || 'raptor';
    const mountDef = (R.MOUNT_TYPES && R.MOUNT_TYPES[kind]) || { name: 'RAPTOR', color: '#4ade80' };
    const bob = Math.sin(t * 5) * 2;
    const p = R.World && R.World.player;
    const inMountRange = p && !p.mountedRaptor && Math.abs(p.x - m.x) < 68 && Math.abs(p.z - m.z) < 44;
    const near = p && !p.mountedRaptor && Math.abs(p.x - m.x) < 160 && Math.abs(p.z - m.z) < 95;
    const tooFar = (m.tooFarT || 0) > 0;
    ctx.save();
    ctx.translate(m.x, m.z);
    // Ground Mount Range Ring (exact 68x44 pickup zone!)
    ctx.save();
    ctx.setLineDash(inMountRange ? [] : [6, 5]);
    ctx.strokeStyle = tooFar ? '#facc15' : inMountRange ? mountDef.color : 'rgba(74, 222, 128, 0.55)';
    ctx.lineWidth = inMountRange || tooFar ? 3.2 : 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 66, 26, 0, 0, TAU);
    ctx.stroke();
    if (inMountRange || tooFar) {
      ctx.fillStyle = tooFar ? 'rgba(250, 204, 21, 0.14)' : 'rgba(74, 222, 128, 0.18)';
      ctx.fill();
    }
    ctx.restore();

    ctx.translate(0, bob);
    drawMountBody(ctx, kind, t * 3, 'idle', 0, 0.95);
    orect(ctx, -14, -66, 26, 12, '#92400e');
    if (ptext) {
      const shortName = kind === 'stego' ? 'STEGO' : kind === 'dilo' ? 'DILO' : 'RAPTOR';
      const label = tooFar ? 'TOO FAR! STEP IN RING' : inMountRange ? '[E] MOUNT ' + shortName + '!' : near ? '[E] RIDE ' + shortName : shortName + ' MOUNT';
      const col = tooFar ? '#facc15' : inMountRange ? '#fde047' : mountDef.color;
      ptext(label, 0, -120, inMountRange ? 1.65 : 1.45, col, 'center');
    }
    ctx.restore();
  }

  // Giant Chasing Highway T-Rex behind your Cadillac!
  function drawChaseRex(ctx, rx, rz, t) {
    ctx.save();
    ctx.translate(rx, rz);
    const rexDef = {
      scale: 1.75,
      colors: { body: '#b91c1c', bodyDark: '#7f1d1d', belly: '#fca5a5', stripe: '#450a0a', eye: '#fde047' }
    };
    const dinoFn = (R.Sprites && R.Sprites.drawDinosaur) || drawDinosaur;
    dinoFn(ctx, { type: 'boss_rex', def: rexDef, anim: t * 14, state: 'charge', flash: 0 }, null);
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     CINEMATIC HERO SUPER MOVE FX, WALL BOUNCE & OFFSCREEN INDICATORS
     ------------------------------------------------------------------------ */
  function drawSuperFX(ctx, fx, camX) {
    const p = clamp(fx.t / fx.life, 0, 1);
    const a = 1 - p;
    ctx.save();
    if (fx.kind === 'meteor') {
      // Rook's METEOR DINO BREAKER!
      const sx = fx.x - camX;
      ctx.globalAlpha = a * 0.9;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 10 * a + 2;
      ctx.beginPath();
      ctx.ellipse(sx, fx.z, 40 + p * 340, 14 + p * 120, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 6 * a + 2;
      ctx.beginPath();
      ctx.ellipse(sx, fx.z, 20 + p * 260, 8 + p * 90, 0, 0, TAU);
      ctx.stroke();
      // Blazing sky pillar
      ctx.fillStyle = 'rgba(251,146,60,' + (a * 0.5) + ')';
      ctx.fillRect(sx - 44 * a, 0, 88 * a, fx.z);
    } else if (fx.kind === 'cadillac') {
      // Jack's CADILLAC STRIKE!
      const sx = fx.x - camX;
      ctx.translate(sx, fx.z);
      ctx.fillStyle = 'rgba(249,115,22,0.75)';
      ctx.beginPath();
      ctx.moveTo(-88, -12);
      ctx.lineTo(-148 - Math.sin(fx.t * 40) * 18, -22);
      ctx.lineTo(-128, -4);
      ctx.closePath();
      ctx.fill();
      orect(ctx, -84, -46, 168, 32, '#ef4444');
      orect(ctx, -40, -68, 76, 24, '#bae6fd');
      rect(ctx, -84, -26, 168, 6, '#fde047');
      ocirc(ctx, -48, -10, 16, '#111827');
      ocirc(ctx, 50, -10, 16, '#111827');
      circ(ctx, 84, -34, 8, '#fef08a');
    } else if (fx.kind === 'bladeStorm') {
      // Hanna's BLADE STORM!
      const sx = fx.x - camX;
      ctx.translate(sx, fx.z - 42);
      ctx.globalAlpha = a;
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate(fx.t * 14 + (i / 6) * TAU);
        ctx.strokeStyle = i % 2 === 0 ? '#38bdf8' : '#fde047';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, 48 + p * 180, -0.5, 0.5);
        ctx.stroke();
        ctx.restore();
      }
    } else if (fx.kind === 'orbitalBeam') {
      // Cyber-Rook's ORBITAL PLASMA BEAM!
      const sx = fx.x - camX;
      const w = (1 - Math.abs(p - 0.5) * 1.4) * 120;
      ctx.fillStyle = 'rgba(14,165,233,' + (a * 0.45) + ')';
      ctx.fillRect(sx - w * 0.7, 0, w * 1.4, R.H);
      ctx.fillStyle = 'rgba(224,242,254,' + (a * 0.9) + ')';
      ctx.fillRect(sx - w * 0.3, 0, w * 0.6, R.H);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(sx, fx.z, w * 0.9, w * 0.3, 0, 0, TAU);
      ctx.stroke();
    } else if (fx.kind === 'stampede') {
      // #27 Kai's PACK STAMPEDE!
      const baseX = fx.x - camX;
      ctx.globalAlpha = clamp(a * 1.3, 0, 0.92);
      const packDef = {
        scale: 1.08,
        colors: { body: '#22c55e', bodyDark: '#14532d', belly: '#bef264', stripe: '#fde047', eye: '#38bdf8' }
      };
      const dinoFn = (R.Sprites && R.Sprites.drawDinosaur) || drawDinosaur;
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(baseX - i * 86, fx.z + (i - 1) * 34);
        dinoFn(ctx, { type: 'raptor', def: packDef, anim: fx.t * 22 + i * 2, state: 'charge', flash: 0 }, null);
        ctx.restore();
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawWallBounce(ctx, wb) {
    const p = clamp(wb.t / wb.life, 0, 1);
    const a = 1 - p;
    ctx.save();
    ctx.translate(wb.x, wb.y);
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 5 * a + 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10 + p * 26, 22 + p * 44, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawOffscreenAlert(ctx, side, y, t, ptext) {
    const blink = (Math.floor(t * 10) & 1) === 0;
    const x = side === 'left' ? 28 : R.W - 28;
    ctx.save();
    orect(ctx, x - 20, y - 14, 40, 28, blink ? '#dc2626' : '#7f1d1d', '#fde047');
    if (ptext) {
      ptext(side === 'left' ? '< !' : '! >', x, y - 6, 1.8, blink ? '#fde047' : '#ffffff', 'center');
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     COMBAT JUICE VFX: SLASH ARCS, GROUND CRACKS, SHOCKWAVES & RETICLES
     ------------------------------------------------------------------------ */
  function drawSlash(ctx, sl) {
    const a = clamp(1 - sl.t / sl.life, 0, 1);
    ctx.save();
    ctx.translate(sl.x, sl.y);
    ctx.scale(sl.facing, 1);
    ctx.globalAlpha = a;
    ctx.strokeStyle = sl.color || '#fde047';
    ctx.lineWidth = 7 * a + 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, sl.radius || 46, -1.15, 0.85);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5 * a;
    ctx.beginPath();
    ctx.arc(0, 0, (sl.radius || 46) - 4, -1.0, 0.7);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawCrack(ctx, cr) {
    const a = clamp(1 - cr.t / cr.life, 0, 1);
    ctx.save();
    ctx.translate(cr.x, cr.z);
    ctx.globalAlpha = a * 0.75;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * TAU + cr.seed;
      const len = cr.size * (0.65 + (i % 2) * 0.35);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * len * 0.5, Math.sin(ang) * len * 0.18);
      ctx.lineTo(Math.cos(ang + 0.15) * len, Math.sin(ang + 0.15) * len * 0.32);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawShockwave(ctx, sw) {
    const prog = clamp(sw.t / sw.life, 0, 1);
    const rx = 24 + prog * sw.maxR;
    ctx.save();
    ctx.translate(sw.x, sw.z);
    ctx.globalAlpha = 1 - prog;
    ctx.strokeStyle = sw.color || '#f97316';
    ctx.lineWidth = 6 * (1 - prog) + 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, rx * 0.34, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawReticle(ctx, rt, t) {
    const pulse = 1 + Math.sin(t * 22) * 0.15;
    ctx.save();
    ctx.translate(rt.x, rt.z);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 28 * pulse, 11 * pulse, 0, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(22, 0);
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 10);
    ctx.stroke();
    ctx.restore();
  }

  function drawRamp(ctx, x, z) {
    ctx.save();
    ctx.translate(x, z);
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.lineTo(38, -28);
    ctx.lineTo(44, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.lineTo(14, -14);
    ctx.stroke();
    ctx.restore();
  }

  function drawGoldRing(ctx, x, z, y, t) {
    const py = z - y + Math.sin(t * 7) * 5;
    ctx.save();
    ctx.translate(x, py);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12 + Math.abs(Math.sin(t * 5)) * 8, 22, 0, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // #28 Turret Vehicle Mini-Boss with Rotating Cannon & Exposed Rear Weak-Point Core!
  function drawTurretBoss(ctx, e, t, ptext) {
    const f = e.flash > 0 ? '#ffffff' : null;
    const dir = Math.cos(e.turretAngle || 0) >= 0 ? 1 : -1;
    ctx.save();
    // Armored caterpillar treads
    orect(ctx, -56, -24, 112, 24, f || '#1e293b', '#090d16');
    for (let wx = -44; wx <= 44; wx += 22) ocirc(ctx, wx, -12, 8, '#475569');
    // Armored hull
    orect(ctx, -46, -64, 92, 42, f || '#334155', '#090d16');
    rect(ctx, -40, -56, 80, 6, '#facc15');
    // Rotating gun barrel on front side, glowing cyan WEAK CORE on rear side!
    orect(ctx, dir > 0 ? 22 : -70, -58, 48, 12, f || '#64748b', '#090d16');
    const coreX = -dir * 38;
    const pulse = 1 + Math.sin(t * 14) * 0.25;
    ocirc(ctx, coreX, -44, 11 * pulse, '#22d3ee');
    circ(ctx, coreX, -44, 5, '#ffffff');
    if (ptext) ptext('WEAK', coreX, -78, 1.35, '#22d3ee', 'center');
    ctx.restore();
  }

  // #21-27 V8 Enemy Overlays (Sniper laser, Bomber blast ring, Burrower dirt trail, Mimic disguise)
  function drawV8EnemyOverlay(ctx, e, t, ptext) {
    if (!e || e.state === 'dead') return;
    // #21 Sniper visible red laser sight telegraph!
    if (e.def.sniper && e.sniperAimT > 0) {
      ctx.save();
      ctx.strokeStyle = (Math.floor(t * 18) & 1) ? '#ef4444' : '#fca5a5';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.moveTo(e.facing * 26, -52);
      ctx.lineTo(e.facing * 520, -52);
      ctx.stroke();
      ctx.restore();
      if (ptext) ptext('LOCKED!', 0, -104, 1.5, '#ef4444', 'center');
    }
    // #22 Suicide Bomber Dino pulsing blast-radius ring + fuse countdown!
    if (e.def.bomberDino && e.state !== 'grabbed') {
      const pulse = 1 + Math.sin(t * 22) * 0.08;
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.fillStyle = 'rgba(239,68,68,0.14)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 125 * pulse, 46 * pulse, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      if (ptext) ptext('BOMB ' + Math.max(0, e.bombFuseT || 0).toFixed(1) + 'S', 0, -106, 1.45, '#fde047', 'center');
    }
    // #23 Burrower underground dirt mound!
    if (e.def.burrower && e.burrowState === 'burrowed') {
      ctx.save();
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -4, 30 + Math.sin(t * 20) * 4, 12, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      if (ptext) ptext('UNDERGROUND!', 0, -34, 1.35, '#fde047', 'center');
    }
    // #14 Nemesis Golden Crown + Bounty Tag!
    if (e.isNemesis) {
      ctx.save();
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, -104);
      ctx.lineTo(-10, -118);
      ctx.lineTo(-3, -110);
      ctx.lineTo(0, -122);
      ctx.lineTo(3, -110);
      ctx.lineTo(10, -118);
      ctx.lineTo(14, -104);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      if (ptext) ptext('NEMESIS +' + (e.nemesisBounty || 80) + 'G', 0, -134, 1.35, '#fde047', 'center');
    }
    // #17 Bounty Hunter 20s Escape Timer + Amber Target Ring!
    if (e.def.bountyHunter) {
      const rem = Math.max(0, e.escapeTimer || 0);
      ctx.save();
      ctx.strokeStyle = rem < 6 ? '#ef4444' : '#f59e0b';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.ellipse(0, 0, 38, 15, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
      if (ptext) ptext('BOUNTY ' + rem.toFixed(1) + 'S', 0, -118, 1.45, rem < 6 ? '#ef4444' : '#fde047', 'center');
    }
    // #16 Enemy Synergy Buff Aura
    if ((e.synergyBuffT || 0) > 0) {
      ctx.save();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, -44, 34, 52, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  // #13 Multi-Part Screen-Spanning Omega Dino-Titan Boss!
  function drawTitanBoss(ctx, e, t, ptext) {
    const f = e.flash > 0 ? '#ffffff' : null;
    const parts = e.titanParts || {
      leftClaw: { hp: 100, maxHp: 100, broken: false },
      rightCannon: { hp: 100, maxHp: 100, broken: false },
      core: { hp: 100, maxHp: 100, broken: false }
    };
    const coreExposed = parts.leftClaw.broken || parts.rightCannon.broken;
    const bob = Math.sin(t * 3.5) * 4;
    ctx.save();
    ctx.translate(0, bob);
    if (e.state === 'dead') {
      ctx.globalAlpha = 0.65;
      ctx.translate(0, 18);
    }

    // Massive mechanical hind legs
    orect(ctx, -68, -56, 34, 56, f || '#1e293b', '#090d16');
    orect(ctx, 34, -56, 34, 56, f || '#1e293b', '#090d16');
    rect(ctx, -64, -14, 26, 8, '#facc15');
    rect(ctx, 38, -14, 26, 8, '#facc15');

    // Armored Torso Chassis
    orect(ctx, -84, -162, 168, 114, f || '#334155', '#090d16');
    orect(ctx, -74, -152, 148, 22, f || '#475569', '#facc15');
    // Armored Dino Skull Cockpit at top
    orect(ctx, -38, -204, 76, 46, f || '#1e293b', '#090d16');
    rect(ctx, -28, -186, 56, 12, '#ef4444');
    rect(ctx, -22, -182, 16, 4, '#fde047');
    rect(ctx, 6, -182, 16, 4, '#fde047');

    // CENTER CORE REACTOR (shielded until claw/cannon broken, then bright exposed weakspot!)
    const corePulse = 1 + Math.sin(t * (coreExposed ? 18 : 6)) * 0.16;
    orect(ctx, -34, -124, 68, 56, f || '#0f172a', coreExposed ? '#f43f5e' : '#38bdf8');
    ocirc(ctx, 0, -96, 22 * corePulse, coreExposed ? '#f43f5e' : '#38bdf8', '#fde047');
    circ(ctx, 0, -96, 10, '#ffffff');
    if (ptext) {
      ptext(coreExposed ? 'CORE EXPOSED!' : 'SHIELDED CORE', 0, -134, 1.25, coreExposed ? '#fde047' : '#38bdf8', 'center');
    }

    // LEFT ARMORED CLAW
    ctx.save();
    const clawSwing = e.state === 'attack' ? Math.sin(t * 24) * 18 : Math.sin(t * 4) * 5;
    ctx.translate(-92, -108 + clawSwing);
    if (parts.leftClaw.broken) {
      orect(ctx, -18, -12, 24, 24, '#1f2937', '#ef4444');
      if (ptext) ptext('CLAW OFF', -14, -22, 1.1, '#94a3b8', 'center');
    } else {
      orect(ctx, -56, -24, 64, 48, f || '#475569', '#090d16');
      orect(ctx, -74, -30, 26, 18, f || '#f59e0b', '#090d16');
      orect(ctx, -74, 10, 26, 18, f || '#f59e0b', '#090d16');
      if (ptext) ptext('L-CLAW', -34, -36, 1.15, '#fb923c', 'center');
    }
    ctx.restore();

    // RIGHT PLASMA CANNON
    ctx.save();
    ctx.translate(92, -108 - clawSwing * 0.5);
    if (parts.rightCannon.broken) {
      orect(ctx, -6, -12, 24, 24, '#1f2937', '#ef4444');
      if (ptext) ptext('GUN OFF', 14, -22, 1.1, '#94a3b8', 'center');
    } else {
      orect(ctx, -8, -26, 72, 46, f || '#1e3a8a', '#090d16');
      orect(ctx, 56, -18, 28, 30, f || '#0f172a', '#38bdf8');
      circ(ctx, 84, -3, 10 + Math.sin(t * 16) * 3, '#38bdf8');
      if (ptext) ptext('R-CANNON', 36, -38, 1.15, '#38bdf8', 'center');
    }
    ctx.restore();

    if (e.statuses) drawStatusOverlays(ctx, e.statuses, -160);
    if (e.state === 'telegraph' && ptext) ptext('TITAN BLAST!', 0, -222, 2.2, '#ef4444', 'center');
    ctx.restore();
  }

  // #22 Baby Dino Stampede Rescue Critter!
  function drawBabyDino(ctx, b, t, ptext) {
    const hop = Math.abs(Math.sin(t * 14 + (b.anim || 0))) * 7;
    ctx.save();
    ctx.translate(b.x, b.z - hop);
    ctx.scale(b.dir || 1, 1);
    const col = b.color || '#4ade80';
    // Cute chibi body + tail + big eyes
    ctx.fillStyle = col;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -14, 16, 11, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Tail
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    ctx.lineTo(-26, -18);
    ctx.lineTo(-14, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Big head + eyes
    ocirc(ctx, 14, -22, 10, col);
    circ(ctx, 18, -24, 3.2, '#ffffff');
    circ(ctx, 19, -24, 1.6, '#090d16');
    // Tiny legs
    orect(ctx, -8, -6, 6, 8, '#166534');
    orect(ctx, 4, -6, 6, 8, '#166534');
    ctx.restore();
    if (ptext && !b.rescued && Math.floor(t * 4) % 2 === 0) {
      ptext('SAVE!', b.x, b.z - 46 - hop, 1.25, '#fde047', 'center');
    }
  }

  // #8 Single-Player AI Striker Assist Jump-In Hero!
  function drawStriker(ctx, st, t, ptext) {
    if (!st || !st.hero) return;
    ctx.save();
    ctx.translate(st.x, st.z - (st.y || 0));
    // Electric assist burst ring
    ctx.save();
    ctx.strokeStyle = st.move && st.move.color ? st.move.color : '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, -40, 42 + Math.sin(t * 24) * 6, 56, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.scale(st.facing || 1, 1);
    const fighterFn = (R.Sprites && R.Sprites.drawFighter) || drawFighter;
    fighterFn(ctx, st.hero.palette, {
      heroId: st.hero.id,
      anim: t * 18,
      state: st.phase === 'strike' ? 'special' : 'dash',
      comboStep: 3,
      isHero: true,
      scale: 1.02,
      flash: st.phase === 'enter' ? 0.1 : 0,
      rageOn: st.phase === 'strike'
    });
    ctx.restore();
    if (ptext) {
      ptext('STRIKER: ' + st.hero.name, 0, -114, 1.35, '#fde047', 'center');
    }
    ctx.restore();
  }

  // #23 Sprite Juice: Ground Decals, Smear Arcs & Brass Shell Casings!
  function drawSmearsCasingsDecals(ctx, Wd) {
    if (!Wd) return;
    // Persistent ground scorch / scuff marks
    if (Wd.groundDecals && Wd.groundDecals.length) {
      for (const d of Wd.groundDecals) {
        ctx.save();
        ctx.globalAlpha = clamp(d.life * 0.12, 0, 0.45);
        ctx.fillStyle = d.color || '#090d16';
        ctx.beginPath();
        ctx.ellipse(d.x, d.z, d.r || 22, (d.r || 22) * 0.36, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
    // Attack motion smear arcs
    if (Wd.smears && Wd.smears.length) {
      for (const s of Wd.smears) {
        const a = clamp(s.life / (s.maxLife || 0.16), 0, 1);
        ctx.save();
        ctx.translate(s.x, s.z);
        ctx.scale(s.facing || 1, 1);
        ctx.globalAlpha = a * 0.85;
        ctx.strokeStyle = s.color || '#fde047';
        ctx.lineWidth = (s.heavy ? 12 : 7) * a + 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, s.radius || 46, -1.1, 0.95);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5 * a;
        ctx.stroke();
        ctx.restore();
      }
    }
    // Spinning brass shell casings
    if (Wd.casings && Wd.casings.length) {
      for (const c of Wd.casings) {
        ctx.save();
        ctx.translate(c.x, c.z - (c.y || 0));
        ctx.rotate(c.rot || 0);
        ctx.globalAlpha = clamp(c.life * 1.4, 0, 1);
        rect(ctx, -3, -1.5, 6, 3, '#fde047');
        rect(ctx, -3, -1.5, 2, 3, '#f59e0b');
        ctx.restore();
      }
    }
  }

  // #12 Charge Tier Rings, #14 Stance Aura & #50 Victory Pose Glow around Player
  function drawPlayerV8Auras(ctx, p, t, ptext) {
    if (!p) return;
    if ((p.chargeTier || 0) > 0) {
      const cols = ['#fde047', '#f97316', '#f43f5e'];
      const col = cols[Math.min(2, p.chargeTier - 1)];
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5 + p.chargeTier;
      ctx.beginPath();
      ctx.ellipse(0, -42, 26 + p.chargeTier * 8 + Math.sin(t * 24) * 3, 44 + p.chargeTier * 6, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
      if (ptext) ptext('CHG LV' + p.chargeTier, 0, -116, 1.45, col, 'center');
    }
    if ((p.stanceFlashT || 0) > 0) {
      ctx.save();
      ctx.globalAlpha = clamp(p.stanceFlashT * 2, 0, 0.8);
      ctx.strokeStyle = p.stance === 'power' ? '#f97316' : '#22d3ee';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, -40, 38, 52, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    if (p.v12Overdrive) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 16);
      ctx.save();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3 + pulse * 1.5;
      ctx.globalAlpha = 0.65 + pulse * 0.25;
      ctx.beginPath();
      ctx.ellipse(0, -44, 34 + pulse * 5, 52 + pulse * 4, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.45 + pulse * 0.25;
      ctx.beginPath();
      ctx.ellipse(0, -44, 41 - pulse * 3, 58 - pulse * 2, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    if (p.grabbedBy && ptext) {
      ptext('MASH TO ESCAPE! ' + (p.grabEscapeMash || 0) + '/4', 0, -124, 1.65, '#fde047', 'center');
    }
  }

  R.Sprites = {
    drawFighter,
    drawDinosaur,
    drawPterodactyl,
    drawAnkylo,
    drawFessenden,
    drawMechaTriceratops,
    drawTurretBoss,
    drawTitanBoss,
    drawBabyDino,
    drawStriker,
    drawSmearsCasingsDecals,
    drawV8EnemyOverlay,
    drawPlayerV8Auras,
    drawCivilian,
    drawArmorBar,
    drawStatusOverlays,
    drawEliteAura,
    drawTargetDrone,
    drawMountedHero,
    drawWildMount,
    drawChaseRex,
    drawSuperFX,
    drawWallBounce,
    drawOffscreenAlert,
    drawSlash,
    drawCrack,
    drawShockwave,
    drawReticle,
    drawRamp,
    drawGoldRing
  };
})(window.ROOK);
