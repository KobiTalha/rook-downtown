'use strict';
/* V13 rolling local autosaves and safe slot comparisons; never changes legacy schema. */
(function(R){
 const V=R.V13;if(!V)return;
 V.persistence={last:0,interval:45000,snapshots:V.read('autosaves',[]),
  capture(reason){if(!R.SaveManager||!R.SaveManager.exportCode)return false;const item={at:Date.now(),reason:reason||'periodic',slot:R.SaveManager.getActiveSlot(),code:R.SaveManager.exportCode(),v13:{sanctuary:V.sanctuary&&V.sanctuary.data,safehouse:V.safehouse&&V.safehouse.data,boss:V.boss&&V.boss.state,bossRecords:V.boss&&V.boss.records,weapon:V.weapon&&V.weapon.data,controls:V.controls&&V.controls.data,missionHistory:V.missions&&V.missions.history,heroStats:V.statsBoard&&V.statsBoard.data}};this.snapshots.unshift(item);this.snapshots=this.snapshots.slice(0,4);V.write('autosaves',this.snapshots);this.last=item.at;V.stats.autosaves++;return item;},
  restore(index){const x=this.snapshots[index];if(!x||!R.SaveManager||!R.SaveManager.importCode)return false;const result=R.SaveManager.importCode(x.code);if(!result||!result.ok)return result;if(x.v13){const d=x.v13;[['sanctuary',d.sanctuary],['safehouse',d.safehouse],['boss-arena',d.boss],['boss-records',d.bossRecords],['weapon-upgrades',d.weapon],['controls',d.controls],['mission-history',d.missionHistory],['hero-stats',d.heroStats]].forEach(([k,v])=>{if(v!==undefined)V.write(k,v);});if(d.sanctuary&&V.sanctuary)V.sanctuary.data=d.sanctuary;if(d.safehouse&&V.safehouse)V.safehouse.data=d.safehouse;if(d.boss&&V.boss)V.boss.state=d.boss;if(d.bossRecords&&V.boss)V.boss.records=d.bossRecords;if(d.weapon&&V.weapon)V.weapon.data=d.weapon;if(d.controls&&V.controls)V.controls.data=d.controls;if(d.missionHistory&&V.missions)V.missions.history=d.missionHistory;if(d.heroStats&&V.statsBoard)V.statsBoard.data=d.heroStats;}return result;},
  compare(){return R.SaveManager&&R.SaveManager.getSlotSummaries?R.SaveManager.getSlotSummaries():[];},
  tick(){if(Date.now()-this.last>this.interval&&R.World&&['playing','victory'].includes(R.World.state))this.capture('checkpoint');}
 };
 const old=R.Engine&&R.Engine.updateWorld;if(typeof old==='function')R.Engine.updateWorld=function(dt,input){const before=R.World&&R.World.state,r=old.call(this,dt,input);V.persistence.tick();const after=R.World&&R.World.state;if(before==='playing'&&after==='victory')V.persistence.capture('mission-clear');return r;};
})(window.ROOK);
