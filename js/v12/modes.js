'use strict';
/* V12 local challenge modifiers: classic arcade rules, one-life contracts, daily seed metadata. */
(function(R){
  const V=R.V12;if(!V)return;
  V.modes={
    contracts:[
      {id:'clean-run',name:'CLEAN RUN',rule:'No continues; clear every stage.',test:w=>!!w&&w.continues===0},
      {id:'untouched',name:'UNTOUCHED',rule:'Finish with at least 80% health.',test:w=>!!w&&w.player&&w.player.hp>=w.player.maxHp*.8},
      {id:'style',name:'STYLE LEGEND',rule:'Reach a 20-hit combo.',test:w=>!!w&&(w.maxCombo||0)>=20}
    ],
    currentContract:null,
    select(id){this.currentContract=this.contracts.find(c=>c.id===id)||null;return this.currentContract;}
  };
})(window.ROOK);
