'use strict';
/* V13 controller calibration and movable supplemental HUD panel. */
(function(R){
 const V=R.V13;if(!V)return;const defaults={deadzone:.18,sensitivity:1.12,dialogueSpeed:1,hud:{x:16,y:16,scale:1}};
 V.controls={data:Object.assign(defaults,V.read('controls',{})),save(){V.write('controls',this.data);},setDeadzone(n){this.data.deadzone=V.clamp(n,.05,.45);this.save();return this.data.deadzone;},setSensitivity(n){this.data.sensitivity=V.clamp(n,.65,1.65);this.save();return this.data.sensitivity;},setDialogueSpeed(n){this.data.dialogueSpeed=V.clamp(n,.65,1.8);this.save();return this.data.dialogueSpeed;},setHud(p){this.data.hud=Object.assign({},this.data.hud,p);this.save();}};
 try{
  const original=navigator.getGamepads&&navigator.getGamepads.bind(navigator);
  if(original){navigator.getGamepads=function(){const pads=original()||[];return Array.from(pads,p=>{if(!p)return p;const axes=Array.from(p.axes||[],v=>{const d=V.controls.data.deadzone,s=V.controls.data.sensitivity,a=Math.abs(v);if(a<=d)return 0;return Math.sign(v)*Math.min(1,Math.pow((a-d)/(1-d),.85)*s);});return {id:p.id,index:p.index,connected:p.connected,mapping:p.mapping,axes,buttons:p.buttons,timestamp:p.timestamp};});};}
 }catch(_){}
})(window.ROOK);
