'use strict';
/* ROOK v13 shared local-only foundation. */
(function(R){
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number(n)||0));
 const read=(k,f)=>{try{return JSON.parse(R.store.get('rook_v13_'+k,null))??f;}catch(_){return f;}};
 const write=(k,v)=>{try{R.store.set('rook_v13_'+k,JSON.stringify(v));return true;}catch(_){return false;}};
 R.V13={version:'13.0.0',clamp,read,write,stats:{updates:0,autosaves:0,enemyTactics:0},startedAt:Date.now(),events:[],emit(type,data){this.events.push({type,data:data||{},at:Date.now()});if(this.events.length>80)this.events.shift();}};
})(window.ROOK);
