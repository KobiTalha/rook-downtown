'use strict';
/* V13 local hero performance summaries for the in-game charts panel. */
(function(R){
 const V=R.V13;if(!V)return;const KEY='rook_v13_hero_stats';
 function load(){return V.read(KEY,{heroes:{}});}
 function record(heroId,field,amount){const d=load();d.heroes[heroId]=d.heroes[heroId]||{runs:0,kos:0,damage:0,clears:0};const h=d.heroes[heroId];h[field]=(h[field]||0)+(Number(amount)||1);V.write(KEY,d);}
 R.V13.stats={
  load,
  record,
  rows(){
   const d=load(),base=R.Stats&&R.Stats.load?R.Stats.load():{};
   return (R.HEROES||[]).map(hero=>{const h=d.heroes[hero.id]||{};return {id:hero.id,name:hero.name,runs:h.runs||base.heroPicks&&base.heroPicks[hero.name]||0,kos:h.kos||0,damage:h.damage||0,clears:h.clears||0};});
  },
  chart(ctx,x,y,w,h){
   const rows=this.rows(),max=Math.max(1,...rows.map(r=>r.kos));
   ctx.save();ctx.fillStyle='rgba(15,23,42,.88)';ctx.fillRect(x,y,w,h);
   rows.forEach((r,i)=>{const yy=y+18+i*48;ctx.fillStyle='#e2e8f0';ctx.font='bold 13px monospace';ctx.fillText(r.name,x+12,yy+12);ctx.fillStyle='#334155';ctx.fillRect(x+118,yy,w-210,14);ctx.fillStyle='#38bdf8';ctx.fillRect(x+118,yy,(w-210)*r.kos/max,14);ctx.fillStyle='#fde047';ctx.fillText(String(r.kos)+' KOs',x+w-78,yy+12);});
   ctx.restore();
  }
 };
 const oldStart=R.Engine&&R.Engine.startNewGame;
 if(oldStart)R.Engine.startNewGame=function(heroIdx,stageIdx){const out=oldStart.apply(this,arguments);const h=R.HEROES[heroIdx||0];if(h)record(h.id,'runs',1);return out;};
 let lastVictory=false;
 const oldUpdate=R.Engine&&R.Engine.updateWorld;
 if(oldUpdate)R.Engine.updateWorld=function(dt,input){const out=oldUpdate.call(this,dt,input);const W=R.World,win=!!(W&&W.state==='victory');if(win&&!lastVictory&&W.player)record(W.player.hero&&W.player.hero.id||'rook','clears',1);lastVictory=win;return out;};
})(window.ROOK);
