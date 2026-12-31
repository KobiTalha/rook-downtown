'use strict';
/* V13.1 procedural pixel-art for escort/protection civilians, crate barricades,
   in-arena boss machinery, plus the non-overlapping mission objective pill. */
(function(R){
 const V=R.V13;if(!V||!R.Renderer)return;const canvas=document.getElementById('game'),ctx=canvas&&canvas.getContext('2d');if(!ctx)return;
 const px=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
 function hpBar(c,x,y,w,ratio,col){px(c,x-w/2-1,y-1,w+2,5,'#020617');px(c,x-w/2,y,w,3,'#334155');px(c,x-w/2,y,Math.max(0,Math.round(w*Math.max(0,Math.min(1,ratio)))),3,ratio>0.5?col:ratio>0.25?'#facc15':'#ef4444');}
 function tag(c,x,y,t,col){c.font='bold 8px monospace';c.textAlign='center';const w=c.measureText(t).width+6;px(c,x-w/2,y-8,w,10,'rgba(2,6,23,.78)');c.fillStyle=col;c.fillText(t,x,y);}
 /* Civilian: delegates to v14 detailed CPS-1 civilian sprite when loaded. */
 function drawMissionCivilian(c,civ,cam,t,opts){
  const o=opts||{},x=Math.round(civ.x-cam),gy=Math.round(civ.z),dead=civ.hp!=null&&civ.hp<=0;
  if(R.V14&&R.V14.props&&R.V14.props.drawDetailedCivilian){
   c.save();c.translate(x,gy);R.V14.props.drawDetailedCivilian(c,civ,t,o);c.restore();
   if(!dead){hpBar(c,x,gy-74,30,(civ.hp==null?100:civ.hp)/100,o.escort?'#4ade80':'#38bdf8');tag(c,x,gy-78,o.escort?(o.name||'ESCORT'):'CIVILIAN',o.escort?'#bbf7d0':'#e0f2fe');}
   else tag(c,x,gy-20,'DOWN','#94a3b8');
   return;
  }
  const jacket=o.escort?'#16a34a':['#2563eb','#db2777','#9333ea'][o.idx%3||0],skin=['#f1c27d','#c68642','#8d5524'][(o.idx||0)%3],hair=['#3f2a14','#111827','#7c2d12'][(o.idx||0)%3];
  px(c,x-10,gy-2,20,4,'rgba(0,0,0,.35)');
  if(dead){px(c,x-14,gy-8,28,6,'#64748b');px(c,x+10,gy-10,6,6,skin);tag(c,x,gy-16,'DOWN','#94a3b8');return;}
  const ph=Math.sin((civ.anim||t*6)),step=(o.escort?civ.moving:true)?Math.round(ph*3):0,cower=(civ.hurt||0)>0;
  const s=2,top=gy-(cower?30:38),f=(civ.facing||1);
  c.save();if(civ.hurt>0&&Math.floor(t*30)%2)c.globalAlpha=.6;
  px(c,x-5,top+26,4,10+step,'#1e293b');px(c,x+1,top+26,4,10-step,'#1e293b');px(c,x-6,top+35+step,6,s,'#0f172a');px(c,x+1,top+35-step,6,s,'#0f172a');
  px(c,x-7,top+12,14,15,jacket);px(c,x-7,top+12,14,2,'rgba(255,255,255,.25)');px(c,x-1,top+13,2,13,'rgba(0,0,0,.25)');
  if(cower){px(c,x-9,top+8,4,8,jacket);px(c,x+5,top+8,4,8,jacket);}else if(o.escort){px(c,x-10,top+13-step,3,11,jacket);px(c,x+7,top+13+step,3,11,jacket);px(c,x+7*f,top+23,3,3,skin);}else{const wave=Math.round(Math.sin(t*8+(o.idx||0))*3);px(c,x-10,top+13,3,11,jacket);px(c,x+7,top+4+wave,3,10,jacket);px(c,x+7,top+2+wave,3,3,skin);}
  px(c,x-5,top,10,11,skin);px(c,x-6,top-2,12,4,hair);px(c,x-6,top,2,5,hair);px(c,x+(f>0?1:-3),top+4,2,2,'#0f172a');
  c.restore();
  hpBar(c,x,top-12,26,(civ.hp==null?100:civ.hp)/100,o.escort?'#4ade80':'#38bdf8');
  tag(c,x,top-15,o.escort?(o.name||'ESCORT'):'CIVILIAN',o.escort?'#bbf7d0':'#e0f2fe');
 }
 /* Crate barricade: beveled wood planks, steel brackets, hazard rail, cracks by damage. */
 function drawCrateBarricade(c,b,cam,t){
  const r=(b.hp||0)/(b.maxHp||120),wob=b.wobble>0?Math.round(Math.sin(t*60)*2):0,x=Math.round(b.x-cam)+wob,gy=Math.round(b.z);
  c.fillStyle='rgba(0,0,0,.42)';c.beginPath();c.ellipse(x,gy+1,30,7,0,0,Math.PI*2);c.fill();
  for(let i=0;i<2;i++){const cx=x-26+i*26,cy=gy-28;px(c,cx,cy,26,28,'#92400e');px(c,cx,cy,7,28,'#78350f');px(c,cx+18,cy,7,28,'#b45309');px(c,cx,cy,26,3,'#d97706');
   for(let k=0;k<3;k++)px(c,cx+2,cy+7+k*7,22,1.5,'#451a03');
   px(c,cx,cy,6,6,'#64748b');px(c,cx+20,cy,6,6,'#64748b');px(c,cx,cy+22,6,6,'#64748b');px(c,cx+20,cy+22,6,6,'#64748b');
   c.strokeStyle='#090d16';c.lineWidth=2;c.strokeRect(cx,cy,26,28);}
  const sx=x-27,sy=gy-36;px(c,sx,sy,54,8,'#0f172a');for(let k=0;k<7;k++)px(c,sx+2+k*8+(Math.floor(t*2)%2),sy+1.5,4,5,'#facc15');
  c.strokeStyle='#090d16';c.lineWidth=1.8;c.strokeRect(sx,sy,54,8);
  if(r<0.66){px(c,x-18,gy-22,2,10,'#090d16');px(c,x-16,gy-15,5,2,'#090d16');}
  if(r<0.33){px(c,x+7,gy-26,2,14,'#090d16');px(c,x+9,gy-15,6,2,'#090d16');px(c,x-3,gy-11,2,7,'#090d16');}
  if(b.flash>0){c.save();c.globalAlpha=.5;px(c,x-27,gy-36,54,36,'#ffffff');c.restore();}
  hpBar(c,x,gy-46,44,r,'#fb923c');
 }
 /* Boss arena machinery switch. */
 function drawBossMachinery(c,m,cam,t,p){
  const x=Math.round(m.x-cam),gy=Math.round(m.z),ready=m.cd<=0,col=m.col;
  px(c,x-20,gy-3,40,5,'rgba(0,0,0,.4)');px(c,x-16,gy-46,32,44,'#334155');px(c,x-16,gy-46,32,3,'#64748b');px(c,x-16,gy-5,32,3,'#1e293b');
  for(let k=0;k<4;k++)px(c,x-16+k*8,gy-9,4,4,k%2?'#facc15':'#0f172a');
  if(m.id==='coolant-valve'){px(c,x-22,gy-30,44,6,'#0e7490');const a=t*(ready?2:8);for(let k=0;k<4;k++){const ang=a+k*Math.PI/2;px(c,x+Math.cos(ang)*9-2,gy-38+Math.sin(ang)*9-2,4,4,'#ef4444');}px(c,x-3,gy-41,6,6,'#e2e8f0');}
  else if(m.id==='power-grid'){for(let k=0;k<3;k++){px(c,x-12+k*9,gy-58,6,16,'#a16207');px(c,x-13+k*9,gy-58,8,3,'#fde047');}if(!ready||Math.floor(t*10)%4===0){c.strokeStyle='#fef08a';c.lineWidth=1.5;c.beginPath();c.moveTo(x-9,gy-58);c.lineTo(x-2,gy-66);c.lineTo(x+3,gy-60);c.lineTo(x+9,gy-68);c.stroke();}}
  else{px(c,x-12,gy-42,24,30,'#7c2d12');for(let k=0;k<4;k++)px(c,x-12,gy-40+k*7,24,2,'#431407');const lv=ready?-6:6;px(c,x+12,gy-30+lv,10,3,'#cbd5e1');px(c,x+20,gy-33+lv,5,7,'#ef4444');}
  px(c,x-12,gy-22,6,4,ready?(Math.floor(t*4)%2?col:'#022c22'):'#7f1d1d');
  if(m.flash>0){c.save();c.globalAlpha=m.flash;c.fillStyle=col;c.beginPath();c.arc(x,gy-30,40*(1.2-m.flash),0,Math.PI*2);c.fill();c.restore();}
  if(!ready)hpBar(c,x,gy-74,34,1-m.cd/m.maxCd,'#94a3b8');
  const close=p&&Math.abs(p.x-m.x)<90&&Math.abs(p.z-m.z)<60;
  tag(c,x,gy-78,ready?(close?m.label+' [E/HIT]':m.label):'RECHARGING',ready?col:'#94a3b8');
 }
 R.Sprites=R.Sprites||{};R.Sprites.drawMissionCivilian=drawMissionCivilian;R.Sprites.drawCrateBarricade=drawCrateBarricade;R.Sprites.drawBossMachinery=drawBossMachinery;
 const base=R.Renderer.render;
 R.Renderer.render=function(){base.apply(this,arguments);const W=R.World;if(!W||W.state!=='playing'||W.photoMode)return;const dpr=canvas.width/(R.W||960);ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
  const cam=W.camX||0,t=(W.time||performance.now()/1000),p=W.player;
  (W.enemies||[]).forEach(e=>{if(e&&e.v13Feint>0){const x=e.x-cam,y=e.z-e.y-100;ctx.fillStyle='#facc15';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText('FEINT',x,y);}});
  const list=[];
  (W.v13Machinery||[]).forEach(m=>list.push({z:m.z,d:()=>drawBossMachinery(ctx,m,cam,t,p)}));
  (W.v13Barricades||[]).forEach(b=>list.push({z:b.z,d:()=>drawCrateBarricade(ctx,b,cam,t)}));
  if(W.v13Mission&&W.v13Mission.type==='protection')(W.v13Mission.civilians||[]).forEach((c,i)=>list.push({z:c.z,d:()=>drawMissionCivilian(ctx,c,cam,t,{idx:i})}));
  if(W.v13EscortNPC){const n=W.v13EscortNPC,m=V.missions&&V.missions.active;list.push({z:n.z,d:()=>drawMissionCivilian(ctx,Object.assign({hp:m&&m.health!=null?m.health:100},n),cam,t,{escort:true,name:m&&m.name||'ESCORT'})});}
  list.sort((a,b)=>a.z-b.z).forEach(o=>o.d());
  // Clinic shield tag under the hero
  if(p&&p.safehouseShield>0&&p.maxSafehouseShield>0){const x=p.x-cam;hpBar(ctx,x,p.z+6,34,p.safehouseShield/p.maxSafehouseShield,'#67e8f9');}
  // Objective pill: below top-centre stage header (y 8..52) and below boss HP+part bars (to ~102) when a boss is up.
  if(W.v13Mission&&!W.v13Mission.done){const m=W.v13Mission,vw=R.W||960,hasBoss=!!(W.bossActive||W.roadBoss||(W.bossRef&&W.bossRef.hp>0)),y=hasBoss?108:58,w=260,x0=vw/2-w/2;
   const label=m.type==='escort'?'ESCORT '+(m.name||'')+' '+Math.round(m.progress/m.goal*100)+'%':m.type==='protection'?'PROTECT CIVILIANS '+m.remaining+' LEFT':'OBJECTIVE '+(m.index+1)+'/'+m.steps.length+' '+((m.steps[m.index]||{}).label||'');
   const ratio=m.type==='escort'?m.progress/m.goal:m.type==='protection'?Math.min(1,m.progress/75):m.index/m.steps.length;
   ctx.fillStyle='rgba(3,7,18,.84)';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x0,y,w,20,6);else ctx.rect(x0,y,w,20);ctx.fill();ctx.strokeStyle='#22c55e';ctx.lineWidth=1;ctx.stroke();
   px(ctx,x0+6,y+15,w-12,2,'#14532d');px(ctx,x0+6,y+15,Math.round((w-12)*Math.max(0,Math.min(1,ratio))),2,'#4ade80');
   ctx.fillStyle='#bbf7d0';ctx.font='bold 10px monospace';ctx.textAlign='center';let s=label;while(ctx.measureText(s).width>w-14&&s.length>4)s=s.slice(0,-2);ctx.fillText(s,vw/2,y+12);}
  ctx.restore();
 };
 V.worldRender={active:true,version:'17.0.0'};
})(window.ROOK);
