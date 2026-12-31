'use strict';
/* ============================================================================
   ROOK: DINO STREETS — v17.0.0 CPS-1 HEROIC ANATOMY FIGHTER RENDERER
   - True 5.5–6 head heroic arcade proportions (zero chibi/boxy/stick figures)
   - Connected Bezier muscle-curve limbs with shoulder/elbow/hip/knee joint caps
   - Sculpted 3/4 heads (cranium, brow, nose bridge, jawline, chin, neck/traps)
   - Layered athletic torsos, pelvis blocks, sculpted 5-finger fists & lace boots
   - Full archetype support: 5 heroes, 14+ enemies, and all bosses (incl. Stage 7-9)
   - Quantized offscreen pose-frame LRU cache (#16) for 60 FPS desktop + mobile
   ============================================================================ */
(function (R) {
  const V14 = R.V14;
  if (!V14) return;
  const TAU = Math.PI * 2;
  const clamp = R.clamp || ((v, a, b) => Math.max(a, Math.min(b, v)));
  const OUT = V14.OUTLINE || '#090d16';
  const shade = V14.shade;

  /* ---------- Low-level CPS-1 Sculpted Primitives ---------- */
  function poly(ctx, pts, fill, stroke, lw) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke !== false) { ctx.strokeStyle = stroke || OUT; ctx.lineWidth = lw || 2; ctx.lineJoin = 'round'; ctx.stroke(); }
  }

  function srect(ctx, x, y, w, h, base, hi, sh, lightDir) {
    ctx.fillStyle = base;
    ctx.fillRect(x, y, w, h);
    const ld = lightDir || 1;
    if (hi) {
      ctx.fillStyle = hi;
      if (ld >= 0) ctx.fillRect(x + w - Math.max(2, w * 0.28), y + 1, Math.max(2, w * 0.26), h - 2);
      else ctx.fillRect(x + 1, y + 1, Math.max(2, w * 0.26), h - 2);
      ctx.fillRect(x + 1, y + 1, w - 2, Math.max(1.8, h * 0.16));
    }
    if (sh) {
      ctx.fillStyle = sh;
      if (ld >= 0) ctx.fillRect(x + 1, y + 1, Math.max(2, w * 0.28), h - 2);
      else ctx.fillRect(x + w - Math.max(2, w * 0.28), y + 1, Math.max(2, w * 0.26), h - 2);
    }
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.9;
    ctx.strokeRect(x, y, w, h);
  }

  // Analytical 2-bone IK solver so knees & elbows always bend at true anatomical angles
  // bendSide = -1 bends forward (+X) for downward legs; bendSide = +1 bends down/back for forward arms
  function solveTwoBoneIK(ax, ay, bx, by, L1, L2, bendSide) {
    const dx = bx - ax;
    const dy = by - ay;
    const rawD = Math.hypot(dx, dy) || 0.001;
    const minD = Math.abs(L1 - L2) + 1.2;
    const maxD = (L1 + L2) * 0.985;
    const d = clamp(rawD, minD, maxD);
    const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const baseAng = Math.atan2(dy, dx);
    const jointAng = baseAng + (bendSide || -1) * Math.acos(cosA);
    const jx = ax + Math.cos(jointAng) * L1;
    const jy = ay + Math.sin(jointAng) * L1;
    // Clamp end effector if target exceeded limb reach so limbs never detach
    const ex = rawD > maxD ? ax + (dx / rawD) * maxD : bx;
    const ey = rawD > maxD ? ay + (dy / rawD) * maxD : by;
    return { jx, jy, ex, ey };
  }

  // Organic Bezier muscle-curved anatomical limb segment with seamless joint caps (retained for compatibility)
  function drawMuscleLimb(ctx, x1, y1, x2, y2, w1, w2, base, hi, sh, bulgeA, bulgeB, capEnd) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const hw1 = w1 * 0.5, hw2 = w2 * 0.5;
    const bA = bulgeA == null ? 0.24 : bulgeA;
    const bB = bulgeB == null ? 0.18 : bulgeB;
    const cAx = x1 + dx * 0.42 + nx * ((hw1 + hw2) * 0.5 + w1 * bA);
    const cAy = y1 + dy * 0.42 + ny * ((hw1 + hw2) * 0.5 + w1 * bA);
    const cBx = x1 + dx * 0.46 - nx * ((hw1 + hw2) * 0.5 + w1 * bB);
    const cBy = y1 + dy * 0.46 - ny * ((hw1 + hw2) * 0.5 + w1 * bB);

    ctx.beginPath();
    ctx.moveTo(x1 + nx * hw1, y1 + ny * hw1);
    ctx.quadraticCurveTo(cAx, cAy, x2 + nx * hw2, y2 + ny * hw2);
    ctx.lineTo(x2 - nx * hw2, y2 - ny * hw2);
    ctx.quadraticCurveTo(cBx, cBy, x1 - nx * hw1, y1 - ny * hw1);
    ctx.closePath();
    ctx.fillStyle = base;
    ctx.fill();

    if (hi) {
      ctx.beginPath();
      ctx.moveTo(x1 + nx * hw1 * 0.72, y1 + ny * hw1 * 0.72);
      ctx.quadraticCurveTo(
        x1 + dx * 0.42 + nx * ((hw1 + hw2) * 0.36 + w1 * bA * 0.78),
        y1 + dy * 0.42 + ny * ((hw1 + hw2) * 0.36 + w1 * bA * 0.78),
        x2 + nx * hw2 * 0.65, y2 + ny * hw2 * 0.65
      );
      ctx.strokeStyle = hi;
      ctx.lineWidth = Math.max(1.6, Math.min(w1, w2) * 0.25);
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    if (sh) {
      ctx.beginPath();
      ctx.moveTo(x1 - nx * hw1 * 0.68, y1 - ny * hw1 * 0.68);
      ctx.quadraticCurveTo(
        x1 + dx * 0.46 - nx * ((hw1 + hw2) * 0.38 + w1 * bB * 0.75),
        y1 + dy * 0.46 - ny * ((hw1 + hw2) * 0.38 + w1 * bB * 0.75),
        x2 - nx * hw2 * 0.65, y2 - ny * hw2 * 0.65
      );
      ctx.strokeStyle = sh;
      ctx.lineWidth = Math.max(1.8, Math.min(w1, w2) * 0.28);
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(x1 + nx * hw1, y1 + ny * hw1);
    ctx.quadraticCurveTo(cAx, cAy, x2 + nx * hw2, y2 + ny * hw2);
    ctx.moveTo(x2 - nx * hw2, y2 - ny * hw2);
    ctx.quadraticCurveTo(cBx, cBy, x1 - nx * hw1, y1 - ny * hw1);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.9;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(x1, y1, hw1 * 0.92, 0, TAU);
    ctx.fill();
    if (capEnd) {
      ctx.beginPath();
      ctx.arc(x2, y2, hw2 * 0.92, 0, TAU);
      ctx.fill();
    }
  }

  // Sculpted 2-segment anatomical human leg: Quad/Hamstring Thigh -> Patella Kneecap -> Gastrocnemius Calf -> Slim Ankle
  function drawAnatomicalLeg(ctx, hx, hy, kx, ky, ax, ay, cfg) {
    const bulk = cfg.bulk || 1;
    const thighBase = cfg.thighBase;
    const thighHi = cfg.thighHi;
    const thighSh = cfg.thighSh;
    const calfBase = cfg.calfBase || thighBase;
    const calfHi = cfg.calfHi || thighHi;
    const calfSh = cfg.calfSh || thighSh;
    const isFront = !!cfg.isFront;

    // Thigh axis (hip -> knee): normal pointing FRONT (+X when going down) is (+uy, -ux)
    const tdx = kx - hx, tdy = ky - hy;
    const tLen = Math.hypot(tdx, tdy) || 1;
    const tux = tdx / tLen, tuy = tdy / tLen;
    const tfx = tuy, tfy = -tux; // front side of thigh (quadriceps)

    // Shin axis (knee -> ankle): normal pointing FRONT (+X when going down) is (+suy, -sux)
    const sdx = ax - kx, sdy = ay - ky;
    const sLen = Math.hypot(sdx, sdy) || 1;
    const sux = sdx / sLen, suy = sdy / sLen;
    const sfx = suy, sfy = -sux; // front side of shin (tibia)

    // Distinct anatomical widths: full thigh -> defined knee -> curved calf -> slim ankle (NO column!)
    const hwHip = 7.4 * bulk;
    const hwKneeF = 5.1 * bulk;
    const hwKneeB = 4.5 * bulk;
    const hwAnkle = 2.9 * bulk;

    // 1. LOWER LEG (Calf/Shin) drawn first so thigh & kneecap cleanly overlap the knee crease!
    const shF0x = kx + sfx * (hwKneeF * 0.88), shF0y = ky + sfy * (hwKneeF * 0.88);
    const shF1x = ax + sfx * hwAnkle,          shF1y = ay + sfy * hwAnkle;
    const shB0x = kx - sfx * (hwKneeB * 0.82), shB0y = ky - sfy * (hwKneeB * 0.82);
    const shB1x = ax - sfx * hwAnkle,          shB1y = ay - sfy * hwAnkle;

    // Front shin bone (taut, slightly concave toward ankle)
    const shinCtrlFx = kx + sdx * 0.45 + sfx * (hwKneeF * 0.54);
    const shinCtrlFy = ky + sdy * 0.45 + sfy * (hwKneeF * 0.54);
    // Back gastrocnemius calf belly (bold curve at 34% down shin, sweeping in cleanly to Achilles tendon!)
    const calfPeakX = kx + sdx * 0.34 - sfx * (hwKneeB * 1.48);
    const calfPeakY = ky + sdy * 0.34 - sfy * (hwKneeB * 1.48);
    const achillesX = kx + sdx * 0.78 - sfx * (hwAnkle * 0.92);
    const achillesY = ky + sdy * 0.78 - sfy * (hwAnkle * 0.92);

    ctx.beginPath();
    ctx.moveTo(shF0x, shF0y);
    ctx.quadraticCurveTo(shinCtrlFx, shinCtrlFy, shF1x, shF1y);
    ctx.lineTo(shB1x, shB1y);
    ctx.bezierCurveTo(achillesX, achillesY, calfPeakX, calfPeakY, shB0x, shB0y);
    ctx.closePath();
    ctx.fillStyle = calfBase;
    ctx.fill();

    // Calf cel-shading: sunlit shin ridge + curved calf shadow
    ctx.save();
    ctx.clip();
    if (calfHi) {
      ctx.strokeStyle = calfHi;
      ctx.lineWidth = Math.max(1.8, 2.5 * bulk);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(shF0x - sfx * 1.2, shF0y - sfy * 1.2);
      ctx.quadraticCurveTo(shinCtrlFx - sfx * 1.0, shinCtrlFy - sfy * 1.0, shF1x - sfx * 0.7, shF1y - sfy * 0.7);
      ctx.stroke();
    }
    if (calfSh) {
      ctx.strokeStyle = calfSh;
      ctx.lineWidth = Math.max(2.2, 3.2 * bulk);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(shB0x + sfx * 1.1, shB0y + sfy * 1.1);
      ctx.bezierCurveTo(calfPeakX + sfx * 1.4, calfPeakY + sfy * 1.4, achillesX + sfx * 0.8, achillesY + sfy * 0.8, shB1x + sfx * 0.6, shB1y + sfy * 0.6);
      ctx.stroke();
    }
    ctx.restore();

    // Crisp lower leg outer contours
    ctx.beginPath();
    ctx.moveTo(shF0x, shF0y);
    ctx.quadraticCurveTo(shinCtrlFx, shinCtrlFy, shF1x, shF1y);
    ctx.moveTo(shB1x, shB1y);
    ctx.bezierCurveTo(achillesX, achillesY, calfPeakX, calfPeakY, shB0x, shB0y);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.9;
    ctx.lineCap = 'round';
    ctx.stroke();

    // 2. UPPER LEG (Quadriceps & Hamstring Thigh -> Sculpted Kneecap!)
    const thF0x = hx + tfx * hwHip,             thF0y = hy + tfy * hwHip;
    const thF1x = kx + tfx * hwKneeF,           thF1y = ky + tfy * hwKneeF;
    const thB0x = hx - tfx * (hwHip * 0.92),    thB0y = hy - tfy * (hwHip * 0.92);
    const thB1x = kx - tfx * (hwKneeB * 0.86),  thB1y = ky - tfy * (hwKneeB * 0.86);

    // Bold convex quadriceps muscle bulge on front, smooth hamstring taper into popliteal hollow behind
    const quadCtrlX = hx + tdx * 0.42 + tfx * (hwHip * 1.18);
    const quadCtrlY = hy + tdy * 0.42 + tfy * (hwHip * 1.18);
    const hamCtrlX  = hx + tdx * 0.46 - tfx * (hwHip * 0.98);
    const hamCtrlY  = hy + tdy * 0.46 - tfy * (hwHip * 0.98);

    // Patella (kneecap) forward curve bridging thigh front into shin front smoothly
    const kneeTipX = kx + ((tfx + sfx) * 0.5) * (hwKneeF * 1.16);
    const kneeTipY = ky + ((tfy + sfy) * 0.5) * (hwKneeF * 1.16);

    ctx.beginPath();
    ctx.moveTo(thF0x, thF0y);
    ctx.quadraticCurveTo(quadCtrlX, quadCtrlY, thF1x, thF1y);
    ctx.quadraticCurveTo(kneeTipX, kneeTipY, shF0x, shF0y);
    ctx.lineTo(shB0x, shB0y);
    ctx.quadraticCurveTo(kx - ((tfx + sfx) * 0.5) * (hwKneeB * 0.65), ky - ((tfy + sfy) * 0.5) * (hwKneeB * 0.65), thB1x, thB1y);
    ctx.quadraticCurveTo(hamCtrlX, hamCtrlY, thB0x, thB0y);
    ctx.closePath();
    ctx.fillStyle = thighBase;
    ctx.fill();

    // Thigh cel-shading (quad specular highlight + hamstring shadow)
    ctx.save();
    ctx.clip();
    if (thighHi) {
      ctx.strokeStyle = thighHi;
      ctx.lineWidth = Math.max(2.0, 3.0 * bulk);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(thF0x - tfx * 1.6, thF0y - tfy * 1.6);
      ctx.quadraticCurveTo(quadCtrlX - tfx * 1.8, quadCtrlY - tfy * 1.8, kneeTipX - tfx * 1.4, kneeTipY - tfy * 1.4);
      ctx.stroke();
    }
    if (thighSh) {
      ctx.strokeStyle = thighSh;
      ctx.lineWidth = Math.max(2.4, 3.5 * bulk);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(thB0x + tfx * 1.4, thB0y + tfy * 1.4);
      ctx.quadraticCurveTo(hamCtrlX + tfx * 1.5, hamCtrlY + tfy * 1.5, thB1x + tfx * 1.1, thB1y + tfy * 1.1);
      ctx.stroke();
    }
    ctx.restore();

    // Crisp outer thigh + sculpted kneecap outline
    ctx.beginPath();
    ctx.moveTo(thF0x, thF0y);
    ctx.quadraticCurveTo(quadCtrlX, quadCtrlY, thF1x, thF1y);
    ctx.quadraticCurveTo(kneeTipX, kneeTipY, shF0x, shF0y);
    ctx.moveTo(thB0x, thB0y);
    ctx.quadraticCurveTo(hamCtrlX, hamCtrlY, thB1x, thB1y);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.95;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Visible kneecap specular + inner-knee crease fold (makes the knee bend read instantly at 1x gameplay size!)
    if (thighHi && isFront) {
      ctx.fillStyle = thighHi;
      ctx.beginPath();
      ctx.ellipse(kneeTipX - ((tfx + sfx) * 0.5) * 2.2, kneeTipY - ((tfy + sfy) * 0.5) * 2.2, 2.3 * bulk, 1.5 * bulk, Math.atan2(tdy, tdx), 0, TAU);
      ctx.fill();
    }
    // Crisp back-of-knee popliteal crease / pant fold lines
    const creaseX = (thB1x + shB0x) * 0.5;
    const creaseY = (thB1y + shB0y) * 0.5;
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(creaseX, creaseY);
    ctx.lineTo(kx + ((tfx + sfx) * 0.5) * (1.2 * bulk), ky + ((tfy + sfy) * 0.5) * (1.2 * bulk));
    ctx.stroke();
    if (thighSh) {
      ctx.strokeStyle = thighSh;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(creaseX + tux * 2.2, creaseY + tuy * 2.2);
      ctx.lineTo(kx - tux * 1.5, ky - tuy * 1.5);
      ctx.stroke();
    }

    // Optional shorts hem (Kai) or pant ankle cuff above sneaker
    if (cfg.shortsHem) {
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(thF1x, thF1y);
      ctx.quadraticCurveTo(kx, ky + 1.5, thB1x, thB1y);
      ctx.stroke();
    } else if (cfg.cuffCol) {
      const cfX = kx + sdx * 0.90, cfY = ky + sdy * 0.90;
      ctx.strokeStyle = cfg.cuffCol;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cfX + sfx * (hwAnkle + 1.2), cfY + sfy * (hwAnkle + 1.2));
      ctx.lineTo(cfX - sfx * (hwAnkle + 1.2), cfY - sfy * (hwAnkle + 1.2));
      ctx.stroke();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  // Sculpted 2-segment anatomical human arm: Deltoid -> Bicep/Tricep -> Pointed Elbow + Crease -> Tapered Forearm -> Slim Wrist
  function drawAnatomicalArm(ctx, sx, sy, ex, ey, wx, wy, cfg) {
    const bulk = cfg.bulk || 1;
    const upperBase = cfg.upperBase;
    const upperHi = cfg.upperHi;
    const upperSh = cfg.upperSh;
    const foreBase = cfg.foreBase || upperBase;
    const foreHi = cfg.foreHi || upperHi;
    const foreSh = cfg.foreSh || upperSh;
    const rolledCuff = cfg.rolledCuff;
    const armorElbow = !!cfg.armorElbow;

    const udx = ex - sx, udy = ey - sy;
    const uLen = Math.hypot(udx, udy) || 1;
    const uux = udx / uLen, uuy = udy / uLen;
    // Normal pointing outer/upper side of arm
    const unx = -uuy, uny = uux;

    const fdx = wx - ex, fdy = wy - ey;
    const fLen = Math.hypot(fdx, fdy) || 1;
    const fux = fdx / fLen, fuy = fdy / fLen;
    const fnx = -fuy, fny = fux;

    // Cross product tells which side is the OUTER elbow corner vs INNER elbow crease!
    const cross = uux * fuy - uuy * fux;
    const outSign = cross >= 0 ? -1 : 1; // outer elbow (olecranon) direction along normal

    const hwSh = 5.3 * bulk;
    const hwElb = 3.9 * bulk;
    const hwForePeak = 4.3 * bulk;
    const hwWrist = 2.4 * bulk; // narrow articulated wrist so hand/fist pops clearly!

    // 1. UPPER ARM (Bicep + Tricep)
    const uA0x = sx + unx * hwSh,  uA0y = sy + uny * hwSh;
    const uA1x = ex + unx * hwElb, uA1y = ey + uny * hwElb;
    const uB0x = sx - unx * hwSh,  uB0y = sy - uny * hwSh;
    const uB1x = ex - unx * hwElb, uB1y = ey - uny * hwElb;

    const bicepCtrlX = sx + udx * 0.46 + unx * (hwSh * 1.24);
    const bicepCtrlY = sy + udy * 0.46 + uny * (hwSh * 1.24);
    const tricepCtrlX = sx + udx * 0.44 - unx * (hwSh * 1.18);
    const tricepCtrlY = sy + udy * 0.44 - uny * (hwSh * 1.18);

    ctx.beginPath();
    ctx.moveTo(uA0x, uA0y);
    ctx.quadraticCurveTo(bicepCtrlX, bicepCtrlY, uA1x, uA1y);
    ctx.lineTo(uB1x, uB1y);
    ctx.quadraticCurveTo(tricepCtrlX, tricepCtrlY, uB0x, uB0y);
    ctx.closePath();
    ctx.fillStyle = upperBase;
    ctx.fill();

    ctx.save();
    ctx.clip();
    if (upperHi) {
      ctx.strokeStyle = upperHi;
      ctx.lineWidth = Math.max(1.6, 2.3 * bulk);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx + unx * hwSh * 0.68, sy + uny * hwSh * 0.68);
      ctx.quadraticCurveTo(bicepCtrlX - unx * 1.5, bicepCtrlY - uny * 1.5, uA1x - unx * 1.2, uA1y - uny * 1.2);
      ctx.stroke();
    }
    if (upperSh) {
      ctx.strokeStyle = upperSh;
      ctx.lineWidth = Math.max(1.8, 2.6 * bulk);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx - unx * hwSh * 0.68, sy - uny * hwSh * 0.68);
      ctx.quadraticCurveTo(tricepCtrlX + unx * 1.5, tricepCtrlY + uny * 1.5, uB1x + unx * 1.2, uB1y + uny * 1.2);
      ctx.stroke();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(uA0x, uA0y);
    ctx.quadraticCurveTo(bicepCtrlX, bicepCtrlY, uA1x, uA1y);
    ctx.moveTo(uB0x, uB0y);
    ctx.quadraticCurveTo(tricepCtrlX, tricepCtrlY, uB1x, uB1y);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.85;
    ctx.lineCap = 'round';
    ctx.stroke();

    // 2. FOREARM (Brachioradialis muscle swell near elbow tapering sharply into slim wrist!)
    const fA0x = ex + fnx * (hwElb * 0.96), fA0y = ey + fny * (hwElb * 0.96);
    const fA1x = wx + fnx * hwWrist,        fA1y = wy + fny * hwWrist;
    const fB0x = ex - fnx * (hwElb * 0.96), fB0y = ey - fny * (hwElb * 0.96);
    const fB1x = wx - fnx * hwWrist,        fB1y = wy - fny * hwWrist;

    const forePeakAx = ex + fdx * 0.30 + fnx * (hwForePeak * 1.26);
    const forePeakAy = ey + fdy * 0.30 + fny * (hwForePeak * 1.26);
    const forePeakBx = ex + fdx * 0.30 - fnx * (hwForePeak * 1.18);
    const forePeakBy = ey + fdy * 0.30 - fny * (hwForePeak * 1.18);

    // Pointed olecranon elbow silhouette bridging upper arm and forearm cleanly!
    const elbOutDirX = (unx + fnx) * 0.5 * outSign;
    const elbOutDirY = (uny + fny) * 0.5 * outSign;
    const elbLen = Math.hypot(elbOutDirX, elbOutDirY) || 1;
    const eox = elbOutDirX / elbLen, eoy = elbOutDirY / elbLen;
    const elbowTipX = ex + eox * (hwElb * 1.28);
    const elbowTipY = ey + eoy * (hwElb * 1.28);

    // Fill forearm + sculpted pointed elbow cap
    ctx.beginPath();
    ctx.moveTo(fA0x, fA0y);
    ctx.quadraticCurveTo(forePeakAx, forePeakAy, fA1x, fA1y);
    ctx.lineTo(fB1x, fB1y);
    ctx.quadraticCurveTo(forePeakBx, forePeakBy, fB0x, fB0y);
    ctx.quadraticCurveTo(elbowTipX, elbowTipY, fA0x, fA0y);
    ctx.closePath();
    ctx.fillStyle = foreBase;
    ctx.fill();

    // Forearm cel-shading
    ctx.save();
    ctx.clip();
    if (foreHi) {
      ctx.strokeStyle = foreHi;
      ctx.lineWidth = Math.max(1.5, 2.1 * bulk);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fA0x - fnx * 1.1, fA0y - fny * 1.1);
      ctx.quadraticCurveTo(forePeakAx - fnx * 1.3, forePeakAy - fny * 1.3, fA1x - fnx * 0.6, fA1y - fny * 0.6);
      ctx.stroke();
    }
    if (foreSh) {
      ctx.strokeStyle = foreSh;
      ctx.lineWidth = Math.max(1.7, 2.4 * bulk);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fB0x + fnx * 1.1, fB0y + fny * 1.1);
      ctx.quadraticCurveTo(forePeakBx + fnx * 1.3, forePeakBy + fny * 1.3, fB1x + fnx * 0.6, fB1y + fny * 0.6);
      ctx.stroke();
    }
    ctx.restore();

    // Outer forearm + pointed elbow outline
    ctx.beginPath();
    ctx.moveTo(fA0x, fA0y);
    ctx.quadraticCurveTo(forePeakAx, forePeakAy, fA1x, fA1y);
    ctx.moveTo(fB1x, fB1y);
    ctx.quadraticCurveTo(forePeakBx, forePeakBy, fB0x, fB0y);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.85;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Crisp outer elbow corner contour + inner elbow fold crease (makes elbow bend pop at 1x!)
    ctx.beginPath();
    ctx.moveTo(outSign > 0 ? uA1x : uB1x, outSign > 0 ? uA1y : uB1y);
    ctx.quadraticCurveTo(elbowTipX, elbowTipY, outSign > 0 ? fA0x : fB0x, outSign > 0 ? fA0y : fB0y);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.9;
    ctx.stroke();

    // Inner elbow crease (cubital fossa)
    const innerElbX = ex - eox * (hwElb * 0.85);
    const innerElbY = ey - eoy * (hwElb * 0.85);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(innerElbX, innerElbY);
    ctx.lineTo(ex + eox * (hwElb * 0.12), ey + eoy * (hwElb * 0.12));
    ctx.stroke();

    // Rolled jacket sleeve cuff right above elbow (destroys sleeve-tube look on jacketed fighters!)
    if (rolledCuff) {
      const rx = sx + udx * 0.78, ry = sy + udy * 0.78;
      const cw = hwElb * 1.15;
      ctx.beginPath();
      ctx.moveTo(rx + unx * cw - uux * 2.2, ry + uny * cw - uuy * 2.2);
      ctx.lineTo(rx + unx * cw + uux * 2.0, ry + uny * cw + uuy * 2.0);
      ctx.lineTo(rx - unx * cw + uux * 2.0, ry - uny * cw + uuy * 2.0);
      ctx.lineTo(rx - unx * cw - uux * 2.2, ry - uny * cw - uuy * 2.2);
      ctx.closePath();
      ctx.fillStyle = rolledCuff;
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (armorElbow) {
      // Segmented mechanical / armored elbow cap
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(elbowTipX - eox * 2.0, elbowTipY - eoy * 2.0, 3.2 * bulk, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // 3. SCULPTED DELTOID SHOULDER CAP (on near arm)
    if (cfg.drawDeltoid) {
      ctx.beginPath();
      ctx.ellipse(sx, sy, hwSh * 1.16, hwSh * 1.32, Math.atan2(udy, udx) - 0.18, 0, TAU);
      ctx.fillStyle = upperBase;
      ctx.fill();
      if (upperHi) {
        ctx.fillStyle = upperHi;
        ctx.beginPath();
        ctx.ellipse(sx + 1.5, sy - 2.0, hwSh * 0.56, hwSh * 0.65, -0.2, 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.arc(sx, sy, hwSh * 1.18, Math.PI * 0.72, Math.PI * 2.08);
      ctx.stroke();
    }
  }

  // Sculpted arcade sneaker / combat boot with curved heel counter, recessed arch sole, upturned toe box & pitch!
  // Anchor (x, y) is the ground contact point below the ankle; footAngle > 0 lifts the heel onto the ball of the foot!
  function drawArcadeBoot(ctx, x, y, w, h, base, accent, dir, footAngle, isAir) {
    const hi = shade(base, 0.34);
    const sh = shade(base, -0.38);
    const d = dir || 1;
    const ang = footAngle || 0;
    const soleColor = accent === '#ffffff' ? '#f8fafc' : '#e2e8f0';

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(d, 1);

    // Subtle per-foot ground contact shadow when planted or pushing off
    if (!isAir) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
      ctx.beginPath();
      ctx.ellipse(ang > 0.12 ? w * 0.32 : w * 0.12, 0.8, ang > 0.12 ? w * 0.36 : w * 0.54, 2.6, 0, 0, TAU);
      ctx.fill();
    }

    // Pivot cleanly around ball of foot when pushing off heel (ang > 0) or around heel on heel-strike (ang < 0)
    if (ang) {
      const px = ang > 0 ? w * 0.40 : -w * 0.28;
      ctx.translate(px, 0);
      ctx.rotate(ang);
      ctx.translate(-px, 0);
    }

    // 1. Sculpted shoe upper (rounded Achilles heel cup -> sloped instep/tongue -> curved upturned athletic toe box!)
    ctx.beginPath();
    ctx.moveTo(-w * 0.24, -h); // back of slim ankle collar
    ctx.lineTo(w * 0.14, -h);  // front tongue collar
    ctx.quadraticCurveTo(w * 0.30, -h * 0.56, w * 0.56, -h * 0.42); // sloped vamp
    ctx.bezierCurveTo(w * 0.72, -h * 0.34, w * 0.76, -h * 0.14, w * 0.68, -2.0); // rounded toe cap with slight toe spring
    ctx.quadraticCurveTo(w * 0.42, -1.0, w * 0.16, -2.2); // forefoot -> midfoot arch rise
    ctx.quadraticCurveTo(-w * 0.08, -2.8, -w * 0.38, -1.6); // recessed arch -> heel block
    ctx.quadraticCurveTo(-w * 0.46, -h * 0.48, -w * 0.24, -h); // curved Achilles heel counter!
    ctx.closePath();
    ctx.fillStyle = base;
    ctx.fill();

    // Heel counter shadow + toe box highlight
    ctx.save();
    ctx.clip();
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.ellipse(-w * 0.28, -h * 0.42, w * 0.22, h * 0.58, 0.18, 0, TAU);
    ctx.fill();
    ctx.fillStyle = hi;
    ctx.beginPath();
    ctx.ellipse(w * 0.36, -h * 0.36, w * 0.22, h * 0.18, 0.28, 0, TAU);
    ctx.fill();
    // Contrasting rubber toe cap curve
    ctx.fillStyle = soleColor;
    ctx.beginPath();
    ctx.ellipse(w * 0.64, -h * 0.22, w * 0.14, h * 0.22, 0.15, 0, TAU);
    ctx.fill();
    ctx.restore();

    // 2. Sculpted arched midsole + curved rubber outsole (ZERO boxy fillRect!)
    ctx.beginPath();
    ctx.moveTo(-w * 0.38, -2.8);
    ctx.quadraticCurveTo(-w * 0.08, -3.4, w * 0.16, -2.8);
    ctx.quadraticCurveTo(w * 0.45, -2.2, w * 0.69, -2.8);
    ctx.quadraticCurveTo(w * 0.72, -1.0, w * 0.63, -0.3); // subtle upturned toe spring!
    ctx.lineTo(w * 0.20, 0);   // grounded ball of foot
    ctx.quadraticCurveTo(w * 0.04, -1.5, -w * 0.10, 0);   // sculpted midfoot arch gap!
    ctx.lineTo(-w * 0.36, 0);  // grounded heel pad
    ctx.quadraticCurveTo(-w * 0.42, -1.2, -w * 0.38, -2.8);
    ctx.closePath();
    ctx.fillStyle = soleColor;
    ctx.fill();

    // Dark outsole tread line following heel -> arch -> forefoot curve
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-w * 0.36, -0.3);
    ctx.lineTo(-w * 0.10, -0.3);
    ctx.quadraticCurveTo(w * 0.04, -1.6, w * 0.20, -0.3);
    ctx.lineTo(w * 0.62, -0.4);
    ctx.quadraticCurveTo(w * 0.68, -0.8, w * 0.70, -1.6);
    ctx.stroke();

    // Padded ankle collar cuff + sporty side stripe + laces
    if (accent) {
      ctx.beginPath();
      ctx.moveTo(-w * 0.24, -h + 0.5);
      ctx.lineTo(w * 0.14, -h + 0.5);
      ctx.lineTo(w * 0.10, -h + 3.0);
      ctx.lineTo(-w * 0.27, -h + 3.0);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
    }
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(w * 0.12, -h * 0.76); ctx.lineTo(w * 0.27, -h * 0.66);
    ctx.moveTo(w * 0.20, -h * 0.58); ctx.lineTo(w * 0.36, -h * 0.50);
    ctx.stroke();

    // Crisp outer shoe silhouette outline
    ctx.beginPath();
    ctx.moveTo(-w * 0.24, -h);
    ctx.lineTo(w * 0.14, -h);
    ctx.quadraticCurveTo(w * 0.30, -h * 0.56, w * 0.56, -h * 0.42);
    ctx.bezierCurveTo(w * 0.72, -h * 0.34, w * 0.76, -h * 0.14, w * 0.63, -0.3);
    ctx.lineTo(w * 0.20, 0);
    ctx.quadraticCurveTo(w * 0.04, -1.5, -w * 0.10, 0);
    ctx.lineTo(-w * 0.36, 0);
    ctx.quadraticCurveTo(-w * 0.46, -h * 0.44, -w * 0.24, -h);
    ctx.closePath();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.85;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.restore();
  }

  // Sculpted 5-fingered brawler fist/glove anchored cleanly on a slim wrist
  function drawArcadeFist(ctx, x, y, r, col, wrapCol, angle) {
    ctx.save();
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    const hi = shade(col, 0.32);
    const sh = shade(col, -0.36);

    // Tapered wrist wrap/tape cuff framing the narrow wrist before the glove
    if (wrapCol) {
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(-r * 1.18, -r * 0.54, r * 0.62, r * 1.08, 1.5) : ctx.rect(-r * 1.18, -r * 0.54, r * 0.62, r * 1.08);
      ctx.fillStyle = wrapCol;
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Sculpted fist polygon (angled knuckle ridge + curved palm back)
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, -r * 0.78);
    ctx.lineTo(r * 0.76, -r * 0.86);
    ctx.quadraticCurveTo(r * 1.16, -r * 0.25, r * 0.94, r * 0.76);
    ctx.quadraticCurveTo(r * 0.10, r * 1.02, -r * 0.62, r * 0.72);
    ctx.quadraticCurveTo(-r * 0.86, 0, -r * 0.62, -r * 0.78);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();

    // Top knuckle ridge highlight + palm core shadow
    ctx.fillStyle = hi;
    ctx.fillRect(-r * 0.22, -r * 0.72, r * 0.90, r * 0.38);
    ctx.fillStyle = sh;
    ctx.fillRect(-r * 0.48, r * 0.22, r * 1.24, r * 0.44);

    // Curled finger divider ticks
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(r * 0.22, -r * 0.12); ctx.lineTo(r * 0.90, -r * 0.12);
    ctx.moveTo(r * 0.26, r * 0.32);  ctx.lineTo(r * 0.86, r * 0.32);
    ctx.stroke();

    // Overlapping thumb fold across front
    ctx.beginPath();
    ctx.ellipse(-r * 0.04, r * 0.28, r * 0.56, r * 0.31, -0.22, 0, TAU);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Outer fist outline
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, -r * 0.78);
    ctx.lineTo(r * 0.76, -r * 0.86);
    ctx.quadraticCurveTo(r * 1.16, -r * 0.25, r * 0.94, r * 0.76);
    ctx.quadraticCurveTo(r * 0.10, r * 1.02, -r * 0.62, r * 0.72);
    ctx.quadraticCurveTo(-r * 0.86, 0, -r * 0.62, -r * 0.78);
    ctx.closePath();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.85;
    ctx.stroke();

    ctx.restore();
  }

  /* ---------- Archetype Resolver (5 Heroes + 14+ Enemies + All Bosses) ---------- */
  function resolveArch(pal, opts) {
    if (opts.heroId) return opts.heroId;
    if (opts.enemyType) {
      const t = opts.enemyType;
      if (t === 'boss_vice' || t === 'boss_slisa') return 'boss_vice';
      if (t === 'boss_conductor') return 'boss_conductor';
      if (t === 'boss_fessenden') return 'boss_fessenden';
      if (t === 'boss_ironjaw') return 'boss_ironjaw';
      if (t === 'boss_crusher') return 'boss_crusher';
      if (t === 'boss_warden') return 'boss_warden';
      if (t === 'boss_rival') return opts.rivalHeroId || 'rook';
      return t;
    }
    if (opts.isBoss) {
      if (opts.isFlamer) return 'boss_conductor';
      if (opts.isRival) return 'rook';
      return 'boss_vice';
    }
    if (opts.isPhalanx) return 'phalanx';
    if (opts.isShield) return 'shielder';
    if (opts.isSummoner) return 'summoner';
    if (opts.isMedic) return 'medic';
    if (opts.isKnife) return 'knifer';
    if (opts.isFlamer) return 'grenadier';
    if (opts.isHero) {
      if (pal && pal.cap) return 'rook';
      if (pal && pal.accent === '#22d3ee' && pal.jacket === '#0f172a') return 'cyber';
      if (pal && pal.jacket === '#b91c1c') return 'jack';
      if (pal && pal.jacket === '#0ea5e9') return 'hanna';
      if (pal && pal.jacket === '#15803d') return 'kai';
      return 'rook';
    }
    return 'punk';
  }

  // True 5.5–6 Head Heroic CPS-1 Proportions (ZERO chibi / bobblehead / stick figures!)
  function getProportions(arch) {
    switch (arch) {
      // 5 Playable Heroes (106–114px tall, headR 9.0–9.6 => ~5.7 heads tall!)
      case 'jack':
        return { shW: 40, waistW: 26, hipW: 28, torsoH: 39, legLen: 49, neckH: 5.5, headR: 9.5, bulk: 1.18, boss: false };
      case 'hanna':
        return { shW: 28, waistW: 17, hipW: 23, torsoH: 34, legLen: 50, neckH: 5.5, headR: 9.0, bulk: 0.90, boss: false };
      case 'cyber':
        return { shW: 38, waistW: 23, hipW: 25, torsoH: 38, legLen: 50, neckH: 5.5, headR: 9.4, bulk: 1.08, boss: false };
      case 'kai':
        return { shW: 33, waistW: 21, hipW: 24, torsoH: 36, legLen: 49, neckH: 5.5, headR: 9.2, bulk: 1.00, boss: false };
      case 'rook':
        return { shW: 35, waistW: 21, hipW: 24, torsoH: 37, legLen: 49, neckH: 5.5, headR: 9.2, bulk: 1.04, boss: false };
      // Heavy Enemies (114–120px)
      case 'brawler':
      case 'brute':
        return { shW: 42, waistW: 28, hipW: 30, torsoH: 41, legLen: 50, neckH: 5.0, headR: 9.5, bulk: 1.24, boss: false };
      case 'shielder':
      case 'phalanx':
      case 'commander':
        return { shW: 39, waistW: 26, hipW: 28, torsoH: 39, legLen: 49, neckH: 5.0, headR: 9.4, bulk: 1.14, boss: false };
      case 'grenadier':
      case 'bomber':
        return { shW: 37, waistW: 25, hipW: 27, torsoH: 38, legLen: 48, neckH: 5.0, headR: 9.3, bulk: 1.10, boss: false };
      // Agile Adult Enemies (102–107px — never tiny chibi!)
      case 'knifer':
      case 'ninja':
      case 'assassin':
        return { shW: 31, waistW: 20, hipW: 22, torsoH: 35, legLen: 48, neckH: 5.2, headR: 8.9, bulk: 0.94, boss: false };
      case 'summoner':
      case 'medic':
      case 'gunner':
      case 'sniper':
      case 'trapper':
      case 'counterfighter':
        return { shW: 33, waistW: 21, hipW: 24, torsoH: 36, legLen: 48, neckH: 5.2, headR: 9.0, bulk: 0.98, boss: false };
      // Towering Main Bosses (124–138px!)
      case 'boss_vice':
      case 'boss_ironjaw':
        return { shW: 50, waistW: 34, hipW: 35, torsoH: 46, legLen: 53, neckH: 6.0, headR: 10.6, bulk: 1.38, boss: true };
      case 'boss_conductor':
      case 'boss_crusher':
        return { shW: 52, waistW: 36, hipW: 36, torsoH: 47, legLen: 52, neckH: 5.5, headR: 10.8, bulk: 1.42, boss: true };
      case 'boss_warden':
        return { shW: 44, waistW: 28, hipW: 30, torsoH: 43, legLen: 54, neckH: 6.0, headR: 10.2, bulk: 1.24, boss: true };
      case 'boss_fessenden':
        return { shW: 42, waistW: 28, hipW: 30, torsoH: 42, legLen: 52, neckH: 6.0, headR: 10.4, bulk: 1.22, boss: true };
      default: // punk / standard street fighter
        return { shW: 34, waistW: 22, hipW: 24, torsoH: 36, legLen: 48, neckH: 5.2, headR: 9.1, bulk: 1.00, boss: false };
    }
  }

  /* ---------- Sculpted 3/4 Heroic Arcade Head + Neck & Trapezius ---------- */
  function drawArcadeHead(ctx, hx, hy, r, arch, pal, opts, mood, t) {
    const f = opts.flash > 0 ? '#ffffff' : null;
    const skin = f || pal.skin || '#f6c39c';
    const skinHi = f || shade(skin, 0.24);
    const skinSh = f || shade(skin, -0.26);
    const hair = f || pal.hair || '#1e1b4b';
    const hairHi = f || shade(hair, 0.34);
    const accent = f || pal.accent || '#38bdf8';

    ctx.save();
    ctx.translate(hx, hy);

    // Sculpted 3/4 Cranium -> Brow -> Cheek -> Jawline -> Chin (ZERO square box heads!)
    ctx.beginPath();
    ctx.moveTo(-r * 0.82, -r * 0.32);
    ctx.bezierCurveTo(-r * 0.88, -r * 1.08, r * 0.62, -r * 1.15, r * 0.88, -r * 0.36);
    // Slight brow ridge & cheekbone contour
    ctx.quadraticCurveTo(r * 1.02, -r * 0.05, r * 0.90, r * 0.28);
    // Tapered athletic jawline & chiseled chin
    ctx.quadraticCurveTo(r * 0.78, r * 0.86, r * 0.22, r * 1.02);
    ctx.quadraticCurveTo(-r * 0.35, r * 0.98, -r * 0.72, r * 0.52);
    ctx.quadraticCurveTo(-r * 0.90, r * 0.12, -r * 0.82, -r * 0.32);
    ctx.closePath();
    ctx.fillStyle = skin;
    ctx.fill();

    // Directional cel-shading along back cheek & under-jaw
    ctx.save();
    ctx.clip();
    ctx.fillStyle = skinSh;
    ctx.beginPath();
    ctx.moveTo(-r * 0.95, -r * 0.8);
    ctx.lineTo(-r * 0.22, -r * 0.5);
    ctx.quadraticCurveTo(-r * 0.32, r * 0.32, r * 0.12, r * 0.82);
    ctx.lineTo(r * 0.6, r * 1.05);
    ctx.lineTo(-r * 0.95, r * 1.1);
    ctx.closePath();
    ctx.fill();
    // Cheekbone & forehead specular highlight
    ctx.fillStyle = skinHi;
    ctx.beginPath();
    ctx.ellipse(r * 0.36, -r * 0.32, r * 0.30, r * 0.20, -0.2, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(r * 0.42, r * 0.16, r * 0.24, r * 0.14, 0.15, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Head outline
    ctx.beginPath();
    ctx.moveTo(-r * 0.82, -r * 0.32);
    ctx.bezierCurveTo(-r * 0.88, -r * 1.08, r * 0.62, -r * 1.15, r * 0.88, -r * 0.36);
    ctx.quadraticCurveTo(r * 1.02, -r * 0.05, r * 0.90, r * 0.28);
    ctx.quadraticCurveTo(r * 0.78, r * 0.86, r * 0.22, r * 1.02);
    ctx.quadraticCurveTo(-r * 0.35, r * 0.98, -r * 0.72, r * 0.52);
    ctx.quadraticCurveTo(-r * 0.90, r * 0.12, -r * 0.82, -r * 0.32);
    ctx.closePath();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.9;
    ctx.stroke();

    // Sculpted ear with inner concha shadow
    ctx.fillStyle = skinSh;
    ctx.beginPath();
    ctx.ellipse(-r * 0.76, r * 0.06, r * 0.22, r * 0.32, -0.15, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Special Helmeted / Masked Heads
    if (arch === 'cyber') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.88, -r * 0.28);
      ctx.bezierCurveTo(-r * 0.94, -r * 1.12, r * 0.72, -r * 1.18, r * 0.96, -r * 0.28);
      ctx.lineTo(r * 0.84, r * 0.86);
      ctx.lineTo(r * 0.18, r * 1.04);
      ctx.lineTo(-r * 0.72, r * 0.68);
      ctx.closePath();
      ctx.fillStyle = f || '#94a3b8';
      ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
      // Back chrome shade
      poly(ctx, [[-r * 0.84, -r * 0.3], [-r * 0.25, -r * 0.92], [-r * 0.22, r * 0.78], [-r * 0.68, r * 0.64]], f || '#475569', false);
      // Curved glowing cyan wrap-around optic visor
      ctx.beginPath();
      ctx.moveTo(-r * 0.15, -r * 0.36);
      ctx.quadraticCurveTo(r * 0.48, -r * 0.44, r * 1.04, -r * 0.22);
      ctx.lineTo(r * 0.96, r * 0.14);
      ctx.quadraticCurveTo(r * 0.42, r * 0.08, -r * 0.18, r * 0.06);
      ctx.closePath();
      ctx.fillStyle = f || '#0ea5e9'; ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#e0f2fe'; ctx.fillRect(r * 0.18, -r * 0.28, r * 0.56, r * 0.16);
      // Sculpted helmet crest fin
      poly(ctx, [[-r * 0.48, -r * 0.90], [r * 0.28, -r * 1.48], [r * 0.76, -r * 0.86]], accent, OUT, 1.8);
      // Chin respirator grille
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(r * 0.14, r * 0.42, r * 0.54, 1.8);
      ctx.fillRect(r * 0.20, r * 0.66, r * 0.42, 1.8);
      ctx.restore();
      return;
    }

    if (arch === 'shielder' || arch === 'phalanx' || arch === 'boss_warden') {
      const helmCol = f || (arch === 'boss_warden' ? '#0c4a6e' : arch === 'phalanx' ? '#1e3a8a' : '#334155');
      ctx.beginPath();
      ctx.moveTo(-r * 0.96, r * 0.22);
      ctx.bezierCurveTo(-r * 1.04, -r * 1.12, r * 0.78, -r * 1.16, r * 1.04, -r * 0.22);
      ctx.lineTo(r * 0.96, r * 0.36);
      ctx.lineTo(-r * 0.92, r * 0.38);
      ctx.closePath();
      ctx.fillStyle = helmCol; ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
      // Ballistic wrap visor
      srect(ctx, -r * 0.10, -r * 0.42, r * 1.08, r * 0.56, f || (arch === 'boss_warden' ? '#06b6d4' : '#0f172a'), arch === 'boss_warden' ? '#ecfeff' : accent, '#020617', 1);
      if (arch === 'boss_warden') {
        // Twin Tesla antenna horns on Warden's helm!
        poly(ctx, [[-r * 0.52, -r * 0.85], [-r * 0.82, -r * 1.56], [-r * 0.22, -r * 0.98]], '#38bdf8', OUT, 1.6);
        poly(ctx, [[r * 0.24, -r * 0.88], [r * 0.54, -r * 1.58], [r * 0.62, -r * 0.84]], '#38bdf8', OUT, 1.6);
      }
      ctx.restore();
      return;
    }

    if (arch === 'summoner') {
      poly(ctx, [
        [-r * 1.08, r * 0.78], [-r * 0.98, -r * 0.95], [0, -r * 1.42],
        [r * 0.98, -r * 0.85], [r * 1.02, r * 0.75]
      ], f || '#581c87', OUT, 2);
      poly(ctx, [[-r * 0.46, -r * 0.46], [r * 0.74, -r * 0.46], [r * 0.62, r * 0.68], [-r * 0.38, r * 0.68]], '#090d16', false);
      ctx.fillStyle = '#f0abfc';
      ctx.fillRect(r * 0.04, -r * 0.16, 3.8, 2.4);
      ctx.fillRect(r * 0.46, -r * 0.16, 3.8, 2.4);
      poly(ctx, [[-r * 0.62, -r * 0.88], [-r * 1.04, -r * 1.52], [-r * 0.22, -r * 1.05]], '#fde047', OUT, 1.5);
      poly(ctx, [[r * 0.48, -r * 0.88], [r * 0.90, -r * 1.52], [r * 0.20, -r * 1.05]], '#fde047', OUT, 1.5);
      ctx.restore();
      return;
    }

    // Nose bridge & angled nostril shadow
    ctx.strokeStyle = skinSh;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(r * 0.56, -r * 0.14);
    ctx.lineTo(r * 0.72, r * 0.16);
    ctx.lineTo(r * 0.52, r * 0.22);
    ctx.stroke();

    // Refined Proportional Expressive Eyes (NOT oversized cartoon blocks!)
    const eyeY = -r * 0.14;
    const isEnraged = !!(opts.enraged || opts.bossPhase >= 2);
    if (arch === 'brawler' || arch === 'brute' || arch === 'boss_ironjaw') {
      // Sleek wrap-around shades (or Ironjaw glowing cyber-eyepatch!)
      if (arch === 'boss_ironjaw') {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.ellipse(r * 0.44, eyeY, r * 0.34, r * 0.26, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(r * 0.48, eyeY, r * 0.14, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-r * 0.75, -r * 0.52); ctx.lineTo(r * 0.75, eyeY); ctx.stroke();
      } else {
        poly(ctx, [[-r * 0.04, eyeY - 2.6], [r * 0.96, eyeY - 2.2], [r * 0.88, eyeY + 2.8], [r * 0.04, eyeY + 2.6]], '#0f172a', OUT, 1.4);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(r * 0.22, eyeY - 1.6, r * 0.46, 1.6);
      }
    } else if (arch === 'grenadier' || arch === 'bomber' || arch === 'boss_crusher') {
      // Heavy industrial blast goggles
      srect(ctx, -r * 0.05, eyeY - 3, r * 1.0, 5.8, '#facc15', '#fef9c3', '#a16207', 1);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(-r * 0.82, eyeY - 1, r * 0.78, 2.4);
    } else {
      // Crisp arcade eye (proportional 4.6×3px sclera, sharp iris, angled fierce brow)
      ctx.fillStyle = isEnraged ? '#fde047' : '#ffffff';
      ctx.fillRect(r * 0.22, eyeY - 1.3, r * 0.46, r * 0.30);
      ctx.fillStyle = isEnraged ? '#ef4444' : '#0f172a';
      ctx.fillRect(r * 0.40, eyeY - 1.1, r * 0.24, r * 0.27);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(r * 0.28, eyeY - 0.9, 1.2, 1.2);
      // Fierce brow ridge
      ctx.strokeStyle = hair === '#ffffff' ? '#334155' : hair;
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(r * 0.08, eyeY - 3.6);
      ctx.lineTo(r * 0.76, eyeY - (mood === 'hurt' ? 4.2 : 1.8));
      ctx.stroke();
      if (arch === 'gunner' || arch === 'sniper') {
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.6;
        ctx.strokeRect(r * 0.20, eyeY - 2.6, r * 0.56, r * 0.52);
      }
      if (arch === 'boss_vice') {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-r * 0.16, eyeY - 0.8, r * 0.36, 2.6);
      }
    }

    // Mouth / Jaw Stubble / Iron Jaw / Mask
    if (arch === 'knifer' || arch === 'ninja' || arch === 'assassin') {
      poly(ctx, [[-r * 0.72, r * 0.18], [r * 0.92, r * 0.16], [r * 0.76, r * 0.88], [-r * 0.52, r * 0.82]], f || (arch === 'knifer' ? '#7f1d1d' : '#111827'), OUT, 1.6);
    } else if (arch === 'boss_ironjaw') {
      // Riveted iron mandible jawplate!
      poly(ctx, [[-r * 0.42, r * 0.32], [r * 0.92, r * 0.26], [r * 0.78, r * 0.98], [-r * 0.28, r * 0.96]], '#64748b', OUT, 1.8);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(r * 0.18, r * 0.42, 2.2, 2.2); ctx.fillRect(r * 0.52, r * 0.42, 2.2, 2.2);
    } else {
      if (arch === 'jack' || arch === 'boss_vice') {
        ctx.fillStyle = 'rgba(15,23,42,0.22)';
        ctx.beginPath();
        ctx.ellipse(r * 0.32, r * 0.62, r * 0.42, r * 0.28, 0, 0, TAU);
        ctx.fill();
      }
      if (mood === 'attack' || mood === 'hurt' || isEnraged) {
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(r * 0.26, r * 0.40, r * 0.44, r * 0.34);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(r * 0.30, r * 0.42, r * 0.36, 1.5);
      } else {
        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(r * 0.24, r * 0.50);
        ctx.lineTo(r * 0.66, r * 0.45);
        ctx.stroke();
      }
    }

    // Sculpted Hair & Headgear per Archetype (Curved crowns, layered hair locks!)
    if (arch === 'rook') {
      // Dark hair side-locks under cap
      poly(ctx, [[-r * 0.92, -r * 0.45], [-r * 0.42, -r * 0.48], [-r * 0.46, r * 0.18], [-r * 0.88, r * 0.02]], hair, OUT, 1.5);
      // Curved athletic baseball cap crown
      ctx.beginPath();
      ctx.moveTo(-r * 0.96, -r * 0.34);
      ctx.bezierCurveTo(-r * 0.98, -r * 1.24, r * 0.72, -r * 1.28, r * 0.94, -r * 0.38);
      ctx.closePath();
      ctx.fillStyle = f || pal.cap || '#facc15'; ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.9; ctx.stroke();
      // Cap highlight + stitched front panel + sculpted forward brim!
      ctx.fillStyle = f || shade(pal.cap || '#facc15', 0.34);
      ctx.beginPath(); ctx.ellipse(-r * 0.08, -r * 0.86, r * 0.48, r * 0.22, -0.1, 0, TAU); ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(r * 0.22, -r * 0.84, r * 0.38, r * 0.34);
      ctx.beginPath();
      ctx.moveTo(r * 0.10, -r * 0.44);
      ctx.quadraticCurveTo(r * 0.95, -r * 0.50, r * 1.58, -r * 0.30);
      ctx.quadraticCurveTo(r * 1.15, -r * 0.12, r * 0.10, -r * 0.22);
      ctx.closePath();
      ctx.fillStyle = f || shade(pal.cap || '#facc15', -0.18); ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke();
    } else if (arch === 'jack') {
      // Sculpted garage-brawler pompadour + sideburns!
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, r * 0.04);
      ctx.bezierCurveTo(-r * 1.14, -r * 0.92, -r * 0.18, -r * 1.55, r * 0.98, -r * 1.06);
      ctx.quadraticCurveTo(r * 1.24, -r * 0.62, r * 0.72, -r * 0.42);
      ctx.lineTo(-r * 0.48, -r * 0.44);
      ctx.lineTo(-r * 0.56, r * 0.26);
      ctx.closePath();
      ctx.fillStyle = hair; ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.9; ctx.stroke();
      ctx.strokeStyle = hairHi; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(-r * 0.58, -r * 0.88); ctx.quadraticCurveTo(r * 0.12, -r * 1.16, r * 0.76, -r * 0.88); ctx.stroke();
    } else if (arch === 'hanna') {
      // Flowing auburn ponytail + layered bangs!
      const sway = Math.sin((t || 0) * 6.5) * 2.2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.78, -r * 0.52);
      ctx.bezierCurveTo(-r * 1.68, -r * 0.62 + sway * 0.4, -r * 2.05, r * 0.42 + sway, -r * 1.48, r * 1.52 + sway);
      ctx.quadraticCurveTo(-r * 1.08, r * 0.82 + sway * 0.5, -r * 0.84, r * 0.18);
      ctx.closePath();
      ctx.fillStyle = hair; ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke();
      // Crown + swept front fringe
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, -r * 0.10);
      ctx.bezierCurveTo(-r * 0.98, -r * 1.24, r * 0.72, -r * 1.26, r * 1.02, -r * 0.34);
      ctx.quadraticCurveTo(r * 0.38, -r * 0.56, -r * 0.52, -r * 0.32);
      ctx.closePath();
      ctx.fillStyle = hair; ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(-r * 0.82, -r * 0.42, 3.0, 0, TAU); ctx.fill();
    } else if (arch === 'kai') {
      // Wild spiky dino-ranger hair + headband
      poly(ctx, [
        [-r * 0.96, -r * 0.22], [-r * 1.38, -r * 0.86], [-r * 0.68, -r * 0.86],
        [-r * 0.78, -r * 1.52], [-r * 0.08, -r * 1.02], [r * 0.32, -r * 1.56],
        [r * 0.64, -r * 0.96], [r * 1.18, -r * 1.18], [r * 0.88, -r * 0.42], [-r * 0.62, -r * 0.38]
      ], hair, OUT, 1.8);
      srect(ctx, -r * 0.90, -r * 0.56, r * 1.80, 3.8, accent, '#ffffff', shade(accent, -0.3), 1);
    } else if (arch === 'punk') {
      // Layered jagged punk mohawk + shaved side fade
      ctx.fillStyle = 'rgba(15,23,42,0.22)';
      ctx.fillRect(-r * 0.74, -r * 0.46, r * 0.72, r * 0.42);
      poly(ctx, [
        [-r * 0.76, -r * 0.62], [-r * 0.96, -r * 1.56], [-r * 0.32, -r * 1.12],
        [-r * 0.06, -r * 1.72], [r * 0.28, -r * 1.14], [r * 0.68, -r * 1.52],
        [r * 0.72, -r * 0.62]
      ], f || pal.mohawk || accent, OUT, 1.8);
    } else if (arch === 'knifer' || arch === 'ninja' || arch === 'assassin') {
      // Tactical hood / forehead bandana
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, -r * 0.24);
      ctx.bezierCurveTo(-r * 0.96, -r * 1.18, r * 0.76, -r * 1.18, r * 0.94, -r * 0.28);
      ctx.closePath();
      ctx.fillStyle = f || (arch === 'knifer' ? '#991b1b' : '#111827'); ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = accent; ctx.fillRect(-r * 0.90, -r * 0.54, r * 1.80, 3.2);
    } else if (arch === 'boss_vice') {
      // Butcher headband + tall crimson crest spikes!
      srect(ctx, -r * 0.94, -r * 0.56, r * 1.88, 4.4, '#e2e8f0', '#ffffff', '#64748b', 1);
      poly(ctx, [
        [-r * 0.72, -r * 0.58], [-r * 0.64, -r * 1.54], [-r * 0.14, -r * 0.96],
        [r * 0.14, -r * 1.66], [r * 0.44, -r * 0.94], [r * 0.76, -r * 1.48], [r * 0.76, -r * 0.58]
      ], '#dc2626', OUT, 1.9);
    } else if (arch === 'boss_ironjaw') {
      // Weathered harbor captain tricorn/peaked cap with skull-anchor emblem!
      poly(ctx, [
        [-r * 1.08, -r * 0.46], [-r * 0.92, -r * 1.32], [r * 0.78, -r * 1.38], [r * 1.04, -r * 0.48]
      ], '#0f172a', OUT, 2.0);
      poly(ctx, [[r * 0.04, -r * 0.52], [r * 1.52, -r * 0.36], [r * 1.38, -r * 0.14], [-r * 0.08, -r * 0.24]], '#1e293b', OUT, 1.8);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-r * 0.86, -r * 0.66, r * 1.72, 3.2);
      ctx.fillRect(r * 0.16, -r * 1.08, 4.5, 4.5);
    } else if (arch === 'boss_crusher') {
      // Yellow reinforced quarry mining hard-hat + headlamp!
      ctx.beginPath();
      ctx.moveTo(-r * 1.06, -r * 0.34);
      ctx.bezierCurveTo(-r * 1.04, -r * 1.34, r * 0.88, -r * 1.34, r * 1.06, -r * 0.34);
      ctx.closePath();
      ctx.fillStyle = '#eab308'; ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 2.0; ctx.stroke();
      srect(ctx, r * 0.35, -r * 0.98, 7.5, 6.5, '#e2e8f0', '#ffffff', '#475569', 1);
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(r * 0.78, -r * 0.66, 3.2, 0, TAU); ctx.fill();
    } else if (arch === 'boss_conductor') {
      srect(ctx, -r * 0.96, -r * 1.24, r * 1.92, r * 0.78, '#1e293b', '#64748b', '#090d16', 1);
      srect(ctx, -r * 1.12, -r * 0.50, r * 2.26, 4.2, '#f59e0b', '#fef08a', '#92400e', 1);
    } else if (arch === 'commander') {
      poly(ctx, [[-r * 0.98, -r * 0.44], [-r * 1.12, -r * 1.18], [r * 0.92, -r * 1.26], [r * 1.06, -r * 0.44]], '#7f1d1d', OUT, 1.8);
      ctx.fillStyle = '#fde047'; ctx.fillRect(r * 0.14, -r * 0.96, 5, 4);
    } else {
      // Sculpted short hair / beret
      ctx.beginPath();
      ctx.moveTo(-r * 0.90, -r * 0.18);
      ctx.bezierCurveTo(-r * 0.94, -r * 1.16, r * 0.74, -r * 1.18, r * 0.92, -r * 0.34);
      ctx.quadraticCurveTo(r * 0.12, -r * 0.52, -r * 0.66, -r * 0.30);
      ctx.closePath();
      ctx.fillStyle = hair; ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.7; ctx.stroke();
    }

    ctx.restore();
  }

  /* ---------- Detailed Held Weapons & Riot Shield ---------- */
  function drawHeldWeapon(ctx, wx, wy, weaponId, elemColor, arch, opts, t) {
    ctx.save();
    ctx.translate(wx, wy);
    const id = weaponId || (
      arch === 'boss_vice' ? 'cleaver' :
      arch === 'boss_ironjaw' ? 'harpoon' :
      arch === 'boss_crusher' ? 'drill' :
      arch === 'boss_warden' ? 'tesla_lance' :
      arch === 'summoner' ? 'staff' :
      opts.isKnife ? 'knife' :
      opts.isFlamer ? 'flamethrower' :
      arch === 'sniper' ? 'sniper' :
      arch === 'gunner' ? 'rifle' : null
    );
    if (id === 'cleaver') {
      const hot = opts.bossPhase >= 2 || opts.enraged;
      poly(ctx, [[0, -6], [42, -16], [46, 12], [6, 10]], hot ? '#fca5a5' : '#e2e8f0', OUT, 2.2);
      poly(ctx, [[8, -4], [40, -13], [42, -5], [8, 2]], hot ? '#fef08a' : '#ffffff', false);
      ctx.fillStyle = '#090d16'; ctx.beginPath(); ctx.arc(36, -7, 3.2, 0, TAU); ctx.fill();
      srect(ctx, -10, -4, 12, 8, '#78350f', '#d97706', '#451a03', 1);
      if (hot) { ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.6; ctx.strokeRect(4, -14, 42, 26); }
    } else if (id === 'harpoon') {
      // Capt. Ironjaw's heavy barbed steel harpoon anchor!
      srect(ctx, -14, -3, 52, 6, '#475569', '#cbd5e1', '#1e293b', 1);
      poly(ctx, [[36, -12], [58, 0], [36, 12], [42, 3], [42, -3]], '#e2e8f0', OUT, 2.0);
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(-10, 0, 5, 0, TAU); ctx.stroke();
    } else if (id === 'drill') {
      // Foreman Crusher's rotary quarry drill-arm!
      srect(ctx, -8, -11, 18, 22, '#eab308', '#fef08a', '#854d0e', 1);
      poly(ctx, [[10, -12], [52, 0], [10, 12]], '#94a3b8', OUT, 2.2);
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.0;
      const spin = ((t || 0) * 24) % 8;
      for (let d = 14 + spin; d < 46; d += 8) {
        ctx.beginPath(); ctx.moveTo(d, -10 * (1 - (d - 10) / 44)); ctx.lineTo(d - 4, 10 * (1 - (d - 10) / 44)); ctx.stroke();
      }
    } else if (id === 'tesla_lance') {
      // Overload Warden's high-voltage arc halberd!
      srect(ctx, -16, -2.5, 48, 5, '#1e293b', '#64748b', '#090d16', 1);
      poly(ctx, [[30, -12], [54, 0], [30, 12], [36, 0]], '#38bdf8', OUT, 1.8);
      ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.arc(38, 0, 4.5, 0, TAU); ctx.fill();
    } else if (id === 'staff') {
      srect(ctx, -4, -34, 6, 62, '#581c87', '#c084fc', '#2e1065', 1);
      ctx.fillStyle = '#e879f9'; ctx.beginPath(); ctx.arc(-1, -38, 8, 0, TAU); ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(1, -40, 3, 0, TAU); ctx.fill();
    } else if (id === 'pipe' || id === 'bat' || id === 'env_pipe' || id === 'env_sign') {
      const col = id === 'bat' ? '#b45309' : '#94a3b8';
      srect(ctx, -2, -5, 36, 7, col, shade(col, 0.35), shade(col, -0.35), 1);
      if (id === 'env_sign') srect(ctx, 28, -14, 16, 16, '#dc2626', '#fca5a5', '#7f1d1d', 1);
    } else if (id === 'knife' || id === 'machete' || id === 'mythic_blade' || id === 'katana') {
      const len = id === 'knife' ? 20 : 38;
      poly(ctx, [[0, -3], [len, -6], [len + 6, 0], [len - 2, 4], [0, 3]], id === 'mythic_blade' ? '#38bdf8' : '#e2e8f0', OUT, 1.8);
      srect(ctx, -8, -3, 9, 6, '#1f2937', '#64748b', '#090d16', 1);
    } else if (id === 'flamethrower' || id === 'shotgun' || id === 'rifle' || id === 'sniper' || id === 'bazooka' || id === 'mythic_cannon') {
      const len = id === 'sniper' ? 44 : id === 'bazooka' || id === 'mythic_cannon' ? 40 : 32;
      const bodyC = id === 'flamethrower' ? '#ea580c' : id === 'mythic_cannon' ? '#7c3aed' : '#334155';
      srect(ctx, -6, -6, len, 10, bodyC, shade(bodyC, 0.32), '#090d16', 1);
      srect(ctx, 4, 3, 7, 7, '#0f172a', '#475569', '#020617', 1);
      if (id === 'sniper') srect(ctx, 6, -11, 16, 4, '#0f172a', '#ef4444', '#020617', 1);
    } else if (id === 'broken_shield') {
      poly(ctx, [[-4, -14], [14, -10], [10, 14], [-6, 10]], '#38bdf8', OUT, 2);
    }
    if (elemColor) {
      ctx.strokeStyle = elemColor;
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.78;
      ctx.beginPath(); ctx.arc(16, 0, 14, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function drawRiotShield(ctx, sx, sy, isPhalanx, broken, flash) {
    ctx.save();
    ctx.translate(sx, sy);
    const col = flash > 0 ? '#ffffff' : isPhalanx ? '#0284c7' : '#334155';
    poly(ctx, [[-6, -34], [11, -30], [14, 24], [-4, 28], [-9, 18]], col, OUT, 2.2);
    if (!broken) {
      srect(ctx, -2, -22, 10, 12, '#bae6fd', '#ffffff', '#0369a1', 1);
      ctx.fillStyle = isPhalanx ? '#fde047' : '#94a3b8';
      ctx.fillRect(-3, -2, 12, 4);
      ctx.fillRect(-3, 12, 12, 4);
    }
    ctx.restore();
  }

  /* ---------- Core Sculpted Fighter Draw (Called Directly OR Into Pose-Frame Cache) ---------- */
  function renderArcadeFighterCore(ctx, pal, o, arch, pr, qAnim, qTime, light) {
    const state = o.state || 'idle';
    const f = o.flash > 0 ? '#ffffff' : null;
    const skin = f || pal.skin || '#f6c39c';
    const skinHi = f || shade(skin, 0.24);
    const skinSh = f || shade(skin, -0.26);
    const jacket = f || pal.jacket || pal.shirt || '#eab308';
    const jacketHi = f || pal.jacketLight || shade(jacket, 0.28);
    const jacketSh = f || pal.jacketDark || shade(jacket, -0.32);
    const shirt = f || pal.shirt || '#f8fafc';
    const shirtSh = f || shade(shirt, -0.22);
    const pants = f || pal.pants || '#1d4ed8';
    const pantsHi = f || shade(pants, 0.24);
    const pantsSh = f || shade(pants, -0.34);
    const boots = f || pal.boots || '#1f2937';
    const accent = f || pal.accent || '#38bdf8';
    const lDir = light.dir;
    const isEnraged = !!(o.enraged || o.bossPhase >= 2);
    const q = (V14.perf && V14.perf.tier) || 'high';

    // Knockdown / Thrown / Push-up Get-up poses (with connected anatomical knees & elbows!)
    if (state === 'down' || state === 'dead' || state === 'thrown') {
      const bootW = 16.5 * pr.bulk;
      if (state === 'down' && o.stateT != null && o.stateT < 0.22 && o.stateT > 0) {
        ctx.save();
        drawAnatomicalLeg(ctx, -18, -22, -9, -15, -6, -6, { bulk: pr.bulk, thighBase: shade(pants, -0.16), thighHi: pants, thighSh: pantsSh, isFront: false });
        drawAnatomicalLeg(ctx, 2, -22, 13, -15, 14, -6, { bulk: pr.bulk, thighBase: pants, thighHi: pantsHi, thighSh: pantsSh, isFront: true });
        drawArcadeBoot(ctx, -6, 0, bootW, 8.2, shade(boots, -0.14), accent, 1, 0.2, false);
        drawArcadeBoot(ctx, 14, 0, bootW, 8.2, boots, accent, 1, 0, false);
        poly(ctx, [[-16, -48], [13, -50], [11, -18], [-14, -16]], jacket, OUT, 2);
        drawAnatomicalArm(ctx, 9, -44, 18, -24, 19, -6, { bulk: pr.bulk, upperBase: jacket, upperHi: jacketHi, upperSh: jacketSh, foreBase: skin, foreHi: skinHi, foreSh: skinSh, rolledCuff: jacketHi, drawDeltoid: true });
        drawArcadeFist(ctx, 19, -3, 5.2 * pr.bulk, skin, accent, Math.PI * 0.5);
        drawArcadeHead(ctx, 7, -59, pr.headR, arch, pal, o, 'hurt', qTime);
        ctx.restore();
        return;
      }
      ctx.save();
      ctx.translate(0, state === 'thrown' ? -38 : -14);
      ctx.rotate(state === 'thrown' ? qAnim * 0.85 : -Math.PI * 0.48);
      drawAnatomicalLeg(ctx, -6, -2, -3, 17, -8, 34, { bulk: pr.bulk, thighBase: shade(pants, -0.16), thighHi: pants, thighSh: pantsSh, isFront: false });
      drawAnatomicalLeg(ctx, 6, -2, 12, 16, 10, 32, { bulk: pr.bulk, thighBase: pants, thighHi: pantsHi, thighSh: pantsSh, isFront: true });
      drawArcadeBoot(ctx, -8, 39, bootW, 8.0, shade(boots, -0.14), accent, 1, 0.3, true);
      drawArcadeBoot(ctx, 10, 37, bootW, 8.0, boots, accent, 1, 0.2, true);
      poly(ctx, [[-16, -40], [16, -40], [12, -2], [-12, -2]], jacket, OUT, 2);
      ctx.fillStyle = shirt; ctx.fillRect(-5, -38, 10, 30);
      drawAnatomicalArm(ctx, -14, -35, -22, -22, -25, -10, { bulk: pr.bulk, upperBase: jacket, upperHi: jacketHi, upperSh: jacketSh, foreBase: skin, foreHi: skinHi, foreSh: skinSh, drawDeltoid: false });
      drawAnatomicalArm(ctx, 14, -35, 22, -21, 20, -8, { bulk: pr.bulk, upperBase: jacket, upperHi: jacketHi, upperSh: jacketSh, foreBase: skin, foreHi: skinHi, foreSh: skinSh, drawDeltoid: true });
      drawArcadeHead(ctx, 0, -52, pr.headR, arch, pal, o, 'hurt', qTime);
      ctx.restore();
      return;
    }

    if (state === 'techRoll') {
      ctx.save();
      ctx.translate(0, -32);
      ctx.rotate(qTime * 22);
      ctx.fillStyle = jacket; ctx.beginPath(); ctx.arc(0, 0, 23, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3; ctx.stroke();
      srect(ctx, -15, -7, 30, 14, accent, '#ffffff', shade(accent, -0.3), 1);
      ctx.restore();
      return;
    }

    // ---------- ATHLETIC HEROIC POSE KINEMATICS (2-Bone IK + Real Weight Shift!) ----------
    const isMoving = state === 'walk' || state === 'dash' || state === 'approach' || state === 'tackle';
    const isDash = state === 'dash' || state === 'tackle' || state === 'dashAttack';
    const attacking = state === 'attack' || state === 'heavy' || state === 'backAttack' || state === 'dashAttack' ||
      state === 'jumpKick' || state === 'special' || state === 'charge' || state === 'uppercut' ||
      state === 'tackle' || state === 'sweep' || state === 'divekick' || state === 'reversal';
    const isTaunt = state === 'taunt' || state === 'victory';
    const isHurt = state === 'hurt';
    const isBlock = state === 'block';
    const isHighKick = attacking && (o.comboStep === 4 || state === 'backAttack');
    const isKneeStrike = attacking && o.comboStep === 3 && arch === 'rook';
    const isLungeStrike = attacking && !isHighKick && !isKneeStrike && state !== 'jumpKick' && state !== 'divekick' && state !== 'sweep';

    const gaitFreq = isDash ? 1.0 : 1.0;
    const gaitPhase = isMoving ? qAnim * gaitFreq : 0;
    const stride = isMoving ? Math.sin(gaitPhase) : 0;
    const breath = isMoving ? Math.abs(Math.cos(gaitPhase)) * (isDash ? 3.8 : 2.6) : Math.sin(qAnim) * 1.7;
    const guardBob = isMoving ? 0 : Math.sin(qAnim) * 1.9;

    // Distinct athletic stance depth per archetype (upright Capcom brawler crouch — natural knee flex, NOT kneeling!)
    const baseCrouch = (arch === 'jack' || arch === 'brawler' || arch === 'brute' || pr.boss) ? 4.8
      : (arch === 'kai' || arch === 'knifer' || arch === 'ninja' || arch === 'assassin') ? 4.4
      : 3.8;
    const stanceDrop = state === 'sweep' ? 23 : isDash ? baseCrouch + 3.4 : isLungeStrike ? baseCrouch + 2.8 : isBlock ? baseCrouch + 1.5 : baseCrouch;
    const lean = isDash ? 11 : isHurt ? -7 : isLungeStrike ? 9.5 : isHighKick ? -6 : state === 'sweep' ? 5 : (arch === 'knifer' || arch === 'kai' ? 4.0 : 2.8);

    const hipY = -(pr.legLen - stanceDrop) - breath;
    const shY = hipY - pr.torsoH;
    const torsoX = lean * 0.58 + (isLungeStrike ? 6.0 : 0);

    // Special / Reversal wind-vortex rings
    if (state === 'special' || state === 'reversal') {
      ctx.save();
      ctx.strokeStyle = state === 'reversal' ? '#38bdf8' : accent;
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.ellipse(0, -58, 72, 22, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(0, -42, 54, 15, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }

    // Flowing scarf / bandana / commander capelet (behind torso!)
    if (arch === 'rook' || arch === 'kai' || arch === 'ninja' || arch === 'assassin' || arch === 'commander') {
      const wave1 = Math.sin(qTime * 10 + qAnim * 0.4) * 4;
      const wave2 = Math.cos(qTime * 8 + qAnim * 0.5) * 5;
      const tailCol = arch === 'commander' ? '#dc2626' : arch === 'ninja' || arch === 'assassin' ? '#ef4444' : accent;
      const tailLen = arch === 'commander' ? 44 : isDash ? 38 : 28;
      ctx.beginPath();
      ctx.moveTo(torsoX - 8, shY + 1);
      ctx.quadraticCurveTo(torsoX - 10 - tailLen * 0.5, shY + 4 + wave1, torsoX - 12 - tailLen, shY + 13 + wave2);
      ctx.lineTo(torsoX - 9 - tailLen * 0.86, shY + (arch === 'commander' ? 30 : 20) + wave2);
      ctx.quadraticCurveTo(torsoX - 10 - tailLen * 0.42, shY + 13 + wave1, torsoX - 7, shY + (arch === 'commander' ? 19 : 10));
      ctx.closePath();
      ctx.fillStyle = tailCol; ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.7; ctx.stroke();
    }

    // Back-slung gear (fuel tank, bio-pack, scabbard, Warden Tesla pack)
    if (arch === 'grenadier' || arch === 'bomber' || o.isFlamer) {
      srect(ctx, torsoX - pr.shW * 0.62 - 9, shY + 3, 13, 28, '#ea580c', '#fdba74', '#9a3412', lDir);
      srect(ctx, torsoX - pr.shW * 0.62 - 7, shY - 3, 9, 6, '#cbd5e1', '#ffffff', '#475569', lDir);
    } else if (arch === 'medic') {
      srect(ctx, torsoX - pr.shW * 0.60 - 7, shY + 5, 11, 24, '#0f766e', '#5eead4', '#042f2e', lDir);
    } else if (arch === 'boss_warden') {
      srect(ctx, torsoX - pr.shW * 0.62 - 10, shY - 6, 14, 34, '#0e7490', '#67e8f9', '#083344', lDir);
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(torsoX - pr.shW * 0.62 - 3, shY - 9, 5, 0, TAU); ctx.fill();
    } else if (arch === 'ninja' || arch === 'assassin') {
      ctx.save();
      ctx.translate(torsoX - 7, shY + 9);
      ctx.rotate(-0.62);
      srect(ctx, -3, -30, 6, 48, '#1e293b', '#64748b', '#090d16', 1);
      ctx.restore();
    }

    // ---------- ARM STYLING & 2-BONE IK LEAD (FAR) ARM ----------
    const bareArms = arch === 'punk' || arch === 'brawler' || arch === 'brute' || arch === 'kai' || arch === 'boss_vice';
    const rolledSleeves = arch === 'rook' || arch === 'jack' || arch === 'hanna' || arch === 'boss_ironjaw' || arch === 'boss_conductor';
    const armoredArms = arch === 'cyber' || arch === 'shielder' || arch === 'phalanx' || arch === 'boss_warden' || arch === 'boss_crusher';
    const armCol = bareArms ? skin : jacket;
    const armHi = bareArms ? skinHi : jacketHi;
    const armSh = bareArms ? skinSh : jacketSh;
    const forearmCol = (bareArms || rolledSleeves) ? skin : jacket;
    const forearmHi = (bareArms || rolledSleeves) ? skinHi : jacketHi;
    const forearmSh = (bareArms || rolledSleeves) ? skinSh : jacketSh;
    const cuffCol = rolledSleeves ? (arch === 'rook' || arch === 'jack' ? jacketHi : shade(jacket, 0.18)) : null;

    const armU = 18.8 * pr.bulk;
    const armF = 18.0 * pr.bulk;
    const bShX = torsoX + pr.shW * 0.34;
    const bShY = shY + 6.5;

    // Lead guard hand target (athletic raised guard, natural walk pump, or jab/cross extension!)
    let bHandX = bShX + 18.5 + (isMoving ? -stride * (isDash ? 15 : 11) : 0);
    let bHandY = bShY + 6.0 + guardBob + (isMoving ? Math.abs(stride) * 3.5 : 0);
    if (isBlock) {
      bHandX = torsoX + 20; bHandY = shY + 1;
    } else if (isTaunt) {
      bHandX = bShX + 15; bHandY = bShY - 24;
    } else if (attacking && o.comboStep === 2) {
      bHandX = bShX + 36 * pr.bulk; bHandY = shY + 4;
    } else if (isLungeStrike) {
      // Counter-rotation: far guard hand pulls back tightly while near fist drives forward!
      bHandX = bShX + 4; bHandY = shY + 15;
    } else if (isHighKick) {
      bHandX = bShX - 9; bHandY = shY + 12;
    }
    const bArmIK = solveTwoBoneIK(bShX, bShY, bHandX, bHandY, armU, armF, 1);

    drawAnatomicalArm(ctx, bShX, bShY, bArmIK.jx, bArmIK.jy, bArmIK.ex, bArmIK.ey, {
      bulk: pr.bulk * 0.96,
      upperBase: shade(armCol, -0.16), upperHi: armCol, upperSh: armSh,
      foreBase: shade(forearmCol, -0.15), foreHi: forearmCol, foreSh: forearmSh,
      rolledCuff: cuffCol ? shade(cuffCol, -0.14) : null,
      armorElbow: armoredArms,
      drawDeltoid: false
    });
    const bFistCol = arch === 'rook' ? '#dc2626' : arch === 'cyber' ? '#0ea5e9' : arch === 'hanna' ? '#1e293b' : arch === 'jack' ? '#7f1d1d' : skin;
    drawArcadeFist(ctx, bArmIK.ex, bArmIK.ey, 5.2 * pr.bulk, bFistCol, arch === 'rook' || arch === 'jack' ? '#f8fafc' : accent, Math.atan2(bArmIK.ey - bArmIK.jy, bArmIK.ex - bArmIK.jx));

    // ---------- 2-BONE IK ANATOMICAL LEGS & SCULPTED FEET ----------
    // Exact hip-joint-to-ankle bone calibration (eliminates kneeling/deep-squat distortion!)
    const bootH = arch === 'hanna' ? 12.0 : 8.4;
    const legSpan = Math.max(32, pr.legLen - bootH - 1.0);
    const L1 = legSpan * 0.515; // thigh (hip -> knee)
    const L2 = legSpan * 0.485; // shin (knee -> ankle)
    const bootWBack = 16.5 * pr.bulk;
    const bootWFront = 17.5 * pr.bulk;
    const bHipX = torsoX - pr.hipW * 0.23;
    const fHipX = torsoX + pr.hipW * 0.25;
    const hipJoinY = hipY + 3.0;

    // Foot ground targets + pitch angles + airborne flags
    let bFootX = bHipX - 13.0, bFootY = 0, bFootAng = 0.20, bAir = false;
    let fFootX = fHipX + 11.0, fFootY = 0, fFootAng = 0.0,  fAir = false;

    if (state === 'jump' || state === 'jumpKick' || state === 'divekick') {
      bFootX = bHipX - 13; bFootY = hipY + 28; bFootAng = 0.36; bAir = true;
      if (state === 'jumpKick' || state === 'divekick') {
        fFootX = fHipX + 39; fFootY = hipY + (state === 'divekick' ? 16 : 0); fFootAng = state === 'divekick' ? 0.35 : -0.45; fAir = true;
      } else {
        fFootX = fHipX + 6; fFootY = hipY + 24; fFootAng = 0.25; fAir = true;
      }
    } else if (state === 'sweep') {
      bFootX = bHipX - 16; bFootY = 0; bFootAng = 0.32; bAir = false;
      fFootX = fHipX + 40; fFootY = -2; fFootAng = -0.25; fAir = true;
    } else if (isHighKick) {
      // Planted support back leg with athletic flex; kicking front leg snaps cleanly into full high roundhouse!
      bFootX = bHipX - 3; bFootY = 0; bFootAng = 0; bAir = false;
      fFootX = fHipX + 39; fFootY = hipY - 12; fFootAng = -0.48; fAir = true;
    } else if (isKneeStrike) {
      bFootX = bHipX - 8; bFootY = 0; bFootAng = 0.18; bAir = false;
      fFootX = fHipX + 10; fFootY = hipY + 14; fFootAng = 0.55; fAir = true;
    } else if (isLungeStrike) {
      // Real beat-'em-up attack lunge: front knee drives deeply forward under load, back leg drives off raised heel!
      bFootX = bHipX - 19; bFootY = 0; bFootAng = 0.38; bAir = false;
      fFootX = fHipX + 14; fFootY = 0; fFootAng = 0; fAir = false;
    } else if (isMoving) {
      // Biomechanical 8-frame gait cycle: natural upright stride, swing foot lifts cleanly, stance foot rolls heel -> flat -> toe-off!
      const strideAmp = isDash ? 17.5 : 13.5;
      const liftAmp = isDash ? 13.0 : 9.0;
      const phF = gaitPhase;
      const phB = gaitPhase + Math.PI;
      const sF = Math.sin(phF), cF = Math.cos(phF);
      const sB = Math.sin(phB), cB = Math.cos(phB);
      const liftF = Math.max(0, cF);
      const liftB = Math.max(0, cB);

      fFootX = fHipX + sF * strideAmp;
      fFootY = -liftF * liftAmp;
      fAir = liftF > 0.14;
      fFootAng = fAir ? (0.18 + liftF * 0.22) : (sF < -0.15 ? clamp((-sF - 0.15) * 0.54, 0, 0.38) : (sF > 0.45 ? -(sF - 0.45) * 0.30 : 0));

      bFootX = bHipX + sB * strideAmp;
      bFootY = -liftB * liftAmp;
      bAir = liftB > 0.14;
      bFootAng = bAir ? (0.18 + liftB * 0.22) : (sB < -0.15 ? clamp((-sB - 0.15) * 0.54, 0, 0.38) : (sB > 0.45 ? -(sB - 0.45) * 0.30 : 0));
    } else if (isBlock) {
      bFootX = bHipX - 15; bFootY = 0; bFootAng = 0.22;
      fFootX = fHipX + 12; fFootY = 0; fFootAng = 0;
    } else if (isHurt) {
      bFootX = bHipX - 12; bFootY = 0; bFootAng = 0;
      fFootX = fHipX + 8;  fFootY = -3; fFootAng = -0.22; fAir = true;
    }

    // Compute exact ankle positions from foot ground targets & heel-lift rotation
    const bAnkleOffX = bFootAng > 0 ? Math.sin(bFootAng) * (bootH * 0.72) : 0;
    const bAnkleOffY = -bootH + 1.8 - (bFootAng > 0 ? Math.sin(bFootAng) * (bootWBack * 0.34) : 0);
    const fAnkleOffX = fFootAng > 0 ? Math.sin(fFootAng) * (bootH * 0.72) : (isHighKick ? -3 : 0);
    const fAnkleOffY = isHighKick ? 2 : (-bootH + 1.8 - (fFootAng > 0 ? Math.sin(fFootAng) * (bootWFront * 0.34) : 0));

    const bLegIK = solveTwoBoneIK(bHipX, hipJoinY, bFootX + bAnkleOffX, bFootY + bAnkleOffY, L1, L2, -1);
    const fLegIK = solveTwoBoneIK(fHipX, hipJoinY, fFootX + fAnkleOffX, fFootY + fAnkleOffY, L1, L2, -1);

    // If high kick / jump kick, orient boot cleanly along the kicking shin vector!
    if (isHighKick || state === 'jumpKick' || state === 'divekick') {
      fFootAng = Math.atan2(fLegIK.ey - fLegIK.jy, fLegIK.ex - fLegIK.jx) - Math.PI * 0.44;
    }

    const legSkin = arch === 'kai';
    const pantCuffCol = legSkin || arch === 'hanna' || armoredArms ? null : shade(pants, -0.20);

    // 1. Back leg (thigh -> patella -> calf -> slim ankle -> sculpted boot)
    drawAnatomicalLeg(ctx, bHipX, hipJoinY, bLegIK.jx, bLegIK.jy, bLegIK.ex, bLegIK.ey, {
      bulk: pr.bulk * 0.96,
      thighBase: shade(pants, -0.20), thighHi: pants, thighSh: shade(pantsSh, -0.15),
      calfBase: legSkin ? shade(skin, -0.18) : shade(pants, -0.24),
      calfHi: legSkin ? skin : pants,
      calfSh: legSkin ? skinSh : shade(pantsSh, -0.18),
      shortsHem: legSkin,
      cuffCol: pantCuffCol ? shade(pantCuffCol, -0.16) : null,
      isFront: false
    });
    drawArcadeBoot(ctx, bLegIK.ex - bAnkleOffX, bLegIK.ey - bAnkleOffY, bootWBack, bootH, shade(boots, -0.14), arch === 'rook' ? '#ffffff' : accent, 1, bFootAng, bAir);

    // 2. Pelvis / Hip trousers block seamlessly uniting both thighs to waist!
    ctx.beginPath();
    ctx.moveTo(torsoX - pr.waistW * 0.52, hipY - 3);
    ctx.lineTo(torsoX + pr.waistW * 0.52, hipY - 3);
    ctx.quadraticCurveTo(torsoX + pr.hipW * 0.60, hipY + 4, torsoX + pr.hipW * 0.46, hipY + 11);
    ctx.lineTo(torsoX + 1, hipY + 13);
    ctx.lineTo(torsoX - pr.hipW * 0.46, hipY + 11);
    ctx.quadraticCurveTo(torsoX - pr.hipW * 0.60, hipY + 4, torsoX - pr.waistW * 0.52, hipY - 3);
    ctx.closePath();
    ctx.fillStyle = pants; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.9; ctx.stroke();

    // 3. Front leg (quad -> sculpted kneecap -> curved calf -> slim ankle -> sculpted boot)
    drawAnatomicalLeg(ctx, fHipX, hipJoinY, fLegIK.jx, fLegIK.jy, fLegIK.ex, fLegIK.ey, {
      bulk: pr.bulk,
      thighBase: pants, thighHi: pantsHi, thighSh: pantsSh,
      calfBase: legSkin ? skin : pants,
      calfHi: legSkin ? skinHi : pantsHi,
      calfSh: legSkin ? skinSh : pantsSh,
      shortsHem: legSkin,
      cuffCol: pantCuffCol,
      isFront: true
    });
    // Archetype leg details: Hanna's angled thigh holster, armored knee pads
    if (arch === 'hanna') {
      const hxM = (fHipX + fLegIK.jx) * 0.5, hyM = (hipJoinY + fLegIK.jy) * 0.5;
      ctx.save();
      ctx.translate(hxM, hyM);
      ctx.rotate(Math.atan2(fLegIK.jy - hipJoinY, fLegIK.jx - fHipX) - Math.PI * 0.5);
      ctx.fillStyle = '#78350f'; ctx.fillRect(-6, -2.2, 12, 4.4);
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.strokeRect(-6, -2.2, 12, 4.4);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(1, -6.5, 3.6, 10);
      ctx.restore();
    } else if (arch === 'cyber' || arch === 'shielder' || arch === 'phalanx' || arch === 'boss_warden') {
      ctx.save();
      ctx.translate(fLegIK.jx + 2.5, fLegIK.jy);
      ctx.rotate(Math.atan2(fLegIK.jy - hipJoinY, fLegIK.jx - fHipX) - Math.PI * 0.35);
      srect(ctx, -4.5, -4.5, 9.5, 8.5, '#cbd5e1', '#ffffff', '#475569', lDir);
      ctx.restore();
    }
    drawArcadeBoot(ctx, fLegIK.ex - fAnkleOffX, fLegIK.ey - fAnkleOffY, bootWFront, bootH, boots, arch === 'rook' ? '#ffffff' : accent, 1, fFootAng, fAir);

    // ---------- ANATOMICAL NECK & TRAPEZIUS (Connects Head Seamlessly to Broad Shoulders!) ----------
    const sw = pr.shW * 0.5;
    const ww = pr.waistW * 0.5;
    ctx.beginPath();
    ctx.moveTo(torsoX - sw * 0.72, shY + 4);
    ctx.quadraticCurveTo(torsoX - 7, shY - 3, torsoX - 5.2 * pr.bulk, shY - pr.neckH - 2);
    ctx.lineTo(torsoX + 5.6 * pr.bulk, shY - pr.neckH - 2);
    ctx.quadraticCurveTo(torsoX + 8, shY - 3, torsoX + sw * 0.72, shY + 4);
    ctx.closePath();
    ctx.fillStyle = arch === 'cyber' || arch === 'shielder' || arch === 'phalanx' || arch === 'boss_warden' ? '#334155' : skin;
    ctx.fill();
    ctx.fillStyle = arch === 'cyber' ? '#0f172a' : skinSh;
    ctx.fillRect(torsoX - 4.5 * pr.bulk, shY - pr.neckH - 1, 4.2 * pr.bulk, pr.neckH + 3);
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke();

    // ---------- SCULPTED 3/4 ATHLETIC TORSO (V-Taper Lats + Curved Ribcage!) ----------
    ctx.beginPath();
    ctx.moveTo(torsoX - sw, shY + 3);
    ctx.quadraticCurveTo(torsoX, shY - 3, torsoX + sw, shY + 3);
    ctx.quadraticCurveTo(torsoX + sw * 0.94, shY + pr.torsoH * 0.42, torsoX + ww + 1, hipY + 1);
    ctx.lineTo(torsoX - ww - 1, hipY + 1);
    ctx.quadraticCurveTo(torsoX - sw * 0.94, shY + pr.torsoH * 0.42, torsoX - sw, shY + 3);
    ctx.closePath();
    ctx.fillStyle = jacket; ctx.fill();

    ctx.save();
    ctx.clip();
    poly(ctx, [
      [torsoX - sw, shY], [torsoX - sw * 0.22, shY],
      [torsoX - ww * 0.22, hipY + 2], [torsoX - ww - 2, hipY + 2]
    ], jacketSh, false);
    poly(ctx, [
      [torsoX + sw * 0.34, shY], [torsoX + sw, shY],
      [torsoX + ww + 2, hipY + 2], [torsoX + ww * 0.28, hipY + 2]
    ], jacketHi, false);
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(torsoX - sw, shY + 3);
    ctx.quadraticCurveTo(torsoX, shY - 3, torsoX + sw, shY + 3);
    ctx.quadraticCurveTo(torsoX + sw * 0.94, shY + pr.torsoH * 0.42, torsoX + ww + 1, hipY + 1);
    ctx.lineTo(torsoX - ww - 1, hipY + 1);
    ctx.quadraticCurveTo(torsoX - sw * 0.94, shY + pr.torsoH * 0.42, torsoX - sw, shY + 3);
    ctx.closePath();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.1; ctx.stroke();

    // Archetype-Specific Layered Outfits & Muscular Chest Shading
    if (arch === 'rook' || arch === 'jack' || arch === 'hanna') {
      const innerW = arch === 'hanna' ? 11.5 : 13.5;
      poly(ctx, [
        [torsoX - innerW * 0.34, shY + 1], [torsoX + innerW * 0.78, shY + 1],
        [torsoX + innerW * 0.56, hipY + 1], [torsoX - innerW * 0.30, hipY + 1]
      ], shirt, OUT, 1.4);
      ctx.strokeStyle = shirtSh; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(torsoX - innerW * 0.2, shY + 13); ctx.quadraticCurveTo(torsoX + innerW * 0.25, shY + 16, torsoX + innerW * 0.65, shY + 12); ctx.stroke();
      poly(ctx, [[torsoX - innerW * 0.36, shY - 1], [torsoX - innerW * 0.95, shY + 12], [torsoX - innerW * 0.32, shY + 19]], jacketHi, OUT, 1.5);
      poly(ctx, [[torsoX + innerW * 0.76, shY - 1], [torsoX + innerW * 1.18, shY + 11], [torsoX + innerW * 0.58, shY + 18]], jacketHi, OUT, 1.5);
      if (arch === 'rook') {
        ctx.fillStyle = accent;
        ctx.fillRect(torsoX - sw + 4, shY + 7, 4.2, pr.torsoH - 10);
        poly(ctx, [[torsoX - 10, shY - 2], [torsoX + 11, shY - 2], [torsoX + 9, shY + 5], [torsoX - 9, shY + 5]], accent, OUT, 1.6);
      }
      poly(ctx, [[torsoX - ww - 2, hipY - 2], [torsoX - ww - 5, hipY + 7], [torsoX - innerW * 0.28, hipY + 6], [torsoX - innerW * 0.3, hipY - 2]], jacket, OUT, 1.5);
    } else if (arch === 'cyber') {
      srect(ctx, torsoX - sw + 4, shY + 4, pr.shW - 8, 15, '#64748b', '#e2e8f0', '#334155', lDir);
      ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.arc(torsoX + 3, shY + 12, 5.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.arc(torsoX + 4, shY + 11, 2.5, 0, TAU); ctx.fill();
      poly(ctx, [[torsoX - sw - 6, shY + 6], [torsoX - sw + 5, shY - 5], [torsoX - sw + 10, shY + 9]], '#cbd5e1', OUT, 1.8);
      poly(ctx, [[torsoX + sw - 6, shY - 5], [torsoX + sw + 7, shY + 5], [torsoX + sw - 5, shY + 10]], '#cbd5e1', OUT, 1.8);
    } else if (arch === 'kai') {
      ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(torsoX - sw + 3, shY + 3); ctx.lineTo(torsoX + ww - 2, hipY); ctx.stroke();
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(torsoX - sw + 3, shY + 3); ctx.lineTo(torsoX + ww - 2, hipY); ctx.stroke();
      poly(ctx, [[torsoX - sw - 5, shY + 2], [torsoX - sw + 7, shY - 7], [torsoX - sw + 5, shY + 8]], '#fef9c3', OUT, 1.6);
    } else if (arch === 'punk') {
      poly(ctx, [[torsoX - 3, shY + 1], [torsoX + 9, shY + 1], [torsoX + 5, shY + 16], [torsoX - 1, shY + 16]], skin, OUT, 1.3);
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(torsoX - 5, shY + 3); ctx.lineTo(torsoX + 6, hipY - 2); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      for (let s = 0; s < 3; s++) ctx.fillRect(torsoX - sw + 4 + s * 4.5, shY + 3, 2.5, 2.5);
    } else if (arch === 'knifer') {
      ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(torsoX - sw + 4, shY + 4); ctx.lineTo(torsoX + ww - 2, hipY - 2); ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      for (let k = 0; k < 3; k++) ctx.fillRect(torsoX - 6 + k * 6, shY + 9 + k * 6.5, 3, 7.5);
    } else if (arch === 'brawler' || arch === 'brute') {
      ctx.strokeStyle = jacketSh; ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(torsoX - 10, shY + 13); ctx.quadraticCurveTo(torsoX, shY + 16, torsoX + 12, shY + 13);
      ctx.moveTo(torsoX - 6, shY + 23); ctx.lineTo(torsoX + 8, shY + 23);
      ctx.stroke();
      poly(ctx, [[torsoX - sw - 3, shY + 3], [torsoX - sw - 9, shY - 6], [torsoX - sw + 5, shY - 1]], '#cbd5e1', OUT, 1.6);
    } else if (arch === 'grenadier' || arch === 'bomber') {
      for (let g = 0; g < 3; g++) {
        ctx.fillStyle = '#365314'; ctx.beginPath(); ctx.arc(torsoX - 8 + g * 8.5, shY + 15, 4.0, 0, TAU); ctx.fill();
        ctx.strokeStyle = OUT; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = '#facc15'; ctx.fillRect(torsoX - 9 + g * 8.5, shY + 10, 2.5, 2.5);
      }
    } else if (arch === 'medic') {
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(torsoX + 1, shY + 9, 4.2, 13);
      ctx.fillRect(torsoX - 3.5, shY + 13.5, 13, 4.2);
    } else if (arch === 'boss_vice' || arch === 'boss_ironjaw') {
      const apronCol = arch === 'boss_ironjaw' ? '#1e3a8a' : (isEnraged ? '#7f1d1d' : '#451a03');
      poly(ctx, [
        [torsoX - ww * 0.92, shY + 9], [torsoX + ww * 0.92, shY + 9],
        [torsoX + ww * 1.12, hipY + 16], [torsoX - ww * 1.12, hipY + 16]
      ], apronCol, OUT, 2);
      poly(ctx, [[torsoX - sw - 8, shY + 7], [torsoX - sw + 5, shY - 8], [torsoX - sw + 12, shY + 11]], '#64748b', OUT, 2);
      poly(ctx, [[torsoX + sw - 7, shY - 8], [torsoX + sw + 9, shY + 7], [torsoX + sw - 7, shY + 11]], '#64748b', OUT, 2);
      if (arch === 'boss_ironjaw') {
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(torsoX - sw + 6, shY + 5); ctx.quadraticCurveTo(torsoX, shY + 18, torsoX + sw - 8, shY + 8); ctx.stroke();
      } else if (isEnraged || (o.armorFrac != null && o.armorFrac < 0.5)) {
        ctx.strokeStyle = isEnraged ? '#fde047' : '#fb923c'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(torsoX - 7, shY + 14); ctx.lineTo(torsoX + 2, shY + 23); ctx.lineTo(torsoX + 10, shY + 17); ctx.stroke();
      }
    } else if (arch === 'boss_conductor' || arch === 'boss_crusher') {
      const plateC = arch === 'boss_crusher' ? '#ca8a04' : '#b45309';
      srect(ctx, torsoX - 13, shY + 7, 26, 23, plateC, '#fde047', '#451a03', lDir);
      ctx.fillStyle = isEnraged ? '#ef4444' : '#fb923c';
      ctx.beginPath(); ctx.arc(torsoX, shY + 18, 6.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(torsoX + 1, shY + 17, 2.8, 0, TAU); ctx.fill();
    } else if (arch === 'boss_warden') {
      srect(ctx, torsoX - 12, shY + 7, 24, 21, '#0f172a', '#38bdf8', '#020617', lDir);
      ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(torsoX - 8, shY + 14); ctx.lineTo(torsoX - 2, shY + 19); ctx.lineTo(torsoX + 3, shY + 13); ctx.lineTo(torsoX + 8, shY + 18); ctx.stroke();
      poly(ctx, [[torsoX - sw - 6, shY + 6], [torsoX - sw + 4, shY - 7], [torsoX - sw + 10, shY + 10]], '#0284c7', OUT, 1.9);
      poly(ctx, [[torsoX + sw - 6, shY - 7], [torsoX + sw + 7, shY + 6], [torsoX + sw - 6, shY + 10]], '#0284c7', OUT, 1.9);
    }

    // Belt + metallic buckle on waist
    srect(ctx, torsoX - ww - 1, hipY - 4.5, ww * 2 + 2, 6, '#0f172a', '#475569', '#020617', lDir);
    srect(ctx, torsoX - 2.5, hipY - 5, 8.5, 7, '#facc15', '#fef9c3', '#a16207', lDir);

    if (q !== 'low' && !f) {
      ctx.strokeStyle = light.rim;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const rx = lDir >= 0 ? torsoX + sw : torsoX - sw;
      ctx.moveTo(rx, shY + 3);
      ctx.lineTo(lDir >= 0 ? torsoX + ww : torsoX - ww, hipY);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // ---------- SCULPTED HEAD (Sits Naturally on Anatomical Neck!) ----------
    const headMood = isHurt ? 'hurt' : attacking ? 'attack' : isTaunt ? 'victory' : 'idle';
    drawArcadeHead(ctx, torsoX + (isDash ? 4.5 : 1.8), shY - pr.neckH - pr.headR * 0.88, pr.headR, arch, pal, o, headMood, qTime);

    // ---------- 2-BONE IK NEAR (FRONT) ARM: Deltoid -> Bicep -> Pointed Elbow -> Tapered Forearm -> Fist ----------
    const fShX = torsoX - pr.shW * 0.34;
    const fShY = shY + 7.5;

    // Coiled rear-power fighting guard (elbow pulled back-down behind ribs, forearm angled up to chest/jaw!)
    let fHandX = fShX + 18.0 + (isMoving ? stride * (isDash ? 17 : 12.5) : 0);
    let fHandY = fShY + 11.5 - guardBob + (isMoving ? Math.abs(stride) * 2.5 : 0);

    if (isBlock) {
      fHandX = torsoX + 18; fHandY = shY + 2;
    } else if (isTaunt) {
      fHandX = fShX - 4; fHandY = fShY - 26 + Math.sin(qTime * 10) * 2;
    } else if (state === 'uppercut' || state === 'reversal') {
      fHandX = fShX + 20; fHandY = fShY - 32;
    } else if (isLungeStrike && o.comboStep !== 2) {
      // Full snapping arcade punch extension forward past torso!
      const punchReach = (state === 'heavy' || state === 'charge' || o.comboStep === 3 ? 42 : 38) * pr.bulk;
      fHandX = fShX + punchReach;
      fHandY = fShY + (o.comboStep === 3 ? -6 : -1);
    } else if (attacking && o.comboStep === 2) {
      fHandX = fShX + 13; fHandY = fShY + 6;
    } else if (isHighKick) {
      fHandX = fShX + 12; fHandY = fShY + 9;
    } else if (o.carrying) {
      fHandX = torsoX + 6; fHandY = shY - 26;
    }
    const fArmU = (isLungeStrike && o.comboStep !== 2) ? armU * 1.12 : armU;
    const fArmF = (isLungeStrike && o.comboStep !== 2) ? armF * 1.12 : armF;
    const fArmIK = solveTwoBoneIK(fShX, fShY, fHandX, fHandY, fArmU, fArmF, 1);

    drawAnatomicalArm(ctx, fShX, fShY, fArmIK.jx, fArmIK.jy, fArmIK.ex, fArmIK.ey, {
      bulk: pr.bulk,
      upperBase: armCol, upperHi: armHi, upperSh: armSh,
      foreBase: forearmCol, foreHi: forearmHi, foreSh: forearmSh,
      rolledCuff: cuffCol,
      armorElbow: armoredArms,
      drawDeltoid: true
    });

    // Wrist cuffs / studded bracers oriented along forearm vector
    const foreAng = Math.atan2(fArmIK.ey - fArmIK.jy, fArmIK.ex - fArmIK.jx);
    if (arch === 'brawler' || arch === 'brute' || arch === 'boss_vice' || arch === 'boss_ironjaw' || arch === 'kai') {
      ctx.save();
      ctx.translate(fArmIK.ex - Math.cos(foreAng) * 3.5, fArmIK.ey - Math.sin(foreAng) * 3.5);
      ctx.rotate(foreAng);
      const brCol = arch === 'kai' ? '#92400e' : '#1e293b';
      const brHi = arch === 'kai' ? '#fbbf24' : '#e2e8f0';
      srect(ctx, -3.5, -4.2, 6.5, 8.4, brCol, brHi, '#090d16', 1);
      ctx.restore();
    }

    const fistCol = arch === 'rook' ? '#dc2626' : arch === 'cyber' ? '#22d3ee' : arch === 'hanna' ? '#1e293b' : arch === 'jack' ? '#991b1b' : skin;
    drawArcadeFist(ctx, fArmIK.ex, fArmIK.ey, 5.5 * pr.bulk, fistCol, arch === 'rook' || arch === 'jack' ? '#f8fafc' : accent, foreAng);

    // Held weapon or riot shield
    if (o.weaponId || o.isKnife || o.isFlamer || arch === 'boss_vice' || arch === 'boss_ironjaw' || arch === 'boss_crusher' || arch === 'boss_warden' || arch === 'summoner' || arch === 'gunner' || arch === 'sniper') {
      drawHeldWeapon(ctx, fArmIK.ex + 2, fArmIK.ey, o.weaponId, o.elemColor, arch, o, qTime);
    }
    if ((o.isShield || o.isPhalanx) && !o.shieldBroken) {
      drawRiotShield(ctx, fArmIK.ex + 6, fArmIK.ey + 2, !!o.isPhalanx, !!o.shieldBroken, o.flash);
    }
  }

  /* ---------- Main Entry: Pose-Frame Cached CPS-1 Fighter Renderer (#16) ---------- */
  function drawArcadeFighter(ctx, pal, opts) {
    const o = opts || {};
    const arch = resolveArch(pal || {}, o);
    const pr = getProportions(arch);
    const t = R.World ? R.World.time : 0;
    const state = o.state || 'idle';
    const anim = o.anim || 0;
    const light = V14.getStageLighting ? V14.getStageLighting() : { dir: 1, rim: '#38bdf8' };

    ctx.save();
    if (o.scale && o.scale !== 1) ctx.scale(o.scale, o.scale);

    // Hit-stop micro-vibration on impact!
    if (o.flash > 0 && state === 'hurt') {
      ctx.translate(Math.sin(t * 90) * 2.5, 0);
    }

    // Quantized Pose-Frame Offscreen Cache (#16) — bakes complex Bezier curves once, blits with 1 drawImage!
    const canCache = !(o.flash > 0) && !o.carrying && state !== 'techRoll' && state !== 'thrown' && !(state === 'down' && o.stateT > 0 && o.stateT < 0.25);
    if (canCache && V14.cache && V14.cache.get) {
      const isMoving = state === 'walk' || state === 'dash' || state === 'approach' || state === 'tackle';
      const qStep = isMoving ? (Math.floor(anim * 3.2) & 7) : (Math.floor(anim * 1.4) & 3);
      const qAnim = isMoving ? (qStep / 8) * TAU : (qStep / 4) * TAU;
      const qTime = (qStep / 8) * 1.2;
      const p = pal || {};
      const key = [
        'v17f', arch, state, qStep, o.comboStep || 0,
        o.weaponId || (o.isKnife ? 'k' : o.isFlamer ? 'fl' : ''),
        o.elemColor || '',
        o.isShield ? (o.shieldBroken ? 'sb' : 's') : (o.isPhalanx ? (o.shieldBroken ? 'pb' : 'p') : ''),
        o.bossPhase || 1, o.enraged ? 1 : 0, light.dir,
        p.skin || '', p.jacket || '', p.shirt || '', p.pants || '', p.accent || '', p.cap || ''
      ].join('|');
      const cw = pr.boss ? 260 : 210;
      const ch = pr.boss ? 220 : 186;
      const ox = Math.floor(cw * 0.45);
      const oy = ch - 18;
      const bmp = V14.cache.get(key, cw, ch, (g) => {
        g.save();
        g.translate(ox, oy);
        renderArcadeFighterCore(g, p, o, arch, pr, qAnim, qTime, light);
        g.restore();
      });
      ctx.drawImage(bmp, -ox, -oy);
    } else {
      renderArcadeFighterCore(ctx, pal || {}, o, arch, pr, anim, t, light);
    }

    // Dynamic overlays drawn live (never pollute pose cache!)
    const shY = -(pr.legLen - 8) - pr.torsoH;
    if (state === 'block' || o.parryWindow > 0) {
      ctx.save();
      ctx.strokeStyle = o.parryWindow > 0 ? '#fde047' : '#38bdf8';
      ctx.lineWidth = o.parryWindow > 0 ? 4 : 2.5;
      ctx.beginPath();
      ctx.arc(24, shY + 14, 28, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
      ctx.restore();
    }
    if (o.carrying) {
      srect(ctx, -18, shY - 58, 36, 32, o.carrying.type === 'barrel' ? '#b91c1c' : '#92400e', '#f59e0b', '#451a03', light.dir);
    }
    if (o.stunned && R.Sprites && R.Sprites.drawStunOverlay) R.Sprites.drawStunOverlay(ctx, shY - 28);
    if (o.statuses && R.Sprites && R.Sprites.drawStatusOverlays) R.Sprites.drawStatusOverlays(ctx, o.statuses, -56);

    ctx.restore();
  }

  V14.solveTwoBoneIK = solveTwoBoneIK;
  V14.drawAnatomicalLeg = drawAnatomicalLeg;
  V14.drawAnatomicalArm = drawAnatomicalArm;
  V14.drawArcadeBoot = drawArcadeBoot;
  V14.drawArcadeFighter = drawArcadeFighter;
  V14.drawArcadeHead = drawArcadeHead;
  V14.resolveArch = resolveArch;
  if (R.Sprites) {
    R.Sprites.drawFighter = drawArcadeFighter;
    R.Sprites.getCacheStats = V14.cache.stats;
  }
})(window.ROOK);
