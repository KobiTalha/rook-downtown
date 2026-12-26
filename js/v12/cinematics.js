'use strict';
/* V12 cinematic timing helpers. Canvas-only motion cues are painted by graphics.js. */
(function(R){
  const V=R.V12;if(!V)return;
  V.cinematics={
    state:'idle',clock:0,transition:0,lastScreen:'',
    tick(dt){
      const s=R.World&&R.World.state||'title';
      if(s!==this.lastScreen){this.lastScreen=s;this.clock=0;this.transition=.28;V.stats.cinematics++;}
      this.clock+=Math.min(.05,Math.max(0,dt||0));
      this.transition=Math.max(0,this.transition-(dt||0));
      this.state=s;
    }
  };
  const old=R.Engine&&R.Engine.updateWorld;
  if(typeof old==='function')R.Engine.updateWorld=function(dt,input){const r=old.call(this,dt,input);V.cinematics.tick(dt);return r;};
})(window.ROOK);
