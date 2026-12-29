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

  // Giant Chasing Highway T-Rex behind your Cadillac!
  function drawChaseRex(ctx, rx, rz, t) {
    ctx.save();
    ctx.translate(rx, rz);
    const rexDef = {
      scale: 1.75,
      colors: { body: '#b91c1c', bodyDark: '#7f1d1d', belly: '#fca5a5', stripe: '#450a0a', eye: '#fde047' }
    };
    const dinoFn = R.Sprites && R.Sprites.drawDinosaur; if (!dinoFn) { ctx.restore(); return; }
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
      const dinoFn = R.Sprites && R.Sprites.drawDinosaur;
      if (dinoFn) {
        for (let i = 0; i < 3; i++) {
          ctx.save();
          ctx.translate(baseX - i * 86, fx.z + (i - 1) * 34);
          dinoFn(ctx, { type: 'raptor', def: packDef, anim: fx.t * 22 + i * 2, state: 'charge', flash: 0 }, null);
          ctx.restore();
        }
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
    const fighterFn = R.Sprites && R.Sprites.drawFighter; if (!fighterFn) { ctx.restore(); ctx.restore(); return; }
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
    drawStunOverlay,
    drawTurretBoss,
    drawTitanBoss,
    drawStriker,
    drawSmearsCasingsDecals,
    drawV8EnemyOverlay,
    drawPlayerV8Auras,
    drawArmorBar,
    drawStatusOverlays,
    drawEliteAura,
    drawTargetDrone,
    drawChaseRex,
    drawSuperFX,
    drawWallBounce,
    drawOffscreenAlert,
    drawCrack,
    drawShockwave,
    drawReticle,
    drawRamp,
    drawGoldRing
  };
})(window.ROOK);
