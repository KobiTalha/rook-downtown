'use strict';
/* V13 closes the v12 weapon-XP gap: mastery levels now apply real held-weapon damage. */
(function(R){
 const V=R.V13;if(!V||!R.Engine)return;const KEY='rook_v13_weapon_mastery',old=R.Engine.updateWorld;
 const thresholds=[0,5,15,30,50,80],mults=[1,1.04,1.08,1.13,1.19,1.25];
 function data(){let d=V.read(KEY,null);if(!d){d=R.V12&&R.V12.progression&&R.V12.progression.load?Object.assign({},R.V12.progression.load().weapons||{}):{};V.write(KEY,d);}return d;}
 function level(xp){let n=0;for(let i=1;i<thresholds.length;i++)if(xp>=thresholds[i])n=i;return n;}
 R.V13.weaponMastery={
  load:data,
  level(id){return level(Number(data()[id]||0));},
  xp(id){return Number(data()[id]||0);},
  multiplier(id){return mults[this.level(id)]||1;},
  list(){return Object.keys(R.WEAPONS||{}).map(id=>({id,xp:this.xp(id),level:this.level(id),multiplier:this.multiplier(id)}));},
  award(id,n){if(!id)return 0;const d=data();d[id]=(d[id]||0)+Math.max(0,n||1);V.write(KEY,d);return level(d[id]);}
 };
 R.Engine.updateWorld=function(dt,input){
  const W=R.World,p=W&&W.player,before=W&&W.kos||0,weapon=p&&p.weapon&&p.weapon.id;
  const basePower=p&&p.power;
  R.V13.weaponMastery.load();
  if(p&&basePower!=null&&weapon&&R.WEAPONS&&R.WEAPONS[weapon])p.power=basePower*R.V13.weaponMastery.multiplier(weapon);
  const result=old.call(this,dt,input);
  if(p&&basePower!=null)p.power=basePower;
  const kos=Math.max(0,(W&&W.kos||0)-before);
  if(kos&&weapon){R.V13.weaponMastery.award(weapon,kos);R.V13.stats.record(p.hero&&p.hero.id||'rook','kos',kos);}
  return result;
 };
})(window.ROOK);
