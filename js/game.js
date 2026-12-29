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
  // A touchscreen laptop reports maxTouchPoints>0 but is not a phone:
  // auto-on requires a coarse primary pointer AND a narrow viewport.
  // Manual TOUCH override ('on'/'off') always wins.
  let detectedTouch = false;
  function detectTouch() {
    const vw = window.innerWidth || 960;
    const vh = window.innerHeight || 540;
    const coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    const narrow = (vw <= 600 && vh > vw) || (vh <= 500 && vw <= 940);
    detectedTouch = coarse && narrow;
    return detectedTouch;
  }
  detectTouch();

  function isTouchActive() {
    if (touchMode === 'on') return true;
    if (touchMode === 'off') return false;
    return detectTouch();
  }

  function applyTouchClass() {
    document.body.classList.toggle('touch', isTouchActive());
    const btnTouch = document.getElementById('btnTouch');
    if (btnTouch) btnTouch.textContent = 'TOUCH: ' + touchMode.toUpperCase();
  }

  function haptic(ms) {
    try {
      if (R.Settings && R.Settings.data && R.Settings.data.haptics === false) return;
      if (navigator.vibrate) navigator.vibrate(ms || 10);
    } catch (_) {}
  }

  let wakeLock = null;
  async function syncWakeLock() {
    const playing = R.World && R.World.state === 'playing' && !R.World.photoMode && !document.hidden;
    try {
      if (playing && R.Settings && R.Settings.data && R.Settings.data.wakeLock !== false && navigator.wakeLock && navigator.wakeLock.request) {
        if (!wakeLock) wakeLock = await navigator.wakeLock.request('screen');
      } else if (wakeLock) {
        await wakeLock.release();
        wakeLock = null;
      }
    } catch (_) {
      wakeLock = null;
    }
  }

  function fitCanvas() {
    const stage = document.getElementById('stage');
    const touchOn = document.body && document.body.classList.contains('touch');
    const rawDpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = (stage && stage.clientWidth) || Math.min(window.innerWidth || W, W);
    // Native 960x540 arcade canvas is already supersampled on mobile touch displays (<=690px CSS);
    // keep desktop Retina crisp up to 2x while avoiding 2.25x-4x mobile fill-rate waste.
    const needed = touchOn ? 1 : Math.max(1, Math.min(rawDpr, (cssW * rawDpr) / W));
    const dpr = Math.round(needed * 4) / 4;
    const cw = Math.round(W * dpr);
    const ch = Math.round(H * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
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

    applyTouchClass();

    const barH = bar && getComputedStyle(bar).display !== 'none' ? bar.offsetHeight + 10 : 0;
    const rotH = rot && getComputedStyle(rot).display !== 'none' ? rot.offsetHeight + 10 : 0;
    const deckReserve = touchOn && isPortrait ? Math.max(170, Math.min(230, vh * 0.27)) : 0;
    const padX = touchOn && isPortrait ? 12 : touchOn && !isPortrait && vh <= 540 ? 4 : 14;
    const padY = touchOn && !isPortrait && vh <= 540 ? 4 : 14;

    const availW = Math.max(260, vw - padX);
    const availH = Math.max(150, vh - padY - barH - rotH - deckReserve);
    const w = touchOn && isPortrait ? availW : Math.min(availW, (availH * 16) / 9, 1180);

    stage.style.width = Math.floor(w) + 'px';
    stage.style.height = Math.floor((w * 9) / 16) + 'px';
    stage.style.maxWidth = 'none';
    stage.style.maxHeight = 'none';
  }

  applyTouchClass();
  layout();
  fitCanvas();

  // #38 Auto-select Randomizer mode if launched via ?seed=XXXXXX share link!
  if (R.Randomizer && R.Randomizer.fromUrl) {
    const rIdx = R.MODES.findIndex((m) => m.id === 'randomizer');
    if (rIdx >= 0) R.World.modeIdx = rIdx;
  }

  const relayout = () => {
    layout();
    fitCanvas();
  };
  window.addEventListener('resize', relayout);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', relayout);
  window.addEventListener('orientationchange', () => setTimeout(relayout, 100));
  document.addEventListener('fullscreenchange', () => setTimeout(relayout, 80));

  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'touch' && !detectedTouch && detectTouch()) {
        applyTouchClass();
        relayout();
      }
    },
    { passive: true }
  );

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
    heavyHeld: false,
    blockHeld: false,
    jump: false,
    special: false
  };
  const queued = {
    attack: false,
    heavy: false,
    jump: false,
    special: false,
    dash: false,
    rage: false,
    lift: false,
    taunt: false,
    stance: false,
    lockSwitch: false,
    striker: false,
    tapDir: 0
  };
  let prevPadButtons = [];


  function clearInputs() {
    for (const k in keys) keys[k] = false;
    touch.dx = 0;
    touch.dz = 0;
    touch.sprint = false;
    touch.attackHeld = false;
    touch.attackHoldTimer = 0;
    touch.heavyHeld = false;
    touch.blockHeld = false;
    const knobEl = document.getElementById('tKnob');
    const padEl = document.getElementById('tPad');
    if (knobEl) knobEl.style.transform = 'translate(0px,0px)';
    if (padEl) padEl.classList.remove('active', 'dashing');
  }

  // #27 Apply saved per-slot custom touch layout offsets (dx, dy)
  function applyTouchLayoutOffsets() {
    const lay = R.TouchLayout ? R.TouchLayout.load() : { left: { dx: 0, dy: 0 }, right: { dx: 0, dy: 0 }, smart: { dx: 0, dy: 0 } };
    const map = [
      ['touchLeft', lay.left, 'left'],
      ['touchRight', lay.right, 'right'],
      ['touchSmart', lay.smart, 'smart']
    ];
    const isPortrait = window.innerHeight > window.innerWidth;
    const scale = (R.Settings && R.Settings.data && R.Settings.data.touchScale) || 1;
    map.forEach(([id, pos, key]) => {
      const el = document.getElementById(id);
      if (!el || !pos) return;
      const dx = Math.round(pos.dx || 0);
      const dy = Math.round(pos.dy || 0);
      if (isPortrait) {
        el.style.transform = dx || dy ? 'translate(' + dx + 'px,' + dy + 'px)' : '';
      } else if (key === 'smart') {
        el.style.transform = 'translate(calc(-50% + ' + dx + 'px),' + dy + 'px) scale(' + scale + ')';
      } else {
        el.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')';
      }
    });
  }

  function applySettingsToDOM() {
    if (!R.Settings || !R.Settings.data) return;
    const cfg = R.Settings.data;
    document.documentElement.style.setProperty('--touch-scale', String(cfg.touchScale || 1));
    document.documentElement.style.setProperty('--touch-opacity', String(cfg.touchOpacity || 0.9));
    // #26 Shader Preset CSS sync
    const sh = cfg.shader || 'cps2';
    document.body.classList.remove('shader-cps2', 'shader-crt', 'shader-synthwave');
    document.body.classList.add('shader-' + sh);
    applyTouchLayoutOffsets();
  }
  applySettingsToDOM();

  function isSubModal(st) {
    return (
      st === 'moves' ||
      st === 'medals' ||
      st === 'stats' ||
      st === 'settings' ||
      st === 'challenges' ||
      st === 'skills' ||
      st === 'charms' ||
      st === 'palette' ||
      st === 'codex' ||
      st === 'modeGrid' ||
      st === 'extrasHub' ||
      st === 'stageSelect' ||
      st === 'profile' ||
      st === 'saveSlots' ||
      st === 'endings' ||
      st === 'runHistory'
    );
  }

  const menuStack = [];
  function openSubModal(nextState) {
    const Wd = R.World;
    if (Wd.state && Wd.state !== nextState) {
      menuStack.push(Wd.state);
      Wd.prevMenuState = Wd.state;
    }
    Wd.state = nextState;
  }

  function closeSubModal() {
    const Wd = R.World;
    if (Wd.state === 'jukebox') R.Audio.stopMusic();
    Wd.remapAction = null;
    let target = menuStack.pop();
    while (target && target === Wd.state) target = menuStack.pop();
    if (!target) {
      target = Wd.prevMenuState && Wd.prevMenuState !== Wd.state ? Wd.prevMenuState : 'title';
    }
    Wd.prevMenuState = menuStack.length ? menuStack[menuStack.length - 1] : 'title';
    Wd.state = target;
    R.Audio.select();
  }

  // #10 & v16 #8 Save Code Export/Import Helpers (zero native dialogs)
  function triggerExportSaveCode() {
    const Wd = R.World;
    if (!R.SaveManager) return;
    if (R.V15 && R.V15.saveSafety && R.V15.saveSafety.openCodeModal) {
      R.V15.saveSafety.openCodeModal('export');
      R.Audio.confirm();
      return;
    }
    const code = R.SaveManager.exportCode();
    if (!code) {
      Wd.saveCodeMsg = 'EXPORT FAILED!';
      Wd.saveCodeMsgT = 2.6;
      return;
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
    } catch (_) {}
    Wd.saveCodeMsg = 'SAVE CODE COPIED (' + code.slice(0, 14) + '...)';
    Wd.saveCodeMsgT = 4.0;
    R.Audio.confirm();
  }

  function triggerImportSaveCode() {
    if (!R.SaveManager) return;
    if (R.V15 && R.V15.saveSafety && R.V15.saveSafety.openCodeModal) {
      R.V15.saveSafety.openCodeModal('import');
      R.Audio.select();
    }
  }

  function triggerExportSaveBackup() {
    const Wd = R.World;
    if (!R.SaveManager || !R.SaveManager.exportBackup) return;
    const backup = R.SaveManager.exportBackup();
    if (!backup) return;
    try {
      const blob = new Blob([backup], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'rook-v16-slot-' + R.SaveManager.getActiveSlot() + '-backup.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      Wd.saveCodeMsg = 'JSON BACKUP EXPORTED';
      Wd.saveCodeMsgT = 3.5;
      R.Audio.confirm();
    } catch (_) {
      Wd.saveCodeMsg = 'BACKUP EXPORT FAILED';
      Wd.saveCodeMsgT = 3.5;
      R.Audio.hurt();
    }
  }

  function triggerImportSaveBackup() {
    if (!R.SaveManager) return;
    if (R.V15 && R.V15.saveSafety && R.V15.saveSafety.openCodeModal) {
      R.V15.saveSafety.openCodeModal('import');
      R.Audio.select();
    }
  }

  // #39 Save clean Photo Mode PNG snap!
  function savePhotoSnap() {
    try {
      if (R.Renderer && R.Renderer.renderPhotoClean) R.Renderer.renderPhotoClean();
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'rook-dino-streets-photo-' + Date.now() + '.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (R.Audio.cameraShutter) R.Audio.cameraShutter();
      if (R.Achievements) {
        const meta = R.Achievements.unlock('photo_pro');
        if (meta) {
          R.World.medalToasts.push({ name: meta.name, desc: meta.desc, color: meta.color, t: 0, life: 3.4 });
        }
      }
      R.Renderer.render();
    } catch (_) {}
  }

  function togglePause() {
    const Wd = R.World;
    if (Wd.shopVanOpen) {
      R.Engine.closeShopVan();
      return;
    }
    if (Wd.photoMode) {
      R.Engine.exitPhotoMode();
      return;
    }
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
      R.Engine.enterPhotoMode();
    } else if (idx === 3) {
      openSubModal('moves');
      R.Audio.confirm();
    } else if (idx === 4) {
      openSubModal('medals');
      R.Audio.confirm();
    } else if (idx === 5) {
      Wd.remapAction = null;
      openSubModal('settings');
      R.Audio.confirm();
    } else if (idx === 6) {
      R.Engine.quitToMenu();
    }
  }

  function isHeroLocked(idx) {
    const h = R.HEROES[idx];
    if (!h) return false;
    if (h.secret && !R.Unlocks.isCyberUnlocked()) return true;
    if (h.secretKai && !(R.Progress && R.Progress.isKaiUnlocked())) return true;
    return false;
  }

  function confirmScreenAction() {
    const Wd = R.World;
    R.Audio.init();
    if (Wd.replayPlay) {
      R.Engine.skipReplay();
      return;
    }
    if (Wd.shopVanOpen) {
      R.Engine.closeShopVan();
      return;
    }
    if (Wd.state === 'continueCountdown') {
      R.Audio.confirm();
      R.Engine.continueGame();
      return;
    }
    const EXTRAS_IDS = ['modeGrid', 'stageSelect', 'challenges', 'skills', 'codex', 'profile', 'runHistory', 'endings', 'medals', 'saveSlots', 'shop', 'customRun'];
    function openExtrasTarget(target) {
      if (target === 'shop') {
        if (R.Engine.openGarageShop) R.Engine.openGarageShop('title');
      } else if (target === 'customRun') {
        if (R.CustomRun) R.CustomRun.open();
      } else {
        openSubModal(target);
      }
      R.Audio.confirm();
    }
    if (Wd.state === 'title') {
      if (((Wd.titleIdle || 0) % 30) >= 14) {
        Wd.titleIdle = 0;
        R.Audio.select();
        return;
      }
      const hubSel = Wd.titleCtaSel != null ? clamp(Wd.titleCtaSel, 0, 3) : 0;
      if (hubSel === 0) {
        Wd.state = 'select';
        R.Audio.confirm();
      } else if (hubSel === 1) {
        Wd.extrasSel = Wd.extrasSel || 0;
        openSubModal('extrasHub');
        R.Audio.confirm();
      } else if (hubSel === 2) {
        if (R.V13 && R.V13.ui && R.V13.ui.open) R.V13.ui.open('sanctuary');
        else openSubModal('extrasHub');
        R.Audio.confirm();
      } else {
        Wd.remapAction = null;
        openSubModal('settings');
        R.Audio.confirm();
      }
    } else if (Wd.state === 'extrasHub') {
      const target = EXTRAS_IDS[clamp(Wd.extrasSel || 0, 0, EXTRAS_IDS.length - 1)] || 'modeGrid';
      openExtrasTarget(target);
    } else if (Wd.state === 'stageSelect') {
      const st = R.STAGES[Wd.stageIdx];
      if (st && st.postgame && !(R.Progress && R.Progress.isStage6Unlocked())) {
        R.Audio.hurt();
        return;
      }
      const aIdx = R.MODES.findIndex((m) => m.id === 'arcade');
      if (aIdx >= 0 && R.MODES[Wd.modeIdx] && R.MODES[Wd.modeIdx].id !== 'timeattack') Wd.modeIdx = aIdx;
      Wd.state = 'select';
      R.Audio.confirm();
    } else if (Wd.state === 'modeGrid') {
      Wd.state = 'select';
      R.Audio.confirm();
    } else if (Wd.state === 'storyMap') {
      if (R.Engine.launchStoryNode) R.Engine.launchStoryNode(Wd.storyNodeIdx || 0);
    } else if (Wd.state === 'chapterIntro') {
      if (R.Engine.advanceChapterIntro) R.Engine.advanceChapterIntro();
    } else if (Wd.state === 'storyDialogue') {
      if (R.Engine.advanceStoryDialog) R.Engine.advanceStoryDialog(false);
    } else if (Wd.state === 'storyChoice') {
      if (R.Engine.pickStoryChoice) R.Engine.pickStoryChoice('a');
    } else if (Wd.state === 'storyArchive') {
      const list = R.StoryCampaign ? R.StoryCampaign.archiveList() : [];
      const item = list[Wd.storyArchiveSel || 0];
      if (item && R.Engine.replayArchiveScene) R.Engine.replayArchiveScene(item.id);
    } else if (Wd.state === 'towerMap') {
      if (R.Engine.enterTowerRoom && Wd.tower) R.Engine.enterTowerRoom(Wd.tower.sel || 0);
    } else if (Wd.state === 'storyIntro' || Wd.state === 'worldMap') {
      R.Engine.skipStoryOrMap();
    } else if (Wd.state === 'clashQte') {
      R.Engine.mashClashQte();
    } else if (Wd.state === 'mutatorDraft' && Wd.mutatorDraft) {
      R.Engine.pickMutator(Wd.mutatorDraft.sel || 0);
    } else if (isSubModal(Wd.state)) {
      closeSubModal();
    } else if (Wd.state === 'select') {
      if (isHeroLocked(Wd.heroIdx)) {
        R.Audio.hurt();
        return;
      }
      // Ensure AI Striker isn't the same hero as player
      if (Wd.strikerIdx === Wd.heroIdx) {
        Wd.strikerIdx = (Wd.heroIdx + 1) % R.HEROES.length;
      }
      const st = R.STAGES[Wd.stageIdx];
      const mode = R.MODES[Wd.modeIdx];
      if ((mode.id === 'arcade' || mode.id === 'timeattack') && st && st.postgame && !(R.Progress && R.Progress.isStage6Unlocked())) {
        R.Audio.hurt();
        return;
      }
      if (R.isSkinUnlocked && !R.isSkinUnlocked(Wd.skinIdx)) {
        Wd.skinIdx = 0;
      }
      R.Audio.confirm();
      R.Engine.startNewGame(Wd.heroIdx, Wd.stageIdx);
    } else if (Wd.state === 'shop') {
      // #3 GARAGE SHOP BUG FIX: Enter buys selected item; only leaves when NEXT STAGE / BACK TO MENU is selected!
      if (Wd.shopSel < R.SHOP_ITEMS.length) {
        R.Engine.buyShopItem(Wd.shopSel);
      } else {
        R.Engine.leaveShop();
      }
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
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.repeat) return;
    keys[e.code] = true;
    R.Audio.init();

    const Wd = R.World;
    Wd.inputDevice = 'keyboard';

    // #6 TITLE ATTRACT CLEAN DISMISS: First key press during Attract returns cleanly to Title Screen!
    if (Wd.state === 'title' && ((Wd.titleIdle || 0) % 30) >= 14) {
      Wd.titleIdle = 0;
      R.Audio.select();
      return;
    }

    // #40 Skip Instant Replay
    if (Wd.replayPlay) {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape' || e.code === 'KeyP' || e.code === 'KeyJ') {
        R.Engine.skipReplay();
      }
      return;
    }

    // #38 Roadside Shop Van Modal Keys
    if (Wd.shopVanOpen) {
      if (e.code === 'Digit1') R.Engine.buyVanItem(0);
      else if (e.code === 'Digit2') R.Engine.buyVanItem(1);
      else if (e.code === 'Digit3') R.Engine.buyVanItem(2);
      else if (e.code === 'Digit4') R.Engine.buyVanItem(3);
      else if (e.code === 'Escape' || e.code === 'KeyE' || e.code === 'Enter') R.Engine.closeShopVan();
      return;
    }

    // #36 Arcade Continue Countdown Screen
    if (Wd.state === 'continueCountdown') {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ') {
        R.Audio.confirm();
        R.Engine.continueGame();
      } else if (e.code === 'Escape') {
        Wd.state = 'gameover';
        Wd.gameOverLock = 0.25;
      }
      return;
    }

    // #39 Photo Mode Controls!
    if (Wd.photoMode) {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        R.Engine.exitPhotoMode();
      } else if (e.code === 'KeyF' || e.code === 'ArrowRight') {
        Wd.photoFilter = ((Wd.photoFilter || 0) + 1) % 5;
        R.Audio.select();
      } else if (e.code === 'KeyG' || e.code === 'ArrowUp') {
        Wd.photoFrame = ((Wd.photoFrame || 0) + 1) % 3;
        R.Audio.select();
      } else if (e.code === 'KeyS' || e.code === 'Enter' || e.code === 'Space') {
        savePhotoSnap();
      } else if (e.code === 'Equal' || e.code === 'NumpadAdd') {
        Wd.photoZoom = Math.min(2.4, (Wd.photoZoom || 1) + 0.1);
      } else if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
        Wd.photoZoom = Math.max(1, (Wd.photoZoom || 1) - 0.1);
      } else if (e.code === 'ArrowLeft') {
        Wd.photoPanX = (Wd.photoPanX || 0) - 16;
      } else if (e.code === 'ArrowRight') {
        Wd.photoPanX = (Wd.photoPanX || 0) + 16;
      } else if (e.code === 'ArrowUp') {
        Wd.photoPanY = (Wd.photoPanY || 0) - 16;
      } else if (e.code === 'ArrowDown') {
        Wd.photoPanY = (Wd.photoPanY || 0) + 16;
      }
      return;
    }

    // #18 Boss Clash QTE Mash!
    if (Wd.state === 'clashQte') {
      if (e.code === 'KeyJ' || e.code === 'KeyZ' || e.code === 'KeyX' || e.code === 'KeyU' || e.code === 'Space' || e.code === 'Enter') {
        R.Engine.mashClashQte();
      }
      return;
    }

    // #36 Mutator Draft Picker!
    if (Wd.state === 'mutatorDraft' && Wd.mutatorDraft) {
      const len = Wd.mutatorDraft.picks.length || 3;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        Wd.mutatorDraft.sel = ((Wd.mutatorDraft.sel || 0) + len - 1) % len;
        R.Audio.select();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        Wd.mutatorDraft.sel = ((Wd.mutatorDraft.sel || 0) + 1) % len;
        R.Audio.select();
      } else if (e.code === 'Digit1') {
        R.Engine.pickMutator(0);
      } else if (e.code === 'Digit2') {
        R.Engine.pickMutator(1);
      } else if (e.code === 'Digit3') {
        R.Engine.pickMutator(2);
      } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ') {
        R.Engine.pickMutator(Wd.mutatorDraft.sel || 0);
      }
      return;
    }

    // #9 Settings Key Remap Capture Mode + Conflict Warning!
    if (Wd.state === 'settings' && Wd.remapAction) {
      if (e.code === 'Escape') {
        Wd.remapAction = null;
        R.Audio.select();
        return;
      }
      const res = R.Settings.setKey(Wd.remapAction, e.code);
      Wd.remapAction = null;
      if (res && res.conflicts && res.conflicts.length > 0) {
        Wd.keyConflictMsg = e.code.replace(/^Key/, '') + ' CLASHES WITH ' + res.conflicts.join(', ').toUpperCase();
        Wd.keyConflictT = 4.2;
        R.Audio.hurt();
      } else {
        Wd.keyConflictMsg = '';
        Wd.keyConflictT = 0;
        R.Audio.confirm();
      }
      return;
    }

    // STORY MODE — Interactive World Map Keys
    if (Wd.state === 'storyMap') {
      const nodes = R.STORY_NODES || [];
      const chs = R.STORY_CHAPTERS || [];
      const len = Math.max(1, nodes.length);
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        Wd.storyNodeIdx = ((Wd.storyNodeIdx || 0) + len - 1) % len;
        Wd.storyMapSel = Wd.storyNodeIdx;
        if (nodes[Wd.storyNodeIdx]) Wd.storyMapChapter = nodes[Wd.storyNodeIdx].chapterIdx;
        R.Audio.select();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        Wd.storyNodeIdx = ((Wd.storyNodeIdx || 0) + 1) % len;
        Wd.storyMapSel = Wd.storyNodeIdx;
        if (nodes[Wd.storyNodeIdx]) Wd.storyMapChapter = nodes[Wd.storyNodeIdx].chapterIdx;
        R.Audio.select();
      } else if (e.code === 'ArrowUp') {
        Wd.storyMapChapter = ((Wd.storyMapChapter || 0) + chs.length - 1) % Math.max(1, chs.length);
        const first = nodes.findIndex((n) => n.chapterIdx === Wd.storyMapChapter);
        if (first >= 0) { Wd.storyNodeIdx = first; Wd.storyMapSel = first; }
        R.Audio.select();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        Wd.storyMapChapter = ((Wd.storyMapChapter || 0) + 1) % Math.max(1, chs.length);
        const first = nodes.findIndex((n) => n.chapterIdx === Wd.storyMapChapter);
        if (first >= 0) { Wd.storyNodeIdx = first; Wd.storyMapSel = first; }
        R.Audio.select();
      } else if (e.code === 'KeyG' || e.code === 'KeyW') {
        if (R.Engine.openGarageShop) R.Engine.openGarageShop('storyMap');
      } else if (e.code === 'KeyL' || e.code === 'KeyC') {
        if (R.Engine.openStoryArchive) R.Engine.openStoryArchive();
      } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ') {
        if (R.Engine.launchStoryNode) R.Engine.launchStoryNode(Wd.storyNodeIdx || 0);
      } else if (e.code === 'Escape' || e.code === 'Backspace') {
        Wd.state = 'select';
        R.Audio.select();
      }
      return;
    }

    if (Wd.state === 'chapterIntro') {
      if (e.code === 'Escape') {
        if (R.Engine.advanceChapterIntro) R.Engine.advanceChapterIntro(true);
      } else if (e.code === 'ArrowLeft' || e.code === 'Backspace' || e.code === 'KeyQ') {
        if (R.Engine.retreatChapterIntro) R.Engine.retreatChapterIntro();
      } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyZ' || e.code === 'ArrowRight') {
        if (R.Engine.advanceChapterIntro) R.Engine.advanceChapterIntro(false);
      }
      return;
    }

    if (Wd.state === 'storyDialogue') {
      if (e.code === 'Escape') {
        if (R.Engine.advanceStoryDialog) R.Engine.advanceStoryDialog(true);
      } else if (e.code === 'ArrowLeft' || e.code === 'Backspace' || e.code === 'KeyQ') {
        if (R.Engine.retreatStoryDialog) R.Engine.retreatStoryDialog();
      } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyZ' || e.code === 'ArrowRight') {
        if (R.Engine.advanceStoryDialog) R.Engine.advanceStoryDialog(false);
      }
      return;
    }

    if (Wd.state === 'storyChoice') {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'Digit1') {
        if (R.Engine.pickStoryChoice) R.Engine.pickStoryChoice('a');
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Digit2' || e.code === 'Enter') {
        if (R.Engine.pickStoryChoice) R.Engine.pickStoryChoice(e.code === 'Enter' ? 'a' : 'b');
      }
      return;
    }

    if (Wd.state === 'storyArchive') {
      const list = R.StoryCampaign ? R.StoryCampaign.archiveList() : [];
      const len = Math.max(1, list.length);
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'ArrowLeft' || e.code === 'KeyA') {
        Wd.storyArchiveSel = ((Wd.storyArchiveSel || 0) + len - 1) % len;
        R.Audio.select();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS' || e.code === 'ArrowRight' || e.code === 'KeyD') {
        Wd.storyArchiveSel = ((Wd.storyArchiveSel || 0) + 1) % len;
        R.Audio.select();
      } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ') {
        const item = list[Wd.storyArchiveSel || 0];
        if (item && R.Engine.replayArchiveScene) R.Engine.replayArchiveScene(item.id);
      } else if (e.code === 'Escape' || e.code === 'Backspace') {
        Wd.state = 'storyMap';
        R.Audio.select();
      }
      return;
    }

    // #18 ROGUELIKE DINO TOWER — Branching Room Picker Keys!
    if (Wd.state === 'towerMap' && Wd.tower) {
      const len = Math.max(1, (Wd.tower.choices || []).length);
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        Wd.tower.sel = ((Wd.tower.sel || 0) + len - 1) % len;
        R.Audio.select();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        Wd.tower.sel = ((Wd.tower.sel || 0) + 1) % len;
        R.Audio.select();
      } else if (e.code === 'Digit1' && len >= 1) {
        if (R.Engine.enterTowerRoom) R.Engine.enterTowerRoom(0);
      } else if (e.code === 'Digit2' && len >= 2) {
        if (R.Engine.enterTowerRoom) R.Engine.enterTowerRoom(1);
      } else if (e.code === 'Digit3' && len >= 3) {
        if (R.Engine.enterTowerRoom) R.Engine.enterTowerRoom(2);
      } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ') {
        if (R.Engine.enterTowerRoom) R.Engine.enterTowerRoom(Wd.tower.sel || 0);
      } else if (e.code === 'Escape') {
        Wd.state = 'select';
        R.Audio.select();
      }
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

    if (Wd.state === 'customRun' && R.CustomRun) {
      const draft = R.CustomRun.draft;
      if (e.code === 'Escape') { Wd.state = 'title'; R.Audio.select(); return; }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { Wd.customSel = ((Wd.customSel || 0) + 13) % 14; R.Audio.select(); return; }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { Wd.customSel = ((Wd.customSel || 0) + 1) % 14; R.Audio.select(); return; }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { Wd.customSel = ((Wd.customSel || 0) + 7) % 14; R.Audio.select(); return; }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { R.CustomRun.savePreset('RUN ' + (R.CustomRun.loadPresets().length + 1)); R.Audio.buy(); return; }
      if (e.code === 'KeyL') {
        const presets = R.CustomRun.loadPresets();
        if (presets.length) {
          draft.presetIdx = ((draft.presetIdx || 0) + 1) % presets.length;
          R.CustomRun.applyPreset(draft.presetIdx);
        }
        R.Audio.confirm();
        return;
      }
      if (e.code === 'KeyB') {
        const bosses = (R.DojoTools && R.DojoTools.bosses) || [];
        if (bosses.length) {
          const cur = bosses[(Wd.customBossSel || 0) % bosses.length];
          const idx = draft.bosses.indexOf(cur.type);
          if (idx >= 0) draft.bosses.splice(idx, 1);
          else draft.bosses.push(cur.type);
          Wd.customBossSel = ((Wd.customBossSel || 0) + 1) % bosses.length;
        }
        R.Audio.select();
        return;
      }
      if (e.code === 'Digit1') { draft.bossesOnly = !draft.bossesOnly; R.Audio.select(); return; }
      if (e.code === 'Digit2') { draft.turbo = !draft.turbo; R.Audio.select(); return; }
      if (e.code === 'Digit3') { draft.ngPlus = !draft.ngPlus; R.Audio.select(); return; }
      if (e.code === 'Digit4') { draft.remix = ((draft.remix || 0) + 1) % 3; R.Audio.select(); return; }
      if (e.code === 'Digit5') { draft.diffIdx = (((draft.diffIdx == null ? 1 : draft.diffIdx) + 1) % R.DIFFICULTIES.length); R.Audio.select(); return; }
      if (e.code === 'Enter' || e.code === 'Space') {
        const i = Wd.customSel || 0;
        const idx = draft.stages.indexOf(i);
        if (idx >= 0) draft.stages.splice(idx, 1);
        else draft.stages.push(i);
        draft.stages.sort((a, b) => a - b);
        R.Audio.select();
        return;
      }
      if (e.code === 'KeyG') { R.CustomRun.start(); return; }
      return;
    }

    if (isSubModal(Wd.state)) {
      if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyP') {
        closeSubModal();
        return;
      }
      if (Wd.state === 'modeGrid') {
        const len = R.MODES.length;
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') { Wd.modeIdx = (Wd.modeIdx + len - 1) % len; R.Audio.select(); }
        else if (e.code === 'ArrowRight' || e.code === 'KeyD') { Wd.modeIdx = (Wd.modeIdx + 1) % len; R.Audio.select(); }
        else if (e.code === 'ArrowUp' || e.code === 'KeyW') { Wd.modeIdx = (Wd.modeIdx + len - 4) % len; R.Audio.select(); }
        else if (e.code === 'ArrowDown' || e.code === 'KeyS') { Wd.modeIdx = (Wd.modeIdx + 4) % len; R.Audio.select(); }
        else if (e.code === 'Enter' || e.code === 'Space') { Wd.state = 'select'; R.Audio.confirm(); }
        return;
      }
      if (Wd.state === 'profile') {
        if (e.code === 'ArrowRight' || e.code === 'KeyD') { if (R.Profile) R.Profile.cycleTitle(); R.Audio.select(); }
        else if (e.code === 'ArrowDown' || e.code === 'KeyS') { if (R.Profile) R.Profile.cycleBadge(); R.Audio.select(); }
        else if (e.code === 'KeyE') { openSubModal('endings'); R.Audio.confirm(); }
        else if (e.code === 'Enter' || e.code === 'Space') { closeSubModal(); }
        return;
      }
      if (Wd.state === 'saveSlots') {
        if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') {
          const sl = Number(e.code.replace('Digit', ''));
          if (R.SaveManager) R.SaveManager.switchSlot(sl);
          Wd.leaderboard = R.Leaderboard.load();
          applyTouchLayoutOffsets();
          Wd.saveCodeMsg = 'SWITCHED TO SAVE SLOT ' + sl;
          Wd.saveCodeMsgT = 3.0;
          R.Audio.confirm();
        } else if (e.code === 'KeyE') {
          triggerExportSaveCode();
        } else if (e.code === 'KeyB' && e.shiftKey) {
          triggerExportSaveBackup();
        } else if (e.code === 'KeyI' && e.shiftKey) {
          triggerImportSaveBackup();
        } else if (e.code === 'KeyI') {
          triggerImportSaveCode();
        } else if (e.code === 'Enter') {
          closeSubModal();
        }
        return;
      }
      if (Wd.state === 'endings') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') { Wd.endingSel = ((Wd.endingSel || 0) + R.HEROES.length - 1) % R.HEROES.length; R.Audio.select(); }
        else if (e.code === 'ArrowRight' || e.code === 'KeyD') { Wd.endingSel = ((Wd.endingSel || 0) + 1) % R.HEROES.length; R.Audio.select(); }
        else if (e.code === 'KeyI') {
          if (R.Engine.replayHeroIntro) R.Engine.replayHeroIntro(Wd.endingSel || 0);
        }
        else if (e.code === 'Enter' || e.code === 'Space') { closeSubModal(); }
        return;
      }
      if (Wd.state === 'medals') {
        const pages = Math.max(1, Math.ceil((R.ACHIEVEMENT_LIST ? R.ACHIEVEMENT_LIST.length : 8) / 8));
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          Wd.achPage = ((Wd.achPage || 0) + pages - 1) % pages;
          R.Audio.select();
          return;
        }
        if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          Wd.achPage = ((Wd.achPage || 0) + 1) % pages;
          R.Audio.select();
          return;
        }
        if (e.code === 'Enter' || e.code === 'Space') {
          closeSubModal();
          return;
        }
        return;
      }
      if (Wd.state === 'skills') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          Wd.skillSel = ((Wd.skillSel || 0) + 3) % 4;
          R.Audio.select();
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          Wd.skillSel = ((Wd.skillSel || 0) + 1) % 4;
          R.Audio.select();
        } else if (e.code === 'Tab' || e.code === 'KeyQ') {
          e.preventDefault();
          Wd.heroIdx = (Wd.heroIdx + 1) % R.HEROES.length;
          R.Audio.select();
        } else if (e.code === 'Enter' || e.code === 'Space') {
          const hero = R.HEROES[Wd.heroIdx] || R.HEROES[0];
          const sk = R.SKILL_DEFS[Wd.skillSel || 0];
          if (sk && R.SkillTree.upgrade(hero.id, sk.id)) R.Audio.buy();
          else R.Audio.hurt();
        } else if (e.code === 'KeyR') {
          const hero = R.HEROES[Wd.heroIdx] || R.HEROES[0];
          if (!Wd.skillRespecConfirm) {
            Wd.skillRespecConfirm = true;
            R.Audio.select();
          } else {
            const refund = R.SkillTree.respec(hero.id);
            Wd.skillRespecConfirm = false;
            R.Audio.buy();
            Wd.shopMsg = 'REFUNDED ' + refund + ' SP';
          }
        }
        return;
      }
      if (Wd.state === 'charms') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') Wd.charmSel = ((Wd.charmSel || 0) + 7) % 8;
        else if (e.code === 'ArrowRight' || e.code === 'KeyD') Wd.charmSel = ((Wd.charmSel || 0) + 1) % 8;
        else if (e.code === 'Enter' || e.code === 'Space') {
          const ch = R.CHARMS[Wd.charmSel || 0];
          if (ch) { R.CharmLoadout.toggle(ch.id); R.Audio.confirm(); }
        }
        return;
      }
      if (Wd.state === 'codex') {
        if (e.code === 'Tab' || e.code === 'KeyQ') {
          e.preventDefault();
          Wd.codexTab = Wd.codexTab ? 0 : 1;
          Wd.codexSel = 0;
          R.Audio.select();
        } else if (e.code === 'ArrowDown' || e.code === 'ArrowRight') {
          const maxL = Wd.codexTab ? R.DINO_CODEX.length : R.LORE_CARDS.length;
          Wd.codexSel = ((Wd.codexSel || 0) + 1) % maxL;
          R.Audio.select();
        } else if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') {
          const maxL = Wd.codexTab ? R.DINO_CODEX.length : R.LORE_CARDS.length;
          Wd.codexSel = ((Wd.codexSel || 0) + maxL - 1) % maxL;
          R.Audio.select();
        }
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
        const optCount = 20;
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          Wd.settingsSel = ((Wd.settingsSel || 0) + optCount - 1) % optCount;
          R.Audio.select();
          return;
        }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          Wd.settingsSel = ((Wd.settingsSel || 0) + 1) % optCount;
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
          } else if (row === 5) {
            const qList = ['auto', 'high', 'balanced', 'low'];
            const qi = Math.max(0, qList.indexOf(cfg.lowQuality || 'auto'));
            const nextQ = qList[(qi + stepDir + qList.length) % qList.length];
            R.Settings.set('lowQuality', nextQ);
            R.Settings.set('showFps', nextQ !== 'auto' ? true : !cfg.showFps);
            if (R.V14 && R.V14.perf) R.V14.perf.setMode(nextQ);
          } else if (row === 6) {
            R.Settings.set('colorblind', !cfg.colorblind);
          } else if (row === 7) {
            if (R.VoicePacks) R.VoicePacks.cycle();
            if (R.Audio.announcerCall) R.Audio.announcerCall('combo');
          } else if (row === 8) {
            R.Settings.set('cameraZoom', cfg.cameraZoom === false);
          } else if (row === 9) {
            const shList = (R.SHADERS || [{ id: 'cps2' }, { id: 'crt' }, { id: 'synthwave' }]).map((s) => s.id);
            const si = Math.max(0, shList.indexOf(cfg.shader || 'cps2'));
            R.Settings.set('shader', shList[(si + stepDir + shList.length) % shList.length]);
          } else if (row === 10) {
            R.Settings.set('tacticalTips', cfg.tacticalTips === false);
          } else if (row === 11) {
            R.Settings.set('haptics', cfg.haptics === false);
          } else if (row === 12) {
            R.Settings.set('wakeLock', cfg.wakeLock === false);
          } else if (row === 13) {
            R.Settings.set('leftHanded', !cfg.leftHanded);
          } else if (row === 14) {
            R.Settings.set('gameSpeed', cfg.gameSpeed === 0.75 ? 1 : 0.75);
          } else if (row === 15) {
            const scales = [1.0, 1.15, 1.3];
            const idx = Math.max(0, scales.indexOf(cfg.textScale || 1));
            R.Settings.set('textScale', scales[(idx + stepDir + scales.length) % scales.length]);
          } else if (row === 16) {
            R.Settings.set('toggleBlock', !cfg.toggleBlock);
          } else if (row === 17) {
            R.Settings.set('soundCaptions', !cfg.soundCaptions);
          } else if (row === 18) {
            const nextD = ((Wd.diffIdx || 0) + stepDir + R.DIFFICULTIES.length) % R.DIFFICULTIES.length;
            if (R.setDifficulty) R.setDifficulty(nextD);
            else Wd.diffIdx = nextD;
          } else if (row === 19 && (e.code === 'Enter' || e.code === 'Space')) {
            if (R.Engine && R.Engine.startTutorial) R.Engine.startTutorial();
            return;
          }
          applySettingsToDOM();
          R.Audio.select();
          return;
        }
        return;
      }
      if ((Wd.state === 'moves' || Wd.state === 'stats' || Wd.state === 'challenges' || Wd.state === 'palette' || Wd.state === 'runHistory') && (e.code === 'Enter' || e.code === 'Space')) {
        closeSubModal();
        return;
      }
      return;
    }

    if (Wd.state === 'paused') {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        Wd.pauseSel = ((Wd.pauseSel || 0) + 6) % 7;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        Wd.pauseSel = ((Wd.pauseSel || 0) + 1) % 7;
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

    // #3 GARAGE SHOP BUG FIX: Enter buys selected item (0..4) instead of jumping to route map; NEXT STAGE > (index 5) or ESC leaves!
    if (Wd.state === 'shop') {
      const slotCount = R.SHOP_ITEMS.length + 1; // 0..4 items, 5 = NEXT STAGE >
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        Wd.shopSel = (Wd.shopSel + slotCount - 1) % slotCount;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        Wd.shopSel = (Wd.shopSel + 1) % slotCount;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        Wd.shopSel = R.SHOP_ITEMS.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (Wd.shopSel >= R.SHOP_ITEMS.length) Wd.shopSel = 0;
        R.Audio.select();
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyZ' || e.code === 'KeyX') {
        if (Wd.shopSel < R.SHOP_ITEMS.length) {
          R.Engine.buyShopItem(Wd.shopSel);
        } else {
          R.Engine.leaveShop();
        }
        return;
      }
      if (e.code === 'Escape') {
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

    // Select screen M hotkey opens Mode Grid before global M mute
    if (Wd.state === 'select' && e.code === 'KeyM') {
      Wd.prevMenuState = 'select';
      Wd.state = 'modeGrid';
      R.Audio.confirm();
      return;
    }
    if (Wd.state === 'title' && e.code === 'KeyM') {
      openSubModal('moves');
      R.Audio.confirm();
      return;
    }
    if (Wd.state === 'title' && e.code === 'KeyP') {
      openSubModal('palette');
      R.Audio.confirm();
      return;
    }

    if (e.code === 'KeyM') {
      toggleMuteUI();
      return;
    }
    if (e.code === 'KeyC') {
      if (Wd.state === 'title' && R.CustomRun) { R.CustomRun.open(); return; }
      toggleCrtUI();
      return;
    }
    if (e.code === 'KeyF') {
      if (Wd.state === 'title' && R.SuspendRun && R.SuspendRun.load()) { R.SuspendRun.resume(); R.Audio.confirm(); return; }
      toggleFullscreen(false);
      return;
    }
    if (Wd.state === 'select' && e.code === 'Escape') {
      Wd.state = 'title';
      Wd.titleIdle = 0;
      R.Audio.select();
      return;
    }
    if (e.code === 'KeyP' || e.code === 'Escape') {
      togglePause();
      return;
    }

    if (Wd.state === 'select') {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        Wd.heroIdx = (Wd.heroIdx + R.HEROES.length - 1) % R.HEROES.length;
        if (Wd.strikerIdx === Wd.heroIdx) Wd.strikerIdx = (Wd.heroIdx + 1) % R.HEROES.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        Wd.heroIdx = (Wd.heroIdx + 1) % R.HEROES.length;
        if (Wd.strikerIdx === Wd.heroIdx) Wd.strikerIdx = (Wd.heroIdx + 1) % R.HEROES.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'KeyG') {
        if (R.Engine.openGarageShop) R.Engine.openGarageShop('select');
        return;
      }
      if (e.code === 'KeyQ' || e.code === 'Tab') {
        e.preventDefault();
        Wd.modeIdx = (Wd.modeIdx + 1) % R.MODES.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'KeyE') {
        const nextD = (Wd.diffIdx + 1) % R.DIFFICULTIES.length;
        if (R.setDifficulty) R.setDifficulty(nextD);
        else Wd.diffIdx = nextD;
        R.Audio.select();
        return;
      }
      if (e.code === 'KeyT') {
        // #21 Hyper Turbo 1.5x mutator toggle!
        Wd.turbo15x = !Wd.turbo15x;
        R.Audio.select();
        return;
      }
      if (e.code === 'KeyS') {
        // #8 Cycle inactive AI Striker hero!
        let next = ((Wd.strikerIdx || 0) + 1) % R.HEROES.length;
        if (next === Wd.heroIdx) next = (next + 1) % R.HEROES.length;
        Wd.strikerIdx = next;
        R.Audio.select();
        return;
      }
      if (e.code === 'KeyV') {
        Wd.skinIdx = (Wd.skinIdx + 1) % (R.SKIN_PRESETS ? R.SKIN_PRESETS.length : 1);
        R.Audio.select();
        return;
      }
      if (e.code === 'KeyN' && R.Progress && R.Progress.hasClearedGame()) {
        Wd.ngPlus = !Wd.ngPlus;
        R.Audio.select();
        return;
      }
      if (e.code === 'KeyX' && R.Progress && R.Progress.hasClearedGame()) {
        Wd.stageRemixIdx = ((Wd.stageRemixIdx || 0) + 1) % 3;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        Wd.stageIdx = (Wd.stageIdx + R.STAGES.length - 1) % R.STAGES.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowDown') {
        Wd.stageIdx = (Wd.stageIdx + 1) % R.STAGES.length;
        R.Audio.select();
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyZ') {
        confirmScreenAction();
        return;
      }
    }

    if (Wd.state === 'extrasHub') {
      const cur = Wd.extrasSel || 0;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { Wd.extrasSel = (cur + 1) % 12; R.Audio.select(); return; }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { Wd.extrasSel = (cur + 11) % 12; R.Audio.select(); return; }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { Wd.extrasSel = (cur + 4) % 12; R.Audio.select(); return; }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { Wd.extrasSel = (cur + 8) % 12; R.Audio.select(); return; }
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ') { confirmScreenAction(); return; }
      if (e.code === 'Escape' || e.code === 'Backspace') { closeSubModal(); return; }
      return;
    }

    if (Wd.state === 'stageSelect') {
      const n = R.STAGES.length;
      const cur = Wd.stageIdx || 0;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { Wd.stageIdx = (cur + 1) % n; R.Audio.select(); return; }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { Wd.stageIdx = (cur + n - 1) % n; R.Audio.select(); return; }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { Wd.stageIdx = Math.min(n - 1, cur + 6); R.Audio.select(); return; }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { Wd.stageIdx = Math.max(0, cur - 6); R.Audio.select(); return; }
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyJ') { confirmScreenAction(); return; }
      if (e.code === 'Escape' || e.code === 'Backspace') { closeSubModal(); return; }
      return;
    }

    if (Wd.state === 'title') {
      Wd.titleIdle = 0;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        Wd.titleCtaSel = ((Wd.titleCtaSel != null ? Wd.titleCtaSel : 0) + 3) % 4;
        R.Audio.select();
        return;
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        Wd.titleCtaSel = ((Wd.titleCtaSel != null ? Wd.titleCtaSel : 0) + 1) % 4;
        R.Audio.select();
        return;
      }
      if (e.code === 'KeyW') {
        if (R.Engine.openGarageShop) R.Engine.openGarageShop('title');
        return;
      }
      if (e.code === 'KeyH') {
        if (R.V13 && R.V13.ui && R.V13.ui.open) R.V13.ui.open('sanctuary');
        else openSubModal('moves');
        R.Audio.confirm();
        return;
      }
      if (e.code === 'KeyB') { openSubModal('medals'); R.Audio.confirm(); return; }
      if (e.code === 'KeyI' || e.code === 'KeyS') { openSubModal('stageSelect'); R.Audio.confirm(); return; }
      if (e.code === 'KeyO') { Wd.remapAction = null; openSubModal('settings'); R.Audio.confirm(); return; }
      if (e.code === 'KeyG') { openSubModal('challenges'); R.Audio.confirm(); return; }
      if (e.code === 'KeyK') { openSubModal('skills'); R.Audio.confirm(); return; }
      if (e.code === 'KeyV') { openSubModal('modeGrid'); R.Audio.confirm(); return; }
      if (e.code === 'KeyL') { openSubModal('codex'); R.Audio.confirm(); return; }
      if (e.code === 'KeyN') { openSubModal('profile'); R.Audio.confirm(); return; }
      if (e.code === 'KeyE') { openSubModal('saveSlots'); R.Audio.confirm(); return; }
      if (e.code === 'KeyR') { openSubModal('runHistory'); R.Audio.confirm(); return; }
      if (e.code === 'KeyX') { openSubModal('extrasHub'); R.Audio.confirm(); return; }
      if (e.code === 'KeyC' && R.CustomRun) { R.CustomRun.open(); return; }
      if (e.code === 'KeyF' && R.SuspendRun && R.SuspendRun.load()) { R.SuspendRun.resume(); R.Audio.confirm(); return; }
      if (e.code === 'KeyY') {
        const sIdx = R.MODES.findIndex((m) => m.id === 'story');
        if (sIdx >= 0) Wd.modeIdx = sIdx;
        Wd.state = 'select';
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

    // #47 Skip Tutorial hotkey
    if (Wd.state === 'playing' && e.code === 'Backspace' && Wd.tutorial && !Wd.tutorial.finished) {
      R.Engine.skipTutorial();
      return;
    }

    // Training Dojo quick spawn & #48 Hitbox/Frame-Data toggle hotkeys!
    if (Wd.state === 'playing' && R.MODES[Wd.modeIdx] && R.MODES[Wd.modeIdx].id === 'dojo') {
      if (e.code === 'Digit1') { R.Engine.dojoSpawn('weapon'); return; }
      if (e.code === 'Digit2') { R.Engine.dojoSpawn('raptor'); return; }
      if (e.code === 'Digit3') { R.Engine.dojoSpawn('enemy'); return; }
      if (e.code === 'Digit4' && R.DojoTools) { R.DojoTools.startTrial(); return; }
      if (e.code === 'Digit5' && R.DojoTools) { R.DojoTools.cycleBoss(); return; }
      if (e.code === 'Digit6' && R.DojoTools) { R.DojoTools.cycleDummy(); return; }
      if (e.code === 'Digit7' && R.DojoTools) { R.DojoTools.toggleInputDisplay(); return; }
      if (e.code === 'KeyH') { R.Engine.toggleDojoHitboxes(); return; }
    }

    // Gameplay combat triggers (v9.0.0 custom keybinds + Command Normals, AI Striker, Wake-Up Tech!)
    const kb = (R.Settings && R.Settings.data && R.Settings.data.keys) || {};
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') queued.tapDir = -1;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') queued.tapDir = 1;
    if (e.code === (kb.attack || 'KeyJ') || e.code === 'KeyZ' || e.code === 'KeyX') queued.attack = true;
    if (e.code === (kb.heavy || 'KeyU')) queued.heavy = true;
    if (e.code === (kb.jump || 'Space') || e.code === 'KeyK') queued.jump = true;
    if (e.code === (kb.special || 'KeyL')) queued.special = true;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') queued.dash = true;
    if (e.code === (kb.rage || 'KeyR')) queued.rage = true;
    if (e.code === (kb.taunt || 'KeyT')) queued.taunt = true;
    if (e.code === (kb.striker || 'KeyB')) queued.striker = true;
    if (e.code === 'KeyV') queued.stance = true;
    if (e.code === 'Tab') queued.lockSwitch = true;
    if (e.code === (kb.action || 'KeyE')) {
      if (
        Wd.player &&
        Wd.player.rage >= 100 &&
        Wd.player.rageT <= 0 &&
        !Wd.player.weapon &&
        !Wd.player.carrying &&
        !Wd.player.mountedRaptor &&
        !(Wd.finishPrompt && Wd.finishPrompt.enemy) &&
        !(Wd.shopVan && Wd.shopVan.active && Math.hypot(Wd.shopVan.x - Wd.player.x, Wd.shopVan.z - Wd.player.z) < 120)
      ) {
        queued.rage = true;
      } else {
        queued.lift = true;
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  window.addEventListener('blur', () => {
    clearInputs();
    if (R.World.state === 'playing' && !R.World.photoMode) togglePause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearInputs();
      if (R.SuspendRun) R.SuspendRun.save();
      if (R.World.state === 'playing' && !R.World.photoMode) togglePause();
    }
  });
  window.addEventListener('pagehide', () => {
    if (R.SuspendRun) R.SuspendRun.save();
  });

  // Canvas pointer click/tap: handles ALL v7.0.0 screens!
  canvas.addEventListener('pointermove', (e) => {
    const Wd = R.World;
    if (!Wd.photoMode || !Wd.photoDrag) return;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * W;
    const cy = ((e.clientY - rect.top) / rect.height) * H;
    Wd.photoPanX = Wd.photoDrag.panX + (cx - Wd.photoDrag.x);
    Wd.photoPanY = Wd.photoDrag.panY + (cy - Wd.photoDrag.y);
  });
  canvas.addEventListener('pointerup', () => {
    if (R.World) R.World.photoDrag = null;
  });
  canvas.addEventListener('wheel', (e) => {
    if (!R.World.photoMode) return;
    e.preventDefault();
    R.World.photoZoom = Math.max(1, Math.min(2.4, (R.World.photoZoom || 1) + (e.deltaY < 0 ? 0.08 : -0.08)));
  }, { passive: false });
  let pinchStart = 0;
  canvas.addEventListener('touchstart', (e) => {
    if (R.World) R.World.inputDevice = 'touch';
    if (!R.World.photoMode || e.touches.length !== 2) return;
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    pinchStart = Math.hypot(dx, dy);
  }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (!R.World.photoMode || e.touches.length !== 2 || !pinchStart) return;
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    const dist = Math.hypot(dx, dy);
    R.World.photoZoom = Math.max(1, Math.min(2.4, (R.World.photoZoom || 1) * (dist / pinchStart)));
    pinchStart = dist;
  }, { passive: true });

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    R.Audio.init();
    const Wd = R.World;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * W;
    const cy = ((e.clientY - rect.top) / rect.height) * H;

    if (Wd.replayPlay) {
      haptic(8);
      R.Engine.skipReplay();
      return;
    }

    if (Wd.state === 'playing' && Wd.tutorial && !Wd.tutorial.finished && Wd._tutSkipRect) {
      const sr = Wd._tutSkipRect;
      if (cx >= sr.x - 8 && cx <= sr.x + sr.w + 8 && cy >= sr.y - 8 && cy <= sr.y + sr.h + 8) {
        haptic(8);
        if (R.Engine && R.Engine.skipTutorial) R.Engine.skipTutorial();
        return;
      }
    }

    if (Wd.state === 'playing' && R.MODES[Wd.modeIdx] && R.MODES[Wd.modeIdx].id === 'dojo' && cy >= 500 && R.DojoTools) {
      haptic(8);
      if (cx < 240) R.DojoTools.startTrial();
      else if (cx < 480) R.DojoTools.cycleBoss();
      else if (cx < 720) R.DojoTools.cycleDummy();
      else R.DojoTools.toggleInputDisplay();
      return;
    }

    // #38 Roadside Shop Van Modal clicks
    if (Wd.shopVanOpen && Wd.shopVan) {
      if (cy >= 376 && cy <= 424 && cx >= W / 2 - 110 && cx <= W / 2 + 110) {
        haptic(8);
        R.Engine.closeShopVan();
        return;
      }
      if (cy >= 176 && cy <= 368) {
        const vanItems = (Wd.shopVan.items && Wd.shopVan.items.length ? Wd.shopVan.items : R.VAN_ITEMS) || [];
        const vanCount = Math.max(1, vanItems.length);
        const vanGap = vanCount > 3 ? 8 : 16;
        const vanCardW = Math.min(vanCount > 3 ? 168 : 212, Math.floor((W - 248 - vanGap * (vanCount - 1)) / vanCount));
        const vanStart = (W - (vanCardW * vanCount + vanGap * (vanCount - 1))) / 2;
        for (let i = 0; i < vanCount; i++) {
          const bx = vanStart + i * (vanCardW + vanGap);
          if (cx >= bx && cx <= bx + vanCardW) {
            haptic(12);
            R.Engine.buyVanItem(i);
            return;
          }
        }
      }
      return;
    }

    // #36 Arcade Continue Countdown click
    if (Wd.state === 'continueCountdown') {
      haptic(14);
      R.Audio.confirm();
      R.Engine.continueGame();
      return;
    }

    if (Wd.photoMode) {
      haptic(8);
      Wd.photoDrag = { x: cx, y: cy, panX: Wd.photoPanX || 0, panY: Wd.photoPanY || 0 };
      if (cy >= H - 52) {
        if (cx < W * 0.35) { Wd.photoFilter = ((Wd.photoFilter || 0) + 1) % 5; R.Audio.select(); }
        else if (cx < W * 0.65) { Wd.photoFrame = ((Wd.photoFrame || 0) + 1) % 3; R.Audio.select(); }
        else if (cx < W * 0.85) savePhotoSnap();
        else R.Engine.exitPhotoMode();
      } else {
        Wd.photoFilter = ((Wd.photoFilter || 0) + 1) % 5;
        R.Audio.select();
      }
      return;
    }

    if (Wd.state === 'clashQte') {
      haptic(14);
      R.Engine.mashClashQte();
      return;
    }

    if (Wd.state === 'mutatorDraft' && Wd.mutatorDraft) {
      const cardW = 264;
      const gap = 22;
      const startX = (W - (cardW * 3 + gap * 2)) / 2;
      if (cy >= 136 && cy <= 394) {
        for (let i = 0; i < Wd.mutatorDraft.picks.length; i++) {
          const x0 = startX + i * (cardW + gap);
          if (cx >= x0 && cx <= x0 + cardW) {
            haptic(14);
            R.Engine.pickMutator(i);
            return;
          }
        }
      }
      return;
    }

    if (Wd.state === 'storyIntro' || Wd.state === 'worldMap') {
      haptic(10);
      R.Engine.skipStoryOrMap();
      return;
    }

    // STORY MODE — Interactive World Map clicks!
    if (Wd.state === 'storyMap') {
      if (cy >= 78 && cy <= 138) {
        const chs = R.STORY_CHAPTERS || [];
        for (let i = 0; i < chs.length; i++) {
          const col = i % 4;
          const row = Math.floor(i / 4);
          const tx = 28 + col * 230;
          const ty = 78 + row * 32;
          if (cx >= tx && cx <= tx + 220 && cy >= ty && cy <= ty + 28) {
            haptic(10);
            Wd.storyMapChapter = i;
            const first = (R.STORY_NODES || []).findIndex((n) => n.chapterIdx === i);
            if (first >= 0) { Wd.storyNodeIdx = first; Wd.storyMapSel = first; }
            R.Audio.select();
            return;
          }
        }
      }
      if (cy >= 464 && cy <= 516) {
        if (cx >= 40 && cx <= 190) {
          haptic(12);
          if (R.Engine.openStoryArchive) R.Engine.openStoryArchive();
          return;
        }
        if (cx >= 206 && cx <= 326) {
          haptic(12);
          if (R.Engine.openGarageShop) R.Engine.openGarageShop('storyMap');
          return;
        }
        if (cx >= 342 && cx <= 502) {
          haptic(12);
          if (R.Engine.launchStoryNode) R.Engine.launchStoryNode(Wd.storyNodeIdx || 0);
          return;
        }
        if (cx >= 518 && cx <= 638) {
          haptic(10);
          Wd.state = 'select';
          R.Audio.select();
          return;
        }
      }
      const nodes = R.STORY_NODES || [];
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.chapterIdx !== (Wd.storyMapChapter || 0)) continue;
        const nx = n._mx != null ? n._mx : n.x;
        const ny = n._my != null ? n._my : n.y;
        if (nx == null || ny == null) continue;
        if (Math.hypot(cx - nx, cy - ny) <= 32) {
          haptic(10);
          if (Wd.storyNodeIdx === i) {
            if (R.Engine.launchStoryNode) R.Engine.launchStoryNode(i);
          } else {
            Wd.storyNodeIdx = i;
            Wd.storyMapSel = i;
            R.Audio.select();
          }
          return;
        }
      }
      return;
    }

    if (Wd.state === 'chapterIntro') {
      haptic(10);
      if (cy >= 388 && cy <= 436) {
        if (cx >= 88 && cx <= 288) {
          if (R.Engine.retreatChapterIntro) R.Engine.retreatChapterIntro();
          return;
        }
        if (cx >= 532 && cx <= 732) {
          if (R.Engine.advanceChapterIntro) R.Engine.advanceChapterIntro(true);
          return;
        }
      }
      if (R.Engine.advanceChapterIntro) R.Engine.advanceChapterIntro();
      return;
    }

    if (Wd.state === 'storyDialogue') {
      haptic(10);
      if (cy >= 430 && cy <= 480) {
        if (cx >= 64 && cx <= 264) {
          if (R.Engine.retreatStoryDialog) R.Engine.retreatStoryDialog();
          return;
        }
        if (cx >= 536 && cx <= 756) {
          if (R.Engine.advanceStoryDialog) R.Engine.advanceStoryDialog(true);
          return;
        }
      }
      if (R.Engine.advanceStoryDialog) R.Engine.advanceStoryDialog(false);
      return;
    }

    if (Wd.state === 'storyChoice') {
      haptic(12);
      if (cx >= 80 && cx <= 460 && cy >= 190 && cy <= 370) {
        if (R.Engine.pickStoryChoice) R.Engine.pickStoryChoice('a');
      } else if (cx >= 500 && cx <= 880 && cy >= 190 && cy <= 370) {
        if (R.Engine.pickStoryChoice) R.Engine.pickStoryChoice('b');
      }
      return;
    }

    if (Wd.state === 'storyArchive') {
      haptic(10);
      const list = R.StoryCampaign ? R.StoryCampaign.archiveList() : [];
      if (cy >= 478 && cy <= 516) {
        if (cx >= 56 && cx <= 216) {
          Wd.storyArchiveSel = Math.max(0, (Wd.storyArchiveSel || 0) - 8);
          R.Audio.select();
          return;
        }
        if (cx >= 744 && cx <= 904) {
          Wd.storyArchiveSel = Math.min(Math.max(0, list.length - 1), (Wd.storyArchiveSel || 0) + 8);
          R.Audio.select();
          return;
        }
        if (cx >= 400 && cx <= 560) {
          Wd.state = 'storyMap';
          R.Audio.select();
          return;
        }
      }
      const sel = Wd.storyArchiveSel || 0;
      const page = Math.floor(sel / 8);
      for (let i = 0; i < 8; i++) {
        const y = 100 + i * 42;
        if (cy >= y && cy <= y + 38 && cx >= 56 && cx <= W - 56) {
          const idx = page * 8 + i;
          if (list[idx]) {
            if (Wd.storyArchiveSel === idx && R.Engine.replayArchiveScene) R.Engine.replayArchiveScene(list[idx].id);
            else { Wd.storyArchiveSel = idx; R.Audio.select(); }
          }
          return;
        }
      }
      return;
    }

    // #18 ROGUELIKE DINO TOWER — Room Card clicks!
    if (Wd.state === 'towerMap' && Wd.tower) {
      if (cy >= 452 && cy <= 496 && cx >= W / 2 - 104 && cx <= W / 2 + 104) {
        haptic(10);
        Wd.state = 'select';
        R.Audio.select();
        return;
      }
      const choices = Wd.tower.choices || [];
      const cardW = 248;
      const gap = 22;
      const startX = (W - (cardW * choices.length + gap * Math.max(0, choices.length - 1))) / 2;
      if (cy >= 148 && cy <= 406) {
        for (let i = 0; i < choices.length; i++) {
          const bx = startX + i * (cardW + gap);
          if (cx >= bx && cx <= bx + cardW) {
            haptic(12);
            if (Wd.tower.sel === i) {
              if (R.Engine.enterTowerRoom) R.Engine.enterTowerRoom(i);
            } else {
              Wd.tower.sel = i;
              R.Audio.select();
            }
            return;
          }
        }
      }
      return;
    }

    if (Wd.state === 'extrasHub') {
      const EXTRAS_IDS = ['modeGrid', 'stageSelect', 'challenges', 'skills', 'codex', 'profile', 'runHistory', 'endings', 'medals', 'saveSlots', 'shop', 'customRun'];
      if (cy >= 480 && cy <= 526 && cx >= W / 2 - 144 && cx <= W / 2 + 144) {
        haptic(8);
        closeSubModal();
        return;
      }
      for (let i = 0; i < EXTRAS_IDS.length; i++) {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const x = 28 + col * 230;
        const y = 84 + row * 128;
        if (cx >= x && cx <= x + 218 && cy >= y && cy <= y + 114) {
          haptic(10);
          Wd.extrasSel = i;
          const target = EXTRAS_IDS[i];
          if (target === 'shop') {
            if (R.Engine.openGarageShop) R.Engine.openGarageShop('title');
          } else if (target === 'customRun') {
            if (R.CustomRun) R.CustomRun.open();
          } else {
            openSubModal(target);
          }
          R.Audio.confirm();
          return;
        }
      }
      return;
    }

    if (Wd.state === 'stageSelect') {
      const cols = 6, cw = 148, ch = 128, gapX = 8, gapY = 8, startX = 16, startY = 66;
      // Back card at slot #18 (col 5, row 2)
      const bx = startX + 5 * (cw + gapX);
      const by = startY + 2 * (ch + gapY);
      if (cx >= bx && cx <= bx + cw && cy >= by && cy <= by + ch) {
        haptic(8);
        closeSubModal();
        return;
      }
      for (let i = 0; i < R.STAGES.length; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = startX + col * (cw + gapX);
        const y = startY + row * (ch + gapY);
        if (cx >= x && cx <= x + cw && cy >= y && cy <= y + ch) {
          const st = R.STAGES[i];
          if (st && st.postgame && !(R.Progress && R.Progress.isStage6Unlocked())) {
            R.Audio.hurt();
            return;
          }
          haptic(12);
          Wd.stageIdx = i;
          const aIdx = R.MODES.findIndex((m) => m.id === 'arcade');
          if (aIdx >= 0 && R.MODES[Wd.modeIdx] && R.MODES[Wd.modeIdx].id !== 'timeattack') Wd.modeIdx = aIdx;
          Wd.state = 'select';
          R.Audio.confirm();
          return;
        }
      }
      return;
    }

    if (Wd.state === 'title') {
      // #6 TITLE ATTRACT CLEAN DISMISS: First click during Attract returns cleanly to Title Screen!
      if (((Wd.titleIdle || 0) % 30) >= 14) {
        Wd.titleIdle = 0;
        R.Audio.select();
        haptic(8);
        return;
      }
      Wd.titleIdle = 0;
      // v17.0.0 #13 4 Clean Arcade Hubs: PLAY | EXTRAS | CITY HUB | SETTINGS
      if (cy >= 372 && cy <= 440) {
        const hubBounds = [[26, 242], [256, 472], [486, 702], [716, 934]];
        for (let i = 0; i < 4; i++) {
          if (cx >= hubBounds[i][0] && cx <= hubBounds[i][1]) {
            haptic(12);
            Wd.titleCtaSel = i;
            confirmScreenAction();
            return;
          }
        }
      }
      // Secondary quick-bar: Story Campaign | Stage Select (17) | Resume Run / Garage Shop
      if (cy >= 444 && cy <= 486) {
        if (cx >= 26 && cx <= 318) {
          haptic(12);
          const sIdx = R.MODES.findIndex((m) => m.id === 'story');
          if (sIdx >= 0) Wd.modeIdx = sIdx;
          Wd.state = 'select';
          R.Audio.confirm();
          return;
        }
        if (cx >= 332 && cx <= 626) {
          haptic(10);
          openSubModal('stageSelect');
          R.Audio.confirm();
          return;
        }
        if (cx >= 640 && cx <= 934) {
          haptic(10);
          if (R.SuspendRun && R.SuspendRun.load()) R.SuspendRun.resume();
          else if (R.Engine.openGarageShop) R.Engine.openGarageShop('title');
          return;
        }
      }
      haptic(10);
      confirmScreenAction();
      return;
    }

    if (Wd.state === 'customRun' && R.CustomRun) {
      const draft = R.CustomRun.draft;
      R.STAGES.forEach((st, i) => {
        const col = i % 7;
        const row = Math.floor(i / 7);
        const x = 48 + col * 126;
        const y = 84 + row * 52;
        if (cx >= x && cx <= x + 118 && cy >= y && cy <= y + 44) {
          Wd.customSel = i;
          const idx = draft.stages.indexOf(i);
          if (idx >= 0) draft.stages.splice(idx, 1);
          else draft.stages.push(i);
          draft.stages.sort((a, b) => a - b);
          R.Audio.select();
        }
      });
      if (cy >= 200 && cy <= 236) {
        const mi = Math.floor((cx - 48) / 176);
        if (mi === 0) draft.bossesOnly = !draft.bossesOnly;
        if (mi === 1) draft.turbo = !draft.turbo;
        if (mi === 2) draft.ngPlus = !draft.ngPlus;
        if (mi === 3) draft.remix = ((draft.remix || 0) + 1) % 3;
        if (mi === 4) draft.diffIdx = (((draft.diffIdx == null ? 1 : draft.diffIdx) + 1) % R.DIFFICULTIES.length);
        R.Audio.select();
      }
      const bossList = (R.DojoTools && R.DojoTools.bosses) || [];
      bossList.forEach((b, i) => {
        const col = i % 6;
        const row = Math.floor(i / 6);
        const x = 48 + col * 148;
        const y = 248 + row * 36;
        if (cx >= x && cx <= x + 140 && cy >= y && cy <= y + 30) {
          const idx = draft.bosses.indexOf(b.type);
          if (idx >= 0) draft.bosses.splice(idx, 1);
          else draft.bosses.push(b.type);
          R.Audio.select();
        }
      });
      if (cy >= 316 && cy <= 348) {
        const presets = R.CustomRun.loadPresets();
        if (presets.length) {
          draft.presetIdx = ((draft.presetIdx || 0) + 1) % presets.length;
          R.CustomRun.applyPreset(draft.presetIdx);
        }
        R.Audio.select();
      }
      if (cy >= 470 && cy <= 510) {
        if (cx >= 70 && cx <= 270) R.CustomRun.savePreset('RUN ' + (R.CustomRun.loadPresets().length + 1));
        else if (cx >= 290 && cx <= 490) {
          const presets = R.CustomRun.loadPresets();
          if (presets.length) R.CustomRun.applyPreset(draft.presetIdx || 0);
        }
        else if (cx >= 510 && cx <= 710) R.CustomRun.start();
        else if (cx >= 730 && cx <= 930) Wd.state = 'title';
        R.Audio.confirm();
      }
      return;
    }

    // #3 Mode Overview Grid clicks (4x3 grid for all 12 modes!)
    if (Wd.state === 'modeGrid') {
      if (cy >= 430 && cy <= 482) {
        if (cx >= 240 && cx <= 472) { haptic(12); Wd.state = 'select'; R.Audio.confirm(); return; }
        if (cx >= 490 && cx <= 722) { haptic(10); closeSubModal(); return; }
      }
      const cols = 4;
      const cardW = 210;
      const cardH = 104;
      const gapX = 12;
      const gapY = 10;
      const startX = (W - (cardW * cols + gapX * (cols - 1))) / 2;
      for (let i = 0; i < R.MODES.length; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const bx = startX + col * (cardW + gapX);
        const by = 82 + row * (cardH + gapY);
        if (cx >= bx && cx <= bx + cardW && cy >= by && cy <= by + cardH) {
          haptic(10);
          if (Wd.modeIdx === i) {
            Wd.state = 'select';
            R.Audio.confirm();
          } else {
            Wd.modeIdx = i;
            R.Audio.select();
          }
          return;
        }
      }
      return;
    }

    // #41/#42/#43 Profile Card & Mastery clicks
    if (Wd.state === 'profile') {
      if (cy >= 190 && cy <= 232) {
        if (cx >= 70 && cx <= 260) { if (R.Profile) R.Profile.cycleTitle(); R.Audio.select(); haptic(8); return; }
        if (cx >= 268 && cx <= 458) { if (R.Profile) R.Profile.cycleBadge(); R.Audio.select(); haptic(8); return; }
      }
      if (cy >= 440 && cy <= 490) {
        if (cx >= 108 && cx <= 356) {
          if (R.Profile && R.Profile.exportCardPNG) R.Profile.exportCardPNG();
          Wd.copyMsgT = 2.0;
          R.Audio.buy();
          haptic(12);
          return;
        }
        if (cx >= 372 && cx <= 604) {
          openSubModal('endings');
          R.Audio.confirm();
          haptic(10);
          return;
        }
        if (cx >= 620 && cx <= 852) { haptic(10); closeSubModal(); return; }
      }
      return;
    }

    // #10 & #44 Save Slots & Code Export/Import clicks
    if (Wd.state === 'saveSlots') {
      if (cy >= 440 && cy <= 490 && cx >= W / 2 - 115 && cx <= W / 2 + 115) {
        haptic(10);
        closeSubModal();
        return;
      }
      if (cy >= 344 && cy <= 386) {
        if (cx >= 84 && cx <= 468) { haptic(12); triggerExportSaveCode(); return; }
        if (cx >= 492 && cx <= 876) { haptic(12); triggerImportSaveCode(); return; }
      }
      if (cy >= 394 && cy <= 432) {
        if (cx >= 84 && cx <= 468) { haptic(12); triggerExportSaveBackup(); return; }
        if (cx >= 492 && cx <= 876) { haptic(12); triggerImportSaveBackup(); return; }
      }
      for (let i = 0; i < 3; i++) {
        const bx = 68 + i * 280;
        const by = 104;
        if (cy >= by + 162 && cy <= by + 206) {
          if (cx >= bx + 18 && cx <= bx + 144) {
            if (R.SaveManager) R.SaveManager.switchSlot(i + 1);
            Wd.leaderboard = R.Leaderboard.load();
            applyTouchLayoutOffsets();
            Wd.saveCodeMsg = 'LOADED SAVE SLOT ' + (i + 1);
            Wd.saveCodeMsgT = 3.0;
            haptic(12);
            R.Audio.confirm();
            return;
          }
          if (cx >= bx + 146 && cx <= bx + 246) {
            if (R.SaveManager) R.SaveManager.clearSlot(i + 1);
            Wd.leaderboard = R.Leaderboard.load();
            applyTouchLayoutOffsets();
            Wd.saveCodeMsg = 'CLEARED SAVE SLOT ' + (i + 1);
            Wd.saveCodeMsgT = 3.0;
            haptic(12);
            R.Audio.hurt();
            return;
          }
        }
      }
      return;
    }

    // #50 Ending Gallery + Story Hero Intro Replay clicks!
    if (Wd.state === 'endings') {
      if (cy >= 440 && cy <= 490) {
        if (cx >= 240 && cx <= 472) {
          haptic(12);
          if (R.Engine.replayHeroIntro) R.Engine.replayHeroIntro(Wd.endingSel || 0);
          return;
        }
        if (cx >= 488 && cx <= 720) {
          haptic(10);
          closeSubModal();
          return;
        }
      }
      if (cy >= 72 && cy <= 114) {
        for (let i = 0; i < R.HEROES.length; i++) {
          const tx = 80 + i * 164;
          if (cx >= tx && cx <= tx + 152) {
            Wd.endingSel = i;
            R.Audio.select();
            haptic(8);
            return;
          }
        }
      }
      return;
    }

    // #45/#47 Challenges Hub clicks (Daily, Weekly, Randomizer, Achievements!)
    if (Wd.state === 'challenges') {
      if (cy >= 440 && cy <= 490) {
        if (cx >= 64 && cx <= 268) {
          if (R.Randomizer) R.Randomizer.reroll();
          R.Audio.select();
          return;
        }
        if (cx >= 274 && cx <= 492) {
          if (R.Scorecard && R.Scorecard.copyChallenge) R.Scorecard.copyChallenge({ score: Wd.hi || 10000, player: { hero: R.HEROES[Wd.heroIdx] }, leaderboard: Wd.leaderboard });
          Wd.copyMsgT = 1.9;
          R.Audio.confirm();
          return;
        }
        if (cx >= 498 && cx <= 702) {
          if (R.Randomizer) R.Randomizer.copySeedUrl();
          Wd.copyMsgT = 1.8;
          R.Audio.confirm();
          return;
        }
        if (cx >= 708 && cx <= 896) {
          closeSubModal();
          return;
        }
      }
      for (let i = 0; i < 4; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const bx = 68 + col * 422;
        const by = 92 + row * 162;
        if (cx >= bx && cx <= bx + 402 && cy >= by && cy <= by + 144) {
          Wd.chalSel = i;
          haptic(12);
          if (i === 0) {
            const dIdx = R.MODES.findIndex((m) => m.id === 'daily');
            if (dIdx >= 0) Wd.modeIdx = dIdx;
            Wd.state = 'select';
            R.Audio.confirm();
          } else if (i === 1) {
            const wIdx = R.MODES.findIndex((m) => m.id === 'weekly');
            if (wIdx >= 0) Wd.modeIdx = wIdx;
            Wd.state = 'select';
            R.Audio.confirm();
          } else if (i === 2) {
            const rIdx = R.MODES.findIndex((m) => m.id === 'randomizer');
            if (rIdx >= 0) Wd.modeIdx = rIdx;
            Wd.state = 'select';
            R.Audio.confirm();
          } else if (i === 3) {
            openSubModal('medals');
            R.Audio.confirm();
          }
          return;
        }
      }
      return;
    }

    // #28 Skill Tree clicks
    if (Wd.state === 'skills') {
      if (cy >= 440 && cy <= 492 && cx >= 78 && cx <= 270) {
        haptic(10);
        const hero = R.HEROES[Wd.heroIdx] || R.HEROES[0];
        if (!Wd.skillRespecConfirm) Wd.skillRespecConfirm = true;
        else {
          R.SkillTree.respec(hero.id);
          Wd.skillRespecConfirm = false;
          R.Audio.buy();
        }
        return;
      }
      if (cy >= 440 && cy <= 492 && cx >= W / 2 + 40 && cx <= W / 2 + 232) {
        haptic(10);
        Wd.skillRespecConfirm = false;
        closeSubModal();
        return;
      }
      // Hero tabs
      if (cy >= 96 && cy <= 138) {
        for (let i = 0; i < R.HEROES.length; i++) {
          const tx = 80 + i * 164;
          if (cx >= tx && cx <= tx + 152) {
            Wd.heroIdx = i;
            R.Audio.select();
            return;
          }
        }
      }
      // 4 Skill upgrade cards
      if (cy >= 154 && cy <= 412) {
        const hero = R.HEROES[Wd.heroIdx] || R.HEROES[0];
        for (let i = 0; i < R.SKILL_DEFS.length; i++) {
          const bx = 76 + i * 206;
          if (cx >= bx && cx <= bx + 192) {
            Wd.skillSel = i;
            if (R.SkillTree.upgrade(hero.id, R.SKILL_DEFS[i].id)) {
              haptic(14);
              R.Audio.buy();
            } else {
              R.Audio.hurt();
            }
            return;
          }
        }
      }
      return;
    }

    // #29 Charm Loadout clicks
    if (Wd.state === 'charms') {
      if (cy >= 440 && cy <= 492 && cx >= W / 2 - 110 && cx <= W / 2 + 110) {
        haptic(10);
        closeSubModal();
        return;
      }
      for (let i = 0; i < R.CHARMS.length; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const bx = 66 + col * 422;
        const by = 100 + row * 82;
        if (cx >= bx && cx <= bx + 404 && cy >= by && cy <= by + 70) {
          Wd.charmSel = i;
          haptic(10);
          R.CharmLoadout.toggle(R.CHARMS[i].id);
          R.Audio.confirm();
          return;
        }
      }
      return;
    }

    // #30 Custom Palette Editor clicks
    if (Wd.state === 'palette') {
      const hero = R.HEROES[Wd.heroIdx] || R.HEROES[0];
      const slotKeys = ['jacket', 'shirt', 'pants', 'accent', 'hair'];
      if (cy >= 440 && cy <= 490) {
        if (cx >= 236 && cx <= 454) {
          R.CustomPalettes.resetHero(hero.id);
          R.Audio.select();
          return;
        }
        if (cx >= 492 && cx <= 710) {
          Wd.skinIdx = 3; // Equip CUSTOM skin automatically!
          closeSubModal();
          return;
        }
      }
      if (cy >= 72 && cy <= 112) {
        for (let i = 0; i < R.HEROES.length; i++) {
          const tx = 80 + i * 164;
          if (cx >= tx && cx <= tx + 152) {
            Wd.heroIdx = i;
            R.Audio.select();
            return;
          }
        }
      }
      if (cx >= 346 && cx <= 584) {
        for (let i = 0; i < slotKeys.length; i++) {
          const sy = 128 + i * 44;
          if (cy >= sy && cy <= sy + 36) {
            Wd.palSlot = i;
            R.Audio.select();
            return;
          }
        }
      }
      for (let i = 0; i < R.PALETTE_SWATCHES.length; i++) {
        const c = i % 4;
        const r = Math.floor(i / 4);
        const sx = 608 + c * 68;
        const sy = 160 + r * 68;
        if (cx >= sx && cx <= sx + 54 && cy >= sy && cy <= sy + 54) {
          const slot = slotKeys[Wd.palSlot || 0];
          R.CustomPalettes.setSlot(hero.id, slot, R.PALETTE_SWATCHES[i]);
          if (slot === 'hair' && hero.palette.cap) {
            R.CustomPalettes.setSlot(hero.id, 'cap', R.PALETTE_SWATCHES[i]);
          }
          Wd.skinIdx = 3;
          haptic(8);
          R.Audio.confirm();
          return;
        }
      }
      return;
    }

    // #4/#34 Paginated Codex & Lore clicks
    if (Wd.state === 'codex') {
      const list = Wd.codexTab ? R.DINO_CODEX : R.LORE_CARDS;
      const perPage = 12;
      const pages = Math.max(1, Math.ceil(list.length / perPage));
      const curPage = Math.floor((Wd.codexSel || 0) / perPage);
      if (cy >= 440 && cy <= 492) {
        if (pages > 1) {
          if (cx >= 136 && cx <= 294) { Wd.codexSel = ((curPage + pages - 1) % pages) * perPage; R.Audio.select(); return; }
          if (cx >= 420 && cx <= 578) { Wd.codexSel = ((curPage + 1) % pages) * perPage; R.Audio.select(); return; }
          if (cx >= 616 && cx <= 816) { haptic(10); closeSubModal(); return; }
        } else if (cx >= W / 2 - 110 && cx <= W / 2 + 110) {
          haptic(10);
          closeSubModal();
          return;
        }
      }
      if (cy >= 70 && cy <= 112) {
        if (cx >= 156 && cx <= 464) { Wd.codexTab = 0; Wd.codexSel = 0; R.Audio.select(); return; }
        if (cx >= 496 && cx <= 804) { Wd.codexTab = 1; Wd.codexSel = 0; R.Audio.select(); return; }
      }
      const slice = list.slice(curPage * perPage, curPage * perPage + perPage);
      for (let idx = 0; idx < slice.length; idx++) {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const bx = 64 + col * 212;
        const by = 120 + row * 49;
        if (cx >= bx && cx <= bx + 202 && cy >= by && cy <= by + 42) {
          Wd.codexSel = curPage * perPage + idx;
          R.Audio.select();
          return;
        }
      }
      return;
    }

    if (Wd.state === 'jukebox') {
      if (cy >= 444 && cy <= 492 && cx >= 276 && cx <= 470) {
        haptic(10);
        R.Audio.stopMusic();
        return;
      }
      if ((cy >= 444 && cy <= 492 && cx >= 490 && cx <= 684) || cx < 42 || cx > W - 42) {
        haptic(10);
        closeSubModal();
        return;
      }
      const tracks = R.Audio.TRACK_LIST || [];
      if (cx >= 68 && cx <= 468) {
        for (let i = 0; i < tracks.length; i++) {
          const y = 96 + i * 28;
          if (cy >= y && cy <= y + 26) {
            haptic(10);
            R.Audio.playMusic(tracks[i].id);
            return;
          }
        }
      }
      const sfxList = R.Audio.SFX_LIST || [];
      for (let i = 0; i < sfxList.length; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const bx = 492 + col * 204;
        const by = 98 + row * 52;
        if (cx >= bx && cx <= bx + 192 && cy >= by && cy <= by + 42) {
          haptic(8);
          sfxList[i].fn();
          return;
        }
      }
      return;
    }

    if (Wd.state === 'settings') {
      // 4 Bottom Buttons: SAVE SLOTS (54..250) | TOUCH LAYOUT (264..468) | RESET DEFAULTS (482..686) | BACK (700..906)
      if (cy >= 444 && cy <= 492) {
        if (cx >= 50 && cx <= 254) {
          haptic(10);
          openSubModal('saveSlots');
          R.Audio.confirm();
          return;
        }
        if (cx >= 260 && cx <= 472) {
          haptic(12);
          openTouchEditor();
          R.Audio.confirm();
          return;
        }
        if (cx >= 478 && cx <= 690) {
          haptic(12);
          R.Settings.reset();
          Wd.remapAction = null;
          Wd.keyConflictMsg = '';
          Wd.keyConflictT = 0;
          applySettingsToDOM();
          R.Audio.confirm();
          return;
        }
        if (cx >= 696 && cx <= 910) {
          haptic(10);
          closeSubModal();
          return;
        }
      }
      if (cy >= 424 && cy <= 448 && cx >= 54 && cx <= 466) {
        Wd.settingsSel = ((Wd.settingsSel || 0) >= 11) ? 0 : 11;
        R.Audio.select();
        return;
      }
      if (cx < 34 || cx > W - 34) { closeSubModal(); return; }
      if (cx >= 52 && cx <= 468) {
        const page = (Wd.settingsSel || 0) >= 11 ? 1 : 0;
        for (let vis = 0; vis < 11; vis++) {
          const i = page * 11 + vis;
          if (i > 19) break;
          const y = 76 + vis * 32;
          if (cy >= y && cy <= y + 28) {
            Wd.settingsSel = i;
            haptic(10);
            const cfg = R.Settings.data;
            if (i === 0) {
              const scales = [0.8, 0.9, 1.0, 1.15, 1.3];
              const idx = scales.findIndex((v) => Math.abs(v - (cfg.touchScale || 1)) < 0.05);
              R.Settings.set('touchScale', scales[(idx + 1) % scales.length]);
            } else if (i === 1) {
              const ops = [0.45, 0.65, 0.8, 0.9, 1.0];
              const idx = ops.findIndex((v) => Math.abs(v - (cfg.touchOpacity || 0.9)) < 0.05);
              R.Settings.set('touchOpacity', ops[(idx + 1) % ops.length]);
            } else if (i === 2) {
              const levels = [0, 0.35, 0.65, 1];
              const current = cfg.screenShake === false ? 0 : (cfg.shakeIntensity == null ? 1 : cfg.shakeIntensity);
              const idx = levels.findIndex((v) => Math.abs(v - current) < 0.02);
              const next = levels[(idx + 1) % levels.length];
              R.Settings.set('screenShake', next > 0);
              R.Settings.set('shakeIntensity', next);
            } else if (i === 3) {
              R.Settings.set('reducedFlash', !cfg.reducedFlash);
            } else if (i === 4) {
              R.Settings.set('autoCombo', !cfg.autoCombo);
            } else if (i === 5) {
              const qList = ['auto', 'high', 'balanced', 'low'];
              const qi = Math.max(0, qList.indexOf(cfg.lowQuality || 'auto'));
              const nextQ = qList[(qi + 1) % qList.length];
              R.Settings.set('lowQuality', nextQ);
              R.Settings.set('showFps', nextQ !== 'auto' ? true : !cfg.showFps);
              if (R.V14 && R.V14.perf) R.V14.perf.setMode(nextQ);
            } else if (i === 6) {
              R.Settings.set('colorblind', !cfg.colorblind);
            } else if (i === 7) {
              if (R.VoicePacks) R.VoicePacks.cycle();
              if (R.Audio.announcerCall) R.Audio.announcerCall('combo');
            } else if (i === 8) {
              R.Settings.set('cameraZoom', cfg.cameraZoom === false);
            } else if (i === 9) {
              const shList = (R.SHADERS || [{ id: 'cps2' }, { id: 'crt' }, { id: 'synthwave' }]).map((s) => s.id);
              const si = Math.max(0, shList.indexOf(cfg.shader || 'cps2'));
              R.Settings.set('shader', shList[(si + 1) % shList.length]);
            } else if (i === 10) {
              R.Settings.set('tacticalTips', cfg.tacticalTips === false);
            } else if (i === 11) {
              R.Settings.set('haptics', cfg.haptics === false);
            } else if (i === 12) {
              R.Settings.set('wakeLock', cfg.wakeLock === false);
            } else if (i === 13) {
              R.Settings.set('leftHanded', !cfg.leftHanded);
            } else if (i === 14) {
              R.Settings.set('gameSpeed', cfg.gameSpeed === 0.75 ? 1 : 0.75);
            } else if (i === 15) {
              const tScales = [1.0, 1.15, 1.3];
              const ti = Math.max(0, tScales.indexOf(cfg.textScale || 1));
              R.Settings.set('textScale', tScales[(ti + 1) % tScales.length]);
            } else if (i === 16) {
              R.Settings.set('toggleBlock', !cfg.toggleBlock);
            } else if (i === 17) {
              R.Settings.set('soundCaptions', !cfg.soundCaptions);
            } else if (i === 18) {
              const nextD = ((Wd.diffIdx || 0) + 1) % R.DIFFICULTIES.length;
              if (R.setDifficulty) R.setDifficulty(nextD);
              else Wd.diffIdx = nextD;
            } else if (i === 19) {
              if (R.Engine && R.Engine.startTutorial) R.Engine.startTutorial();
              return;
            }
            applySettingsToDOM();
            R.Audio.select();
            return;
          }
        }
      }
      if (cx >= 490 && cx <= 908) {
        const actions = ['attack', 'heavy', 'jump', 'special', 'block', 'action', 'rage', 'taunt', 'striker'];
        for (let i = 0; i < actions.length; i++) {
          const y = 76 + i * 36;
          if (cy >= y && cy <= y + 31) {
            haptic(10);
            if (e.shiftKey) {
              const map = Object.assign({}, R.Settings.data.gamepadButtons || {});
              const current = Number.isInteger(Number(map[actions[i]])) ? Number(map[actions[i]]) : i;
              map[actions[i]] = (current + 1) % 16;
              R.Settings.set('gamepadButtons', map);
              Wd.keyConflictMsg = actions[i].toUpperCase() + ' GAMEPAD BUTTON ' + map[actions[i]];
              Wd.keyConflictT = 2.0;
            } else {
              Wd.remapAction = Wd.remapAction === actions[i] ? null : actions[i];
            }
            R.Audio.select();
            return;
          }
        }
      }
      return;
    }

    if (Wd.state === 'medals') {
      const pages = Math.max(1, Math.ceil((R.ACHIEVEMENT_LIST ? R.ACHIEVEMENT_LIST.length : 8) / 8));
      if (cy >= 440 && cy <= 490) {
        if (cx >= 136 && cx <= 294) { Wd.achPage = ((Wd.achPage || 0) + pages - 1) % pages; R.Audio.select(); return; }
        if (cx >= 420 && cx <= 578) { Wd.achPage = ((Wd.achPage || 0) + 1) % pages; R.Audio.select(); return; }
        if (cx >= 616 && cx <= 824) { haptic(10); closeSubModal(); return; }
      }
      if (cx < 40 || cx > W - 40 || cy < 20 || cy > H - 20) closeSubModal();
      return;
    }

    if (Wd.state === 'moves' || Wd.state === 'stats' || Wd.state === 'runHistory') {
      if ((cy >= 440 && cy <= 496 && cx >= W / 2 - 110 && cx <= W / 2 + 110) || cx < 44 || cx > W - 44 || cy < 20 || cy > H - 20) {
        haptic(10);
        closeSubModal();
      }
      return;
    }

    if (Wd.state === 'paused') {
      if (cx >= 306 && cx <= 654) {
        for (let i = 0; i < 7; i++) {
          const by = 98 + i * 52;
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
      if (cy >= 400 && cy <= 458 && cx >= W / 2 - 160 && cx <= W / 2 + 160) {
        haptic(12);
        R.Engine.leaveShop();
        return;
      }
      const items = R.SHOP_ITEMS || [];
      const count = items.length || 5;
      const cardW = count > 5 ? 142 : 168;
      const gap = count > 5 ? 8 : 12;
      const startX = (W - (cardW * count + gap * (count - 1))) / 2;
      if (cy >= 114 && cy <= 340) {
        for (let i = 0; i < items.length; i++) {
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
      if (cy >= 304 && cy <= 376 && cx >= W / 2 - 250 && cx <= W / 2 - 8) {
        haptic(14);
        R.Scorecard.download(Wd);
        R.Audio.buy();
        return;
      }
      if (cy >= 304 && cy <= 376 && cx >= W / 2 + 6 && cx <= W / 2 + 250) {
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
      // Top-right 8 quick pills: MODES | SHOP | CHARMS | SP | NG+ | TURBO 1.5X | STRIKER | SKIN
      if (cy >= 10 && cy <= 50) {
        if (cx >= 274 && cx <= 346) {
          openSubModal('modeGrid');
          R.Audio.confirm();
          haptic(8);
          return;
        }
        if (cx >= 347 && cx <= 412) {
          if (R.Engine.openGarageShop) R.Engine.openGarageShop('select');
          haptic(10);
          return;
        }
        if (cx >= 413 && cx <= 502) {
          openSubModal('charms');
          R.Audio.confirm();
          haptic(8);
          return;
        }
        if (cx >= 503 && cx <= 566) {
          openSubModal('skills');
          R.Audio.confirm();
          haptic(8);
          return;
        }
        if (cx >= 567 && cx <= 632) {
          if (R.Progress && R.Progress.hasClearedGame()) {
            Wd.ngPlus = !Wd.ngPlus;
            R.Audio.select();
          } else {
            R.Audio.hurt();
          }
          haptic(8);
          return;
        }
        if (cx >= 633 && cx <= 730) {
          // #21 Hyper Turbo 1.5x mutator toggle!
          Wd.turbo15x = !Wd.turbo15x;
          R.Audio.select();
          haptic(8);
          return;
        }
        if (cx >= 731 && cx <= 842) {
          // #8 Cycle inactive AI Striker hero!
          let next = ((Wd.strikerIdx || 0) + 1) % R.HEROES.length;
          if (next === Wd.heroIdx) next = (next + 1) % R.HEROES.length;
          Wd.strikerIdx = next;
          R.Audio.select();
          haptic(8);
          return;
        }
        if (cx >= 843 && cx <= 938) {
          Wd.skinIdx = (Wd.skinIdx + 1) % (R.SKIN_PRESETS ? R.SKIN_PRESETS.length : 1);
          R.Audio.select();
          haptic(8);
          return;
        }
      }
      // Config pills: MODE | DIFFICULTY | STAGE / SEED
      if (cy >= 386 && cy <= 432) {
        if (cx >= 26 && cx <= 270) {
          Wd.modeIdx = (Wd.modeIdx + 1) % R.MODES.length;
          R.Audio.select();
          haptic(8);
          return;
        }
        if (cx >= 276 && cx <= 464) {
          const nextD = (Wd.diffIdx + 1) % R.DIFFICULTIES.length;
          if (R.setDifficulty) R.setDifficulty(nextD);
          else Wd.diffIdx = nextD;
          R.Audio.select();
          haptic(8);
          return;
        }
        if (cx >= 470 && cx <= 934) {
          const curMode = R.MODES[Wd.modeIdx].id;
          if (curMode === 'arcade' || curMode === 'timeattack') {
            Wd.stageIdx = (Wd.stageIdx + 1) % R.STAGES.length;
            R.Audio.select();
            haptic(8);
            return;
          }
          if (curMode === 'randomizer' && R.Randomizer) {
            R.Randomizer.reroll();
            R.Audio.select();
            haptic(8);
            return;
          }
        }
      }
      // #30 Boss Rematch Modifiers toggle strip (when Boss Rush / Boss Rush EX selected!)
      const curMode = R.MODES[Wd.modeIdx].id;
      if ((curMode === 'bossrush' || curMode === 'bossrushex') && cy >= 434 && cy <= 480) {
        (R.BOSS_MODS || []).forEach((bm, idx) => {
          const bx = 342 + idx * 194;
          if (cx >= bx && cx <= bx + 182) {
            if (!Wd.bossMods) Wd.bossMods = {};
            Wd.bossMods[bm.id] = !Wd.bossMods[bm.id];
            R.Audio.select();
            haptic(8);
          }
        });
        return;
      } else if (cy >= 434 && cy <= 480 && cx >= 26 && cx <= 934) {
        openSubModal('stageSelect');
        R.Audio.confirm();
        haptic(8);
        return;
      }
      // 5 Hero Cards
      if (cy >= 60 && cy <= 380) {
        const cardW = 172;
        const gap = 10;
        const startX = (W - (cardW * R.HEROES.length + gap * (R.HEROES.length - 1))) / 2;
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

  // 6-Button Capcom Action Cluster + Top Utility Buttons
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
  bindTouchBtn('tDash', () => {
    queued.dash = true;
  });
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
  bindTouchBtn(
    'tBlk',
    () => {
      touch.blockHeld = true;
    },
    () => {
      touch.blockHeld = false;
    }
  );
  bindTouchBtn(
    'tHvy',
    () => {
      touch.heavyHeld = true;
      queued.heavy = true;
      if (R.World.state === 'clashQte') R.Engine.mashClashQte();
    },
    () => {
      touch.heavyHeld = false;
    }
  );
  bindTouchBtn('tPause', () => togglePause());
  bindTouchBtn('tVol', () => toggleVolPopover());
  bindTouchBtn('tFull', () => toggleFullscreen(true));

  // #28 Mobile Smart Buttons (ACT = Mount/Execute/Pull/Shop, STN = Stance, STRK = AI Striker!)
  bindTouchBtn('tAct', () => {
    const Wd = R.World;
    if (
      Wd.player &&
      Wd.player.rage >= 100 &&
      Wd.player.rageT <= 0 &&
      !Wd.player.weapon &&
      !Wd.player.carrying &&
      !Wd.player.mountedRaptor &&
      !(Wd.finishPrompt && Wd.finishPrompt.enemy) &&
      !(Wd.shopVan && Wd.shopVan.active && Math.hypot(Wd.shopVan.x - Wd.player.x, Wd.shopVan.z - Wd.player.z) < 120)
    ) {
      queued.rage = true;
    } else {
      queued.lift = true;
    }
  });
  bindTouchBtn('tStn', () => {
    queued.stance = true;
  });
  bindTouchBtn('tStrk', () => {
    queued.striker = true;
  });
  bindTouchBtn('tTnt', () => {
    queued.taunt = true;
  });

  /* ------------------------------------------------------------------------
     #27 MOBILE DRAG-AND-DROP TOUCH LAYOUT EDITOR (Saved Per Profile / Slot!)
     ------------------------------------------------------------------------ */
  let touchEditorActive = false;
  let editorLayoutDraft = null;

  function openTouchEditor() {
    touchEditorActive = true;
    editorLayoutDraft = R.TouchLayout ? R.TouchLayout.load() : { left: { dx: 0, dy: 0 }, right: { dx: 0, dy: 0 }, smart: { dx: 0, dy: 0 } };
    document.body.classList.add('editing-touch');
    applyTouchLayoutOffsets();
  }

  function closeTouchEditor(save) {
    if (save && editorLayoutDraft && R.TouchLayout) {
      R.TouchLayout.save(editorLayoutDraft);
    }
    touchEditorActive = false;
    document.body.classList.remove('editing-touch');
    applyTouchLayoutOffsets();
  }

  const teReset = document.getElementById('teReset');
  const teDone = document.getElementById('teDone');
  if (teReset) {
    teReset.onclick = () => {
      editorLayoutDraft = R.TouchLayout ? R.TouchLayout.reset() : { left: { dx: 0, dy: 0 }, right: { dx: 0, dy: 0 }, smart: { dx: 0, dy: 0 } };
      applyTouchLayoutOffsets();
      R.Audio.select();
    };
  }
  if (teDone) {
    teDone.onclick = () => {
      closeTouchEditor(true);
      R.Audio.confirm();
    };
  }

  ['touchLeft', 'touchRight', 'touchSmart'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const key = el.getAttribute('data-drag-key');
    let dragPid = null;
    let startX = 0;
    let startY = 0;
    let baseDx = 0;
    let baseDy = 0;

    el.addEventListener(
      'pointerdown',
      (e) => {
        if (!touchEditorActive) return;
        e.preventDefault();
        e.stopPropagation();
        dragPid = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        const cur = (editorLayoutDraft && editorLayoutDraft[key]) || { dx: 0, dy: 0 };
        baseDx = cur.dx || 0;
        baseDy = cur.dy || 0;
        try {
          if (el.setPointerCapture) el.setPointerCapture(e.pointerId);
        } catch (_) {}
      },
      true
    );

    el.addEventListener(
      'pointermove',
      (e) => {
        if (!touchEditorActive || e.pointerId !== dragPid) return;
        e.preventDefault();
        e.stopPropagation();
        const ndx = Math.max(-140, Math.min(140, baseDx + (e.clientX - startX)));
        const ndy = Math.max(-140, Math.min(140, baseDy + (e.clientY - startY)));
        if (!editorLayoutDraft) editorLayoutDraft = R.TouchLayout ? R.TouchLayout.load() : { left: { dx: 0, dy: 0 }, right: { dx: 0, dy: 0 }, smart: { dx: 0, dy: 0 } };
        editorLayoutDraft[key] = { dx: Math.round(ndx), dy: Math.round(ndy) };
        if (R.TouchLayout) R.TouchLayout.save(editorLayoutDraft);
        applyTouchLayoutOffsets();
      },
      true
    );

    const endDrag = (e) => {
      if (e.pointerId !== dragPid) return;
      dragPid = null;
    };
    el.addEventListener('pointerup', endDrag, true);
    el.addEventListener('pointercancel', endDrag, true);
  });

  window.addEventListener('resize', applyTouchLayoutOffsets);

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
     POLL GAMEPAD + MERGE INPUTS EACH FRAME (v9.0.0)
     ------------------------------------------------------------------------ */
  let desktopAutoComboT = 0.22;
  let prevBlockKey = false;
  let prevTouchBlock = false;
  let prevMenuPad = [];
  function pollMenuGamepad() {
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = pads && pads[0];
      if (!gp) return;
      const btn = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
      const just = (i) => btn(i) && !prevMenuPad[i];
      const Wd = R.World;
      const menu = Wd.state !== 'playing' || Wd.shopVanOpen || Wd.photoMode;
      if (menu) {
        const ax = gp.axes[0] || 0;
        const ay = gp.axes[1] || 0;
        const fire = (code) => window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }));
        if (just(12) || ay < -0.6 && !pollMenuGamepad.ayHold) fire('ArrowUp');
        if (just(13) || ay > 0.6 && !pollMenuGamepad.ayHold) fire('ArrowDown');
        if (just(14) || ax < -0.6 && !pollMenuGamepad.axHold) fire('ArrowLeft');
        if (just(15) || ax > 0.6 && !pollMenuGamepad.axHold) fire('ArrowRight');
        pollMenuGamepad.ayHold = Math.abs(ay) > 0.6;
        pollMenuGamepad.axHold = Math.abs(ax) > 0.6;
        const gm = R.Settings && R.Settings.data ? R.Settings.data.gamepadButtons || {} : {};
        const confirmButton = Number.isInteger(Number(gm.confirm)) ? Number(gm.confirm) : 0;
        const cancelButton = Number.isInteger(Number(gm.cancel)) ? Number(gm.cancel) : 1;
        if (just(confirmButton) || just(9)) fire('Enter');
        if (just(cancelButton)) fire('Escape');
      }
      prevMenuPad = gp.buttons.map((b) => !!b.pressed);
    } catch (_) {}
  }
  function readInput(dt) {
    let dx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    let dz = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    if (touch.dx !== 0) dx = touch.dx;
    if (touch.dz !== 0) dz = touch.dz;

    const heldWeaponId = R.World.player && R.World.player.weapon && R.World.player.weapon.id;
    const isRapidWeapon = heldWeaponId === 'uzi' || heldWeaponId === 'flamethrower';

    if (touch.attackHeld && R.World.state === 'playing') {
      touch.attackHoldTimer -= dt;
      if (touch.attackHoldTimer <= 0) {
        queued.attack = true;
        touch.attackHoldTimer = isRapidWeapon ? 0.095 : 0.21;
      }
    }

    const cfg = R.Settings && R.Settings.data;
    const kb = (cfg && cfg.keys) || {};
    const atkKey = kb.attack || 'KeyJ';
    const hvyKey = kb.heavy || 'KeyU';
    const blkKey = kb.block || 'KeyQ';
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
    let heavyPressed = queued.heavy;
    let heavyHeld = !!(keys[hvyKey] || touch.heavyHeld);
    let jumpPressed = queued.jump;
    let specialPressed = queued.special;
    let dashPressed = queued.dash;
    let ragePressed = queued.rage;
    let liftPressed = queued.lift;
    let tauntPressed = queued.taunt;
    let stancePressed = queued.stance;
    let lockSwitchPressed = queued.lockSwitch;
    let strikerPressed = queued.striker;
    let blockHeld = !!(keys[blkKey] || touch.blockHeld);
    if (R.Settings && R.Settings.data && R.Settings.data.toggleBlock) {
      if ((keys[blkKey] && !prevBlockKey) || (touch.blockHeld && !prevTouchBlock)) R.World.blockToggle = !R.World.blockToggle;
      prevBlockKey = !!keys[blkKey];
      prevTouchBlock = !!touch.blockHeld;
      blockHeld = !!R.World.blockToggle;
    }
    let tapDir = queued.tapDir;

    queued.attack = false;
    queued.heavy = false;
    queued.jump = false;
    queued.special = false;
    queued.dash = false;
    queued.rage = false;
    queued.lift = false;
    queued.taunt = false;
    queued.stance = false;
    queued.lockSwitch = false;
    queued.striker = false;
    queued.tapDir = 0;

    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = pads && pads[0];
      if (gp) {
        const ax = gp.axes[0] || 0;
        const ay = gp.axes[1] || 0;
        if (Math.abs(ax) > 0.25) { dx = ax; if (R.World) R.World.inputDevice = 'gamepad'; }
        if (Math.abs(ay) > 0.25) { dz = ay; if (R.World) R.World.inputDevice = 'gamepad'; }
        const btn = (i) => {
          const on = !!(gp.buttons[i] && gp.buttons[i].pressed);
          if (on && R.World) R.World.inputDevice = 'gamepad';
          return on;
        };
        const just = (i) => btn(i) && !prevPadButtons[i];
        const gm = (cfg && cfg.gamepadButtons) || {};
        const g = (name, fallback) => Number.isInteger(Number(gm[name])) ? Number(gm[name]) : fallback;
        if (just(g('attack', 2))) attackPressed = true;
        if (just(g('heavy', 1))) heavyPressed = true;
        if (btn(g('heavy', 1))) heavyHeld = true;
        if (just(g('jump', 0))) jumpPressed = true;
        if (just(g('special', 3))) specialPressed = true;
        if (R.Settings && R.Settings.data && R.Settings.data.toggleBlock) {
          if (just(g('block', 4))) R.World.blockToggle = !R.World.blockToggle;
          blockHeld = !!R.World.blockToggle;
        } else if (btn(g('block', 4))) blockHeld = true;
        if (just(g('dash', 5))) dashPressed = true;
        if (just(g('lift', 6)) || just(g('action', 12))) liftPressed = true;
        if (just(g('rage', 7))) ragePressed = true;
        if (just(g('taunt', 8))) tauntPressed = true;
        if (just(g('striker', 13)) || (btn(4) && just(5)) || (btn(5) && just(4))) strikerPressed = true;
        if (just(g('stance', 10))) stancePressed = true;
        if (just(g('lockSwitch', 11))) lockSwitchPressed = true;
        if (just(g('pause', 9))) togglePause();
        const storyScene = Wd.state === 'storyDialogue' || Wd.state === 'chapterIntro' || Wd.state === 'storyChoice' || Wd.state === 'storyArchive' || Wd.state === 'storyMap';
        if (storyScene) {
          if (just(0) || just(2)) {
            if (Wd.state === 'storyDialogue' && R.Engine.advanceStoryDialog) R.Engine.advanceStoryDialog(false);
            else if (Wd.state === 'chapterIntro' && R.Engine.advanceChapterIntro) R.Engine.advanceChapterIntro(false);
            else if (Wd.state === 'storyChoice' && R.Engine.pickStoryChoice) R.Engine.pickStoryChoice('a');
            else if (Wd.state === 'storyMap' && R.Engine.launchStoryNode) R.Engine.launchStoryNode(Wd.storyNodeIdx || 0);
            else if (Wd.state === 'storyArchive') {
              const list = R.StoryCampaign ? R.StoryCampaign.archiveList() : [];
              const item = list[Wd.storyArchiveSel || 0];
              if (item && R.Engine.replayArchiveScene) R.Engine.replayArchiveScene(item.id);
            }
          }
          if (just(1)) {
            if (Wd.state === 'storyDialogue' && R.Engine.retreatStoryDialog) R.Engine.retreatStoryDialog();
            else if (Wd.state === 'chapterIntro' && R.Engine.retreatChapterIntro) R.Engine.retreatChapterIntro();
            else if (Wd.state === 'storyChoice' && R.Engine.pickStoryChoice) R.Engine.pickStoryChoice('b');
          }
          if (just(8) || just(9)) {
            if (Wd.state === 'storyDialogue' && R.Engine.advanceStoryDialog) R.Engine.advanceStoryDialog(true);
            else if (Wd.state === 'chapterIntro' && R.Engine.advanceChapterIntro) R.Engine.advanceChapterIntro(true);
            else if (Wd.state === 'storyArchive' || Wd.state === 'storyChoice') Wd.state = 'storyMap';
          }
        }
        prevPadButtons = gp.buttons.map((b) => !!b.pressed);
      }
    } catch (_) {}

    // #37 Mirrored Stage Remix: flip horizontal input so Left/Right match the mirrored screen!
    const stNow = R.STAGES[R.World.stageIdx];
    if (R.World.stageRemixIdx === 2 && R.World.state === 'playing' && stNow && stNow.mode !== 'cadillac' && stNow.mode !== 'raptorChase') {
      dx = -dx;
      tapDir = -tapDir;
    }

    const exSpecial = !!(specialPressed && heavyHeld);

    return {
      dx,
      dz,
      attackPressed,
      heavyPressed,
      heavyHeld,
      jumpPressed,
      specialPressed,
      exSpecial,
      dashPressed,
      ragePressed,
      liftPressed,
      tauntPressed,
      stancePressed,
      lockSwitchPressed,
      strikerPressed,
      blockHeld,
      touchSprint: touch.sprint,
      tapDir
    };
  }

  /* ------------------------------------------------------------------------
     MAIN ANIMATION LOOP + #50 FPS METER & #6 AUTO PERFORMANCE SCALING
     ------------------------------------------------------------------------ */
  let last = performance.now();
  let fpsAccum = 0;
  let fpsFrames = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    const rawDt = Math.max(0.001, (now - last) / 1000);
    last = now;
    let dt = Math.min(rawDt, 1 / 30);

    const Wd = R.World;

    // #50 & #6 Smoothed FPS Meter & Auto Low-Quality Particle Budget Mode
    fpsAccum += rawDt;
    fpsFrames++;
    if (fpsAccum >= 0.45) {
      Wd.fps = Math.round(fpsFrames / fpsAccum);
      if (R.V14 && R.V14.perf && R.V14.perf.sample) {
        R.V14.perf.sample(Wd.fps, fpsAccum);
      } else {
        const qPref = (R.Settings && R.Settings.data && R.Settings.data.lowQuality) || 'auto';
        if (qPref === 'low') Wd.lowQualityActive = true;
        else if (qPref === 'high') Wd.lowQualityActive = false;
        else if (Wd.fps < 42) {
          Wd.lowFpsTimer = (Wd.lowFpsTimer || 0) + fpsAccum;
          if (Wd.lowFpsTimer >= 2.0) Wd.lowQualityActive = true;
        } else {
          Wd.lowFpsTimer = Math.max(0, (Wd.lowFpsTimer || 0) - fpsAccum);
          if (Wd.fps >= 54 && Wd.lowFpsTimer <= 0) Wd.lowQualityActive = false;
        }
      }
      fpsAccum = 0;
      fpsFrames = 0;
    }

    const isMenu =
      Wd.photoMode ||
      Wd.shopVanOpen ||
      Wd.state === 'title' ||
      Wd.state === 'select' ||
      Wd.state === 'storyMap' ||
      Wd.state === 'chapterIntro' ||
      Wd.state === 'storyDialogue' ||
      Wd.state === 'storyChoice' ||
      Wd.state === 'storyArchive' ||
      Wd.state === 'towerMap' ||
      Wd.state === 'storyIntro' ||
      Wd.state === 'worldMap' ||
      Wd.state === 'shop' ||
      Wd.state === 'nameEntry' ||
      Wd.state === 'bossDialogue' ||
      Wd.state === 'mutatorDraft' ||
      Wd.state === 'continueCountdown' ||
      Wd.state === 'paused' ||
      isSubModal(Wd.state);
    document.body.classList.toggle('menu-screen', isMenu);
    document.body.classList.toggle('left-handed', !!(R.Settings && R.Settings.data && R.Settings.data.leftHanded));
    syncWakeLock();

    if (Wd.hitStop > 0) {
      Wd.hitStop -= dt;
      dt *= 0.12;
    } else if (Wd.koSlowMoT > 0) {
      Wd.koSlowMoT = Math.max(0, Wd.koSlowMoT - dt);
      dt *= 0.22;
    } else if (Wd.parrySlowT > 0) {
      Wd.parrySlowT = Math.max(0, Wd.parrySlowT - dt);
      dt *= 0.32;
    } else if (Wd.counterSlowT > 0) {
      Wd.counterSlowT = Math.max(0, Wd.counterSlowT - dt);
      dt *= 0.45;
    }

    pollMenuGamepad();
    const input = readInput(dt);
    if (R.InputDisplay) R.InputDisplay.capture(input);
    try {
      R.Engine.updateWorld(dt, input);
    } catch (err) {
      console.error('ROOK updateWorld error:', err);
    }
    try {
      R.Renderer.render();
    } catch (err) {
      console.error('ROOK render error:', err);
      const dpr = canvas && canvas.width ? canvas.width / W : 1;
      if (ctx && ctx.setTransform) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
    }

    if (!frame.ready) {
      frame.ready = true;
      const fb = document.getElementById('fallback');
      if (fb) fb.remove();
    }
  }
  requestAnimationFrame(frame);
})(window.ROOK);
