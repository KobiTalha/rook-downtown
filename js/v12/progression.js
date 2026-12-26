'use strict';
/* V12 local mastery extensions: weapon evolution and persistent career milestones. */
(function(R){
  const V=R.V12;if(!V)return;
  const key='rook_v12_mastery';
  V.progression={
    load(){return V.read(key,{weapons:{},milestones:[]});},
    awardWeapon(weaponId,kos){
      const d=this.load(),id=String(weaponId||'unarmed');
      d.weapons[id]=(d.weapons[id]||0)+Math.max(0,kos||1);
      const level=d.weapons[id]>=100?4:d.weapons[id]>=55?3:d.weapons[id]>=25?2:d.weapons[id]>=8?1:0;
      V.write(key,d);return {xp:d.weapons[id],level};
    },
    milestones:['FIRST_RIVAL','BOSS_BREAKER','NO_CONTINUE_CLEAR','ALL_RESCUES'],
    unlock(id){const d=this.load();if(!this.milestones.includes(id)||d.milestones.includes(id))return false;d.milestones.push(id);V.write(key,d);return true;}
  };
  const old=R.Engine&&R.Engine.updateWorld;
  if(typeof old==='function')R.Engine.updateWorld=function(dt,input){
    const W=R.World,before=W&&W.kos||0,result=old.call(this,dt,input);
    const delta=Math.max(0,(W&&W.kos||0)-before),p=W&&W.player;
    if(delta&&p){const weapon=p.weapon||p.heldWeapon||p.weaponId;const id=weapon&&typeof weapon==='object'?(weapon.id||weapon.type||weapon.name):weapon;V.progression.awardWeapon(id||'unarmed',delta);}
    return result;
  };
})(window.ROOK);
