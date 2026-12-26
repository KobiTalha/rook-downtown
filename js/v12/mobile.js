'use strict';
/* V12 mobile-first accessibility and touch feedback profile; respects existing user settings. */
(function(R){
  const V=R.V12;if(!V)return;
  V.mobile={
    isTouch(){return !!(navigator.maxTouchPoints>0||('ontouchstart'in window));},
    profile(){const small=Math.min(innerWidth||960,innerHeight||540)<600;return {touch:this.isTouch(),compact:small,minTarget:44,quality:small?'balanced':'auto'};},
    vibrate(kind){if(R.Settings&&R.Settings.data&&R.Settings.data.haptics===false)return;try{if(navigator.vibrate)navigator.vibrate(kind==='boss'?[18,28,18]:kind==='perfect'?12:7);}catch(_){}}
  };
})(window.ROOK);
