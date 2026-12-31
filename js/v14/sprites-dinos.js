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

  // Curved Bezier Theropod Hind Leg: Muscular Thigh -> Forward Knee Bend -> Digitigrade Hock Ankle -> 3-Toed Clawed Foot + Walk Lift
  function drawTheropodLeg(ctx, hx, hy, stride, base, hi, dark, clawCol, scale, lift) {
    const s = scale || 1;
    const lf = Math.max(0, lift || 0);
    const kneeX = hx + (11 + stride * 12) * s;
    const kneeY = hy + (14 - lf * 6.5) * s;
    const ankleX = hx + (-6 + stride * 13) * s;
    const ankleY = hy + (27 - lf * 9.5) * s;
    const footX = hx + (9 + stride * 16) * s;
    const footY = hy + (38 - lf * 10.5) * s;

    // 1. Sculpted pear-shaped muscular thigh with Bezier quad & hamstring curves
    ctx.beginPath();
    ctx.moveTo(hx - 11 * s, hy - 4 * s);
    ctx.quadraticCurveTo(hx + 5 * s, hy - 12 * s, hx + 14 * s, hy - 1 * s);
    ctx.quadraticCurveTo(kneeX + 9.5 * s, kneeY - 2 * s, kneeX + 5.5 * s, kneeY + 4 * s);
    ctx.lineTo(kneeX - 5.5 * s, kneeY + 5 * s);
    ctx.quadraticCurveTo(hx - 13 * s, hy + 8 * s, hx - 11 * s, hy - 4 * s);
    ctx.closePath();
    ctx.fillStyle = base; ctx.fill();
    ctx.fillStyle = hi;
    ctx.beginPath(); ctx.ellipse(hx + 4 * s, hy + 1 * s, 6.0 * s, 3.3 * s, 0.38, 0, TAU); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.0; ctx.stroke();

    // Sculpted knee joint cap & tendon crease
    ctx.fillStyle = base;
    ctx.beginPath(); ctx.arc(kneeX, kneeY + 2 * s, 5.0 * s, 0, TAU); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(kneeX - 4 * s, kneeY + 4 * s); ctx.lineTo(kneeX + 1.5 * s, kneeY + 1.5 * s); ctx.stroke();

    // 2. Muscular calf-to-tendon shin tapering cleanly to digitigrade ankle hock
    ctx.beginPath();
    ctx.moveTo(kneeX - 4.8 * s, kneeY + 1 * s);
    ctx.quadraticCurveTo(kneeX + 5.5 * s, kneeY + 6 * s, ankleX + 3.4 * s, ankleY);
    ctx.lineTo(ankleX - 3.4 * s, ankleY);
    ctx.quadraticCurveTo(kneeX - 8.5 * s, kneeY + 9 * s, kneeX - 4.8 * s, kneeY + 1 * s);
    ctx.closePath();
    ctx.fillStyle = dark; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.9; ctx.stroke();

    // Ankle hock joint highlight
    ctx.fillStyle = base;
    ctx.beginPath(); ctx.arc(ankleX, ankleY, 3.2 * s, 0, TAU); ctx.fill();

    // 3. Metatarsal + 3-toed foot pad + huge curved sickle talon (curls when lifted!)
    ctx.save();
    ctx.translate(footX, footY);
    if (lf > 0.12) ctx.rotate(lf * 0.34);
    ctx.beginPath();
    ctx.moveTo(ankleX - footX - 2.6 * s, ankleY - footY);
    ctx.lineTo(ankleX - footX + 3.2 * s, ankleY - footY);
    ctx.quadraticCurveTo(2 * s, -5 * s, 9.5 * s, -1 * s);
    ctx.quadraticCurveTo(4 * s, 0.8 * s, -6.5 * s, 0);
    ctx.quadraticCurveTo(ankleX - footX - 4 * s, -3.5 * s, ankleX - footX - 2.6 * s, ankleY - footY);
    ctx.closePath();
    ctx.fillStyle = base; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.85; ctx.stroke();

    // Toe ridge divider + curved ivory raptor sickle talon!
    ctx.beginPath();
    ctx.moveTo(5.5 * s, -3.8 * s);
    ctx.quadraticCurveTo(15.5 * s, -10.5 * s, 16.5 * s, 1.0 * s);
    ctx.quadraticCurveTo(11 * s, -3.0 * s, 5.5 * s, -0.2 * s);
    ctx.closePath();
    ctx.fillStyle = clawCol || '#fef3c7'; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }

  // Articulated 2-Segment Quadrupedal Leg (Stegosaurus, Ankylosaurus, Mecha-Triceratops):
  // Muscular Upper Thigh/Shoulder -> Distinct Knee/Elbow Bend + Crease -> Tapered Lower Leg -> Broad Padded Foot & Toenails!
  function drawQuadPillarLeg(ctx, x, y, len, w, stride, base, hi, dark, isFront, lift) {
    const lf = Math.max(0, lift || 0);
    const footLift = lf * 6.5;
    const fx = x + stride * 10;
    const fy = y + len - footLift;
    // Hind legs bend knee FORWARD (+X), front forelegs bend elbow BACKWARD (-X) like real quadrupeds!
    const jointBend = isFront ? -5.8 : 6.4;
    const kx = x + stride * 4.5 + jointBend;
    const ky = y + len * 0.48 - footLift * 0.45;

    const hwTop = w * 0.56;
    const hwJoint = w * 0.42;
    const hwAnkle = w * 0.34;
    const footH = Math.max(5.5, len * 0.21);

    // 1. LOWER LEG (Knee/Elbow -> Narrower Ankle)
    const ay = fy - footH + 1.5;
    ctx.beginPath();
    ctx.moveTo(kx - hwJoint * 0.92, ky);
    ctx.quadraticCurveTo((kx + fx) * 0.5 - hwJoint * 0.95, (ky + ay) * 0.5, fx - hwAnkle, ay);
    ctx.lineTo(fx + hwAnkle * 1.08, ay);
    ctx.quadraticCurveTo((kx + fx) * 0.5 + hwJoint * 1.02, (ky + ay) * 0.5, kx + hwJoint * 0.95, ky);
    ctx.closePath();
    ctx.fillStyle = shade(base, -0.06); ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = hi;
    ctx.beginPath(); ctx.ellipse((kx + fx) * 0.5 + hwAnkle * 0.45, (ky + ay) * 0.5, hwAnkle * 0.45, (ay - ky) * 0.42, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.ellipse((kx + fx) * 0.5 - hwAnkle * 0.55, (ky + ay) * 0.5, hwAnkle * 0.48, (ay - ky) * 0.45, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.9; ctx.stroke();

    // 2. UPPER LEG (Muscular Hip Thigh / Shoulder Humerus -> Knee/Elbow Cap!)
    ctx.beginPath();
    ctx.moveTo(x - hwTop, y);
    ctx.quadraticCurveTo((x + kx) * 0.5 - hwTop * 1.05, (y + ky) * 0.5, kx - hwJoint, ky + 1);
    ctx.quadraticCurveTo(kx, ky + 4.5, kx + hwJoint * 1.08, ky + 1);
    ctx.quadraticCurveTo((x + kx) * 0.5 + hwTop * 1.12, (y + ky) * 0.5, x + hwTop, y);
    ctx.closePath();
    ctx.fillStyle = base; ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = hi;
    ctx.beginPath(); ctx.ellipse((x + kx) * 0.5 + hwTop * 0.34, (y + ky) * 0.5, hwTop * 0.42, (ky - y) * 0.45, isFront ? 0.2 : -0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.ellipse((x + kx) * 0.5 - hwTop * 0.48, (y + ky) * 0.5, hwTop * 0.42, (ky - y) * 0.46, isFront ? 0.2 : -0.2, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.95; ctx.stroke();

    // Visible knee/elbow skin fold crease so the joint bend pops unmistakably!
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (isFront) {
      ctx.moveTo(kx + hwJoint * 0.85, ky + 1); ctx.lineTo(kx - hwJoint * 0.15, ky + 2.2);
    } else {
      ctx.moveTo(kx - hwJoint * 0.85, ky + 1); ctx.lineTo(kx + hwJoint * 0.15, ky + 2.2);
    }
    ctx.stroke();

    // 3. SCULPTED BROAD PADDED ELEPHANTINE FOOT + 3 ARMORED BLUNT TOENAILS
    ctx.beginPath();
    ctx.moveTo(fx - hwAnkle * 1.05, ay - 1);
    ctx.quadraticCurveTo(fx - hwAnkle * 1.32, fy - footH * 0.35, fx - hwAnkle * 1.15, fy);
    ctx.lineTo(fx + hwAnkle * 1.55, fy);
    ctx.quadraticCurveTo(fx + hwAnkle * 1.65, fy - footH * 0.45, fx + hwAnkle * 1.05, ay - 1);
    ctx.closePath();
    ctx.fillStyle = shade(base, -0.10); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.9; ctx.stroke();

    for (let t = 0; t < 3; t++) {
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(fx - hwAnkle * 0.35 + t * (hwAnkle * 0.72), fy - 1.2, 2.7, Math.PI, 0);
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
    const moving = state === 'walk' || state === 'approach' || state === 'dash' || state === 'charge';
    const walk = moving ? Math.sin(anim || 0) : 0;
    const walkCos = moving ? Math.cos(anim || 0) : 0;
    const bob = Math.abs(walk) * 2.5 + Math.sin((anim || 0) * 0.45) * 1.1;
    const swing = (state === 'attack' || state === 'special') ? 16 : Math.sin((anim || t * 4) * 0.65) * 6;

    ctx.save();
    ctx.scale(s, s);

    // Far-side back & front articulated legs (hind knee forward, front elbow back!)
    drawQuadPillarLeg(ctx, -20, -34 - bob * 0.4, 34, 15, -walk, bodyDark, body, shade(bodyDark, -0.2), false, moving ? -walkCos : 0);
    drawQuadPillarLeg(ctx, 20, -28 - bob * 0.4, 28, 13, walk, bodyDark, body, shade(bodyDark, -0.2), true, moving ? walkCos : 0);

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

    // Near-side back & front thick articulated legs
    drawQuadPillarLeg(ctx, -10, -36 - bob * 0.4, 36, 17, walk, body, bodyHi, bodyDark, false, moving ? walkCos : 0);
    drawQuadPillarLeg(ctx, 26, -30 - bob * 0.4, 30, 14, -walk, body, bodyHi, bodyDark, true, moving ? -walkCos : 0);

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
    const moving = state === 'walk' || state === 'approach' || state === 'dash' || state === 'charge';
    const walk = moving ? Math.sin(anim || 0) : 0;
    const walkCos = moving ? Math.cos(anim || 0) : 0;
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

    // Back muscular theropod hind leg (with swing-phase ground lift!)
    drawTheropodLeg(ctx, -6, -38 - bob * 0.4, -walk, bodyDark, body, shade(bodyDark, -0.2), '#fde68a', 0.94, moving ? -walkCos : 0);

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

    // Front muscular theropod hind leg (with swing-phase lift!)
    drawTheropodLeg(ctx, 2, -38 - bob * 0.4, walk, body, bodyHi, bodyDark, '#fef3c7', 1.0, moving ? walkCos : 0);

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
    const accent = pal.accent || '#38bdf8';
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(8, -44); ctx.quadraticCurveTo(22, -38, mk === 'stego' ? 44 : 32, mk === 'stego' ? -24 : -50); ctx.stroke();
    V14.drawArcadeFighter(ctx, pal, riderOpts);
    // Seated rider near leg (bent thigh -> knee -> shin -> stirrup boot cleanly gripping saddle!)
    if (V14.drawAnatomicalLeg && V14.drawArcadeBoot) {
      V14.drawAnatomicalLeg(ctx, -4, -30, 8, -22, 2, -10, {
        bulk: 0.82,
        thighBase: pants, thighHi: shade(pants, 0.24), thighSh: shade(pants, -0.34),
        isFront: true
      });
      V14.drawArcadeBoot(ctx, 2, -4, 13.5, 7.2, boots, accent, 1, 0.18, true);
    }
    // Leather stirrup strap
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(-4, -31); ctx.lineTo(1, -6); ctx.stroke();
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

  /* ---------- Sculpted Bio-Mutant Dr. Fessenden Boss (True 2-Bone IK Legs & Mutated Arm!) ---------- */
  function drawFessendenV14(ctx, e, ptext) {
    const isP2 = !!(e.enraged || e.phase >= 2 || e.hp < e.maxHp * 0.5);
    const sc = (e.def && e.def.scale ? e.def.scale : 1.3) * 1.04;
    const f = e.flash > 0 ? '#ffffff' : null;
    const moving = e.state === 'walk' || e.state === 'approach';
    const attacking = e.state === 'attack' || e.state === 'special';
    const anim = e.anim || 0;
    const walk = moving ? Math.sin(anim) : 0;
    const walkCos = moving ? Math.cos(anim) : 0;
    const bob = moving ? Math.abs(walkCos) * 2.8 : Math.sin(anim * 0.6) * 1.4;
    const hipY = -43 - bob;
    const shY = -82 - bob;
    const torsoX = attacking ? 5 : 2;

    const pants = f || '#1e293b';
    const pantsHi = f || '#475569';
    const pantsSh = f || '#090d16';
    const boots = f || '#0f172a';
    const coat = f || '#f1f5f9';
    const coatSh = f || '#cbd5e1';
    const mutCol = f || (isP2 ? '#16a34a' : '#15803d');
    const mutHi = f || (isP2 ? '#86efac' : '#4ade80');
    const mutSh = f || '#052e16';

    ctx.save();
    ctx.scale(sc, sc);
    if (isP2) {
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, -60, 42, 64, 0, 0, TAU); ctx.stroke();
    }

    // Back glowing green bio-serum weak-point tank
    ctx.fillStyle = f || '#0f172a'; ctx.fillRect(torsoX - 28, shY + 2, 13, 35);
    ctx.fillStyle = f || (isP2 ? '#a3e635' : '#22c55e'); ctx.fillRect(torsoX - 25, shY + 6, 7, 27);
    ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.strokeRect(torsoX - 28, shY + 2, 13, 35);

    // 1. Far human arm (2-bone IK lab coat sleeve + gloved hand)
    if (V14.solveTwoBoneIK && V14.drawAnatomicalArm) {
      const farShX = torsoX + 14, farShY = shY + 6;
      const farHandX = farShX + (attacking ? 2 : 16) - walk * 9;
      const farHandY = farShY + 14;
      const farIK = V14.solveTwoBoneIK(farShX, farShY, farHandX, farHandY, 19, 18, 1);
      V14.drawAnatomicalArm(ctx, farShX, farShY, farIK.jx, farIK.jy, farIK.ex, farIK.ey, {
        bulk: 0.96,
        upperBase: coatSh, upperHi: coat, upperSh: '#94a3b8',
        foreBase: coatSh, foreHi: coat, foreSh: '#94a3b8',
        drawDeltoid: false
      });
      ctx.fillStyle = f || '#581c87'; ctx.beginPath(); ctx.arc(farIK.ex, farIK.ey, 4.8, 0, TAU); ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.stroke();
    }

    // 2. Sculpted 2-Bone IK Anatomical Legs + Curved Combat Lab Boots!
    if (V14.solveTwoBoneIK && V14.drawAnatomicalLeg && V14.drawArcadeBoot) {
      const bHipX = torsoX - 6, fHipX = torsoX + 6;
      const liftF = moving ? Math.max(0, walkCos) : 0;
      const liftB = moving ? Math.max(0, -walkCos) : 0;
      const bFootX = bHipX + (moving ? -walk * 15 : (attacking ? -20 : -14));
      const bFootY = -liftB * 10;
      const bAng = liftB > 0.14 ? 0.25 : (attacking ? 0.34 : 0.20);
      const fFootX = fHipX + (moving ? walk * 15 : (attacking ? 15 : 11));
      const fFootY = -liftF * 10;
      const fAng = liftF > 0.14 ? 0.24 : 0;

      const bIK = V14.solveTwoBoneIK(bHipX, hipY + 3, bFootX + (bAng > 0 ? 2 : 0), bFootY - 7.2, 20.5, 19.5, -1);
      const fIK = V14.solveTwoBoneIK(fHipX, hipY + 3, fFootX, fFootY - 7.2, 20.5, 19.5, -1);

      V14.drawAnatomicalLeg(ctx, bHipX, hipY + 3, bIK.jx, bIK.jy, bIK.ex, bIK.ey, {
        bulk: 1.08, thighBase: shade(pants, -0.18), thighHi: pants, thighSh: pantsSh, isFront: false
      });
      V14.drawArcadeBoot(ctx, bIK.ex - (bAng > 0 ? 2 : 0), bIK.ey + 7.2, 17, 8.5, shade(boots, -0.1), '#4ade80', 1, bAng, liftB > 0.14);

      V14.drawAnatomicalLeg(ctx, fHipX, hipY + 3, fIK.jx, fIK.jy, fIK.ex, fIK.ey, {
        bulk: 1.10, thighBase: pants, thighHi: pantsHi, thighSh: pantsSh, isFront: true
      });
      V14.drawArcadeBoot(ctx, fIK.ex, fIK.ey + 7.2, 18, 8.5, boots, '#4ade80', 1, fAng, liftF > 0.14);
    }

    // 3. Athletic Sculpted Torso + Flared Split Lab Coat Tail (shows bent knees cleanly!)
    ctx.beginPath();
    ctx.moveTo(torsoX - 20, shY + 2);
    ctx.quadraticCurveTo(torsoX, shY - 4, torsoX + 20, shY + 2);
    ctx.quadraticCurveTo(torsoX + 22, hipY + 4, torsoX + 23, hipY + 18);
    ctx.lineTo(torsoX + 10, hipY + 12);
    ctx.lineTo(torsoX + 8, hipY + 2);
    ctx.lineTo(torsoX - 8, hipY + 2);
    ctx.lineTo(torsoX - 11, hipY + 16);
    ctx.lineTo(torsoX - 25, hipY + 22);
    ctx.quadraticCurveTo(torsoX - 22, hipY, torsoX - 20, shY + 2);
    ctx.closePath();
    ctx.fillStyle = coat; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.1; ctx.stroke();

    // Inner bio-mutated vest/chest + glowing veins
    poly(ctx, [[torsoX - 9, shY + 1], [torsoX + 9, shY + 1], [torsoX + 8, hipY + 2], [torsoX - 8, hipY + 2]], f || (isP2 ? '#15803d' : '#3b0764'), OUT, 1.5);
    poly(ctx, [[torsoX - 9, shY], [torsoX - 16, shY + 14], [torsoX - 8, shY + 19]], coatSh, OUT, 1.4);
    poly(ctx, [[torsoX + 9, shY], [torsoX + 16, shY + 14], [torsoX + 8, shY + 19]], coatSh, OUT, 1.4);
    if (isP2) {
      ctx.strokeStyle = '#a3e635'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(torsoX - 6, shY + 14); ctx.lineTo(torsoX + 2, shY + 25); ctx.lineTo(torsoX + 9, shY + 19); ctx.stroke();
    }

    // 4. Sculpted Mad Scientist Head + Anatomical Neck + Wild Hair + Glowing Goggles
    ctx.fillStyle = f || (isP2 ? '#86efac' : '#e2b190');
    ctx.fillRect(torsoX - 5, shY - 7, 10, 9);
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.strokeRect(torsoX - 5, shY - 7, 10, 9);
    ctx.beginPath();
    ctx.ellipse(torsoX + 1, shY - 16, 9.5, 11, 0, 0, TAU);
    ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    poly(ctx, [[torsoX - 13, shY - 16], [torsoX - 19, shY - 31], [torsoX - 7, shY - 25], [torsoX + 1, shY - 37], [torsoX + 10, shY - 27], [torsoX + 17, shY - 33], [torsoX + 12, shY - 18]], f || '#e2e8f0', OUT, 1.8);
    ctx.fillStyle = isP2 ? '#a3e635' : '#38bdf8';
    ctx.fillRect(torsoX, shY - 19, 11, 5);
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.strokeRect(torsoX, shY - 19, 11, 5);

    // 5. Massive 2-Bone IK Mutated Scaly Claw Arm (Deltoid -> Scaly Bicep -> Bent Elbow -> Forearm -> 3 Claws!)
    if (V14.solveTwoBoneIK && V14.drawAnatomicalArm) {
      const mShX = torsoX - 14, mShY = shY + 8;
      const mHandX = attacking ? torsoX + 38 : torsoX + 20 + walk * 7;
      const mHandY = attacking ? shY + 11 : shY + 21;
      const mIK = V14.solveTwoBoneIK(mShX, mShY, mHandX, mHandY, 23, 22, 1);
      V14.drawAnatomicalArm(ctx, mShX, mShY, mIK.jx, mIK.jy, mIK.ex, mIK.ey, {
        bulk: 1.38,
        upperBase: mutCol, upperHi: mutHi, upperSh: mutSh,
        foreBase: mutCol, foreHi: mutHi, foreSh: mutSh,
        rolledCuff: coat,
        drawDeltoid: true
      });
      // Mutant talon hand + 3 curved ivory claws oriented along forearm!
      const clawAng = Math.atan2(mIK.ey - mIK.jy, mIK.ex - mIK.jx);
      ctx.save();
      ctx.translate(mIK.ex, mIK.ey);
      ctx.rotate(clawAng);
      ctx.fillStyle = mutCol; ctx.beginPath(); ctx.ellipse(2, 0, 6.5, 5.5, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke();
      for (let cl = -1; cl <= 1; cl++) {
        poly(ctx, [[4, cl * 4 - 2], [19, cl * 5.2], [5, cl * 4 + 2.5]], '#fef9c3', OUT, 1.4);
      }
      ctx.restore();
    }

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
    const moving = e.state === 'walk' || e.state === 'approach' || e.state === 'charge';
    const walk = moving ? Math.sin(e.anim || 0) : 0;
    const walkCos = moving ? Math.cos(e.anim || 0) : 0;
    const bob = Math.abs(walk) * 2.4;
    ctx.save();
    drawQuadPillarLeg(ctx, -20, -24 - bob, 24, 14, -walk, dark, base, '#1c1917', false, moving ? -walkCos : 0);
    drawQuadPillarLeg(ctx, 18, -24 - bob, 24, 13, walk, dark, base, '#1c1917', true, moving ? walkCos : 0);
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
    drawQuadPillarLeg(ctx, -12, -24 - bob, 24, 15, walk, base, hi, dark, false, moving ? walkCos : 0);
    drawQuadPillarLeg(ctx, 24, -24 - bob, 24, 14, -walk, base, hi, dark, true, moving ? -walkCos : 0);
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
    const walkCos = Math.cos(e.anim || 0);
    const bob = Math.abs(walk) * 2.5;
    ctx.save();
    ctx.scale(1.15, 1.15);
    drawQuadPillarLeg(ctx, -26, -34 - bob, 34, 16, -walk, dark, metal, '#0f172a', false, -walkCos);
    drawQuadPillarLeg(ctx, 20, -32 - bob, 32, 15, walk, dark, metal, '#0f172a', true, walkCos);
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
    drawQuadPillarLeg(ctx, -16, -34 - bob, 34, 17, walk, metal, hi, dark, false, walkCos);
    drawQuadPillarLeg(ctx, 28, -32 - bob, 32, 16, -walk, metal, hi, dark, true, -walkCos);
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
