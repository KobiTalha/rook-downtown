'use strict';
/* V12 boss presentation: phase memory, vulnerability windows and arena pulse state. */
(function(R){
  const V=R.V12;if(!V)return;
  V.boss={phase:0,phaseClock:0,breaks:0,lastBossId:null};
  const old=R.Engine&&R.Engine.updateWorld;
  if(typeof old==='function') R.Engine.updateWorld=function(dt,input){
    const W=R.World,b=W&&W.bossRef;
    if(b&&b.hp>0){
      const ratio=b.hp/Math.max(1,b.maxHp||1);
      const phase=ratio<.18?3:ratio<.42?2:ratio<.72?1:0;
      if(phase!==V.boss.phase){V.boss.phase=phase;V.boss.phaseClock=0;W.v12BossPhaseFlash=1.2;V.boss.lastBossId=b.type||b.def&&b.def.name||'boss';}
      V.boss.phaseClock+=dt||0;
      W.v12BossVulnerable=!!(b.staggerT>0||b.state==='stagger'||b.armorBroken);
    }else{V.boss.phase=0;V.boss.phaseClock=0;}
    return old.call(this,dt,input);
  };
})(window.ROOK);
