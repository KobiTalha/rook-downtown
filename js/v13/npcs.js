'use strict';
/* V13 deterministic NPC routine clock and conversation journal. */
(function(R){const V=R.V13;if(!V)return;V.npcs={schedule(id,minute){const n=V.safehouse.npcs.find(x=>x.id===id);if(!n)return null;const slot=Math.floor((minute==null?Date.now()/60000:minute)/15)%n.routine.length;return {npc:id,place:n.routine[slot],next:n.routine[(slot+1)%n.routine.length]};},journal(){return V.safehouse.data.conversations.slice(-30);},talkAll(){return V.safehouse.npcs.map(n=>({id:n.id,name:n.name,place:V.safehouse.location(n.id)}));}};})(window.ROOK);
