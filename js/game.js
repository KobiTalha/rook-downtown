'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS
   Main Loop, Unified Input (Keyboard + Gamepad + Mobile Touch),
   Responsive Canvas Scaling, Visibility Auto-Pause & UI Controls
   ========================================================================== */
(function (R) {
  const { W, H } = R;

  window.addEventListener('error', (e) => {
    const fb = document.getElementById('fallback');
    const msg = document.getElementById('fallbackMsg');
    if (fb && msg) {
      fb.style.display = 'flex';
      msg.textContent = 'ERROR: ' + (e.message || 'failed to start');
    }
  });

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d', { alpha: false });
  R.Renderer.init(ctx);

  function fitCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function layout() {
    const stage = document.querySelector('.stage');
    const bar = document.querySelector('.bar');
    const rot = document.getElementById('rotate');
    const barH = bar && getComputedStyle(bar).display !== 'none' ? bar.offsetHeight + 10 : 0;
    const rotH = rot && getComputedStyle(rot).display !== 'none' ? 28 : 0;
    const availW = Math.max(280, window.innerWidth - 16);
    const availH = Math.max(180, window.innerHeight - 16 - barH - rotH);
    const w = Math.min(availW, (availH * 16) / 9, 1180);
    stage.style.width = w + 'px';
    stage.style.height = (w * 9) / 16 + 'px';
    stage.style.maxWidth = 'none';
    stage.style.maxHeight = 'none';
  }

  fitCanvas();
  layout();
  window.addEventListener('resize', () => {
    fitCanvas();
    layout();
  });
  window.addEventListener('orientationchange', () =>
    setTimeout(() => {
      fitCanvas();
      layout();
    }, 80)
  );
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
    document.body.classList.add('touch');
  }

  /* ------------------------------------------------------------------------
     INPUT MANAGER (Keyboard + Virtual Touch + Gamepad)
     ------------------------------------------------------------------------ */
  const keys = Object.create(null);
  const touch = { dx: 0, dz: 0, attack: false, jump: false, special: false };
  const queued = { attack: false, jump: false, special: false, tapDir: 0 };
  let prevPadButtons = [];

  function clearKeys() {
    for (const k in keys) keys[k] = false;
    touch.dx = 0;
    touch.dz = 0;
  }

  function togglePause() {
    const Wd = R.World;
    if (Wd.state === 'playing') {
      Wd.state = 'paused';
      R.Audio.stopMusic();
    } else if (Wd.state === 'paused') {
      Wd.state = 'playing';
      R.Audio.init();
      const st = R.STAGES[Wd.stageIdx];
      R.Audio.playMusic(Wd.bossActive ? 'boss' : st.music);
    }
  }

  function confirmScreenAction() {
    const Wd = R.World;
    R.Audio.init();
    if (Wd.state === 'title') {
      Wd.state = 'select';
      R.Audio.confirm();
    } else if (Wd.state === 'select') {
      R.Audio.confirm();
      R.Engine.startNewGame(Wd.heroIdx, Wd.stageIdx);
    } else if (Wd.state === 'paused') {
      togglePause();
    } else if (Wd.state === 'gameover') {
      if (Wd.gameOverLock > 0) return;
      if (Wd.continues > 0) {
        R.Audio.confirm();
        R.Engine.continueGame();
      } else {
        Wd.state = 'select';
        R.Audio.confirm();
      }
    } else if (Wd.state === 'victory') {
      if (Wd.stateTimer > 0) return;
      Wd.state = 'select';
      R.Audio.confirm();
    }
  }

  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.repeat) return;
    keys[e.code] = true;
    R.Audio.init();

    const Wd = R.World;

    // Global utility hotkeys
    if (e.code === 'KeyM') {
      toggleMuteUI();
      return;
    }
    if (e.code === 'KeyC') {
      toggleCrtUI();
      return;
    }
    if (e.code === 'KeyF') {
      toggleFullscreen();
      return;
    }
    if (e.code === 'KeyP' || e.code === 'Escape') {
      togglePause();
      return;
    }

    // Menu navigation
    if (Wd.state === 'select') {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        Wd.heroIdx = (Wd.heroIdx + R.HEROES.length - 1) % R.HEROES.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        Wd.heroIdx = (Wd.heroIdx + 1) % R.HEROES.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        Wd.stageIdx = (Wd.stageIdx + R.STAGES.length - 1) % R.STAGES.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        Wd.stageIdx = (Wd.stageIdx + 1) % R.STAGES.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyZ' || e.code === 'KeyX') {
        confirmScreenAction();
        return;
      }
    }

    if (Wd.state === 'title') {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyZ') {
        confirmScreenAction();
        return;
      }
    }

    if (Wd.state === 'gameover') {
      if (e.code === 'KeyR' && Wd.gameOverLock <= 0) {
        Wd.state = 'select';
        R.Audio.confirm();
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space') {
        confirmScreenAction();
        return;
      }
    }

    if (Wd.state === 'victory') {
      if (e.code === 'Enter' || e.code === 'Space') {
        confirmScreenAction();
        return;
      }
    }

    // Gameplay combat triggers
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') queued.tapDir = -1;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') queued.tapDir = 1;
    if (e.code === 'KeyJ' || e.code === 'KeyZ' || e.code === 'KeyX') queued.attack = true;
    if (e.code === 'Space' || e.code === 'KeyK') queued.jump = true;
    if (e.code === 'KeyL' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') queued.special = true;
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  // Auto-pause and release stuck keys when switching tabs or losing focus
  window.addEventListener('blur', () => {
    clearKeys();
    if (R.World.state === 'playing') togglePause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearKeys();
      if (R.World.state === 'playing') togglePause();
    }
  });

  // Canvas pointer click/tap: handles Title start + Character Select card & stage bar clicks
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    R.Audio.init();
    const Wd = R.World;
    if (Wd.state === 'select') {
      const rect = canvas.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * W;
      const cy = ((e.clientY - rect.top) / rect.height) * H;
      // Clicked Starting Stage Selector bar?
      if (cy >= 450 && cy <= 496 && cx >= W / 2 - 275 && cx <= W / 2 + 275) {
        Wd.stageIdx = (Wd.stageIdx + 1) % R.STAGES.length;
        R.Audio.select();
        return;
      }
      if (cy >= 100 && cy <= 445) {
        const cardW = 264;
        const gap = 28;
        const startX = (W - (cardW * 3 + gap * 2)) / 2;
        for (let i = 0; i < R.HEROES.length; i++) {
          const x0 = startX + i * (cardW + gap);
          if (cx >= x0 && cx <= x0 + cardW) {
            if (Wd.heroIdx === i) {
              confirmScreenAction();
            } else {
              Wd.heroIdx = i;
              R.Audio.select();
            }
            return;
          }
        }
      }
      confirmScreenAction();
    } else if (Wd.state !== 'playing') {
      confirmScreenAction();
    }
  });

  // Mobile Virtual Touch Controls (8-way D-Pad + Attack / Jump / Special / Pause)
  function bindTouchBtn(id, onDown, onUp) {
    const el = document.getElementById(id);
    if (!el) return;
    const start = (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.add('on');
      R.Audio.init();
      onDown();
    };
    const end = (e) => {
      e.preventDefault();
      el.classList.remove('on');
      if (onUp) onUp();
    };
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('pointerleave', end);
  }

  // Virtual thumbstick pad
  const padEl = document.getElementById('tPad');
  const knobEl = document.getElementById('tKnob');
  if (padEl && knobEl) {
    let padPointer = null;
    const updatePad = (clientX, clientY) => {
      const r = padEl.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const maxR = r.width * 0.42;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knobEl.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      touch.dx = Math.abs(dx) > 10 ? dx / maxR : 0;
      touch.dz = Math.abs(dy) > 10 ? dy / maxR : 0;
    };
    padEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      R.Audio.init();
      padPointer = e.pointerId;
      if (padEl.setPointerCapture) padEl.setPointerCapture(e.pointerId);
      updatePad(e.clientX, e.clientY);
    });
    padEl.addEventListener('pointermove', (e) => {
      if (e.pointerId !== padPointer) return;
      e.preventDefault();
      updatePad(e.clientX, e.clientY);
    });
    const resetPad = (e) => {
      if (e.pointerId !== padPointer) return;
      padPointer = null;
      touch.dx = 0;
      touch.dz = 0;
      knobEl.style.transform = 'translate(0px,0px)';
    };
    padEl.addEventListener('pointerup', resetPad);
    padEl.addEventListener('pointercancel', resetPad);
  }

  bindTouchBtn(
    'tAtk',
    () => {
      touch.attack = true;
      queued.attack = true;
      if (R.World.state !== 'playing') confirmScreenAction();
    },
    () => {
      touch.attack = false;
    }
  );
  bindTouchBtn(
    'tJump',
    () => {
      touch.jump = true;
      queued.jump = true;
    },
    () => {
      touch.jump = false;
    }
  );
  bindTouchBtn(
    'tSpec',
    () => {
      touch.special = true;
      queued.special = true;
    },
    () => {
      touch.special = false;
    }
  );
  bindTouchBtn('tPause', () => togglePause());

  /* ------------------------------------------------------------------------
     TOOLBAR BUTTONS + PERSISTENT CRT & AUDIO PREFERENCES
     ------------------------------------------------------------------------ */
  const btnMute = document.getElementById('btnMute');
  const btnCrt = document.getElementById('btnCrt');
  const btnFull = document.getElementById('btnFull');
  const crtEl = document.getElementById('crt');

  function syncToolbarUI() {
    if (btnMute) btnMute.textContent = 'SOUND: ' + (R.Audio.muted ? 'OFF' : 'ON');
    const crtOff = R.store.get('rook_crt_off', '0') === '1';
    if (crtEl) crtEl.classList.toggle('off', crtOff);
    if (btnCrt) btnCrt.textContent = 'CRT: ' + (crtOff ? 'OFF' : 'ON');
  }

  function toggleMuteUI() {
    R.Audio.init();
    R.Audio.toggleMute();
    syncToolbarUI();
  }

  function toggleCrtUI() {
    const nextOff = !(R.store.get('rook_crt_off', '0') === '1');
    R.store.set('rook_crt_off', nextOff ? '1' : '0');
    syncToolbarUI();
  }

  function toggleFullscreen() {
    const el = document.querySelector('.stage');
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el && el.requestFullscreen) el.requestFullscreen();
  }

  if (btnMute) btnMute.onclick = toggleMuteUI;
  if (btnCrt) btnCrt.onclick = toggleCrtUI;
  if (btnFull) btnFull.onclick = toggleFullscreen;
  syncToolbarUI();

  /* ------------------------------------------------------------------------
     POLL GAMEPAD + MERGE INPUTS EACH FRAME
     ------------------------------------------------------------------------ */
  function readInput() {
    let dx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    let dz = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    if (touch.dx !== 0) dx = touch.dx;
    if (touch.dz !== 0) dz = touch.dz;

    let attackPressed = queued.attack;
    let jumpPressed = queued.jump;
    let specialPressed = queued.special;
    const tapDir = queued.tapDir;

    queued.attack = false;
    queued.jump = false;
    queued.special = false;
    queued.tapDir = 0;

    // Optional Gamepad API support (Xbox / PlayStation / USB arcade stick)
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = pads && pads[0];
      if (gp) {
        const ax = gp.axes[0] || 0;
        const ay = gp.axes[1] || 0;
        if (Math.abs(ax) > 0.25) dx = ax;
        if (Math.abs(ay) > 0.25) dz = ay;
        const btn = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
        const just = (i) => btn(i) && !prevPadButtons[i];
        if (just(2) || just(1)) attackPressed = true;
        if (just(0)) jumpPressed = true;
        if (just(3) || just(5)) specialPressed = true;
        if (just(9)) togglePause();
        prevPadButtons = gp.buttons.map((b) => !!b.pressed);
      }
    } catch (_) {}

    return { dx, dz, attackPressed, jumpPressed, specialPressed, tapDir };
  }

  /* ------------------------------------------------------------------------
     MAIN ANIMATION LOOP
     ------------------------------------------------------------------------ */
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = (now - last) / 1000;
    last = now;
    dt = Math.min(dt, 1 / 30);

    const Wd = R.World;
    if (Wd.hitStop > 0) {
      Wd.hitStop -= dt;
      dt *= 0.12;
    }

    const input = readInput();
    R.Engine.updateWorld(dt, input);
    R.Renderer.render();

    if (!frame.ready) {
      frame.ready = true;
      const fb = document.getElementById('fallback');
      if (fb) fb.remove();
    }
  }
  requestAnimationFrame(frame);
})(window.ROOK);
