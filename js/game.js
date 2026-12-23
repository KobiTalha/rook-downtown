'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS
   Main Loop, Unified Input (Keyboard + Gamepad + Multi-Touch Mobile),
   Landscape Fullscreen Lock, VisualViewport Responsive Scaling & Auto-Pause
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

  // Touch capability detection + optional user override ('auto' | 'on' | 'off')
  let touchMode = R.store.get('rook_touch_mode', 'auto');
  let detectedTouch =
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  function isTouchActive() {
    if (touchMode === 'on') return true;
    if (touchMode === 'off') return false;
    return detectedTouch;
  }

  function applyTouchClass() {
    document.body.classList.toggle('touch', isTouchActive());
    const btnTouch = document.getElementById('btnTouch');
    if (btnTouch) btnTouch.textContent = 'TOUCH: ' + touchMode.toUpperCase();
  }

  function haptic(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms || 10);
    } catch (_) {}
  }

  function fitCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function layout() {
    const stage = document.getElementById('stage');
    const bar = document.getElementById('desktopBar');
    const rot = document.getElementById('rotateBanner');
    const vv = window.visualViewport;
    const vw = vv ? vv.width : window.innerWidth;
    const vh = vv ? vv.height : window.innerHeight;
    const isPortrait = vh > vw;
    const touchOn = isTouchActive();

    const barH = bar && getComputedStyle(bar).display !== 'none' ? bar.offsetHeight + 10 : 0;
    const rotH = rot && getComputedStyle(rot).display !== 'none' ? rot.offsetHeight + 10 : 0;
    // In portrait touch mode, reserve comfortable vertical height for the docked controller deck below
    const deckReserve = touchOn && isPortrait ? Math.max(195, Math.min(270, vh * 0.34)) : 0;
    const padX = touchOn && !isPortrait && vh <= 540 ? 4 : 14;
    const padY = touchOn && !isPortrait && vh <= 540 ? 4 : 14;

    const availW = Math.max(260, vw - padX);
    const availH = Math.max(150, vh - padY - barH - rotH - deckReserve);
    const w = Math.min(availW, (availH * 16) / 9, 1180);

    stage.style.width = Math.floor(w) + 'px';
    stage.style.height = Math.floor((w * 9) / 16) + 'px';
    stage.style.maxWidth = 'none';
    stage.style.maxHeight = 'none';
  }

  applyTouchClass();
  fitCanvas();
  layout();

  const relayout = () => {
    fitCanvas();
    layout();
  };
  window.addEventListener('resize', relayout);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', relayout);
  window.addEventListener('orientationchange', () => setTimeout(relayout, 100));
  document.addEventListener('fullscreenchange', () => setTimeout(relayout, 80));

  // Auto-enable touch controls immediately if any touch pointer interacts with the page
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'touch' && !detectedTouch) {
        detectedTouch = true;
        applyTouchClass();
        relayout();
      }
    },
    { passive: true }
  );

  // Prevent browser pull-to-refresh / accidental page bounce during mobile play
  document.addEventListener(
    'touchmove',
    (e) => {
      if (e.target && e.target.tagName === 'INPUT') return;
      e.preventDefault();
    },
    { passive: false }
  );

  /* ------------------------------------------------------------------------
     INPUT MANAGER (Keyboard + Multi-Touch Virtual Gamepad + Gamepad API)
     ------------------------------------------------------------------------ */
  const keys = Object.create(null);
  const touch = {
    dx: 0,
    dz: 0,
    sprint: false,
    attackHeld: false,
    attackHoldTimer: 0,
    jump: false,
    special: false
  };
  const queued = { attack: false, jump: false, special: false, dash: false, rage: false, lift: false, tapDir: 0 };
  let prevPadButtons = [];

  // Fetch Global Online Leaderboard if cloud backend is configured
  R.Leaderboard.fetchCloud();

  function clearInputs() {
    for (const k in keys) keys[k] = false;
    touch.dx = 0;
    touch.dz = 0;
    touch.sprint = false;
    touch.attackHeld = false;
    touch.attackHoldTimer = 0;
    const knobEl = document.getElementById('tKnob');
    const padEl = document.getElementById('tPad');
    if (knobEl) knobEl.style.transform = 'translate(0px,0px)';
    if (padEl) padEl.classList.remove('active', 'dashing');
  }

  function applySettingsToDOM() {
    if (!R.Settings || !R.Settings.data) return;
    const cfg = R.Settings.data;
    document.documentElement.style.setProperty('--touch-scale', String(cfg.touchScale || 1));
    document.documentElement.style.setProperty('--touch-opacity', String(cfg.touchOpacity || 0.9));
  }
  applySettingsToDOM();

  function isSubModal(st) {
    return st === 'moves' || st === 'medals' || st === 'jukebox' || st === 'stats' || st === 'settings';
  }

  function closeSubModal() {
    const Wd = R.World;
    if (Wd.state === 'jukebox') R.Audio.stopMusic();
    Wd.remapAction = null;
    Wd.state = Wd.prevMenuState || 'title';
    R.Audio.select();
  }

  function togglePause() {
    const Wd = R.World;
    if (isSubModal(Wd.state)) {
      closeSubModal();
      return;
    }
    if (Wd.state === 'playing') {
      Wd.state = 'paused';
      Wd.pauseSel = 0;
      R.Audio.stopMusic();
    } else if (Wd.state === 'paused') {
      Wd.state = 'playing';
      R.Audio.init();
      const st = R.STAGES[Wd.stageIdx];
      R.Audio.playMusic(Wd.bossActive ? 'boss' : st.music);
    }
  }

  function executePauseAction(idx) {
    const Wd = R.World;
    if (idx === 0) {
      togglePause();
    } else if (idx === 1) {
      R.Engine.restartCurrentRun();
    } else if (idx === 2) {
      Wd.prevMenuState = 'paused';
      Wd.state = 'moves';
      R.Audio.confirm();
    } else if (idx === 3) {
      Wd.prevMenuState = 'paused';
      Wd.state = 'medals';
      R.Audio.confirm();
    } else if (idx === 4) {
      Wd.prevMenuState = 'paused';
      Wd.state = 'settings';
      Wd.remapAction = null;
      R.Audio.confirm();
    } else if (idx === 5) {
      R.Engine.quitToMenu();
    }
  }

  function isHeroLocked(idx) {
    const h = R.HEROES[idx];
    return !!(h && h.secret && !R.Unlocks.isCyberUnlocked());
  }

  function confirmScreenAction() {
    const Wd = R.World;
    R.Audio.init();
    if (Wd.state === 'title') {
      Wd.state = 'select';
      R.Audio.confirm();
    } else if (Wd.state === 'storyIntro' || Wd.state === 'worldMap') {
      R.Engine.skipStoryOrMap();
    } else if (isSubModal(Wd.state)) {
      closeSubModal();
    } else if (Wd.state === 'select') {
      if (isHeroLocked(Wd.heroIdx)) {
        R.Audio.hurt();
        return;
      }
      if (R.isSkinUnlocked && !R.isSkinUnlocked(Wd.skinIdx)) {
        Wd.skinIdx = 0;
      }
      R.Audio.confirm();
      R.Engine.startNewGame(Wd.heroIdx, Wd.stageIdx);
    } else if (Wd.state === 'shop') {
      R.Engine.leaveShop();
    } else if (Wd.state === 'bossDialogue') {
      R.Engine.dismissBossDialogue();
    } else if (Wd.state === 'nameEntry') {
      if (Wd.stateTimer <= 0) R.Engine.submitInitials();
    } else if (Wd.state === 'paused') {
      executePauseAction(Wd.pauseSel || 0);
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

    // Settings Key Remap Capture Mode!
    if (Wd.state === 'settings' && Wd.remapAction) {
      if (e.code === 'Escape') {
        Wd.remapAction = null;
        R.Audio.select();
        return;
      }
      R.Settings.setKey(Wd.remapAction, e.code);
      Wd.remapAction = null;
      R.Audio.confirm();
      return;
    }

    if (Wd.state === 'storyIntro' || Wd.state === 'worldMap') {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape' || e.code === 'KeyJ' || e.code === 'KeyZ') {
        R.Engine.skipStoryOrMap();
        return;
      }
      return;
    }

    if (Wd.state === 'nameEntry') {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      if (e.code === 'ArrowLeft') {
        Wd.entryPos = (Wd.entryPos + 2) % 3;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowRight') {
        Wd.entryPos = (Wd.entryPos + 1) % 3;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowUp') {
        Wd.entryLetters[Wd.entryPos] = (Wd.entryLetters[Wd.entryPos] + 1) % chars.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowDown') {
        Wd.entryLetters[Wd.entryPos] = (Wd.entryLetters[Wd.entryPos] + chars.length - 1) % chars.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'Enter') {
        R.Engine.submitInitials();
        return;
      }
      const keyChar = String(e.key || '').toUpperCase();
      const idx = chars.indexOf(keyChar);
      if (keyChar.length === 1 && idx >= 0) {
        Wd.entryLetters[Wd.entryPos] = idx;
        Wd.entryPos = Math.min(2, Wd.entryPos + 1);
        R.Audio.select();
        return;
      }
      return;
    }

    if (isSubModal(Wd.state)) {
      if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyP') {
        closeSubModal();
        return;
      }
      if (Wd.state === 'jukebox') {
        const tracks = (R.Audio && R.Audio.TRACK_LIST) || [];
        if (tracks.length > 0) {
          if (e.code === 'ArrowUp' || e.code === 'KeyW') {
            Wd.jukeboxSel = ((Wd.jukeboxSel || 0) + tracks.length - 1) % tracks.length;
            R.Audio.playMusic(tracks[Wd.jukeboxSel].id);
            return;
          }
          if (e.code === 'ArrowDown' || e.code === 'KeyS') {
            Wd.jukeboxSel = ((Wd.jukeboxSel || 0) + 1) % tracks.length;
            R.Audio.playMusic(tracks[Wd.jukeboxSel].id);
            return;
          }
          if (e.code === 'Enter' || e.code === 'Space') {
            R.Audio.playMusic(tracks[Wd.jukeboxSel || 0].id);
            return;
          }
          if (e.code === 'KeyX') {
            R.Audio.stopMusic();
            R.Audio.select();
            return;
          }
        }
        return;
      }
      if (Wd.state === 'settings' && R.Settings && R.Settings.data) {
        const cfg = R.Settings.data;
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          Wd.settingsSel = ((Wd.settingsSel || 0) + 4) % 5;
          R.Audio.select();
          return;
        }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          Wd.settingsSel = ((Wd.settingsSel || 0) + 1) % 5;
          R.Audio.select();
          return;
        }
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
          const row = Wd.settingsSel || 0;
          const stepDir = e.code === 'ArrowLeft' ? -1 : 1;
          if (row === 0) {
            const scales = [0.8, 0.9, 1.0, 1.15, 1.3];
            const idx = Math.max(0, scales.indexOf(cfg.touchScale));
            R.Settings.set('touchScale', scales[(idx + stepDir + scales.length) % scales.length]);
          } else if (row === 1) {
            const ops = [0.45, 0.65, 0.88, 1.0];
            const idx = Math.max(0, ops.indexOf(cfg.touchOpacity));
            R.Settings.set('touchOpacity', ops[(idx + stepDir + ops.length) % ops.length]);
          } else if (row === 2) {
            R.Settings.set('screenShake', !cfg.screenShake);
          } else if (row === 3) {
            R.Settings.set('reducedFlash', !cfg.reducedFlash);
          } else if (row === 4) {
            R.Settings.set('autoCombo', !cfg.autoCombo);
          }
          applySettingsToDOM();
          R.Audio.select();
          return;
        }
        return;
      }
      if ((Wd.state === 'moves' || Wd.state === 'medals' || Wd.state === 'stats') && (e.code === 'Enter' || e.code === 'Space')) {
        closeSubModal();
        return;
      }
      return;
    }

    if (Wd.state === 'paused') {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        Wd.pauseSel = ((Wd.pauseSel || 0) + 5) % 6;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        Wd.pauseSel = ((Wd.pauseSel || 0) + 1) % 6;
        R.Audio.select();
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyZ') {
        executePauseAction(Wd.pauseSel || 0);
        return;
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        togglePause();
        return;
      }
      return;
    }

    if (Wd.state === 'shop') {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        Wd.shopSel = (Wd.shopSel + R.SHOP_ITEMS.length - 1) % R.SHOP_ITEMS.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        Wd.shopSel = (Wd.shopSel + 1) % R.SHOP_ITEMS.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyZ' || e.code === 'KeyX') {
        R.Engine.buyShopItem(Wd.shopSel);
        return;
      }
      if (e.code === 'Enter') {
        R.Engine.leaveShop();
        return;
      }
      return;
    }

    if (Wd.state === 'bossDialogue') {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyZ' || e.code === 'KeyX') {
        R.Engine.dismissBossDialogue();
        return;
      }
    }

    if (e.code === 'KeyM') {
      toggleMuteUI();
      return;
    }
    if (e.code === 'KeyC') {
      toggleCrtUI();
      return;
    }
    if (e.code === 'KeyF') {
      toggleFullscreen(false);
      return;
    }
    if (e.code === 'KeyP' || e.code === 'Escape') {
      togglePause();
      return;
    }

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
      if (e.code === 'KeyQ' || e.code === 'Tab') {
        e.preventDefault();
        Wd.modeIdx = (Wd.modeIdx + 1) % R.MODES.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'KeyE') {
        Wd.diffIdx = (Wd.diffIdx + 1) % R.DIFFICULTIES.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'KeyV') {
        Wd.skinIdx = (Wd.skinIdx + 1) % (R.SKIN_PRESETS ? R.SKIN_PRESETS.length : 1);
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
      if (e.code === 'KeyH') {
        Wd.prevMenuState = 'title';
        Wd.state = 'moves';
        R.Audio.confirm();
        return;
      }
      if (e.code === 'KeyB') {
        Wd.prevMenuState = 'title';
        Wd.state = 'medals';
        R.Audio.confirm();
        return;
      }
      if (e.code === 'KeyU') {
        Wd.prevMenuState = 'title';
        Wd.state = 'jukebox';
        R.Audio.confirm();
        return;
      }
      if (e.code === 'KeyI') {
        Wd.prevMenuState = 'title';
        Wd.state = 'stats';
        R.Audio.confirm();
        return;
      }
      if (e.code === 'KeyO') {
        Wd.prevMenuState = 'title';
        Wd.state = 'settings';
        Wd.remapAction = null;
        R.Audio.confirm();
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyZ') {
        confirmScreenAction();
        return;
      }
    }

    if (Wd.state === 'gameover') {
      if (e.code === 'KeyR' && Wd.gameOverLock <= 0) {
        if (!Wd.scoreSubmitted && R.Leaderboard.qualifies(Wd.score)) {
          Wd.pendingOutcome = 'gameover';
          Wd.state = 'nameEntry';
          Wd.stateTimer = 0.3;
          R.Audio.confirm();
        } else {
          Wd.state = 'select';
          R.Audio.confirm();
        }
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

    // Training Dojo quick spawn hotkeys!
    if (Wd.state === 'playing' && R.MODES[Wd.modeIdx] && R.MODES[Wd.modeIdx].id === 'dojo') {
      if (e.code === 'Digit1') { R.Engine.dojoSpawn('weapon'); return; }
      if (e.code === 'Digit2') { R.Engine.dojoSpawn('raptor'); return; }
      if (e.code === 'Digit3') { R.Engine.dojoSpawn('enemy'); return; }
    }

    // Gameplay combat triggers (custom keybinds from R.Settings + default fallbacks!)
    const kb = (R.Settings && R.Settings.data && R.Settings.data.keys) || {};
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') queued.tapDir = -1;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') queued.tapDir = 1;
    if (e.code === (kb.attack || 'KeyJ') || e.code === 'KeyZ' || e.code === 'KeyX') queued.attack = true;
    if (e.code === (kb.jump || 'Space') || e.code === 'KeyK') queued.jump = true;
    if (e.code === (kb.special || 'KeyL') || e.code === 'ShiftLeft' || e.code === 'ShiftRight') queued.special = true;
    if (e.code === (kb.rage || 'KeyR')) queued.rage = true;
    if (e.code === (kb.action || 'KeyE')) {
      if (Wd.player && Wd.player.rage >= 100 && Wd.player.rageT <= 0 && !Wd.player.weapon && !Wd.player.carrying) queued.rage = true;
      else queued.lift = true;
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  window.addEventListener('blur', () => {
    clearInputs();
    if (R.World.state === 'playing') togglePause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearInputs();
      if (R.World.state === 'playing') togglePause();
    }
  });

  // Canvas pointer click/tap: handles Title, Pause, Moves, Medals, Jukebox, Stats, Settings, Story, Map, Select, Shop, Initials & Share!
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    R.Audio.init();
    const Wd = R.World;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * W;
    const cy = ((e.clientY - rect.top) / rect.height) * H;

    if (Wd.state === 'storyIntro' || Wd.state === 'worldMap') {
      haptic(10);
      R.Engine.skipStoryOrMap();
      return;
    }

    if (Wd.state === 'title') {
      if (cy >= 444 && cy <= 488) {
        if (cx >= 30 && cx <= 194) {
          haptic(10);
          Wd.prevMenuState = 'title';
          Wd.state = 'moves';
          R.Audio.confirm();
          return;
        }
        if (cx >= 202 && cx <= 374) {
          haptic(10);
          Wd.prevMenuState = 'title';
          Wd.state = 'medals';
          R.Audio.confirm();
          return;
        }
        if (cx >= 382 && cx <= 554) {
          haptic(10);
          Wd.prevMenuState = 'title';
          Wd.state = 'jukebox';
          R.Audio.confirm();
          return;
        }
        if (cx >= 562 && cx <= 734) {
          haptic(10);
          Wd.prevMenuState = 'title';
          Wd.state = 'stats';
          R.Audio.confirm();
          return;
        }
        if (cx >= 742 && cx <= 930) {
          haptic(10);
          Wd.prevMenuState = 'title';
          Wd.state = 'settings';
          Wd.remapAction = null;
          R.Audio.confirm();
          return;
        }
      }
      haptic(10);
      confirmScreenAction();
      return;
    }

    if (Wd.state === 'jukebox') {
      // Stop Music button
      if (cy >= 442 && cy <= 492 && cx >= 276 && cx <= 470) {
        haptic(10);
        R.Audio.stopMusic();
        return;
      }
      // Back button
      if ((cy >= 442 && cy <= 492 && cx >= 490 && cx <= 684) || cx < 42 || cx > W - 42) {
        haptic(10);
        closeSubModal();
        return;
      }
      // Left column: 7 Music Tracks
      const tracks = R.Audio.TRACK_LIST || [];
      if (cx >= 68 && cx <= 468) {
        for (let i = 0; i < tracks.length; i++) {
          const y = 106 + i * 46;
          if (cy >= y && cy <= y + 38) {
            haptic(10);
            R.Audio.playMusic(tracks[i].id);
            return;
          }
        }
      }
      // Right column: 12 SFX buttons
      const sfxList = R.Audio.SFX_LIST || [];
      for (let i = 0; i < sfxList.length; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const bx = 492 + col * 204;
        const by = 106 + row * 52;
        if (cx >= bx && cx <= bx + 192 && cy >= by && cy <= by + 42) {
          haptic(8);
          sfxList[i].fn();
          return;
        }
      }
      return;
    }

    if (Wd.state === 'settings') {
      // Reset Defaults button
      if (cy >= 440 && cy <= 490 && cx >= 260 && cx <= 478) {
        haptic(12);
        R.Settings.reset();
        Wd.remapAction = null;
        applySettingsToDOM();
        R.Audio.confirm();
        return;
      }
      // Back button
      if ((cy >= 440 && cy <= 490 && cx >= 492 && cx <= 692) || cx < 42 || cx > W - 42) {
        haptic(10);
        closeSubModal();
        return;
      }
      // Left column: Touch & Accessibility toggles
      if (cx >= 64 && cx <= 468) {
        for (let i = 0; i < 5; i++) {
          const y = 104 + i * 60;
          if (cy >= y && cy <= y + 50) {
            haptic(10);
            const cfg = R.Settings.data;
            if (i === 0) {
              const scales = [0.8, 0.9, 1.0, 1.15, 1.3];
              const idx = scales.findIndex((v) => Math.abs(v - (cfg.touchScale || 1)) < 0.05);
              R.Settings.set('touchScale', scales[(idx + 1) % scales.length]);
              applySettingsToDOM();
            } else if (i === 1) {
              const ops = [0.45, 0.65, 0.8, 0.9, 1.0];
              const idx = ops.findIndex((v) => Math.abs(v - (cfg.touchOpacity || 0.9)) < 0.05);
              R.Settings.set('touchOpacity', ops[(idx + 1) % ops.length]);
              applySettingsToDOM();
            } else if (i === 2) {
              R.Settings.set('screenShake', !cfg.screenShake);
            } else if (i === 3) {
              R.Settings.set('reducedFlash', !cfg.reducedFlash);
            } else if (i === 4) {
              R.Settings.set('autoCombo', !cfg.autoCombo);
            }
            R.Audio.select();
            return;
          }
        }
      }
      // Right column: Desktop Key Remap
      if (cx >= 492 && cx <= 896) {
        const actions = ['attack', 'jump', 'special', 'action', 'rage'];
        for (let i = 0; i < 5; i++) {
          const y = 104 + i * 60;
          if (cy >= y && cy <= y + 50) {
            haptic(10);
            Wd.remapAction = Wd.remapAction === actions[i] ? null : actions[i];
            R.Audio.select();
            return;
          }
        }
      }
      return;
    }

    if (Wd.state === 'moves' || Wd.state === 'medals' || Wd.state === 'stats') {
      if ((cy >= 438 && cy <= 496 && cx >= W / 2 - 110 && cx <= W / 2 + 110) || cx < 52 || cx > W - 52 || cy < 26 || cy > H - 26) {
        haptic(10);
        closeSubModal();
      }
      return;
    }

    if (Wd.state === 'paused') {
      if (cx >= 320 && cx <= 640) {
        for (let i = 0; i < 6; i++) {
          const by = 122 + i * 52;
          if (cy >= by && cy <= by + 42) {
            Wd.pauseSel = i;
            haptic(12);
            executePauseAction(i);
            return;
          }
        }
      }
      return;
    }

    if (Wd.state === 'bossDialogue') {
      haptic(10);
      R.Engine.dismissBossDialogue();
      return;
    }

    if (Wd.state === 'shop') {
      if (cy >= 408 && cy <= 466 && cx >= W / 2 - 148 && cx <= W / 2 + 148) {
        haptic(12);
        R.Engine.leaveShop();
        return;
      }
      const cardW = 204;
      const gap = 18;
      const startX = (W - (cardW * 4 + gap * 3)) / 2;
      if (cy >= 122 && cy <= 344) {
        for (let i = 0; i < R.SHOP_ITEMS.length; i++) {
          const x0 = startX + i * (cardW + gap);
          if (cx >= x0 && cx <= x0 + cardW) {
            Wd.shopSel = i;
            haptic(12);
            R.Engine.buyShopItem(i);
            return;
          }
        }
      }
      return;
    }

    if (Wd.state === 'gameover' || Wd.state === 'victory') {
      if (cy >= 304 && cy <= 354 && cx >= W / 2 - 250 && cx <= W / 2 - 8) {
        haptic(14);
        R.Scorecard.download(Wd);
        R.Audio.buy();
        return;
      }
      if (cy >= 304 && cy <= 354 && cx >= W / 2 + 6 && cx <= W / 2 + 250) {
        haptic(14);
        if (R.Scorecard && R.Scorecard.copyChallenge) R.Scorecard.copyChallenge(Wd);
        Wd.copyMsgT = 1.9;
        R.Audio.confirm();
        return;
      }
      confirmScreenAction();
      return;
    }

    if (Wd.state === 'nameEntry') {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      if (cy >= 370 && cy <= 422 && cx >= W / 2 - 118 && cx <= W / 2 + 118) {
        haptic(14);
        R.Engine.submitInitials();
        return;
      }
      const startX = W / 2 - 140;
      for (let i = 0; i < 3; i++) {
        const sx = startX + i * 110;
        if (cx >= sx - 12 && cx <= sx + 74) {
          Wd.entryPos = i;
          if (cy >= 195 && cy <= 265) {
            Wd.entryLetters[i] = (Wd.entryLetters[i] + 1) % chars.length;
            R.Audio.select();
            haptic(8);
          } else if (cy >= 295 && cy <= 360) {
            Wd.entryLetters[i] = (Wd.entryLetters[i] + chars.length - 1) % chars.length;
            R.Audio.select();
            haptic(8);
          }
          return;
        }
      }
      return;
    }

    if (Wd.state === 'select') {
      // Top-right SKIN palette pill
      if (cy >= 14 && cy <= 60 && cx >= 676 && cx <= 930) {
        Wd.skinIdx = (Wd.skinIdx + 1) % (R.SKIN_PRESETS ? R.SKIN_PRESETS.length : 1);
        R.Audio.select();
        haptic(8);
        return;
      }
      // Bottom 3 config pills: MODE | DIFFICULTY | STAGE
      if (cy >= 418 && cy <= 468) {
        if (cx >= 30 && cx <= 290) {
          Wd.modeIdx = (Wd.modeIdx + 1) % R.MODES.length;
          R.Audio.select();
          haptic(8);
          return;
        }
        if (cx >= 298 && cx <= 530) {
          Wd.diffIdx = (Wd.diffIdx + 1) % R.DIFFICULTIES.length;
          R.Audio.select();
          haptic(8);
          return;
        }
        if (cx >= 538 && cx <= 930 && R.MODES[Wd.modeIdx].id === 'arcade') {
          Wd.stageIdx = (Wd.stageIdx + 1) % R.STAGES.length;
          R.Audio.select();
          haptic(8);
          return;
        }
      }
      // 4 Hero Cards
      if (cy >= 84 && cy <= 410) {
        const cardW = 212;
        const gap = 16;
        const startX = (W - (cardW * 4 + gap * 3)) / 2;
        for (let i = 0; i < R.HEROES.length; i++) {
          const x0 = startX + i * (cardW + gap);
          if (cx >= x0 && cx <= x0 + cardW) {
            if (isHeroLocked(i)) {
              R.Audio.hurt();
              return;
            }
            if (Wd.heroIdx === i) {
              haptic(14);
              confirmScreenAction();
            } else {
              Wd.heroIdx = i;
              R.Audio.select();
              haptic(8);
            }
            return;
          }
        }
      }
      confirmScreenAction();
    } else if (Wd.state !== 'playing') {
      haptic(10);
      confirmScreenAction();
    }
  });

  /* ------------------------------------------------------------------------
     TRUE MULTI-TOUCH VIRTUAL CONTROLLER (Independent pointerId per control)
     ------------------------------------------------------------------------ */
  function bindTouchBtn(id, onDown, onUp) {
    const el = document.getElementById(id);
    if (!el) return;
    let activeId = null;

    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (activeId !== null) return;
      activeId = e.pointerId;
      try {
        if (el.setPointerCapture) el.setPointerCapture(e.pointerId);
      } catch (_) {}
      el.classList.add('on');
      R.Audio.init();
      haptic(10);
      onDown();
    });

    const release = (e) => {
      if (e.pointerId !== activeId) return;
      e.preventDefault();
      activeId = null;
      el.classList.remove('on');
      if (onUp) onUp();
    };

    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', () => {
      if (activeId !== null) {
        activeId = null;
        el.classList.remove('on');
        if (onUp) onUp();
      }
    });
  }

  // 8-Way Virtual Analog Thumbstick (with outer-rim sprint + multi-touch pointer capture)
  const padEl = document.getElementById('tPad');
  const knobEl = document.getElementById('tKnob');
  if (padEl && knobEl) {
    let padPointer = null;

    const updatePad = (clientX, clientY) => {
      const r = padEl.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const maxR = r.width * 0.4;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knobEl.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      const dead = maxR * 0.16;
      const nx = Math.abs(dx) > dead ? dx / maxR : 0;
      const ny = Math.abs(dy) > dead ? dy / maxR : 0;
      touch.dx = nx;
      touch.dz = ny;
      touch.sprint = Math.abs(nx) >= 0.86;
      padEl.classList.toggle('dashing', touch.sprint);
    };

    padEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (padPointer !== null) return;
      R.Audio.init();
      padPointer = e.pointerId;
      padEl.classList.add('active');
      try {
        if (padEl.setPointerCapture) padEl.setPointerCapture(e.pointerId);
      } catch (_) {}
      updatePad(e.clientX, e.clientY);
    });

    padEl.addEventListener('pointermove', (e) => {
      if (e.pointerId !== padPointer) return;
      e.preventDefault();
      updatePad(e.clientX, e.clientY);
    });

    const resetPad = (e) => {
      if (e && e.pointerId !== undefined && e.pointerId !== padPointer) return;
      padPointer = null;
      touch.dx = 0;
      touch.dz = 0;
      touch.sprint = false;
      padEl.classList.remove('active', 'dashing');
      knobEl.style.transform = 'translate(0px,0px)';
    };

    padEl.addEventListener('pointerup', resetPad);
    padEl.addEventListener('pointercancel', resetPad);
    padEl.addEventListener('lostpointercapture', () => resetPad(null));
  }

  // 4-Button Capcom Action Cluster + Top Utility Buttons
  bindTouchBtn(
    'tAtk',
    () => {
      touch.attackHeld = true;
      touch.attackHoldTimer = 0.22;
      queued.attack = true;
      if (R.World.state !== 'playing') confirmScreenAction();
    },
    () => {
      touch.attackHeld = false;
      touch.attackHoldTimer = 0;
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
    'tDash',
    () => {
      queued.dash = true;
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
  bindTouchBtn('tVol', () => toggleVolPopover());
  bindTouchBtn('tFull', () => toggleFullscreen(true));

  /* ------------------------------------------------------------------------
     TOOLBAR + AUDIO MIXER (BGM/SFX) + LANDSCAPE FULLSCREEN LOCK
     ------------------------------------------------------------------------ */
  const btnMute = document.getElementById('btnMute');
  const btnCrt = document.getElementById('btnCrt');
  const btnFull = document.getElementById('btnFull');
  const btnTouch = document.getElementById('btnTouch');
  const btnLandscape = document.getElementById('btnLandscape');
  const tVol = document.getElementById('tVol');
  const volPopover = document.getElementById('volPopover');
  const volBgm = document.getElementById('volBgm');
  const volSfx = document.getElementById('volSfx');
  const mVolBgm = document.getElementById('mVolBgm');
  const mVolSfx = document.getElementById('mVolSfx');
  const mBtnMute = document.getElementById('mBtnMute');
  const mBtnClose = document.getElementById('mBtnClose');
  const crtEl = document.getElementById('crt');

  function toggleVolPopover(force) {
    if (!volPopover) return;
    const next = typeof force === 'boolean' ? force : !volPopover.classList.contains('open');
    volPopover.classList.toggle('open', next);
  }

  function syncToolbarUI() {
    if (btnMute) btnMute.textContent = 'SOUND: ' + (R.Audio.muted ? 'OFF' : 'ON');
    if (mBtnMute) mBtnMute.textContent = R.Audio.muted ? 'UNMUTE' : 'MUTE';
    if (tVol) {
      tVol.textContent = R.Audio.muted ? 'MUTE' : 'VOL';
      tVol.classList.toggle('muted', R.Audio.muted);
    }
    const bgmPct = Math.round(R.Audio.bgmVolume * 100);
    const sfxPct = Math.round(R.Audio.sfxVolume * 100);
    if (volBgm) volBgm.value = bgmPct;
    if (volSfx) volSfx.value = sfxPct;
    if (mVolBgm) mVolBgm.value = bgmPct;
    if (mVolSfx) mVolSfx.value = sfxPct;

    const crtOff = R.store.get('rook_crt_off', '0') === '1';
    if (crtEl) crtEl.classList.toggle('off', crtOff);
    if (btnCrt) btnCrt.textContent = 'CRT: ' + (crtOff ? 'OFF' : 'ON');
    applyTouchClass();
  }

  function bindVolumeSlider(el, isBgm) {
    if (!el) return;
    el.addEventListener('input', () => {
      R.Audio.init();
      const val = Number(el.value) / 100;
      if (isBgm) R.Audio.setBgmVolume(val);
      else R.Audio.setSfxVolume(val);
      syncToolbarUI();
    });
  }
  bindVolumeSlider(volBgm, true);
  bindVolumeSlider(volSfx, false);
  bindVolumeSlider(mVolBgm, true);
  bindVolumeSlider(mVolSfx, false);

  if (mBtnMute) mBtnMute.onclick = () => toggleMuteUI();
  if (mBtnClose) mBtnClose.onclick = () => toggleVolPopover(false);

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

  async function toggleFullscreen(lockLandscape) {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) {
      try {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } catch (_) {}
      try {
        if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
      } catch (_) {}
      return;
    }

    const target = isTouchActive() ? document.documentElement : document.getElementById('stage');
    try {
      if (target.requestFullscreen) await target.requestFullscreen();
      else if (target.webkitRequestFullscreen) target.webkitRequestFullscreen();
    } catch (_) {}

    if (lockLandscape || isTouchActive()) {
      try {
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock('landscape');
        }
      } catch (_) {}
    }
    setTimeout(relayout, 120);
  }

  if (btnMute) btnMute.onclick = toggleMuteUI;
  if (btnCrt) btnCrt.onclick = toggleCrtUI;
  if (btnFull) btnFull.onclick = () => toggleFullscreen(false);
  if (btnLandscape) {
    btnLandscape.onclick = () => {
      R.Audio.init();
      haptic(12);
      toggleFullscreen(true);
    };
  }
  if (btnTouch) {
    btnTouch.onclick = () => {
      const order = ['auto', 'on', 'off'];
      touchMode = order[(order.indexOf(touchMode) + 1) % order.length];
      R.store.set('rook_touch_mode', touchMode);
      syncToolbarUI();
      relayout();
    };
  }
  syncToolbarUI();
  if (typeof applySettingsToDOM === 'function') applySettingsToDOM();

  /* ------------------------------------------------------------------------
     POLL GAMEPAD + MERGE INPUTS EACH FRAME
     ------------------------------------------------------------------------ */
  let desktopAutoComboT = 0.22;
  function readInput(dt) {
    let dx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    let dz = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    if (touch.dx !== 0) dx = touch.dx;
    if (touch.dz !== 0) dz = touch.dz;

    const heldWeaponId = R.World.player && R.World.player.weapon && R.World.player.weapon.id;
    const isRapidWeapon = heldWeaponId === 'uzi' || heldWeaponId === 'flamethrower';

    // Hold-to-combo / auto-fire comfort on touch (faster rate for UZI & Flamethrower!)
    if (touch.attackHeld && R.World.state === 'playing') {
      touch.attackHoldTimer -= dt;
      if (touch.attackHoldTimer <= 0) {
        queued.attack = true;
        touch.attackHoldTimer = isRapidWeapon ? 0.095 : 0.21;
      }
    }

    // Desktop Auto-Combo Hold setting (Settings -> AUTO-COMBO HOLD)
    const cfg = R.Settings && R.Settings.data;
    const atkKey = (cfg && cfg.keys && cfg.keys.attack) || 'KeyJ';
    const desktopAtkHeld = !!(keys[atkKey] || keys.KeyZ || keys.KeyX);
    if (cfg && cfg.autoCombo && desktopAtkHeld && R.World.state === 'playing') {
      desktopAutoComboT -= dt;
      if (desktopAutoComboT <= 0) {
        queued.attack = true;
        desktopAutoComboT = isRapidWeapon ? 0.095 : 0.185;
      }
    } else {
      desktopAutoComboT = 0.22;
    }

    let attackPressed = queued.attack;
    let jumpPressed = queued.jump;
    let specialPressed = queued.special;
    let dashPressed = queued.dash;
    let ragePressed = queued.rage;
    let liftPressed = queued.lift;
    const tapDir = queued.tapDir;

    queued.attack = false;
    queued.jump = false;
    queued.special = false;
    queued.dash = false;
    queued.rage = false;
    queued.lift = false;
    queued.tapDir = 0;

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
        if (just(4)) dashPressed = true;
        if (just(6) || just(7)) ragePressed = true;
        if (just(9)) togglePause();
        prevPadButtons = gp.buttons.map((b) => !!b.pressed);
      }
    } catch (_) {}

    return {
      dx,
      dz,
      attackPressed,
      jumpPressed,
      specialPressed,
      dashPressed,
      ragePressed,
      liftPressed,
      touchSprint: touch.sprint,
      tapDir
    };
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
    const isMenu =
      Wd.state === 'title' ||
      Wd.state === 'select' ||
      Wd.state === 'storyIntro' ||
      Wd.state === 'worldMap' ||
      Wd.state === 'shop' ||
      Wd.state === 'nameEntry' ||
      Wd.state === 'bossDialogue' ||
      Wd.state === 'paused' ||
      Wd.state === 'moves' ||
      Wd.state === 'medals' ||
      Wd.state === 'jukebox' ||
      Wd.state === 'stats' ||
      Wd.state === 'settings';
    document.body.classList.toggle('menu-screen', isMenu);

    if (Wd.hitStop > 0) {
      Wd.hitStop -= dt;
      dt *= 0.12;
    } else if (Wd.koSlowMoT > 0) {
      Wd.koSlowMoT = Math.max(0, Wd.koSlowMoT - dt);
      dt *= 0.22;
    } else if (Wd.parrySlowT > 0) {
      Wd.parrySlowT = Math.max(0, Wd.parrySlowT - dt);
      dt *= 0.32;
    }

    const input = readInput(dt);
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
