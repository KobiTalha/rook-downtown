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
  R.Visual.register((ctx,W,H,Wd)=>{ // sunset glow
    const g=ctx.createLinearGradient(0,0,0,300);
    g.addColorStop(0,'rgba(76,29,149,0.10)');g.addColorStop(.6,'rgba(219,39,119,0.08)');g.addColorStop(1,'rgba(249,115,22,0.12)');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,300); });
  R.Visual.register((ctx,W,H,Wd)=>{ // neon frame
    const p=.55+.45*Math.sin((Wd.time||0)*2.4);
    ctx.strokeStyle='rgba(56,189,248,'+(.35*p)+')';ctx.lineWidth=3;ctx.strokeRect(1.5,1.5,W-3,H-3);
    ctx.strokeStyle='rgba(244,114,182,'+(.25*p)+')';ctx.lineWidth=1;ctx.strokeRect(6.5,6.5,W-13,H-13); });
  R.Visual.register((ctx,W,H,Wd)=>{ // palms
    if(!['title','playing','stageIntro'].includes(Wd.state))return;
    ctx.fillStyle='rgba(2,6,16,0.55)';
    const off=((Wd.camX||0)*1.25+(Wd.time||0)*8)%520;
    for(let x=-off;x<W+120;x+=520){ctx.beginPath();ctx.moveTo(x,H);ctx.quadraticCurveTo(x+14,H-150,x+34,H-238);ctx.lineTo(x+46,H-238);ctx.quadraticCurveTo(x+30,H-140,x+30,H);ctx.fill();
      ctx.strokeStyle='rgba(2,6,16,0.55)';ctx.lineWidth=7;ctx.lineCap='round';
      for(let i=0;i<6;i++){const a=-.4-i*.42;ctx.beginPath();ctx.moveTo(x+40,H-238);ctx.quadraticCurveTo(x+40+Math.cos(a)*70,H-238+Math.sin(a)*44-18,x+40+Math.cos(a)*118,H-238+Math.sin(a)*70+16);ctx.stroke();}} });
  R.Visual.register((ctx,W,H,Wd)=>{ // dust
    const t=Wd.time||0;for(let i=0;i<42;i++){const x=(i*173+t*(9+i%5)*3)%W;const y=(i*97+Math.sin(t+i)*14)%H;
      ctx.fillStyle=i%3?'rgba(125,211,252,0.35)':'rgba(253,224,71,0.4)';ctx.fillRect(x,y,2,2);} });
  R.Visual.register((ctx,W,H,Wd)=>{ // sheen
    if(Wd.state!=='playing')return;const g=ctx.createLinearGradient(0,H-170,0,H);
    g.addColorStop(0,'rgba(56,189,248,0)');g.addColorStop(1,'rgba(56,189,248,0.10)');
    ctx.fillStyle=g;ctx.fillRect(0,H-170,W,170);
    ctx.fillStyle='rgba(244,114,182,0.07)';for(let x=0;x<W;x+=86)ctx.fillRect(x+((Wd.time*30)%86),H-58,44,3); });
})(window.ROOK);
