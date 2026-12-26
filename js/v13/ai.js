'use strict';
/* V13 tactical AI: cover selection, more deliberate flanks, retreat discipline,
   feints and ranged lane management. Existing v11 flank/retreat foundations are tuned. */
(function(R){
 const V=R.V13;if(!V||!R.Engine)return;
 const old=R.Engine.updateWorld;
 function nearestCover(W,e,p){
   const props=(W.props||[]).filter(o=>o&&o.hp>0&&!o._broken&&['crate','barrel','parkedCar','car','gasPump','hydrant','chainCrate'].includes(o.type));
   let best=null,score=Infinity;
   for(const o of props){
     const dx=Math.abs(o.x-e.x),dz=Math.abs(o.z-e.z);
     if(dx>260||dz>100)continue;
     const side=e.x<p.x?-1:1;
     const tx=o.x+side*48,dist=Math.abs(tx-e.x)+dz*1.4;
     if(dist<score){score=dist;best={x:tx,z:o.z,prop:o};}
   }
   return best;
 }
 R.V13.ai={coverMoves:0,feints:0,retreats:0,
  update(W,dt){
   const p=W&&W.player,arr=W&&W.enemies;if(!p||!Array.isArray(arr))return;
   const active=arr.filter(e=>e&&e.hp>0&&e.state!=='dead'&&!e.def?.dummy);
   const ranged=active.filter(e=>e.def&&(e.def.ranged||e.def.sniper||e.def.medic||e.def.summoner));
   active.forEach((e,i)=>{
    const dx=p.x-e.x,dz=p.z-e.z,dist=Math.hypot(dx,dz);
    e.v13FeintCd=Math.max(0,(e.v13FeintCd||0)-dt);
    e.v13CoverCd=Math.max(0,(e.v13CoverCd||0)-dt);
    e.v13RetreatCd=Math.max(0,(e.v13RetreatCd||0)-dt);
    // Explicitly distribute attack lanes; this improves rather than duplicates the older alternating flank slots.
    if(active.length>1&&!e.def.boss&&!e.def.dummy){
      const side=(i%2===0?-1:1);
      e.flankSide=side;
      e.flankZ=V.clamp((i%3-1)*24,-42,42);
    }
    // Low-health units disengage toward a stage edge and do not repeatedly call backup.
    if(!e.def.boss&&!e.def.dino&&e.hp<e.maxHp*.22&&e.v13RetreatCd<=0&&!e.v13Retreated){
      e.v13Retreated=true;e.v13RetreatCd=7;e.retreatT=Math.max(e.retreatT||0,2.6);
      e.flankSide=e.x<p.x?-1:1;e.flankZ=V.clamp(e.z-p.z,-40,40);
      this.retreats++;
    }
    // Ranged enemies choose a clear lane, avoid stacking and use nearby destructible cover.
    if(e.def&&(e.def.ranged||e.def.sniper||e.def.medic||e.def.summoner)){
      const preferred=V.clamp(210+(i%3)*34,190,300);
      e.v13PreferredDist=preferred;
      if(e.v13CoverCd<=0&&dist<preferred+110){
       const cover=nearestCover(W,e,p);
       if(cover){e.v13CoverTargetX=cover.x;e.v13CoverTargetZ=cover.z;e.v13CoverCd=2.4;this.coverMoves++;}
      }
      if(e.v13CoverCd<=0){e.v13CoverTargetX=null;e.v13CoverTargetZ=null;}
      // Keep firing lanes separated along the depth axis.
      if(ranged.length>1)e.flankZ=V.clamp((ranged.indexOf(e)-(ranged.length-1)/2)*30,-65,65);
    }else{e.v13PreferredDist=null;e.v13CoverTargetX=null;e.v13CoverTargetZ=null;}
    // A small number of enemies fake a wind-up; the patched telegraph handler cancels it safely.
    if(e.state==='approach'&&dist<Math.max(80,e.def.reach+30)&&e.aiT<=.12&&e.v13FeintCd<=0&&!e.def.boss&&Math.random()<.12){
      e.v13FakeTelegraph=true;e.v13FakeTimer=.24;e.v13FeintCd=5.5;this.feints++;
    }
   });
  }
 };
 R.Engine.updateWorld=function(dt,input){
  const W=R.World;if(W&&W.state==='playing')R.V13.ai.update(W,dt||0);
  return old.call(this,dt,input);
 };
})(window.ROOK);
