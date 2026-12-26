#!/usr/bin/env node
/**
 * ROOK v12 static contract regression test.
 * Uses only Node built-ins; no build step and no runtime dependency.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const must = (ok, message) => { if (!ok) throw new Error(message); };
const index = read('index.html');
const config = read('js/config.js');
const story = read('js/story.js');
const v12Story = read('js/v12/story.js');
const graphics = read('js/v12/graphics.js');
const modules = [
  'runtime','combat','ai','boss','world','modes','progression','story',
  'cinematics','graphics','audio','mobile','replay','qa'
].map((name) => 'js/v12/' + name + '.js');

const runtimeVersion = (config.match(/R[.]VERSION = '([^']+)'/) || [])[1];
must(runtimeVersion === '12.0.0' || runtimeVersion === '13.0.0', 'Runtime must retain the v12/v13 compatible release line.');
must(index.includes('ROOK: DINO STREETS v' + runtimeVersion.slice(0, 4)), 'HTML title must identify the active release.');
must(index.includes('js/game.js?v=' + runtimeVersion), 'Existing game bootstrap must remain loaded.');
for (const file of modules) {
  must(fs.existsSync(path.join(root, file)), 'Missing v12 module: ' + file);
  must(index.includes(file + '?v=' + runtimeVersion), 'Module not loaded from index.html: ' + file);
  const syntax = spawnSync(process.execPath, ['--check', path.join(root, file)], { encoding: 'utf8' });
  must(syntax.status === 0, 'Syntax error in ' + file + ': ' + syntax.stderr);
}
must((story.match(/id: 'ch[1-8]'/g)||[]).length >= 8, 'The eight original chapter definitions must remain.');
const nodeBlock = story.split('const NODES = [')[1].split('];')[0];
const missionCount = nodeBlock.split("{ id: 'ch").length - 1;
must(missionCount===28, 'Expected the original 28 story missions, found '+missionCount+'.');
must(v12Story.includes('garage_fate')&&v12Story.includes('train_fate')&&v12Story.includes('flood_fate')&&v12Story.includes('future_fate'), 'All four new persistent story choices must exist.');
must(v12Story.includes('ch8_titan'), 'Final chapter cliffhanger must be present.');
must(v12Story.includes('SANCTUARY')&&v12Story.includes('IRON DAWN')&&v12Story.includes('SCARRED PEACE'), 'All three route endings must exist.');
must(graphics.includes('createRadialGradient')&&graphics.includes('bossDialogue')&&graphics.includes('storyDialogue'), 'Procedural lighting and cinematic states must exist.');
must(index.includes('js/v12/graphics.js'), 'Canvas enhancement layer must load.');
must(!index.includes('mobile-web-app-capable')&&!index.includes('apple-mobile-web-app-capable'), 'PWA install metadata must remain absent.');
must(!/firebase|firestore\.googleapis|googleapis\.com/i.test(modules.map(read).join('\n')), 'V12 modules must not introduce cloud calls.');
console.log('PASS: v12 module syntax, HTML loading, story-choice/ending contracts, procedural Canvas hooks, and no-cloud policy.');
