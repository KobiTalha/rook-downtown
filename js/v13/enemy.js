'use strict';
/* V13 tactical enemy director: flanks, cover, retreats, feints and ranged repositioning. */
(function(R){
 const V=R.V13;if(!V)return;
 const clamp=V.clamp;
 V.enemy={enabled:true,counts:{flank:0,cover:0,retreat:0,feint:0,reposition:0}};
 const original=R.Engine&&R.Engine.updateWorld;
 if(typeof original==='function')R.Engine.updateWorld=function(dt,input){
  const result=original.call(this,dt,input),W=R.World,p=W&&W.player,es=W&&W.enemies;
  if(!p||!Array.isArray(es)||W.state!=='playing'||!V.enemy.enabled)return result;
  const alive=es.filter(e=>e&&e.hp>0&&e.state!=='dead');
  const ranged=alive.filter(e=>e.def&&(e.def.ranged||e.def.sniper||e.def.gunner||e.def.projectile));
  alive.forEach((e,i)=>{
   e.v13Think=(e.v13Think||0)-(dt||0);if(e.v13Think>0)return;e.v13Think=.38+(i%4)*.11;
   const hp=(e.hp||1)/Math.max(1,e.maxHp||1),dx=p.x-e.x,dz=p.z-e.z;
   const isRanged=ranged.includes(e),isBoss=!!(e.def&&e.def.boss);
   if(!isBoss&&alive.length>=3&&Math.abs(dx)<270){
    const side=(i%2?1:-1),targetZ=clamp(p.z+side*(58+(i%3)*12),R.Z_MIN+14,R.Z_MAX-14);
    if(Math.abs(e.z-targetZ)>16){e.vz=Math.sign(targetZ-e.z)*Math.max(42,Math.abs(e.vz||0));e.v13Tactic='FLANK';V.enemy.counts.flank++;}
   }
   if(!isBoss&&hp<.27&&e.v13RetreatCd<=0){
    e.v13RetreatCd=4.8;e.retreatT=Math.max(e.retreatT||0,1.25);e.vx=Math.sign(e.x-p.x||1)*Math.max(115,Math.abs(e.vx||0));e.v13Tactic='RETREAT';V.enemy.counts.retreat++;
   }
   if(isRanged&&!isBoss){
    const preferred=170+(i%3)*28;
    if(Math.abs(dx)<preferred-28||Math.abs(dx)>preferred+85){
     e.vx=Math.sign(-dx)*Math.min(135,Math.max(58,Math.abs(dx-preferred)*.8));e.v13Tactic='REPOSITION';V.enemy.counts.reposition++;
    }
    const props=[...(W.props||[]),...(W.obstacles||[]),...(W.breakables||[]),...(W.v13Barricades||[])];
    const cover=props.find(o=>o&&!o.dead&&Math.abs(o.x-e.x)<150&&Math.abs(o.z-e.z)<44);
    if(cover&&hp<.7){e.v13Cover={x:cover.x,z:cover.z};e.vx=Math.sign(cover.x-e.x)*Math.min(110,Math.abs(cover.x-e.x));e.vz=Math.sign(cover.z-e.z)*Math.min(75,Math.abs(cover.z-e.z));e.v13Tactic='COVER';V.enemy.counts.cover++;}
   }
   if(!isBoss&&e.v13FeintCd<=0&&Math.abs(dx)<220&&Math.abs(dz)<48){
    e.v13FeintCd=6.5+(i%3);e.v13Feint=.42;e.v13Tactic='FEINT';e.aiT=Math.max(e.aiT||0,.48);V.enemy.counts.feint++;
   }
   e.v13RetreatCd=Math.max(0,(e.v13RetreatCd||0)-(dt||0));e.v13FeintCd=Math.max(0,(e.v13FeintCd||0)-(dt||0));e.v13Feint=Math.max(0,(e.v13Feint||0)-(dt||0));
  });
  V.stats.enemyTactics++;return result;
 };
})(window.ROOK);
