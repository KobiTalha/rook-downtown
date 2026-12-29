'use strict';
/* V12 enemy director: adaptive pressure and squad morale; deterministic and bounded. */
(function(R){
  const V=R.V12;if(!V)return;
  V.ai={pressure:0,morale:100,commanderAura:0};
  const old=R.Engine&&R.Engine.updateWorld;
  if(typeof old==='function') R.Engine.updateWorld=function(dt,input){
    const W=R.World,p=W&&W.player;
    if(W&&p){
      const enemies=W.enemies||[];
      let aliveCount=0,commander=false;
      for(let i=0;i<enemies.length;i++){
        const e=enemies[i];
        if(e&&e.state!=='dead'&&e.hp>0){
          aliveCount++;
          if(e.def&&(e.def.commander||e.def.boss))commander=true;
        }
      }
      const health=(p.hp||0)/Math.max(1,p.maxHp||1),combo=W.combo||0;
      V.ai.pressure=V.clamp((1-health)*.42+Math.min(1,combo/30)*.28+Math.min(1,aliveCount/8)*.3,0,1);
      V.ai.commanderAura=commander?1:0;
      V.ai.morale=V.clamp(100-(W.kos||0)*1.2+(commander?18:0),10,100);
      W.v12EnemyPressure=V.ai.pressure;
      W.v12SquadMorale=V.ai.morale;
    }
    const result=old.call(this,dt,input);
    if(W&&Array.isArray(W.enemies)){
      for(let i=0;i<W.enemies.length;i++){
        const e=W.enemies[i];
        if(!e||e.hp<=0||e.state==='dead')continue;
        if(e.state==='approach'&&V.ai.pressure>.72)e.aiT=Math.min(e.aiT||0,.82);
        if(V.ai.commanderAura&&V.ai.morale>68&&e.def&&!e.def.boss)e.commandBuffT=Math.max(e.commandBuffT||0,.22);
        if(V.ai.morale<24)e.commandBuffT=0;
        e.v12Morale=V.ai.morale;
      }
    }
    return result;
  };
})(window.ROOK);
