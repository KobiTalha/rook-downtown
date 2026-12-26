'use strict';
/* V13 boss arena interactables, summon interrupts and local rematch records. */
(function(R){
 const V=R.V13;if(!V||!R.Engine)return;
 const KEY='rook_v13_boss_records';
 const old=R.Engine.updateWorld;
 V.boss={
  records(){return V.read(KEY,{});},
  activate(){
   const W=R.World,p=W&&W.player;if(!W||W.state!=='playing'||!p)return false;
   const near=(W.props||[]).filter(o=>o&&o.hp>0&&!o._broken&&Math.abs(o.x-p.x)<118&&Math.abs(o.z-p.z)<70).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
   const boss=W.bossRef&&W.bossRef.hp>0?W.bossRef:null;
   const summoner=(W.enemies||[]).find(e=>e&&e.hp>0&&e.def&&e.def.summoner&&Math.abs(e.x-p.x)<170&&Math.abs(e.z-p.z)<85);
   if(summoner){summoner.summonCd=Math.max(summoner.summonCd||0,8);summoner.stunT=Math.max(summoner.stunT||0,1.25);summoner.state='hurt';summoner.stateT=1.25;W.v13BossMessage='SUMMON INTERRUPTED';return true;}
   if(!boss||!near){W.v13BossMessage='NO ARENA DEVICE IN RANGE';return false;}
   near._broken=true;near.hp=0;
   const radius=150,hit=(W.enemies||[]).filter(e=>e&&e.hp>0&&Math.abs(e.x-near.x)<radius&&Math.abs(e.z-near.z)<76);if(boss&&Math.abs(boss.x-near.x)<radius&&Math.abs(boss.z-near.z)<76&&!hit.includes(boss))hit.push(boss);
   hit.forEach(e=>{if(e===boss){e.hp=Math.max(0,e.hp-22);e.stunT=Math.max(e.stunT||0,.9);}else e.hp=Math.max(0,e.hp-42);});
   W.v13ArenaFlash=0.7;W.v13ArenaX=near.x;W.v13ArenaZ=near.z;W.v13BossMessage='ARENA DEVICE TRIGGERED';W.v13BossMessageT=2.2;
   if(R.Audio&&R.Audio.panAt)R.Audio.panAt(near.x);
   return true;
  },
  record(result,target){
   const W=R.World,b=target||(W&&W.bossRef);if(!b)return;
   const all=this.records(),id=String(b.type||b.def&&b.def.name||'boss');
   const item={result,at:Date.now(),time:Math.round((W.time||0)*10)/10,hero:W.player&&W.player.hero&&W.player.hero.id||'rook',stage:W.stageIdx||0,hp:W.player&&W.player.hp||0};
   all[id]=Array.isArray(all[id])?all[id]:[];all[id].unshift(item);all[id]=all[id].slice(0,8);V.write(KEY,all);
  }
 };
 let lastBoss=null,lastState=null;
 R.Engine.updateWorld=function(dt,input){
  const W=R.World,b=W&&W.bossRef;
  if(W&&W.state==='playing'&&W.v13ArenaRequested){W.v13ArenaRequested=false;V.boss.activate();}
  const before=b&&b.hp>0?b:null;
  const result=old.call(this,dt,input);
  if(before&&before.hp<=0&&lastBoss!==before){V.boss.record('CLEAR',before);lastBoss=before;}
  if(W&&W.state==='gameover'&&lastState!=='gameover'&&W.bossRef&&W.bossRef.hp>0)V.boss.record('DEFEAT');
  lastState=W&&W.state;
  return result;
 };
})(window.ROOK);
