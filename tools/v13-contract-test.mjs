#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const root=new URL('..',import.meta.url).pathname;
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const must=(v,m)=>{if(!v)throw new Error(m);};
const index=read('index.html'),config=read('js/config.js');
const modules=['runtime','enemy','boss','sanctuary','safehouse','missions','controls','audio','persistence','stats','habitat','npcs','objectives','save-slots','hud','threat-audio','integration','gameplay','world-render','ui','qa'].map(n=>'js/v13/'+n+'.js');
must(config.includes("R.VERSION = '17.1.0'"),'Runtime version must be 17.1.0.');
must(index.includes('ROOK: DINO STREETS v17.1'),'HTML title must identify v17.1.');
must(index.includes('js/game.js?v=17.1.0'),'Legacy game bootstrap must remain.');
for(const file of modules){must(fs.existsSync(path.join(root,file)),'Missing '+file);must(index.includes(file+'?v=17.1.0'),'Not loaded: '+file);const r=spawnSync(process.execPath,['--check',path.join(root,file)],{encoding:'utf8'});must(r.status===0,'Syntax error '+file+': '+r.stderr);}
const all=modules.map(read).join('\n');
for(const term of ['FLANK','RETREAT','COVER','FEINT','REPOSITION','activateMachinery','triggerTrap','interruptSummon','startEscort','startProtection','placeBarricade','beginChain','setDeadzone','setSensitivity','autoDialogue','setTempoMult','exportCode','WeaponMastery.addHit'])must(all.includes(term),'Missing v13 contract: '+term);
must(read('js/meta.js').includes('const SAVE_SCHEMA_VER = 10'),'Legacy save schema must remain 10.');
must(read('js/story.js').includes("id: 'ch8_silence'"),'Existing story campaign must remain.');
must((read('js/story.js').split('const NODES = [')[1].split('];')[0].match(/\{ id: 'ch/g)||[]).length===31,'Expected 31 story missions (28 + Stages 7-9).');
must(!index.includes('mobile-web-app-capable')&&!index.includes('apple-mobile-web-app-capable'),'PWA metadata must remain absent.');
must(!/firebase|firestore\.googleapis|googleapis\.com/i.test(all),'No cloud integration allowed.');
must(!/https?:\/\/(?!localhost)/i.test(all),'V13 modules must not call remote services.');
console.log('PASS: v13 syntax, script loading, gameplay-system contracts, save schema 10, 31 missions and local-only policy.');
// v14/v15/v16/v17 polish contracts
{const jsFiles=[];const walk=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{const f=path.join(d,e.name);if(e.isDirectory())walk(f);else if(f.endsWith('.js'))jsFiles.push(f);});walk(path.join(root,'js'));
 for(const f of jsFiles){const src=fs.readFileSync(f,'utf8');if(/\balert\s*\(/.test(src))throw new Error('native alert() still present in '+f);if(/\bprompt\s*\(/.test(src))throw new Error('native prompt() still present in '+f);if(/window\.confirm\s*\(/.test(src))throw new Error('native window.confirm() still present in '+f);}
 const ctl=fs.readFileSync(path.join(root,'js/v13/controls.js'),'utf8');if(!/showHud\s*:\s*false/.test(ctl))throw new Error('#v13-hud must be hidden by default');
 if(/\?v=1[0-6]\./.test(index))throw new Error('stale cache-buster in index.html');
 const wr=fs.readFileSync(path.join(root,'js/v13/world-render.js'),'utf8');if(/'CIV'|'NPC'/.test(wr))throw new Error('placeholder civilian markers must be gone');
 const cmb=fs.readFileSync(path.join(root,'js/v12/combat.js'),'utf8');if(!/triggerOverdrive/.test(cmb)||!/freeExReady/.test(cmb))throw new Error('Momentum Overdrive missing in js/v12/combat.js');
 const gfx=fs.readFileSync(path.join(root,'js/v12/graphics.js'),'utf8');if(!/const clamp=/.test(gfx))throw new Error('clamp helper missing in js/v12/graphics.js');
 console.log('v14/v15/v16/v17 polish contracts: PASS');}
// v14.0.0 graphics-first contracts
{const v14Mods=['runtime','sprites-fighters','sprites-dinos','portraits','props-fx','lighting-bg'].map(n=>'js/v14/'+n+'.js');
 for(const file of v14Mods){must(fs.existsSync(path.join(root,file)),'Missing '+file);must(index.includes(file+'?v=17.1.0'),'Not loaded in index.html: '+file);must(spawnSync(process.execPath,['--check',path.join(root,file)]).status===0,'Syntax error in '+file);}
 console.log('v14.0.0 graphics-first contracts: PASS');}
// v15.0.0 gameplay depth, portrait fix, a11y, perf tier & save safety contracts
{const v15File='js/v15/save-safety.js';
 must(fs.existsSync(path.join(root,v15File)),'Missing '+v15File);
 must(index.includes(v15File+'?v=17.1.0'),'Not loaded in index.html: '+v15File);
 must(spawnSync(process.execPath,['--check',path.join(root,v15File)]).status===0,'Syntax error in '+v15File);
 must(config.includes('prefers-reduced-motion: reduce'),'Missing prefers-reduced-motion detection in js/config.js');
 must(read('js/v14/runtime.js').includes('detectDeviceTier'),'Missing hardware capability tier engine in js/v14/runtime.js');
 must(read('js/v13/gameplay.js').includes('staminaBonus'),'Missing Sanctuary trust mount stamina bonus in js/v13/gameplay.js');
 const ent=read('js/entities.js');
 for(const sym of ['EX HURRICANE RUSH','EX SEISMIC QUAKE','EX 6-KUNAI FAN','EX EMP DOME','EX VENOM PACK','armHazardProp','THAGOMIZER QUAKE','ACID BARRAGE','cleaverCharge','tremorRoar'])must(ent.includes(sym),'Missing v15 gameplay feature: '+sym);
 console.log('v15.0.0 gameplay depth & safety contracts: PASS');}
// v16.0.0 Arcade Feel & Balance contracts
{const ent=read('js/entities.js'),aud=read('js/audio.js'),ren=read('js/renderer.js'),meta=read('js/meta.js'),css=read('css/style.css'),ss=read('js/v15/save-safety.js');
 for(const id of ["id: 'easy'","id: 'normal'","id: 'hard'","id: 'arcade'"])must(config.includes(id),'Missing v16 difficulty tier: '+id);
 must(config.includes('R.setDifficulty')&&config.includes('R.getDifficultyIndex'),'Missing persisted difficulty helpers in js/config.js');
 for(const mod of ['armored:','swift:','vampiric:','explosive:'])must(config.includes(mod),'Missing v16 elite modifier: '+mod);
 must(ent.includes('particlePool')&&ent.includes('compactInPlace')&&ren.includes('cachedGrad'),'Missing v16 60 FPS hot-path pooling/gradient cache');
 must(ent.includes('attackTokens')&&ent.includes('didRetreat'),'Missing v16 enemy AI attack-token coordination');
 must(ent.includes('startTutorial')&&ren.includes('_tutSkipRect'),'Missing v16 8-step interactive tutorial');
 must(aud.includes('layerExploreGain')&&aud.includes('layerCombatGain')&&aud.includes('layerBossGain')&&aud.includes('layerTensionGain')&&aud.includes('duckMusic'),'Missing v16 dynamic WebAudio layers/ducking');
 must(meta.includes('previewCode(')&&ss.includes('openCodeModal')&&ss.includes('v16-save-modal'),'Missing v16 non-blocking save export/import modal with preview');
 must(css.includes('body.touch.left-handed'),'Missing left-handed touch layout CSS rules');
 console.log('v16.0.0 Arcade Feel & Balance contracts: PASS');}
// v17.1.0 Heroic Anatomy & New Frontiers contracts
{const sf=read('js/v14/sprites-fighters.js'),sd=read('js/v14/sprites-dinos.js'),st=read('js/stages.js'),aud=read('js/audio.js'),ren=read('js/renderer.js'),gam=read('js/game.js'),sp=read('js/sprites.js'),v12s=read('js/v12/story.js');
 must(sf.includes('drawMuscleLimb')&&sf.includes("'v17f'")&&sf.includes('solveTwoBoneIK')&&sf.includes('drawAnatomicalLeg')&&sf.includes('drawAnatomicalArm'),'Missing v17.1 2-bone IK limb anatomy & fighter pose cache');
 must(sd.includes('drawStegoBody')&&sd.includes("'v17d'")&&sd.includes('V14.drawAnatomicalLeg')&&sd.includes('jointBend'),'Missing v17.1 articulated quadruped/Fessenden legs & dino pose cache');
 for(const sName of ['RUST DOCKYARDS','AMBER QUARRY','BLACKOUT SUBSTATION'])must(st.includes(sName),'Missing v17 stage: '+sName);
 for(const bId of ['boss_ironjaw','boss_crusher','boss_warden'])must(config.includes(bId+':'),'Missing v17 boss: '+bId);
 for(const tr of ['harbor:','quarry:','substation:'])must(aud.includes(tr),'Missing v17 BGM track: '+tr);
 must(ren.includes('getLazyParallaxLayer')&&ren.includes('drawDockyardsBG')&&ren.includes('drawQuarryBG')&&ren.includes('drawSubstationBG'),'Missing v17 lazy parallax cache or Stage 7-9 backgrounds');
 must(ren.includes('drawExtrasHub')&&ren.includes('drawStageSelect')&&gam.includes("Wd.state === 'stageSelect'"),'Missing v17 4-hub Title / Extras Hub / 17-Stage Select');
 must(v12s.includes('harbor_fate')&&read('js/story.js').includes('ch5_dockyards_pre'),'Missing v17 Story Stages 7-9 / harbor_fate choice');
 must(!ren.includes('function drawJukebox')&&!gam.includes("state === 'jukebox'"),'Jukebox must be completely removed (#18)');
 must(!sp.includes('function drawFighter')&&!sp.includes('function getPixelSprite'),'Dead legacy blocky draw code must be removed from js/sprites.js (#19)');
 for(const stale of ['assets/screenshot-title.svg','assets/screenshot-stage1.svg','assets/screenshot-mobile.svg','assets/v13-city-hub-preview.svg'])must(!fs.existsSync(path.join(root,stale)),'Stale pre-v14 SVG must be removed (#21): '+stale);
 console.log('v17.1.0 Limb Anatomy & New Frontiers contracts: PASS');}
