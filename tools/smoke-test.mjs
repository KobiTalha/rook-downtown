#!/usr/bin/env node
/**
 * Dev-only ROOK v13 desktop/mobile regression smoke test.
 * Requires a local Chrome/Chromium and puppeteer-core (dev-only).
 * Usage: npm install --no-save puppeteer-core && node tools/smoke-test.mjs
 */
import { createRequire } from 'module';
import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';

const require = createRequire(import.meta.url);
const PORT = Number(process.env.SMOKE_PORT || 8765);
const BASE = `http://127.0.0.1:${PORT}/`;
const ROOT_MARKER = 'ROOK: DINO STREETS v13.0';

function getText(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body }));
    }).on('error', reject);
  });
}

async function waitForServer(url, tries = 40) {
  let lastError;
  for (let i = 0; i < tries; i++) {
    try {
      const response = await getText(url);
      if (response.status === 200 && response.body.includes(ROOT_MARKER)) return response;
      throw new Error('Server responded, but root page identity did not match ROOK v13.');
    } catch (err) {
      lastError = err;
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }
  throw lastError || new Error('Server did not start');
}

async function loadPuppeteer() {
  try { return require('puppeteer-core'); }
  catch (_) { throw new Error('Install dev-only browser driver: npm install --no-save puppeteer-core'); }
}

const server = spawn('python3', ['-m', 'http.server', String(PORT)], {
  cwd: new URL('..', import.meta.url).pathname,
  stdio: 'ignore'
});
let browser;

try {
  const identity = await waitForServer(BASE);
  if (identity.status !== 200) throw new Error('Expected HTTP 200 from local static server.');
  const puppeteer = await loadPuppeteer();
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu']
  });
  const page = await browser.newPage();
  fs.mkdirSync('artifacts', { recursive: true });
  const errors = [];
  const externalRequests = [];
  page.on('request', (request) => { if (/firestore\.googleapis\.com|firebaseio\.com|firebase\.google\.com/i.test(request.url())) externalRequests.push(request.url()); });
  page.on('pageerror', (err) => errors.push('pageerror: ' + String(err)));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push('console: ' + msg.text()); });
  page.on('response', (res) => { if (res.status() >= 400) errors.push('http ' + res.status() + ': ' + res.url()); });

  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.goto(BASE, { waitUntil: 'networkidle0', timeout: 30000 });
  await page.waitForFunction(() => window.ROOK && window.ROOK.Engine && window.ROOK.STAGES && window.ROOK.SaveManager, { timeout: 15000 });

  const identityCheck = await page.evaluate(() => ({
    title: document.title,
    version: window.ROOK.VERSION,
    stages: window.ROOK.STAGES.length,
    modes: window.ROOK.MODES.length,
    storyNodes: (window.ROOK.STORY_NODES || []).length,
    localLeaderboard: typeof window.ROOK.Leaderboard.load === 'function',
    hasCloudMethods: !!(window.ROOK.Leaderboard.fetchCloud || window.ROOK.Leaderboard.pushCloud),
    schema: window.ROOK.SaveManager.SCHEMA_VER,
    gamepadDefaults: window.ROOK.Settings.data.gamepadButtons,
    counterfighter: !!window.ROOK.ENEMY_TYPES.counterfighter?.counterfighter,
    commander: !!window.ROOK.ENEMY_TYPES.commander?.commander,
    hasStoryProgress: !!window.ROOK.StoryProgress,
    hasV12: !!window.ROOK.V12 && !!window.ROOK.V12.diagnostics,
    hasV13: !!window.ROOK.V13 && !!window.ROOK.V13.ai && !!window.ROOK.V13.sanctuary && !!window.ROOK.V13.safehouse && !!window.ROOK.V13.missions && !!window.ROOK.V13.saves,
    weaponMasteryApi: !!(window.ROOK.V13 && window.ROOK.V13.weaponMastery && window.ROOK.V13.weaponMastery.award),
    saveSlotCompare: !!(window.ROOK.V13 && window.ROOK.V13.saves && window.ROOK.V13.saves.compare().length === 3),
    titleVersionMatches: document.title.includes(window.ROOK.VERSION.slice(0, 4))
  }));
  if (identityCheck.version !== '13.0.0') throw new Error('Expected runtime v13.0.0, found ' + identityCheck.version);
  if (identityCheck.stages !== 14) throw new Error('Expected 14 stages, found ' + identityCheck.stages);
  if (identityCheck.modes !== 12) throw new Error('Expected 12 modes, found ' + identityCheck.modes);
  if (identityCheck.storyNodes !== 28) throw new Error('Expected 28 story nodes, found ' + identityCheck.storyNodes);
  if (!identityCheck.localLeaderboard || identityCheck.hasCloudMethods) throw new Error('Leaderboard must be local-only.');
  if (identityCheck.schema !== 10) throw new Error('Expected save schema 10, found ' + identityCheck.schema);
  if (!identityCheck.titleVersionMatches || !identityCheck.hasStoryProgress || !identityCheck.hasV12 || !identityCheck.hasV13 || !identityCheck.weaponMasteryApi || !identityCheck.saveSlotCompare) throw new Error('Document/story identity check failed.');
  if (!identityCheck.gamepadDefaults || identityCheck.gamepadDefaults.attack !== 2 || identityCheck.gamepadDefaults.action !== 12 || identityCheck.gamepadDefaults.striker !== 13) throw new Error('Default gamepad mapping missing.');
  if (!identityCheck.counterfighter || !identityCheck.commander) throw new Error('Specialist enemy definitions missing.');
  console.log('OK identity/runtime:', JSON.stringify(identityCheck));
  await page.screenshot({ path: 'artifacts/v13-desktop-title.png', fullPage: true });
  const v13Check = await page.evaluate(() => {
    const R = window.ROOK;
    R.V13.weaponMastery.award('pipe', 5);
    const upgraded = R.V13.weaponMastery.multiplier('pipe') > 1;
    R.V13.ui.open('v13Hub');
    const hub = R.World.state === 'v13Hub';
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true }));
    const returned = R.World.state === 'title';
    return { upgraded, hub, returned, deadzone: R.V13.settings.get().deadzone };
  });
  if (!v13Check.upgraded || !v13Check.hub || !v13Check.returned) throw new Error('V13 mastery or hub interaction failed: ' + JSON.stringify(v13Check));
  console.log('OK v13 mastery/hub:', JSON.stringify(v13Check));

  // Exercise every mode's startup path without running a full campaign.
  for (let i = 0; i < identityCheck.modes; i++) {
    const modeCheck = await page.evaluate((idx) => {
      const R = window.ROOK;
      R.World.modeIdx = idx;
      R.Engine.startNewGame(0, 0);
      return { id: R.MODES[idx] && R.MODES[idx].id, player: !!R.World.player, stage: R.World.stageIdx, state: R.World.state };
    }, i);
    if (!modeCheck.id || !modeCheck.player || modeCheck.stage !== 0) throw new Error('Mode startup failed: ' + JSON.stringify(modeCheck));
    console.log('OK mode startup', modeCheck.id);
  }

  if (externalRequests.length) throw new Error('Unexpected cloud/Firestore request: ' + externalRequests.join(', '));

  // Exercise all 14 stage loaders and allow the real render/update loop to run.
  for (let i = 0; i < identityCheck.stages; i++) {
    const result = await page.evaluate(async (idx) => {
      const R = window.ROOK;
      R.World.modeIdx = 0;
      R.Engine.startNewGame(0, idx);
      if (R.Engine.loadStage) R.Engine.loadStage(idx);
      R.World.state = 'playing';
      const start = performance.now();
      let frames = 0;
      await new Promise((resolve) => {
        const tick = () => {
          frames++;
          if (performance.now() - start > 1200) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      return { frames, stage: R.STAGES[idx] && R.STAGES[idx].code };
    }, i);
    if (result.frames < 20) throw new Error('Stage ' + i + ' froze (' + result.frames + ' frames)');
    console.log('OK stage', result.stage, result.frames, 'frames');
  }
  await page.screenshot({ path: 'artifacts/v13-desktop-stage.png', fullPage: true });

  // Mode definitions, save migration, backup validation and round-trip.
  const saveCheck = await page.evaluate(() => {
    const R = window.ROOK;
    const previous = localStorage.getItem('rook_v8_schema');
    const preserved = localStorage.getItem('rook_dino_hi');
    localStorage.setItem('rook_dino_hi', '98765');
    localStorage.setItem('rook_v8_schema', '9');
    R.SaveManager.ensureMigrated();
    const migrated = localStorage.getItem('rook_v8_schema');
    const backup = R.SaveManager.exportBackup();
    const parsed = JSON.parse(backup);
    const imported = R.SaveManager.importBackup(backup);
    const malformed = R.SaveManager.importBackup('{not-json');
    const gamepadMap = Object.assign({}, R.Settings.data.gamepadButtons, { attack: 4 });
    R.Settings.set('gamepadButtons', gamepadMap);
    const remapPersisted = JSON.parse(localStorage.getItem('rook_dino_settings')).gamepadButtons.attack === 4;
    R.Settings.set('gamepadButtons', Object.assign({}, R.Settings.data.gamepadButtons, { attack: 2 }));
    const scorePreserved = localStorage.getItem('rook_dino_hi') === '98765';
    if (previous === null) localStorage.removeItem('rook_v8_schema');
    else localStorage.setItem('rook_v8_schema', previous);
    if (preserved === null) localStorage.removeItem('rook_dino_hi');
    else localStorage.setItem('rook_dino_hi', preserved);
    return { migrated, backupFormat: parsed.format, imported: imported.ok, malformed: malformed.ok, remapPersisted, scorePreserved };
  });
  if (saveCheck.migrated !== '10' || saveCheck.backupFormat !== 'ROOK_LOCAL_BACKUP' || !saveCheck.imported || saveCheck.malformed || !saveCheck.remapPersisted || !saveCheck.scorePreserved) {
    throw new Error('Save migration/backup checks failed: ' + JSON.stringify(saveCheck));
  }
  console.log('OK save migration and JSON backup:', JSON.stringify(saveCheck));

  // Mobile portrait and landscape: verify canvas and touch controls remain mounted and usable.
  for (const viewport of [{ width: 390, height: 844, name: 'portrait' }, { width: 844, height: 390, name: 'landscape' }]) {
    await page.setViewport({ width: viewport.width, height: viewport.height, isMobile: true, hasTouch: true });
    await page.evaluate(() => window.dispatchEvent(new Event('resize')));
    const mobile = await page.evaluate(() => {
      const canvas = document.getElementById('game');
      const pad = document.getElementById('tPad');
      const rect = canvas.getBoundingClientRect();
      return {
        canvas: !!canvas,
        touchPad: !!pad,
        canvasVisible: rect.width > 0 && rect.height > 0,
        touchLayer: !!document.getElementById('touchLayer')
      };
    });
    if (!mobile.canvas || !mobile.touchPad || !mobile.canvasVisible || !mobile.touchLayer) {
      throw new Error('Mobile ' + viewport.name + ' layout failed: ' + JSON.stringify(mobile));
    }
    const mobileStages = await page.evaluate(async () => {
      const R = window.ROOK, seen = [];
      for (let i = 0; i < R.STAGES.length; i++) {
        R.World.modeIdx = 0;
        R.Engine.startNewGame(0, i);
        if (R.Engine.loadStage) R.Engine.loadStage(i);
        R.World.state = 'playing';
        let frames = 0;
        await new Promise(resolve => { const tick = () => { frames++; if (frames >= 8) resolve(); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
        seen.push({ stage: R.STAGES[i] && R.STAGES[i].code, frames });
      }
      return seen;
    });
    if (mobileStages.length !== 14 || mobileStages.some(x => x.frames < 8 || !x.stage)) throw new Error('Mobile ' + viewport.name + ' stage startup failed: ' + JSON.stringify(mobileStages));
    console.log('OK mobile stage loaders', viewport.name, mobileStages.length);
    const interaction = await page.evaluate(() => {
      const pad = document.getElementById('tPad');
      const knob = document.getElementById('tKnob');
      const attack = document.getElementById('tAtk');
      if (!pad || !knob || !attack) return { error: 'touch controls missing' };

      const rect = pad.getBoundingClientRect();
      const pointer = (type, target, pointerId, x, y) => target.dispatchEvent(new PointerEvent(type, {
        bubbles: true, cancelable: true, pointerId, pointerType: 'touch',
        isPrimary: true, clientX: x, clientY: y
      }));

      // Drive the virtual stick off-center and ensure the rendered knob follows.
      const startX = rect.left + rect.width / 2;
      const startY = rect.top + rect.height / 2;
      pointer('pointerdown', pad, 701, startX, startY);
      pointer('pointermove', pad, 701, startX + rect.width * 0.28, startY - rect.height * 0.12);
      const moved = knob.style.transform;
      const stickActive = pad.classList.contains('active');
      pointer('pointerup', pad, 701, startX + rect.width * 0.28, startY - rect.height * 0.12);
      const stickReset = knob.style.transform.replace(/\s+/g, '') === 'translate(0px,0px)' && !pad.classList.contains('active');

      // Verify the attack control's real pointer handler engages and releases.
      pointer('pointerdown', attack, 702, 0, 0);
      const attackEngaged = attack.classList.contains('on');
      pointer('pointerup', attack, 702, 0, 0);
      const attackReleased = !attack.classList.contains('on');
      return { moved, stickActive, stickReset, attackEngaged, attackReleased };
    });
    if (interaction.error || !interaction.moved || interaction.moved === 'translate(0px,0px)' ||
        !interaction.stickActive || !interaction.stickReset || !interaction.attackEngaged || !interaction.attackReleased) {
      throw new Error('Mobile ' + viewport.name + ' input interaction failed: ' + JSON.stringify(interaction));
    }
    await page.screenshot({ path: 'artifacts/v13-mobile-' + viewport.name + '.png', fullPage: true });
    console.log('OK mobile', viewport.name, JSON.stringify(mobile), JSON.stringify(interaction));
  }

  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.ROOK && window.ROOK.VERSION === '13.0.0');
  if (errors.length) throw new Error(errors.join('\n'));
  console.log('PASS: ROOK v13 identity, local-only policy, all 12 mode startups, 28 story nodes, v13 systems/mastery/hub, schema-10 save migration, mobile layouts and all 14 stage runtime checks on desktop and mobile portrait/landscape. Screenshots are in artifacts/.');
} catch (err) {
  console.error(err);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.kill();
}
