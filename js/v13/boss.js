'use strict';
/* V13 boss arena machinery, traps, summon interruption and local rematch records. */
(function(R){
 const V=R.V13;if(!V)return;const key='boss-records';
 V.boss={
  state:V.read('boss-arena',{machinery:{},traps:{},interrupts:0}),
  records:V.read(key,{}),
  activateMachinery(id){const s=this.state;s.machinery[id]=!s.machinery[id];V.write('boss-arena',s);const b=R.World&&R.World.bossRef;if(s.machinery[id]&&b&&b.hp>0){if(id==='coolant-valve')b.stunT=Math.max(b.stunT||0,1.1);if(id==='power-grid')b.staggerT=Math.max(b.staggerT||0,.8);if(id==='blast-door'){b.v13ArmorPenalty=.18;b.stunT=Math.max(b.stunT||0,.8);}}V.emit('machinery',{id,active:s.machinery[id]});return s.machinery[id];},
  triggerTrap(id){const W=R.World;if(!W)return false;const t=this.state.traps[id]||{uses:0};t.uses++;t.last=Date.now();this.state.traps[id]=t;V.write('boss-arena',this.state);(W.enemies||[]).forEach(e=>{if(e&&e.hp>0&&e.def&&e.def.boss){e.stunT=Math.max(e.stunT||0,.65);e.staggerT=Math.max(e.staggerT||0,.45);}});V.emit('arena-trap',{id});return true;},
  interruptSummon(){const W=R.World;if(!W)return false;let n=0;(W.enemies||[]).forEach(e=>{if(e&&e.hp>0&&e.def&&e.def.summoner&&e.state==='telegraph'){e.state='stagger';e.stunT=1.2;n++;}});this.state.interrupts+=n;V.write('boss-arena',this.state);return n;},
  record(id,seconds,damage,win){const r=this.records[id]||{attempts:0,wins:0,best:0,leastDamage:null};r.attempts++;if(win){r.wins++;r.best=r.best?Math.min(r.best,seconds):seconds;r.leastDamage=r.leastDamage==null?damage:Math.min(r.leastDamage,damage);}this.records[id]=r;V.write(key,this.records);return r;},
  get(id){return this.records[id]||{attempts:0,wins:0,best:0,leastDamage:null};}
 };
 let bossStarted=0,bossId='unknown',wasVictory=false;const old=R.Engine&&R.Engine.updateWorld;if(typeof old==='function')R.Engine.updateWorld=function(dt,input){const W=R.World,b=W&&W.bossRef;if(b&&b.hp>0){if(!bossStarted){bossStarted=Date.now();bossId=b.type||b.def&&b.def.name||'boss';}}const r=old.call(this,dt,input);const win=!!(W&&W.state==='victory');if(win&&!wasVictory&&bossStarted){const p=W.player;V.boss.record(bossId,(Date.now()-bossStarted)/1000,p?Math.max(0,(p.maxHp||100)-(p.hp||0)):0,true);bossStarted=0;}if(W&&W.state==='gameover')bossStarted=0;wasVictory=win;return r;};
})(window.ROOK);
