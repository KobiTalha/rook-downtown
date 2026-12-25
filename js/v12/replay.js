'use strict';
/* V12 local highlight markers: bookmarks notable moments without uploading gameplay. */
(function(R){
  const V=R.V12;if(!V)return;
  const key='rook_v12_highlights';
  V.replay={
    list(){return V.read(key,[]).slice(-30);},
    mark(kind,detail){const a=this.list();a.push({kind:String(kind||'moment'),detail:String(detail||'').slice(0,100),at:Date.now(),stage:R.World&&R.World.stageIdx||0});V.write(key,a.slice(-30));return a.length;},
    clear(){V.write(key,[]);}
  };
  const old=R.Engine&&R.Engine.updateWorld;
  if(typeof old==='function')R.Engine.updateWorld=function(dt,input){
    const W=R.World,before=W&&W.kos||0,r=old.call(this,dt,input);
    if(W&&(W.kos||0)>before)V.replay.mark('K.O.','Enemy defeated');
    return r;
  };
})(window.ROOK);
