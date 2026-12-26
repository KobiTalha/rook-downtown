'use strict';
/* V13 rolling local autosaves and safe slot comparisons; never changes legacy schema. */
(function(R){
 const V=R.V13;if(!V)return;
 V.persistence={last:0,interval:45000,snapshots:V.read('autosaves',[]),
  capture(reason){if(!R.SaveManager||!R.SaveManager.exportCode)return false;const item={at:Date.now(),reason:reason||'periodic',slot:R.SaveManager.getActiveSlot(),code:R.SaveManager.exportCode()};this.snapshots.unshift(item);this.snapshots=this.snapshots.slice(0,4);V.write('autosaves',this.snapshots);this.last=item.at;V.stats.autosaves++;return item;},
  restore(index){const x=this.snapshots[index];if(!x||!R.SaveManager||!R.SaveManager.importCode)return false;return R.SaveManager.importCode(x.code);},
  compare(){return R.SaveManager&&R.SaveManager.getSlotSummaries?R.SaveManager.getSlotSummaries():[];},
  tick(){if(Date.now()-this.last>this.interval&&R.World&&['playing','victory'].includes(R.World.state))this.capture('checkpoint');}
 };
 const old=R.Engine&&R.Engine.updateWorld;if(typeof old==='function')R.Engine.updateWorld=function(dt,input){const before=R.World&&R.World.state,r=old.call(this,dt,input);V.persistence.tick();const after=R.World&&R.World.state;if(before==='playing'&&after==='victory')V.persistence.capture('mission-clear');return r;};
})(window.ROOK);
