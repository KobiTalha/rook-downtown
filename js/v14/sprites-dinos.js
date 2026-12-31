'use strict';
/* ============================================================================
   ROOK: DINO STREETS — v17.0.0 SCULPTED DINOSAURS, QUADRUPED MOUNTS & BOSSES
   - Curved Bezier theropod musculature (Raptor, Spitter, Dilophosaurus, King Rex)
   - Authentic 4-legged quadrupedal Armored Stegosaurus with dual dorsal plates & thagomizer
   - Sculpted upgrades for Ankylo, Pterodactyl, Mecha-Triceratops, Bio-Fessenden & Baby Dino
   - Quantized offscreen pose-frame LRU cache (#16) for 60 FPS desktop + mobile
   ============================================================================ */
(function (R) {
  const V14 = R.V14;
  if (!V14 || !R.Sprites) return;
  const TAU = Math.PI * 2;
  const OUT = V14.OUTLINE || '#090d16';
  const shade = V14.shade;

  function poly(ctx, pts, fill, stroke, lw) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke !== false) { ctx.strokeStyle = stroke || OUT; ctx.lineWidth = lw || 2; ctx.lineJoin = 'round'; ctx.stroke(); }
  }

  // Curved Bezier Theropod Hind Leg (Muscular pear thigh -> tendon shin -> ankle -> 3-toed sickle claw!)
  function drawTheropodLeg(ctx, hx, hy, stride, base, hi, dark, clawCol, scale) {
    const s = scale || 1;
    const kneeX = hx + 9 * s + stride * 11 * s;
    const kneeY = hy + 15 * s;
    const ankleX = hx - 5 * s + stride * 13 * s;
    const ankleY = hy + 28 * s;
    const footX = hx + 8 * s + stride * 16 * s;
    const footY = hy + 38 * s;

    // Sculpted pear-shaped muscular thigh with Bezier quad & hamstring curves
    ctx.beginPath();
    ctx.moveTo(hx - 11 * s, hy - 4 * s);
    ctx.quadraticCurveTo(hx + 4 * s, hy - 11 * s, hx + 13 * s, hy - 1 * s);
    ctx.quadraticCurveTo(kneeX + 9 * s, kneeY - 2 * s, kneeX + 5 * s, kneeY + 4 * s);
    ctx.lineTo(kneeX - 6 * s, kneeY + 5 * s);
    ctx.quadraticCurveTo(hx - 13 * s, hy + 8 * s, hx - 11 * s, hy - 4 * s);
    ctx.closePath();
    ctx.fillStyle = base; ctx.fill();
    ctx.fillStyle = hi;
    ctx.beginPath(); ctx.ellipse(hx + 3 * s, hy + 1 * s, 5.5 * s, 3.2 * s, 0.35, 0, TAU); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.0; ctx.stroke();

    // Knee cap bridge
    ctx.fillStyle = base;
    ctx.beginPath(); ctx.arc(kneeX, kneeY + 2 * s, 5.2 * s, 0, TAU); ctx.fill();

    // Slender muscular shin tapering to digitigrade ankle
    ctx.beginPath();
    ctx.moveTo(kneeX - 4.5 * s, kneeY + 1 * s);
    ctx.quadraticCurveTo(kneeX + 6 * s, kneeY + 6 * s, ankleX + 3.8 * s, ankleY);
    ctx.lineTo(ankleX - 3.8 * s, ankleY);
    ctx.quadraticCurveTo(kneeX - 7 * s, kneeY + 9 * s, kneeX - 4.5 * s, kneeY + 1 * s);
    ctx.closePath();
    ctx.fillStyle = dark; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.9; ctx.stroke();

    // Metatarsal + 3-toed talon foot + huge curved sickle claw!
    ctx.beginPath();
    ctx.moveTo(ankleX - 3 * s, ankleY);
    ctx.lineTo(ankleX + 3.5 * s, ankleY);
    ctx.quadraticCurveTo(footX + 3 * s, footY - 5 * s, footX + 9 * s, footY);
    ctx.lineTo(footX - 7 * s, footY);
    ctx.quadraticCurveTo(ankleX - 5 * s, footY - 4 * s, ankleX - 3 * s, ankleY);
    ctx.closePath();
    ctx.fillStyle = base; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.9; ctx.stroke();

    // Curved ivory raptor sickle talon!
    ctx.beginPath();
    ctx.moveTo(footX + 5 * s, footY - 3.5 * s);
    ctx.quadraticCurveTo(footX + 15 * s, footY - 10 * s, footX + 16 * s, footY + 1 * s);
    ctx.quadraticCurveTo(footX + 11 * s, footY - 3 * s, footX + 5 * s, footY);
    ctx.closePath();
    ctx.fillStyle = clawCol || '#fef3c7'; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke();
  }

  // Thick Quadrupedal Pillar Leg for Stegosaurus & Ankylosaurus
  function drawQuadPillarLeg(ctx, x, y, len, w, stride, base, hi, dark) {
    const fx = x + stride * 10;
    const fy = y + len;
    const kx = x + stride * 5 + 2;
    const ky = y + len * 0.48;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.56, y);
    ctx.quadraticCurveTo(kx - w * 0.52, ky, fx - w * 0.44, fy);
    ctx.lineTo(fx + w * 0.54, fy);
    ctx.quadraticCurveTo(kx + w * 0.58, ky, x + w * 0.54, y);
    ctx.closePath();
    ctx.fillStyle = base; ctx.fill();
    ctx.fillStyle = hi;
    ctx.fillRect(x + w * 0.1, y + 3, w * 0.24, len * 0.52);
    ctx.fillStyle = dark;
    ctx.fillRect(x - w * 0.45, y + 4, w * 0.24, len * 0.72);
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.0; ctx.stroke();
    // 3 armored blunt toenails
    for (let t = 0; t < 3; t++) {
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(fx - w * 0.18 + t * (w * 0.28), fy - 1.5, 2.8, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke();
    }
  }

  /* ---------- Authentic 4-Legged Quadrupedal Armored Stegosaurus! ---------- */
  function drawStegoBody(ctx, cfg) {
    const { anim, state, flash, scale, colors, hasSaddle, t } = cfg;
    const f = flash > 0 ? '#ffffff' : null;
    const c = colors || {};
    const body = f || c.body || '#b45309';
    const bodyHi = f || shade(body, 0.28);
    const bodyDark = f || shade(body, -0.34);
    const belly = f || c.belly || '#fde68a';
    const plateCol = f || '#f59e0b';
    const plateHi = f || '#fef08a';
    const s = scale || 1;
    const walk = state === 'walk' || state === 'approach' || state === 'dash' || state === 'charge' ? Math.sin(anim || 0) : 0;
    const bob = Math.abs(walk) * 2.5 + Math.sin((anim || 0) * 0.45) * 1.1;
    const swing = (state === 'attack' || state === 'special') ? 16 : Math.sin((anim || t * 4) * 0.65) * 6;

    ctx.save();
    ctx.scale(s, s);

    // Far-side back & front pillar legs
    drawQuadPillarLeg(ctx, -20, -34 - bob * 0.4, 34, 15, -walk, bodyDark, body, shade(bodyDark, -0.2));
    drawQuadPillarLeg(ctx, 20, -28 - bob * 0.4, 28, 13, walk, bodyDark, body, shade(bodyDark, -0.2));

    // Heavy Sweeping Armored Tail + 4 Huge Ivory Thagomizer Spikes!
    ctx.beginPath();
    ctx.moveTo(-26, -54 - bob);
    ctx.quadraticCurveTo(-58, -54 - bob + swing * 0.4, -88, -42 - bob + swing);
    ctx.quadraticCurveTo(-56, -30 - bob + swing * 0.35, -20, -30 - bob);
    ctx.closePath();
    ctx.fillStyle = body; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();
    // 4 curved bone thagomizer tail spikes
    for (let sp = 0; sp < 4; sp++) {
      const tx = -62 - sp * 7;
      const ty = -49 - bob + swing * (0.45 + sp * 0.14);
      const ang = sp % 2 === 0 ? -1 : 1;
      poly(ctx, [[tx - 3, ty], [tx - 7, ty + ang * 16], [tx + 4, ty - ang * 2]], '#fef3c7', OUT, 1.6);
    }

    // Back row of alternating diamond dorsal plates
    const plateSpecs = [
      { x: -34, y: -56, w: 10, h: 15 },
      { x: -18, y: -67, w: 14, h: 24 },
      { x: 0,   y: -71, w: 16, h: 27 },
      { x: 18,  y: -63, w: 13, h: 20 },
      { x: 32,  y: -50, w: 9,  h: 13 }
    ];
    for (const pl of plateSpecs) {
      poly(ctx, [
        [pl.x - pl.w * 0.48 - 4, pl.y - bob],
        [pl.x - 4, pl.y - pl.h - bob],
        [pl.x + pl.w * 0.48 - 4, pl.y - bob]
      ], shade(plateCol, -0.22), OUT, 1.7);
    }

    // Massive High-Arched Quadruped Torso (high hip arch, sloping forward to low shoulders!)
    ctx.beginPath();
    ctx.moveTo(-36, -34 - bob);
    ctx.bezierCurveTo(-36, -68 - bob, -10, -76 - bob, 14, -68 - bob);
    ctx.bezierCurveTo(32, -62 - bob, 40, -48 - bob, 36, -30 - bob);
    ctx.quadraticCurveTo(6, -24 - bob, -36, -34 - bob);
    ctx.closePath();
    ctx.fillStyle = body; ctx.fill();
    // Dorsal highlight & plated belly
    ctx.fillStyle = bodyHi;
    ctx.beginPath(); ctx.ellipse(-4, -60 - bob, 24, 9, -0.08, 0, TAU); ctx.fill();
    ctx.fillStyle = belly;
    ctx.beginPath(); ctx.ellipse(2, -31 - bob, 26, 6.5, 0.05, 0, TAU); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.stroke();

    // Front row of bright sculpted diamond dorsal plates
    for (const pl of plateSpecs) {
      poly(ctx, [
        [pl.x - pl.w * 0.5, pl.y - bob + 3],
        [pl.x, pl.y - pl.h - bob + 2],
        [pl.x + pl.w * 0.5, pl.y - bob + 3]
      ], plateCol, OUT, 1.9);
      poly(ctx, [
        [pl.x - pl.w * 0.2, pl.y - bob + 2],
        [pl.x, pl.y - pl.h + 5 - bob],
        [pl.x + pl.w * 0.2, pl.y - bob + 2]
      ], plateHi, false);
    }

    // Leather & brass saddle strapped cleanly over the arched spine
    if (hasSaddle) {
      poly(ctx, [[-15, -66 - bob], [13, -65 - bob], [17, -46 - bob], [-17, -48 - bob]], '#78350f', OUT, 2);
      ctx.fillStyle = '#b45309'; ctx.fillRect(-11, -63 - bob, 22, 6);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(-4, -48 - bob, 7, 19);
      ctx.fillStyle = '#facc15'; ctx.fillRect(-5, -42 - bob, 9, 5);
    }

    // Low-Slung Sloped Neck & Beaked Stegosaurus Head!
    ctx.beginPath();
    ctx.moveTo(30, -48 - bob);
    ctx.quadraticCurveTo(46, -46 - bob, 56, -42 - bob);
    ctx.lineTo(54, -31 - bob);
    ctx.quadraticCurveTo(42, -31 - bob, 28, -32 - bob);
    ctx.closePath();
    ctx.fillStyle = body; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.0; ctx.stroke();

    // Small beaked herbivore skull
    ctx.beginPath();
    ctx.moveTo(50, -44 - bob);
    ctx.quadraticCurveTo(64, -45 - bob, 72, -37 - bob);
    ctx.lineTo(68, -31 - bob);
    ctx.lineTo(50, -32 - bob);
    ctx.closePath();
    ctx.fillStyle = bodyHi; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.fillRect(57, -41 - bob, 4, 3);
    ctx.fillStyle = '#090d16'; ctx.fillRect(59, -41 - bob, 1.8, 3);

    // Near-side back & front thick muscular pillar legs
    drawQuadPillarLeg(ctx, -10, -36 - bob * 0.4, 36, 17, walk, body, bodyHi, bodyDark);
    drawQuadPillarLeg(ctx, 26, -30 - bob * 0.4, 30, 14, -walk, body, bodyHi, bodyDark);

    ctx.restore();
  }

  /* ---------- Curved Bezier Theropod Body (Raptor / Spitter / Dilophosaurus / King Rex) ---------- */
  function drawTheropodBody(ctx, cfg) {
    const { kind, anim, state, flash, scale, colors, isBoss, enraged, hasSaddle, armorFrac, t } = cfg;
    const f = flash > 0 ? '#ffffff' : null;
    const c = colors || {};
    const body = f || c.body || (kind === 'dilo' || kind === 'spitter' ? '#0f766e' : '#15803d');
    const bodyHi = f || shade(body, 0.28);
    const bodyDark = f || c.bodyDark || shade(body, -0.34);
    const belly = f || c.belly || (kind === 'dilo' ? '#5eead4' : '#bef264');
    const stripe = f || c.stripe || shade(body, -0.48);
    const eye = f || (enraged ? '#ef4444' : c.eye || '#facc15');
    const s = scale || 1;
    const walk = state === 'walk' || state === 'approach' || state === 'dash' || state === 'charge' ? Math.sin(anim || 0) : 0;
    const bob = Math.abs(walk) * 3.2 + Math.sin((anim || 0) * 0.5) * 1.4;
    const biting = state === 'attack' || state === 'special' || state === 'telegraph' || state === 'roar';
    const tailWag = Math.sin((anim || t * 5) * 0.7) * 6;

    ctx.save();
    ctx.scale(s, s);

    if (isBoss && enraged) {
      ctx.save();
      const pulse = 1 + Math.sin((t || 0) * 16) * 0.08;
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(0, -48, 58 * pulse, 48 * pulse, 0, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(239,68,68,0.14)'; ctx.fill();
      ctx.restore();
    }

    // Back muscular theropod hind leg
    drawTheropodLeg(ctx, -6, -38 - bob * 0.4, -walk, bodyDark, body, shade(bodyDark, -0.2), '#fde68a', 0.94);

    // Sinuous Curved Bezier Whip Tail with Scale Stripes
    ctx.beginPath();
    ctx.moveTo(-16, -53 - bob);
    ctx.bezierCurveTo(-46, -58 - bob + tailWag * 0.35, -72, -52 - bob + tailWag * 0.7, -92, -45 - bob + tailWag);
    ctx.bezierCurveTo(-68, -36 - bob + tailWag * 0.65, -42, -33 - bob + tailWag * 0.3, -12, -34 - bob);
    ctx.closePath();
    ctx.fillStyle = body; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();
    // Tail belly strip & stripes
    ctx.beginPath();
    ctx.moveTo(-16, -38 - bob);
    ctx.quadraticCurveTo(-48, -39 - bob + tailWag * 0.35, -82, -45 - bob + tailWag);
    ctx.quadraticCurveTo(-48, -34 - bob + tailWag * 0.35, -13, -34 - bob);
    ctx.closePath();
    ctx.fillStyle = belly; ctx.fill();
    for (let k = 0; k < 5; k++) {
      const tx = -24 - k * 12;
      const ty = -53 - bob + tailWag * (k * 0.14);
      poly(ctx, [[tx, ty], [tx - 5, ty + 9], [tx + 2, ty + 7]], stripe, false);
    }

    // Curved Muscular Torso (organic ribcage & arched spine!)
    ctx.beginPath();
    ctx.moveTo(-22, -46 - bob);
    ctx.bezierCurveTo(-18, -68 - bob, 14, -70 - bob, 28, -54 - bob);
    ctx.quadraticCurveTo(32, -38 - bob, 18, -32 - bob);
    ctx.quadraticCurveTo(-4, -29 - bob, -22, -46 - bob);
    ctx.closePath();
    ctx.fillStyle = body; ctx.fill();
    // Dorsal highlight & ribbed belly
    ctx.fillStyle = bodyHi;
    ctx.beginPath(); ctx.ellipse(2, -59 - bob, 19, 6.5, -0.05, 0, TAU); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-14, -36 - bob);
    ctx.quadraticCurveTo(4, -30 - bob, 22, -37 - bob);
    ctx.quadraticCurveTo(23, -44 - bob, 16, -44 - bob);
    ctx.quadraticCurveTo(2, -40 - bob, -15, -42 - bob);
    ctx.closePath();
    ctx.fillStyle = belly; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.3; ctx.stroke();

    // Scale tiger stripes across back
    for (let k = 0; k < 4; k++) {
      const sx = -12 + k * 9.5;
      poly(ctx, [[sx, -64 - bob], [sx - 4, -50 - bob], [sx + 3, -52 - bob]], stripe, false);
    }

    if (isBoss && (enraged || (armorFrac != null && armorFrac < 0.55))) {
      ctx.strokeStyle = enraged ? '#fde047' : '#f97316'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-12, -52 - bob); ctx.lineTo(1, -44 - bob); ctx.lineTo(15, -54 - bob); ctx.stroke();
    }

    // Leather & brass tactical saddle
    if (hasSaddle) {
      poly(ctx, [[-14, -67 - bob], [13, -67 - bob], [17, -50 - bob], [-16, -50 - bob]], '#78350f', OUT, 2);
      ctx.fillStyle = '#b45309'; ctx.fillRect(-10, -64 - bob, 20, 6);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(-4, -52 - bob, 7, 19);
      ctx.fillStyle = '#facc15'; ctx.fillRect(-5, -45 - bob, 9, 5);
    }

    // Curved Anatomical S-Neck
    const headX = 36 + (biting ? 7 : 0);
    const headY = -75 - bob + (biting ? 3 : 0);
    ctx.beginPath();
    ctx.moveTo(14, -63 - bob);
    ctx.bezierCurveTo(22, -76 - bob, 30, -80 - bob, 38, -72 - bob);
    ctx.bezierCurveTo(34, -56 - bob, 28, -46 - bob, 16, -44 - bob);
    ctx.closePath();
    ctx.fillStyle = body; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(19, -46 - bob);
    ctx.quadraticCurveTo(29, -54 - bob, 33, -69 - bob);
    ctx.lineTo(27, -69 - bob);
    ctx.quadraticCurveTo(24, -55 - bob, 16, -48 - bob);
    ctx.closePath();
    ctx.fillStyle = belly; ctx.fill();

    // Dilophosaurus / Spitter flaring scalloped frill!
    if (kind === 'dilo' || kind === 'spitter') {
      const frillCol = biting ? '#facc15' : '#f97316';
      ctx.beginPath();
      ctx.moveTo(26, -77 - bob);
      ctx.quadraticCurveTo(10, -96 - bob, 26, -92 - bob);
      ctx.quadraticCurveTo(38, -88 - bob, 34, -78 - bob);
      ctx.quadraticCurveTo(28, -60 - bob, 14, -66 - bob);
      ctx.closePath();
      ctx.fillStyle = frillCol; ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(21, -83 - bob, 3.2, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(20, -72 - bob, 2.8, 0, TAU); ctx.fill();
    }

    // Sculpted Reptilian Skull (Curved maxilla, brow ridge, nostril, hinged toothy jaw!)
    const jawOpen = biting ? 0.42 : 0.08 + Math.abs(Math.sin((anim || 0) * 0.4)) * 0.06;
    ctx.save();
    ctx.translate(headX, headY);
    ctx.save();
    ctx.rotate(jawOpen);
    ctx.beginPath();
    ctx.moveTo(-8, 2);
    ctx.lineTo(23, 3);
    ctx.quadraticCurveTo(25, 9, 17, 11);
    ctx.quadraticCurveTo(2, 12, -7, 10);
    ctx.closePath();
    ctx.fillStyle = bodyDark; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.0; ctx.stroke();
    for (let th = 0; th < 4; th++) poly(ctx, [[2 + th * 4.6, 3.5], [4 + th * 4.6, -0.5], [6 + th * 4.6, 3.5]], '#ffffff', false);
    ctx.restore();

    // Sculpted curved upper skull & snout
    ctx.beginPath();
    ctx.moveTo(-12, -7);
    ctx.bezierCurveTo(-4, -15, 10, -14, 24, -7);
    ctx.quadraticCurveTo(32, -3, 30, 3);
    ctx.quadraticCurveTo(18, 6, -10, 4);
    ctx.closePath();
    ctx.fillStyle = body; ctx.fill();
    ctx.fillStyle = bodyHi;
    ctx.beginPath(); ctx.ellipse(8, -8, 12, 2.8, 0.14, 0, TAU); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();
    // Nostril & gleaming fangs
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.ellipse(24, -3.5, 2.2, 1.3, -0.2, 0, TAU); ctx.fill();
    for (let th = 0; th < 5; th++) poly(ctx, [[2 + th * 4.8, 4], [4.2 + th * 4.8, 9.5], [6.4 + th * 4.8, 4]], '#ffffff', false);
    // Slit glowing predator eye + armored brow ridge
    ctx.fillStyle = eye; ctx.beginPath(); ctx.ellipse(6, -5.2, 4.2, 2.8, -0.1, 0, TAU); ctx.fill();
    ctx.fillStyle = '#090d16'; ctx.fillRect(5.5, -7.5, 1.8, 5);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(4, -6.5, 1.4, 1.4);
    ctx.beginPath(); ctx.moveTo(-1, -10); ctx.quadraticCurveTo(6, -11, 13, -7); ctx.lineTo(11, -5); ctx.quadraticCurveTo(5, -8, 0, -7); ctx.closePath();
    ctx.fillStyle = bodyDark; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();

    // Muscular Forearms with Curved Talons
    ctx.beginPath();
    ctx.moveTo(20, -47 - bob);
    ctx.quadraticCurveTo(32, -43 - bob, 35, -34 - bob);
    ctx.lineTo(27, -34 - bob);
    ctx.quadraticCurveTo(22, -40 - bob, 15, -42 - bob);
    ctx.closePath();
    ctx.fillStyle = bodyDark; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke();
    poly(ctx, [[32, -36 - bob], [39, -32 - bob], [33, -31 - bob]], '#fef3c7', OUT, 1.2);

    // Front muscular theropod hind leg
    drawTheropodLeg(ctx, 2, -38 - bob * 0.4, walk, body, bodyHi, bodyDark, '#fef3c7', 1.0);

    ctx.restore();
  }

  /* ---------- Core Dino Dispatcher with Pose-Frame Cache (#16) ---------- */
  function drawArcadeDinoBody(ctx, cfg) {
    const isStego = cfg.kind === 'stego';
    const canCache = !(cfg.flash > 0) && !(cfg.isBoss && cfg.enraged) && V14.cache && V14.cache.get;
    if (canCache) {
      const state = cfg.state || 'idle';
      const isMove = state === 'walk' || state === 'approach' || state === 'dash' || state === 'charge';
      const qStep = isMove ? (Math.floor((cfg.anim || 0) * 3.0) & 7) : (Math.floor((cfg.anim || 0) * 1.4) & 3);
      const qAnim = isMove ? (qStep / 8) * TAU : (qStep / 4) * TAU;
      const c = cfg.colors || {};
      const key = [
        'v17d', cfg.kind || 'raptor', state, qStep,
        Math.round((cfg.scale || 1) * 100),
        cfg.hasSaddle ? 1 : 0, cfg.isBoss ? 1 : 0,
        c.body || '', c.belly || '', c.eye || ''
      ].join('|');
      const sc = cfg.scale || 1;
      const cw = Math.ceil(230 * sc);
      const ch = Math.ceil(160 * sc);
      const ox = Math.floor(cw * 0.52);
      const oy = ch - Math.ceil(16 * sc);
      const bmp = V14.cache.get(key, cw, ch, (g) => {
        g.save();
        g.translate(ox, oy);
        const qCfg = Object.assign({}, cfg, { anim: qAnim, t: (qStep / 8) * 1.2 });
        if (isStego) drawStegoBody(g, qCfg);
        else drawTheropodBody(g, qCfg);
        g.restore();
      });
      ctx.drawImage(bmp, -ox, -oy);
      return;
    }
    if (isStego) drawStegoBody(ctx, cfg);
    else drawTheropodBody(ctx, cfg);
  }

  function drawDinosaurV14(ctx, e, ptext) {
    const def = e.def || {};
    const isBoss = !!def.boss;
    const kind = e.type === 'spitter' || def.spitter ? 'spitter' : isBoss ? 'rex' : 'raptor';
    const sc = (def.scale || 1) * (isBoss ? 1.20 : 1.08);
    if (e.state === 'down' || e.state === 'dead') {
      ctx.save();
      ctx.translate(0, -14);
      ctx.rotate(-Math.PI * 0.45);
      drawArcadeDinoBody(ctx, { kind, anim: 0, state: 'idle', flash: e.flash, scale: sc, colors: def.colors, isBoss, enraged: e.enraged, t: R.World ? R.World.time : 0 });
      ctx.restore();
      return;
    }
    if (e.elite && R.Sprites.drawEliteAura) R.Sprites.drawEliteAura(ctx, e.elite);
    drawArcadeDinoBody(ctx, {
      kind, anim: e.anim, state: e.state, flash: e.flash, scale: sc,
      colors: def.colors, isBoss, enraged: !!(e.enraged || e.phase >= 2),
      armorFrac: e.maxArmor ? e.armor / e.maxArmor : 1,
      t: R.World ? R.World.time : 0
    });
    if (e.stunT > 0 && R.Sprites.drawStunOverlay) R.Sprites.drawStunOverlay(ctx, -95 * sc);
    if (e.statuses && R.Sprites.drawStatusOverlays) R.Sprites.drawStatusOverlays(ctx, e.statuses, -56 * sc);
    void ptext;
  }

  /* ---------- Saddle-Fitted Mounted Hero ---------- */
  function drawMountedHeroV14(ctx, p, opts) {
    const mk = (p.mountedRaptor && p.mountedRaptor.kind) || p.mountKind || 'raptor';
    const mDef = (R.MOUNT_TYPES && R.MOUNT_TYPES[mk]) || { color: '#15803d', accent: '#bef264' };
    const t = R.World ? R.World.time : 0;
    const walk = p.state === 'walk' || p.state === 'dash' ? Math.sin(p.anim || 0) : 0;
    const bob = Math.abs(walk) * 3.0 + Math.sin((p.anim || 0) * 0.5) * 1.3;
    const pal = R.getHeroPalette ? R.getHeroPalette(p.hero, R.World ? R.World.skinIdx : 0) : p.hero.palette;

    drawArcadeDinoBody(ctx, {
      kind: mk, anim: p.anim, state: p.state, flash: p.flash,
      scale: mk === 'stego' ? 1.12 : 1.12,
      colors: { body: mDef.color || '#15803d', belly: mDef.accent || '#bef264' },
      hasSaddle: true, t
    });

    ctx.save();
    ctx.translate(mk === 'stego' ? -4 : -2, (mk === 'stego' ? -40 : -34) - bob);
    const riderOpts = Object.assign({}, opts, { heroId: p.hero ? p.hero.id : 'rook', scale: 0.84 });
    const pants = pal.pants || '#1d4ed8';
    const boots = pal.boots || '#dc2626';
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(8, -44); ctx.quadraticCurveTo(22, -38, mk === 'stego' ? 44 : 32, mk === 'stego' ? -24 : -50); ctx.stroke();
    V14.drawArcadeFighter(ctx, pal, riderOpts);
    ctx.fillStyle = '#92400e'; ctx.strokeStyle = OUT; ctx.lineWidth = 1.8;
    ctx.fillRect(-10, -28, 8, 6); ctx.strokeRect(-10, -28, 8, 6);
    ctx.fillStyle = boots; ctx.fillRect(-4, -10, 12, 6); ctx.strokeRect(-4, -10, 12, 6);
    ctx.fillStyle = pants; ctx.fillRect(-6, -24, 11, 14);
    ctx.restore();

    if (p.mountTailFlashT > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.mountTailFlashT * 2.5);
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, -48, 92, -0.5, Math.PI + 0.5); ctx.stroke();
      ctx.restore();
    }
  }

  function drawWildMountV14(ctx, m, t, ptext) {
    const mk = m.kind || 'raptor';
    const mDef = (R.MOUNT_TYPES && R.MOUNT_TYPES[mk]) || { color: '#15803d', accent: '#bef264', name: 'RAPTOR' };
    ctx.save();
    ctx.translate(m.x, m.z);
    ctx.strokeStyle = 'rgba(74,222,128,0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 2, 58, 22, 0, 0, TAU); ctx.stroke();
    drawArcadeDinoBody(ctx, {
      kind: mk, anim: t * 3, state: 'idle', flash: 0,
      scale: mk === 'stego' ? 1.08 : 1.06,
      colors: { body: mDef.color || '#15803d', belly: mDef.accent || '#bef264' },
      hasSaddle: true, t
    });
    if (ptext) ptext('[E] RIDE ' + (mk.toUpperCase()), 0, -110, 1.35, '#86efac', 'center');
    ctx.restore();
  }

  /* ---------- Sculpted Bio-Mutant Dr. Fessenden Boss ---------- */
  function drawFessendenV14(ctx, e, ptext) {
    const isP2 = !!(e.enraged || e.phase >= 2 || e.hp < e.maxHp * 0.5);
    const sc = (e.def && e.def.scale ? e.def.scale : 1.3) * 1.06;
    const f = e.flash > 0 ? '#ffffff' : null;
    const walk = e.state === 'walk' || e.state === 'approach' ? Math.sin(e.anim || 0) : 0;
    const bob = Math.abs(walk) * 3 + Math.sin((e.anim || 0) * 0.5) * 1.4;

    ctx.save();
    ctx.scale(sc, sc);
    if (isP2) {
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, -60, 40, 64, 0, 0, TAU); ctx.stroke();
    }
    // Back glowing green bio-serum weak-point tank
    ctx.fillStyle = f || '#0f172a'; ctx.fillRect(-29, -82 - bob, 14, 36);
    ctx.fillStyle = f || (isP2 ? '#a3e635' : '#22c55e'); ctx.fillRect(-26, -78 - bob, 8, 28);
    ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.strokeRect(-29, -82 - bob, 14, 36);

    // Sculpted articulated legs + boots
    poly(ctx, [[-13, -44 - bob], [-2, -44 - bob], [-7 - walk * 11, -2], [-18 - walk * 11, -2]], f || '#1e293b', OUT, 2);
    poly(ctx, [[4, -44 - bob], [15, -44 - bob], [18 + walk * 11, -2], [7 + walk * 11, -2]], f || '#334155', OUT, 2);

    // Flowing torn lab coat + bio-mutated chest
    ctx.beginPath();
    ctx.moveTo(-22, -82 - bob); ctx.quadraticCurveTo(0, -86 - bob, 22, -82 - bob);
    ctx.lineTo(27, -20 - bob); ctx.lineTo(-27, -20 - bob); ctx.closePath();
    ctx.fillStyle = f || '#f1f5f9'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();
    poly(ctx, [[-10, -80 - bob], [10, -80 - bob], [8, -42 - bob], [-8, -42 - bob]], f || (isP2 ? '#15803d' : '#3b0764'), OUT, 1.5);
    if (isP2) {
      ctx.strokeStyle = '#a3e635'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-6, -68 - bob); ctx.lineTo(2, -56 - bob); ctx.lineTo(9, -62 - bob); ctx.stroke();
    }

    // Mutated muscular scaly claw arm!
    const atkX = e.state === 'attack' ? 42 : 24;
    ctx.beginPath();
    ctx.moveTo(15, -74 - bob);
    ctx.quadraticCurveTo(atkX * 0.7, -70 - bob, atkX + 4, -56 - bob);
    ctx.lineTo(atkX + 8, -44 - bob);
    ctx.quadraticCurveTo(22, -48 - bob, 12, -54 - bob);
    ctx.closePath();
    ctx.fillStyle = f || '#15803d'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();
    for (let cl = 0; cl < 3; cl++) {
      poly(ctx, [[atkX + 4, -54 + cl * 5 - bob], [atkX + 18, -56 + cl * 6 - bob], [atkX + 5, -49 + cl * 5 - bob]], '#fef9c3', OUT, 1.4);
    }

    // Sculpted mad scientist head + neck + wild spiky white hair + glowing goggles
    ctx.fillStyle = f || (isP2 ? '#86efac' : '#e2b190');
    ctx.fillRect(-5, -88 - bob, 10, 8);
    ctx.beginPath();
    ctx.ellipse(1, -96 - bob, 10, 11.5, 0, 0, TAU);
    ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    poly(ctx, [[-14, -96 - bob], [-20, -112 - bob], [-8, -106 - bob], [0, -118 - bob], [10, -108 - bob], [17, -114 - bob], [12, -98 - bob]], f || '#e2e8f0', OUT, 1.8);
    ctx.fillStyle = isP2 ? '#a3e635' : '#38bdf8';
    ctx.fillRect(0, -99 - bob, 11, 5);
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.strokeRect(0, -99 - bob, 11, 5);
    ctx.restore();
    if (e.stunT > 0 && R.Sprites.drawStunOverlay) R.Sprites.drawStunOverlay(ctx, -116 * sc);
    void ptext;
  }

  /* ---------- Sculpted Quadrupedal Armored Ankylosaurus ---------- */
  function drawAnkyloV14(ctx, e) {
    const f = e.flash > 0 ? '#ffffff' : null;
    const base = f || '#7c2d12';
    const hi = f || '#c2410c';
    const dark = f || '#431407';
    const walk = e.state === 'walk' || e.state === 'approach' || e.state === 'charge' ? Math.sin(e.anim || 0) : 0;
    const bob = Math.abs(walk) * 2.4;
    ctx.save();
    drawQuadPillarLeg(ctx, -20, -24 - bob, 24, 14, -walk, dark, base, '#1c1917');
    drawQuadPillarLeg(ctx, 18, -24 - bob, 24, 13, walk, dark, base, '#1c1917');
    // Armored club tail!
    ctx.beginPath();
    ctx.moveTo(-28, -34 - bob); ctx.lineTo(-68, -28 - bob); ctx.lineTo(-66, -18 - bob); ctx.lineTo(-24, -22 - bob); ctx.closePath();
    ctx.fillStyle = base; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-74, -24 - bob, 12, 9, 0, 0, TAU);
    ctx.fillStyle = f || '#d97706'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();
    // Domed osteoderm carapace
    ctx.beginPath();
    ctx.moveTo(-34, -22 - bob);
    ctx.bezierCurveTo(-32, -56 - bob, 28, -56 - bob, 36, -24 - bob);
    ctx.closePath();
    ctx.fillStyle = base; ctx.fill();
    ctx.fillStyle = hi; ctx.beginPath(); ctx.ellipse(0, -40 - bob, 24, 9, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.stroke();
    // Lateral bony spikes
    for (let i = 0; i < 5; i++) {
      const sx = -24 + i * 12;
      poly(ctx, [[sx - 4, -46 - bob], [sx, -56 - bob], [sx + 4, -46 - bob]], '#fef3c7', OUT, 1.5);
    }
    // Horned low head
    poly(ctx, [[30, -34 - bob], [52, -32 - bob], [56, -22 - bob], [32, -20 - bob]], hi, OUT, 2);
    ctx.fillStyle = '#facc15'; ctx.fillRect(42, -30 - bob, 4, 3);
    drawQuadPillarLeg(ctx, -12, -24 - bob, 24, 15, walk, base, hi, dark);
    drawQuadPillarLeg(ctx, 24, -24 - bob, 24, 14, -walk, base, hi, dark);
    ctx.restore();
  }

  /* ---------- Sculpted Swooping Pterodactyl ---------- */
  function drawPterodactylV14(ctx, e) {
    const f = e.flash > 0 ? '#ffffff' : null;
    const flap = Math.sin((e.anim || 0) * 1.8) * 18;
    const body = f || '#7e22ce';
    const wing = f || '#a855f7';
    ctx.save();
    ctx.translate(0, -48);
    // Back wing
    ctx.beginPath(); ctx.moveTo(-4, -4); ctx.quadraticCurveTo(-24, -24 - flap, -46, -12 - flap); ctx.quadraticCurveTo(-22, 6, -4, 4); ctx.closePath();
    ctx.fillStyle = shade(wing, -0.25); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke();
    // Torso + crest + sharp beak
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 9, -0.15, 0, TAU); ctx.fillStyle = body; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    poly(ctx, [[12, -6], [-4, -18], [18, -8], [46, -2], [18, 4]], body, OUT, 2);
    ctx.fillStyle = '#fde047'; ctx.fillRect(16, -6, 4, 3);
    // Front wing
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.quadraticCurveTo(-18, -28 + flap, -48, -10 + flap); ctx.quadraticCurveTo(-20, 10, 4, 4); ctx.closePath();
    ctx.fillStyle = wing; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  /* ---------- Sculpted Armored Mecha-Triceratops Boss ---------- */
  function drawMechaTriceratopsV14(ctx, e) {
    const f = e.flash > 0 ? '#ffffff' : null;
    const metal = f || '#475569';
    const hi = f || '#94a3b8';
    const dark = f || '#1e293b';
    const walk = Math.sin(e.anim || 0);
    const bob = Math.abs(walk) * 2.5;
    ctx.save();
    ctx.scale(1.15, 1.15);
    drawQuadPillarLeg(ctx, -26, -34 - bob, 34, 16, -walk, dark, metal, '#0f172a');
    drawQuadPillarLeg(ctx, 20, -32 - bob, 32, 15, walk, dark, metal, '#0f172a');
    // Armored hydraulic hull
    ctx.beginPath();
    ctx.moveTo(-42, -32 - bob); ctx.bezierCurveTo(-40, -72 - bob, 24, -74 - bob, 38, -42 - bob);
    ctx.lineTo(32, -26 - bob); ctx.lineTo(-38, -24 - bob); ctx.closePath();
    ctx.fillStyle = metal; ctx.fill(); ctx.fillStyle = hi; ctx.fillRect(-20, -64 - bob, 38, 10);
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.stroke();
    // Glowing cyan energy core on flank
    ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.arc(-4, -46 - bob, 8, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.arc(-2, -48 - bob, 3.5, 0, TAU); ctx.fill();
    // Giant scalloped chrome frill + 3 glowing horns!
    ctx.beginPath(); ctx.ellipse(30, -56 - bob, 14, 24, -0.25, 0, TAU);
    ctx.fillStyle = f || '#dc2626'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();
    poly(ctx, [[32, -58 - bob], [66, -48 - bob], [62, -30 - bob], [32, -32 - bob]], metal, OUT, 2.2);
    poly(ctx, [[40, -62 - bob], [76, -74 - bob], [48, -54 - bob]], '#fef3c7', OUT, 1.8);
    poly(ctx, [[56, -48 - bob], [72, -58 - bob], [62, -42 - bob]], '#fef3c7', OUT, 1.6);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(46, -48 - bob, 8, 4.5);
    drawQuadPillarLeg(ctx, -16, -34 - bob, 34, 17, walk, metal, hi, dark);
    drawQuadPillarLeg(ctx, 28, -32 - bob, 32, 16, -walk, metal, hi, dark);
    ctx.restore();
  }

  function drawBabyDinoV14(ctx, b, t) {
    const hop = Math.abs(Math.sin((b.anim || t * 12))) * 6;
    ctx.save();
    ctx.translate(b.x, b.z - hop);
    ctx.scale(b.vx < 0 ? -0.58 : 0.58, 0.58);
    drawArcadeDinoBody(ctx, { kind: 'raptor', anim: b.anim || t * 12, state: 'walk', flash: 0, scale: 1, colors: { body: '#22c55e', belly: '#fef08a' }, t });
    ctx.restore();
  }

  // Wire all sculpted dinos & monsters cleanly into R.Sprites!
  R.Sprites.drawDinosaur = drawDinosaurV14;
  R.Sprites.drawMountedHero = drawMountedHeroV14;
  R.Sprites.drawWildMount = drawWildMountV14;
  R.Sprites.drawFessenden = drawFessendenV14;
  R.Sprites.drawAnkylo = drawAnkyloV14;
  R.Sprites.drawPterodactyl = drawPterodactylV14;
  R.Sprites.drawMechaTriceratops = drawMechaTriceratopsV14;
  R.Sprites.drawBabyDino = drawBabyDinoV14;
  V14.drawArcadeDinoBody = drawArcadeDinoBody;
})(window.ROOK);
