'use strict';
/* V13 boss arena machinery, traps, summon interruption and local rematch records. */
(function(R){
 const V=R.V13;if(!V)return;const key='boss-records';
 V.boss={
  state:V.read('boss-arena',{machinery:{},traps:{},interrupts:0}),
  records:V.read(key,{}),
  activateMachinery(id){const s=this.state;s.machinery[id]=!s.machinery[id];V.write('boss-arena',s);V.emit('machinery',{id,active:s.machinery[id]});return s.machinery[id];},
  triggerTrap(id){const W=R.World;if(!W)return false;const t=this.state.traps[id]||{uses:0};t.uses++;t.last=Date.now();this.state.traps[id]=t;V.write('boss-arena',this.state);(W.enemies||[]).forEach(e=>{if(e&&e.hp>0&&e.def&&e.def.boss){e.stunT=Math.max(e.stunT||0,.65);e.staggerT=Math.max(e.staggerT||0,.45);}});V.emit('arena-trap',{id});return true;},
  interruptSummon(){const W=R.World;if(!W)return false;let n=0;(W.enemies||[]).forEach(e=>{if(e&&e.hp>0&&e.def&&e.def.summoner&&e.state==='telegraph'){e.state='stagger';e.stunT=1.2;n++;}});this.state.interrupts+=n;V.write('boss-arena',this.state);return n;},
  record(id,seconds,damage,win){const r=this.records[id]||{attempts:0,wins:0,best:0,leastDamage:null};r.attempts++;if(win){r.wins++;r.best=r.best?Math.min(r.best,seconds):seconds;r.leastDamage=r.leastDamage==null?damage:Math.min(r.leastDamage,damage);}this.records[id]=r;V.write(key,this.records);return r;},
  get(id){return this.records[id]||{attempts:0,wins:0,best:0,leastDamage:null};}
 };
})(window.ROOK);
