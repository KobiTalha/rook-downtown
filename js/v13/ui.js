'use strict';
/* V13 responsive local City Hub: sanctuary, safehouse, missions, records and settings. */
(function(R){
 const V=R.V13;if(!V)return;
 const style=document.createElement('style');style.textContent=`
 #v13-hub{position:fixed;z-index:10000;inset:5vh max(12px,env(safe-area-inset-right)) auto max(12px,env(safe-area-inset-left));margin:auto;max-width:760px;max-height:88vh;overflow:auto;background:rgba(5,12,27,.97);color:#e2e8f0;border:1px solid #38bdf8;border-radius:14px;padding:16px;font:13px/1.45 monospace;box-shadow:0 18px 70px #000b;display:none}#v13-hub.open{display:block}#v13-hub h2{color:#fde68a;font-size:18px;margin:0 0 10px}#v13-hub .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}#v13-hub button,#v13-hub input{font:inherit}#v13-hub button{min-height:42px;padding:8px 12px;background:#17243b;color:#e2e8f0;border:1px solid #475569;border-radius:8px;cursor:pointer}#v13-hub button:focus-visible{outline:3px solid #facc15;outline-offset:2px}#v13-hub .active{background:#075985;border-color:#38bdf8}#v13-hub .row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #26364d}#v13-hub .muted{color:#94a3b8;font-size:11px}#v13-hub input[type=range]{width:150px;min-height:32px}#v13-hud{position:fixed;z-index:9998;left:16px;top:16px;pointer-events:none;background:#071426cc;border:1px solid #38bdf866;border-radius:8px;padding:5px 8px;color:#e2e8f0;font:10px monospace}`;
 document.head.appendChild(style);
 const root=document.createElement('section');root.id='v13-hub';root.setAttribute('aria-label','ROOK City Hub');root.innerHTML='<h2>ROOK · CITY HUB <span style="float:right"><button id="v13-close">CLOSE ✕</button></span></h2><div class="muted">LOCAL PROFILE · SINGLE PLAYER · F6 TO OPEN/CLOSE</div><nav class="tabs" id="v13-tabs"></nav><div id="v13-content"></div>';document.body.appendChild(root);
 const hud=document.createElement('div');hud.id='v13-hud';hud.textContent='V13 · CITY HUB';document.body.appendChild(hud);
 const tabs=['SANCTUARY','SAFEHOUSE','MISSIONS','BOSSES','HERO STATS','SAVE SLOTS','CONTROLS'];let current='SANCTUARY';
 const el=id=>document.getElementById(id);
 function button(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;return b;}
 function row(label,value,action){const d=document.createElement('div');d.className='row';const s=document.createElement('span');s.textContent=label;d.appendChild(s);if(action)d.appendChild(button(value,action));else{const v=document.createElement('b');v.textContent=value;d.appendChild(v);}return d;}
 function render(){
  el('v13-tabs').replaceChildren(...tabs.map(t=>{const b=button(t,()=>{current=t;render();});if(t===current)b.className='active';return b;}));
  const c=el('v13-content');c.replaceChildren();
  if(current==='SANCTUARY'){
   c.appendChild(row('RESCUED SPECIES',String(V.sanctuary.data.rescued.length)));
   if(!V.sanctuary.data.rescued.length){['raptor','stego','dilo'].forEach(id=>c.appendChild(row('Rescue '+id.toUpperCase(),'RESCUE',()=>{V.sanctuary.rescue(id,id.toUpperCase());render();})));} V.sanctuary.data.rescued.forEach(d=>c.appendChild(row(d.name,'TRUST '+(V.sanctuary.data.trust[d.id]||0),()=>{V.sanctuary.interact(d.id,'feed');render();})));
   c.appendChild(row('Habitat preset','WETLAND',()=>{V.habitat.apply('wetland');render();}));
   c.appendChild(row('Habitat preset','WOODLAND',()=>{V.habitat.apply('woodland');render();}));
   c.appendChild(row('Habitat preset','ROCKY DEN',()=>{V.habitat.apply('rocky');render();}));
   V.sanctuary.requestList().forEach(q=>c.appendChild(row(q.name,q.done?'COMPLETED':'CLAIM',()=>{V.sanctuary.completeRequest(q.id);render();})));
  }else if(current==='SAFEHOUSE'){
   V.safehouse.npcs.forEach(n=>c.appendChild(row(n.name+' · '+V.safehouse.location(n.id),'TALK',()=>{const d=V.safehouse.talk(n.id);alert(d.name+': '+d.line);render();})));
   Object.keys(V.safehouse.data.repairs).forEach(id=>c.appendChild(row(id.toUpperCase()+' · LV '+V.safehouse.data.repairs[id],'RESTORE',()=>{V.safehouse.restore(id);render();})));
   V.safehouse.board().forEach(q=>c.appendChild(row(q.title,q.done?'DONE':'COMPLETE',()=>{V.safehouse.complete(q.id);render();})));
  }else if(current==='MISSIONS'){
   c.appendChild(row('Escort civilian','START',()=>{V.missions.startEscort('MARA');render();}));
   c.appendChild(row('Civilian protection','START',()=>{V.missions.startProtection(3);render();}));
   c.appendChild(row('Place barricade','BUILD',()=>{V.missions.placeBarricade();render();}));
   c.appendChild(row('Objective chain','START',()=>{V.missions.beginChain('downtown-response',['SECURE AREA','RESCUE CIVILIANS','EXTRACT']);render();}));
   c.appendChild(row('Active objective',V.missions.active?V.missions.active.type.toUpperCase():'NONE'));
   if(V.missions.active&&V.missions.active.type==='chain')c.appendChild(row('Advance objective','NEXT',()=>{V.missions.advance();render();}));
  }else if(current==='BOSSES'){
   ['power-grid','blast-door','coolant-valve'].forEach(id=>c.appendChild(row(id.toUpperCase(),'TOGGLE',()=>{V.boss.activateMachinery(id);render();})));
   c.appendChild(row('Arena trap','TRIGGER',()=>{V.boss.triggerTrap('arena-floor');}));
   c.appendChild(row('Interrupt summons','INTERRUPT',()=>{V.boss.interruptSummon();}));
   c.appendChild(row('Rematch records',JSON.stringify(V.boss.records)));
  }else if(current==='HERO STATS'){
   V.statsBoard.get().forEach(d=>c.appendChild(row(d.hero.toUpperCase(),'KOs '+d.kos+' · Clears '+d.clears)));
   const canvas=document.createElement('canvas');canvas.width=660;canvas.height=160;canvas.style.width='100%';canvas.style.maxHeight='160px';const x=canvas.getContext('2d');const data=V.statsBoard.get();data.forEach((d,i)=>{const h=Math.min(120,d.kos);x.fillStyle=['#38bdf8','#f59e0b','#4ade80','#c084fc','#f43f5e'][i%5];x.fillRect(30+i*120,140-h,48,h);x.fillStyle='#e2e8f0';x.font='11px monospace';x.fillText(d.hero,24+i*120,154);});c.appendChild(canvas);
  }else if(current==='SAVE SLOTS'){
   V.saveSlots.compare().forEach(d=>c.appendChild(row('SLOT '+d.slot+(d.active?' · ACTIVE':''),'HI '+d.score+' · ACH '+d.achievements+' · SP '+d.skillPoints)));
   c.appendChild(row('Create rolling snapshot','SAVE NOW',()=>{V.saveSlots.saveNow('manual');render();}));
   V.saveSlots.snapshots().forEach(d=>c.appendChild(row('Snapshot '+(d.index+1)+' · '+d.reason+' · '+new Date(d.at).toLocaleString(),'RESTORE',()=>{const result=V.saveSlots.restore(d.index);alert(result&&result.ok?'Snapshot restored. Reloading recommended.':(result&&result.err)||'Restore failed');} )));
  }else{
   [['Deadzone',.05,.45,.01,'deadzone'],['Sensitivity',.65,1.65,.05,'sensitivity'],['Dialogue speed',.65,1.8,.05,'dialogueSpeed']].forEach(([name,min,max,step,key])=>{const d=document.createElement('label');d.className='row';d.textContent=name+' ';const i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.step=step;i.value=V.controls.data[key];i.oninput=()=>{if(key==='deadzone')V.controls.setDeadzone(i.value);else if(key==='sensitivity')V.controls.setSensitivity(i.value);else V.controls.setDialogueSpeed(i.value);};d.appendChild(i);c.appendChild(d);});
   c.appendChild(row('HUD position','EDIT / DRAG',()=>{V.hud.edit(true);}));
   c.appendChild(row('Dialogue auto-advance',V.controls.data.autoDialogue?'ON':'OFF',()=>{V.controls.data.autoDialogue=!V.controls.data.autoDialogue;V.controls.save();render();}));
  }
 }
 el('v13-close').onclick=()=>root.classList.remove('open');
 const openHub=()=>{root.classList.add('open');render();};
 const cityBtn=document.getElementById('btnCity'),touchCity=document.getElementById('tCity');if(cityBtn)cityBtn.addEventListener('click',openHub);if(touchCity)touchCity.addEventListener('click',openHub);
 window.addEventListener('keydown',e=>{if(e.code==='F6'){e.preventDefault();root.classList.toggle('open');if(root.classList.contains('open'))render();}});
 window.addEventListener('gamepadconnected',()=>{hud.textContent='V13 · GAMEPAD CALIBRATED';});
 V.ui={open(){root.classList.add('open');render();},close(){root.classList.remove('open');},render};
})(window.ROOK);
