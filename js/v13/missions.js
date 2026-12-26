'use strict';
/* V13 optional escort/protection objective chains and deployable barricades. */
(function(R){
 const V=R.V13;if(!V||!R.Engine)return;const KEY='rook_v13_mission_stats';
 const old=R.Engine.updateWorld;
 const TYPES=['ESCORT THE MEDIC','PROTECT THE EVACUEES','SECURE THE SUPPLY ROUTE'];
 R.V13.missions={
  stats(){return V.read(KEY,{clears:0,failed:0,barricades:0});},
  active:null,
  start(W){
   const i=Math.max(0,W.stageIdx||0)%3;
   this.active={stage:W.stageIdx||0,type:i,step:0,kos:0,timer:0,health:100,done:false,failed:false};
   W.v13Escort={x:(W.player&&W.player.x||200)-70,z:W.player&&W.player.z||420,hp:100};
  },
  barricade(){
   const W=R.World,p=W&&W.player;if(!W||W.state!=='playing'||!p)return false;
   W.v13Barricades=W.v13Barricades||[];
   if(W.v13Barricades.length>=2)W.v13Barricades.shift();
   W.v13Barricades.push({x:p.x+(p.facing||1)*74,z:p.z,hp:140,life:16});
   const s=this.stats();s.barricades++;V.write(KEY,s);W.v13MissionMessage='BARRICADE DEPLOYED';return true;
  },
  update(W,dt){
   if(!W||W.state!=='playing'||!W.player)return;
   if(!this.active||this.active.stage!==W.stageIdx)this.start(W);
   const m=this.active,p=W.player,st=R.STAGES[W.stageIdx]||{};
   m.timer+=dt;
   const escort=W.v13Escort;
   if(escort){
    const tx=p.x-(p.facing||1)*58;escort.x+=V.clamp(tx-escort.x,-110*dt,110*dt);escort.z+=V.clamp(p.z-escort.z,-80*dt,80*dt);
    const threat=(W.enemies||[]).filter(e=>e&&e.hp>0&&Math.abs(e.x-escort.x)<76&&Math.abs(e.z-escort.z)<42).length;
    if(threat)m.health=Math.max(0,m.health-threat*dt*2.6);
    escort.hp=m.health;
   }
   W.v13Barricades=(W.v13Barricades||[]).filter(b=>{b.life-=dt;return b.life>0&&b.hp>0;});
   (W.enemies||[]).forEach(e=>{
    if(!e||e.hp<=0)return;
    const b=(W.v13Barricades||[]).find(x=>Math.abs(x.x-e.x)<34&&Math.abs(x.z-e.z)<26);
    if(b){b.hp-=dt*5;e.v13CoverTargetX=b.x+(e.x<b.x?-42:42);e.v13CoverTargetZ=b.z;}
   });
   if(m.step===0){m.kos+=(W.kos||0)-(m.lastKos||0);m.lastKos=W.kos||0;if(m.kos>=4){m.step=1;m.timer=0;}}
   else if(m.step===1&&m.timer>=7){m.step=2;m.timer=0;}
   else if(m.step===2&&((W.camX||0)>Math.max(0,(st.length||3000)-480)||m.timer>75)){m.done=true;m.step=3;const s=this.stats();s.clears++;V.write(KEY,s);R.V13.safehouse.addScrap(8);R.V13.sanctuary.addScrap(5);R.V13.sanctuary.completeRequest('pack-rescue');}
   if(m.health<=0&&!m.failed){m.failed=true;const s=this.stats();s.failed++;V.write(KEY,s);}
   W.v13Mission=m;
  }
 };
 R.Engine.updateWorld=function(dt,input){
  const W=R.World;if(W&&W.state==='playing'&&input&&input.tauntPressed){} // preserve the existing taunt action.
  if(W&&W.state==='playing'&&W.v13BuildRequested){W.v13BuildRequested=false;R.V13.missions.barricade();}
  if(W&&W.state==='playing')R.V13.missions.update(W,dt||0);
  return old.call(this,dt,input);
 };
})(window.ROOK);
