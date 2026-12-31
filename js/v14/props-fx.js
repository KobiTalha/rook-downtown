'use strict';
/* ============================================================================
   ROOK: DINO STREETS — v14.0.0 DETAILED PROPS, PICKUPS, CIVILIANS & IMPACT FX
   Cached 3-tone shaded props & pickups (zero flat boxes), upgraded civilians &
   breakable barricades, dynamic scale-matched shadows, and CPS-1 hit slashes.
   ============================================================================ */
(function (R) {
  const V14 = R.V14;
  if (!V14) return;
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

  /* ---------- Cached Detailed Stage Props (Wood Grain, 3D Cylindrical Barrels, Iron Brackets) ---------- */
  function getPropCanvas(type) {
    return V14.cache.get('prop|' + type, 96, 108, (g) => {
      const cx = 48, gy = 98;
      if (type === 'barrel' || type === 'flameBarrel') {
        const isTnt = type === 'flameBarrel';
        const base = isTnt ? '#334155' : '#b91c1c';
        const hi = isTnt ? '#64748b' : '#ef4444';
        const sh = isTnt ? '#0f172a' : '#7f1d1d';
        const hoop = isTnt ? '#f97316' : '#cbd5e1';
        // 3D cylindrical shaded drum
        g.fillStyle = base; g.fillRect(cx - 21, gy - 58, 42, 56);
        g.fillStyle = sh; g.fillRect(cx - 21, gy - 58, 12, 56);
        g.fillStyle = hi; g.fillRect(cx + 6, gy - 58, 11, 56);
        g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(cx + 10, gy - 56, 4, 52);
        // Top rim ellipse
        g.fillStyle = hi; g.beginPath(); g.ellipse(cx, gy - 58, 21, 6, 0, 0, TAU); g.fill();
        g.strokeStyle = OUT; g.lineWidth = 2; g.stroke();
        g.fillStyle = sh; g.beginPath(); g.ellipse(cx, gy - 58, 16, 3.8, 0, 0, TAU); g.fill();
        // Side outlines + bottom curve
        g.strokeStyle = OUT; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(cx - 21, gy - 58); g.lineTo(cx - 21, gy - 3);
        g.quadraticCurveTo(cx, gy + 4, cx + 21, gy - 3); g.lineTo(cx + 21, gy - 58); g.stroke();
        // Steel ribbing hoops
        for (const hy of [gy - 44, gy - 18]) {
          g.fillStyle = hoop; g.fillRect(cx - 22, hy, 44, 6);
          g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(cx + 5, hy + 1, 12, 4);
          g.strokeStyle = OUT; g.lineWidth = 1.6; g.strokeRect(cx - 22, hy, 44, 6);
        }
        // Stencil hazard diamond + crisp label
        poly(g, [[cx, gy - 39], [cx + 12, gy - 31], [cx, gy - 23], [cx - 12, gy - 31]], '#facc15', OUT, 1.5);
        g.fillStyle = '#090d16'; g.font = 'bold 9px monospace'; g.textAlign = 'center';
        g.fillText(isTnt ? 'TNT' : 'OIL', cx, gy - 28);
      } else if (type === 'hydrant') {
        g.fillStyle = '#dc2626'; g.fillRect(cx - 11, gy - 40, 22, 38);
        g.fillStyle = '#991b1b'; g.fillRect(cx - 11, gy - 40, 6, 38);
        g.fillStyle = '#f87171'; g.fillRect(cx + 4, gy - 40, 5, 38);
        g.strokeStyle = OUT; g.lineWidth = 2; g.strokeRect(cx - 11, gy - 40, 22, 38);
        // Side nozzles + bolted cap
        g.fillStyle = '#ef4444'; g.fillRect(cx - 17, gy - 30, 34, 9);
        g.strokeRect(cx - 17, gy - 30, 34, 9);
        g.fillStyle = '#facc15'; g.beginPath(); g.arc(cx, gy - 41, 11, Math.PI, TAU); g.fill(); g.stroke();
        g.fillStyle = '#7f1d1d'; g.fillRect(cx - 14, gy - 6, 28, 6); g.strokeRect(cx - 14, gy - 6, 28, 6);
      } else if (type === 'gasPump') {
        g.fillStyle = '#dc2626'; g.fillRect(cx - 20, gy - 66, 40, 64);
        g.fillStyle = '#991b1b'; g.fillRect(cx - 20, gy - 66, 10, 64);
        g.fillStyle = '#f87171'; g.fillRect(cx + 10, gy - 66, 8, 64);
        g.strokeStyle = OUT; g.lineWidth = 2.2; g.strokeRect(cx - 20, gy - 66, 40, 64);
        g.fillStyle = '#0f172a'; g.fillRect(cx - 14, gy - 56, 28, 18); g.strokeRect(cx - 14, gy - 56, 28, 18);
        g.fillStyle = '#4ade80'; g.fillRect(cx - 10, gy - 52, 20, 10);
        g.fillStyle = '#facc15'; g.fillRect(cx - 14, gy - 30, 28, 12); g.strokeRect(cx - 14, gy - 30, 28, 12);
        g.fillStyle = '#090d16'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText('GAS', cx, gy - 21);
        g.strokeStyle = '#111827'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + 20, gy - 46); g.quadraticCurveTo(cx + 32, gy - 30, cx + 22, gy - 14); g.stroke();
      } else if (type === 'chainCrate') {
        g.fillStyle = '#b45309'; g.fillRect(cx - 25, gy - 52, 50, 50);
        g.fillStyle = '#78350f'; g.fillRect(cx - 25, gy - 52, 10, 50);
        g.fillStyle = '#f59e0b'; g.fillRect(cx + 15, gy - 52, 8, 50);
        g.strokeStyle = OUT; g.lineWidth = 2.2; g.strokeRect(cx - 25, gy - 52, 50, 50);
        g.fillStyle = '#ef4444'; g.fillRect(cx - 25, gy - 35, 50, 12); g.strokeRect(cx - 25, gy - 35, 50, 12);
        g.fillStyle = '#fef08a'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText('BOOM', cx, gy - 26);
      } else {
        // Detailed arcade wooden supply crate (beveled top, wood planks, iron corner brackets & nails!)
        poly(g, [[cx - 25, gy - 48], [cx - 19, gy - 55], [cx + 25, gy - 55], [cx + 25, gy - 48]], '#b45309', OUT, 2);
        g.fillStyle = '#92400e'; g.fillRect(cx - 25, gy - 48, 50, 47);
        g.fillStyle = '#78350f'; g.fillRect(cx - 25, gy - 48, 11, 47);
        g.fillStyle = '#b45309'; g.fillRect(cx + 14, gy - 48, 10, 47);
        // Horizontal wood plank seams
        g.strokeStyle = '#451a03'; g.lineWidth = 1.6;
        for (let y = gy - 37; y < gy - 6; y += 11) {
          g.beginPath(); g.moveTo(cx - 24, y); g.lineTo(cx + 24, y); g.stroke();
        }
        // Diagonal brace plank
        poly(g, [[cx - 22, gy - 44], [cx - 15, gy - 46], [cx + 22, gy - 6], [cx + 15, gy - 4]], '#a16207', '#451a03', 1.6);
        // Steel corner brackets + rivets
        g.fillStyle = '#64748b';
        for (const [bx, by] of [[cx - 25, gy - 48], [cx + 17, gy - 48], [cx - 25, gy - 9], [cx + 17, gy - 9]]) {
          g.fillRect(bx, by, 8, 8);
          g.strokeStyle = OUT; g.lineWidth = 1.5; g.strokeRect(bx, by, 8, 8);
          g.fillStyle = '#e2e8f0'; g.fillRect(bx + 3, by + 3, 2, 2);
          g.fillStyle = '#64748b';
        }
        g.strokeStyle = OUT; g.lineWidth = 2.2; g.strokeRect(cx - 25, gy - 48, 50, 47);
      }
    });
  }

  function drawDetailedProp(ctx, pr, t, ptext) {
    const wob = pr.wobble > 0 ? Math.sin(pr.wobble * 60) * 4 : 0;
    const type = pr.type || 'crate';
    // Use cached detailed bitmap for crate, barrel, flameBarrel, hydrant, gasPump, chainCrate
    if (type === 'crate' || type === 'barrel' || type === 'flameBarrel' || type === 'hydrant' || type === 'gasPump' || type === 'chainCrate') {
      const bmp = getPropCanvas(type);
      ctx.save();
      ctx.translate(pr.x + wob, pr.z);
      ctx.drawImage(bmp, -48, -98);
      if (type === 'flameBarrel') {
        const f1 = 10 + Math.sin(t * 24) * 4;
        const f2 = 12 + Math.cos(t * 20) * 4;
        ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(-6, -63 - f1 * 0.4, 9, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(6, -63 - f2 * 0.4, 9, 0, TAU); ctx.fill();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(0, -66 - f1 * 0.5, 7, 0, TAU); ctx.fill();
      }
      ctx.restore();
      return true;
    }
    void ptext;
    return false;
  }

  /* ---------- Detailed Cached Pickups (BBQ Roast, Burger, Soda, Gold, Detailed Weapons) ---------- */
  function getPickupCanvas(kind, id) {
    return V14.cache.get('pk|' + kind + '|' + id, 76, 48, (g) => {
      const cx = 38, cy = 26;
      if (kind === 'weapon') {
        if (id === 'katana') {
          g.fillStyle = '#1e293b'; g.fillRect(cx - 28, cy - 3, 14, 6); g.strokeStyle = OUT; g.lineWidth = 1.8; g.strokeRect(cx - 28, cy - 3, 14, 6);
          g.fillStyle = '#facc15'; g.fillRect(cx - 14, cy - 7, 4, 14); g.strokeRect(cx - 14, cy - 7, 4, 14);
          poly(g, [[cx - 10, cy - 3.5], [cx + 28, cy - 5.5], [cx + 34, cy - 1], [cx + 26, cy + 2.5], [cx - 10, cy + 2.5]], '#bae6fd', OUT, 1.8);
          g.fillStyle = '#ffffff'; g.fillRect(cx - 8, cy - 3.5, 34, 2);
        } else if (id === 'pipe' || id === 'env_pipe') {
          g.fillStyle = '#cbd5e1'; g.fillRect(cx - 26, cy - 4, 52, 8);
          g.fillStyle = '#ffffff'; g.fillRect(cx - 24, cy - 3, 48, 2.5);
          g.fillStyle = '#64748b'; g.fillRect(cx - 24, cy + 1.5, 48, 2);
          g.strokeStyle = OUT; g.lineWidth = 1.8; g.strokeRect(cx - 26, cy - 4, 52, 8);
          g.fillStyle = id === 'env_pipe' ? '#ef4444' : '#38bdf8'; g.fillRect(cx + 12, cy - 5.5, 10, 11); g.strokeRect(cx + 12, cy - 5.5, 10, 11);
        } else if (id === 'bazooka') {
          g.fillStyle = '#3f6212'; g.fillRect(cx - 26, cy - 7, 50, 13);
          g.fillStyle = '#84cc16'; g.fillRect(cx - 24, cy - 6, 46, 3.5);
          g.strokeStyle = OUT; g.lineWidth = 1.8; g.strokeRect(cx - 26, cy - 7, 50, 13);
          g.fillStyle = '#ef4444'; g.fillRect(cx + 20, cy - 9, 8, 17); g.strokeRect(cx + 20, cy - 9, 8, 17);
        } else if (id === 'flamethrower') {
          g.fillStyle = '#ea580c'; g.fillRect(cx - 24, cy - 7, 42, 11);
          g.fillStyle = '#fdba74'; g.fillRect(cx - 22, cy - 6, 38, 3);
          g.strokeStyle = OUT; g.lineWidth = 1.8; g.strokeRect(cx - 24, cy - 7, 42, 11);
          g.fillStyle = '#991b1b'; g.fillRect(cx - 12, cy + 4, 18, 7); g.strokeRect(cx - 12, cy + 4, 18, 7);
          g.fillStyle = '#fde047'; g.beginPath(); g.arc(cx + 22, cy - 2, 5, 0, TAU); g.fill();
        } else {
          // Detailed shaded gun / knife / default weapon
          g.fillStyle = '#475569'; g.fillRect(cx - 18, cy - 6, 34, 9);
          g.fillStyle = '#cbd5e1'; g.fillRect(cx - 16, cy - 5, 30, 3);
          g.strokeStyle = OUT; g.lineWidth = 1.8; g.strokeRect(cx - 18, cy - 6, 34, 9);
          g.fillStyle = '#78350f'; g.fillRect(cx - 14, cy + 3, 9, 10); g.strokeRect(cx - 14, cy + 3, 9, 10);
        }
      } else {
        if (id === 'bbq') {
          // Glazed classic CPS-1 arcade BBQ roast on bone!
          g.fillStyle = '#fef3c7'; g.fillRect(cx + 8, cy - 3.5, 16, 7);
          g.beginPath(); g.arc(cx + 24, cy - 3.5, 4.2, 0, TAU); g.arc(cx + 24, cy + 3.5, 4.2, 0, TAU); g.fill();
          g.strokeStyle = OUT; g.lineWidth = 1.8; g.strokeRect(cx + 8, cy - 3.5, 15, 7);
          g.fillStyle = '#c2410c'; g.beginPath(); g.ellipse(cx - 4, cy, 18, 11, -0.15, 0, TAU); g.fill();
          g.fillStyle = '#9a3412'; g.beginPath(); g.ellipse(cx - 4, cy + 3, 16, 7, -0.15, 0, TAU); g.fill();
          g.fillStyle = '#fb923c'; g.beginPath(); g.ellipse(cx - 6, cy - 4, 11, 4, -0.15, 0, TAU); g.fill();
          g.fillStyle = '#fef08a'; g.fillRect(cx - 12, cy - 6, 6, 2.2);
          g.strokeStyle = OUT; g.lineWidth = 2; g.beginPath(); g.ellipse(cx - 4, cy, 18, 11, -0.15, 0, TAU); g.stroke();
        } else if (id === 'burger') {
          g.fillStyle = '#f59e0b'; g.beginPath(); g.ellipse(cx, cy - 6, 15, 7, 0, Math.PI, TAU); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.8; g.stroke();
          g.fillStyle = '#fef3c7'; g.fillRect(cx - 7, cy - 10, 2, 2); g.fillRect(cx, cy - 11, 2, 2); g.fillRect(cx + 6, cy - 9, 2, 2);
          g.fillStyle = '#22c55e'; g.fillRect(cx - 15, cy - 6, 30, 4);
          g.fillStyle = '#facc15'; g.fillRect(cx - 14, cy - 2, 28, 3);
          g.fillStyle = '#78350f'; g.fillRect(cx - 15, cy + 1, 30, 5); g.strokeRect(cx - 15, cy + 1, 30, 5);
          g.fillStyle = '#d97706'; g.fillRect(cx - 14, cy + 6, 28, 5); g.strokeRect(cx - 14, cy + 6, 28, 5);
        } else if (id === 'soda') {
          g.fillStyle = '#0284c7'; g.fillRect(cx - 8, cy - 12, 16, 24);
          g.fillStyle = '#38bdf8'; g.fillRect(cx + 1, cy - 12, 5, 24);
          g.fillStyle = '#f8fafc'; g.fillRect(cx - 8, cy - 4, 16, 6);
          g.fillStyle = '#cbd5e1'; g.fillRect(cx - 7, cy - 14, 14, 3);
          g.strokeStyle = OUT; g.lineWidth = 1.8; g.strokeRect(cx - 8, cy - 12, 16, 24);
        } else {
          // Stacked gleaming gold bars!
          poly(g, [[cx - 16, cy + 6], [cx - 11, cy - 6], [cx + 11, cy - 6], [cx + 16, cy + 6]], '#eab308', OUT, 2);
          poly(g, [[cx - 10, cy - 5], [cx + 10, cy - 5], [cx + 13, cy + 1], [cx - 13, cy + 1]], '#fef08a', false);
        }
      }
    });
  }

  /* ---------- Detailed CPS-1 Stage Civilians (replaces tiny square head placeholders!) ---------- */
  function drawDetailedCivilian(ctx, civ, t, opts) {
    const o = opts || {};
    const dead = civ.hp != null && civ.hp <= 0;
    const jacket = o.escort ? '#16a34a' : ['#2563eb', '#db2777', '#7c3aed'][(o.idx || 0) % 3];
    const jacketHi = shade(jacket, 0.28);
    const jacketSh = shade(jacket, -0.3);
    const skin = ['#f1c27d', '#d89b74', '#c68642'][(o.idx || 0) % 3];
    const hair = ['#3f2a14', '#111827', '#7c2d12'][(o.idx || 0) % 3];
    const f = civ.facing || 1;

    ctx.save();
    // Crisp 2-layer ground shadow ellipse
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath(); ctx.ellipse(0, 2, 18, 6, 0, 0, TAU); ctx.fill();

    if (dead) {
      poly(ctx, [[-18, -10], [18, -10], [18, -2], [-18, -2]], '#64748b', OUT, 2);
      ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(16, -8, 6, 0, TAU); ctx.fill(); ctx.strokeStyle = OUT; ctx.stroke();
      ctx.restore();
      return;
    }

    const walk = Math.sin(civ.anim || t * 7) * (o.escort && !civ.moving ? 0.2 : 1);
    const bob = Math.abs(walk) * 2.5;
    const cower = (civ.hurt || 0) > 0;
    const hipY = cower ? -18 : -26 - bob;
    const shY = cower ? -42 : -52 - bob;

    if (civ.hurt > 0 && Math.floor(t * 28) % 2) ctx.globalAlpha = 0.6;
    ctx.scale(f, 1);

    // Shaded legs & sneakers
    poly(ctx, [[-7, hipY], [-1, hipY], [-4 - walk * 7, 0], [-10 - walk * 7, 0]], '#1e293b', OUT, 1.8);
    poly(ctx, [[1, hipY], [7, hipY], [10 + walk * 7, 0], [4 + walk * 7, 0]], '#334155', OUT, 1.8);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(-11 - walk * 7, -4, 9, 4); ctx.fillRect(3 + walk * 7, -4, 9, 4);

    // Layered jacket & inner shirt
    poly(ctx, [[-11, shY], [11, shY], [9, hipY + 2], [-9, hipY + 2]], jacket, OUT, 2);
    ctx.fillStyle = jacketSh; ctx.fillRect(-9, shY + 2, 5, hipY - shY - 2);
    ctx.fillStyle = jacketHi; ctx.fillRect(5, shY + 2, 4, hipY - shY - 2);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(-3, shY + 2, 6, hipY - shY - 3);

    // Animated waving or running arms
    const wave = Math.sin(t * 9 + (o.idx || 0)) * 5;
    if (cower) {
      poly(ctx, [[-10, shY + 4], [-15, shY - 8], [-9, shY - 12], [-5, shY + 2]], jacket, OUT, 1.8);
      poly(ctx, [[10, shY + 4], [15, shY - 8], [9, shY - 12], [5, shY + 2]], jacket, OUT, 1.8);
    } else if (o.escort) {
      poly(ctx, [[9, shY + 4], [15 + walk * 6, shY + 18], [10 + walk * 6, shY + 20], [5, shY + 8]], jacket, OUT, 1.8);
    } else {
      poly(ctx, [[9, shY + 4], [16, shY - 10 + wave], [11, shY - 13 + wave], [5, shY + 6]], jacket, OUT, 1.8);
      ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(14, shY - 12 + wave, 3.5, 0, TAU); ctx.fill(); ctx.stroke();
    }

    // Expressive detailed civilian head & face (clear eye, brow, hair!)
    const hx = 0, hy = shY - 10;
    poly(ctx, [[hx - 8, hy - 8], [hx + 8, hy - 8], [hx + 9, hy + 2], [hx + 4, hy + 9], [hx - 6, hy + 8], [hx - 9, hy + 1]], skin, OUT, 2);
    // Hair
    poly(ctx, [[hx - 9, hy - 2], [hx - 9, hy - 11], [hx + 7, hy - 11], [hx + 9, hy - 5], [hx - 3, hy - 4]], hair, OUT, 1.8);
    // Crisp eye + glint + mouth
    ctx.fillStyle = '#ffffff'; ctx.fillRect(hx + 1, hy - 3, 5, 3.5);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(hx + 3, hy - 2.5, 2.5, 3);
    ctx.fillStyle = '#7c2d12'; ctx.fillRect(hx + 2, hy + 3, 4, 2);

    ctx.restore();
  }

  /* ---------- Enhanced CPS-1 Scaled Impact Slash Arcs & Ground Shadows ---------- */
  function drawSlashV14(ctx, sl) {
    const frac = Math.max(0, Math.min(1, sl.life / (sl.maxLife || 0.2)));
    const r = (sl.r || 60) * (1.12 + (1 - frac) * 0.22);
    ctx.save();
    ctx.translate(sl.x, sl.y);
    ctx.scale(sl.dir || 1, 1);
    ctx.globalAlpha = frac;
    // Outer colored energy crescent
    ctx.strokeStyle = sl.color || '#38bdf8';
    ctx.lineWidth = Math.max(3, 13 * frac);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-r * 0.22, 0, r, -1.12, 1.05);
    ctx.stroke();
    // Mid golden flash ribbon
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = Math.max(2, 7 * frac);
    ctx.beginPath();
    ctx.arc(-r * 0.16, 0, r * 0.92, -0.95, 0.9);
    ctx.stroke();
    // Crisp white specular core edge
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.5, 3.5 * frac);
    ctx.beginPath();
    ctx.arc(-r * 0.1, 0, r * 0.86, -0.78, 0.72);
    ctx.stroke();
    ctx.restore();
  }

  // Hook into R.Sprites!
  if (R.Sprites) {
    R.Sprites.drawSlash = drawSlashV14;
    R.Sprites.drawCivilian = function (ctx, c, t, ptext) {
      ctx.save();
      ctx.translate(c.x, c.z);
      drawDetailedCivilian(ctx, c, t, { idx: Math.round(c.x) % 3 });
      if (ptext) {
        let helpY = -82;
        const bp = R.World && R.World.branchPrompt;
        if (bp && !bp.triggered) {
          const textScale = (R.Settings && R.Settings.data && R.Settings.data.textScale) || 1;
          const helpH = 7 * 1.25 * textScale + 2;
          const signTop = (R.Z_MIN || 318) - 62;
          const signBot = (R.Z_MIN || 318) - 15;
          const helpTop = c.z + helpY;
          if (helpTop < signBot && helpTop + helpH > signTop) helpY = signTop - 6 - helpH - c.z;
        }
        ptext('HELP!', 0, helpY, 1.25, '#7dd3fc', 'center');
      }
      ctx.restore();
    };
  }

  V14.props = {
    drawDetailedProp,
    getPickupCanvas,
    drawDetailedCivilian
  };
})(window.ROOK);
