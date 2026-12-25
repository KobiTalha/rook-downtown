#!/usr/bin/env node
/**
 * Dev-only all-stage smoke test. Not loaded by index.html.
 * Usage:
 *   python3 -m http.server 8000
 *   node tools/smoke-test.mjs
 *
 * Optional: npm install puppeteer-core  (dev only, outside the shipped site)
 * Uses system Chrome at /usr/bin/google-chrome when available.
 */
import { createRequire } from 'module';
import { spawn } from 'child_process';
import http from 'http';

const require = createRequire(import.meta.url);
const PORT = Number(process.env.SMOKE_PORT || 8765);
const BASE = `http://127.0.0.1:${PORT}/`;

function waitForServer(url, tries = 40) {
  return new Promise((resolve, reject) => {
    const attempt = (n) => {
      http.get(url, (res) => {
        res.resume();
        resolve();
      }).on('error', () => {
        if (n <= 0) reject(new Error('server did not start'));
        else setTimeout(() => attempt(n - 1), 150);
      });
    };
    attempt(tries);
  });
}

async function loadPuppeteer() {
  try {
    return require('puppeteer-core');
  } catch (_) {
    try {
      return require('puppeteer');
    } catch (err) {
      throw new Error('Install a dev-only browser driver: npm install puppeteer-core');
    }
  }
}

const server = spawn('python3', ['-m', 'http.server', String(PORT)], {
  cwd: new URL('..', import.meta.url).pathname,
  stdio: 'ignore'
});

try {
  await waitForServer(BASE);
  const puppeteer = await loadPuppeteer();
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu']
  });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await page.goto(BASE, { waitUntil: 'networkidle0', timeout: 20000 });
  await page.waitForFunction(() => window.ROOK && window.ROOK.Engine && window.ROOK.STAGES, { timeout: 10000 });

  const stageCount = await page.evaluate(() => window.ROOK.STAGES.length);
  if (stageCount !== 14) throw new Error('Expected 14 stages, found ' + stageCount);

  for (let i = 0; i < stageCount; i++) {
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
          if (performance.now() - start > 2200) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      return { idx, frames, state: R.World.state, stage: R.STAGES[idx] && R.STAGES[idx].code };
    }, i);
    if (result.frames < 20) throw new Error('Stage ' + i + ' froze (' + result.frames + ' frames)');
    console.log('OK', result.stage, 'frames', result.frames);
  }

  await browser.close();
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log('All 14 stages loaded and ran without console errors.');
} catch (err) {
  console.error(err);
  process.exitCode = 1;
} finally {
  server.kill();
}
