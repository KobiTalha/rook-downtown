'use strict';
/* V13 adaptive objective music, directional warning cues and dialogue ducking. */
(function(R){
 const V=R.V13;if(!V||!R.Engine)return;
 const old=R.Engine.updateWorld;
 let lastThreatAt=0,lastObjective='';
 R.V13.audio={objective:'',update(W){
  if(!W||W.state!=='playing')return;
  const m=W.v13Mission,objective=m?(m.done?'complete':m.step===0?'combat':m.step===1?'protect':'extract'):'combat';
  if(objective!==lastObjective){lastObjective=objective;this.objective=objective;}
  const p=W.player,b=W.bossRef;
  if(R.Audio&&R.Audio.setAdaptiveState)R.Audio.setAdaptiveState({combo:W.combo||0,lowHp:!!(p&&p.hp<p.maxHp*.25),bossPhase2:!!(b&&b.hp<b.maxHp*.45),objective});
  if(R.Audio&&R.Audio.setTempoMult){const mult=objective==='protect'?1.06:objective==='extract'?1.1:objective==='complete' ? 0.92 : 1;R.Audio.setTempoMult(mult);}
  const now=Date.now(),threat=(W.enemies||[]).find(e=>e&&e.hp>0&&e.state==='telegraph'&&Math.abs(e.x-p.x)<220);
  if(threat&&now-lastThreatAt>950){lastThreatAt=now;if(R.Audio.panAt)R.Audio.panAt(threat.x);if(R.Audio.laserLock)R.Audio.laserLock();if(R.Audio.caption)R.Audio.caption('THREAT FROM '+(threat.x<p.x?'LEFT':'RIGHT'));}
 }};
 R.Engine.updateWorld=function(dt,input){const result=old.call(this,dt,input);const W=R.World;if(W&&W.state==='playing')V.audio.update(W);return result;};
 if(R.Renderer&&R.Audio&&R.Audio.setDialogueDuck){
  const render=R.Renderer.render;
  R.Renderer.render=function(){const s=R.World&&R.World.state;R.Audio.setDialogueDuck(s==='storyDialogue'||s==='chapterIntro'||s==='storyChoice' ? 0.38 : 1);return render.apply(this,arguments);};
 }
})(window.ROOK);
