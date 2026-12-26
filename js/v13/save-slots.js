'use strict';
/* V13 read-only save-slot comparison and rolling snapshot controls. */
(function(R){const V=R.V13;if(!V)return;V.saveSlots={compare(){return V.persistence.compare().map(s=>({slot:s.slot,active:s.active,score:s.hi,achievements:s.ach,cleared:s.cleared,skillPoints:s.sp,towerBest:s.towerBest}));},snapshots(){return V.persistence.snapshots.map((s,i)=>({index:i,at:s.at,reason:s.reason,slot:s.slot}));},restore(index){return V.persistence.restore(index);},saveNow(reason){return V.persistence.capture(reason||'manual');}};})(window.ROOK);
