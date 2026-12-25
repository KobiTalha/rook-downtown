'use strict';
/* V12 combat depth: momentum, juggle decay, execution windows and finisher telemetry. */
(function(R){
  const V=R.V12;if(!V||V.combat)return;
  const clamp=V.clamp;
  V.combat={momentum:0,lastKos:0,lastCombo:0,executionReady:false,perfects:0};
  const original=R.Engine&&R.Engine.updateWorld;
  if(typeof original==='function'){
    R.Engine.updateWorld=function(dt,input){
      const W=R.World,p=W&&W.player;
      const beforeKos=W?W.kos||0:0,beforeCombo=W?W.combo||0:0;
      const result=original.call(this,dt,input);
      if(W&&p){
        const C=V.combat;
        if((W.kos||0)>beforeKos){C.momentum=clamp(C.momentum+9,0,100);C.lastKos=W.kos;}
        if((W.combo||0)>beforeCombo){C.momentum=clamp(C.momentum+1.2,0,100);C.lastCombo=W.combo;}
        C.momentum=Math.max(0,C.momentum-(dt||0)*2.8);
        p.v12Momentum=C.momentum;
        C.executionReady=!!(W.bossRef&&W.bossRef.hp>0&&W.bossRef.hp<W.bossRef.maxHp*.12&&(W.bossRef.stagger||W.bossRef.staggerT>0));
        if(C.executionReady&&input&&input.special) C.momentum=clamp(C.momentum+3,0,100);
      }
      V.tick(dt);V.stats.updates++;
      return result;
    };
  }
})(window.ROOK);
