'use strict';
/* V13 local dinosaur sanctuary: trust, habitat themes, care and rescue requests. */
(function(R){
 const V=R.V13;if(!V)return;const KEY='rook_v13_sanctuary';
 const SPECIES=[{id:'raptor',name:'RAPTOR',unlock:0},{id:'stego',name:'ARMORED STEGO',unlock:1},{id:'dilo',name:'ACID DILO',unlock:2}];
 const REQUESTS=[
  {id:'food-run',title:'FOOD FOR THE HATCHLINGS',need:'Clear any stage',reward:18},
  {id:'pack-rescue',title:'FIND A LOST RAPTOR',need:'Complete a rescue objective',reward:24},
  {id:'habitat-care',title:'REPAIR THE HABITAT',need:'Care for two sanctuary species',reward:16}
 ];
 function fresh(){return {species:{raptor:{trust:0,care:0},stego:{trust:0,care:0},dilo:{trust:0,care:0}},habitat:'JUNGLE',decor:0,scrap:0,requests:[],rescues:0};}
 function load(){const d=V.read(KEY,fresh());const f=fresh();return Object.assign(f,d,{species:Object.assign(f.species,d.species||{}),requests:Array.isArray(d.requests)?d.requests:[]});}
 function save(d){V.write(KEY,d);return d;}
 R.V13.sanctuary={
  species:SPECIES,requests:REQUESTS,load,
  status(){const d=load();return SPECIES.map(s=>({id:s.id,name:s.name,trust:d.species[s.id]?.trust||0,care:d.species[s.id]?.care||0,unlocked:s.unlock===0||d.rescues>=s.unlock}));},
  care(id){const d=load(),s=d.species[id];if(!s||!SPECIES.some(x=>x.id===id)||!(id==='raptor'||d.rescues>=SPECIES.find(x=>x.id===id).unlock))return false;s.care++;s.trust=Math.min(100,s.trust+8);d.scrap+=2;save(d);return true;},
  rescue(id){const d=load();if(!d.species[id])return false;d.rescues++;d.species[id].trust=Math.min(100,d.species[id].trust+12);save(d);return true;},
  setHabitat(theme){const d=load();if(!['JUNGLE','DOWNTOWN','VOLCANIC','NEON'].includes(theme))return false;d.habitat=theme;save(d);return true;},
  decorate(){const d=load();if(d.scrap<5)return false;d.scrap-=5;d.decor=(d.decor+1)%12;save(d);return true;},
  addScrap(n){const d=load();d.scrap=Math.min(999,(d.scrap||0)+Math.max(0,n||0));save(d);},
  completeRequest(id){const d=load();if(d.requests.includes(id))return false;const req=REQUESTS.find(x=>x.id===id);if(!req)return false;d.requests.push(id);d.scrap+=req.reward;save(d);return true;}
 };
})(window.ROOK);
