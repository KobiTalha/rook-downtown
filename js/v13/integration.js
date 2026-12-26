'use strict';
/* V13 integrations: weapon XP now grants bounded real combat damage upgrades. */
(function(R){
 const V=R.V13;if(!V)return;
 V.weapon={key:'weapon-upgrades',data:V.read('weapon-upgrades',{})};
 V.weapon.level=function(id){const d=this.data[id]||{xp:0};return Math.min(5,Math.floor(d.xp/12));};
 V.weapon.award=function(id,n){id=String(id||'unarmed');const d=this.data[id]||{xp:0};d.xp+=Math.max(1,n||1);this.data[id]=d;V.write(this.key,this.data);const def=R.WEAPONS&&R.WEAPONS[id],cls=def&&def.wClass;if(cls&&R.WeaponMastery&&R.WeaponMastery.addHit)R.WeaponMastery.addHit(cls,Math.max(1,(n||1)*2));return this.level(id);};
  const old=R.Engine&&R.Engine.updateWorld;if(typeof old==='function')R.Engine.updateWorld=function(dt,input){const W=R.World,b=W&&W.kos||0,r=old.call(this,dt,input),delta=Math.max(0,(W&&W.kos||0)-b),p=W&&W.player;if(delta&&p){const id=p.weapon&&p.weapon.id||'unarmed';V.weapon.award(id,delta);}return r;};
})(window.ROOK);
