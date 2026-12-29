'use strict';
/* V12 procedural Canvas polish: animated comic panels, boss reveals, lighting, rain, bloom and fades. */
(function(R){
  const V=R.V12;if(!V||!R.Renderer)return;
  const clamp=V.clamp||((n,a,b)=>Math.max(a,Math.min(b,Number(n)||0)));
  const canvas=document.getElementById('game'),ctx=canvas&&canvas.getContext('2d');
  if(!ctx)return;
  const W=R.W||960,H=R.H||540;
  let last=performance.now(),samples=0,elapsed=0;
  const glowCache=Object.create(null);
  function glow(x,y,r,color,alpha){
    const key=r+'|'+color;
    let stamp=glowCache[key];
    if(!stamp){
      const d=r*2;
      stamp=document.createElement('canvas');stamp.width=d;stamp.height=d;
      const gctx=stamp.getContext('2d');
      const g=gctx.createRadialGradient(r,r,0,r,r,r);
      g.addColorStop(0,color.replace('ALPHA','1'));
      g.addColorStop(1,color.replace('ALPHA','0'));
      gctx.fillStyle=g;gctx.fillRect(0,0,d,d);
      glowCache[key]=stamp;
    }
    const prev=ctx.globalAlpha;
    ctx.globalAlpha=prev*alpha;
    ctx.drawImage(stamp,(x-r)|0,(y-r)|0);
    ctx.globalAlpha=prev;
  }
  const momX=W/2-118;
  const momGradNorm=ctx.createLinearGradient(momX,0,momX+220,0);
  momGradNorm.addColorStop(0,'#38bdf8');momGradNorm.addColorStop(1,'#facc15');
  const momGradOv=ctx.createLinearGradient(momX,0,momX+220,0);
  momGradOv.addColorStop(0,'#f97316');momGradOv.addColorStop(1,'#fde047');
  function overlay(){
    const dpr=canvas.width/W;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.save();
    const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;elapsed+=dt;samples++;
    if(samples>=45){const fps=samples/Math.max(.001,elapsed);V.fps=fps;if(R.V14&&R.V14.perf){V.quality=R.V14.perf.tier;}else if(fps<43)V.quality='low';else if(fps<53)V.quality='balanced';else if(V.qualityLock==='auto')V.quality=V.qualityForViewport();samples=0;elapsed=0;}
    const q=V.quality,world=R.World||{},t=world.time||V.time;
    if(world.state==='storyDialogue'||world.state==='chapterIntro'){
      const idx=world.storyDialog&&world.storyDialog.idx||world.chapterIntro&&world.chapterIntro.idx||0;
      const drift=Math.sin(t*1.1+idx)*5;
      ctx.globalAlpha=.14;ctx.fillStyle='#38bdf8';ctx.fillRect(20+drift,18,W-40,3);ctx.globalAlpha=1;
      for(let i=0;i<10;i++){const x=(i*113+t*18)%W;ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(x,90+Math.sin(t*2+i)*22,2,220);}
      ctx.globalAlpha=.24;ctx.strokeStyle='#f8fafc';ctx.lineWidth=2;ctx.strokeRect(24+drift,22,W-48,H-44);ctx.globalAlpha=1;
      V.stats.storyPanels++;
    }
    const reducedFlash=!!(R.Settings&&R.Settings.data&&R.Settings.data.reducedFlash);
    if(world.state==='bossDialogue'||world.bossActive){
      const pulse=reducedFlash?0:(.5+.5*Math.sin(t*4.2));
      glow(W*.76,H*.42,160,'rgba(248,70,90,ALPHA)',reducedFlash?.08:(.15+pulse*.09));
      if(!reducedFlash){ctx.fillStyle='rgba(255,40,60,'+(.025+pulse*.025)+')';ctx.fillRect(0,0,W,H);}
      if(world.state==='bossDialogue'&&!reducedFlash){
        for(let i=0;i<3;i++){const radius=34+((t*118+i*62)%210);ctx.globalAlpha=Math.max(0,.22-radius/310);ctx.strokeStyle=i===0?'#fecaca':'#fb7185';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(W*.76,H*.44,radius,radius*.48,0,0,Math.PI*2);ctx.stroke();}
        ctx.globalAlpha=1;
      }
    }
    if(world.state==='playing'&&q!=='low'&&!world.photoMode){
      if(world.weather==='rain'||world.v12Weather==='rain'){
        const count=q==='high'?42:20;ctx.strokeStyle='rgba(147,197,253,.25)';ctx.lineWidth=1;
        ctx.beginPath();
        for(let i=0;i<count;i++){const x=(i*83+t*210)%W,y=(i*47+t*340)%H;ctx.moveTo(x,y);ctx.lineTo(x-4,y+13);}
        ctx.stroke();
      }
      if(q==='high'){
        const phase=V.world&&V.world.ambient||0;glow(W*.78,110,130,'rgba(56,189,248,ALPHA)',.035+phase*.025);
        ctx.fillStyle='rgba(8,12,28,.055)';ctx.fillRect(0,0,W,H);
      }
    }
    if(world.state==='playing'&&world.player&&V.combat&&!world.photoMode){
      const C=V.combat,m=C.momentum||0;
      const hasMedal=!!(world.medalToasts&&world.medalToasts.length);
      const hasTut=!hasMedal&&!!(world.tutorial&&!world.tutorial.finished);
      const hasTip=!hasMedal&&!hasTut&&!!(world.activeTip&&world.activeTipT>0);
      const touchLand=!!(document.body&&document.body.classList.contains('touch')&&window.innerWidth>window.innerHeight);
      const bottomSafe=touchLand?82:0;
      let baseY=H-18-bottomSafe;
      if(hasMedal) baseY=H-76-bottomSafe;
      else if(hasTut) baseY=H-72-bottomSafe;
      else if(hasTip) baseY=H-56-bottomSafe;
      const x=momX,y=baseY;
      const ov=C.overdriveT>0;
      ctx.fillStyle='rgba(3,7,18,.84)';ctx.fillRect(x-10,y-15,256,23);
      ctx.strokeStyle=ov?'#facc15':'rgba(56,189,248,.45)';ctx.lineWidth=ov?1.6:1;ctx.strokeRect(x-10,y-15,256,23);
      ctx.fillStyle='rgba(148,163,184,.28)';ctx.fillRect(x,y,220,5);
      const pct=ov?clamp(C.overdriveT/(C.overdriveDur||8),0,1):clamp(m/100,0,1);
      ctx.fillStyle=ov?momGradOv:momGradNorm;ctx.fillRect(x,y,220*pct,5);
      ctx.font='bold 9px monospace';ctx.textAlign='left';ctx.fillStyle=ov?'#fde047':'#e2e8f0';
      const lbl=ov?'OVERDRIVE +20% SPD · GUARD BREAK'+(C.freeExReady?' · FREE EX [L]!':''):'MOMENTUM '+Math.round(m)+'%'+(C.freeExReady?' · FREE EX [L]!':'');
      ctx.fillText(lbl,x,y-4);
      if(C.executionReady){const hasObj=!!(world.v13Mission&&!world.v13Mission.done);ctx.textAlign='center';ctx.font='bold 12px monospace';ctx.fillStyle='#fde68a';ctx.fillText('BOSS BREAK — FINISHER WINDOW',W/2,hasObj?142:114);}
    }
    if(world.state==='victory'||world.state==='gameover'){
      const pulse=reducedFlash?0:(.5+.5*Math.sin(t*2.8));ctx.globalAlpha=reducedFlash?.08:(.12+pulse*.07);ctx.fillStyle=world.state==='victory'?'#facc15':'#ef4444';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
      const count=reducedFlash?6:(q==='high'?28:12);
      for(let i=0;i<count;i++){
        const x=(i*71+t*(world.state==='victory'?24:9))%W;
        const y=(i*43+t*(world.state==='victory'?48:26))%H;
        ctx.globalAlpha=.18+.28*(.5+.5*Math.sin(t*3+i));
        ctx.fillStyle=world.state==='victory'?'#fde68a':'#fb7185';
        ctx.save();ctx.translate(x,y);ctx.rotate(t+i);ctx.fillRect(-2,-5,4,10);ctx.restore();
      }
      ctx.globalAlpha=1;
      const storyMode=R.MODES&&R.MODES[world.modeIdx]&&R.MODES[world.modeIdx].id==='story';
      if(world.state==='victory'&&storyMode&&V.story){
        const ending=V.story.recordEnding();
        const copy=ending==='SANCTUARY'?'THE CITY AND THE PACK REBUILD TOGETHER.':ending==='IRON DAWN'?'THE COLLAR NETWORK IS GONE. THE CITY CHOOSES ITS OWN FUTURE.':'PEACE HOLDS — BUT THE SCARS ARE NOT ERASED.';
        ctx.font='bold 14px monospace';ctx.fillStyle='#fde68a';ctx.textAlign='center';ctx.fillText('ROUTE ENDING · '+ending,W/2,H-46);
        ctx.font='11px monospace';ctx.fillStyle='#e2e8f0';ctx.fillText(copy,W/2,H-26);
      }
    }
    const fade=V.cinematics&&V.cinematics.transition||0;
    if(fade>0){ctx.fillStyle='rgba(0,0,0,'+(fade/.28*.22)+')';ctx.fillRect(0,0,W,H);}
    ctx.restore();ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  const base=R.Renderer.render;
  R.Renderer.render=function(){base.apply(this,arguments);try{overlay();V.stats.renders++;}catch(e){if(window.console)console.warn('V12 canvas overlay skipped',e);}};
  const clean=R.Renderer.renderPhotoClean;
  if(typeof clean==='function')R.Renderer.renderPhotoClean=function(){clean.apply(this,arguments);};
  V.graphics={quality:()=>V.quality,context:ctx};
})(window.ROOK);
