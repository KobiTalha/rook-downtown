'use strict';
/* V13 downtown safehouse, NPC routines, conversations and district restoration. */
(function(R){
 const V=R.V13;if(!V)return;const key='safehouse';
 const base={repairs:{garage:0,market:0,clinic:0,plaza:0},conversations:[],board:[{id:'parts',title:'Recover engine parts',district:'garage',reward:50,done:false},{id:'medkits',title:'Deliver medical supplies',district:'clinic',reward:45,done:false},{id:'lights',title:'Restore the market lights',district:'market',reward:40,done:false}],day:0};
 V.safehouse={
  data:V.read(key,base),
  npcs:[{id:'jack',name:'Jack',routine:['garage','safehouse'],lines:['The lift is working again. Keep the neighbors out of the blast radius.','I saved the old engine plate. It belongs on the wall.']},{id:'hanna',name:'Hanna',routine:['clinic','sanctuary'],lines:['The rescued pack needs quiet and clean water.','A safe district is one where nobody gets left behind.']},{id:'kai',name:'Kai',routine:['sanctuary','plaza'],lines:['The hatchlings are learning the paths.','Trust takes time. Give them room.']},{id:'mara',name:'Mara',routine:['market','safehouse'],lines:['The market is opening again, one stall at a time.','People are starting to come back after sunset.']}],
  location(id){const day=Math.floor(Date.now()/60000)%this.npcs.length;const n=this.npcs.find(x=>x.id===id);return n?n.routine[(day+this.data.day)%n.routine.length]:'safehouse';},
  talk(id){const n=this.npcs.find(x=>x.id===id);if(!n)return null;const line=n.lines[(this.data.conversations.filter(x=>x.npc===id).length)%n.lines.length];this.data.conversations.push({npc:id,line,at:Date.now()});V.write(key,this.data);return {name:n.name,line};},
  restore(id,amount){if(!(id in this.data.repairs))return false;const cost=amount||1;this.data.repairs[id]=Math.min(5,this.data.repairs[id]+cost);V.write(key,this.data);return this.data.repairs[id];},
  board(){return this.data.board.slice();},
  complete(id){const q=this.data.board.find(x=>x.id===id);if(!q||q.done)return false;q.done=true;this.restore(q.district,1);V.write(key,this.data);return q.reward;}
 };
})(window.ROOK);
