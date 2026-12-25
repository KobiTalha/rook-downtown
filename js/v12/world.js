'use strict';
/* V12 world ambience state: local weather choreography, destructible set dressing flags, day cycle. */
(function(R){
  const V=R.V12;if(!V)return;
  V.world={weather:'auto',dayPhase:0,ambient:0,weatherSeed:1};
  const old=R.Engine&&R.Engine.updateWorld;
  if(typeof old==='function') R.Engine.updateWorld=function(dt,input){
    const W=R.World;
    if(W&&W.state==='playing'){
      V.world.dayPhase=(V.world.dayPhase+(dt||0)*.002)%1;
      V.world.ambient=.5+.5*Math.sin(V.world.dayPhase*Math.PI*2);
      if(!W.v12Weather) W.v12Weather=(W.weather==='rain'?'rain':W.weather==='fog'?'fog':'clear');
      W.v12DayPhase=V.world.dayPhase;
    }
    return old.call(this,dt,input);
  };
})(window.ROOK);
