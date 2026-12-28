'use strict';
/* V12 combat depth: momentum, Momentum Overdrive payoff (guard-break aura,
   +20% attack speed, 1 free EX Special), juggle decay and finisher telemetry. */
(function(R){
  const V=R.V12;if(!V||V.combat)return;
  const clamp=V.clamp;
  const C={
    momentum:0,
    lastKos:0,
    lastCombo:0,
    executionReady:false,
    perfects:0,
    overdriveT:0,
    overdriveDur:8.0,
    freeExReady:false,
    overdriveCount:0,
    triggerOverdrive(p){
      this.overdriveT=this.overdriveDur;
      this.momentum=100;
      this.freeExReady=true;
      this.overdriveCount++;
      if(p){
        p.v12Overdrive=true;
        p.v12AttackSpeedMult=1.2;
        p.v12FreeEx=true;
        if(R.Engine&&R.Engine.popup)R.Engine.popup(p.x,p.z-138,'MOMENTUM OVERDRIVE!!','#fde047',2.2,'ko',4);
      }
      if(R.Audio&&R.Audio.exBurst)R.Audio.exBurst();
      if(R.V13&&R.V13.emit)R.V13.emit('momentum-overdrive',{count:this.overdriveCount});
      return true;
    },
    consumeFreeEx(){
      if(!this.freeExReady)return false;
      this.freeExReady=false;
      if(R.World&&R.World.player)R.World.player.v12FreeEx=false;
      return true;
    },
    reset(){
      this.momentum=0;
      this.overdriveT=0;
      this.freeExReady=false;
      this.lastKos=0;
      this.lastCombo=0;
      this.executionReady=false;
      const p=R.World&&R.World.player;
      if(p){p.v12Momentum=0;p.v12Overdrive=false;p.v12AttackSpeedMult=1;p.v12FreeEx=false;}
    }
  };
  V.combat=C;
  let lastPlayer=null;
  const original=R.Engine&&R.Engine.updateWorld;
  if(typeof original==='function'){
    R.Engine.updateWorld=function(dt,input){
      const W=R.World,p=W&&W.player;
      if(p&&p!==lastPlayer){lastPlayer=p;C.reset();}
      const beforeKos=W?W.kos||0:0,beforeCombo=W?W.combo||0:0;
      const result=original.call(this,dt,input);
      if(W&&p&&W.state==='playing'){
        const step=dt||0;
        if(C.overdriveT>0){
          C.overdriveT=Math.max(0,C.overdriveT-step);
          C.momentum=clamp((C.overdriveT/C.overdriveDur)*100,0,100);
          p.v12Overdrive=C.overdriveT>0;
          p.v12AttackSpeedMult=C.overdriveT>0?1.2:1;
          p.v12FreeEx=C.overdriveT>0&&C.freeExReady;
          if(C.overdriveT<=0){
            C.momentum=0;
            C.freeExReady=false;
            p.v12Overdrive=false;
            p.v12AttackSpeedMult=1;
            p.v12FreeEx=false;
          }
        }else{
          if((W.kos||0)>beforeKos){C.momentum=clamp(C.momentum+9,0,100);C.lastKos=W.kos;}
          if((W.combo||0)>beforeCombo){C.momentum=clamp(C.momentum+1.2,0,100);C.lastCombo=W.combo;}
          if(C.executionReady&&input&&input.special)C.momentum=clamp(C.momentum+3,0,100);
          if(C.momentum>=100){
            C.triggerOverdrive(p);
          }else{
            C.momentum=Math.max(0,C.momentum-step*2.8);
            p.v12Overdrive=false;
            p.v12AttackSpeedMult=1;
            p.v12FreeEx=false;
          }
        }
        p.v12Momentum=C.momentum;
        C.executionReady=!!(W.bossRef&&W.bossRef.hp>0&&W.bossRef.hp<W.bossRef.maxHp*.12&&(W.bossRef.stagger||W.bossRef.staggerT>0));
      }
      V.tick(dt);V.stats.updates++;
      return result;
    };
  }
})(window.ROOK);
