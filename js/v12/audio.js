'use strict';
/* V12 adaptive audio intensity hooks; no external samples or network audio. */
(function(R){
  const V=R.V12;if(!V)return;
  V.audio={intensity:0,update(){const W=R.World||{};this.intensity=Math.min(1,(W.combo||0)/24+(W.bossActive ? 0.25 : 0));return this.intensity;}};
  const old=R.Engine&&R.Engine.updateWorld;
  if(typeof old==='function')R.Engine.updateWorld=function(dt,input){const r=old.call(this,dt,input);V.audio.update();return r;};
})(window.ROOK);
