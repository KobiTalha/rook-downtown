'use strict';
/* ============================================================================
   ROOK: DINO STREETS — v14.0.0 DETAILED DINOSAURS, MOUNTS & MONSTER BOSSES
   Anatomical curved-neck dinosaurs with 3-tone scale shading, sickle claws,
   articulated jaws, leather-and-steel saddle mounts with seated rider pose,
   and multi-phase visual upgrades for King Rex, Fessenden & Mecha-Trike.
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

  function drawDinoLeg(ctx, hx, hy, stride, base, dark, clawCol, scale) {
    const s = scale || 1;
    const kneeX = hx + 7 * s + stride * 10 * s;
    const kneeY = hy + 15 * s;
    const ankleX = hx - 4 * s + stride * 12 * s;
    const ankleY = hy + 28 * s;
    const footX = hx + 7 * s + stride * 14 * s;
    const footY = hy + 38 * s;
    // Muscular thigh
    poly(ctx, [
      [hx - 9 * s, hy - 5 * s], [hx + 10 * s, hy - 4 * s],
      [kneeX + 6 * s, kneeY + 2 * s], [kneeX - 7 * s, kneeY + 4 * s]
    ], base, OUT, 2);
    // Thigh highlight
    ctx.fillStyle = shade(base, 0.25);
    ctx.fillRect(hx - 2 * s, hy - 2 * s, 7 * s, 9 * s);
    // Lower shin & ankle
    poly(ctx, [
      [kneeX - 4 * s, kneeY], [kneeX + 5 * s, kneeY],
      [ankleX + 4 * s, ankleY], [ankleX - 4 * s, ankleY]
    ], dark, OUT, 2);
    // Foot + curved raptor sickle talon!
    poly(ctx, [
      [ankleX - 3 * s, ankleY], [ankleX + 4 * s, ankleY],
      [footX + 7 * s, footY], [footX - 8 * s, footY]
    ], base, OUT, 2);
    poly(ctx, [
      [footX + 4 * s, footY - 3 * s], [footX + 13 * s, footY - 6 * s], [footX + 11 * s, footY + 1 * s]
    ], clawCol || '#fef3c7', OUT, 1.5);
  }

  /* ---------- Detailed Core Dino Body (Raptor / Spitter / Stego / Dilo / King Rex) ---------- */
  function drawArcadeDinoBody(ctx, cfg) {
    const {
      kind, anim, state, flash, scale, colors, isBoss, enraged, hasSaddle, armorFrac, t
    } = cfg;
    const f = flash > 0 ? '#ffffff' : null;
    const c = colors || {};
    const body = f || c.body || (kind === 'stego' ? '#b45309' : kind === 'dilo' || kind === 'spitter' ? '#0f766e' : '#15803d');
    const bodyHi = f || shade(body, 0.28);
    const bodyDark = f || c.bodyDark || shade(body, -0.32);
    const belly = f || c.belly || (kind === 'stego' ? '#fde68a' : kind === 'dilo' ? '#5eead4' : '#bef264');
    const stripe = f || c.stripe || shade(body, -0.48);
    const eye = f || (enraged ? '#ef4444' : c.eye || '#facc15');
    const s = scale || 1;
    const walk = state === 'walk' || state === 'approach' || state === 'dash' || state === 'charge' ? Math.sin(anim || 0) : 0;
    const bob = Math.abs(walk) * 3.5 + Math.sin((anim || 0) * 0.5) * 1.4;
    const biting = state === 'attack' || state === 'special' || state === 'telegraph' || state === 'roar';
    const tailWag = Math.sin((anim || t * 5) * 0.7) * 6;

    ctx.save();
    ctx.scale(s, s);

    if (isBoss && enraged) {
      ctx.save();
      const pulse = 1 + Math.sin((t || 0) * 16) * 0.08;
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(0, -48, 56 * pulse, 46 * pulse, 0, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(239,68,68,0.14)'; ctx.fill();
      ctx.restore();
    }

    // Back hind leg
    drawDinoLeg(ctx, -6, -38 - bob * 0.4, -walk, bodyDark, shade(bodyDark, -0.18), '#fde68a', 0.95);

    // Tapered muscular tail with dorsal stripes & optional Stego tail-spikes!
    poly(ctx, [
      [-18, -50 - bob],
      [-52, -52 - bob + tailWag * 0.4],
      [-82, -46 - bob + tailWag],
      [-50, -37 - bob + tailWag * 0.4],
      [-14, -34 - bob]
    ], body, OUT, 2.2);
    // Tail belly shade & tiger stripes
    poly(ctx, [[-18, -38 - bob], [-50, -41 - bob + tailWag * 0.4], [-74, -46 - bob + tailWag], [-50, -37 - bob + tailWag * 0.4], [-14, -34 - bob]], belly, false);
    for (let k = 0; k < 4; k++) {
      const tx = -26 - k * 12;
      const ty = -49 - bob + tailWag * (k * 0.16);
      poly(ctx, [[tx, ty], [tx - 5, ty + 8], [tx + 2, ty + 6]], stripe, false);
    }
    if (kind === 'stego') {
      // Iconic armored Stegosaurus thagomizer tail spikes!
      for (let sp = 0; sp < 3; sp++) {
        const tx = -56 - sp * 9;
        const ty = -51 - bob + tailWag * (0.45 + sp * 0.16);
        poly(ctx, [[tx, ty], [tx - 4, ty - 14], [tx + 5, ty - 2]], '#fef3c7', OUT, 1.6);
      }
    }

    // Sculpted Dino Torso (arched dorsal ridge + ribbed pale underbelly)
    poly(ctx, [
      [-24, -48 - bob], [-10, -64 - bob], [16, -64 - bob],
      [28, -52 - bob], [22, -33 - bob], [-16, -32 - bob]
    ], body, OUT, 2.4);
    // Top dorsal highlight
    poly(ctx, [[-16, -54 - bob], [-6, -62 - bob], [14, -62 - bob], [22, -55 - bob], [8, -52 - bob]], bodyHi, false);
    // Ribbed cream underbelly
    poly(ctx, [[-15, -34 - bob], [20, -34 - bob], [23, -43 - bob], [-17, -42 - bob]], belly, OUT, 1.5);
    // Tiger/scale markings along back
    for (let k = 0; k < 4; k++) {
      const sx = -12 + k * 9;
      poly(ctx, [[sx, -62 - bob], [sx - 4, -50 - bob], [sx + 3, -52 - bob]], stripe, false);
    }
    // Stego diamond dorsal plates!
    if (kind === 'stego') {
      for (let p = 0; p < 5; p++) {
        const px = -22 + p * 11;
        const ph = p === 2 ? 17 : (p === 1 || p === 3) ? 14 : 10;
        poly(ctx, [[px - 5, -58 - bob], [px, -58 - ph - bob], [px + 5, -58 - bob]], '#f59e0b', OUT, 1.8);
        poly(ctx, [[px - 2, -58 - bob], [px, -58 - ph + 3 - bob], [px + 2, -58 - bob]], '#fde68a', false);
      }
    }
    // Phase-2 glowing magma/rage veins on Boss Rex!
    if (isBoss && (enraged || (armorFrac != null && armorFrac < 0.55))) {
      ctx.strokeStyle = enraged ? '#fde047' : '#f97316';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-12, -52 - bob); ctx.lineTo(0, -45 - bob); ctx.lineTo(14, -54 - bob);
      ctx.stroke();
    }

    // Leather & brass tactical saddle (when mounted or wild mount!)
    if (hasSaddle) {
      poly(ctx, [[-14, -66 - bob], [12, -66 - bob], [16, -50 - bob], [-16, -50 - bob]], '#78350f', OUT, 2);
      ctx.fillStyle = '#b45309'; ctx.fillRect(-10, -64 - bob, 20, 6);
      // Brass girth strap & buckle
      ctx.fillStyle = '#0f172a'; ctx.fillRect(-4, -52 - bob, 7, 19);
      ctx.fillStyle = '#facc15'; ctx.fillRect(-5, -45 - bob, 9, 5);
    }

    // Curved anatomical S-neck + fierce head
    const headX = 34 + (biting ? 6 : 0);
    const headY = -74 - bob + (biting ? 3 : 0);
    poly(ctx, [
      [14, -62 - bob], [26, -74 - bob], [34, -69 - bob], [25, -46 - bob], [12, -46 - bob]
    ], body, OUT, 2.2);
    poly(ctx, [[17, -48 - bob], [25, -48 - bob], [31, -67 - bob], [24, -66 - bob]], belly, false);

    // Dilophosaurus / Spitter flaring neck frill!
    if (kind === 'dilo' || kind === 'spitter') {
      const frillCol = biting ? '#facc15' : '#f97316';
      poly(ctx, [
        [24, -76 - bob], [14, -92 - bob], [28, -88 - bob], [34, -82 - bob], [22, -60 - bob], [14, -66 - bob]
      ], frillCol, OUT, 1.8);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(20, -82 - bob, 3.2, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(19, -71 - bob, 2.8, 0, TAU); ctx.fill();
    }

    // Detailed Reptilian Head: upper skull + brow crest + slit eye + hinged toothy jaw!
    const jawOpen = biting ? 0.38 : 0.08 + Math.abs(Math.sin((anim || 0) * 0.4)) * 0.06;
    ctx.save();
    ctx.translate(headX, headY);
    // Lower jaw (hinged!)
    ctx.save();
    ctx.rotate(jawOpen);
    poly(ctx, [[-8, 3], [22, 4], [19, 10], [-6, 11]], bodyDark, OUT, 2);
    // Lower teeth
    ctx.fillStyle = '#ffffff';
    for (let th = 0; th < 4; th++) poly(ctx, [[2 + th * 4.5, 4], [4 + th * 4.5, 0], [6 + th * 4.5, 4]], '#ffffff', false);
    ctx.restore();

    // Upper skull & snout
    poly(ctx, [
      [-12, -8], [4, -12], [26, -6], [28, 2], [22, 5], [-10, 4]
    ], body, OUT, 2.2);
    // Snout highlight & nostril
    ctx.fillStyle = bodyHi; ctx.fillRect(0, -10, 18, 3.5);
    ctx.fillStyle = OUT; ctx.fillRect(21, -4, 3, 2);
    // Upper fangs
    for (let th = 0; th < 5; th++) poly(ctx, [[2 + th * 4.5, 4], [4 + th * 4.5, 9], [6 + th * 4.5, 4]], '#ffffff', false);
    // Fierce brow ridge + slit-pupil glowing eye!
    ctx.fillStyle = eye;
    ctx.fillRect(2, -7, 7, 5);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(5, -7, 2.2, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, -6, 1.5, 1.5);
    poly(ctx, [[-1, -10], [11, -8], [10, -5], [0, -7]], bodyDark, OUT, 1.4);
    ctx.restore();

    // Forearms with sharp claws
    poly(ctx, [[20, -45 - bob], [31, -39 - bob], [34, -33 - bob], [26, -34 - bob], [16, -40 - bob]], bodyDark, OUT, 1.8);
    poly(ctx, [[32, -35 - bob], [38, -32 - bob], [33, -31 - bob]], '#fef3c7', OUT, 1.2);

    // Front hind leg
    drawDinoLeg(ctx, 2, -38 - bob * 0.4, walk, body, bodyDark, '#fef3c7', 1.0);

    ctx.restore();
  }

  /* ---------- Override R.Sprites.drawDinosaur (Raptor, Spitter, Boss Rex, etc.) ---------- */
  function drawDinosaurV14(ctx, e, ptext) {
    const def = e.def || {};
    const isBoss = !!def.boss;
    const kind = e.type === 'spitter' || def.spitter ? 'spitter' : isBoss ? 'rex' : 'raptor';
    const sc = (def.scale || 1) * (isBoss ? 1.18 : 1.08);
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
      kind,
      anim: e.anim,
      state: e.state,
      flash: e.flash,
      scale: sc,
      colors: def.colors,
      isBoss,
      enraged: !!(e.enraged || e.phase >= 2),
      armorFrac: e.maxArmor ? e.armor / e.maxArmor : 1,
      t: R.World ? R.World.time : 0
    });
    if (e.stunT > 0 && R.Sprites.drawStunOverlay) R.Sprites.drawStunOverlay(ctx, -95 * sc);
    if (e.statuses && R.Sprites.drawStatusOverlays) R.Sprites.drawStatusOverlays(ctx, e.statuses, -56 * sc);
    void ptext;
  }

  /* ---------- Saddle-Fitted Mounted Hero (Hero sits cleanly IN the saddle!) ---------- */
  function drawMountedHeroV14(ctx, p, opts) {
    const mk = (p.mountedRaptor && p.mountedRaptor.kind) || p.mountKind || 'raptor';
    const mDef = (R.MOUNT_TYPES && R.MOUNT_TYPES[mk]) || { color: '#15803d', accent: '#bef264' };
    const t = R.World ? R.World.time : 0;
    const walk = p.state === 'walk' || p.state === 'dash' ? Math.sin(p.anim || 0) : 0;
    const bob = Math.abs(walk) * 3.5 + Math.sin((p.anim || 0) * 0.5) * 1.4;
    const pal = R.getHeroPalette ? R.getHeroPalette(p.hero, R.World ? R.World.skinIdx : 0) : p.hero.palette;

    // 1. Detailed Dino Mount with Leather Saddle
    drawArcadeDinoBody(ctx, {
      kind: mk,
      anim: p.anim,
      state: p.state,
      flash: p.flash,
      scale: mk === 'stego' ? 1.18 : 1.12,
      colors: { body: mDef.color || '#15803d', belly: mDef.accent || '#bef264' },
      hasSaddle: true,
      t
    });

    // 2. Hero properly seated IN the saddle (bent rider legs gripping saddle + reins!)
    ctx.save();
    ctx.translate(-2, -32 - bob);
    const riderOpts = Object.assign({}, opts, { heroId: p.hero ? p.hero.id : 'rook', scale: 0.88 });
    // Draw rider upper body + seated bent thigh neatly positioned inside saddle
    const pants = pal.pants || '#1d4ed8';
    const boots = pal.boots || '#dc2626';
    // Reins running from hero's left hand to dino's neck harness!
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(8, -46);
    ctx.quadraticCurveTo(22, -40, 32, -52);
    ctx.stroke();

    // Draw hero body at saddle seat offset
    V14.drawArcadeFighter(ctx, pal, riderOpts);

    // Saddle pommel overlap + rider boot resting in stirrup
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.8;
    ctx.fillRect(-10, -28, 8, 6);
    ctx.strokeRect(-10, -28, 8, 6);
    ctx.fillStyle = boots;
    ctx.fillRect(-4, -10, 12, 6);
    ctx.strokeRect(-4, -10, 12, 6);
    ctx.fillStyle = pants;
    ctx.fillRect(-6, -24, 11, 14);
    ctx.restore();

    // Mounted tail-whip hitbox flash (#2)
    if (p.mountTailFlashT > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.mountTailFlashT * 2.5);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, -48, 92, -0.5, Math.PI + 0.5);
      ctx.stroke();
      ctx.restore();
    }
  }

  /* ---------- Wild Mount Waiting to be Ridden ---------- */
  function drawWildMountV14(ctx, m, t, ptext) {
    const mk = m.kind || 'raptor';
    const mDef = (R.MOUNT_TYPES && R.MOUNT_TYPES[mk]) || { color: '#15803d', accent: '#bef264', name: 'RAPTOR' };
    ctx.save();
    ctx.translate(m.x, m.z);
    // Subtle ground range ring
    ctx.strokeStyle = 'rgba(74,222,128,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 2, 58, 22, 0, 0, TAU);
    ctx.stroke();
    drawArcadeDinoBody(ctx, {
      kind: mk, anim: t * 3, state: 'idle', flash: 0,
      scale: mk === 'stego' ? 1.12 : 1.06,
      colors: { body: mDef.color || '#15803d', belly: mDef.accent || '#bef264' },
      hasSaddle: true, t
    });
    if (ptext) ptext('[E] RIDE ' + (mk.toUpperCase()), 0, -108, 1.35, '#86efac', 'center');
    ctx.restore();
  }

  /* ---------- Detailed Bio-Mutant Dr. Fessenden Boss ---------- */
  function drawFessendenV14(ctx, e, ptext) {
    const t = R.World ? R.World.time : 0;
    const isP2 = !!(e.enraged || e.phase >= 2 || e.hp < e.maxHp * 0.5);
    const sc = (e.def && e.def.scale ? e.def.scale : 1.3) * 1.06;
    const f = e.flash > 0 ? '#ffffff' : null;
    const walk = e.state === 'walk' || e.state === 'approach' ? Math.sin(e.anim || 0) : 0;
    const bob = Math.abs(walk) * 3 + Math.sin((e.anim || 0) * 0.5) * 1.5;

    ctx.save();
    ctx.scale(sc, sc);
    if (isP2) {
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, -56, 38, 62, 0, 0, TAU); ctx.stroke();
    }
    // Back glowing green bio-serum cylinder tank (weak-point!)
    ctx.fillStyle = f || '#0f172a'; ctx.fillRect(-28, -76 - bob, 14, 34);
    ctx.fillStyle = f || (isP2 ? '#a3e635' : '#22c55e'); ctx.fillRect(-25, -72 - bob, 8, 26);
    ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.strokeRect(-28, -76 - bob, 14, 34);

    // Legs
    poly(ctx, [[-12, -36 - bob], [-2, -36 - bob], [-6 - walk * 10, 0], [-16 - walk * 10, 0]], f || '#1e293b', OUT, 2);
    poly(ctx, [[4, -36 - bob], [14, -36 - bob], [16 + walk * 10, 0], [6 + walk * 10, 0]], f || '#334155', OUT, 2);

    // Torn white/green lab coat torso
    poly(ctx, [[-20, -76 - bob], [20, -76 - bob], [24, -22 - bob], [-24, -22 - bob]], f || '#f1f5f9', OUT, 2.2);
    poly(ctx, [[-10, -74 - bob], [10, -74 - bob], [8, -36 - bob], [-8, -36 - bob]], f || (isP2 ? '#15803d' : '#3b0764'), OUT, 1.5);
    if (isP2) {
      // Glowing bio-veins on chest
      ctx.strokeStyle = '#a3e635'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-6, -64 - bob); ctx.lineTo(2, -52 - bob); ctx.lineTo(8, -58 - bob); ctx.stroke();
    }

    // Mutated scaly dino claw arm!
    const atkX = e.state === 'attack' ? 38 : 22;
    poly(ctx, [[16, -68 - bob], [atkX, -58 - bob], [atkX + 8, -44 - bob], [12, -50 - bob]], f || '#15803d', OUT, 2.2);
    for (let cl = 0; cl < 3; cl++) {
      poly(ctx, [[atkX + 4, -52 + cl * 5 - bob], [atkX + 16, -54 + cl * 6 - bob], [atkX + 5, -48 + cl * 5 - bob]], '#fef9c3', OUT, 1.4);
    }

    // Wild-haired mad scientist head + cracked glowing glasses
    poly(ctx, [[-11, -98 - bob], [11, -98 - bob], [12, -77 - bob], [-10, -77 - bob]], f || (isP2 ? '#86efac' : '#e2b190'), OUT, 2);
    // Wild spiky white hair
    poly(ctx, [[-14, -90 - bob], [-19, -104 - bob], [-8, -100 - bob], [0, -110 - bob], [10, -102 - bob], [16, -108 - bob], [12, -92 - bob]], f || '#e2e8f0', OUT, 1.8);
    // Glowing green spectacles
    ctx.fillStyle = isP2 ? '#a3e635' : '#38bdf8';
    ctx.fillRect(0, -92 - bob, 11, 5);
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.strokeRect(0, -92 - bob, 11, 5);
    ctx.restore();
    if (e.stunT > 0 && R.Sprites.drawStunOverlay) R.Sprites.drawStunOverlay(ctx, -110 * sc);
    void ptext;
  }

  /* ---------- Detailed Pterodactyl & Baby Dino ---------- */
  function drawBabyDinoV14(ctx, b, t) {
    const hop = Math.abs(Math.sin((b.anim || t * 12))) * 6;
    ctx.save();
    ctx.translate(b.x, b.z - hop);
    ctx.scale(b.vx < 0 ? -0.58 : 0.58, 0.58);
    drawArcadeDinoBody(ctx, { kind: 'raptor', anim: b.anim || t * 12, state: 'walk', flash: 0, scale: 1, colors: { body: '#22c55e', belly: '#fef08a' }, t });
    ctx.restore();
  }

  // Wire into R.Sprites!
  R.Sprites.drawDinosaur = drawDinosaurV14;
  R.Sprites.drawMountedHero = drawMountedHeroV14;
  R.Sprites.drawWildMount = drawWildMountV14;
  R.Sprites.drawFessenden = drawFessendenV14;
  R.Sprites.drawBabyDino = drawBabyDinoV14;
  V14.drawArcadeDinoBody = drawArcadeDinoBody;
})(window.ROOK);
