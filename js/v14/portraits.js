'use strict';
/* ============================================================================
   ROOK: DINO STREETS — v14.0.0 CACHED CPS-1 ARCADE BUST PORTRAITS
   Large detailed hero & boss portraits cached on offscreen canvases (zero per-
   frame redraw cost), matching each fighter's in-game face, hair, headgear,
   scarf, collar, jacket lapels & active skin palette 1-to-1.
   ============================================================================ */
(function (R) {
  const V14 = R.V14;
  if (!V14) return;
  const OUT = V14.OUTLINE || '#090d16';
  const shade = V14.shade;

  function renderHeroBust(g, w, h, hero, pal, mood) {
    const id = hero ? hero.id : 'rook';
    const bg = g.createLinearGradient(0, 0, 0, h);
    if (id === 'cyber') { bg.addColorStop(0, '#0c4a6e'); bg.addColorStop(1, '#082f49'); }
    else if (id === 'jack') { bg.addColorStop(0, '#450a0a'); bg.addColorStop(1, '#1e1b4b'); }
    else if (id === 'hanna') { bg.addColorStop(0, '#075985'); bg.addColorStop(1, '#0f172a'); }
    else if (id === 'kai') { bg.addColorStop(0, '#14532d'); bg.addColorStop(1, '#052e16'); }
    else { bg.addColorStop(0, '#1e3a8a'); bg.addColorStop(1, '#0f172a'); }
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Subtle arcade diagonal speed-lines behind portrait
    g.strokeStyle = 'rgba(255,255,255,0.08)';
    g.lineWidth = 2;
    for (let i = -h; i < w + h; i += 14) {
      g.beginPath(); g.moveTo(i, h); g.lineTo(i + 28, 0); g.stroke();
    }

    const cx = w * 0.5;
    const jacket = pal.jacket || '#eab308';
    const jacketHi = pal.jacketLight || shade(jacket, 0.28);
    const jacketSh = pal.jacketDark || shade(jacket, -0.32);
    const shirt = pal.shirt || '#f8fafc';
    const accent = pal.accent || '#38bdf8';

    // Broad detailed shoulders & jacket collar matching in-game outfit
    g.beginPath();
    g.moveTo(cx - 42, h + 2);
    g.lineTo(cx - 36, h * 0.66);
    g.lineTo(cx - 14, h * 0.58);
    g.lineTo(cx + 14, h * 0.58);
    g.lineTo(cx + 38, h * 0.66);
    g.lineTo(cx + 44, h + 2);
    g.closePath();
    g.fillStyle = jacket; g.fill();
    g.strokeStyle = OUT; g.lineWidth = 2.5; g.stroke();

    // Left shadow & right key highlight on jacket
    g.fillStyle = jacketSh;
    g.fillRect(cx - 35, h * 0.68, 14, h * 0.34);
    g.fillStyle = jacketHi;
    g.fillRect(cx + 22, h * 0.68, 12, h * 0.34);

    // Inner tank/shirt + jacket lapels or cyber chest core
    if (id === 'cyber') {
      g.fillStyle = '#64748b'; g.fillRect(cx - 18, h * 0.68, 36, 26);
      g.strokeStyle = OUT; g.lineWidth = 2; g.strokeRect(cx - 18, h * 0.68, 36, 26);
      g.fillStyle = '#0ea5e9'; g.beginPath(); g.arc(cx, h * 0.81, 8, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e0f2fe'; g.beginPath(); g.arc(cx + 1, h * 0.8, 3.5, 0, Math.PI * 2); g.fill();
    } else if (id === 'kai') {
      g.strokeStyle = '#78350f'; g.lineWidth = 7;
      g.beginPath(); g.moveTo(cx - 28, h * 0.66); g.lineTo(cx + 22, h); g.stroke();
      g.fillStyle = '#fef9c3'; g.beginPath(); g.moveTo(cx - 32, h * 0.66); g.lineTo(cx - 20, h * 0.54); g.lineTo(cx - 18, h * 0.72); g.closePath(); g.fill();
      g.strokeStyle = OUT; g.lineWidth = 1.8; g.stroke();
    } else {
      g.fillStyle = shirt;
      g.beginPath();
      g.moveTo(cx - 12, h * 0.62); g.lineTo(cx + 14, h * 0.62);
      g.lineTo(cx + 10, h + 2); g.lineTo(cx - 10, h + 2); g.closePath(); g.fill();
      // Crisp jacket lapels
      g.fillStyle = jacketHi;
      g.beginPath(); g.moveTo(cx - 14, h * 0.6); g.lineTo(cx - 24, h * 0.78); g.lineTo(cx - 11, h * 0.84); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx + 14, h * 0.6); g.lineTo(cx + 25, h * 0.78); g.lineTo(cx + 11, h * 0.84); g.closePath(); g.fill(); g.stroke();
    }

    // Iconic scarf/bandana collar for Rook & Kai
    if (id === 'rook' || id === 'kai') {
      g.fillStyle = accent;
      g.fillRect(cx - 16, h * 0.59, 32, 8);
      g.strokeStyle = OUT; g.lineWidth = 2; g.strokeRect(cx - 16, h * 0.59, 32, 8);
    }

    // Reuse V14.drawArcadeHead at large 2.05× scale so face/hair/cap/eyes match in-game 1-to-1!
    if (V14.drawArcadeHead) {
      g.save();
      g.translate(cx - 1, h * 0.42);
      g.scale(2.05, 2.05);
      V14.drawArcadeHead(g, 0, 0, 11.5, id, pal, { flash: 0, enraged: mood === 'rage' }, mood || 'idle', 0);
      g.restore();
    }

    // Rage fiery rim overlay
    if (mood === 'rage') {
      g.strokeStyle = '#fde047';
      g.lineWidth = 4;
      g.strokeRect(2, 2, w - 4, h - 4);
    } else if (mood === 'hurt') {
      g.fillStyle = 'rgba(239,68,68,0.22)';
      g.fillRect(0, 0, w, h);
    }
  }

  function getHeroPortraitCanvas(hero, pal, mood) {
    const id = hero ? hero.id : 'rook';
    const key = [
      'portrait', id, mood || 'idle',
      pal.skin, pal.jacket, pal.hair, pal.accent, pal.cap || ''
    ].join('|');
    return V14.cache.get(key, 96, 96, (g, w, h) => renderHeroBust(g, w, h, hero, pal, mood));
  }

  // Draw framed arcade bust portrait at (x, y, w, h) — used on Character Select & HUD!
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

  // Draw circular HUD portrait (replaces legacy 1-line circle blob!)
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
