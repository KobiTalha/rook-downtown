'use strict';
/* ROOK v12 runtime foundation: bounded clocks, adaptive quality, safe local persistence. */
(function(R){
  if(!R || R.V12) return;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const safeRead=(key,fallback)=>{try{const raw=R.store?R.store.get(key,null):localStorage.getItem(key);return raw==null?fallback:JSON.parse(raw);}catch(_){return fallback;}};
  const safeWrite=(key,value)=>{try{const raw=JSON.stringify(value);if(R.store)R.store.set(key,raw);else localStorage.setItem(key,raw);return true;}catch(_){return false;}};
  R.V12={
    version:'12.0.0',time:0,frame:0,fps:60,quality:'high',qualityLock:'auto',
    stats:{updates:0,renders:0,storyPanels:0,cinematics:0},
    clamp,read:safeRead,write:safeWrite,
    qualityForViewport(){
      const mobile=Math.min(innerWidth||960,innerHeight||540)<700;
      const pref=(R.Settings&&R.Settings.data&&R.Settings.data.lowQuality)||'auto';
      if(pref==='on') return 'low';
      return mobile?'balanced':'high';
    },
    setQuality(mode){this.qualityLock=mode==='auto'?'auto':mode;this.quality=mode==='auto'?this.qualityForViewport():mode;return this.quality;},
    tick(dt){
      this.time+=Math.min(0.05,Math.max(0,dt||0));this.frame++;
      if(this.frame%90===0 && this.qualityLock==='auto'){
        const mobile=Math.min(innerWidth||960,innerHeight||540)<700;
        this.quality=mobile?'balanced':'high';
      }
    }
  };
  R.V12.setQuality('auto');
})(window.ROOK);
