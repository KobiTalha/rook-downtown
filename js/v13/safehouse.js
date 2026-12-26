'use strict';
/* V13 downtown safehouse, resident schedules, conversations and district restoration. */
(function(R){
 const V=R.V13;if(!V)return;const KEY='rook_v13_safehouse';
 const DISTRICTS=[{id:'downtown',name:'DOWNTOWN BLOCK',cost:12},{id:'market',name:'STREET MARKET',cost:18},{id:'garage',name:'JACK’S GARAGE',cost:24},{id:'zoo',name:'DINO ZOO',cost:30}];
 const NPCS=[
  {id:'jack',name:'JACK',home:'garage',lines:['The old lift is working again. I owe the block a proper rebuild.','A safe garage is a good start. A safe city is the real job.']},
  {id:'hanna',name:'HANNA',home:'zoo',lines:['The animals need space, not another set of locks.','Every repaired district gives them somewhere safe to return.']},
  {id:'kai',name:'KAI',home:'market',lines:['The pack knows when people keep their promises.','I heard hatchlings near the old market. We should check.']},
  {id:'mira',name:'MIRA · MECHANIC',home:'downtown',lines:['I can repair the street lamps if the district gets supplies.','The lights are back. People are staying outside after dark.']},
  {id:'eli',name:'ELI · RESIDENT',home:'downtown',lines:['We thought the block was lost. Thanks for coming back.','The kids are drawing dinosaurs on the shutters again.']}
 ];
 function fresh(){return {scrap:0,districts:{downtown:0,market:0,garage:0,zoo:0},talked:{},day:0};}
 function load(){const d=V.read(KEY,fresh()),f=fresh();return Object.assign(f,d,{districts:Object.assign(f.districts,d.districts||{}),talked:Object.assign({},d.talked||{})});}
 function save(d){V.write(KEY,d);return d;}
 R.V13.safehouse={
  districts:DISTRICTS,npcs:NPCS,load,
  schedule(){const hour=new Date().getHours();return NPCS.map(n=>({id:n.id,name:n.name,place:hour>=6&&hour<12?n.home:hour>=12&&hour<19?(n.home==='garage'?'downtown':n.home):'safehouse',line:n.lines[(Math.floor(Date.now()/86400000)+hour)%n.lines.length]}));},
  talk(id){const d=load(),n=NPCS.find(x=>x.id===id);if(!n)return null;d.talked[id]=(d.talked[id]||0)+1;save(d);return n.lines[(d.talked[id]-1)%n.lines.length];},
  addScrap(n){const d=load();d.scrap=Math.min(999,d.scrap+Math.max(0,n||0));save(d);},
  restore(id){const d=load(),x=DISTRICTS.find(v=>v.id===id);if(!x||d.districts[id]>=3||d.scrap<x.cost*(d.districts[id]+1))return false;d.scrap-=x.cost*(d.districts[id]+1);d.districts[id]++;save(d);return true;},
  totalRestored(){return Object.values(load().districts).reduce((a,b)=>a+(b||0),0);}
 };
})(window.ROOK);
