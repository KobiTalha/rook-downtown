'use strict';
/* V13 integrations: weapon XP now grants bounded real combat damage upgrades. */
(function(R){
 const V=R.V13;if(!V)return;
 V.weapon={key:'weapon-upgrades',data:V.read('weapon-upgrades',{})};
 V.weapon.level=function(id){const d=this.data[id]||{xp:0};return Math.min(5,Math.floor(d.xp/12));};
 V.weapon.award=function(id,n){id=String(id||'unarmed');const d=this.data[id]||{xp:0};d.xp+=Math.max(1,n||1);this.data[id]=d;V.write(this.key,this.data);return this.level(id);};
 if(R.WeaponMastery&&typeof R.WeaponMastery.get==='function'){
  const base=R.WeaponMastery.get.bind(R.WeaponMastery);
  R.WeaponMastery.get=function(cls){const m=base(cls),ids=Object.keys(V.weapon.data);const xp=ids.reduce((sum,id)=>sum+(id==='unarmed'?0:(V.weapon.data[id].xp||0)),0);const level=Math.min(5,Math.floor(xp/24));return Object.assign({},m,{v13Level:level,dmgMult:m.dmgMult*(1+level*.035)});};
 }
 const old=R.Engine&&R.Engine.updateWorld;if(typeof old==='function')R.Engine.updateWorld=function(dt,input){const W=R.World,b=W&&W.kos||0,r=old.call(this,dt,input),delta=Math.max(0,(W&&W.kos||0)-b),p=W&&W.player;if(delta&&p){const w=p.weapon&&p.weapon.id||'unarmed';V.weapon.award(w,delta);}return r;};
})(window.ROOK);
