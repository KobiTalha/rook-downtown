'use strict';
/* ROOK visual upgrade: neon pixel overlay layer (procedural, zero assets).
   Wraps Renderer.render and paints atmosphere/readability FX on top.
   Gameplay systems untouched. */
window.ROOK = window.ROOK || {};
(function (R) {
  const FX = [];
  R.Visual = { fx: FX, register(fn) { FX.push(fn); } };
  function boot() {
    if (!R.Renderer || R.Visual._hooked) return;
    R.Visual._hooked = true;
    const orig = R.Renderer.render;
    R.Renderer.render = function () {
      orig();
      const c = document.querySelector('canvas');
      if (!c) return;
      const ctx = c.getContext('2d');
      const Wd = R.World || {};
      ctx.save();
      for (const fn of FX) { try { fn(ctx, R.W || 960, R.H || 540, Wd); } catch (e) {} }
      ctx.restore();
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 0);
})(window.ROOK);
