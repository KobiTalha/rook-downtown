'use strict';
/* V13 escort, barricade, civilian protection and ordered objective chains. */
(function(R){
 const V=R.V13;if(!V)return;
 V.missions={active:null,history:V.read('mission-history',[]),
  startEscort(name){const p=R.World&&R.World.player;this.active={type:'escort',name:name||'CIVILIAN',progress:0,health:100,goal:1200,done:false,npc:{x:p?p.x-65:400,z:p?p.z:410}};if(R.World)R.World.v13Mission=this.active;return this.active;},
  startProtection(count){this.active={type:'protection',remaining:count||3,health:100,progress:0,done:false,lastPlayerHp:R.World&&R.World.player&&R.World.player.hp||100};if(R.World)R.World.v13Mission=this.active;return this.active;},
  placeBarricade(x,z){const W=R.World;if(!W)return false;W.v13Barricades=W.v13Barricades||[];W.v13Barricades.push({x:x||W.player&&W.player.x||480,z:z||W.player&&W.player.z||410,hp:120,life:45});return W.v13Barricades.length;},
  beginChain(id,steps){this.active={type:'chain',id,steps:(steps||['SECURE AREA','RESCUE CIVILIANS','EXTRACT']).map((s,i)=>({label:s,done:false,index:i})),index:0,done:false};if(R.World)R.World.v13Mission=this.active;return this.active;},
  advance(){const m=this.active;if(!m||m.type!=='chain'||m.done)return false;m.steps[m.index].done=true;m.index++;if(m.index>=m.steps.length){m.done=true;this.finish(true);}return true;},
  finish(ok){if(!this.active)return;this.active.done=!!ok;this.history.unshift({type:this.active.type,ok:!!ok,at:Date.now()});this.history=this.history.slice(0,20);V.write('mission-history',this.history);if(R.World)R.World.v13Mission=null;},
  update(dt){const m=this.active,W=R.World;if(!W)return;(W.v13Barricades||[]).forEach(b=>{b.life=Math.max(0,(b.life||0)-(dt||0));});W.v13Barricades=(W.v13Barricades||[]).filter(b=>b.life>0);if(!m||m.done)return;if(m.type==='escort'&&W.player){m.progress+=Math.max(0,Math.abs(W.player.vx||0))*dt;if(m.npc){m.npc.x+=(W.player.x-85-m.npc.x)*Math.min(1,dt*2);m.npc.z+=(W.player.z-m.npc.z)*Math.min(1,dt*2);}if(m.progress>=m.goal)this.finish(true);}if(m.type==='protection'){const hp=W.player&&W.player.hp||0;if(hp<m.lastPlayerHp)m.health=Math.max(0,m.health-(m.lastPlayerHp-hp)*.75);m.lastPlayerHp=hp;m.progress+=dt;if(m.health<=0)this.finish(false);else if(m.progress>75)this.finish(true);}}
 };
 const old=R.Engine&&R.Engine.updateWorld;if(typeof old==='function')R.Engine.updateWorld=function(dt,input){const W=R.World,b=W&&W.kos||0,r=old.call(this,dt,input);V.missions.update(dt||0);const m=V.missions.active;if(m&&m.type==='escort'&&m.npc&&W)W.v13EscortNPC=m.npc;else if(W)W.v13EscortNPC=null;if(m&&m.type==='chain'&&W&&(W.kos||0)>b&&m.steps[m.index]&&/SECURE|CLEAR/i.test(m.steps[m.index].label))V.missions.advance();return r;};
})(window.ROOK);
