'use strict';
/* V13 input calibration and dialogue pacing; all preferences merge with legacy settings. */
(function(R){
 const V=R.V13;if(!V||!R.Settings)return;
 R.V13.settings={
  get(){const d=R.Settings.data;return {deadzone:V.clamp(d.gamepadDeadzone==null?.22:d.gamepadDeadzone,.05,.65),sensitivity:V.clamp(d.gamepadSensitivity==null?1:d.gamepadSensitivity,.5,1.8),dialogueSpeed:V.clamp(d.dialogueSpeed==null?1:d.dialogueSpeed,.5,2.5)};},
  set(key,value){const limits={gamepadDeadzone:[.05,.65],gamepadSensitivity:[.5,1.8],dialogueSpeed:[.5,2.5]};const lim=limits[key];if(!lim)return false;R.Settings.set(key,V.clamp(value,lim[0],lim[1]));return true;},
  adjust(key,delta){const map={gamepadDeadzone:'deadzone',gamepadSensitivity:'sensitivity',dialogueSpeed:'dialogueSpeed'};const current=this.get()[map[key]];return this.set(key,current+delta);}
 };
})(window.ROOK);
