'use strict';
/* ROOK v13 shared runtime. Local-only, zero-build, schema-preserving. */
(function(R){
  if(!R||R.V13)return;
  const KEY='rook_v13_state';
  function read(key,fallback){
    try{const raw=R.store.get(key,null);if(raw==null)return fallback;const v=JSON.parse(raw);return v==null?fallback:v;}catch(_){return fallback;}
  }
  function write(key,value){try{R.store.set(key,JSON.stringify(value));return true;}catch(_){return false;}}
  function clamp(v,a,b){return Math.max(a,Math.min(b,Number(v)||0));}
  R.V13={
    version:'13.0.0',schema:10,read,write,clamp,
    state:read(KEY,{version:1,seenIntro:false}),
    saveState(){write(KEY,this.state);},
    now(){return Date.now();},
    safeCall(fn){try{return typeof fn==='function'?fn():null;}catch(_){return null;}},
    localOnly:true,buildStep:false,externalAssets:false
  };
})(window.ROOK);
