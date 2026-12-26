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
    ctx.fillStyle='rgba(2,6,16,0.26)';
    const off=((Wd.camX||0)*1.25+(Wd.time||0)*8)%520;
    for(let x=-off;x<W+120;x+=520){ctx.beginPath();ctx.moveTo(x,H);ctx.quadraticCurveTo(x+14,H-150,x+34,H-238);ctx.lineTo(x+46,H-238);ctx.quadraticCurveTo(x+30,H-140,x+30,H);ctx.fill();
      ctx.strokeStyle='rgba(2,6,16,0.26)';ctx.lineWidth=7;ctx.lineCap='round';
      for(let i=0;i<6;i++){const a=-.4-i*.42;ctx.beginPath();ctx.moveTo(x+40,H-238);ctx.quadraticCurveTo(x+40+Math.cos(a)*70,H-238+Math.sin(a)*44-18,x+40+Math.cos(a)*118,H-238+Math.sin(a)*70+16);ctx.stroke();}} });
  R.Visual.register((ctx,W,H,Wd)=>{ // dust
    const t=Wd.time||0;for(let i=0;i<42;i++){const x=(i*173+t*(9+i%5)*3)%W;const y=(i*97+Math.sin(t+i)*14)%H;
      ctx.fillStyle=i%3?'rgba(125,211,252,0.35)':'rgba(253,224,71,0.4)';ctx.fillRect(x,y,2,2);} });
  R.Visual.register((ctx,W,H,Wd)=>{ // sheen
    if(Wd.state!=='playing')return;const g=ctx.createLinearGradient(0,H-170,0,H);
    g.addColorStop(0,'rgba(56,189,248,0)');g.addColorStop(1,'rgba(56,189,248,0.10)');
    ctx.fillStyle=g;ctx.fillRect(0,H-170,W,170);
    ctx.fillStyle='rgba(244,114,182,0.07)';for(let x=0;x<W;x+=86)ctx.fillRect(x+((Wd.time*30)%86),H-58,44,3); });
  R.Visual.register((ctx,W,H,Wd)=>{ // title silhouettes
    if(Wd.state!=='title')return;ctx.fillStyle='rgba(2,6,16,0.34)';
    // raptor silhouette right
    ctx.beginPath();ctx.moveTo(W-210,352);ctx.quadraticCurveTo(W-120,300,W-58,318);ctx.lineTo(W-16,292);ctx.lineTo(W-30,330);
    ctx.quadraticCurveTo(W-90,352,W-110,392);ctx.lineTo(W-96,452);ctx.lineTo(W-124,452);ctx.lineTo(W-140,398);ctx.lineTo(W-178,448);ctx.lineTo(W-204,448);ctx.lineTo(W-188,388);ctx.closePath();ctx.fill();
    ctx.fillStyle='#fde047';ctx.fillRect(W-44,306,5,5);
    // hero silhouette left
    ctx.fillStyle='rgba(2,6,16,0.34)';ctx.beginPath();ctx.arc(88,300,20,0,7);ctx.fill();
    ctx.fillRect(70,318,36,74);ctx.fillRect(70,390,15,62);ctx.fillRect(94,390,15,62);
    ctx.save();ctx.translate(104,336);ctx.rotate(-.5);ctx.fillRect(0,-8,66,16);ctx.restore(); });
  R.Visual.register((ctx,W,H,Wd)=>{ // title strip
    if(Wd.state!=='title')return;const cols=['#f472b6','#38bdf8','#facc15','#4ade80'];
    cols.forEach((c,i)=>{ctx.fillStyle=c;ctx.globalAlpha=.75;ctx.fillRect(180+i*160,344,120,4);});ctx.globalAlpha=1; });
  R.Visual.register((ctx,W,H,Wd)=>{ // hud glow
    if(Wd.state!=='playing')return;const g=ctx.createLinearGradient(0,0,0,64);
    g.addColorStop(0,'rgba(2,6,16,0.42)');g.addColorStop(1,'rgba(2,6,16,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,64);
    ctx.fillStyle='rgba(56,189,248,0.5)';ctx.fillRect(0,62,W,2); });
  R.Visual.register((ctx,W,H,Wd)=>{ // lanes
    if(Wd.state!=='playing')return;ctx.fillStyle='rgba(148,163,184,0.10)';
    [330,390,450,510].forEach(y=>ctx.fillRect(0,y,W,2)); });
  R.Visual.register((ctx,W,H,Wd)=>{ // enemy rings
    if(Wd.state!=='playing'||!Wd.enemies)return;
    for(const e of Wd.enemies){const x=e.x-(Wd.camX||0);if(x<-60||x>W+60)continue;
      ctx.strokeStyle=e.flash>0?'rgba(253,224,71,0.95)':'rgba(248,113,113,0.55)';ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(x,e.z+8,30,9,0,0,7);ctx.stroke();} });
  R.Visual.register((ctx,W,H,Wd)=>{ // player ring
    if(Wd.state!=='playing'||!Wd.player)return;const p=Wd.player;const x=p.x-(Wd.camX||0);
    ctx.fillStyle='rgba(0,0,0,0.4)';ctx.beginPath();ctx.ellipse(x,p.z+9,34,10,0,0,7);ctx.fill();
    const pulse=1+Math.sin((Wd.time||0)*6)*.08;ctx.strokeStyle='rgba(74,222,128,0.85)';ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,p.z+8,34*pulse,10*pulse,0,0,7);ctx.stroke(); });
  R.Visual.register((ctx,W,H,Wd)=>{ // sparks
    if(Wd.state!=='playing'||!(Wd.combo>0)||!Wd.player)return;const p=Wd.player;const x=p.x-(Wd.camX||0)+34;const y=p.z-70;
    ctx.strokeStyle='rgba(253,224,71,0.9)';ctx.lineWidth=3;ctx.lineCap='round';
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2+(Wd.time||0)*9;const r=16+((Wd.combo*3)%22);
      ctx.beginPath();ctx.moveTo(x+Math.cos(a)*8,y+Math.sin(a)*8);ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);ctx.stroke();} });
  R.Visual.register((ctx,W,H,Wd)=>{ // low hp
    if(Wd.state!=='playing'||!Wd.player||Wd.player.hp>30)return;
    const a=.12+.1*Math.sin((Wd.time||0)*7);const g=ctx.createRadialGradient(W/2,H/2,H*.32,W/2,H/2,H*.75);
    g.addColorStop(0,'rgba(220,38,38,0)');g.addColorStop(1,'rgba(220,38,38,'+a+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H); });
  R.Visual.register((ctx,W,H,Wd)=>{ // boss glow
    if(!Wd.bossActive)return;const p=.4+.3*Math.sin((Wd.time||0)*5);
    ctx.strokeStyle='rgba(239,68,68,'+p+')';ctx.lineWidth=5;ctx.strokeRect(3,3,W-6,H-6); });
  R.Visual.register((ctx,W,H,Wd)=>{ // streaks
    if(!['title','playing'].includes(Wd.state))return;ctx.strokeStyle='rgba(125,211,252,0.20)';ctx.lineWidth=2;
    const t=Wd.time||0;for(let i=0;i<26;i++){const x=(i*149+t*260)%(W+80)-40;const y=(i*83+t*420)%H;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-7,y+22);ctx.stroke();} });
  R.Visual.register((ctx,W,H,Wd)=>{ // grade
    ctx.globalCompositeOperation='overlay';ctx.fillStyle='rgba(249,115,22,0.07)';ctx.fillRect(0,0,W,H/2);
    ctx.fillStyle='rgba(8,145,178,0.08)';ctx.fillRect(0,H/2,W,H/2);ctx.globalCompositeOperation='source-over'; });
  R.Visual.register((ctx,W,H,Wd)=>{ // impact
    if(!(Wd.shake>2))return;ctx.fillStyle='rgba(255,244,214,'+Math.min(.16,Wd.shake*.012)+')';ctx.fillRect(0,0,W,H); });
  // Generated original assets (title / street / hero sprite sheet)
  const IMG={};['title-art','street-bg','hero-sprites'].forEach(n=>{const i=new Image();i.src='assets/'+n+'.svg';IMG[n]=i;});
  R.Visual.register((ctx,W,H,Wd)=>{
    if(Wd.state==='title'&&IMG['title-art'].complete&&IMG['title-art'].naturalWidth){
      ctx.globalAlpha=.38;ctx.drawImage(IMG['title-art'],0,0,W,H);ctx.globalAlpha=1;
      ctx.fillStyle='rgba(2,6,16,0.25)';ctx.fillRect(0,0,W,H);} });
  R.Visual.register((ctx,W,H,Wd)=>{
    if(Wd.state==='playing'&&IMG['street-bg'].complete&&IMG['street-bg'].naturalWidth){
      ctx.globalAlpha=.28;const off=-((Wd.camX||0)*.3%W);ctx.drawImage(IMG['street-bg'],off,0,W,H);ctx.drawImage(IMG['street-bg'],off+W,0,W,H);ctx.globalAlpha=1;} });
})(window.ROOK);
