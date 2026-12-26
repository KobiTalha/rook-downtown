'use strict';
/* V13 in-game hub, sanctuary/safehouse panels, stats charts and draggable HUD offset. */
(function(R){
 const V=R.V13;if(!V||!R.Renderer)return;
 const canvas=document.getElementById('game'),ctx=canvas&&canvas.getContext('2d');
 const W=960,H=540,menus={
  v13Hub:['DINOSAUR SANCTUARY','DOWNTOWN SAFEHOUSE','REQUEST BOARD','HERO PERFORMANCE','SAVE SLOTS & RECOVERY','HUD LAYOUT EDITOR','INPUT & DIALOGUE','RETURN TO GAME'],
  v13Sanctuary:['CARE FOR SELECTED DINO','CHANGE HABITAT','ADD HABITAT DECOR','NEXT SPECIES','BACK'],
  v13Safehouse:['TALK TO RESIDENT','RESTORE SELECTED DISTRICT','NEXT RESIDENT / DISTRICT','REQUEST BOARD','BACK'],
  v13Requests:['FOOD FOR THE HATCHLINGS','FIND A LOST RAPTOR','REPAIR THE HABITAT','BACK'],
  v13Stats:['BACK'],
  v13SaveCompare:['RESTORE LATEST SNAPSHOT','BACK'],
  v13HudEditor:['MOVE HUD LEFT','MOVE HUD RIGHT','MOVE HUD UP','MOVE HUD DOWN','RESET POSITION','SAVE & RETURN'],
  v13Settings:['GAMEPAD DEADZONE','GAMEPAD SENSITIVITY','DIALOGUE SPEED','BACK']
 };
 const state={sel:0,screen:'v13Hub',species:0,npc:0,district:0,request:0};
 const labels={raptor:'RAPTOR',stego:'ARMORED STEGO',dilo:'ACID DILO'};
 function open(screen){if(screen==='v13Hub'&&!String(R.World.state).startsWith('v13'))R.World.v13ReturnState=R.World.state;state.screen=screen;state.sel=0;R.World.state=screen;R.Audio&&R.Audio.select&&R.Audio.select();}
 function back(){const s=state.screen;if(s==='v13Hub'){R.World.state=R.World.v13ReturnState||'title';}else open('v13Hub');}
 function text(s,x,y,size,color,align){ctx.fillStyle=color||'#e2e8f0';ctx.font='bold '+(size||16)+'px monospace';ctx.textAlign=align||'left';ctx.fillText(String(s),x,y);}
 function panel(x,y,w,h,active){ctx.fillStyle=active?'rgba(71,85,105,.96)':'rgba(15,23,42,.92)';ctx.fillRect(x,y,w,h);ctx.strokeStyle=active?'#fde047':'#475569';ctx.lineWidth=active?2.5:1;ctx.strokeRect(x,y,w,h);}
 function header(title,sub){const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#071426');g.addColorStop(1,'#251044');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(5,10,24,.88)';ctx.fillRect(26,20,W-52,H-40);ctx.strokeStyle='#22d3ee';ctx.lineWidth=2;ctx.strokeRect(26,20,W-52,H-40);text('ROOK · DINO STREETS / V13',54,54,14,'#38bdf8');text(title,W/2,96,27,'#fde047','center');text(sub,W/2,122,12,'#94a3b8','center');}
 function drawMenu(items,sub){header(state.screen.replace('v13','').toUpperCase().replace(/([A-Z])/g,' $1').trim(),sub||'ARROWS / GAMEPAD TO MOVE · ENTER TO SELECT · ESC TO BACK');items.forEach((item,i)=>{const y=158+i*43;panel(170,y,620,34,i===state.sel);text((i===state.sel?'› ':'  ')+item,192,y+23,15,i===state.sel?'#fde047':'#e2e8f0');});text('LOCAL PROFILE ONLY · NO NETWORK SERVICES',W/2,493,11,'#64748b','center');}
 function selectedAction(){
  const s=state.screen,i=state.sel;
  if(s==='v13Hub'){const dest=['v13Sanctuary','v13Safehouse','v13Requests','v13Stats','v13SaveCompare','v13HudEditor','v13Settings','title'][i];if(dest==='title'){back();return;}open(dest);return;}
  if(s==='v13SaveCompare'){
   header('SAVE SLOT COMPARISON','READ-ONLY PROFILE COMPARISON · SNAPSHOTS STAY LOCAL');
   const rows=R.V13.saves.compare();rows.forEach((r,i)=>{const y=150+i*58;panel(120,y,720,44,false);text('SLOT '+r.slot,142,y+19,13,'#fde047');text('SCORE '+r.score+' · STAGES '+r.stages+' · ACH '+r.achievements+' · SP '+r.skillPoints+' · CHOICES '+r.storyChoices,260,y+19,10,'#e2e8f0');});
   const snaps=R.V13.saves.snapshots();text('ROLLING SNAPSHOTS: '+snaps.length+' / 18 · '+(snaps.length?new Date(snaps[snaps.length-1].at).toLocaleString():'NONE'),W/2,370,11,'#38bdf8','center');
   panel(290,418,380,40,state.sel===0);text((state.sel===0?'› ':'')+'RESTORE LATEST SNAPSHOT',480,443,13,'#fde047','center');panel(290,464,380,34,state.sel===1);text((state.sel===1?'› ':'')+'BACK',480,486,12,'#e2e8f0','center');return;
  }
  if(s==='v13Sanctuary'){
   const ids=['raptor','stego','dilo'],id=ids[state.species%ids.length],d=R.V13.sanctuary.load();
   if(i===0)R.V13.sanctuary.care(id);
   else if(i===1){const themes=['JUNGLE','DOWNTOWN','VOLCANIC','NEON'];R.V13.sanctuary.setHabitat(themes[(themes.indexOf(d.habitat)+1)%themes.length]);}
   else if(i===2)R.V13.sanctuary.decorate();
   else if(i===3)state.species=(state.species+1)%ids.length;
   else back();return;
  }
  if(s==='v13Safehouse'){
   const npcs=R.V13.safehouse.npcs,districts=R.V13.safehouse.districts;
   if(i===0){const n=npcs[state.npc%npcs.length];R.World.v13Dialogue=R.V13.safehouse.talk(n.id);}
   else if(i===1)R.V13.safehouse.restore(districts[state.district%districts.length].id);
   else if(i===2){state.npc=(state.npc+1)%npcs.length;state.district=(state.district+1)%districts.length;}
   else if(i===3)open('v13Requests');else back();return;
  }
  if(s==='v13Requests'){const id=['food-run','pack-rescue','habitat-care'][i];if(i===3)back();else {if(id==='pack-rescue')R.V13.sanctuary.rescue('stego');R.V13.sanctuary.completeRequest(id);}return;}
  if(s==='v13HudEditor'){const o=R.V13.hud.offset();if(i===0)o.x-=8;else if(i===1)o.x+=8;else if(i===2)o.y-=8;else if(i===3)o.y+=8;else if(i===4){o.x=0;o.y=0;}else {R.V13.hud.save(o);back();return;}R.V13.hud.save(o);return;}
  if(s==='v13Settings'){const keys=['gamepadDeadzone','gamepadSensitivity','dialogueSpeed'];if(i===3){back();return;}const delta=keys[i]==='gamepadDeadzone'?.02:.1;R.V13.settings.adjust(keys[i],delta);return;}
  if(s==='v13Stats'){back();}
  if(s==='v13SaveCompare'){if(i===0){const a=R.V13.saves.snapshots();if(a.length)R.V13.saves.restore(a.length-1);}else back();}
 }
 function draw(){
  if(!ctx||!R.World)return;const s=R.World.state;if(!String(s).startsWith('v13'))return;
  const items=menus[s]||menus.v13Hub;
  if(s==='v13Stats'){
   header('HERO PERFORMANCE','LOCAL CAREER TOTALS · BAR LENGTH = RECORDED KOs');
   R.V13.stats.chart(ctx,90,145,780,250);
   const weapons=R.V13.weaponMastery.list().filter(x=>x.xp>0).sort((a,b)=>b.level-a.level).slice(0,3);
   const bossCount=Object.keys(R.V13.boss.records()).length;
   text('TOP WEAPONS: '+(weapons.map(x=>x.id.toUpperCase()+' L'+x.level+' '+Math.round(x.multiplier*100)+'%').join(' · ')||'NO WEAPON XP YET'),W/2,430,10,'#4ade80','center');
   text('BOSS REMATCH RECORDS '+bossCount+' · ENTER / ESC BACK',W/2,490,11,'#fde047','center');return;
  }
  if(s==='v13Sanctuary'){
   const d=R.V13.sanctuary.load(),id=['raptor','stego','dilo'][state.species%3],sp=d.species[id];
   drawMenu(items,'RESCUE, CARE AND CUSTOMIZE YOUR DINOSAUR HABITAT');
   text(labels[id]+' · TRUST '+(sp.trust||0)+' · CARE '+(sp.care||0),W/2,440,14,'#4ade80','center');
   text('HABITAT: '+d.habitat+' · DECOR '+d.decor+' · SCRAP '+d.scrap,W/2,464,12,'#c4b5fd','center');return;
  }
  if(s==='v13Safehouse'){
   const d=R.V13.safehouse.load(),npc=R.V13.safehouse.schedule()[state.npc%5],district=R.V13.safehouse.districts[state.district%4];
   drawMenu(items,'RESTORE THE CITY · MEET RESIDENTS · CHECK THEIR DAILY ROUTINES');
   text('RESIDENT: '+npc.name+' · LOCATION: '+npc.place,W/2,438,12,'#38bdf8','center');
   text('DISTRICT: '+district.name+' · REPAIR '+(d.districts[district.id]||0)+'/3 · SCRAP '+d.scrap,W/2,462,12,'#4ade80','center');
   if(R.World.v13Dialogue)text(R.World.v13Dialogue.slice(0,86),W/2,484,11,'#fde047','center');return;
  }
  if(s==='v13Requests'){
   drawMenu(items,'OPTIONAL LOCAL REQUESTS · REWARDS ARE SANCTUARY SCRAP');
   R.V13.sanctuary.requests.forEach((r,i)=>text(r.need+' · +'+r.reward+' SCRAP',210,420+i*18,10,'#94a3b8'));return;
  }
  if(s==='v13HudEditor'){
   const o=R.V13.hud.offset();drawMenu(items,'MOVE THE ENTIRE COMBAT HUD · DRAG THE PREVIEW OR USE ARROWS');
   panel(340+o.x,420+o.y,280,50,true);text('HUD PREVIEW',480+o.x,450+o.y,14,'#fde047','center');return;
  }
  if(s==='v13Settings'){
   const c=R.V13.settings.get();drawMenu(items,'LEFT/RIGHT ADJUSTS · GAMEPAD CALIBRATION AND STORY PACING');
   text('DEADZONE '+c.deadzone.toFixed(2)+' · SENSITIVITY '+c.sensitivity.toFixed(2)+' · DIALOGUE '+c.dialogueSpeed.toFixed(1)+'×',W/2,438,13,'#38bdf8','center');return;
  }
  drawMenu(items,'A LOCAL SINGLE-PLAYER HUB · SANCTUARY, SAFEHOUSE, STATS AND CONTROLS');
 }
 function key(e){
  const W=R.World;if(!W)return;
  if(W.state==='title'&&e.code==='KeyH'){e.preventDefault();e.stopImmediatePropagation();open('v13Hub');return;}
  if(W.state==='playing'&&e.code==='KeyM'){e.preventDefault();e.stopImmediatePropagation();W.v13BuildRequested=true;return;}
  if(W.state==='playing'&&e.code==='KeyN'){e.preventDefault();e.stopImmediatePropagation();W.v13ArenaRequested=true;return;}
  if(W.state==='storyDialogue'&&(e.code==='BracketRight'||e.code==='BracketLeft')){e.preventDefault();e.stopImmediatePropagation();R.V13.settings.adjust('dialogueSpeed',e.code==='BracketRight'?.1:-.1);return;}
  if(!String(W.state).startsWith('v13'))return;
  e.preventDefault();e.stopImmediatePropagation();
  const items=menus[W.state]||menus.v13Hub;
  if(e.code==='Escape'||e.code==='Backspace'){back();return;}
  if(e.code==='ArrowUp'||e.code==='KeyW'){state.sel=(state.sel+items.length-1)%items.length;return;}
  if(e.code==='ArrowDown'||e.code==='KeyS'){state.sel=(state.sel+1)%items.length;return;}
  if(e.code==='ArrowLeft'||e.code==='KeyA'){
   if(W.state==='v13Settings'){const k=['gamepadDeadzone','gamepadSensitivity','dialogueSpeed'][state.sel];if(k)R.V13.settings.adjust(k,-(k==='gamepadDeadzone'?.02:.1));}
   else if(W.state==='v13HudEditor')selectedAction();else state.sel=(state.sel+items.length-1)%items.length;return;
  }
  if(e.code==='ArrowRight'||e.code==='KeyD'){
   if(W.state==='v13Settings'){const k=['gamepadDeadzone','gamepadSensitivity','dialogueSpeed'][state.sel];if(k)R.V13.settings.adjust(k,k==='gamepadDeadzone'?.02:.1);}
   else if(W.state==='v13HudEditor')selectedAction();else state.sel=(state.sel+1)%items.length;return;
  }
  if(e.code==='Enter'||e.code==='Space'){selectedAction();return;}

 }
 window.addEventListener('keydown',key,true);
 function coords(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
 let hudDrag=null;
 if(canvas)canvas.addEventListener('pointermove',e=>{if(!hudDrag||e.pointerId!==hudDrag.pid)return;const p=coords(e),o=R.V13.hud.offset();o.x=V.clamp(hudDrag.baseX+(p.x-hudDrag.startX),-90,90);o.y=V.clamp(hudDrag.baseY+(p.y-hudDrag.startY),-70,70);R.V13.hud.save(o);},true);
 if(canvas)canvas.addEventListener('pointerup',e=>{if(hudDrag&&e.pointerId===hudDrag.pid)hudDrag=null;},true);
 if(canvas)canvas.addEventListener('pointercancel',()=>{hudDrag=null;},true);
 if(canvas)canvas.addEventListener('pointerdown',e=>{
  const s=R.World&&R.World.state;
  if(String(s).startsWith('v13')){
   e.preventDefault();e.stopImmediatePropagation();const p=coords(e);
   if(s==='v13HudEditor'&&p.y>390){const o=R.V13.hud.offset();hudDrag={pid:e.pointerId,startX:p.x,startY:p.y,baseX:o.x,baseY:o.y};try{canvas.setPointerCapture(e.pointerId);}catch(_){}return;}
   const items=menus[s]||menus.v13Hub;const idx=Math.floor((p.y-158)/43);if(idx>=0&&idx<items.length){state.sel=idx;selectedAction();}
   return;
  }
  if(s==='title'&&coords(e).y>455&&coords(e).x>700){e.preventDefault();open('v13Hub');}
  if(s==='playing'){
   const p=coords(e);
   if(p.x>850&&p.y>470){R.V13.boss.activate();}
   else if(p.x<110&&p.y>470){R.V13.missions.barricade();}
  }
 },true);
 const btn=document.getElementById('btnHub'),tHub=document.getElementById('tHub'),tBuild=document.getElementById('tBuild'),tArena=document.getElementById('tArena');
 [btn,tHub].forEach(el=>{if(el)el.addEventListener('click',()=>open('v13Hub'));});
 if(tBuild)tBuild.addEventListener('click',()=>R.V13.missions.barricade());
 if(tArena)tArena.addEventListener('click',()=>R.V13.boss.activate());
 R.V13.hud={
  offset(){return V.read('rook_v13_hud_offset',{x:0,y:0});},
  save(o){V.write('rook_v13_hud_offset',{x:V.clamp(o.x,-90,90),y:V.clamp(o.y,-70,70)});}
 };
 const original=R.Renderer.render;
 R.Renderer.render=function(){
  const Wd=R.World;
  if(Wd&&Wd.state==='storyDialogue'){
   const idx=Wd.storyDialog&&Wd.storyDialog.idx||0;
   if(Wd.v13DialogIdx!==idx){Wd.v13DialogIdx=idx;Wd.v13DialogStartedAt=Wd.time||0;}
  }
  const result=original.apply(this,arguments);
  if(ctx&&Wd&&String(Wd.state).startsWith('v13'))draw();
  if(ctx&&Wd&&Wd.state==='playing'){
   const m=Wd.v13Mission;
   if(m){ctx.save();ctx.fillStyle='rgba(3,8,20,.82)';ctx.fillRect(330,8,300,36);text('V13 '+(m.done?'OBJECTIVES CLEAR':m.failed?'ESCORT LOST':TYPESafe(m.type)+' · '+['CLEAR 4 ENEMIES','HOLD THE LINE','REACH THE EXIT'][m.step]||''),480,31,11,'#fde047','center');ctx.restore();}
   if(Wd.v13BossMessageT>0){Wd.v13BossMessageT-=1/60;ctx.save();text(Wd.v13BossMessage,480,124,15,'#fb923c','center');ctx.restore();}
   if(Wd.v13ArenaFlash>0){const a=Wd.v13ArenaFlash/.7;Wd.v13ArenaFlash=Math.max(0,Wd.v13ArenaFlash-1/60);const x=(Wd.v13ArenaX||0)-(Wd.camX||0),y=Wd.v13ArenaZ||420;ctx.save();ctx.globalAlpha=a;ctx.strokeStyle='#fde047';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(x,y,42+(1-a)*115,13+(1-a)*28,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
   (Wd.v13Barricades||[]).forEach(b=>{const x=b.x-(Wd.camX||0);ctx.save();ctx.fillStyle='rgba(180,83,9,.86)';ctx.fillRect(x-22,b.z-16,44,24);ctx.strokeStyle='#fde68a';ctx.strokeRect(x-22,b.z-16,44,24);ctx.restore();});
   if(Wd.v13Escort){const x=Wd.v13Escort.x-(Wd.camX||0),y=Wd.v13Escort.z;ctx.save();ctx.fillStyle='#38bdf8';ctx.beginPath();ctx.arc(x,y-8,8,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#e0f2fe';ctx.stroke();text('ESCORT '+Math.ceil(Wd.v13Escort.hp),x,y-24,9,'#bae6fd','center');ctx.restore();}
   const o=R.V13.hud.offset();if(o.x||o.y){/* drawHUD is translated by the renderer integration patch. */}
  }
  return result;
 };
 function TYPESafe(i){return ['ESCORT','PROTECT','SUPPLY'][i]||'OBJECTIVE';}
 R.V13.ui={open,draw,state};
})(window.ROOK);
