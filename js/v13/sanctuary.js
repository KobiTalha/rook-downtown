'use strict';
/* V13 local dinosaur sanctuary, trust, habitat and rescue requests. */
(function(R){
 const V=R.V13;if(!V)return;const key='sanctuary';
 const initial={rescued:[],trust:{},habitat:[],requests:[{id:'feed-raptors',name:'Feed the raptor pack',done:false,reward:40},{id:'repair-water',name:'Repair the water station',done:false,reward:55},{id:'quiet-nest',name:'Secure a quiet nesting area',done:false,reward:65}],supplies:0};
 V.sanctuary={
  data:V.read(key,initial),
  save(){V.write(key,this.data);},
  rescue(species,name){const id=String(species||'raptor').toLowerCase();if(!this.data.rescued.some(x=>x.id===id)){this.data.rescued.push({id,name:name||id.toUpperCase(),rescuedAt:Date.now()});this.data.trust[id]=10;this.save();V.emit('dino-rescued',{id});}return this.data.trust[id]||0;},
  interact(id,kind){if(!this.data.rescued.some(x=>x.id===id))return 0;const inc=kind==='feed'?8:kind==='play'?5:kind==='treat'?12:2;this.data.trust[id]=Math.min(100,(this.data.trust[id]||0)+inc);this.save();return this.data.trust[id];},
  decorate(item){if(!item)return false;if(this.data.habitat.includes(item))return false;this.data.habitat.push(String(item));this.save();return true;},
  completeRequest(id){const q=this.data.requests.find(x=>x.id===id);if(!q||q.done)return false;q.done=true;this.data.supplies+=q.reward;this.save();return q.reward;},
  requestList(){return this.data.requests.slice();}
 };
 ['raptor','stego','dilo'].forEach(id=>V.sanctuary.rescue(id,id.toUpperCase()));
})(window.ROOK);
