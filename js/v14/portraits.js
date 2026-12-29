'use strict';
/* ============================================================================
   ROOK: DINO STREETS — v17.0.0 HIGH-DETAIL CPS-1 ARCADE BUST PORTRAITS (#4)
   - 128×128 cached offscreen hero & boss bust portraits (zero per-frame cost)
   - Sculpted traps, anatomical neck, layered jacket collars/lapels, rim light
   - 1-to-1 match with v17 sculpted in-game heads across Select, HUD & Cutscenes
   ============================================================================ */
(function (R) {
  const V14 = R.V14;
  if (!V14) return;
  const OUT = V14.OUTLINE || '#090d16';
  const shade = V14.shade;

  function renderHeroBust(g, w, h, hero, pal, mood) {
    const id = hero ? hero.id : 'rook';
    const bg = g.createLinearGradient(0, 0, w * 0.35, h);
    if (id === 'cyber') { bg.addColorStop(0, '#0c4a6e'); bg.addColorStop(1, '#082f49'); }
    else if (id === 'jack') { bg.addColorStop(0, '#7f1d1d'); bg.addColorStop(1, '#1e1b4b'); }
    else if (id === 'hanna') { bg.addColorStop(0, '#0369a1'); bg.addColorStop(1, '#0f172a'); }
    else if (id === 'kai') { bg.addColorStop(0, '#166534'); bg.addColorStop(1, '#052e16'); }
    else { bg.addColorStop(0, '#1d4ed8'); bg.addColorStop(1, '#0f172a'); }
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Dramatic diagonal arcade speedlines + subtle vignette
    g.strokeStyle = 'rgba(255,255,255,0.09)';
    g.lineWidth = 2.2;
    for (let i = -h; i < w + h; i += 16) {
      g.beginPath(); g.moveTo(i, h); g.lineTo(i + 36, 0); g.stroke();
    }

    const cx = w * 0.5;
    const jacket = pal.jacket || '#eab308';
    const jacketHi = pal.jacketLight || shade(jacket, 0.30);
    const jacketSh = pal.jacketDark || shade(jacket, -0.34);
    const shirt = pal.shirt || '#f8fafc';
    const skin = pal.skin || '#f6c39c';
    const skinSh = shade(skin, -0.26);
    const accent = pal.accent || '#38bdf8';

    // Broad curved athletic shoulders + trapezius slope
    g.beginPath();
    g.moveTo(cx - w * 0.48, h + 2);
    g.quadraticCurveTo(cx - w * 0.44, h * 0.68, cx - w * 0.16, h * 0.60);
    g.lineTo(cx + w * 0.16, h * 0.60);
    g.quadraticCurveTo(cx + w * 0.45, h * 0.68, cx + w * 0.49, h + 2);
    g.closePath();
    g.fillStyle = jacket; g.fill();

    // Curved jacket cel-shading
    g.save();
    g.clip();
    g.fillStyle = jacketSh; g.fillRect(cx - w * 0.48, h * 0.60, w * 0.24, h * 0.42);
    g.fillStyle = jacketHi; g.fillRect(cx + w * 0.24, h * 0.60, w * 0.24, h * 0.42);
    g.restore();
    g.strokeStyle = OUT; g.lineWidth = 2.8; g.stroke();

    // Anatomical muscular neck + clavicle shadow
    g.beginPath();
    g.moveTo(cx - 12, h * 0.48);
    g.lineTo(cx + 12, h * 0.48);
    g.lineTo(cx + 16, h * 0.67);
    g.lineTo(cx - 16, h * 0.67);
    g.closePath();
    g.fillStyle = id === 'cyber' ? '#334155' : skin; g.fill();
    g.fillStyle = id === 'cyber' ? '#0f172a' : skinSh;
    g.fillRect(cx - 12, h * 0.50, 9, h * 0.16);
    g.strokeStyle = OUT; g.lineWidth = 2.2; g.stroke();

    // Layered outfit chest & sculpted upturned lapels
    if (id === 'cyber') {
      g.fillStyle = '#64748b'; g.fillRect(cx - 24, h * 0.68, 48, 34);
      g.strokeStyle = OUT; g.lineWidth = 2.2; g.strokeRect(cx - 24, h * 0.68, 48, 34);
      g.fillStyle = '#0ea5e9'; g.beginPath(); g.arc(cx, h * 0.82, 10, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e0f2fe'; g.beginPath(); g.arc(cx + 2, h * 0.80, 4.5, 0, Math.PI * 2); g.fill();
    } else if (id === 'kai') {
      g.strokeStyle = '#78350f'; g.lineWidth = 9;
      g.beginPath(); g.moveTo(cx - 38, h * 0.66); g.lineTo(cx + 28, h); g.stroke();
      g.fillStyle = '#fef9c3';
      g.beginPath(); g.moveTo(cx - 42, h * 0.66); g.lineTo(cx - 26, h * 0.53); g.lineTo(cx - 22, h * 0.72); g.closePath();
      g.fill(); g.strokeStyle = OUT; g.lineWidth = 2; g.stroke();
    } else {
      g.fillStyle = shirt;
      g.beginPath();
      g.moveTo(cx - 15, h * 0.63); g.lineTo(cx + 17, h * 0.63);
      g.lineTo(cx + 12, h + 2); g.lineTo(cx - 12, h + 2); g.closePath(); g.fill();
      g.strokeStyle = shade(shirt, -0.22); g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(cx - 9, h * 0.78); g.quadraticCurveTo(cx + 1, h * 0.83, cx + 11, h * 0.77); g.stroke();
      g.fillStyle = jacketHi;
      g.beginPath(); g.moveTo(cx - 17, h * 0.60); g.lineTo(cx - 32, h * 0.80); g.lineTo(cx - 14, h * 0.87); g.closePath(); g.fill(); g.strokeStyle = OUT; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.moveTo(cx + 17, h * 0.60); g.lineTo(cx + 33, h * 0.80); g.lineTo(cx + 14, h * 0.87); g.closePath(); g.fill(); g.stroke();
    }

    // Knotted scarf collar for Rook & Kai
    if (id === 'rook' || id === 'kai') {
      g.fillStyle = accent;
      g.beginPath();
      g.moveTo(cx - 20, h * 0.58); g.lineTo(cx + 20, h * 0.58);
      g.lineTo(cx + 17, h * 0.68); g.lineTo(cx - 17, h * 0.68); g.closePath();
      g.fill(); g.strokeStyle = OUT; g.lineWidth = 2.2; g.stroke();
    }

    // Reuse sculpted v17 drawArcadeHead at crisp 2.85× portrait scale (1-to-1 face/hair/cap match!)
    if (V14.drawArcadeHead) {
      g.save();
      g.translate(cx - 1, h * 0.40);
      g.scale(2.85, 2.85);
      V14.drawArcadeHead(g, 0, 0, 9.5, id, pal, { flash: 0, enraged: mood === 'rage' }, mood || 'idle', 0);
      g.restore();
    }

    // Crisp arcade rim highlight on edge
    g.strokeStyle = accent;
    g.globalAlpha = 0.35;
    g.lineWidth = 3;
    g.strokeRect(3, 3, w - 6, h - 6);
    g.globalAlpha = 1;

    if (mood === 'rage') {
      g.strokeStyle = '#fde047';
      g.lineWidth = 5;
      g.strokeRect(2.5, 2.5, w - 5, h - 5);
    } else if (mood === 'hurt') {
      g.fillStyle = 'rgba(239,68,68,0.22)';
      g.fillRect(0, 0, w, h);
    }
  }

  function getHeroPortraitCanvas(hero, pal, mood) {
    const id = hero ? hero.id : 'rook';
    const key = [
      'v17portrait', id, mood || 'idle',
      pal.skin, pal.jacket, pal.hair, pal.accent, pal.cap || ''
    ].join('|');
    return V14.cache.get(key, 128, 128, (g, w, h) => renderHeroBust(g, w, h, hero, pal, mood));
  }

  function drawPortraitBox(ctx, x, y, w, h, hero, pal, mood, borderCol) {
    const p = pal || (hero && hero.palette) || {};
    const bmp = getHeroPortraitCanvas(hero, p, mood);
    ctx.save();
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, 8);
    else ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.drawImage(bmp, x, y, w, h);
    ctx.restore();
    ctx.strokeStyle = borderCol || p.accent || '#fde047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, 8);
    else ctx.rect(x, y, w, h);
    ctx.stroke();
  }

  function drawCircularHeroPortrait(ctx, x, y, r, hero, mood) {
    const pal = R.getHeroPalette ? R.getHeroPalette(hero, R.World ? R.World.skinIdx : 0) : hero.palette;
    const bmp = getHeroPortraitCanvas(hero, pal, mood || 'idle');
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(bmp, x - r, y - r, r * 2, r * 2);
    ctx.restore();
    ctx.strokeStyle = mood === 'rage' ? '#fde047' : (pal.accent || '#fbbf24');
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  V14.portraits = {
    getHeroPortraitCanvas,
    drawPortraitBox,
    drawCircularHeroPortrait
  };
})(window.ROOK);
