'use strict';
/* V13 local per-hero career statistics. */
(function(R){
 const V=R.V13;if(!V)return;const key='hero-stats';
 V.statsBoard={data:V.read(key,{}),record(){const W=R.World,p=W&&W.player;if(!p)return;const id=p.hero&&p.hero.id||'rook',d=this.data[id]||{runs:0,kos:0,damage:0,seconds:0,clears:0};d.kos+=(W.kos||0);d.seconds+=(W.time||0);if(W.state==='victory')d.clears++;d.runs++;this.data[id]=d;V.write(key,this.data);},get(){return Object.keys(this.data).map(id=>Object.assign({hero:id},this.data[id]));}};
 let wasFinished=false;const old=R.Engine&&R.Engine.updateWorld;if(typeof old==='function')R.Engine.updateWorld=function(dt,input){const r=old.call(this,dt,input);const finished=!!(R.World&&(R.World.state==='victory'||R.World.state==='gameover'));if(finished&&!wasFinished)V.statsBoard.record();if(R.World&&R.World.state==='playing')wasFinished=false;else wasFinished=finished;return r;};
})(window.ROOK);
