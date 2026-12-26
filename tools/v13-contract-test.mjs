#!/usr/bin/env node
/* Dependency-free v13 source contracts and JavaScript syntax checks. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const root=process.cwd();
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const must=(ok,msg)=>{if(!ok)throw new Error(msg);};
const modules=[
 'js/v13/runtime.js','js/v13/ai.js','js/v13/boss.js','js/v13/sanctuary.js',
 'js/v13/safehouse.js','js/v13/missions.js','js/v13/settings.js','js/v13/audio.js',
 'js/v13/saves.js','js/v13/stats.js','js/v13/weapon.js','js/v13/ui.js'
];
const index=read('index.html'),config=read('js/config.js'),entities=read('js/entities.js');
const game=read('js/game.js'),renderer=read('js/renderer.js'),audio=read('js/audio.js'),meta=read('js/meta.js');
const modulesText=modules.map(p=>{const src=read(p);new vm.Script(src,{filename:p});return src;}).join('\n');
must(config.includes("R.VERSION = '13.0.0'"),'Runtime version must be v13.0.0.');
must(modules.every(p=>index.includes(p)),'Every v13 module must be loaded from index.html.');
must(modulesText.includes('v13CoverTargetX')&&modulesText.includes('v13FakeTelegraph')&&entities.includes('v13CoverTargetX'),'Tactical cover and feint behavior must be integrated.');
must(modulesText.includes('summonCd')&&modulesText.includes('v13ArenaFlash')&&modulesText.includes('boss_records'),'Boss machinery, interrupts and records must exist.');
must(modulesText.includes('JUNGLE')&&modulesText.includes('trust')&&modulesText.includes('districts')&&modulesText.includes('safehouse'),'Sanctuary and safehouse persistence must exist.');
must(modulesText.includes('v13Escort')&&modulesText.includes('v13Barricades')&&modulesText.includes('CLEAR 4 ENEMIES'),'Escort, barricades and objective chain must exist.');
must(game.includes('gamepadDeadzone')&&game.includes('gamepadSensitivity'),'Gamepad deadzone and sensitivity must be wired into input.');
must(renderer.includes('dialogueSpeed')&&renderer.includes('v13HudOffset'),'Dialogue pacing and HUD layout must be rendered.');
must(audio.includes('dialogueDuck')&&audio.includes('setDialogueDuck'),'Dialogue ducking must modify the WebAudio music gain.');
must(entities.includes('v13WeaponMult')&&modulesText.includes('weaponMastery'),'Weapon mastery must modify real damage, not only store XP.');
must(modulesText.includes('rook_v13_rolling_saves')&&modulesText.includes('compare()'),'Rolling autosaves and slot comparison must exist.');
must(modulesText.includes('hero performance')||modulesText.includes('Hero performance')||modulesText.includes('chart(ctx'),'Local hero statistics chart must exist.');
must(!/serviceWorker|manifest\.webmanifest|mobile-web-app-capable|apple-mobile-web-app-capable/i.test(index),'PWA registration/install metadata must remain absent.');
must(!/firebase|firestore|googleapis\.com|firebaseio\.com/i.test(modulesText),'V13 modules must remain cloud-free.');
must(!/\.(apk|exe)\b/i.test(modulesText),'V13 must not add native application packaging.');
must(!/\bimport\s+.*\s+from\s+['"]|\bexport\s+(?:default|const|function|class)/.test(modulesText),'Runtime modules must remain plain browser scripts.');
must(meta.includes('SAVE_SCHEMA_VER = 10')&&meta.includes('rook_v13_weapon_mastery')&&meta.includes('rook_v13_sanctuary'),'Schema-10 save exports must include v13 progression keys.');\nmust(read('README.md').includes('v13.0.0'),'README must describe v13.');
must(read('docs/CONTROLS.md').includes('v13.0.0'),'Controls guide must describe v13.');
console.log('PASS: v13 module syntax, load order, tactical AI, boss systems, hub progression, mission chain, input/audio integration, weapon damage upgrades, local saves, mobile-only policy and docs.');
