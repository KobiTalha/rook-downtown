'use strict';
/* ============================================================================
   ROOK: DINO STREETS — v14.0.0 CPS-1 ARCADE FIGHTER SPRITE RENDERER
   Detailed full-body heroes (5 distinct builds/outfits), distinct enemy
   archetypes (zero recolor clones), armored multi-phase bosses with weak-point
   visuals, and smooth articulated multi-frame animation synced with hit-stop.
   ============================================================================ */
(function (R) {
  const V14 = R.V14;
  if (!V14) return;
  const TAU = Math.PI * 2;
  const clamp = R.clamp || ((v, a, b) => Math.max(a, Math.min(b, v)));
  const OUT = V14.OUTLINE || '#090d16';
  const shade = V14.shade;

  /* ---------- Low-level CPS-1 shaded primitives ---------- */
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
      ctx.fillRect(x + 1, y + 1, w - 2, Math.max(2, h * 0.16));
    }
    if (sh) {
      ctx.fillStyle = sh;
      if (ld >= 0) ctx.fillRect(x + 1, y + 1, Math.max(2, w * 0.28), h - 2);
      else ctx.fillRect(x + w - Math.max(2, w * 0.28), y + 1, Math.max(2, w * 0.26), h - 2);
    }
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
  }

  // Tapered anatomical limb segment with 3-tone shading & crisp 2px dark outline
  function drawLimbSeg(ctx, x1, y1, x2, y2, w1, w2, base, hi, sh) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const hw1 = w1 * 0.5, hw2 = w2 * 0.5;
    // Base silhouette with crisp outline
    poly(ctx, [
      [x1 + nx * hw1, y1 + ny * hw1],
      [x2 + nx * hw2, y2 + ny * hw2],
      [x2 - nx * hw2, y2 - ny * hw2],
      [x1 - nx * hw1, y1 - ny * hw1]
    ], base, OUT, 2);
    // Highlight ridge on upper/front edge
    if (hi) {
      ctx.strokeStyle = hi;
      ctx.lineWidth = Math.max(1.5, Math.min(w1, w2) * 0.24);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1 + nx * hw1 * 0.45, y1 + ny * hw1 * 0.45);
      ctx.lineTo(x2 + nx * hw2 * 0.45, y2 + ny * hw2 * 0.45);
      ctx.stroke();
    }
    // Core shadow ridge on lower/back edge
    if (sh) {
      ctx.strokeStyle = sh;
      ctx.lineWidth = Math.max(1.5, Math.min(w1, w2) * 0.28);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1 - nx * hw1 * 0.48, y1 - ny * hw1 * 0.48);
      ctx.lineTo(x2 - nx * hw2 * 0.48, y2 - ny * hw2 * 0.48);
      ctx.stroke();
    }
  }

  function drawBoot(ctx, x, y, w, h, base, accent, dir) {
    const hi = shade(base, 0.26);
    const sh = shade(base, -0.35);
    const d = dir || 1;
    poly(ctx, [
      [x - w * 0.42 * d, y - h],
      [x + w * 0.28 * d, y - h],
      [x + w * 0.58 * d, y - h * 0.32],
      [x + w * 0.62 * d, y],
      [x - w * 0.48 * d, y]
    ], base, OUT, 2);
    // Sole
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - w * 0.46, y - 3, w * 1.06, 3);
    // Toe highlight & cuff stripe
    ctx.fillStyle = hi;
    ctx.fillRect(x + (d > 0 ? 1 : -w * 0.42), y - h * 0.55, w * 0.34, 3);
    if (accent) {
      ctx.fillStyle = accent;
      ctx.fillRect(x - w * 0.38, y - h + 1, w * 0.68, 2.5);
    }
    ctx.fillStyle = sh;
    ctx.fillRect(x - w * 0.42, y - h + 4, w * 0.26, h - 7);
  }

  function drawGlovedFist(ctx, x, y, r, col, wrapCol) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = shade(col, 0.28);
    ctx.beginPath();
    ctx.arc(x + r * 0.2, y - r * 0.25, r * 0.52, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.stroke();
    // Knuckle ridge & wrist wrap
    ctx.strokeStyle = shade(col, -0.4);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.4, y + r * 0.1);
    ctx.lineTo(x + r * 0.45, y + r * 0.1);
    ctx.stroke();
    if (wrapCol) {
      ctx.fillStyle = wrapCol;
      ctx.fillRect(x - r * 0.65, y - r * 0.9, r * 1.3, 3);
    }
  }

  /* ---------- Archetype Resolver (5 Heroes + 14+ Enemies + Bosses) ---------- */
  function resolveArch(pal, opts) {
    if (opts.heroId) return opts.heroId;
    if (opts.enemyType) {
      const t = opts.enemyType;
      if (t === 'boss_vice' || t === 'boss_slisa') return 'boss_vice';
      if (t === 'boss_conductor') return 'boss_conductor';
      if (t === 'boss_fessenden') return 'boss_fessenden';
      if (t === 'boss_rival') return opts.rivalHeroId || 'rook';
      return t;
    }
    // Fallback inference for legacy callers (attract mode / replays / portraits)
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

  // Distinct anatomical body proportions per archetype (NO identical stick bodies!)
  function getProportions(arch) {
    switch (arch) {
      case 'jack':
        return { shW: 33, waistW: 24, torsoH: 33, legLen: 36, armLen: 30, headR: 12, bulk: 1.15 };
      case 'hanna':
        return { shW: 23, waistW: 16, torsoH: 29, legLen: 38, armLen: 26, headR: 11, bulk: 0.92 };
      case 'cyber':
        return { shW: 30, waistW: 20, torsoH: 32, legLen: 38, armLen: 29, headR: 11.5, bulk: 1.06 };
      case 'kai':
        return { shW: 27, waistW: 19, torsoH: 30, legLen: 37, armLen: 28, headR: 11.5, bulk: 1.0 };
      case 'rook':
        return { shW: 28, waistW: 20, torsoH: 31, legLen: 37, armLen: 28, headR: 11.5, bulk: 1.04 };
      case 'brawler':
      case 'brute':
        return { shW: 36, waistW: 27, torsoH: 35, legLen: 36, armLen: 31, headR: 12, bulk: 1.24 };
      case 'boss_vice':
        return { shW: 39, waistW: 30, torsoH: 37, legLen: 37, armLen: 33, headR: 12.5, bulk: 1.32 };
      case 'boss_conductor':
        return { shW: 37, waistW: 28, torsoH: 36, legLen: 36, armLen: 32, headR: 12, bulk: 1.26 };
      case 'knifer':
      case 'ninja':
      case 'assassin':
        return { shW: 24, waistW: 17, torsoH: 28, legLen: 35, armLen: 27, headR: 10.8, bulk: 0.92 };
      case 'shielder':
      case 'phalanx':
        return { shW: 31, waistW: 23, torsoH: 32, legLen: 35, armLen: 28, headR: 11.5, bulk: 1.12 };
      case 'summoner':
        return { shW: 26, waistW: 22, torsoH: 34, legLen: 37, armLen: 28, headR: 11, bulk: 1.0 };
      case 'medic':
        return { shW: 25, waistW: 19, torsoH: 31, legLen: 36, armLen: 27, headR: 11, bulk: 0.96 };
      case 'grenadier':
      case 'bomber':
        return { shW: 31, waistW: 24, torsoH: 32, legLen: 35, armLen: 28, headR: 11.5, bulk: 1.12 };
      default: // punk, gunner, sniper, commander, counterfighter, trapper
        return { shW: 27, waistW: 20, torsoH: 30, legLen: 36, armLen: 27, headR: 11.2, bulk: 1.0 };
    }
  }

  /* ---------- Detailed CPS-1 Head, Face & Hair/Headgear ---------- */
  function drawArcadeHead(ctx, hx, hy, r, arch, pal, opts, mood, t) {
    const f = opts.flash > 0 ? '#ffffff' : null;
    const skin = f || pal.skin || '#eab38f';
    const skinHi = f || shade(skin, 0.2);
    const skinSh = f || pal.skinShade || shade(skin, -0.22);
    const hair = f || pal.hair || '#1f161c';
    const hairHi = f || shade(hair, 0.3);
    const accent = f || pal.accent || '#38bdf8';
    const jacket = f || pal.jacket || pal.shirt || '#334155';

    ctx.save();
    ctx.translate(hx, hy);

    // Back hair / ponytail (behind head for Hanna & Kai)
    if (arch === 'hanna') {
      const sway = Math.sin(t * 7) * 3;
      poly(ctx, [
        [-r * 0.65, -r * 0.5],
        [-r * 1.55, -r * 0.1 + sway * 0.4],
        [-r * 1.85, r * 0.95 + sway],
        [-r * 1.25, r * 1.15 + sway],
        [-r * 0.72, r * 0.35]
      ], hair, OUT, 2);
      ctx.strokeStyle = hairHi;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.9, -r * 0.25);
      ctx.quadraticCurveTo(-r * 1.45, r * 0.3 + sway * 0.5, -r * 1.55, r * 0.85 + sway);
      ctx.stroke();
    } else if (arch === 'kai') {
      const sway = Math.sin(t * 8) * 2.5;
      poly(ctx, [
        [-r * 0.5, -r * 0.85],
        [-r * 1.45, -r * 0.45 + sway * 0.3],
        [-r * 1.55, r * 0.45 + sway],
        [-r * 0.85, r * 0.65 + sway * 0.5]
      ], hair, OUT, 2);
    }

    // Neck with cast shadow under jaw
    poly(ctx, [[-4.5, r * 0.65], [4.5, r * 0.65], [5.5, r * 1.25], [-5.5, r * 1.25]], skinSh, OUT, 1.8);

    // Sculpted head + jawline
    poly(ctx, [
      [-r * 0.82, -r * 0.72],
      [r * 0.78, -r * 0.72],
      [r * 0.96, -r * 0.05],
      [r * 0.86, r * 0.62],
      [r * 0.28, r * 0.98],
      [-r * 0.55, r * 0.88],
      [-r * 0.88, r * 0.25]
    ], skin, OUT, 2);

    // Cheek/brow cel-shading
    ctx.fillStyle = skinSh;
    ctx.fillRect(-r * 0.76, -r * 0.35, r * 0.42, r * 1.12);
    ctx.fillStyle = skinHi;
    ctx.fillRect(r * 0.22, -r * 0.4, r * 0.42, r * 0.35);

    // Ear
    ctx.fillStyle = skinSh;
    ctx.beginPath();
    ctx.arc(-r * 0.82, r * 0.08, 3.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Nose bridge highlight + shadow
    ctx.fillStyle = skinSh;
    ctx.fillRect(r * 0.52, -r * 0.02, 3, 4.5);

    // Face details by archetype
    if (arch === 'cyber') {
      // Metallic faceplate + glowing cyan optic visor!
      poly(ctx, [
        [-r * 0.85, -r * 0.85], [r * 0.85, -r * 0.85], [r * 0.98, r * 0.1],
        [r * 0.78, r * 0.92], [-r * 0.65, r * 0.86], [-r * 0.92, r * 0.1]
      ], f || '#94a3b8', OUT, 2);
      ctx.fillStyle = f || '#475569';
      ctx.fillRect(-r * 0.78, -r * 0.7, r * 0.5, r * 1.45);
      // Glowing cyan visor slit
      srect(ctx, -r * 0.18, -r * 0.32, r * 1.15, r * 0.44, f || '#0ea5e9', '#e0f2fe', '#0369a1', 1);
      // Helmet crest fin
      poly(ctx, [[-r * 0.4, -r * 0.85], [r * 0.3, -r * 1.38], [r * 0.75, -r * 0.82]], accent, OUT, 2);
      // Jaw vent lines
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(r * 0.1, r * 0.42, r * 0.55, 2);
      ctx.fillRect(r * 0.15, r * 0.64, r * 0.45, 2);
      ctx.restore();
      return;
    }

    if (arch === 'shielder' || arch === 'phalanx') {
      // Full tactical riot helmet + smoked ballistic visor
      poly(ctx, [
        [-r * 0.98, -r * 0.25], [-r * 0.88, -r * 1.08], [r * 0.72, -r * 1.08],
        [r * 1.02, -r * 0.35], [r * 0.96, r * 0.32], [-r * 0.95, r * 0.35]
      ], f || (arch === 'phalanx' ? '#0c4a6e' : '#1e3a8a'), OUT, 2);
      srect(ctx, -r * 0.12, -r * 0.45, r * 1.08, r * 0.62, f || '#0f172a', accent, '#020617', 1);
      // Chin strap
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-r * 0.4, r * 0.35); ctx.lineTo(r * 0.55, r * 0.82); ctx.stroke();
      ctx.restore();
      return;
    }

    if (arch === 'summoner') {
      // Hooded cultist cowl + horned skull-visor mask!
      poly(ctx, [
        [-r * 1.08, r * 0.75], [-r * 0.98, -r * 0.95], [0, -r * 1.35],
        [r * 0.98, -r * 0.85], [r * 1.02, r * 0.72]
      ], f || '#581c87', OUT, 2);
      poly(ctx, [[-r * 0.5, -r * 0.5], [r * 0.75, -r * 0.5], [r * 0.65, r * 0.68], [-r * 0.4, r * 0.68]], '#090d16', false);
      // Glowing magenta eyes
      ctx.fillStyle = '#f0abfc';
      ctx.fillRect(0, -r * 0.18, 4.5, 3);
      ctx.fillRect(r * 0.45, -r * 0.18, 4.5, 3);
      // Gold hood trim & horns
      poly(ctx, [[-r * 0.65, -r * 0.88], [-r * 1.05, -r * 1.48], [-r * 0.25, -r * 1.05]], '#fde047', OUT, 1.5);
      poly(ctx, [[r * 0.52, -r * 0.88], [r * 0.92, -r * 1.48], [r * 0.22, -r * 1.05]], '#fde047', OUT, 1.5);
      ctx.restore();
      return;
    }

    // Expressive eyes (sclera + pupil + intense eyebrow)
    const eyeY = -r * 0.16;
    const isEnraged = !!(opts.enraged || opts.bossPhase >= 2);
    if (arch === 'brawler' || arch === 'brute') {
      // Tough street shades + battle scar
      srect(ctx, -r * 0.05, eyeY - 2.5, r * 1.02, 6, '#0f172a', '#38bdf8', '#020617', 1);
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-r * 0.18, -r * 0.45); ctx.lineTo(r * 0.08, r * 0.52); ctx.stroke();
    } else if (arch === 'grenadier' || arch === 'bomber') {
      // Yellow blast goggles
      srect(ctx, -r * 0.1, eyeY - 3, r * 1.05, 7, '#facc15', '#fef9c3', '#a16207', 1);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-r * 0.86, eyeY - 1, r * 0.78, 3);
    } else {
      // Crisp arcade eye (white sclera + dark iris + bright glint)
      ctx.fillStyle = isEnraged ? '#fde047' : '#ffffff';
      ctx.fillRect(r * 0.16, eyeY - 1.5, 6.2, 4.2);
      ctx.fillStyle = isEnraged ? '#ef4444' : '#0f172a';
      ctx.fillRect(r * 0.4, eyeY - 1.2, 3.0, 3.6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(r * 0.24, eyeY - 1.0, 1.4, 1.4);
      // Fierce angled eyebrow
      ctx.strokeStyle = hair === '#ffffff' ? '#334155' : hair;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(r * 0.04, eyeY - 4.2);
      ctx.lineTo(r * 0.76, eyeY - (mood === 'hurt' ? 4.8 : 2.2));
      ctx.stroke();
      if (arch === 'gunner' || arch === 'sniper') {
        // Red targeting monocle
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(r * 0.18, eyeY - 3, 7, 6.5);
      }
      if (arch === 'boss_vice') {
        // Red war-paint stripe across eye + scar
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-r * 0.25, eyeY - 1, r * 0.42, 3.5);
      }
    }

    // Mouth / Stubble / Mask
    if (arch === 'knifer' || arch === 'ninja' || arch === 'assassin') {
      // Lower-face bandana mask
      poly(ctx, [[-r * 0.75, r * 0.18], [r * 0.94, r * 0.15], [r * 0.78, r * 0.92], [-r * 0.55, r * 0.88]], f || (arch === 'knifer' ? '#7f1d1d' : '#111827'), OUT, 1.8);
    } else {
      if (arch === 'jack' || arch === 'boss_vice') {
        // Rugged jaw stubble
        ctx.fillStyle = 'rgba(15,23,42,0.22)';
        ctx.fillRect(-r * 0.1, r * 0.32, r * 0.88, r * 0.56);
      }
      if (mood === 'attack' || mood === 'hurt' || isEnraged) {
        // Open shouting battle mouth with white teeth
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(r * 0.22, r * 0.36, 5.5, 4.2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(r * 0.26, r * 0.38, 4.6, 1.6);
      } else {
        // Determined arcade grit line
        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(r * 0.2, r * 0.46);
        ctx.lineTo(r * 0.68, r * 0.42);
        ctx.stroke();
      }
    }

    // Distinct Hair & Headgear per archetype!
    if (arch === 'rook') {
      // Iconic Mustafa forward-brim yellow baseball cap + dark side-locks!
      ctx.fillStyle = hair;
      ctx.fillRect(-r * 0.88, -r * 0.55, r * 0.62, r * 0.65);
      poly(ctx, [
        [-r * 0.96, -r * 0.42], [-r * 0.84, -r * 1.12], [r * 0.72, -r * 1.12], [r * 0.92, -r * 0.42]
      ], f || pal.cap || '#facc15', OUT, 2);
      // Cap highlight + forward brim
      ctx.fillStyle = f || shade(pal.cap || '#facc15', 0.35);
      ctx.fillRect(-r * 0.55, -r * 0.98, r * 0.9, 3.5);
      poly(ctx, [[r * 0.15, -r * 0.5], [r * 1.48, -r * 0.38], [r * 1.38, -r * 0.16], [r * 0.15, -r * 0.26]], f || shade(pal.cap || '#facc15', -0.18), OUT, 2);
      // Front emblem
      ctx.fillStyle = accent;
      ctx.fillRect(r * 0.3, -r * 0.86, 4.5, 4.5);
    } else if (arch === 'jack') {
      // Swept-back classic garage-brawler dark pompadour!
      poly(ctx, [
        [-r * 0.95, r * 0.05], [-r * 1.08, -r * 0.85], [-r * 0.25, -r * 1.28],
        [r * 0.92, -r * 1.18], [r * 1.18, -r * 0.78], [r * 0.65, -r * 0.48], [-r * 0.48, -r * 0.35]
      ], hair, OUT, 2);
      ctx.strokeStyle = hairHi;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 1.0); ctx.lineTo(r * 0.75, -r * 0.94); ctx.stroke();
    } else if (arch === 'hanna') {
      // Sculpted bangs + bright cyan tactical headband
      poly(ctx, [
        [-r * 0.92, 0], [-r * 0.92, -r * 1.05], [r * 0.68, -r * 1.05], [r * 0.95, -r * 0.48], [r * 0.12, -r * 0.45]
      ], hair, OUT, 2);
      srect(ctx, -r * 0.92, -r * 0.72, r * 1.78, 4.5, accent, '#e0f2fe', shade(accent, -0.3), 1);
    } else if (arch === 'kai') {
      // Wild spiky jungle hair + tribal headband with white dino fang
      poly(ctx, [
        [-r * 1.02, -r * 0.35], [-r * 1.15, -r * 1.15], [-r * 0.42, -r * 1.38],
        [r * 0.22, -r * 1.42], [r * 0.98, -r * 1.02], [r * 0.85, -r * 0.45], [-r * 0.6, -r * 0.45]
      ], hair, OUT, 2);
      srect(ctx, -r * 0.92, -r * 0.64, r * 1.82, 5, '#b45309', '#fde047', '#78350f', 1);
      poly(ctx, [[r * 0.22, -r * 0.68], [r * 0.56, -r * 0.68], [r * 0.4, -r * 0.28]], '#fef9c3', OUT, 1.3);
    } else if (arch === 'punk') {
      // Iconic tall spiky hot-pink punk mohawk!
      poly(ctx, [
        [-r * 0.65, -r * 0.68], [-r * 0.92, -r * 1.55], [-r * 0.3, -r * 1.18],
        [0, -r * 1.78], [r * 0.35, -r * 1.18], [r * 0.88, -r * 1.62], [r * 0.78, -r * 0.62]
      ], hair, OUT, 2);
      ctx.fillStyle = hairHi;
      ctx.fillRect(-r * 0.08, -r * 1.48, 3.5, r * 0.65);
    } else if (arch === 'brawler' || arch === 'brute') {
      // Broad blond/dark flat-top crew cut
      poly(ctx, [
        [-r * 0.92, -r * 0.35], [-r * 0.92, -r * 1.18], [r * 0.92, -r * 1.18], [r * 0.88, -r * 0.45], [-r * 0.48, -r * 0.42]
      ], hair, OUT, 2);
      ctx.fillStyle = hairHi;
      ctx.fillRect(-r * 0.72, -r * 1.12, r * 1.44, 3);
    } else if (arch === 'knifer' || arch === 'ninja' || arch === 'assassin') {
      // Hooded cowl over forehead
      poly(ctx, [
        [-r * 1.05, r * 0.35], [-r * 1.02, -r * 0.98], [r * 0.78, -r * 1.05], [r * 1.04, -r * 0.35], [-r * 0.35, -r * 0.35]
      ], f || (arch === 'knifer' ? '#7f1d1d' : '#111827'), OUT, 2);
    } else if (arch === 'gunner' || arch === 'sniper' || arch === 'commander') {
      // Peaked military beret / officer cap
      poly(ctx, [
        [-r * 0.98, -r * 0.48], [-r * 1.12, -r * 1.05], [r * 0.78, -r * 1.18], [r * 1.05, -r * 0.52]
      ], f || (arch === 'commander' ? '#991b1b' : '#365314'), OUT, 2);
      poly(ctx, [[r * 0.25, -r * 0.56], [r * 1.38, -r * 0.42], [r * 1.25, -r * 0.28], [r * 0.25, -r * 0.38]], '#0f172a', OUT, 1.5);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(r * 0.2, -r * 0.92, 5, 4);
    } else if (arch === 'medic') {
      // White medic cap with bright green cross + headset
      poly(ctx, [[-r * 0.88, -r * 0.45], [-r * 0.82, -r * 1.08], [r * 0.82, -r * 1.08], [r * 0.88, -r * 0.45]], '#f8fafc', OUT, 2);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(r * 0.15, -r * 0.95, 3.5, 8);
      ctx.fillRect(-r * 0.04, -r * 0.76, 8, 3.5);
    } else if (arch === 'trapper') {
      // Wide-brim ranger hat
      poly(ctx, [[-r * 1.48, -r * 0.45], [r * 1.48, -r * 0.45], [r * 1.28, -r * 0.28], [-r * 1.28, -r * 0.28]], '#78350f', OUT, 2);
      poly(ctx, [[-r * 0.8, -r * 0.45], [-r * 0.65, -r * 1.18], [r * 0.65, -r * 1.18], [r * 0.8, -r * 0.45]], '#92400e', OUT, 2);
    } else if (arch === 'boss_vice') {
      // Butcher boss: spiked metal mohawk crest + scarred dome!
      poly(ctx, [
        [-r * 0.55, -r * 0.72], [-r * 0.35, -r * 1.52], [0, -r * 1.02],
        [r * 0.25, -r * 1.58], [r * 0.62, -r * 0.72]
      ], isEnraged ? '#f97316' : '#dc2626', OUT, 2);
      // Brow metal plate
      srect(ctx, -r * 0.85, -r * 0.76, r * 1.65, 5, '#475569', '#cbd5e1', '#1e293b', 1);
    } else if (arch === 'boss_conductor') {
      // Iron engineer helmet + glowing furnace goggles
      poly(ctx, [[-r * 1.02, -r * 0.38], [-r * 0.92, -r * 1.22], [r * 0.92, -r * 1.22], [r * 1.05, -r * 0.38]], '#78350f', OUT, 2);
      srect(ctx, -r * 0.08, -r * 0.42, r * 1.04, 7, '#f97316', '#fef08a', '#9a3412', 1);
    } else if (arch === 'counterfighter') {
      // Martial headband + spiky hair
      poly(ctx, [[-r * 0.95, -r * 0.42], [-r * 0.85, -r * 1.18], [r * 0.85, -r * 1.15], [r * 0.92, -r * 0.45]], hair, OUT, 2);
      srect(ctx, -r * 0.92, -r * 0.65, r * 1.84, 5, '#ef4444', '#fca5a5', '#991b1b', 1);
    } else {
      // Default detailed sculpted hair
      poly(ctx, [[-r * 0.92, -r * 0.2], [-r * 0.88, -r * 1.05], [r * 0.8, -r * 1.02], [r * 0.92, -r * 0.45], [-r * 0.4, -r * 0.4]], hair, OUT, 2);
    }

    ctx.restore();
  }

  /* ---------- Detailed Weapon Renderer in Hand ---------- */
  function drawHeldWeapon(ctx, wx, wy, weaponId, elemColor, arch, opts, t) {
    ctx.save();
    ctx.translate(wx, wy);
    const isEnraged = !!(opts.enraged || opts.bossPhase >= 2);
    if (opts.isBoss && arch === 'boss_vice') {
      // Giant serrated Butcher Cleaver + visible Cleaver Guard weak-point!
      ctx.rotate(-0.28);
      srect(ctx, -6, -4, 14, 8, '#78350f', '#d97706', '#451a03', 1);
      // Glowing weak-point guard buckle
      const guardCol = isEnraged ? '#f97316' : '#facc15';
      srect(ctx, 6, -12, 8, 24, guardCol, '#fef9c3', '#a16207', 1);
      // Huge beveled steel blade
      poly(ctx, [
        [14, -15], [64, -20], [68, 4], [58, 12], [14, 10]
      ], isEnraged ? '#fca5a5' : '#e2e8f0', OUT, 2.2);
      // Bevel sheen + fiery/blood edge
      poly(ctx, [[16, -13], [62, -17], [63, -8], [16, -6]], isEnraged ? '#ef4444' : '#ffffff', false);
      poly(ctx, [[16, 4], [60, 4], [56, 10], [16, 8]], isEnraged ? '#f97316' : '#94a3b8', false);
      // Cleaver hang hole
      ctx.fillStyle = '#090d16';
      ctx.beginPath(); ctx.arc(54, -8, 3.2, 0, TAU); ctx.fill();
      ctx.restore();
      return;
    }
    if (opts.isKnife || weaponId === 'knife') {
      srect(ctx, -4, -3, 10, 6, '#78350f', '#b45309', '#451a03', 1);
      poly(ctx, [[6, -3], [28, -5], [32, 0], [24, 4], [6, 3]], '#e2e8f0', OUT, 1.8);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(8, -3, 18, 2);
    } else if (weaponId === 'katana') {
      srect(ctx, -6, -3, 14, 6, '#1e293b', '#475569', '#090d16', 1);
      srect(ctx, 8, -7, 4, 14, '#facc15', '#fef08a', '#a16207', 1);
      poly(ctx, [[12, -3.5], [56, -6], [62, -2], [54, 2], [12, 2.5]], elemColor || '#e0f2fe', OUT, 1.8);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(14, -3.5, 42, 1.8);
    } else if (weaponId === 'pipe' || weaponId === 'env_pipe') {
      srect(ctx, -4, -4, 46, 8, '#cbd5e1', '#f8fafc', '#64748b', 1);
      srect(ctx, 28, -5.5, 10, 11, weaponId === 'env_pipe' ? '#ef4444' : '#38bdf8', '#ffffff', '#0f172a', 1);
    } else if (weaponId === 'env_signpost') {
      srect(ctx, -4, -3.5, 44, 7, '#94a3b8', '#e2e8f0', '#475569', 1);
      poly(ctx, [[34, -14], [52, -14], [58, -6], [58, 6], [52, 14], [34, 14], [28, 6], [28, -6]], '#dc2626', '#ffffff', 2);
    } else if (weaponId === 'taser') {
      srect(ctx, -4, -5, 28, 10, '#1e3a8a', '#38bdf8', '#0f172a', 1);
      const spark = 0.5 + 0.5 * Math.sin(t * 30);
      ctx.fillStyle = spark > 0.4 ? '#fde047' : '#38bdf8';
      ctx.beginPath(); ctx.arc(27, 0, 5.5, 0, TAU); ctx.fill();
    } else if (weaponId === 'bazooka') {
      srect(ctx, -18, -8, 56, 14, '#3f6212', '#84cc16', '#1a2e05', 1);
      srect(ctx, 32, -10, 8, 18, '#ef4444', '#fca5a5', '#991b1b', 1);
    } else if (weaponId === 'flamethrower' || opts.isFlamer) {
      srect(ctx, -8, -7, 40, 12, '#ea580c', '#fb923c', '#9a3412', 1);
      srect(ctx, 2, 5, 18, 8, '#991b1b', '#ef4444', '#450a0a', 1);
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(36, -1, 5 + Math.sin(t * 26) * 2, 0, TAU); ctx.fill();
    } else if (weaponId === 'uzi' || weaponId === 'revolver' || arch === 'gunner' || arch === 'sniper') {
      srect(ctx, -4, -6, 26, 9, '#334155', '#94a3b8', '#0f172a', 1);
      srect(ctx, 0, 3, 7, 10, '#1e293b', '#475569', '#090d16', 1);
      if (arch === 'sniper') srect(ctx, 18, -4.5, 22, 4, '#475569', '#cbd5e1', '#0f172a', 1);
    } else if (arch === 'summoner') {
      // Conduit staff + glowing orb
      srect(ctx, -3, -38, 6, 72, '#581c87', '#c084fc', '#2e1065', 1);
      const p = 1 + Math.sin(t * 10) * 0.15;
      ctx.fillStyle = '#e879f9';
      ctx.beginPath(); ctx.arc(0, -44, 9 * p, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-2, -46, 3.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, -44, 9 * p, 0, TAU); ctx.stroke();
    }
    if (elemColor && weaponId) {
      ctx.strokeStyle = elemColor;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.moveTo(8, -5); ctx.lineTo(38, -5); ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- Detailed Tactical Riot Shield ---------- */
  function drawRiotShield(ctx, x, y, isPhalanx, broken, flash) {
    if (broken) return;
    ctx.save();
    ctx.translate(x, y);
    const col = flash > 0 ? '#ffffff' : (isPhalanx ? '#0284c7' : '#1d4ed8');
    const hi = flash > 0 ? '#ffffff' : (isPhalanx ? '#38bdf8' : '#60a5fa');
    const sh = flash > 0 ? '#ffffff' : '#0f172a';
    // Beveled hexagonal ballistic shield
    poly(ctx, [
      [-10, -34], [10, -30], [12, 24], [6, 34], [-10, 32]
    ], col, OUT, 2.2);
    // Metallic vertical sheen
    ctx.fillStyle = hi;
    ctx.fillRect(2, -26, 6, 52);
    ctx.fillStyle = sh;
    ctx.fillRect(-8, -28, 5, 56);
    // Viewport ballistic slit
    srect(ctx, -6, -22, 14, 9, '#0f172a', '#67e8f9', '#020617', 1);
    // Hazard chevron stripe + rivets
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-7, 14, 15, 5);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-4, 14, 4, 5);
    ctx.fillRect(3, 14, 4, 5);
    ctx.restore();
  }

  /* ---------- MAIN DETAILED FULL-BODY ARCADE FIGHTER RENDERER ---------- */
  function drawArcadeFighter(ctx, pal, opts) {
    pal = pal || {
      skin: '#eab38f', jacket: '#334155', shirt: '#e2e8f0',
      pants: '#1e293b', boots: '#0f172a', hair: '#111827', accent: '#fde047'
    };
    const o = opts || {};
    const arch = resolveArch(pal, o);
    const pr = getProportions(arch);
    const Wd = R.World;
    const t = (Wd && Wd.time) || 0;
    const light = V14.getStageLighting();
    const lDir = light.dir;
    const q = V14.getQuality();

    // Hit-stop micro-vibration sync!
    const inHitstop = !!(Wd && Wd.hitstop > 0 && (o.flash > 0 || o.state === 'attack' || o.state === 'hurt'));
    const hsVib = inHitstop ? Math.sin(performance.now() * 0.12) * 1.8 : 0;

    // Bigger heroic CPS-1 arcade scale (~1.12x over legacy tiny stick scale)
    const baseScale = (o.scale || 1) * 1.08;
    ctx.save();
    if (hsVib) ctx.translate(hsVib, 0);
    ctx.scale(baseScale, baseScale);

    const f = o.flash > 0 ? '#ffffff' : null;
    const skin = f || pal.skin || '#eab38f';
    const skinHi = f || shade(skin, 0.22);
    const skinSh = f || pal.skinShade || shade(skin, -0.22);
    const jacket = f || pal.jacket || pal.shirt || '#334155';
    const jacketHi = f || pal.jacketLight || shade(jacket, 0.28);
    const jacketSh = f || pal.jacketDark || shade(jacket, -0.32);
    const shirt = f || pal.shirt || '#f8fafc';
    const shirtSh = f || shade(shirt, -0.2);
    const pants = f || pal.pants || '#1e293b';
    const pantsHi = f || shade(pants, 0.24);
    const pantsSh = f || pal.pantsDark || shade(pants, -0.32);
    const boots = f || pal.boots || '#111827';
    const accent = f || pal.accent || '#fbbf24';
    const isEnraged = !!(o.enraged || o.bossPhase >= 2);
    const state = o.state || 'idle';
    const anim = o.anim || 0;

    // Elite / Rival / Rage / Boss Phase-2 Auras
    if (o.elite && R.Sprites && R.Sprites.drawEliteAura) R.Sprites.drawEliteAura(ctx, o.elite);
    if (o.isRival) {
      ctx.save();
      const pulse = 1 + Math.sin(t * 14) * 0.09;
      ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(0, -52, 34 * pulse, 58 * pulse, 0, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(168,85,247,0.16)'; ctx.fill();
      ctx.restore();
    }
    if (o.rageOn || (o.isBoss && isEnraged)) {
      ctx.save();
      const pulse = 1 + Math.sin(t * 18) * 0.08;
      ctx.strokeStyle = o.isBoss ? '#ef4444' : '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, -52, 33 * pulse, 58 * pulse, 0, 0, TAU); ctx.stroke();
      ctx.fillStyle = o.isBoss ? 'rgba(239,68,68,0.14)' : 'rgba(249,115,22,0.14)'; ctx.fill();
      ctx.restore();
    }

    // ---------- KNOCKDOWN / DEAD / GET-UP MULTI-FRAME POSES ----------
    if (state === 'down' || state === 'dead' || state === 'thrown') {
      const gettingUp = state === 'down' && typeof o.stateT === 'number' && o.stateT > 0 && o.stateT < 0.26;
      if (gettingUp) {
        // Get-up push-off-one-knee pose!
        ctx.save();
        ctx.translate(0, -4);
        drawLimbSeg(ctx, -8, -18, -20, -2, 11, 9, pants, pantsHi, pantsSh);
        drawBoot(ctx, -22, 0, 14, 7, boots, accent, 1);
        drawLimbSeg(ctx, 6, -20, 14, -10, 11, 9, pants, pantsHi, pantsSh);
        drawBoot(ctx, 14, 0, 14, 7, boots, accent, 1);
        poly(ctx, [[-14, -44], [12, -46], [10, -18], [-12, -16]], jacket, OUT, 2);
        drawLimbSeg(ctx, 8, -40, 16, -4, 9, 8, jacket, jacketHi, jacketSh);
        drawGlovedFist(ctx, 16, -2, 5.5, skin, accent);
        drawArcadeHead(ctx, 6, -54, pr.headR, arch, pal, o, 'hurt', t);
        ctx.restore();
        ctx.restore();
        return;
      }
      // Detailed full-body flat knockdown / air tumble!
      ctx.save();
      ctx.translate(0, state === 'thrown' ? -34 : -13);
      ctx.rotate(state === 'thrown' ? anim * 0.85 : -Math.PI * 0.48);
      drawLimbSeg(ctx, -5, -4, -7, 30, 11, 9, pants, pantsHi, pantsSh);
      drawLimbSeg(ctx, 6, -4, 10, 28, 11, 9, pants, pantsHi, pantsSh);
      drawBoot(ctx, -7, 32, 13, 7, boots, accent, 1);
      drawBoot(ctx, 11, 30, 13, 7, boots, accent, 1);
      poly(ctx, [[-14, -36], [14, -36], [11, -4], [-11, -4]], jacket, OUT, 2);
      ctx.fillStyle = shirt; ctx.fillRect(-5, -34, 10, 26);
      drawLimbSeg(ctx, -12, -32, -22, -12, 9, 7, jacket, jacketHi, jacketSh);
      drawLimbSeg(ctx, 12, -32, 20, -10, 9, 7, jacket, jacketHi, jacketSh);
      drawArcadeHead(ctx, 0, -48, pr.headR, arch, pal, o, 'hurt', t);
      ctx.restore();
      ctx.restore();
      return;
    }

    // Wake-up Tech Roll tuck silhouette
    if (state === 'techRoll') {
      ctx.save();
      ctx.translate(0, -30);
      ctx.rotate(t * 22);
      ctx.fillStyle = jacket; ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3; ctx.stroke();
      srect(ctx, -14, -7, 28, 14, accent, '#ffffff', shade(accent, -0.3), 1);
      ctx.restore();
      ctx.restore();
      return;
    }

    // ---------- MULTI-FRAME ARTICULATED POSE KINEMATICS ----------
    const isMoving = state === 'walk' || state === 'dash' || state === 'approach' || state === 'tackle';
    const isDash = state === 'dash' || state === 'tackle' || state === 'dashAttack';
    const attacking = state === 'attack' || state === 'heavy' || state === 'backAttack' || state === 'dashAttack' ||
      state === 'jumpKick' || state === 'special' || state === 'charge' || state === 'uppercut' ||
      state === 'tackle' || state === 'sweep' || state === 'divekick' || state === 'reversal';
    const isTaunt = state === 'taunt' || state === 'victory';
    const isHurt = state === 'hurt';
    const isBlock = state === 'block';

    const stride = isMoving ? Math.sin(anim * (isDash ? 1.35 : 1.0)) : 0;
    const strideCos = isMoving ? Math.cos(anim * (isDash ? 1.35 : 1.0)) : 0;
    const breath = isMoving ? Math.abs(stride) * 3.8 : Math.sin(anim * 0.55) * 1.8;
    const lean = isDash ? 8 : isHurt ? -7 : attacking ? 5 : state === 'sweep' ? 4 : 0;

    const hipY = (state === 'sweep' ? -22 : -pr.legLen) - breath;
    const shY = hipY - pr.torsoH;
    const torsoX = lean * 0.55;

    // Special / Reversal wind-vortex rings
    if (state === 'special' || state === 'reversal') {
      ctx.save();
      ctx.strokeStyle = state === 'reversal' ? '#38bdf8' : accent;
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.ellipse(0, -52, 68, 20, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(0, -38, 52, 14, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }

    // Flowing scarf / bandana / commander capelet (behind torso!)
    if (arch === 'rook' || arch === 'kai' || arch === 'ninja' || arch === 'assassin' || arch === 'commander') {
      const wave1 = Math.sin(t * 11 + anim * 0.3) * 4;
      const wave2 = Math.cos(t * 9 + anim * 0.4) * 5;
      const tailCol = arch === 'commander' ? '#dc2626' : arch === 'ninja' || arch === 'assassin' ? '#ef4444' : accent;
      const tailLen = arch === 'commander' ? 40 : isDash ? 36 : 26;
      poly(ctx, [
        [torsoX - 8, shY + 2],
        [torsoX - 10 - tailLen * 0.55, shY + 5 + wave1],
        [torsoX - 12 - tailLen, shY + 13 + wave2],
        [torsoX - 10 - tailLen * 0.88, shY + (arch === 'commander' ? 28 : 19) + wave2],
        [torsoX - 8, shY + (arch === 'commander' ? 18 : 10)]
      ], tailCol, OUT, 1.8);
    }

    // Back-slung gear (fuel tank for grenadier/flamer, scabbard for ninja, bio-pack for medic)
    if (arch === 'grenadier' || arch === 'bomber' || o.isFlamer) {
      srect(ctx, torsoX - pr.shW * 0.65 - 8, shY + 2, 12, 26, '#ea580c', '#fdba74', '#9a3412', lDir);
      srect(ctx, torsoX - pr.shW * 0.65 - 6, shY - 3, 8, 5, '#cbd5e1', '#ffffff', '#475569', lDir);
    } else if (arch === 'medic') {
      srect(ctx, torsoX - pr.shW * 0.62 - 6, shY + 4, 10, 22, '#0f766e', '#5eead4', '#042f2e', lDir);
    } else if (arch === 'ninja' || arch === 'assassin') {
      ctx.save();
      ctx.translate(torsoX - 6, shY + 8);
      ctx.rotate(-0.65);
      srect(ctx, -3, -28, 6, 44, '#1e293b', '#64748b', '#090d16', 1);
      ctx.restore();
    }

    // ---------- BACK ARM ----------
    const bShX = torsoX - pr.shW * 0.38;
    const bShY = shY + 6;
    let bElX = bShX - 8 - stride * 8;
    let bElY = bShY + 14;
    let bHaX = bElX + 5 - stride * 9;
    let bHaY = bElY + 9;
    if (isBlock) {
      bElX = torsoX + 8; bElY = shY + 14; bHaX = torsoX + 16; bHaY = shY + 1;
    } else if (isTaunt) {
      bElX = bShX - 12; bElY = bShY - 4; bHaX = bShX - 16; bHaY = bShY - 19;
    } else if (attacking && o.comboStep === 2) {
      bElX = torsoX + 18; bElY = shY + 6; bHaX = torsoX + 36; bHaY = shY + 4;
    }
    const bareArms = arch === 'punk' || arch === 'brawler' || arch === 'brute' || arch === 'kai';
    const armCol = bareArms ? skin : jacket;
    const armHi = bareArms ? skinHi : jacketHi;
    const armSh = bareArms ? skinSh : jacketSh;
    const forearmCol = (arch === 'jack' || bareArms || arch === 'hanna') ? skin : jacket;
    const forearmHi = (arch === 'jack' || bareArms || arch === 'hanna') ? skinHi : jacketHi;
    const forearmSh = (arch === 'jack' || bareArms || arch === 'hanna') ? skinSh : jacketSh;
    const armW = 9.5 * pr.bulk;

    drawLimbSeg(ctx, bShX, bShY, bElX, bElY, armW, armW * 0.88, shade(armCol, -0.15), armCol, armSh);
    drawLimbSeg(ctx, bElX, bElY, bHaX, bHaY, armW * 0.86, armW * 0.72, shade(forearmCol, -0.14), forearmCol, forearmSh);
    drawGlovedFist(ctx, bHaX, bHaY, 5.2 * pr.bulk, arch === 'rook' ? '#dc2626' : arch === 'cyber' ? '#0ea5e9' : skin, accent);

    // ---------- ARTICULATED LEGS (BACK + FRONT) ----------
    const legW = 12 * pr.bulk;
    const calfW = 10 * pr.bulk;
    const bHipX = torsoX - 5;
    const fHipX = torsoX + 6;

    // Back leg
    let bKneeX = bHipX - 4 - stride * 11;
    let bKneeY = hipY + pr.legLen * 0.48 - Math.max(0, -strideCos) * 4;
    let bFootX = bHipX - 8 - stride * 18;
    let bFootY = -2 - Math.max(0, -strideCos) * 6;

    // Front leg
    let fKneeX = fHipX + 6 + stride * 11;
    let fKneeY = hipY + pr.legLen * 0.48 - Math.max(0, strideCos) * 4;
    let fFootX = fHipX + 9 + stride * 18;
    let fFootY = -2 - Math.max(0, strideCos) * 6;

    if (state === 'jump' || state === 'jumpKick' || state === 'divekick') {
      bKneeX = bHipX - 10; bKneeY = hipY + 12; bFootX = bHipX - 16; bFootY = hipY + 28;
      if (state === 'jumpKick' || state === 'divekick') {
        fKneeX = fHipX + 22; fKneeY = hipY + 6; fFootX = fHipX + 42; fFootY = hipY + (state === 'divekick' ? 18 : 2);
      } else {
        fKneeX = fHipX + 12; fKneeY = hipY + 10; fFootX = fHipX + 4; fFootY = hipY + 26;
      }
    } else if (state === 'sweep') {
      bKneeX = bHipX - 12; bKneeY = -10; bFootX = bHipX - 18; bFootY = -2;
      fKneeX = fHipX + 20; fKneeY = -8; fFootX = fHipX + 44; fFootY = -4;
    } else if (attacking && (o.comboStep === 4 || state === 'backAttack')) {
      // High spinning roundhouse kick!
      fKneeX = fHipX + 22; fKneeY = hipY - 8; fFootX = fHipX + 46; fFootY = hipY - 18;
    } else if (attacking && o.comboStep === 3 && arch === 'rook') {
      // Rising flying knee strike!
      fKneeX = fHipX + 22; fKneeY = hipY - 10; fFootX = fHipX + 14; fFootY = hipY + 8;
    }

    // Draw back leg
    drawLimbSeg(ctx, bHipX, hipY, bKneeX, bKneeY, legW, calfW, shade(pants, -0.18), pants, pantsSh);
    drawLimbSeg(ctx, bKneeX, bKneeY, bFootX, bFootY - 4, calfW, calfW * 0.82, shade(pants, -0.2), pants, pantsSh);
    drawBoot(ctx, bFootX, bFootY + 2, 15 * pr.bulk, 8, shade(boots, -0.15), accent, 1);

    // Draw front leg
    const legSkin = arch === 'kai'; // Kai wears rugged jungle shorts + shin wraps!
    drawLimbSeg(ctx, fHipX, hipY, fKneeX, fKneeY, legW, calfW, pants, pantsHi, pantsSh);
    drawLimbSeg(ctx, fKneeX, fKneeY, fFootX, fFootY - 4, calfW, calfW * 0.82, legSkin ? skin : pants, legSkin ? skinHi : pantsHi, legSkin ? skinSh : pantsSh);
    // Knee pad / thigh strap details
    if (arch === 'hanna') {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(fHipX - 1, (hipY + fKneeY) * 0.5 - 2, 11, 4);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(fHipX + 5, (hipY + fKneeY) * 0.5 - 6, 3, 10); // hip knife sheath!
    } else if (arch === 'cyber' || arch === 'shielder' || arch === 'phalanx') {
      srect(ctx, fKneeX - 5, fKneeY - 4, 10, 8, '#cbd5e1', '#ffffff', '#475569', lDir);
    }
    drawBoot(ctx, fFootX, fFootY + 2, 16 * pr.bulk, arch === 'hanna' ? 12 : 8.5, boots, arch === 'rook' ? '#ffffff' : accent, 1);

    // ---------- DETAILED LAYERED TORSO ----------
    const sw = pr.shW * 0.5;
    const ww = pr.waistW * 0.5;
    // Main shaded torso silhouette (trapezoidal athletic V-taper!)
    poly(ctx, [
      [torsoX - sw, shY],
      [torsoX + sw, shY],
      [torsoX + ww, hipY + 3],
      [torsoX - ww, hipY + 3]
    ], jacket, OUT, 2.2);

    // Directional cel-shading on torso
    poly(ctx, [
      [torsoX - sw + 2, shY + 2],
      [torsoX - sw * 0.25, shY + 2],
      [torsoX - ww * 0.2, hipY + 1],
      [torsoX - ww + 2, hipY + 1]
    ], jacketSh, false);
    poly(ctx, [
      [torsoX + sw * 0.35, shY + 2],
      [torsoX + sw - 2, shY + 2],
      [torsoX + ww - 2, hipY + 1],
      [torsoX + ww * 0.3, hipY + 1]
    ], jacketHi, false);

    // Archetype-specific outfit layering (NO recolor clones!)
    if (arch === 'rook' || arch === 'jack' || arch === 'hanna') {
      // Open arcade jacket over inner tank/shirt + upturned lapels!
      const innerW = arch === 'hanna' ? 11 : 12;
      poly(ctx, [
        [torsoX - innerW * 0.4, shY + 1], [torsoX + innerW * 0.72, shY + 1],
        [torsoX + innerW * 0.55, hipY + 1], [torsoX - innerW * 0.35, hipY + 1]
      ], shirt, OUT, 1.4);
      ctx.fillStyle = shirtSh;
      ctx.fillRect(torsoX - innerW * 0.28, shY + 12, innerW * 0.85, 3); // chest shadow
      // Jacket lapels
      poly(ctx, [[torsoX - innerW * 0.4, shY], [torsoX - innerW * 0.9, shY + 12], [torsoX - innerW * 0.35, shY + 16]], jacketHi, OUT, 1.4);
      poly(ctx, [[torsoX + innerW * 0.72, shY], [torsoX + innerW * 1.1, shY + 11], [torsoX + innerW * 0.58, shY + 15]], jacketHi, OUT, 1.4);
      if (arch === 'rook') {
        // Racing stripe on street jacket
        ctx.fillStyle = accent;
        ctx.fillRect(torsoX - sw + 3, shY + 6, 4, pr.torsoH - 9);
      }
    } else if (arch === 'cyber') {
      // Plated cyber-chest + glowing cyan arc core + angular pauldrons!
      srect(ctx, torsoX - sw + 3, shY + 4, pr.shW - 6, 13, '#64748b', '#e2e8f0', '#334155', lDir);
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath(); ctx.arc(torsoX + 3, shY + 11, 5.2, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.arc(torsoX + 4, shY + 10, 2.4, 0, TAU); ctx.fill();
      // Angular twin shoulder pauldrons
      poly(ctx, [[torsoX - sw - 6, shY + 5], [torsoX - sw + 5, shY - 5], [torsoX - sw + 9, shY + 8]], '#cbd5e1', OUT, 1.8);
      poly(ctx, [[torsoX + sw - 6, shY - 5], [torsoX + sw + 7, shY + 4], [torsoX + sw - 5, shY + 9]], '#cbd5e1', OUT, 1.8);
    } else if (arch === 'kai') {
      // Leather cross-chest strap + white raptor-claw shoulder trophy!
      ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(torsoX - sw + 2, shY + 3); ctx.lineTo(torsoX + ww - 2, hipY); ctx.stroke();
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(torsoX - sw + 2, shY + 3); ctx.lineTo(torsoX + ww - 2, hipY); ctx.stroke();
      // Claw shoulder trophy
      poly(ctx, [[torsoX - sw - 4, shY + 2], [torsoX - sw + 6, shY - 6], [torsoX - sw + 4, shY + 7]], '#fef9c3', OUT, 1.6);
    } else if (arch === 'punk') {
      // Studded leather biker vest + diagonal silver zipper
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(torsoX - 4, shY + 3); ctx.lineTo(torsoX + 6, hipY - 2); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      for (let s = 0; s < 3; s++) ctx.fillRect(torsoX - sw + 3 + s * 4, shY + 2, 2.5, 2.5);
    } else if (arch === 'knifer') {
      // Chest bandolier of gleaming throwing knives!
      ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(torsoX - sw + 3, shY + 4); ctx.lineTo(torsoX + ww - 2, hipY - 2); ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      for (let k = 0; k < 3; k++) ctx.fillRect(torsoX - 6 + k * 6, shY + 8 + k * 6, 3, 7);
    } else if (arch === 'brawler' || arch === 'brute') {
      // Muscular torn sleeveless tank + sculpted pec line
      ctx.strokeStyle = jacketSh; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(torsoX - 9, shY + 12); ctx.lineTo(torsoX + 11, shY + 12); ctx.stroke();
      // Spiked steel shoulder stud
      poly(ctx, [[torsoX - sw - 3, shY + 2], [torsoX - sw - 8, shY - 5], [torsoX - sw + 4, shY - 1]], '#cbd5e1', OUT, 1.5);
    } else if (arch === 'grenadier' || arch === 'bomber') {
      // Chest grenade belt!
      for (let g = 0; g < 3; g++) {
        ctx.fillStyle = '#365314'; ctx.beginPath(); ctx.arc(torsoX - 7 + g * 8, shY + 14, 3.8, 0, TAU); ctx.fill();
        ctx.strokeStyle = OUT; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = '#facc15'; ctx.fillRect(torsoX - 8 + g * 8, shY + 9, 2.5, 2.5);
      }
    } else if (arch === 'medic') {
      // White coat + glowing green cross emblem
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(torsoX + 1, shY + 8, 4, 12);
      ctx.fillRect(torsoX - 3, shY + 12, 12, 4);
    } else if (arch === 'boss_vice') {
      // Heavy leather butcher apron + spiked steel pauldrons + Phase 2 cracks/glow!
      poly(ctx, [
        [torsoX - ww * 0.9, shY + 8], [torsoX + ww * 0.9, shY + 8],
        [torsoX + ww * 1.1, hipY + 16], [torsoX - ww * 1.1, hipY + 16]
      ], isEnraged ? '#7f1d1d' : '#451a03', OUT, 2);
      // Spiked steel pauldrons
      poly(ctx, [[torsoX - sw - 8, shY + 6], [torsoX - sw + 4, shY - 8], [torsoX - sw + 10, shY + 10]], '#64748b', OUT, 2);
      poly(ctx, [[torsoX - sw - 5, shY - 2], [torsoX - sw - 12, shY - 12], [torsoX - sw + 1, shY - 6]], '#e2e8f0', OUT, 1.6);
      poly(ctx, [[torsoX + sw - 6, shY - 8], [torsoX + sw + 9, shY + 6], [torsoX + sw - 6, shY + 10]], '#64748b', OUT, 2);
      // Armor crack / Phase 2 molten core glow!
      if (isEnraged || (o.armorFrac != null && o.armorFrac < 0.5)) {
        ctx.strokeStyle = isEnraged ? '#fde047' : '#fb923c';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(torsoX - 6, shY + 12); ctx.lineTo(torsoX + 2, shY + 20); ctx.lineTo(torsoX + 9, shY + 15);
        ctx.stroke();
      }
    } else if (arch === 'boss_conductor') {
      // Riveted brass steam-boiler chest core!
      srect(ctx, torsoX - 11, shY + 6, 22, 20, '#b45309', '#fde047', '#451a03', lDir);
      ctx.fillStyle = isEnraged ? '#ef4444' : '#fb923c';
      ctx.beginPath(); ctx.arc(torsoX, shY + 16, 6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(torsoX + 1, shY + 15, 2.6, 0, TAU); ctx.fill();
    }

    // Belt + metallic buckle on waist
    srect(ctx, torsoX - ww - 1, hipY - 4, ww * 2 + 2, 6, '#0f172a', '#475569', '#020617', lDir);
    srect(ctx, torsoX - 2, hipY - 4.5, 8, 7, '#facc15', '#fef9c3', '#a16207', lDir);

    // Stage-matched subtle rim light on key edge (skipped on low quality for max FPS)
    if (q !== 'low' && !f) {
      ctx.strokeStyle = light.rim;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const rx = lDir >= 0 ? torsoX + sw : torsoX - sw;
      ctx.moveTo(rx, shY + 2);
      ctx.lineTo(lDir >= 0 ? torsoX + ww : torsoX - ww, hipY);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // ---------- DETAILED HEAD & FACE ----------
    const headMood = isHurt ? 'hurt' : attacking ? 'attack' : isTaunt ? 'victory' : 'idle';
    drawArcadeHead(ctx, torsoX + (isDash ? 4 : 1), shY - pr.headR * 0.95, pr.headR, arch, pal, o, headMood, t);

    // ---------- FRONT ARM + SIGNATURE WEAPON / SHIELD ----------
    const fShX = torsoX + pr.shW * 0.34;
    const fShY = shY + 6;
    let fElX = fShX + 6 + stride * 9;
    let fElY = fShY + 14;
    let fHaX = fElX + 9 + stride * 10;
    let fHaY = fElY + 4;

    if (isBlock) {
      fElX = torsoX + 12; fElY = shY + 16; fHaX = torsoX + 20; fHaY = shY + 1;
    } else if (isTaunt) {
      // Triumphant fist raise / confident flex!
      fElX = fShX + 12; fElY = fShY - 6; fHaX = fShX + 16; fHaY = fShY - 26 + Math.sin(t * 10) * 2;
    } else if (state === 'uppercut' || state === 'reversal') {
      fElX = fShX + 10; fElY = fShY - 10; fHaX = fShX + 14; fHaY = fShY - 34;
    } else if (attacking && o.comboStep !== 4) {
      // Extended punch / weapon swing!
      const ext = state === 'heavy' || state === 'charge' || o.comboStep === 3 ? 34 : 28;
      fElX = fShX + ext * 0.5; fElY = fShY + 3;
      fHaX = fShX + ext; fHaY = fShY + (o.comboStep === 3 ? -6 : 2);
    } else if (o.carrying) {
      fElX = torsoX + 14; fElY = shY - 8; fHaX = torsoX + 6; fHaY = shY - 24;
    }

    // Deltoid shoulder cap
    ctx.fillStyle = armCol;
    ctx.beginPath(); ctx.arc(fShX, fShY, armW * 0.62, 0, TAU); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();

    drawLimbSeg(ctx, fShX, fShY, fElX, fElY, armW, armW * 0.88, armCol, armHi, armSh);
    drawLimbSeg(ctx, fElX, fElY, fHaX, fHaY, armW * 0.86, armW * 0.72, forearmCol, forearmHi, forearmSh);

    // Spiked wrist cuffs for brawler/boss or tribal bracers for Kai
    if (arch === 'brawler' || arch === 'brute' || arch === 'boss_vice') {
      srect(ctx, fHaX - 6, fHaY - 4, 8, 8, '#1e293b', '#e2e8f0', '#090d16', 1);
    } else if (arch === 'kai') {
      srect(ctx, fHaX - 6, fHaY - 4, 7, 8, '#92400e', '#fbbf24', '#451a03', 1);
    }

    const fistCol = arch === 'rook' ? '#dc2626' : arch === 'cyber' ? '#22d3ee' : arch === 'hanna' ? '#1e293b' : skin;
    drawGlovedFist(ctx, fHaX, fHaY, 5.5 * pr.bulk, fistCol, arch === 'jack' ? '#f8fafc' : accent);

    // Held weapon or shield
    if (o.weaponId || o.isKnife || o.isFlamer || arch === 'boss_vice' || arch === 'summoner' || arch === 'gunner' || arch === 'sniper') {
      drawHeldWeapon(ctx, fHaX + 2, fHaY, o.weaponId, o.elemColor, arch, o, t);
    }
    if ((o.isShield || o.isPhalanx) && !o.shieldBroken) {
      drawRiotShield(ctx, fHaX + 6, fHaY + 2, !!o.isPhalanx, !!o.shieldBroken, o.flash);
    }

    // Parry active golden guard shield flash
    if (isBlock || o.parryWindow > 0) {
      ctx.save();
      ctx.strokeStyle = o.parryWindow > 0 ? '#fde047' : '#38bdf8';
      ctx.lineWidth = o.parryWindow > 0 ? 4 : 2.5;
      ctx.beginPath();
      ctx.arc(torsoX + 24, shY + 12, 26, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
      ctx.restore();
    }

    // Carrying prop overhead
    if (o.carrying) {
      srect(ctx, -18, shY - 56, 36, 32, o.carrying.type === 'barrel' ? '#b91c1c' : '#92400e', '#f59e0b', '#451a03', lDir);
    }

    // Status & stun overlays
    if (o.stunned && R.Sprites && R.Sprites.drawStunOverlay) R.Sprites.drawStunOverlay(ctx, shY - 26);
    if (o.statuses && R.Sprites && R.Sprites.drawStatusOverlays) R.Sprites.drawStatusOverlays(ctx, o.statuses, -48);

    ctx.restore();
  }

  V14.drawArcadeFighter = drawArcadeFighter;
  V14.drawArcadeHead = drawArcadeHead;
  V14.resolveArch = resolveArch;
  // Hook cleanly into R.Sprites.drawFighter so every caller (Hero, Enemy, Boss, Attract, Select, Striker, Replay) gets v14 CPS-1 art!
  if (R.Sprites) {
    R.Sprites._legacyDrawFighter = R.Sprites.drawFighter;
    R.Sprites.drawFighter = drawArcadeFighter;
    R.Sprites.getCacheStats = V14.cache.stats;
  }
})(window.ROOK);
