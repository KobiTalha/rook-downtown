'use strict';
/* V13 objective-reactive music, directional threat cues and dialogue ducking. */
(function(R){
 const V=R.V13;if(!V)return;
 V.audio={ducked:false,base:null,update(){const W=R.World||{},m=V.missions&&V.missions.active;const intensity=Math.min(1,(W.combo||0)/22+(W.bossActive?0.35:0)+(m&&m.type==='protection'?0.18:0));if(R.Audio&&R.Audio.setTempoMult)R.Audio.setTempoMult(1+intensity*.16);const dialogue=W.state==='storyDialogue'||W.state==='chapterIntro'||W.state==='storyChoice';if(dialogue!==this.ducked){this.ducked=dialogue;if(R.Audio&&R.Audio.setBgmVolume){if(dialogue){this.base=R.Audio.bgmVolume;R.Audio.setBgmVolume(this.base*.48);}else if(this.base!=null){R.Audio.setBgmVolume(this.base);}}}},
  threat(x){if(R.Audio&&R.Audio.panAt)R.Audio.panAt(x);if(R.Audio&&R.Audio.whoosh)R.Audio.whoosh();if(R.World){R.World.soundCaption=x<(R.World.player&&R.World.player.x||480)?'THREAT LEFT':'THREAT RIGHT';R.World.soundCaptionT=.65;}}
 };
 const old=R.Engine&&R.Engine.updateWorld;if(typeof old==='function')R.Engine.updateWorld=function(dt,input){const W=R.World,r=old.call(this,dt,input);V.audio.update();if(W&&W.state==='playing'&&W.player)(W.enemies||[]).forEach(e=>{if(e&&e.hp>0&&e.state==='telegraph'&&Math.abs(e.x-W.player.x)<250&&Math.abs(e.z-W.player.z)<55)V.audio.threat(e.x);});return r;};
})(window.ROOK);
