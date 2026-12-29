#!/usr/bin/env node
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const require=createRequire(import.meta.url);
const puppeteer=require('puppeteer');
const PORT=Number(process.env.V13_SMOKE_PORT||8768),BASE='http://127.0.0.1:'+PORT+'/';
const ROOT=new URL('..',import.meta.url).pathname;fs.mkdirSync(path.join(ROOT,'test-results'),{recursive:true});
const server=spawn('python3',['-m','http.server',String(PORT)],{cwd:ROOT,stdio:'ignore'});
let browser;
const errors=[],external=[];
function get(url){return new Promise((resolve,reject)=>http.get(url,r=>{let b='';r.setEncoding('utf8');r.on('data',c=>b+=c);r.on('end',()=>resolve({status:r.statusCode,body:b}));}).on('error',reject));}
try{
 let root;for(let i=0;i<40;i++){try{root=await get(BASE);if(root.status===200&&root.body.includes('ROOK: DINO STREETS v15.0'))break;}catch(_){}await new Promise(r=>setTimeout(r,150));}
 if(!root||root.status!==200)throw new Error('Static server failed to serve v13 root.');
 browser=await puppeteer.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage();
 page.on('pageerror',e=>errors.push('pageerror: '+String(e)));
 page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text());});
 page.on('response',r=>{if(r.status()>=400)errors.push('HTTP '+r.status()+' '+r.url());});
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!/^https?:\/\/(127\.0\.0\.1|localhost)/.test(r.url()))external.push(r.url());});
 async function load(width,height){await page.setViewport({width,height,deviceScaleFactor:1,isMobile:width<600||height<500,hasTouch:width<600||height<500});await page.goto(BASE,{waitUntil:'load',timeout:30000});await page.waitForFunction(()=>window.ROOK&&window.ROOK.V13&&window.ROOK.V13.diagnostics.assert()&&window.ROOK.V14&&window.ROOK.V14.version==='15.0.0',{timeout:15000});}
 await load(1280,720);
 const identity=await page.evaluate(()=>({version:ROOK.VERSION,v14:ROOK.V14&&ROOK.V14.version,stages:ROOK.STAGES.length,modes:ROOK.MODES.length,missions:ROOK.STORY_NODES.length,schema:ROOK.SaveManager.SCHEMA_VER,diagnostics:ROOK.V13.diagnostics.snapshot()}));
 if(identity.version!=='15.0.0'||identity.v14!=='15.0.0'||identity.stages!==14||identity.modes!==12||identity.missions!==28||identity.schema!==10)throw new Error('Identity/compatibility failed: '+JSON.stringify(identity));
 await page.click('#btnCity');await page.waitForSelector('#v13-hub.open');await page.screenshot({path:path.join(ROOT,'test-results/v13-desktop-city-hub.png'),fullPage:true});
 for(const tab of ['SANCTUARY','SAFEHOUSE','MISSIONS','BOSSES','HERO STATS','SAVE SLOTS','CONTROLS']){await page.click('#v13-tabs button');const buttons=await page.$$('#v13-tabs button');for(const b of buttons){const t=await page.evaluate(e=>e.textContent,b);if(t===tab){await b.click();break;}}}
 const systems=await page.evaluate(()=>{const R=window.ROOK;const weaponId=Object.keys(R.WEAPONS).find(id=>R.WEAPONS[id]&&R.WEAPONS[id].wClass);const weaponClass=weaponId&&R.WEAPONS[weaponId].wClass;const damageBefore=weaponClass?R.WeaponMastery.get(weaponClass).dmgMult:1;if(weaponId)R.V13.weapon.award(weaponId,90);const damageAfter=weaponClass?R.WeaponMastery.get(weaponClass).dmgMult:1;R.V13.sanctuary.rescue('test-raptor','TEST RAPTOR');R.V13.sanctuary.interact('test-raptor','feed');R.V13.safehouse.talk('jack');R.V13.missions.startEscort('QA CIVILIAN');R.V13.missions.placeBarricade(500,410);const snap=R.V13.persistence.capture('browser-test');R.V13.boss.activateMachinery('coolant-valve');return {trust:R.V13.sanctuary.data.trust['test-raptor'],conversation:R.V13.safehouse.data.conversations.length,escort:R.V13.missions.active.type,barricades:R.World.v13Barricades.length,snapshot:!!snap,weaponId,weaponClass,damageBefore,damageAfter,weaponUpgrade:damageAfter>damageBefore};});
 if(systems.trust<10||systems.conversation<1||systems.escort!=='escort'||systems.barricades<1||!systems.snapshot||!systems.weaponUpgrade)throw new Error('V13 system interaction failed: '+JSON.stringify(systems));
 for(let i=0;i<14;i++){
  const stage=await page.evaluate(idx=>{const R=window.ROOK;R.World.modeIdx=0;R.Engine.startNewGame(0,idx);if(R.Engine.loadStage)R.Engine.loadStage(idx);R.World.state='playing';return {idx:R.World.stageIdx,state:R.World.state,player:!!R.World.player};},i);
  if(!stage.player||stage.idx!==i)throw new Error('Stage startup failed: '+JSON.stringify(stage));
  await new Promise(r=>setTimeout(r,1200));
 }
 for(const [w,h] of [[390,844],[844,390]]){
  await load(w,h);
  const touch=await page.evaluate(()=>{const b=document.getElementById('tCity');const r=b.getBoundingClientRect();return {width:r.width,height:r.height,visible:getComputedStyle(b).display!=='none'};});
  if(!touch.visible)throw new Error('Mobile City Hub launcher hidden at '+w+'x'+h);
  await page.click('#tCity');await page.waitForSelector('#v13-hub.open');if(w===390)await page.screenshot({path:path.join(ROOT,'test-results/v13-mobile-city-hub.png'),fullPage:true});
  await page.evaluate(()=>document.getElementById('v13-close').click());
 }
 if(external.length)throw new Error('Unexpected external request: '+external.join(', '));
 if(errors.length)throw new Error('Browser errors: '+errors.join(' | '));
 console.log('PASS v13 browser QA:',JSON.stringify({identity,systems,stageLoaders:14,viewports:['1280x720','390x844','844x390'],consoleErrors:0,externalRequests:0}));
}catch(err){console.error(err);process.exitCode=1;}finally{if(browser)await browser.close();server.kill();}
