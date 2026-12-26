#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const root=new URL('..',import.meta.url).pathname;
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const must=(v,m)=>{if(!v)throw new Error(m);};
const index=read('index.html'),config=read('js/config.js');
const modules=['runtime','enemy','boss','sanctuary','safehouse','missions','controls','audio','persistence','stats','habitat','npcs','objectives','save-slots','hud','threat-audio','integration','world-render','ui','qa'].map(n=>'js/v13/'+n+'.js');
must(config.includes("R.VERSION = '13.0.0'"),'Runtime version must be 13.0.0.');
must(index.includes('ROOK: DINO STREETS v13.0'),'HTML title must identify v13.');
must(index.includes('js/game.js?v=12.0.0'),'Legacy game bootstrap must remain.');
for(const file of modules){must(fs.existsSync(path.join(root,file)),'Missing '+file);must(index.includes(file+'?v=13.0.0'),'Not loaded: '+file);const r=spawnSync(process.execPath,['--check',path.join(root,file)],{encoding:'utf8'});must(r.status===0,'Syntax error '+file+': '+r.stderr);}
const all=modules.map(read).join('\n');
for(const term of ['FLANK','RETREAT','COVER','FEINT','REPOSITION','activateMachinery','triggerTrap','interruptSummon','startEscort','startProtection','placeBarricade','beginChain','setDeadzone','setSensitivity','autoDialogue','setTempoMult','exportCode','WeaponMastery.addHit'])must(all.includes(term),'Missing v13 contract: '+term);
must(read('js/meta.js').includes('const SAVE_SCHEMA_VER = 10'),'Legacy save schema must remain 10.');
must(read('js/story.js').includes("id: 'ch8_silence'"),'Existing story campaign must remain.');
must((read('js/story.js').split('const NODES = [')[1].split('];')[0].match(/\{ id: 'ch/g)||[]).length===28,'Expected 28 existing story missions.');
must(!index.includes('mobile-web-app-capable')&&!index.includes('apple-mobile-web-app-capable'),'PWA metadata must remain absent.');
must(!/firebase|firestore\.googleapis|googleapis\.com/i.test(all),'No cloud integration allowed.');
must(!/https?:\/\/(?!localhost)/i.test(all),'V13 modules must not call remote services.');
console.log('PASS: v13 syntax, script loading, gameplay-system contracts, save schema 10, 28 missions and local-only policy.');
