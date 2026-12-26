'use strict';
/* V13 procedural Canvas markers for escort missions and temporary barricades. */
(function(R){
 const V=R.V13;if(!V||!R.Renderer)return;const canvas=document.getElementById('game'),ctx=canvas&&canvas.getContext('2d');if(!ctx)return;
 const base=R.Renderer.render;
 R.Renderer.render=function(){base.apply(this,arguments);const W=R.World;if(!W||W.state!=='playing'||W.photoMode)return;const dpr=canvas.width/(R.W||960);ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
  const cam=W.camX||0;
  (W.enemies||[]).forEach(e=>{if(e&&e.v13Feint>0){const x=e.x-cam,y=e.z-e.y-100;ctx.fillStyle='#facc15';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText('FEINT',x,y);}});
  if(W.v13Mission&&W.v13Mission.type==='protection')(W.v13Mission.civilians||[]).forEach(c=>{const x=c.x-cam,y=c.z-28;ctx.fillStyle=c.hp>0?'#fbbf24':'#64748b';ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f8fafc';ctx.font='8px monospace';ctx.textAlign='center';ctx.fillText('CIV',x,y-11);});
  if(W.v13EscortNPC){const n=W.v13EscortNPC,x=n.x-cam,y=n.z-38;ctx.fillStyle='#4ade80';ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#052e16';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText('NPC',x,y+3);ctx.fillStyle='#dcfce7';ctx.fillText('ESCORT',x,y-15);}
  (W.v13Barricades||[]).forEach(b=>{const x=b.x-cam,y=b.z-12;ctx.fillStyle='#78350f';ctx.fillRect(x-22,y-15,44,15);ctx.fillStyle='#fbbf24';ctx.fillRect(x-18,y-11,36,3);ctx.fillStyle='#e2e8f0';ctx.font='8px monospace';ctx.textAlign='center';ctx.fillText('BARRICADE',x,y-19);});
  if(W.v13Mission&&!W.v13Mission.done){ctx.fillStyle='rgba(3,7,18,.75)';ctx.fillRect(330,8,300,22);ctx.fillStyle='#86efac';ctx.font='bold 10px monospace';ctx.textAlign='center';const m=W.v13Mission;ctx.fillText((m.type==='escort'?'ESCORT '+Math.round(m.progress/m.goal*100)+'%':m.type==='protection'?'CIVILIAN PROTECTION '+Math.round(m.health)+'%':'OBJECTIVE '+(m.index+1)+'/'+m.steps.length),480,22);}
  ctx.restore();
 };
 V.worldRender={active:true};
})(window.ROOK);
