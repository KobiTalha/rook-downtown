'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS (v6.0.0 HYPER CPS-1 DEFINITIVE EDITION)
   - Air Juggle & Launcher Uppercut, Weapon Throw, Hero Cinematic Supers
   - Wall Bounce, Enemy Friendly Fire, Combo Style Rank (D..SSS)
   - Stage 5 Volcano Lab + 2-Phase Dr. Fessenden, Bonus Stage 2 Drone Gallery
   - Pterodactyl, Grenadier (Kickable Grenades), Ankylosaurus, Katana/Taser/Flame
   - Stage Traps, Story Intro, World Map, Daily Run, Training Dojo, Grade & Stats
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  const { W, H, Z_MIN, Z_MAX, Z_HIT_DEPTH, GRAVITY, clamp, rand, irand, TAU } = R;

  R.World = {
    state: 'title', // title | select | storyIntro | worldMap | stageIntro | bossDialogue | playing | stageClear | shop | paused | moves | medals | jukebox | stats | settings | nameEntry | gameover | victory
    stateTimer: 0,
    time: 0,
    titleIdle: 0,
    stageIdx: 0,
    heroIdx: 0,
    skinIdx: 0,
    modeIdx: 0, // 0=arcade, 1=story, ...
    diffIdx: R.getDifficultyIndex ? R.getDifficultyIndex(R.Settings && R.Settings.data && R.Settings.data.difficulty) : 1, // 0=easy, 1=normal, 2=hard, 3=arcade
    score: 0,
    gold: 0,
    hi: Number(R.store.get('rook_dino_hi', '0')) || 0,
    leaderboard: R.Leaderboard.load(),
    cloudSynced: false,
    scoreSubmitted: false,
    pendingOutcome: 'gameover',
    entryLetters: [0, 0, 0],
    entryPos: 0,
    shopSel: 0,
    shopMsg: '',
    shopMsgT: 0,

    lives: 3,
    continues: 2,
    combo: 0,
    comboTimer: 0,
    maxCombo: 0,
    kos: 0,
    camX: 0,
    lockMinX: 0,
    lockMaxX: 3450,
    activeZone: null,
    zoneQueue: [],
    zonesCleared: 0,
    goArrowTimer: 0,
    bossActive: false,
    bossRef: null,
    bossDialog: null,
    lastHitEnemy: null,
    lastHitTimer: 0,
    shake: 0,
    hitStop: 0,
    flash: 0,
    stageClearTimer: 0,
    gameOverLock: 0,
    trainScroll: 0,

    // Dynamic weather state
    dayProgress: 0,
    lightning: 0,
    lightningX: 480,
    lightningT: 5.5,

    // Special Mode sub-state (Boss Rush, Endless, Daily, Dojo)
    rushIdx: 0,
    rushTimer: 0,
    endlessWave: 1,
    endlessDelay: 0,
    dailyMod: null,
    dojoDmg: 0,
    dojoMaxDmg: 0,
    dojoWeaponIdx: 0,

    // Entities
    player: null,
    enemies: [],
    allies: [],
    props: [],
    geysers: [],
    pickups: [],
    projectiles: [],
    particles: [],
    popups: [],

    // Bonus Stages ("SMASH THE CAR!" & "DRONE GALLERY!")
    bonusCar: null,
    bonusTargets: [],
    bonusHits: 0,
    bonusSpawnT: 0,
    bonusTimer: 30,
    bonusResult: null,

    // Stage 2 Cadillac driving
    car: null,
    roadDist: 0,
    roadHazards: [],
    roadBoss: null,
    roadSpawnT: 0,
    chaseRex: null,

    // v5.0.0 + v6.0.0 Combat Juice, Traps, Cutscenes & Menus
    slashes: [],
    cracks: [],
    shockwaves: [],
    reticles: [],
    mounts: [],
    superFX: [],
    wallBounces: [],
    traps: [],
    tunnelSign: null,
    enrageCutIn: null,
    stylePts: 0,
    styleDecayT: 0,
    lastMoveTag: '',
    stageStartT: 0,
    stageHits: 0,
    stageDodges: 0,
    stageMaxCombo: 0,
    stageDeaths: 0,
    stageGrade: null,
    storyPanel: 0,
    storyTimer: 0,
    mapTimer: 0,
    nextStageTarget: 0,
    jukeboxTrackIdx: 0,
    jukeboxSfxIdx: 0,
    jukeboxSel: 0,
    settingsSel: 0,
    remapAction: null,
    medalToasts: [],
    koSlowMoT: 0,
    koBannerT: 0,
    parrySlowT: 0,
    counterSlowT: 0,
    pauseSel: 0,
    prevMenuState: 'title',
    challengeBannerT: 0,
    copyMsgT: 0,

    // v7.0.0 Ultimate Masterpiece State
    ngPlus: false,
    chromaticT: 0,
    titleSlamT: 1.0,
    attract: null,
    civilians: [],
    lifeShards: 0,
    branchPrompt: null,
    branchChosen: null,
    elevatorActive: false,
    elevatorScroll: 0,
    secretPortal: null,
    inSecretRoute: false,
    secretReturnStage: 0,
    clashQte: null,
    mutatorDraft: null,
    activeMutators: [],
    weather: null,
    photoMode: false,
    photoFilter: 0,
    photoFrame: 0,
    replayBuf: [],
    replayPlay: null,
    replaySampleT: 0,
    taTimer: 0,
    taGhostRec: [],
    taGhostBest: null,
    taSampleT: 0,
    raptorChase: null,
    randRng: null,
    fps: 60,
    lowQualityActive: false,
    lowFpsTimer: 0,
    parryCountRun: 0,
    skillSel: 0,
    charmSel: 0,
    palSlot: 0,
    palSwatch: 0,
    codexTab: 0,
    codexSel: 0,
    achPage: 0,
    chalSel: 0,

    // v8.0.0 Hyper CPS-2 Infinity State
    popupQueue: [],
    medalQueue: [],
    bossMods: { speed: false, armor: false, minions: false },
    stageRemixIdx: 0, // 0=normal, 1=night, 2=mirrored
    modeGridSel: 0,
    profileSel: 0,
    saveSlotSel: 1,
    saveCodeMsg: '',
    saveCodeMsgT: 0,
    endingGalleryIdx: 0,
    keyConflictMsg: '',
    keyConflictT: 0,
    lockTarget: null,
    acidPools: [],
    switches: [],
    rookLetters: [],
    rookFoundCount: 0,
    shopVan: null,
    shopVanOpen: false,
    shopVanSel: 0,
    worldEvents: [],
    worldEventTimer: 7,
    floodLevel: 0,
    floodTimer: 0,
    floodPhase: 'dry',
    windForce: 0,
    windTimer: 4.5,
    windActiveT: 0,
    alarmTimer: 0,
    alarmActive: false,
    checkpointX: 0,
    continueTimer: 0,
    continueCount: 9,
    tutorial: null,
    dojoHitboxes: false,
    dojoFrameData: null,
    finishPrompt: null,
    executeAnimT: 0,
    executeTarget: null,
    victoryPoseT: 0,
    weeklyActive: false,
    ironmanActive: false,

    // v9.0.0 Story & Titan Edition State
    storyActive: false,
    storyNodeIdx: 0,
    storyMapSel: 0,
    chapterIntro: null, // { chapterIdx, panelIdx, nodeIdx }
    storyDialog: null, // { panels, idx, mode, stageIdx, nodeIdx, heroId }
    storyChoice: null,
    storyArchiveSel: 0,
    storyMapChapter: 0,
    storyBark: null,
    endingReplayMode: 'ending', // 'ending' | 'intro'
    strikerIdx: 1, // #8 AI Striker hero index (always !== heroIdx, single-player AI only)
    strikerCd: 0,
    strikerEntity: null,
    hyperTurbo: false, // #21 Hyper Turbo 1.5x mutator
    tower: null, // #18 Roguelike 10-Floor Dino Tower state
    camZoom: 1.0, // #24 Dynamic camera micro-zoom
    camZoomTarget: 1.0,
    camZoomX: 480,
    camZoomY: 270,
    camZoomT: 0,
    decals: [], // #23 Persistent scorch/scuff marks
    casings: [], // #23 Ejected brass shell casings
    smears: [], // #23 Motion smear arcs
    particleBudget: 560, // #6 Auto performance particle budget
    dangerZone: false, // #12 <20% HP Danger Zone
    heartbeatT: 0,
    bountyTimer: 0, // #17 Timed 20s Bounty Hunter ambush
    bountyRef: null,
    bountySpawned: false,
    rescueBabies: [], // #22 Bonus Baby Dino Stampede Rescue
    rescueStampede: [],
    rescueCount: 0,
    rescueGoal: 8,
    rescueTimer: 24,
    rescueSpawnT: 0,
    lowGZones: [], // #19 Stage 13 Orbital Low-G jump pads
    laserGrids: [], // #19 Stage 13 Orbital cycling laser grids
    activeTip: null, // #29 One-line first-encounter tactical tip
    activeTipT: 0,
    touchEditorOpen: false, // #27 Mobile drag-and-drop touch layout editor
    infuseCycleIdx: 0, // #11 Elemental infusion core selector
    runHistorySel: 0 // #30 Run history log cursor
  };

  function getDiff() {
    return R.DIFFICULTIES[R.World.diffIdx] || R.DIFFICULTIES[1];
  }

  function getMode() {
    return R.MODES[R.World.modeIdx] || R.MODES[0];
  }

  function setShake(val) {
    if (R.Settings && R.Settings.data && !R.Settings.data.screenShake) return;
    const intensity = R.Settings && R.Settings.data ? Number(R.Settings.data.shakeIntensity) : 1;
    R.World.shake = Math.max(R.World.shake, val * Math.max(0, Math.min(1, Number.isFinite(intensity) ? intensity : 1)));
  }

  function setFlash(val) {
    if (R.Settings && R.Settings.data && R.Settings.data.reducedFlash) {
      R.World.flash = 0;
      return;
    }
    R.World.flash = Math.max(R.World.flash, val);
  }

  function triggerChromatic(dur) {
    if (R.Settings && R.Settings.data && R.Settings.data.reducedFlash) return;
    R.World.chromaticT = Math.max(R.World.chromaticT, dur || 0.32);
  }

  function getStyleRank() {
    const pts = R.World.stylePts || 0;
    const ranks = R.STYLE_RANKS || [{ rank: 'D', label: 'DULL', min: 0, mult: 1.0, color: '#94a3b8' }];
    let cur = ranks[0];
    for (let i = 0; i < ranks.length; i++) {
      if (pts >= ranks[i].min) cur = ranks[i];
    }
    return cur;
  }

  function addStyle(pts, tag) {
    const Wd = R.World;
    const bonus = tag && tag !== Wd.lastMoveTag ? 1.3 : 0.85;
    Wd.stylePts = clamp(Wd.stylePts + pts * bonus, 0, 420);
    Wd.styleDecayT = 2.6;
    if (tag) Wd.lastMoveTag = tag;
    if (Wd.stylePts >= 215) unlockMedal('style_sss');
  }

  const LEGACY_MEDAL_MAP = {
    first10: 'first_blood',
    combo8: 'combo_12',
    bosskill: 'boss_slayer',
    carwreck: 'car_wrecker',
    dinorider: 'dino_tamer',
    parry: 'shadow_dodge',
    overdrive: 'overdrive',
    maniac: 'maniac_clear'
  };

  // #7 Queued Medal/Achievement Banners (never stack on active combat popups!)
  function unlockMedal(id) {
    const mapped = LEGACY_MEDAL_MAP[id] || id;
    let meta = null;
    if (R.Achievements) {
      meta = R.Achievements.unlock(mapped);
    } else if (R.Medals) {
      meta = R.Medals.unlock(mapped);
    }
    if (!meta) return;
    const toast = {
      name: meta.name,
      desc: meta.reward ? meta.desc + ' (' + meta.reward + ')' : meta.desc,
      color: meta.color || '#fde047',
      t: 0,
      life: 3.1
    };
    const Wd = R.World;
    const inBusyFight =
      Wd.state === 'playing' &&
      (Wd.popups.length > 0 || Wd.combo > 0 || Wd.enemies.some((e) => e.hp > 0 && !e.def.dummy));
    if (inBusyFight || Wd.medalToasts.length > 0) {
      Wd.medalQueue.push(toast);
    } else {
      R.Audio.medal();
      Wd.medalToasts.push(toast);
    }
  }

  function spawnSlash(x, y, facing, radius, color) {
    R.World.slashes.push({
      x,
      y,
      facing: facing || 1,
      radius: radius || 46,
      color: color || '#fde047',
      t: 0,
      life: 0.16
    });
  }

  function spawnCrack(x, z, size) {
    const arr = R.World.cracks;
    if (arr.length > 18) arr.shift();
    arr.push({
      x,
      z: clamp(z, Z_MIN + 4, Z_MAX - 2),
      size: size || 30,
      seed: rand(0, TAU),
      t: 0,
      life: 6.5
    });
  }

  function spawnShockwave(x, z, maxR, color, dmg, from) {
    R.World.shockwaves.push({
      x,
      z,
      maxR: maxR || 190,
      color: color || '#f97316',
      dmg: dmg || 0,
      from: from || 'enemy',
      hitPlayer: false,
      t: 0,
      life: 0.52
    });
  }

  function checkSecretUnlock() {
    const Wd = R.World;
    if (Wd.score >= 15000 && R.Unlocks.unlockCyber()) {
      R.Audio.unlock();
      popup(Wd.camX + W / 2, 130, 'CYBER-ROOK UNLOCKED!', '#22d3ee', 2.3, 'ko', 4);
    }
  }

  function addScore(pts) {
    const Wd = R.World;
    if (getMode().id === 'dojo') return;
    const styleMult = getStyleRank().mult || 1.0;
    const ngMult = Wd.ngPlus ? 1.6 : 1.0;
    const remixMult = Wd.stageRemixIdx === 2 ? 1.2 : Wd.stageRemixIdx === 1 ? 1.15 : 1.0;
    const bm = Wd.bossMods || {};
    const bossModMult =
      (getMode().id === 'bossrush' || getMode().id === 'bossrushex')
        ? (bm.speed ? 1.25 : 1) * (bm.armor ? 1.25 : 1) * (bm.minions ? 1.3 : 1)
        : 1.0;
    Wd.score += Math.round(pts * getDiff().scoreMult * styleMult * ngMult * remixMult * bossModMult);
    if (Wd.score > Wd.hi) {
      Wd.hi = Wd.score;
      R.store.set('rook_dino_hi', Wd.hi);
    }
    if (R.Challenge && R.Challenge.active && !R.Challenge.active.beaten && Wd.score > R.Challenge.active.score) {
      R.Challenge.active.beaten = true;
      Wd.score += 2000;
      if (Wd.score > Wd.hi) {
        Wd.hi = Wd.score;
        R.store.set('rook_dino_hi', Wd.hi);
      }
      Wd.challengeBannerT = 3.5;
      R.Audio.unlock();
      popup(Wd.camX + W / 2, 130, 'CHALLENGE BEATEN! +2000', '#4ade80', 2.3, 'ko', 4);
    }
    checkSecretUnlock();
  }

  function addGold(amount, x, y) {
    if (!amount) return;
    const charmMult = R.CharmLoadout && R.CharmLoadout.has('midas') ? 1.4 : 1.0;
    const diffMult = (getDiff() && getDiff().goldMult) || 1.0;
    const val = Math.max(1, Math.round(amount * charmMult * diffMult));
    R.World.gold += val;
    if (x != null && y != null) popup(x, y, '+' + val + 'G', '#facc15', 1.65, 'status', 2);
  }

  // #1 STRICT Popup Stacking Fix: MAX 3 Popups on screen, Priority Queue, 4 Dedicated Offset Lanes!
  const MAX_ACTIVE_POPUPS = 2; // cap 2: route/HELP signs + combo counter stay readable
  const POPUP_LANES = {
    ko: { slotY: 132, prio: 4, life: 0.96, maxScale: 2.3 },
    combo: { slotY: 178, prio: 3, life: 0.86, maxScale: 2.0 },
    status: { slotY: 224, prio: 2, life: 0.82, maxScale: 1.8 },
    damage: { slotY: 268, prio: 1, life: 0.65, maxScale: 1.75 }
  };
  const POPUP_SLOT_YS = [146, 192, 238];

  // #24 Dynamic Camera Micro-Zoom Helper (toggleable in Settings!)
  function triggerCamZoom(targetZoom, worldX, worldY, dur) {
    if (R.Settings && R.Settings.data && R.Settings.data.cameraZoom === false) return;
    const Wd = R.World;
    Wd.camZoomTarget = clamp(targetZoom || 1.12, 1.0, 1.24);
    Wd.camZoomX = clamp((worldX != null ? worldX - (Wd.camX || 0) : W / 2), 180, W - 180);
    Wd.camZoomY = clamp(worldY != null ? worldY : H * 0.58, 150, H - 110);
    Wd.camZoomT = Math.max(Wd.camZoomT || 0, dur || 0.45);
  }

  // #23 Sprite Juice: Smear Arcs, Shell Casings & Persistent Scorch/Scuff Decals
  function spawnSmear(x, y, facing, radius, color) {
    const Wd = R.World;
    if (Wd.smears.length > 18) Wd.smears.shift();
    Wd.smears.push({ x, y, facing: facing || 1, r: radius || 52, color: color || '#fde047', t: 0, life: 0.16 });
  }

  function spawnCasing(x, z, y, facing) {
    const Wd = R.World;
    if (Wd.casings.length > (Wd.lowQualityActive ? 14 : 42)) Wd.casings.shift();
    Wd.casings.push({
      x,
      z: clamp(z + rand(-6, 6), Z_MIN + 4, Z_MAX - 4),
      y: y || 50,
      vx: -(facing || 1) * rand(75, 160),
      vy: rand(160, 260),
      rot: rand(0, TAU),
      vr: rand(-18, 18),
      t: 0,
      life: 2.2
    });
  }

  function spawnDecal(x, z, kind, size) {
    const Wd = R.World;
    const maxD = Wd.lowQualityActive ? 12 : 34;
    if (Wd.decals.length >= maxD) Wd.decals.shift();
    Wd.decals.push({ x, z: clamp(z, Z_MIN + 4, Z_MAX - 4), kind: kind || 'scorch', size: size || 28, t: 0, life: 16 });
  }

  // #29 First-Encounter One-Line Tactical Tip Helper
  function showTacticalTip(key) {
    if (!R.TacticalTips) return;
    const text = R.TacticalTips.trigger(key);
    if (text) {
      R.World.activeTip = text;
      R.World.activeTipT = 5.2;
    }
  }

  function classifyPopup(str, laneOpt, prioOpt) {
    if (laneOpt && POPUP_LANES[laneOpt]) {
      const cfg = POPUP_LANES[laneOpt];
      return { lane: laneOpt, prio: prioOpt != null ? prioOpt : cfg.prio, cfg };
    }
    const u = str.toUpperCase();
    if (/KO|K\.O|EXECUTE|CLASH|PARRY|REFLECT|PART BROKEN|BREAKER|1UP|R-O-O-K|SUPER|STAGGER|GUARD BREAK|UNLOCKED|CHALLENGE|VICTORY|TITAN|NEMESIS|MYTHIC|STRIKER/.test(u)) {
      return { lane: 'ko', prio: prioOpt != null ? prioOpt : 4, cfg: POPUP_LANES.ko };
    }
    if (/COMBO|AIR|COUNTER|BOUNCE|OTG|FINISHER|BACK STRIKE|CHARGE|EX |STANCE|TOO FAR|ESCAPED|TECH|CRIT|DASH|CANCEL|SLAM|PUNCH|KICK|TAUNT|TACKLE|SWEEP|DIVEKICK|REVERSAL|DISARM|SHATTER/.test(u)) {
      return { lane: 'combo', prio: prioOpt != null ? prioOpt : 3, cfg: POPUP_LANES.combo };
    }
    if (/^[+-]?\d+!?$/.test(u.trim())) {
      return { lane: 'damage', prio: prioOpt != null ? prioOpt : 1, cfg: POPUP_LANES.damage };
    }
    return { lane: 'status', prio: prioOpt != null ? prioOpt : 2, cfg: POPUP_LANES.status };
  }

  function assignPopupSlot(entry) {
    const arr = R.World.popups;
    const usedSlots = {};
    for (let i = 0; i < arr.length; i++) usedSlots[arr[i].slot] = true;
    const pref = entry.lane === 'ko' ? [0, 1, 2] : entry.lane === 'combo' ? [1, 0, 2] : [2, 1, 0];
    let slot = pref[0];
    for (let i = 0; i < pref.length; i++) {
      if (!usedSlots[pref[i]]) {
        slot = pref[i];
        break;
      }
    }
    entry.slot = slot;
    entry.y = POPUP_SLOT_YS[slot];
    entry.baseY = entry.y;
    return entry;
  }

  function flushPopupQueue() {
    const Wd = R.World;
    while (Wd.popups.length < MAX_ACTIVE_POPUPS && Wd.popupQueue.length > 0) {
      Wd.popupQueue.sort((a, b) => b.prio - a.prio);
      const next = Wd.popupQueue.shift();
      const camX = Wd.camX || 0;
      const minX = camX + Math.max(210, next.padX || 120);
      const maxX = camX + W - Math.max(260, next.padX || 120);
      next.x = clamp(next.x, minX, Math.max(minX, maxX));
      Wd.popups.push(assignPopupSlot(next));
    }
  }

  function popup(x, y, text, color, scale, laneOpt, prioOpt) {
    const Wd = R.World;
    const arr = Wd.popups;
    const str = String(text || '').slice(0, 26);
    if (!str) return;
    const cls = classifyPopup(str, laneOpt, prioOpt);
    const sc = Math.min(cls.cfg.maxScale, scale || 2);
    const estW = Math.max(56, str.length * sc * 5.6 + 18);
    const padX = Math.min(205, estW * 0.52 + 16);
    const camX = Wd.camX || 0;
    // #1 & #5 Strictly clamp popup X inside the safe center arena corridor away from left/right HUD!
    const minX = camX + Math.max(210, padX);
    const maxX = camX + W - Math.max(260, padX);
    const px = clamp(x != null ? x : camX + W / 2, minX, Math.max(minX, maxX));

    const entry = {
      x: px,
      y: cls.cfg.slotY,
      baseY: cls.cfg.slotY,
      slot: 0,
      lane: cls.lane,
      prio: cls.prio,
      padX,
      text: str,
      color: color || '#fde047',
      scale: sc,
      t: 0,
      life: cls.cfg.life
    };

    // Replace existing popup in the same lane cleanly (no two popups ever share a lane!)
    const sameIdx = arr.findIndex((o) => o.lane === entry.lane);
    if (sameIdx >= 0) {
      if (entry.prio >= arr[sameIdx].prio) {
        entry.slot = arr[sameIdx].slot;
        entry.y = POPUP_SLOT_YS[entry.slot];
        entry.baseY = entry.y;
        arr[sameIdx] = entry;
      } else if (Wd.popupQueue.length < 6) {
        Wd.popupQueue.push(entry);
      }
      return;
    }

    if (arr.length < MAX_ACTIVE_POPUPS) {
      arr.push(assignPopupSlot(entry));
      return;
    }

    // Hard cap reached (2 active): evict strictly lower-priority active popup, else queue
    let lowIdx = -1;
    let lowPrio = entry.prio;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i].prio < lowPrio) {
        lowPrio = arr[i].prio;
        lowIdx = i;
      }
    }
    if (lowIdx >= 0) {
      const displaced = arr[lowIdx];
      entry.slot = displaced.slot;
      entry.y = POPUP_SLOT_YS[entry.slot];
      entry.baseY = entry.y;
      arr[lowIdx] = entry;
      if (displaced.prio >= 2 && Wd.popupQueue.length < 5) {
        displaced.t = 0;
        Wd.popupQueue.push(displaced);
      }
    } else if (entry.prio >= 2 && Wd.popupQueue.length < 5) {
      Wd.popupQueue.push(entry);
    }
  }

  // v16.0.0 Zero-GC Particle Object Pool + In-Place Array Compaction
  const particlePool = [];
  const PARTICLE_POOL_MAX = 600;
  let particleCursor = 0;

  function acquireParticle(x, y, vx, vy, life, size, color, grav, shape, rot, vr) {
    const pt = particlePool.length > 0 ? particlePool.pop() : {};
    pt.x = x;
    pt.y = y;
    pt.vx = vx;
    pt.vy = vy;
    pt.t = 0;
    pt.life = life;
    pt.size = size;
    pt.color = color;
    pt.grav = grav;
    pt.shape = shape;
    pt.rot = rot;
    pt.vr = vr;
    return pt;
  }

  function pushPooledParticle(parts, budget, x, y, vx, vy, life, size, color, grav, shape, rot, vr) {
    if (parts.length >= budget) {
      // Overwrite ring slot in O(1) instead of O(n) parts.shift()!
      const slot = parts[particleCursor % parts.length];
      particleCursor = (particleCursor + 1) % parts.length;
      if (slot) {
        slot.x = x; slot.y = y; slot.vx = vx; slot.vy = vy;
        slot.t = 0; slot.life = life; slot.size = size; slot.color = color;
        slot.grav = grav; slot.shape = shape; slot.rot = rot; slot.vr = vr;
        return;
      }
    }
    parts.push(acquireParticle(x, y, vx, vy, life, size, color, grav, shape, rot, vr));
  }

  function compactInPlace(arr, keepFn, recyclePool, poolMax) {
    if (!arr || !arr.length) return arr;
    let w = 0;
    for (let i = 0; i < arr.length; i++) {
      const item = arr[i];
      if (keepFn(item)) {
        if (w !== i) arr[w] = item;
        w++;
      } else if (recyclePool && recyclePool.length < (poolMax || PARTICLE_POOL_MAX)) {
        recyclePool.push(item);
      }
    }
    arr.length = w;
    return arr;
  }

  function burst(x, y, n, colors, speed, life, size, grav, shape) {
    const Wd = R.World;
    const parts = Wd.particles;
    // #6 Auto Performance Particle Budget Scaling
    const budget = Wd.particleBudget || 560;
    const scaleN = budget <= 80 ? 0.35 : budget <= 160 ? 0.55 : budget <= 300 ? 0.75 : 1.0;
    const count = Math.max(1, Math.round(n * scaleN));
    const gVal = grav == null ? 680 : grav;
    const shVal = shape || 'rect';
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU);
      const s = rand(speed * 0.25, speed);
      pushPooledParticle(
        parts, budget,
        x, y,
        Math.cos(a) * s,
        Math.sin(a) * s - speed * 0.22,
        rand(life * 0.55, life),
        rand(size * 0.55, size),
        colors[irand(0, colors.length - 1)],
        gVal, shVal, rand(0, TAU), rand(-11, 11)
      );
    }
  }

  function dust(x, z, n) {
    const Wd = R.World;
    const parts = Wd.particles;
    const budget = Wd.particleBudget || 560;
    if (budget <= 90 && Math.random() < 0.5) return;
    for (let i = 0; i < n; i++) {
      pushPooledParticle(
        parts, budget,
        x + rand(-14, 14),
        z + rand(-3, 3),
        rand(-55, 55),
        rand(-34, -8),
        rand(0.28, 0.55),
        rand(4, 10),
        'rgba(203,190,170,',
        -35, 'dust', 0, 0
      );
    }
  }

  function hitSpark(x, y, heavy) {
    const Wd = R.World;
    const parts = Wd.particles;
    const budget = Wd.particleBudget || 560;
    pushPooledParticle(
      parts, budget,
      x, y, 0, 0,
      heavy ? 0.2 : 0.14,
      heavy ? 34 : 22,
      heavy ? '#fde047' : '#ffffff',
      0, 'star', rand(0, TAU), 0
    );
    burst(
      x,
      y,
      heavy ? 16 : 8,
      heavy ? ['#fde047', '#f97316', '#ef4444', '#fff'] : ['#fff', '#fde68a', '#38bdf8'],
      heavy ? 320 : 210,
      heavy ? 0.38 : 0.24,
      heavy ? 5 : 3.5,
      420
    );
  }

  function explodeArea(x, z, radius, dmg, label, hurtsPlayer) {
    const Wd = R.World;
    R.Audio.boom();
    setShake(15);
    setFlash(0.28);
    spawnCrack(x, z, Math.max(36, radius * 0.26));
    burst(x, z - 28, 52, ['#ef4444', '#f97316', '#fde047', '#fff', '#475569'], 400, 0.78, 7, 250);
    if (label) popup(x, z - 94, label, '#fde047', 3);
    hitPropsInRange(x - radius * 0.7, z, radius * 1.4, 1);
    for (const e of Wd.enemies) {
      if (e.state === 'dead') continue;
      if (Math.abs(e.x - x) < radius && Math.abs(e.z - z) < radius * 0.55) {
        const finalD = hurtsPlayer ? Math.round(dmg * 0.55) : dmg;
        if (hurtsPlayer) popup(e.x, e.z - 114, 'FRIENDLY FIRE!', '#fb923c', 1.7);
        damageEnemy(e, finalD, (e.x >= x ? 1 : -1) * 350, 380, true, e.x, e.z - 52, { styleTag: 'boom' });
      }
    }
    if (hurtsPlayer && Wd.player && Math.abs(Wd.player.x - x) < radius * 0.78 && Math.abs(Wd.player.z - z) < radius * 0.45 && Wd.player.y < 52) {
      damagePlayer(Math.round(dmg * 0.6), Wd.player.x >= x ? 1 : -1, true);
    }
    if (Wd.bonusCar && Wd.bonusCar.hp > 0 && Math.abs(Wd.bonusCar.x - x) < radius + 75) {
      damageBonusCar(dmg, x);
    }
    if (Wd.bonusTargets.length > 0) {
      for (const t of Wd.bonusTargets) {
        if (!t.dead && Math.abs(t.x - x) < radius + 24 && Math.abs(t.z - z) < radius * 0.6) {
          hitBonusTarget(t, x);
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     FRIENDLY TRICERATOPS STAMPEDE!
     ------------------------------------------------------------------------ */
  function spawnTriceratops(z) {
    const Wd = R.World;
    R.Audio.stampede();
    unlockMedal('dinorider');
    setShake(12);
    popup(Wd.camX + W / 2, 155, 'TRICERATOPS STAMPEDE!!', '#4ade80', 3.1);
    Wd.allies.push({
      type: 'triceratops',
      x: Wd.camX - 110,
      z: clamp(z || 420, Z_MIN + 24, Z_MAX - 18),
      vx: 520,
      anim: 0,
      hitIds: Object.create(null)
    });
  }

  /* ------------------------------------------------------------------------
     ENTITY FACTORIES (v7.0.0: Skill Tree, Charms, Elites, Armor, Statuses)
     ------------------------------------------------------------------------ */
  function createPlayer(heroIdx) {
    const hero = R.HEROES[heroIdx] || R.HEROES[0];
    const sk = R.SkillTree ? R.SkillTree.getBonuses(hero.id) : { maxHp: 0, powerMult: 1, rageMult: 1, critAdd: 0, guardAdd: 0 };
    const hm = R.HeroMastery ? R.HeroMastery.get(hero.id) : { dmgBonus: 0, rageBonus: 0, rank: 1 };
    const bulwark = R.CharmLoadout && R.CharmLoadout.has('bulwark') ? 1.4 : 1.0;
    const diff = getDiff();
    const maxHp = hero.maxHp + (sk.maxHp || 0);
    const maxGuard = Math.round((100 + (sk.guardAdd || 0)) * bulwark);
    return {
      hero,
      x: 190,
      z: 420,
      y: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      facing: 1,
      hp: maxHp,
      maxHp,
      guard: maxGuard,
      maxGuard,
      blocking: false,
      blockStartT: -10,
      guardBreakT: 0,
      tauntT: 0,
      rage: R.CharmLoadout && R.CharmLoadout.has('fury') ? 50 : 0,
      rageT: 0,
      rageMult: ((sk.rageMult || 1.0) + (hm.rageBonus || 0)) * (diff.exGainMult || 1.0),
      critAdd: sk.critAdd || 0,
      powerBonus: ((sk.powerMult || 1.0) + (hm.dmgBonus || 0)) * (diff.heroDmgMult || 1.0),
      phoenixLeft: R.CharmLoadout && R.CharmLoadout.has('phoenix') ? 1 : 0,
      carrying: null,
      mountedRaptor: null,
      mountTailFlashT: 0,
      dodgeWindow: 0,
      // v8.0.0 Combat Depth Fields
      stance: 'speed', // 'speed' | 'power' (#14)
      stanceFlashT: 0,
      doubleJumpUsed: false, // #11
      airDashUsed: false, // #11
      airDashT: 0,
      chargeT: 0, // #12
      chargeTier: 0,
      grabbedBy: null, // #15
      grabEscapeMash: 0,
      lassoedBy: null,
      lassoEscapeMash: 0,
      idleT: 0, // #50
      inputBuf: { attack: 0, heavy: 0, jump: 0, special: 0, dash: 0 }, // #9
      state: 'idle',
      stateT: 0,
      anim: 0,
      comboStep: 0,
      comboWindow: 0,
      comboBranch: 'light',
      weaponCombo: 0,
      hitDealt: false,
      invuln: 1.0,
      flash: 0,
      weapon: null,
      grabTarget: null,
      grabHits: 0,
      grabTimer: 0,
      dashDir: 0,
      lastTapDir: 0,
      lastTapTime: -1,
      dashing: false,
      afterimages: [],
      status: { burn: 0, freeze: 0, shock: 0, poison: 0 },
      statusTickT: 0
    };
  }

  function createEnemy(typeId, x, z, hpScale, forceElite) {
    const Wd = R.World;
    if (typeId === 'punk' && getMode().id !== 'dojo' && Wd.stageIdx >= 3) {
      const specialists = (Wd.enemies || []).filter((enemy) => enemy && enemy.state !== 'dead' && (enemy.def.counterfighter || enemy.def.commander)).length;
      if (specialists < 1 && Math.random() < 0.075) typeId = 'counterfighter';
      else if (specialists < 1 && Math.random() < 0.035) typeId = 'commander';
    }
    const def = R.ENEMY_TYPES[typeId] || R.ENEMY_TYPES.punk;
    const diff = getDiff();
    if (R.Codex && typeId !== 'dummy') R.Codex.markSeen(typeId);

    // #12 & v16.0.0 Telegraphed Elite Enemy Variants (Armored, Swift, Vampiric, Explosive)
    // Spawns from mid-game (stage >= 2 or wave >= 2 or Endless/Tower/NG+) with active cap <= 2 for 60 FPS clarity!
    let elite = forceElite || null;
    let eliteMod = (elite && R.ELITE_MODIFIERS && R.ELITE_MODIFIERS[elite]) ? elite : null;
    if (!elite && !def.boss && !def.dummy && getMode().id !== 'dojo') {
      let activeElites = 0;
      for (let i = 0; i < Wd.enemies.length; i++) {
        const oe = Wd.enemies[i];
        if (oe && oe.state !== 'dead' && oe.hp > 0 && oe.elite) activeElites++;
      }
      const modeId = getMode().id;
      const midGameReady = (Wd.stageIdx >= 1) || (Wd.zonesCleared >= 1) || modeId === 'endless' || modeId === 'tower' || Wd.ngPlus;
      if (activeElites < 2 && midGameReady) {
        const roll = Math.random();
        const nightBoost = Wd.stageRemixIdx === 1 ? 0.06 : 0;
        const diffBoost = diff.id === 'hard' ? 0.06 : diff.id === 'arcade' ? 0.03 : 0;
        const eliteChance = (Wd.ngPlus ? 0.24 : 0.14) + nightBoost + diffBoost;
        if (roll < eliteChance && R.ELITE_MOD_KEYS && R.ELITE_MOD_KEYS.length) {
          eliteMod = R.ELITE_MOD_KEYS[irand(0, R.ELITE_MOD_KEYS.length - 1)];
          elite = eliteMod;
        }
      }
    }
    const modDef = eliteMod && R.ELITE_MODIFIERS ? R.ELITE_MODIFIERS[eliteMod] : null;

    const isRush = getMode().id === 'bossrush' || getMode().id === 'bossrushex';
    const bm = isRush && Wd.bossMods ? Wd.bossMods : {};
    const ngHp = Wd.ngPlus ? 1.28 : 1.0;
    const eliteHp = modDef ? modDef.hpMult : elite === 'gold' ? 1.65 : elite === 'silver' ? 1.38 : 1.0;
    const scaledHp = Math.max(20, Math.round(def.hp * diff.enemyHp * (hpScale || 1) * ngHp * eliteHp));
    const baseArmor = (def.armorMax || 0) + (modDef ? modDef.armorAdd : elite ? 55 : 0);
    const armorMax = def.boss && bm.armor ? Math.round(baseArmor * 1.6) : baseArmor;
    const isFlyer = !!(def.flyer || def.flying);
    const hasPart = !!(def.partName && (def.boss || def.turretBoss));
    const partMax = hasPart ? Math.round(scaledHp * 0.36) : 0;

    // #29 First-Encounter Tactical Tip trigger on specialty foes
    if (typeId === 'phalanx' || typeId === 'sniper' || typeId === 'bomber_dino' || typeId === 'burrower' || typeId === 'tele_ninja' || typeId === 'brute_grab' || typeId === 'lasso_trap' || typeId === 'bounty_hunter' || typeId === 'boss_titan') {
      showTacticalTip(typeId);
    }

    // #13 Multi-Part Screen-Spanning Omega Dino-Titan Parts!
    const titanParts = def.titanBoss ? {
      leftClaw: { name: 'LEFT CLAW', hp: Math.round(scaledHp * 0.32), maxHp: Math.round(scaledHp * 0.32), broken: false, slamCd: 2.2 },
      rightCannon: { name: 'RIGHT CANNON', hp: Math.round(scaledHp * 0.32), maxHp: Math.round(scaledHp * 0.32), broken: false, fireCd: 2.8 },
      core: { name: 'CORE REACTOR', hp: Math.round(scaledHp * 0.36), maxHp: Math.round(scaledHp * 0.36), exposed: false, beamCd: 4.5 }
    } : null;

    return {
      id: Math.random().toString(36).slice(2, 8),
      type: typeId,
      def,
      elite,
      eliteMod,
      rivalHero: def.rival && Wd.player ? Wd.player.hero : null,
      x,
      z: clamp(z, Z_MIN + 8, Z_MAX - 8),
      y: isFlyer ? 82 : 0,
      vx: 0,
      vz: 0,
      vy: 0,
      facing: -1,
      hp: scaledHp,
      maxHp: scaledHp,
      armor: armorMax,
      maxArmor: armorMax,
      speedMod: (def.boss && bm.speed ? 1.3 : 1.0) * (modDef ? modDef.speedMult : 1.0),
      staggerBrokenT: 0,
      parryOpenT: 0,
      postAttackT: 0,
      groundBounce: false,
      otgUsed: false,
      juggleCount: 0, // #18 Juggle gravity scaling + air-tech
      // #29 Boss Elemental Weakness & Breakable Part
      weakElem: def.weakElem || null,
      partName: hasPart ? def.partName : null,
      partDrop: hasPart ? def.partDrop || 'gold' : null,
      partHp: partMax,
      partMaxHp: partMax,
      partBroken: false,
      // #10 Disarm & Shield Shatter + #13 Titan Parts + #14 Nemesis + #16 Synergy
      shieldBroken: false,
      disarmed: false,
      titanParts,
      isNemesis: false,
      nemesisName: null,
      nemesisBounty: null,
      synergyCd: rand(2.2, 4.0),
      synergyBuffT: 0,
      // #21-28 Specialized v8 Enemy Timers
      sniperAimT: 0,
      sniperTargetY: 0,
      bombFuseT: def.bomberDino ? rand(4.2, 5.8) : 0,
      bombBeepT: 0.45,
      bombThrown: false,
      burrowState: def.burrower ? 'surface' : null,
      burrowT: def.burrower ? rand(1.4, 2.6) : 0,
      teleCd: def.teleNinja ? rand(2.2, 3.6) : 0,
      teleVanishT: 0,
      mimicHidden: !!def.mimic,
      turretAngle: 0,
      lassoWindT: 0,
      lassoCd: def.lassoTrap ? rand(1.6, 2.8) : 0,
      minionCd: def.boss && bm.minions ? 6.5 : 0,
      status: { burn: 0, freeze: 0, shock: 0, poison: 0 },
      statusTickT: 0,
      heldWeapon: null,
      calledBackup: false,
      retreatT: 0,
      factionTarget: null,
      summonCd: rand(4.5, 6.8),
      healCd: rand(3.5, 5.5),
      desperation: false,
      despHazardT: 2.2,
      state: 'approach',
      stateT: 0,
      aiT: rand(0.35, 1.0),
      specialCd: rand(3.0, 5.2),
      anim: rand(0, 10),
      flash: 0,
      stunT: 0,
      mutated: false,
      hitDealt: false,
      flankSide: Math.random() < 0.5 ? -1 : 1,
      flankZ: rand(-26, 26),
      armorHits: def.armor || (elite ? 1 : 0),
      bossPhase: 1
    };
  }

  // v13.1 gameplay hook bridge (js/v13/gameplay.js); returns undefined when absent.
  function v13Hook(name, a, b, c) {
    const G = R.V13 && R.V13.gameplay;
    if (!G || typeof G[name] !== 'function') return undefined;
    try { return G[name](a, b, c); } catch (_) { return undefined; }
  }

  function spawnPickup(x, z, drop) {
    if (!drop) return;
    R.World.pickups.push({
      kind: drop.kind,
      id: drop.id,
      x,
      z: clamp(z, Z_MIN + 10, Z_MAX - 10),
      y: 26,
      vy: 240,
      vx: rand(-55, 55),
      t: 0,
      life: 24
    });
  }

  function showBossDialogue(name, role, quote, type) {
    const Wd = R.World;
    // #24 Dynamic Camera Micro-Zoom on Boss Intro!
    if (Wd.bossRef) triggerCamZoom(1.14, Wd.bossRef.x, Wd.bossRef.z - 65, 1.1);
    // Story Mode: Play comic-panel pre-boss cutscene if available (not for Secret Vault Boss)!
    if (Wd.storyActive && type !== 'boss_secret') {
      // Pre-mission scenes already set the fight. Keep the boss quote card, then clash.
      const displayName = type === 'boss_rival' && Wd.player ? 'DARK ' + Wd.player.hero.name : name;
      Wd.bossDialog = { name: displayName, role, quote, type, timer: 2.2 };
      Wd.state = 'bossDialogue';
      R.Audio.playMusic(type === 'boss_titan' ? 'orbital' : 'boss');
      if (type === 'boss_rex' || type === 'boss_fessenden' || type === 'boss_apex' || type === 'boss_titan') R.Audio.roar();
      else if (type === 'boss_conductor') R.Audio.trainHorn();
      else R.Audio.confirm();
      return;
    }
    const displayName = type === 'boss_rival' && Wd.player ? 'DARK ' + Wd.player.hero.name : name;
    Wd.bossDialog = { name: displayName, role, quote, type, timer: 2.5 };
    Wd.state = 'bossDialogue';
    R.Audio.playMusic(type === 'boss_titan' ? 'orbital' : 'boss');
    if (type === 'boss_rex' || type === 'boss_fessenden' || type === 'boss_apex' || type === 'boss_secret' || type === 'boss_titan') R.Audio.roar();
    else if (type === 'boss_conductor') R.Audio.trainHorn();
    else R.Audio.confirm();
  }

  // #18 Interactive Boss-Intro Clash QTE!
  function startBossClashQTE() {
    const Wd = R.World;
    if (!Wd.bossRef || Wd.bossRef.hp <= 0 || getMode().id === 'dojo') {
      Wd.state = 'playing';
      return;
    }
    Wd.clashQte = {
      t: 2.4,
      maxT: 2.4,
      power: 44, // 0..100 (>=56 wins!)
      bossName: Wd.bossRef.rivalHero ? 'DARK ' + Wd.bossRef.rivalHero.name : Wd.bossRef.def.name,
      mashPulse: 0
    };
    Wd.state = 'clashQte';
    R.Audio.clashHit();
  }

  /* ------------------------------------------------------------------------
     STAGE & SPECIAL MODE LOADING (Story, Tower, All 12 Modes + 14 Stages!)
     ------------------------------------------------------------------------ */
  function resetArenaEntities() {
    const Wd = R.World;
    Wd.camX = 0;
    Wd.lockMinX = 0;
    Wd.activeZone = null;
    Wd.zoneQueue = [];
    Wd.zonesCleared = 0;
    Wd.goArrowTimer = 0;
    Wd.bossActive = false;
    Wd.bossArenaPhase = 0;
    Wd.bossArenaPulse = 0;
    Wd.bossRef = null;
    Wd.bossDialog = null;
    Wd.clashQte = null;
    Wd.lastHitEnemy = null;
    Wd.lastHitTimer = 0;
    Wd.enemies = [];
    Wd.allies = [];
    Wd.civilians = [];
    Wd.geysers = [];
    Wd.pickups = [];
    Wd.projectiles = [];
    Wd.particles = [];
    Wd.popups = [];
    Wd.popupQueue = [];
    Wd.acidPools = [];
    Wd.switches = [];
    Wd.rookLetters = [];
    Wd.rookFoundCount = 0;
    Wd.shopVan = null;
    Wd.shopVanOpen = false;
    Wd.worldEvents = [];
    Wd.worldEventTimer = rand(6, 11);
    Wd.floodLevel = 0;
    Wd.floodTimer = 8;
    Wd.floodPhase = 'dry';
    Wd.windForce = 0;
    Wd.windTimer = 4.5;
    Wd.windActiveT = 0;
    Wd.alarmTimer = 7.5;
    Wd.alarmActive = false;
    Wd.lockTarget = null;
    Wd.finishPrompt = null;
    Wd.checkpointX = 0;
    Wd.slashes = [];
    Wd.cracks = [];
    Wd.shockwaves = [];
    Wd.reticles = [];
    Wd.mounts = [];
    Wd.superFX = [];
    Wd.wallBounces = [];
    Wd.traps = [];
    Wd.tunnelSign = null;
    Wd.enrageCutIn = null;
    Wd.branchPrompt = null;
    Wd.branchChosen = null;
    Wd.elevatorActive = false;
    Wd.elevatorScroll = 0;
    Wd.secretPortal = null;
    Wd.weather = null;
    Wd.koSlowMoT = 0;
    Wd.koBannerT = 0;
    Wd.parrySlowT = 0;
    Wd.counterSlowT = 0;
    Wd.chromaticT = 0;
    Wd.replayBuf = [];
    Wd.replayPlay = null;
    Wd.replaySampleT = 0;
    Wd.roadHazards = [];
    Wd.roadBoss = null;
    Wd.roadDist = 0;
    Wd.roadSpawnT = 1.0;
    Wd.chaseRex = null;
    Wd.raptorChase = null;
    Wd.bonusCar = null;
    Wd.bonusTargets = [];
    Wd.bonusHits = 0;
    Wd.bonusSpawnT = 0.2;
    Wd.bonusResult = null;
    // v9 Arena Reset
    Wd.decals = [];
    Wd.casings = [];
    Wd.smears = [];
    Wd.strikerEntity = null;
    Wd.bountyTimer = 0;
    Wd.bountyRef = null;
    Wd.bountySpawned = false;
    Wd.rescueBabies = [];
    Wd.rescueStampede = [];
    Wd.rescueCount = 0;
    Wd.lowGZones = [];
    Wd.laserGrids = [];
    // v17.0.0 Stage 7-9 gimmicks (Dockyards barge sway, Quarry amber pools & boulders, Substation Tesla floor grid)
    Wd.amberPools = [];
    Wd.teslaZones = [];
    Wd.quarryBoulderT = 5.5;
    Wd.bargeSway = 0;
    Wd.camZoom = 1.0;
    Wd.camZoomTarget = 1.0;
    Wd.camZoomT = 0;
    Wd.dangerZone = false;
    Wd.dayProgress = 0;
    Wd.lightning = 0;
    Wd.lightningT = rand(4.5, 8.5);
    Wd.stageStartT = Wd.time;
    Wd.stageHits = 0;
    Wd.stageDodges = 0;
    Wd.stageMaxCombo = 0;
    Wd.stageDeaths = 0;
    Wd.stageGrade = null;
    const baseTempo = (Wd.dailyMod && Wd.dailyMod.tempo ? Wd.dailyMod.tempo : 1.0) * (Wd.hyperTurbo ? 1.18 : 1.0);
    if (R.Audio.setTempoMult) R.Audio.setTempoMult(baseTempo);
    if (R.Audio.setAdaptiveState) R.Audio.setAdaptiveState({ combo: 0, lowHp: false, bossPhase2: false });
  }

  function loadStage(idx) {
    const Wd = R.World;
    Wd.inSecretRoute = false;
    Wd.stageIdx = clamp(idx, 0, R.STAGES.length - 1);
    const st = R.STAGES[Wd.stageIdx];
    const isRand = getMode().id === 'randomizer';
    const rng = isRand && R.Randomizer ? R.Randomizer.createRng(Wd.stageIdx) : null;
    Wd.randRng = rng;
    resetArenaEntities();
    Wd.lockMaxX = st.length;

    // #25 Weather with Gameplay Effects (Rain=slippery, Fog=visibility, Heat=faster RAGE, Wind=gusts)
    if (isRand && rng) {
      const weathers = [null, 'rain', 'fog', 'heat', 'wind'];
      Wd.weather = weathers[Math.floor(rng() * weathers.length)];
    } else {
      Wd.weather = st.weather || null;
    }

    if (!Wd.player) {
      Wd.player = createPlayer(Wd.heroIdx);
    } else {
      const p = Wd.player;
      p.x = st.mode === 'bonusCar' || st.mode === 'bonusTarget' ? 230 : 180;
      p.z = 425;
      p.y = 0;
      p.vx = 0;
      p.vz = 0;
      p.vy = 0;
      p.facing = 1;
      p.state = 'idle';
      p.stateT = 0;
      p.grabTarget = null;
      p.grabbedBy = null;
      p.lassoedBy = null;
      p.carrying = null;
      p.mountedRaptor = null;
      p.blocking = false;
      p.guard = p.maxGuard;
      p.guardBreakT = 0;
      p.tauntT = 0;
      p.dodgeWindow = 0;
      p.invuln = 1.4;
      p.hp = clamp(p.hp + Math.round(p.maxHp * 0.35), 1, p.maxHp);
      if (R.CharmLoadout && R.CharmLoadout.has('fury')) p.rage = Math.max(p.rage, 50);
    }

    // #35 Time Attack Ghost Loader
    if (getMode().id === 'timeattack') {
      Wd.taTimer = 0;
      Wd.taGhostRec = [];
      Wd.taSampleT = 0;
      Wd.taGhostBest = R.TimeAttack ? R.TimeAttack.getBest(Wd.stageIdx) : null;
    }

    const wKeys = Object.keys(R.WEAPONS);
    Wd.props = [];
    (st.props || []).forEach((pr) => {
      // #27 Disguised Mimic Crates spawn as hidden mimic enemies!
      if (pr.type === 'mimicCrate') {
        Wd.enemies.push(createEnemy('mimic', pr.x, pr.z, 1));
        return;
      }
      let drop = pr.drop;
      if (isRand && rng && drop && drop.kind === 'weapon') {
        drop = { kind: 'weapon', id: wKeys[Math.floor(rng() * wKeys.length)] };
      }
      const maxHp = pr.type === 'parkedCar' ? 6 : pr.type === 'secretVault' ? 4 : 2;
      Wd.props.push({
        type: pr.type,
        x: pr.x,
        z: pr.z,
        hp: maxHp,
        maxHp,
        wobble: 0,
        drop
      });
    });

    // #15 Support Raptor, Armored Stegosaurus & Acid Dilophosaurus Mounts!
    Wd.mounts = (st.mounts || []).map((m) => ({ x: m.x, z: m.z, kind: m.kind || 'raptor', tooFarT: 0 }));

    // #19 Stage 13 Orbital Low-G Jump Pads & Laser Grids
    Wd.lowGZones = (st.lowGZones || []).map((g) => ({ x: g.x, w: g.w }));
    Wd.laserGrids = (st.laserGrids || []).map((lg) => ({ x: lg.x, w: lg.w, period: lg.period || 3.2, phase: lg.phase || 0, active: false, warn: false }));
    if (Wd.lowGZones.length > 0) showTacticalTip('low_g');

    // v17.0.0 Stage 8 Amber Quarry sticky pools & Stage 9 Blackout Substation Tesla floor grid
    if (st.quarryHazard) {
      Wd.amberPools = [
        { x: 640, z: 420, rx: 74, rz: 22 },
        { x: 1480, z: 390, rx: 82, rz: 24 },
        { x: 2360, z: 440, rx: 78, rz: 22 },
        { x: 3180, z: 405, rx: 80, rz: 24 }
      ];
      Wd.quarryBoulderT = 5.2;
    }
    if (st.substationGrid) {
      Wd.teslaZones = [
        { x: 660, w: 120, period: 4.4, phase: 0.0, active: false, warn: false, hitCd: 0 },
        { x: 1520, w: 130, period: 4.4, phase: 1.5, active: false, warn: false, hitCd: 0 },
        { x: 2380, w: 130, period: 4.4, phase: 2.8, active: false, warn: false, hitCd: 0 },
        { x: 3200, w: 125, period: 4.8, phase: 0.8, active: false, warn: false, hitCd: 0 }
      ];
    }
    // v17.0.0 #9 Story Choice Consequence: harbor_fate (after Stage 7) gives real perk in Stages 8 & 9!
    if ((Wd.stageIdx === 10 || Wd.stageIdx === 11) && R.V12 && R.V12.story && R.V12.story.getChoice) {
      const hf = R.V12.story.getChoice('harbor_fate');
      if (hf === 'free_herd') {
        Wd.mounts.push({ x: 340, z: 432, kind: Wd.stageIdx === 10 ? 'stego' : 'dilo', tooFarT: 0 });
      } else if (hf === 'sink_barge') {
        Wd.props.push({
          type: 'crate',
          x: 350,
          z: 386,
          hp: 2,
          maxHp: 2,
          wobble: 0,
          drop: { kind: 'weapon', id: Wd.stageIdx === 10 ? 'bazooka' : 'katana' }
        });
      }
    }

    // #35 Interactive Stage Switches
    Wd.switches = (st.switches || []).map((sw) => ({
      type: sw.type,
      x: sw.x,
      z: sw.z,
      label: sw.label || 'SWITCH',
      cd: 0,
      activeT: 0
    }));

    // #39 Hidden R-O-O-K Letters per Stage
    Wd.rookLetters = (st.rookLetters || []).map((rl, i) => ({
      idx: i,
      letter: rl.letter,
      x: rl.x,
      z: rl.z,
      found: false
    }));
    Wd.rookFoundCount = 0;

    // #38 Random Mid-Stage NPC Shop Van Trigger
    if (st.mode === 'brawler' && (st.length || 0) >= 2400 && Math.random() < 0.72) {
      Wd.shopVan = {
        active: true,
        x: Math.round((st.length || 3200) * 0.56),
        z: 342,
        arrived: false,
        leaving: false,
        leaveX: 0,
        honked: false,
        items: VAN_ITEMS.map((it) => Object.assign({ bought: false }, it))
      };
    }

    // #24 Rescuable Fleeing Civilians
    Wd.civilians = (st.civilians || []).map((c, i) => ({
      id: 'civ_' + i,
      x: c.x,
      z: c.z,
      rescued: false,
      fleeDir: 1,
      anim: rand(0, 10),
      shoutT: rand(1.0, 2.5)
    }));

    // #20 Branching Route Mid-Stage Fork
    if (st.branchAt) {
      Wd.branchPrompt = {
        x: st.branchAt,
        labels: st.branchLabels || { upper: 'UPPER PATH (ELITES)', lower: 'LOWER PATH (HEAL)' },
        triggered: false
      };
    }

    Wd.traps = (st.traps || []).map((tr, i) => ({
      type: tr.type,
      x: tr.x,
      z: tr.z,
      w: tr.w || 160,
      timer: (i * 1.4) % 5.2,
      hitCd: 0
    }));

    if (st.hasTunnelTrap) {
      Wd.tunnelSign = { cd: 7.5, warnT: 0, sweepT: 0, hitDone: false };
    }

    // #20 NG+ Hard Remix enemy upgrade map!
    const ngRemixMap = {
      punk: 'tele_ninja',
      knifer: 'brute_grab',
      gunner: 'sniper',
      raptor: 'bomber_dino',
      brawler: 'phalanx',
      spitter: 'acid_spitter'
    };

    const randFoes = ['punk', 'knifer', 'brawler', 'gunner', 'grenadier', 'shielder', 'phalanx', 'summoner', 'medic', 'raptor', 'spitter', 'pterodactyl', 'ankylo', 'sniper', 'bomber_dino', 'burrower', 'tele_ninja', 'brute_grab', 'acid_spitter'];
    Wd.stageZones = (st.zones || []).map((z) => ({
      triggerX: z.triggerX,
      lockX: z.lockX,
      boss: !!z.boss,
      midBoss: !!z.midBoss,
      elevator: !!z.elevator,
      alarm: !!z.alarm,
      flood: !!z.flood,
      branchSpawns: z.branchSpawns || null,
      triggered: false,
      cleared: false,
      spawns: z.spawns.map((s) => {
        const copy = Object.assign({}, s);
        if (isRand && rng && !(R.ENEMY_TYPES[copy.type] && R.ENEMY_TYPES[copy.type].boss)) {
          copy.type = randFoes[Math.floor(rng() * randFoes.length)];
        } else if (Wd.ngPlus && ngRemixMap[copy.type] && !(R.ENEMY_TYPES[copy.type] && R.ENEMY_TYPES[copy.type].boss)) {
          copy.type = ngRemixMap[copy.type];
        }
        return copy;
      })
    }));

    if (Wd.customRunActive && Wd.customBossesOnly && st.mode === 'brawler') {
      const bossZones = Wd.stageZones.filter((z) => z.boss || z.midBoss);
      if (bossZones.length) Wd.stageZones = bossZones;
    }

    // #14 Nemesis Bounty Ambush: if a promoted Nemesis exists, inject them into Zone 1!
    if (st.mode === 'brawler' && R.Nemesis && Wd.stageZones.length >= 2) {
      const nem = R.Nemesis.load();
      if (nem && (Wd.stageIdx > 0 || Wd.stageIdx !== nem.stageOrigin)) {
        Wd.stageZones[1].spawns.push({ type: nem.type || 'brawler', side: 'right', z: 418, delay: 1.6, nemesis: nem });
      }
    }

    if (st.mode === 'bonusCar') {
      Wd.bonusTimer = st.timeLimit || 30;
      Wd.bonusCar = { x: 495, z: 420, hp: 260, maxHp: 260, wobble: 0, flash: 0, wrecked: false };
      Wd.car = null;
    } else if (st.mode === 'bonusTarget') {
      Wd.bonusTimer = st.timeLimit || 20;
      Wd.bonusHits = 0;
      Wd.bonusTargets = [];
      Wd.bonusSpawnT = 0.2;
      Wd.player.weapon = { id: 'uzi', uses: 99, maxUses: 99 };
      Wd.car = null;
    } else if (st.mode === 'bonusRescue') {
      // #22 Bonus Stage: Baby Dino Stampede Rescue!
      Wd.rescueBabies = [];
      Wd.rescueStampede = [];
      Wd.rescueCount = 0;
      Wd.rescueGoal = st.targetRescues || 8;
      Wd.rescueTimer = st.duration || 24;
      Wd.rescueSpawnT = 0.25;
      Wd.car = null;
      showTacticalTip('baby_rescue');
    } else if (st.mode === 'cadillac') {
      Wd.car = {
        x: 220,
        z: 410,
        y: 0,
        vy: 0,
        hp: Wd.player.maxHp,
        maxHp: Wd.player.maxHp,
        nitro: 100,
        boostT: 0,
        invuln: 1.5,
        hurtT: 0,
        fireCd: 0
      };
      Wd.chaseRex = { x: -45, z: 410, biteCd: 1.5 };
    } else if (st.mode === 'raptorChase') {
      // #23 Mounted Raptor Chase Stage initialization!
      Wd.car = null;
      Wd.player.mountedRaptor = { kind: 'raptor', hp: 5, maxHp: 5 };
      Wd.raptorChase = {
        dist: 0,
        goal: st.length || 4400,
        speed: 440,
        spawnT: 0.9,
        obstacles: [],
        riders: [],
        boss: null,
        boostT: 0
      };
    } else {
      Wd.car = null;
    }

    if (R.StageContracts) R.StageContracts.start(idx);
    Wd.state = 'stageIntro';
    Wd.stateTimer = 2.0;
    const track = isRand && rng ? ['street', 'highway', 'train', 'jungle', 'volcano', 'zoo', 'orbital'][Math.floor(rng() * 7)] : st.music;
    R.Audio.playMusic(track);
    if (st.mode === 'cadillac') R.Audio.engineRev();
    if (st.mode === 'raptorChase') R.Audio.roar();
    if (st.theme === 'train') R.Audio.trainHorn();
    if (Wd.storyActive && R.StoryCampaign && R.StoryCampaign.applyAfterLoad) R.StoryCampaign.applyAfterLoad();
  }

  // #26 Enter Secret Vault Boss Route!
  function enterSecretBossRoute() {
    const Wd = R.World;
    Wd.secretReturnStage = Wd.stageIdx;
    Wd.inSecretRoute = true;
    resetArenaEntities();
    Wd.lockMaxX = W;
    Wd.player.x = 180;
    Wd.player.z = 420;
    Wd.player.y = 0;
    Wd.props = [
      { type: 'crate', x: 160, z: 365, hp: 2, maxHp: 2, wobble: 0, drop: { kind: 'weapon', id: 'cryo_bomb' } },
      { type: 'barrel', x: 780, z: 460, hp: 2, maxHp: 2, wobble: 0, drop: { kind: 'item', id: 'bbq' } }
    ];
    const boss = createEnemy('boss_secret', W - 150, 415, 1.0);
    Wd.bossRef = boss;
    Wd.bossActive = true;
    Wd.enemies.push(boss);
    unlockMedal('secret_boss');
    if (R.Codex) R.Codex.unlockLore('lore_12');
    showBossDialogue(boss.def.name, 'SECRET VAULT BOSS', boss.def.quote, 'boss_secret');
  }

  function enterWorldMap(targetIdx) {
    const Wd = R.World;
    Wd.nextStageTarget = clamp(targetIdx, 0, R.STAGES.length - 1);
    Wd.mapTimer = 1.95;
    Wd.state = 'worldMap';
    R.Audio.select();
  }

  // BOSS RUSH (4 Bosses) & #37 BOSS RUSH EX (6 Bosses, Zero Healing!)
  const RUSH_BOSSES = [
    { type: 'boss_vice', stageIdx: 0 },
    { type: 'boss_conductor', stageIdx: 3 },
    { type: 'boss_rex', stageIdx: 6 },
    { type: 'boss_fessenden', stageIdx: 7 }
  ];

  const RUSH_EX_BOSSES = [
    { type: 'boss_vice', stageIdx: 0 },
    { type: 'boss_conductor', stageIdx: 3 },
    { type: 'boss_rex', stageIdx: 6 },
    { type: 'boss_fessenden', stageIdx: 7 },
    { type: 'boss_rival', stageIdx: 8 },
    { type: 'boss_apex', stageIdx: 8 },
    { type: 'boss_ironjaw', stageIdx: 9 },
    { type: 'boss_crusher', stageIdx: 10 },
    { type: 'boss_warden', stageIdx: 11 },
    { type: 'boss_titan', stageIdx: 16 }
  ];

  function getRushRoster() {
    return getMode().id === 'bossrushex' ? RUSH_EX_BOSSES : RUSH_BOSSES;
  }

  function spawnBossRushRound(idx) {
    const Wd = R.World;
    const isEX = getMode().id === 'bossrushex';
    const roster = getRushRoster();
    Wd.rushIdx = idx;
    const entry = roster[idx];
    Wd.stageIdx = entry.stageIdx;
    resetArenaEntities();
    Wd.lockMaxX = W;
    Wd.player.x = 200;
    Wd.player.z = 420;
    Wd.player.y = 0;
    Wd.player.carrying = null;
    Wd.player.mountedRaptor = null;
    // Boss Rush EX = ZERO HEALING between bosses!
    if (!isEX) {
      Wd.player.hp = clamp(Wd.player.hp + 45, 1, Wd.player.maxHp);
    }
    Wd.props = isEX
      ? [{ type: 'barrel', x: 780, z: 465, hp: 2, maxHp: 2, wobble: 0, drop: { kind: 'weapon', id: idx >= 3 ? 'cryo_bomb' : 'katana' } }]
      : [
          { type: 'crate', x: 170, z: 365, hp: 2, maxHp: 2, wobble: 0, drop: { kind: 'item', id: 'bbq' } },
          { type: 'barrel', x: 780, z: 465, hp: 2, maxHp: 2, wobble: 0, drop: { kind: 'weapon', id: idx >= 2 ? 'bazooka' : 'katana' } }
        ];
    const boss = createEnemy(entry.type, W - 160, 415, isEX ? 1.08 : 1.0);
    Wd.bossRef = boss;
    Wd.bossActive = true;
    Wd.enemies.push(boss);
    showBossDialogue(
      boss.def.name,
      (isEX ? 'BOSS RUSH EX ' : 'BOSS RUSH ') + (idx + 1) + '/' + roster.length,
      boss.def.quote,
      entry.type
    );
  }

  // #36 SURVIVAL MUTATOR DRAFT (Pick 1 of 3 between waves!)
  function openMutatorDraft() {
    const Wd = R.World;
    const pool = (R.MUTATORS || []).slice();
    const picks = [];
    while (picks.length < 3 && pool.length > 0) {
      const idx = irand(0, pool.length - 1);
      picks.push(pool.splice(idx, 1)[0]);
    }
    Wd.mutatorDraft = { picks, sel: 0 };
    Wd.state = 'mutatorDraft';
    R.Audio.confirm();
  }

  function pickMutator(idx) {
    const Wd = R.World;
    if (!Wd.mutatorDraft || !Wd.mutatorDraft.picks[idx]) return;
    const mut = Wd.mutatorDraft.picks[idx];
    Wd.activeMutators.push(mut.id);
    const p = Wd.player;
    if (p) {
      if (mut.id === 'glass_fury') {
        p.powerBonus += 0.45;
        p.maxHp = Math.max(60, Math.round(p.maxHp * 0.85));
        p.hp = Math.min(p.hp, p.maxHp);
      } else if (mut.id === 'hyper_spd') {
        p.rageMult = (p.rageMult || 1) + 0.25;
      } else if (mut.id === 'crit_king') {
        p.critAdd = (p.critAdd || 0) + 0.3;
      } else if (mut.id === 'dino_ally') {
        Wd.mounts.push({ x: W / 2, z: 430 });
      } else if (mut.id === 'heavy_drop') {
        spawnPickup(p.x + 60, p.z, { kind: 'weapon', id: 'katana' });
        spawnPickup(p.x - 60, p.z, { kind: 'weapon', id: 'bazooka' });
      } else if (mut.id === 'iron_guard') {
        p.maxHp += 35;
        p.hp = p.maxHp;
      }
    }
    Wd.mutatorDraft = null;
    Wd.state = 'playing';
    R.Audio.buy();
    popup(W / 2, 130, 'MUTATOR: ' + mut.name + '!', mut.color, 2.6);
    spawnEndlessWave(Wd.endlessWave + 1);
  }

  // ENDLESS & DAILY CHALLENGE WAVE SPAWNER
  function spawnEndlessWave(wave) {
    const Wd = R.World;
    Wd.enemies = [];
    Wd.bossRef = null;
    Wd.bossActive = false;
    Wd.endlessWave = wave;
    const arenas = [0, 3, 6, 7, 8, 9, 10, 11];
    Wd.stageIdx = arenas[(wave - 1) % arenas.length];
    Wd.lockMaxX = W;
    Wd.dayProgress = clamp((wave - 1) * 0.16, 0, 1);
    const label = Wd.dailyMod ? 'DAILY WAVE ' + wave + '!' : 'SURVIVAL WAVE ' + wave + '!';
    popup(W / 2, 155, label, Wd.dailyMod ? '#f43f5e' : '#fde047', 3.4);
    R.Audio.goArrow();

    const wPool = ['katana', 'taser', 'flamethrower', 'cryo_bomb', 'uzi', 'shotgun', 'bazooka', 'dynamite'];
    Wd.props = [
      { type: 'crate', x: rand(160, 320), z: rand(355, 470), hp: 2, maxHp: 2, wobble: 0, drop: { kind: 'weapon', id: wPool[wave % wPool.length] } },
      { type: wave % 2 === 0 ? 'dinoCage' : 'gasPump', x: rand(640, 810), z: rand(360, 470), hp: 2, maxHp: 2, wobble: 0, drop: { kind: 'item', id: 'burger' } }
    ];
    if (Wd.dailyMod && Wd.dailyMod.id === 'weapons') {
      spawnPickup(rand(280, 680), rand(365, 455), { kind: 'weapon', id: wPool[(wave + 2) % wPool.length] });
    }
    if (wave % 3 === 0 && Wd.mounts.length === 0 && !(Wd.player && Wd.player.mountedRaptor)) {
      Wd.mounts.push({ x: W / 2, z: 430 });
    }

    const hpScale = 1 + (wave - 1) * 0.1;
    if (wave % 4 === 0) {
      const bTypes = ['boss_vice', 'boss_conductor', 'boss_rex', 'boss_fessenden', 'boss_rival', 'boss_apex'];
      const bType = bTypes[(Math.floor(wave / 4) - 1) % bTypes.length];
      const boss = createEnemy(bType, W - 120, 415, hpScale * 0.85);
      Wd.bossRef = boss;
      Wd.bossActive = true;
      Wd.enemies.push(boss);
      showBossDialogue(boss.def.name, 'WAVE ' + wave + ' BOSS', boss.def.quote, bType);
      return;
    }

    const pool = Wd.dailyMod && Wd.dailyMod.id === 'dino'
      ? ['raptor', 'spitter', 'pterodactyl', 'ankylo']
      : ['punk', 'knifer', 'raptor', 'grenadier', 'shielder', 'phalanx', 'summoner', 'medic', 'pterodactyl', 'brawler', 'ankylo', 'gunner', 'spitter'];
    const count = Math.min(3 + wave, 8);
    for (let i = 0; i < count; i++) {
      const t = pool[irand(0, Math.min(pool.length - 1, 2 + wave))];
      const sx = i % 2 === 0 ? W + 50 + i * 35 : -50 - i * 35;
      Wd.enemies.push(createEnemy(t, sx, rand(Z_MIN + 20, Z_MAX - 16), hpScale));
    }
    const st = R.STAGES[Wd.stageIdx];
    R.Audio.playMusic((st && st.music) || 'street');
  }

  // TRAINING DOJO MODE
  function initDojoArena() {
    const Wd = R.World;
    Wd.stageIdx = 0;
    resetArenaEntities();
    Wd.lockMaxX = W;
    Wd.player.x = 240;
    Wd.player.z = 420;
    Wd.player.rage = 100;
    Wd.dojoDmg = 0;
    Wd.dojoMaxDmg = 0;
    Wd.dojoWeaponIdx = 0;
    Wd.dojoBossPractice = false;
    Wd.dojoTrial = null;
    Wd.dojoDummyMode = Wd.dojoDummyMode || 'stand';
    if (Wd.inputDisplay == null) Wd.inputDisplay = true;
    Wd.props = [
      { type: 'crate', x: 150, z: 365, hp: 2, maxHp: 2, wobble: 0, drop: { kind: 'weapon', id: 'katana' } },
      { type: 'barrel', x: 810, z: 365, hp: 2, maxHp: 2, wobble: 0, drop: { kind: 'weapon', id: 'cryo_bomb' } }
    ];
    Wd.enemies.push(createEnemy('dummy', 580, 420, 1));
    Wd.enemies.push(createEnemy('phalanx', 740, 390, 1));
    Wd.state = 'playing';
    R.Audio.playMusic('street');
    popup(W / 2, 155, 'DOJO: 1=WPN 2=RAPTOR 3=FOE · Q=BLOCK U=HEAVY T=TAUNT', '#38bdf8', 2.0);
  }

  let dojoMountCycle = 0;
  function dojoSpawn(kind) {
    const Wd = R.World;
    if (getMode().id !== 'dojo' || Wd.state !== 'playing' || !Wd.player) return;
    if (kind === 'weapon') {
      const ids = ['katana', 'taser', 'cryo_bomb', 'flamethrower', 'bazooka', 'uzi', 'shotgun', 'pipe', 'mythic_blade', 'mythic_cannon', 'broken_shield'];
      const id = ids[Wd.dojoWeaponIdx % ids.length];
      Wd.dojoWeaponIdx++;
      spawnPickup(Wd.player.x + 80, Wd.player.z, { kind: 'weapon', id });
      R.Audio.pickup();
      popup(Wd.player.x + 80, Wd.player.z - 80, R.WEAPONS[id].name + ' DROPPED!', '#38bdf8', 2.0);
    } else if (kind === 'raptor') {
      const kinds = ['raptor', 'stego', 'dilo'];
      const mk = kinds[dojoMountCycle % kinds.length];
      dojoMountCycle++;
      Wd.mounts = [{ x: clamp(Wd.player.x + 110, 120, W - 120), z: 430, kind: mk, tooFarT: 0 }];
      R.Audio.roar();
      const mInfo = R.MOUNT_TYPES && R.MOUNT_TYPES[mk] ? R.MOUNT_TYPES[mk] : { name: 'RAPTOR' };
      popup(W / 2, 155, mInfo.name + ' SPAWNED!', '#4ade80', 2.2);
    } else if (kind === 'enemy') {
      const types = ['ankylo', 'pterodactyl', 'grenadier', 'phalanx', 'summoner', 'medic', 'sniper', 'bomber_dino', 'brute_grab', 'lasso_trap', 'bounty_hunter'];
      const t = types[irand(0, types.length - 1)];
      Wd.enemies.push(createEnemy(t, W - 110, rand(Z_MIN + 24, Z_MAX - 24), 1));
      R.Audio.select();
      popup(W - 140, 290, R.ENEMY_TYPES[t].name + '!', '#fde047', 2.0);
    }
  }

  /* ------------------------------------------------------------------------
     v9.0 STORY MODE CONTROLLERS (Hero Intro -> World Map -> Chapters -> Bosses)
     ------------------------------------------------------------------------ */
  function openStoryMap(selectNodeIdx) {
    const Wd = R.World;
    const prog = R.StoryProgress ? R.StoryProgress.load() : { unlockedNode: 0 };
    if (!Wd.player) Wd.player = createPlayer(Wd.heroIdx || 0);
    Wd.storyActive = true;
    const idx = selectNodeIdx != null ? clamp(selectNodeIdx, 0, Math.min(prog.unlockedNode, R.STORY_NODES.length - 1)) : clamp(prog.unlockedNode, 0, R.STORY_NODES.length - 1);
    Wd.storyMapSel = idx;
    Wd.storyNodeIdx = idx;
    Wd.state = 'storyMap';
    R.Audio.playMusic('street');
    R.Audio.select();
  }

  function storyHeroId() {
    const Wd = R.World;
    if (Wd.player && Wd.player.hero) return Wd.player.hero.id;
    return (R.HEROES[Wd.heroIdx] && R.HEROES[Wd.heroIdx].id) || 'rook';
  }

  function openStoryScene(sceneId, mode, extra) {
    const Wd = R.World;
    if (!R.StoryCampaign) return false;
    const packed = R.StoryCampaign.markAndResolve(sceneId, storyHeroId());
    if (!packed || !packed.panels.length) return false;
    Wd.storyDialog = Object.assign({
      panels: packed.panels,
      idx: 0,
      mode: mode,
      sceneId: sceneId,
      headline: packed.title,
      choice: packed.choice || null,
      nodeIdx: Wd.storyNodeIdx
    }, extra || {});
    if (mode === 'choice' && packed.choice) Wd.storyChoice = { choice: packed.choice, sceneId: sceneId };
    Wd.state = 'storyDialogue';
    if (packed.music) R.Audio.playMusic(packed.music);
    else R.Audio.confirm();
    return true;
  }

  function beginStoryMission(nodeIdx) {
    const Wd = R.World;
    const node = R.STORY_NODES[nodeIdx];
    if (!node) return;
    const preId = R.StoryCampaign && R.StoryCampaign.preSceneId(node);
    if (preId && openStoryScene(preId, 'preMission')) return;
    loadStage(node.stageIdx);
  }

  function finishStoryNode() {
    const Wd = R.World;
    const heroId = storyHeroId();
    const nodeIdx = Wd.storyNodeIdx;
    if (R.StoryProgress) R.StoryProgress.completeNode(nodeIdx, heroId);
    if (nodeIdx >= R.STORY_NODES.length - 1) {
      enterEndFlow('victory');
    } else {
      openStoryMap(nodeIdx + 1);
    }
  }

  function afterStoryPostScene() {
    const Wd = R.World;
    const node = R.STORY_NODES[Wd.storyNodeIdx];
    const quietId = R.StoryCampaign && R.StoryCampaign.quietSceneId(node);
    if (quietId && openStoryScene(quietId, 'quiet')) return;
    const choiceId = R.StoryCampaign && R.StoryCampaign.choiceSceneId(node);
    if (choiceId && openStoryScene(choiceId, 'choice')) return;
    finishStoryNode();
  }

  function launchStoryNode(nodeIdx) {
    const Wd = R.World;
    const node = R.STORY_NODES[nodeIdx];
    if (!node) return false;
    if (R.StoryProgress && !R.StoryProgress.isUnlocked(nodeIdx)) {
      R.Audio.hurt();
      return false;
    }
    if (!Wd.player) Wd.player = createPlayer(Wd.heroIdx || 0);
    Wd.storyActive = true;
    Wd.storyNodeIdx = nodeIdx;
    Wd.storyMapSel = nodeIdx;
    const ch = R.STORY_CHAPTERS[node.chapterIdx];
    const firstOfChapter = R.STORY_NODES.findIndex((n) => n.chapterIdx === node.chapterIdx) === nodeIdx;
    if (firstOfChapter && ch && ch.introPanels && ch.introPanels.length > 0) {
      const introPack = R.StoryCampaign ? R.StoryCampaign.chapterIntroScene(node.chapterIdx, storyHeroId()) : null;
      Wd.chapterIntro = { chapterIdx: node.chapterIdx, panelIdx: 0, nodeIdx, panels: introPack ? introPack.panels : ch.introPanels };
      Wd.state = 'chapterIntro';
      if (ch.music) R.Audio.playMusic(ch.music);
      else R.Audio.confirm();
      return true;
    }
    beginStoryMission(nodeIdx);
    return true;
  }

  function retreatChapterIntro() {
    const Wd = R.World;
    if (!Wd.chapterIntro) return;
    if (Wd.chapterIntro.panelIdx > 0) {
      Wd.chapterIntro.panelIdx--;
      R.Audio.select();
    }
  }

  function advanceChapterIntro(skipAll) {
    const Wd = R.World;
    if (!Wd.chapterIntro) return;
    const ch = R.STORY_CHAPTERS[Wd.chapterIntro.chapterIdx];
    const introPanels = Wd.chapterIntro.panels || (ch && ch.introPanels) || [];
    if (!skipAll && Wd.chapterIntro.panelIdx + 1 < introPanels.length) {
      Wd.chapterIntro.panelIdx++;
      R.Audio.select();
      return;
    }
    const nodeIdx = Wd.chapterIntro.nodeIdx;
    Wd.chapterIntro = null;
    beginStoryMission(nodeIdx);
  }

  function retreatStoryDialog() {
    const Wd = R.World;
    if (!Wd.storyDialog) return;
    if (Wd.storyDialog.idx > 0) {
      Wd.storyDialog.idx--;
      R.Audio.select();
    }
  }

  function advanceStoryDialog(skipAll) {
    const Wd = R.World;
    if (!Wd.storyDialog) return;
    const dlg = Wd.storyDialog;
    if (!skipAll && dlg.idx + 1 < dlg.panels.length) {
      dlg.idx++;
      R.Audio.select();
      return;
    }
    Wd.storyDialog = null;
    if (dlg.mode === 'heroIntro') {
      if (R.StoryProgress && dlg.heroId) {
        R.StoryProgress.markIntroSeen(dlg.heroId);
        R.StoryProgress.markSceneSeen('hero_intro_' + dlg.heroId);
      }
      if (dlg.returnToGallery) {
        Wd.state = 'endings';
        R.Audio.select();
      } else if (dlg.returnToArchive) {
        Wd.state = 'storyArchive';
        R.Audio.select();
      } else {
        openStoryMap();
      }
    } else if (dlg.mode === 'preMission') {
      const node = R.STORY_NODES[dlg.nodeIdx] || R.STORY_NODES[Wd.storyNodeIdx];
      loadStage(node.stageIdx);
    } else if (dlg.mode === 'pre') {
      startBossClashQTE();
    } else if (dlg.mode === 'post') {
      afterStoryPostScene();
    } else if (dlg.mode === 'quiet') {
      const node = R.STORY_NODES[Wd.storyNodeIdx];
      const choiceId = R.StoryCampaign && R.StoryCampaign.choiceSceneId(node);
      if (choiceId && openStoryScene(choiceId, 'choice')) return;
      finishStoryNode();
    } else if (dlg.mode === 'archive') {
      Wd.state = 'storyArchive';
      R.Audio.select();
    } else if (dlg.mode === 'choice') {
      Wd.storyChoice = { choice: dlg.choice, sceneId: dlg.sceneId };
      Wd.state = 'storyChoice';
    }
  }

  function pickStoryChoice(which) {
    const Wd = R.World;
    const dlg = Wd.storyChoice;
    if (!dlg || !dlg.choice) return;
    const opt = which === 'b' ? dlg.choice.b : dlg.choice.a;
    if (R.StoryProgress && opt) R.StoryProgress.setChoice(dlg.choice.id, opt.id);
    Wd.storyChoice = null;
    R.Audio.confirm();
    finishStoryNode();
  }

  /* ------------------------------------------------------------------------
     #18 ROGUELIKE DINO TOWER (10 Floors, Branching Room Choices!)
     ------------------------------------------------------------------------ */
  const TOWER_ROOM_DEFS = {
    combat: { type: 'combat', icon: 'VS', name: 'COMBAT ARENA', desc: 'CLEAR DINO SQUAD · +120G', color: '#facc15' },
    elite: { type: 'elite', icon: 'EL', name: 'ELITE GAUNTLET', desc: 'GOLDEN ELITES · +240G & WPN', color: '#f97316' },
    treasure: { type: 'treasure', icon: '$$', name: 'TREASURE VAULT', desc: 'MYTHIC WEAPON + GOLD CHEST', color: '#fde047' },
    trap: { type: 'trap', icon: '!!', name: 'HAZARD GAUNTLET', desc: 'LASERS & BOMBERS · +200G', color: '#ef4444' },
    mystery: { type: 'mystery', icon: '??', name: 'MYSTERY RIFT', desc: 'RANDOM BLESSING OR AMBUSH!', color: '#c084fc' },
    rest: { type: 'rest', icon: 'HP', name: 'GARAGE CAMPFIRE', desc: 'FULL HEAL + +12% POWER', color: '#4ade80' },
    boss: { type: 'boss', icon: 'BX', name: 'TOWER APEX BOSS', desc: 'DEFEAT OMEGA TITAN TO CLEAR!', color: '#f43f5e' }
  };

  function generateTowerChoices(floor) {
    if (floor >= 10) return [Object.assign({}, TOWER_ROOM_DEFS.boss)];
    if (floor === 5) return [Object.assign({}, TOWER_ROOM_DEFS.elite), Object.assign({}, TOWER_ROOM_DEFS.rest), Object.assign({}, TOWER_ROOM_DEFS.treasure)];
    const pool = ['combat', 'elite', 'treasure', 'trap', 'mystery', 'rest'];
    const picks = [];
    while (picks.length < 3) {
      const k = pool[irand(0, pool.length - 1)];
      if (picks.indexOf(k) < 0) picks.push(k);
    }
    return picks.map((k) => Object.assign({}, TOWER_ROOM_DEFS[k]));
  }

  function startDinoTower() {
    const Wd = R.World;
    if (!Wd.player) Wd.player = createPlayer(Wd.heroIdx || 0);
    Wd.tower = {
      floor: 1,
      maxFloor: 10,
      maxFloors: 10,
      sel: 0,
      choices: generateTowerChoices(1),
      currentRoom: null,
      history: []
    };
    Wd.state = 'towerMap';
    R.Audio.playMusic('zoo');
    R.Audio.towerAscend();
  }

  function enterTowerRoom(choiceIdx) {
    const Wd = R.World;
    if (!Wd.tower) return;
    const room = Wd.tower.choices[choiceIdx] || Wd.tower.choices[0];
    if (!room) return;
    Wd.tower.currentRoom = room;
    if (!Wd.resumingRun) Wd.tower.history.push(room.type);
    const fl = Wd.tower.floor;
    resetArenaEntities();
    const towerArenas = [0, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14];
    Wd.stageIdx = fl >= 9 ? 16 : towerArenas[(fl - 1) % towerArenas.length];
    Wd.lockMaxX = W;
    const p = Wd.player;
    p.x = 200;
    p.z = 420;
    p.y = 0;
    p.invuln = 1.2;

    if (room.type === 'rest') {
      if (Wd.resumingRun) {
        Wd.state = 'towerMap';
        return;
      }
      p.hp = p.maxHp;
      p.powerBonus += 0.12;
      R.Audio.heal();
      popup(W / 2, 160, 'FULL HEAL & +12% POWER!', '#4ade80', 2.4, 'ko', 4);
      completeTowerRoom();
      return;
    }
    if (room.type === 'treasure') {
      if (!Wd.resumingRun) {
        addGold(180, W / 2, 240);
        spawnPickup(480, 420, { kind: 'weapon', id: Math.random() < 0.5 ? 'mythic_blade' : 'mythic_cannon' });
        spawnPickup(560, 420, { kind: 'item', id: 'bbq' });
      }
      Wd.enemies.push(createEnemy('mimic', 680, 420, 0.9 + fl * 0.06));
      Wd.state = 'playing';
      R.Audio.playMusic('zoo');
      popup(W / 2, 155, 'FLOOR ' + fl + ': TREASURE VAULT!', '#fde047', 2.2, 'ko', 4);
      return;
    }
    if (room.type === 'mystery') {
      if (Wd.resumingRun) {
        const bh = createEnemy('bounty_hunter', W - 130, 415, 0.95 + fl * 0.05);
        Wd.bountyRef = bh;
        Wd.bountyTimer = 20.0;
        Wd.enemies.push(bh);
        Wd.state = 'playing';
        R.Audio.playMusic('boss');
        return;
      }
      if (Math.random() < 0.45) {
        addGold(220);
        p.rage = 100;
        p.hp = clamp(p.hp + 40, 1, p.maxHp);
        R.Audio.infuse();
        popup(W / 2, 155, 'MYSTERY BLESSING: +220G & MAX RAGE!', '#c084fc', 2.2, 'ko', 4);
        completeTowerRoom();
        return;
      }
      // Bounty Hunter ambush!
      const bh = createEnemy('bounty_hunter', W - 130, 415, 0.95 + fl * 0.05);
      Wd.bountyRef = bh;
      Wd.bountyTimer = 20.0;
      Wd.enemies.push(bh);
      Wd.state = 'playing';
      R.Audio.bountyAlarm();
      R.Audio.playMusic('boss');
      popup(W / 2, 155, 'MYSTERY AMBUSH: BOUNTY HUNTER!', '#facc15', 2.3, 'ko', 4);
      return;
    }
    if (room.type === 'boss') {
      const boss = createEnemy('boss_titan', W - 170, 416, 1.0);
      Wd.bossRef = boss;
      Wd.bossActive = true;
      Wd.enemies.push(boss);
      Wd.lowGZones = [{ x: 260, w: 220 }];
      showBossDialogue(boss.def.name, 'DINO TOWER FLOOR 10 BOSS', boss.def.quote, 'boss_titan');
      return;
    }
    // Combat / Elite / Trap rooms
    const scale = 0.88 + fl * 0.09;
    const pool = room.type === 'trap' ? ['bomber_dino', 'sniper', 'acid_spitter', 'burrower'] : ['raptor', 'phalanx', 'brute_grab', 'tele_ninja', 'medic', 'summoner', 'ankylo'];
    const count = room.type === 'elite' ? 3 : 3 + Math.min(2, Math.floor(fl / 3));
    for (let i = 0; i < count; i++) {
      const t = pool[irand(0, pool.length - 1)];
      const e = createEnemy(t, 520 + i * 90, rand(Z_MIN + 24, Z_MAX - 24), scale, room.type === 'elite' ? 'gold' : null);
      Wd.enemies.push(e);
    }
    if (room.type === 'trap') {
      Wd.laserGrids = [{ x: 430, w: 72, period: 3.0, phase: 0, active: false, warn: false }];
    }
    Wd.state = 'playing';
    R.Audio.playMusic(room.type === 'elite' ? 'volcano' : 'zoo');
    popup(W / 2, 155, 'FLOOR ' + fl + ': ' + room.name, room.color, 2.2, 'ko', 4);
  }

  function completeTowerRoom() {
    const Wd = R.World;
    if (!Wd.tower) return;
    const room = Wd.tower.currentRoom;
    addScore(1500 + Wd.tower.floor * 400);
    addGold(room && room.type === 'elite' ? 240 : 120);
    if (Wd.tower.floor >= Wd.tower.maxFloors) {
      unlockMedal('tower_clear');
      if (R.SkillTree) R.SkillTree.addPoints(3);
      enterEndFlow('victory');
      return;
    }
    if (R.TowerBest) R.TowerBest.note(Wd.tower.floor);
    Wd.tower.floor++;
    Wd.tower.sel = 0;
    Wd.tower.currentRoom = null;
    Wd.tower.choices = generateTowerChoices(Wd.tower.floor);
    Wd.state = 'towerMap';
    R.Audio.towerAscend();
  }

  /* ------------------------------------------------------------------------
     #8 SINGLE-PLAYER AI STRIKER ASSIST (Cooldown Jump-In Signature Attack!)
     100% AI-controlled — NO co-op, NO second player!
     ------------------------------------------------------------------------ */
  function triggerStrikerAssist(p) {
    const Wd = R.World;
    if (!p || Wd.strikerCd > 0 || Wd.strikerEntity || Wd.state !== 'playing') return false;
    let sIdx = Wd.strikerIdx != null ? Wd.strikerIdx : (Wd.heroIdx + 1) % R.HEROES.length;
    if (sIdx === Wd.heroIdx) sIdx = (Wd.heroIdx + 1) % R.HEROES.length;
    const sHero = R.HEROES[sIdx] || R.HEROES[1];
    const move = (R.STRIKER_MOVES && R.STRIKER_MOVES[sHero.id]) || R.STRIKER_MOVES.jack;
    Wd.strikerCd = 10.0;
    Wd.strikerEntity = {
      hero: sHero,
      move,
      x: p.x - p.facing * 260,
      z: p.z,
      y: 120,
      facing: p.facing,
      t: 0,
      dur: 1.15,
      hitDone: false
    };
    R.Audio.strikerCall();
    if (R.Audio.heroVoice) R.Audio.heroVoice(sHero.id, 'super');
    triggerCamZoom(1.09, p.x + p.facing * 90, p.z - 55, 0.42);
    popup(p.x, p.z - 134, 'AI STRIKER: ' + sHero.name + '!', move.color, 2.2, 'ko', 4);
    return true;
  }

  function updateStriker(dt) {
    const Wd = R.World;
    if (Wd.strikerCd > 0) Wd.strikerCd = Math.max(0, Wd.strikerCd - dt);
    const st = Wd.strikerEntity;
    if (!st) return;
    st.t += dt;
    if (st.t < 0.35) {
      // Jump-in approach
      st.x += st.facing * 720 * dt;
      st.y = Math.max(0, 120 * (1 - st.t / 0.35));
    } else if (st.t < 0.8) {
      // Signature Attack Sweep!
      st.x += st.facing * 360 * dt;
      st.y = 0;
      if (!st.hitDone) {
        st.hitDone = true;
        setShake(10);
        spawnSlash(st.x + st.facing * 45, st.z - 52, st.facing, 88, st.move.color);
        spawnSmear(st.x + st.facing * 45, st.z - 52, st.facing, 86, st.move.color);
        spawnShockwave(st.x + st.facing * 40, st.z, 175, st.move.color, 0, 'player');
        burst(st.x + st.facing * 40, st.z - 50, 26, [st.move.color, '#ffffff', '#fde047'], 340, 0.45, 5);
        for (const e of Wd.enemies) {
          if (e.state === 'dead') continue;
          if (Math.abs(e.x - st.x) < 230 && Math.abs(e.z - st.z) < 88) {
            const preHp = e.hp;
            damageEnemy(e, st.move.dmg, st.facing * 340, 380, true, e.x, e.z - 54, {
              heavy: true,
              elem: st.move.elem,
              armorDmg: 65,
              styleTag: 'striker'
            });
            if (preHp > 0 && e.hp <= 0) unlockMedal('striker_ace');
          }
        }
      }
    } else {
      // Leap out cleanly!
      st.x -= st.facing * 520 * dt;
      st.y += 420 * dt;
    }
    if (st.t >= st.dur) Wd.strikerEntity = null;
  }

  function startNewGame(heroIdx, startStageIdx) {
    const Wd = R.World;
    if (!Wd.resumingRun && R.SuspendRun) R.SuspendRun.clear();
    const diff = getDiff();
    const mode = getMode();
    Wd.storyActive = mode.id === 'story';
    if (!Wd.resumingRun) {
      if (mode.id !== 'story') Wd.stageRemixIdx = Wd.stageRemixIdx || 0;
      if (mode.id === 'story') Wd.storyBaseRemix = Wd.stageRemixIdx || 0;
      else Wd.stageRemixIdx = mode.id === 'weekly' && R.Weekly && R.Weekly.mod.mirror ? 2 : 0;
    }
    Wd.tower = null;
    Wd.weeklyActive = mode.id === 'weekly';
    Wd.ironmanActive = mode.id === 'ironman';
    if (mode.id === 'weekly' && R.Weekly) {
      if (!Wd.resumingRun) {
        Wd.dailyMod = R.Weekly.mod;
        Wd.heroIdx = R.Weekly.heroIdx;
        if (R.Weekly.mod.mirror) Wd.stageRemixIdx = 2;
      }
    } else if (mode.id === 'daily' && R.Daily) {
      if (!Wd.resumingRun || !Wd.dailyMod) Wd.dailyMod = R.Daily.mod;
      if (!Wd.resumingRun || !Wd.dailyDate) Wd.dailyDate = R.Daily.dateKey;
      Wd.heroIdx = Wd.resumingRun ? Wd.heroIdx : R.Daily.heroIdx;
    } else {
      Wd.dailyMod = null;
      Wd.heroIdx = heroIdx;
    }
    // Ensure AI Striker is always an inactive hero (single-player AI assist!)
    if (Wd.strikerIdx === Wd.heroIdx || Wd.strikerIdx < 0 || Wd.strikerIdx >= R.HEROES.length) {
      Wd.strikerIdx = (Wd.heroIdx + 1) % R.HEROES.length;
    }
    Wd.strikerCd = 0;
    Wd.strikerEntity = null;
    Wd.score = 0;
    Wd.gold = 80;
    Wd.scoreSubmitted = false;
    Wd.lives = mode.id === 'dojo' ? 99 : mode.id === 'ironman' || mode.id === 'bossrushex' ? 1 : mode.id === 'weekly' && R.Weekly && R.Weekly.mod.id === 'weekly_iron' ? 2 : diff.lives;
    Wd.continues = mode.id === 'ironman' ? 0 : mode.id === 'arcade' || mode.id === 'story' || mode.id === 'randomizer' || mode.id === 'weekly' ? 2 : 0;
    Wd.combo = 0;
    Wd.comboTimer = 0;
    Wd.maxCombo = 0;
    Wd.kos = 0;
    Wd.parryCountRun = 0;
    Wd.lifeShards = 0;
    Wd.activeMutators = [];
    Wd.mutatorDraft = null;
    Wd.stylePts = 0;
    Wd.styleDecayT = 0;
    Wd.lastMoveTag = '';
    Wd.rushTimer = 0;
    Wd.endlessWave = 1;
    Wd.victoryPoseT = 0;
    Wd.player = createPlayer(Wd.heroIdx);
    if (R.Stats && mode.id !== 'dojo') R.Stats.recordRun(Wd.player.hero.name);
    showTacticalTip('striker');

    // #47 & v16.0.0 Interactive 8-Step First-Run Tutorial (activates once on first Arcade/Story run; never blocks returning players!)
    if ((mode.id === 'arcade' || mode.id === 'story') && R.TutorialState && !R.TutorialState.isDone()) {
      Wd.tutorial = { step: 0, total: 8, done: [false, false, false, false, false, false, false, false], stepT: 0, finished: false, timer: 0 };
    } else {
      Wd.tutorial = null;
    }

    if (mode.id === 'story' && !Wd.resumingRun) {
      const heroId = Wd.player.hero.id;
      const intro = R.HERO_STORY_INTROS && R.HERO_STORY_INTROS[heroId];
      if (intro && R.StoryProgress && !R.StoryProgress.hasSeenIntro(heroId)) {
        Wd.storyDialog = {
          panels: (R.StoryCampaign ? R.StoryCampaign.resolvePanels(intro.panels, heroId) : intro.panels).map((pl) => ({ speaker: pl.speaker, color: pl.color || intro.accent, text: pl.text, comp: pl.comp, pose: pl.pose })),
          idx: 0,
          mode: 'heroIntro',
          heroId,
          headline: intro.headline
        };
        Wd.state = 'storyDialogue';
        R.Audio.playMusic('street');
      } else {
        openStoryMap();
      }
      return;
    }

    if (mode.id === 'tower' && !Wd.resumingRun) {
      startDinoTower();
      return;
    }

    if (mode.id === 'bossrush' || mode.id === 'bossrushex') {
      if (!Wd.resumingRun) spawnBossRushRound(0);
    } else if ((mode.id === 'endless' || mode.id === 'daily') && !Wd.resumingRun) {
      resetArenaEntities();
      Wd.player.x = 240;
      Wd.player.z = 420;
      Wd.state = 'playing';
      spawnEndlessWave(1);
    } else if (mode.id === 'dojo') {
      initDojoArena();
    } else if (mode.id === 'timeattack') {
      loadStage(clamp(startStageIdx || 0, 0, R.STAGES.length - 1));
    } else if (Wd.resumingRun) {
      Wd.state = 'playing';
    } else {
      const target = clamp(startStageIdx || 0, 0, R.STAGES.length - 1);
      if (target === 0 && mode.id === 'arcade') {
        Wd.nextStageTarget = 0;
        Wd.storyPanel = 0;
        Wd.storyTimer = 2.4;
        Wd.state = 'storyIntro';
        R.Audio.playMusic('street');
      } else {
        enterWorldMap(target);
      }
    }
  }

  /* ------------------------------------------------------------------------
     RAGE / OVERDRIVE + HERO-SPECIFIC CINEMATIC SUPER MOVES!
     ------------------------------------------------------------------------ */
  function activateRage(p) {
    const Wd = R.World;
    if (!p || p.rage < 100 || p.rageT > 0) return false;
    p.rage = 0;
    p.rageT = 8.0;
    p.invuln = Math.max(p.invuln, 1.3);
    R.Audio.rage();
    R.Audio.superMove();
    if (R.Audio.heroVoice) R.Audio.heroVoice(p.hero.id, 'super');
    if (R.Audio.crowdCheer) R.Audio.crowdCheer(1.4);
    unlockMedal('overdrive');
    setShake(16);
    setFlash(0.32);
    triggerChromatic(0.45);
    triggerCamZoom(1.16, p.x, p.z - 55, 0.72);
    addStyle(48, 'super');
    const mult = playerDamageMult(p);
    const superName = p.hero.superName || 'OVERDRIVE SUPER';
    popup(p.x, p.z - 134, superName + '!!', '#fde047', 3.0);
    burst(p.x, p.z - 48, 36, ['#fde047', '#f97316', '#ef4444', '#ffffff'], 360, 0.58, 6, 90);

    if (p.hero.id === 'rook') {
      // METEOR DINO BREAKER: seismic slam + burn + ground bounce!
      Wd.superFX.push({ kind: 'meteor', x: p.x, z: p.z, t: 0, life: 0.78 });
      for (let i = -2; i <= 2; i++) spawnCrack(p.x + i * 75, p.z + (i % 2) * 18, 42);
      for (const e of Wd.enemies) {
        if (e.state === 'dead') continue;
        if (Math.abs(e.x - p.x) < 480) {
          damageEnemy(e, Math.round(72 * mult), (e.x >= p.x ? 1 : -1) * 340, 420, true, e.x, e.z - 56, {
            forceCrit: true,
            elem: 'burn',
            groundBounce: true,
            armorDmg: 85,
            styleTag: 'super'
          });
        }
      }
      if (Wd.bonusCar && !Wd.bonusCar.wrecked) damageBonusCar(Math.round(70 * mult), Wd.bonusCar.x);
    } else if (p.hero.id === 'jack') {
      // CADILLAC STRIKE: turbo Cadillac rips across screen — high armor break + road-shock stun + scorch!
      Wd.superFX.push({ kind: 'cadillac', x: Wd.camX - 110, z: p.z, vx: 980, t: 0, life: 1.35, hitIds: Object.create(null), dmg: Math.round(86 * mult), stunDur: 1.6, armorDmg: 115 });
      for (let i = -1; i <= 2; i++) spawnCrack(p.x + i * 110, p.z + 10, 34);
      R.Audio.engineRev();
    } else if (p.hero.id === 'hanna') {
      // BLADE STORM: 10 piercing venomous cyan-gold blades sweeping both directions!
      Wd.superFX.push({ kind: 'bladeStorm', x: p.x, z: p.z, t: 0, life: 0.72 });
      for (let k = -2; k <= 2; k++) {
        for (const dir of [-1, 1]) {
          Wd.projectiles.push({
            from: 'player',
            kind: 'bullet',
            x: p.x + dir * 24,
            z: clamp(p.z + k * 24, Z_MIN + 8, Z_MAX - 8),
            y: 52,
            vx: dir * 780,
            vz: k * 14,
            vy: 0,
            damage: Math.round(56 * mult),
            pierce: true,
            knockdown: true,
            elem: 'poison',
            color: '#38bdf8',
            life: 0.85
          });
        }
      }
    } else if (p.hero.id === 'kai') {
      // #27 KAI: PACK STAMPEDE — summons dual Triceratops + spirit raptor pack charging across lanes!
      spawnTriceratops(clamp(p.z - 45, Z_MIN + 16, Z_MAX - 16));
      spawnTriceratops(clamp(p.z + 45, Z_MIN + 16, Z_MAX - 16));
      Wd.superFX.push({ kind: 'stampede', x: Wd.camX - 40, z: p.z, vx: 680, t: 0, life: 1.45, hitIds: Object.create(null), dmg: Math.round(68 * mult), elem: 'poison', armorDmg: 85 });
      R.Audio.roar();
    } else {
      // CYBER-ROOK: ORBITAL PLASMA BEAM — vaporizes enemy projectiles + shock + 120 armor melt!
      Wd.projectiles = (Wd.projectiles || []).filter((pr) => pr.from !== 'enemy');
      Wd.superFX.push({ kind: 'orbitalBeam', x: p.x + p.facing * 120, z: p.z, vx: p.facing * 380, t: 0, life: 0.96, hitIds: Object.create(null), dmg: Math.round(88 * mult), armorDmg: 120, stunDur: 1.5 });
      R.Audio.taserShock();
    }
    return true;
  }

  function playerDamageMult(p) {
    const dailyDmg = R.World.dailyMod && R.World.dailyMod.dmgMult ? R.World.dailyMod.dmgMult : 1.0;
    const charmDmg = R.CharmLoadout && R.CharmLoadout.has('viper') ? 1.15 : 1.0;
    const stanceDmg = p.stance === 'power' ? 1.25 : 1.0;
    const wClass = p.weapon && R.WEAPONS[p.weapon.id] ? R.WEAPONS[p.weapon.id].wClass : null;
    const wMast = wClass && R.WeaponMastery ? R.WeaponMastery.get(wClass).dmgMult : 1.0;
    return p.hero.power * p.powerBonus * charmDmg * stanceDmg * wMast * (p.rageT > 0 ? 1.75 : 1.0) * dailyDmg;
  }

  function applyStatusToEnemy(e, elem) {
    if (!e || !elem || e.state === 'dead' || !e.status) return;
    const bossScale = e.def.boss ? 0.55 : 1.0;
    if (elem === 'burn') {
      e.status.burn = Math.max(e.status.burn, 4.2 * bossScale);
      popup(e.x, e.z - e.y - 118, 'BURN!', '#f97316', 1.85);
    } else if (elem === 'freeze') {
      e.status.freeze = Math.max(e.status.freeze, 3.8 * bossScale);
      R.Audio.freezeShatter();
      popup(e.x, e.z - e.y - 118, 'FROZEN!', '#67e8f9', 2.0);
    } else if (elem === 'shock') {
      e.status.shock = Math.max(e.status.shock, 2.4 * bossScale);
      e.stunT = Math.max(e.stunT || 0, 1.8 * bossScale);
      R.Audio.taserShock();
      popup(e.x, e.z - e.y - 118, 'SHOCKED!', '#fde047', 1.9);
    } else if (elem === 'poison') {
      e.status.poison = Math.max(e.status.poison, 5.0 * bossScale);
      popup(e.x, e.z - e.y - 118, 'POISON!', '#4ade80', 1.85);
    }
    unlockMedal('elemental_4');
  }

  /* ------------------------------------------------------------------------
     COMBAT & BONUS CAR DAMAGE HELPERS
     ------------------------------------------------------------------------ */
  function registerCombo() {
    const Wd = R.World;
    Wd.combo++;
    Wd.comboTimer = 2.6;
    if (Wd.combo > Wd.maxCombo) Wd.maxCombo = Wd.combo;
    if (Wd.combo > Wd.stageMaxCombo) Wd.stageMaxCombo = Wd.combo;
    if (R.Stats && getMode().id !== 'dojo') R.Stats.recordCombo(Wd.combo);
    if (Wd.combo >= 12) unlockMedal('combo_12');
    // #41 Combo-reactive crowd cheers!
    if (R.Audio.crowdCheer && (Wd.combo === 6 || Wd.combo === 12 || Wd.combo === 20)) {
      R.Audio.crowdCheer(Wd.combo >= 12 ? 1.5 : 0.95);
    }
    if (Wd.player && Wd.player.rageT <= 0) {
      const heatBoost = Wd.weather === 'heat' ? 1.35 : 1.0;
      const rageGain = 7 * (Wd.player.rageMult || 1.0) * heatBoost;
      Wd.player.rage = clamp(Wd.player.rage + rageGain, 0, 100);
    }
  }

  function hitBonusTarget(t, hitX) {
    const Wd = R.World;
    if (!t || t.dead) return;
    t.dead = true;
    Wd.bonusHits++;
    registerCombo();
    addStyle(18, 'target');
    const pts = t.gold ? 800 : 350;
    addScore(pts);
    addGold(t.gold ? 30 : 12, t.x, t.z - t.y - 30);
    R.Audio.smash();
    hitSpark(hitX || t.x, t.z - t.y, !!t.gold);
    burst(t.x, t.z - t.y, 16, t.gold ? ['#fde047', '#ffffff', '#f97316'] : ['#ef4444', '#ffffff', '#94a3b8'], 280, 0.45, 5);
    popup(t.x, t.z - t.y - 44, (t.gold ? 'GOLD DRONE! +' : 'HIT! +') + pts, t.gold ? '#fde047' : '#38bdf8', 2.0);
  }

  function damageBonusCar(dmg, hitX) {
    const Wd = R.World;
    const bc = Wd.bonusCar;
    if (!bc || bc.wrecked) return;
    bc.hp = Math.max(0, bc.hp - dmg);
    bc.wobble = 0.24;
    bc.flash = 0.12;
    registerCombo();
    addStyle(12, 'car');
    addScore(dmg * 6);
    hitSpark(hitX || bc.x, bc.z - 42, dmg >= 22);
    R.Audio.clang();
    setShake(dmg >= 25 ? 8 : 4);
    Wd.hitStop = Math.max(Wd.hitStop, 0.032);
    burst(bc.x + rand(-40, 40), bc.z - 34, 8, ['#cbd5e1', '#38bdf8', '#fde047', '#ef4444'], 250, 0.45, 5);

    if (bc.hp <= 0) {
      bc.wrecked = true;
      R.Audio.boom();
      unlockMedal('carwreck');
      spawnCrack(bc.x, bc.z, 54);
      setShake(18);
      setFlash(0.35);
      burst(bc.x, bc.z - 36, 70, ['#ef4444', '#f97316', '#fde047', '#94a3b8', '#1e293b'], 420, 1.0, 7);
      const timeBonus = Math.ceil(Wd.bonusTimer) * 200;
      addScore(5000 + timeBonus);
      addGold(180, bc.x, bc.z - 80);
      Wd.lives++;
      Wd.bonusResult = { success: true, bonus: 5000 + timeBonus, extraLife: true };
      popup(bc.x, bc.z - 120, 'TOTAL WRECK! +1UP!', '#4ade80', 3.4);
      setTimeout(() => {
        if (R.World.state === 'playing' && R.STAGES[R.World.stageIdx].mode === 'bonusCar') {
          completeStage();
        }
      }, 1250);
    }
  }

  function isShieldBlocked(e, attackerX, bypassShield) {
    if (!e || !e.def || !e.def.shield || e.shieldBroken || bypassShield) return false;
    const p = R.World && R.World.player;
    if (p && p.v12Overdrive) return false;
    if (e.state === 'down' || e.state === 'dead' || e.state === 'grabbed' || e.state === 'thrown' || e.stunT > 0 || e.staggerBrokenT > 0 || e.parryOpenT > 0) return false;
    return Math.sign(attackerX - e.x) === e.facing;
  }

  function blockShieldHit(e, hitX, hitY) {
    R.Audio.shieldClang();
    e.flash = 0.08;
    e.vx = -e.facing * 65;
    hitSpark(hitX != null ? hitX : e.x + e.facing * 20, hitY != null ? hitY : e.z - 52, false);
    popup(e.x, e.z - 102, e.def.phalanx ? 'PHALANX WALL! FLANK!' : 'BLOCKED!', '#38bdf8', 1.85);
  }

  function damageEnemy(e, dmg, knockX, knockUp, knockdown, hitX, hitY, opts) {
    const Wd = R.World;
    if (e.state === 'dead') return;
    if (R.Audio.panAt) R.Audio.panAt(hitX != null ? hitX : e.x);
    const o = opts || {};
    const v13Dmg = v13Hook('outDamage', e, dmg, o);
    if (typeof v13Dmg === 'number') dmg = v13Dmg;
    const p = Wd.player;
    const overdriveBreak = !!(p && p.v12Overdrive && !o.fromEnemy);
    if (overdriveBreak) {
      o.armorDmg = (o.armorDmg || 0) + 35;
      if (e.blocking) {
        e.blocking = false;
        e.stunT = Math.max(e.stunT || 0, 0.55);
        popup(e.x, e.z - 112, 'OVERDRIVE GUARD BREAK!', '#fde047', 1.85, 'status', 3);
      }
      if (e.def && e.def.shield && !e.shieldBroken) {
        e.shieldBroken = true;
        e.armor = 0;
        popup(e.x, e.z - 112, 'SHIELD SHATTERED!', '#fde047', 1.9, 'status', 3);
      }
    }
    if (e.blocking && !o.heavy && e.def && (e.def.dummy || e.def.counterfighter)) {
      const guardMult = e.def.counterfighter ? 0.38 : 0.25;
      dmg = Math.max(1, Math.round(dmg * guardMult));
      popup(e.x, e.z - 108, e.def.counterfighter ? 'COUNTER GUARD!' : 'DUMMY BLOCK!', '#38bdf8', 1.2);
    }
    // v16.0.0 Elite Variant Fair Counters: Armored (Heavy/EX shatters) & Swift (Sweep extends stun)
    if (e.eliteMod === 'armored' && !o.fromEnemy) {
      if (e.armor > 0 && !o.heavy && !o.forceCrit && o.styleTag !== 'throw' && o.styleTag !== 'super') {
        dmg = Math.max(2, Math.round(dmg * 0.72));
      } else if (o.heavy || o.styleTag === 'throw' || o.styleTag === 'super') {
        o.armorDmg = (o.armorDmg || 24) + 45;
      }
    } else if (e.eliteMod === 'swift' && !o.fromEnemy && (o.sweep || o.parryCounter)) {
      e.stunT = Math.max(e.stunT || 0, 1.8);
      popup(e.x, e.z - 114, 'SWIFT TRIPPED!', '#fde047', 1.85, 'status', 3);
    }

    // #27 Disguised Mimic wakes up immediately on hit!
    if (e.mimicHidden) {
      e.mimicHidden = false;
      popup(e.x, e.z - 110, 'MIMIC AMBUSH!!', '#f43f5e', 2.2, 'status', 3);
      R.Audio.roar();
    }

    // #28 Turret Mini-Boss rotating weak-point multiplier!
    let turretMult = 1.0;
    if (e.def.turretBoss && !o.fromEnemy) {
      const weakDir = Math.cos(e.turretAngle || 0) >= 0 ? -1 : 1; // opposite barrel direction
      const hitFromSide = p ? Math.sign(p.x - e.x) : 1;
      if (hitFromSide === weakDir || e.staggerBrokenT > 0) {
        turretMult = 1.85;
        popup(e.x, e.z - 112, 'WEAK CORE 2X!', '#fde047', 2.0, 'combo', 3);
      } else {
        turretMult = 0.5;
      }
    }

    // #13 Multi-Part Omega Dino-Titan Damage Routing (Left Claw / Right Cannon / Core Reactor)!
    let titanMult = 1.0;
    if (e.titanParts && !o.fromEnemy) {
      const tp = e.titanParts;
      if (!tp.leftClaw.broken && (!p || p.x < e.x - 10 || tp.rightCannon.broken)) {
        tp.leftClaw.hp = Math.max(0, tp.leftClaw.hp - dmg);
        if (tp.leftClaw.hp <= 0) {
          tp.leftClaw.broken = true;
          R.Audio.boom();
          setShake(14);
          spawnDecal(e.x - 56, e.z, 'scorch', 42);
          burst(e.x - 56, e.z - 62, 30, ['#f97316', '#fde047', '#ffffff'], 340, 0.7, 6);
          addScore(2500);
          spawnPickup(e.x - 56, e.z + 10, { kind: 'item', id: 'gold' });
          popup(e.x, e.z - 140, 'LEFT CLAW SHATTERED!!', '#f97316', 2.3, 'ko', 4);
        }
      } else if (!tp.rightCannon.broken) {
        tp.rightCannon.hp = Math.max(0, tp.rightCannon.hp - dmg);
        if (tp.rightCannon.hp <= 0) {
          tp.rightCannon.broken = true;
          R.Audio.boom();
          setShake(14);
          spawnDecal(e.x + 56, e.z, 'scorch', 42);
          burst(e.x + 56, e.z - 62, 30, ['#38bdf8', '#fde047', '#ffffff'], 340, 0.7, 6);
          addScore(2500);
          spawnPickup(e.x + 56, e.z + 10, { kind: 'weapon', id: 'bazooka' });
          popup(e.x, e.z - 140, 'RIGHT CANNON WRECKED!!', '#38bdf8', 2.3, 'ko', 4);
        }
      }
      if (tp.leftClaw.broken && tp.rightCannon.broken) {
        if (!tp.core.exposed) {
          tp.core.exposed = true;
          e.stunT = Math.max(e.stunT || 0, 1.8);
          triggerCamZoom(1.16, e.x, e.z - 70, 0.65);
          popup(e.x, e.z - 145, 'CORE REACTOR EXPOSED!!', '#f43f5e', 2.4, 'ko', 4);
        }
        titanMult = 1.75;
        tp.core.hp = Math.max(0, tp.core.hp - Math.round(dmg * titanMult));
        if (tp.core.hp <= 0) unlockMedal('titan_slayer');
      } else {
        titanMult = 0.72;
      }
    }

    // #29 Boss Elemental Weakness (1.5x bonus damage!)
    let weakMult = 1.0;
    if (o.elem && e.weakElem && o.elem === e.weakElem) {
      weakMult = 1.5;
      popup(e.x, e.z - 122, 'WEAK! ' + o.elem.toUpperCase() + ' 1.5X', '#22d3ee', 2.1, 'status', 3);
    }

    // #9 Counter-Hit Detection (hitting enemy mid-telegraph or whiff recovery!)
    const isCounter = !o.fromEnemy && (e.state === 'telegraph' || e.postAttackT > 0 || e.parryOpenT > 0);
    // #7 Frozen enemies take +25% shatter damage!
    const freezeMult = e.status && e.status.freeze > 0 ? 1.25 : 1.0;
    // #8 Stagger-broken or Parry-opened enemies take +45% bonus damage!
    const openMult = e.staggerBrokenT > 0 || e.parryOpenT > 0 ? 1.45 : 1.0;
    const counterMult = isCounter ? 1.4 : 1.0;

    // Air Juggle Detection + #18 Juggle Gravity Scaling + #12 Danger Zone +15% Crit!
    const wasAirborne = e.y > 14 && !(e.def.flyer || e.def.flying);
    if (wasAirborne) e.juggleCount = (e.juggleCount || 0) + 1;
    const dangerCrit = Wd.dangerZone ? 0.15 : 0;
    const critChance = (o.critChance != null ? o.critChance : 0.1) + (p ? p.critAdd || 0 : 0) + dangerCrit;
    const isCrit = !!o.forceCrit || wasAirborne || Math.random() < critChance;
    const finalDmg = Math.max(
      1,
      Math.round(dmg * (isCrit ? 1.5 : 1.0) * counterMult * freezeMult * openMult * weakMult * turretMult * titanMult)
    );

    e.hp -= finalDmg;
    e.flash = 0.14;
    Wd.lastHitEnemy = e;
    Wd.lastHitTimer = 3.5;
    if (!o.fromEnemy) {
      registerCombo();
      if (Wd.combo === 10 && R.Audio.announcerCall) R.Audio.announcerCall('combo');
      // #42 Weapon Mastery XP per weapon class!
      if (p && p.weapon && R.WEAPONS[p.weapon.id] && R.WeaponMastery) {
        R.WeaponMastery.addHit(R.WEAPONS[p.weapon.id].wClass || 'melee', 1);
      }
      // #48 Update Dojo Frame-Data last-hit damage
      if (Wd.dojoFrameData) Wd.dojoFrameData.dmg = finalDmg;

      // #10 Shield Shatter (heavy/jump-kick/crusher shatters Riot Shield -> drops throwable SHIELD SHARD!)
      if (e.def.shield && !e.shieldBroken && (o.heavy || o.styleTag === 'jkick' || o.styleTag === 'divekick' || o.styleTag === 'tackle' || o.armorDmg >= 44)) {
        e.shieldBroken = true;
        e.armor = 0;
        e.staggerBrokenT = Math.max(e.staggerBrokenT || 0, 1.8);
        R.Audio.disarm();
        burst(e.x + e.facing * 18, e.z - 50, 22, ['#38bdf8', '#e2e8f0', '#fde047'], 280, 0.5, 5);
        spawnPickup(e.x + e.facing * 24, e.z + 10, { kind: 'weapon', id: 'broken_shield' });
        popup(e.x, e.z - 126, 'SHIELD SHATTERED!!', '#38bdf8', 2.2, 'combo', 3);
      }
      // #10 Weapon Disarm (heavy/counter disarms armed Syndicate thugs!)
      if (!e.disarmed && !e.def.boss && (e.def.hasKnife || e.def.ranged || e.heldWeapon) && (isCounter || (o.heavy && Math.random() < 0.45))) {
        e.disarmed = true;
        const dropId = e.heldWeapon ? e.heldWeapon.id : e.def.sniper ? 'magnum' : e.def.ranged ? 'uzi' : 'knife';
        e.heldWeapon = null;
        R.Audio.disarm();
        spawnPickup(e.x, e.z + 8, { kind: 'weapon', id: dropId });
        popup(e.x, e.z - 122, 'WEAPON DISARMED!', '#fde047', 2.0, 'combo', 3);
      }
    }

    // #29 Breakable Boss Parts (drops bonus item + gold + achievement!)
    if (e.partName && !e.partBroken && e.partHp > 0 && !o.fromEnemy && !e.titanParts) {
      const partHit = o.heavy || isCrit || o.elem ? finalDmg * 1.25 : finalDmg * 0.7;
      e.partHp = Math.max(0, e.partHp - partHit);
      if (e.partHp <= 0) {
        e.partBroken = true;
        e.stunT = Math.max(e.stunT || 0, 1.35);
        R.Audio.guardBreak();
        setShake(13);
        setFlash(0.22);
        burst(e.x, e.z - e.y - 68, 28, ['#fde047', '#f97316', '#ffffff', '#38bdf8'], 320, 0.7, 6);
        addScore(1800);
        addGold(120, e.x, e.z - 84);
        unlockMedal('part_breaker');
        const dropObj = R.WEAPONS[e.partDrop]
          ? { kind: 'weapon', id: e.partDrop }
          : { kind: 'item', id: e.partDrop || 'gold' };
        spawnPickup(e.x + rand(-24, 24), e.z + 10, dropObj);
        popup(e.x, e.z - e.y - 135, 'PART BROKEN! ' + e.partName, '#fde047', 2.3, 'ko', 4);
      }
    }

    if (getMode().id === 'dojo') {
      Wd.dojoDmg += finalDmg;
      if (Wd.dojoDmg > Wd.dojoMaxDmg) Wd.dojoMaxDmg = Wd.dojoDmg;
    }

    // #8 Enemy Armor / Stagger Meter depletion!
    let justBrokeArmor = false;
    if (e.maxArmor > 0 && e.armor > 0 && e.staggerBrokenT <= 0) {
      const aDmg = o.armorDmg || (o.heavy ? finalDmg * 1.45 : finalDmg * 0.75);
      e.armor = Math.max(0, e.armor - aDmg);
      if (e.armor <= 0) {
        justBrokeArmor = true;
        e.staggerBrokenT = 2.4;
        e.armorHits = 0;
        R.Audio.guardBreak();
        setShake(10);
        unlockMedal('armor_break');
        addStyle(30, 'armorbreak');
        popup(e.x, e.z - e.y - 134, 'STAGGER BREAK!!', '#facc15', 2.3, 'ko', 4);
      }
    }

    if (isCounter) {
      Wd.counterSlowT = Math.max(Wd.counterSlowT, 0.17);
      unlockMedal('counter_hit');
      addStyle(24, 'counter');
      popup(e.x, e.z - e.y - 126, 'COUNTER HIT! ' + finalDmg, '#fde047', 2.0, 'combo', 3);
    } else if (wasAirborne) {
      R.Audio.juggleHit();
      addStyle(20, 'juggle');
      popup(e.x, e.z - e.y - 112, 'AIR COMBO! ' + finalDmg, '#38bdf8', 1.95, 'combo', 3);
    } else if (isCrit) {
      addStyle(18, o.styleTag || 'crit');
      popup(e.x, e.z - e.y - 102, 'CRIT! ' + finalDmg, '#f43f5e', 1.95, 'combo', 3);
    } else {
      addStyle(11, o.styleTag || 'hit');
      popup(e.x, e.z - e.y - 92, String(finalDmg), '#ffffff', 1.7, 'damage', 1);
    }

    // #7 Elemental Status Effects (burn, freeze, shock, poison)
    if (o.elem) applyStatusToEnemy(e, o.elem);
    if (o.stunDur && o.stunDur > 0) {
      e.stunT = Math.max(e.stunT || 0, e.def.boss ? o.stunDur * 0.45 : o.stunDur);
      applyStatusToEnemy(e, 'shock');
    }

    // #42 Scaled Impact Tuning + #23 Scorch/Scuff Decals!
    const heavy = knockdown || isCrit || isCounter || !!o.heavy || finalDmg >= 26;
    hitSpark(hitX != null ? hitX : e.x, hitY != null ? hitY : e.z - e.y - 54, heavy);
    if (heavy) {
      spawnCrack(e.x, e.z, e.def.boss ? 34 : 24);
      spawnDecal(e.x, e.z, o.elem === 'burn' ? 'scorch' : 'scuff', e.def.boss ? 34 : 20);
    }
    Wd.hitStop = Math.max(Wd.hitStop, isCounter ? 0.085 : heavy ? 0.064 : 0.028);
    setShake(isCounter ? 10 : heavy ? 8 : 3.2);
    if (!o.fromEnemy) addScore(finalDmg * (1 + Math.min(Wd.combo, 12) * 0.12));

    if (e.hp <= 0) {
      e.hp = 0;
      e.state = 'dead';
      e.stateT = 0.95;
      e.vx = knockX || (p ? p.facing * 240 : 240);
      e.vy = Math.max(knockUp || 380, 320);
      Wd.kos++;
      if (R.Stats && getMode().id !== 'dojo') R.Stats.recordKO();
      // #41 Hero Mastery XP on every KO!
      if (p && R.HeroMastery && getMode().id !== 'dojo') {
        const res = R.HeroMastery.addXp(p.hero.id, e.def.boss ? 120 : e.elite ? 45 : 18);
        if (res && res.rankedUp) {
          popup(p.x, p.z - 125, p.hero.name + ' MASTERY RK ' + res.rank + '!', '#22d3ee', 2.2, 'ko', 4);
        }
      }
      if (Wd.kos >= 15) unlockMedal('first_blood');
      if (o.styleTag === 'backAttack') unlockMedal('back_strike');
      if (e.def.priority) unlockMedal('priority_ko');
      if (p && Wd.activeMutators.indexOf('vampire') >= 0) {
        p.hp = clamp(p.hp + 3, 1, p.maxHp);
      }

      // #14 Nemesis Bounty Claim!
      if (e.isNemesis && e.nemesisBounty) {
        addGold(e.nemesisBounty.bountyGold || 250, e.x, e.z - 80);
        addScore(e.nemesisBounty.bountyScore || 3000);
        if (R.Nemesis) R.Nemesis.clear();
        unlockMedal('nemesis_avenged');
        popup(e.x, e.z - 142, 'NEMESIS AVENGED! +' + (e.nemesisBounty.bountyGold || 250) + 'G', '#fde047', 2.4, 'ko', 4);
      }

      // #17 Timed Bounty Hunter Assassin KO -> Guaranteed Mythic Weapon!
      if (e.def.bountyHunter) {
        Wd.bountyTimer = 0;
        Wd.bountyRef = null;
        unlockMedal('bounty_hunter_ko');
        const mythId = Math.random() < 0.5 ? 'mythic_blade' : 'mythic_cannon';
        spawnPickup(e.x, e.z + 8, { kind: 'weapon', id: mythId });
        addGold(260, e.x, e.z - 76);
        popup(e.x, e.z - 144, 'MYTHIC WEAPON DROPPED!!', '#fde047', 2.4, 'ko', 4);
      }

      const eliteModDef = e.eliteMod && R.ELITE_MODIFIERS ? R.ELITE_MODIFIERS[e.eliteMod] : null;
      const eliteMult = eliteModDef ? eliteModDef.goldMult : e.elite === 'gold' ? 4.0 : e.elite === 'silver' ? 2.5 : 1.0;
      const pts = Math.round(e.def.score * eliteMult);
      const gold = Math.round((e.def.gold || 25) * eliteMult);
      addScore(pts);
      addGold(gold, e.x, e.z - 68);
      spawnDecal(e.x, e.z, 'scorch', e.def.boss ? 54 : 26);
      if (e.elite) {
        unlockMedal('elite_hunter');
        const eCol = eliteModDef ? eliteModDef.color : e.elite === 'gold' ? '#fde047' : '#e2e8f0';
        const eTitle = eliteModDef ? eliteModDef.name + ' ELITE KO!' : e.elite.toUpperCase() + ' ELITE KO!';
        popup(e.x, e.z - e.y - 115, eTitle, eCol, 2.2, 'ko', 4);
        if (eliteModDef && eliteModDef.drop) spawnPickup(e.x, e.z, eliteModDef.drop);
        else if (e.elite === 'gold') spawnPickup(e.x, e.z, { kind: 'item', id: 'lore' });
        // Explosive Elite: spawns fair 0.95s telegraphed blast ring that hurts careless players AND nearby foes!
        if (e.eliteMod === 'explosive') {
          Wd.reticles.push({ x: e.x, z: e.z, t: 0, life: 0.95, dmg: 22, elem: 'burn' });
          popup(e.x, e.z - 135, 'VOLATILE BLAST!!', '#fb923c', 2.0, 'status', 3);
        }
      } else {
        popup(e.x, e.z - e.y - 95, e.def.boss ? 'BOSS K.O.!!' : 'KO! +' + pts, '#fde047', e.def.boss ? 2.3 : 1.9, 'ko', 4);
      }

      if (e.def.boss) {
        // #24 Dynamic Camera Micro-Zoom on Boss Final KO!
        triggerCamZoom(1.2, e.x, e.z - 65, 0.9);
        Wd.koSlowMoT = 0.95;
        Wd.koBannerT = 1.65;
        R.Audio.koSlowMo();
        if (R.Audio.announcerCall) R.Audio.announcerCall('ko');
        if (R.Audio.crowdCheer) R.Audio.crowdCheer(1.8);
        unlockMedal('bosskill');
        if (e.type === 'boss_rival') unlockMedal('rival_slayer');
        if (getDiff().id === 'maniac' || getDiff().id === 'hard') unlockMedal('maniac');
        spawnCrack(e.x, e.z, 48);
        if (Wd.replayBuf.length >= 10 && getMode().id !== 'dojo') {
          Wd.replayPlay = {
            frames: Wd.replayBuf.slice(),
            idx: 0,
            t: 0,
            dur: 2.3
          };
        }
      } else {
        R.Audio.ko();
      }
      if (e.def.dino) R.Audio.roar();
      Wd.hitStop = Math.max(Wd.hitStop, e.def.boss ? 0.18 : 0.08);
      setShake(e.def.boss ? 16 : 9);

      if (!e.def.boss && getMode().id !== 'dojo' && Math.random() < 0.25) {
        const pool = [
          { kind: 'item', id: 'soda' },
          { kind: 'item', id: 'burger' },
          { kind: 'item', id: 'watch' },
          { kind: 'item', id: 'token' }
        ];
        spawnPickup(e.x, e.z, pool[irand(0, pool.length - 1)]);
      }
      return;
    }

    // #8 Armor super-armor absorbs light stagger while armor > 0!
    if (!knockdown && !wasAirborne && !justBrokeArmor && !isCounter && e.armor > 0 && e.staggerBrokenT <= 0 && !e.def.dummy) {
      if (e.armorHits > 0 || (e.def.boss && Math.random() < 0.65)) {
        if (e.armorHits > 0) e.armorHits--;
        popup(e.x, e.z - 90, 'ARMOR!', '#94a3b8', 1.6, 'status', 2);
        return;
      }
    }

    if (o.groundBounce) {
      e.groundBounce = true;
      e.otgUsed = false;
    }

    // #18 Juggle Gravity Scaling + Enemy Air-Tech Recovery after 4+ juggle hits!
    if (wasAirborne && e.juggleCount >= 4 && !e.def.dummy && Math.random() < 0.55) {
      e.state = 'approach';
      e.stateT = 0.35;
      e.vx = -e.facing * 240;
      e.vy = 260;
      e.juggleCount = 0;
      e.flash = 0.22;
      burst(e.x, e.z - e.y - 40, 12, ['#ffffff', '#38bdf8'], 200, 0.3, 4);
      popup(e.x, e.z - e.y - 110, 'AIR TECH!', '#e0f2fe', 1.9, 'combo', 3);
      return;
    }

    if (knockdown || wasAirborne || justBrokeArmor) {
      e.state = 'down';
      e.stateT = e.def.boss ? 0.6 : 0.9;
      e.vx = knockX || (p ? p.facing * 260 : 260);
      const jugScale = Math.max(0.5, 1 - (e.juggleCount || 0) * 0.14);
      e.vy = wasAirborne ? Math.round(Math.max(knockUp || 310, 310) * jugScale) : (knockUp || 340);
      e.otgUsed = false;
    } else if (!e.def.boss || e.staggerBrokenT > 0 || Math.random() < 0.5) {
      e.state = 'hurt';
      e.stateT = e.staggerBrokenT > 0 ? 0.48 : e.def.boss ? 0.2 : 0.34;
      e.vx = (knockX || (p ? p.facing * 90 : 90)) * 0.55;
    }
  }

  function damagePlayer(dmg, knockDir, knockdown, attacker, elem) {
    const Wd = R.World;
    const p = Wd.player;
    if (R.Audio.panAt) R.Audio.panAt(attacker && attacker.x != null ? attacker.x : (p ? p.x : 480));
    if (!p || p.invuln > 0 || p.state === 'special' || Wd.state !== 'playing') return;

    // #1 DEDICATED BLOCK + TIMED PARRY + GUARD-BREAK METER!
    if (p.blocking && p.guardBreakT <= 0 && p.y <= 0 && !p.mountedRaptor) {
      const parryWin = R.CharmLoadout && R.CharmLoadout.has('bulwark') ? 0.3 : 0.22;
      const isTimedParry = Wd.time - p.blockStartT <= parryWin;
      if (isTimedParry) {
        p.invuln = 0.65;
        p.guard = clamp(p.guard + 25, 0, p.maxGuard);
        p.rage = clamp(p.rage + 20 * (p.rageMult || 1), 0, 100);
        Wd.parrySlowT = 0.36;
        Wd.stageDodges++;
        Wd.parryCountRun++;
        if (R.Stats && getMode().id !== 'dojo') R.Stats.recordDodge();
        R.Audio.parry();
        unlockMedal('parry_ace');
        if (Wd.parryCountRun >= 5) unlockMedal('parry_5');
        addStyle(38, 'parry');
        addScore(450);
        if (attacker && attacker.state !== 'dead') {
          attacker.parryOpenT = attacker.eliteMod === 'swift' ? 2.8 : 2.2;
          attacker.state = 'hurt';
          attacker.stateT = attacker.eliteMod === 'swift' ? 1.6 : 0.9;
          attacker.vx = -Math.sign(attacker.x - p.x || 1) * -140;
          if (attacker.armor > 0) attacker.armor = Math.max(0, attacker.armor - 45);
          if (attacker.eliteMod === 'vampiric') {
            attacker.armor = Math.max(0, (attacker.armor || 0) - 30);
            popup(attacker.x, attacker.z - 118, 'LEECH DENIED!', '#38bdf8', 1.8, 'status', 3);
          }
        }
        burst(p.x + p.facing * 18, p.z - 54, 24, ['#38bdf8', '#fde047', '#ffffff'], 300, 0.35, 5, 80);
        popup(p.x, p.z - 126, 'TIMED PARRY!!', '#fde047', 2.75);
        return;
      }
      // Raw Block: absorbs damage into Guard Meter!
      const gCost = Math.round(dmg * 1.45);
      p.guard = Math.max(0, p.guard - gCost);
      p.vx = (knockDir || -p.facing) * 85;
      p.flash = 0.08;
      if (p.guard <= 0) {
        p.blocking = false;
        p.guardBreakT = 1.25;
        p.state = 'hurt';
        p.stateT = 1.1;
        R.Audio.guardBreak();
        setShake(10);
        popup(p.x, p.z - 122, 'GUARD BREAK!!', '#ef4444', 2.6);
      } else {
        p.invuln = 0.25;
        R.Audio.guardBlock();
        hitSpark(p.x + p.facing * 22, p.z - 52, false);
        popup(p.x, p.z - 108, 'BLOCKED', '#38bdf8', 1.75);
      }
      return;
    }

    // PERFECT DODGE / SHADOW COUNTER slow-mo!
    if (p.dodgeWindow > 0 || p.state === 'dash' || (p.state === 'dashAttack' && p.stateT > 0.14)) {
      p.dodgeWindow = 0;
      p.invuln = 0.95;
      p.flash = 0.18;
      Wd.parrySlowT = 0.45;
      Wd.stageDodges++;
      if (R.Stats && getMode().id !== 'dojo') R.Stats.recordDodge();
      addStyle(35, 'dodge');
      if (p.rageT <= 0) p.rage = clamp(p.rage + 18 * (p.rageMult || 1), 0, 100);
      addScore(350);
      R.Audio.parry();
      unlockMedal('parry');
      burst(p.x, p.z - 54, 20, ['#22d3ee', '#ffffff', '#fde047'], 280, 0.36, 4.5, 120);
      popup(p.x, p.z - 120, 'PERFECT DODGE!', '#22d3ee', 2.7);
      return;
    }

    // Mounted Raptor absorbs hits before dismounting!
    if (p.mountedRaptor) {
      p.mountedRaptor.hp--;
      p.invuln = 0.85;
      p.flash = 0.22;
      setShake(7);
      R.Audio.roar();
      hitSpark(p.x, p.z - 48, true);
      if (p.mountedRaptor.hp <= 0) {
        p.mountedRaptor = null;
        p.vy = 260;
        p.vx = (knockDir || -p.facing) * 140;
        popup(p.x, p.z - 118, 'RAPTOR FLED!', '#4ade80', 2.5);
        burst(p.x, p.z - 42, 20, ['#4ade80', '#facc15', '#fff'], 260, 0.45, 5);
      } else {
        popup(p.x, p.z - 118, 'MOUNT HP ' + p.mountedRaptor.hp + '/' + p.mountedRaptor.maxHp, '#4ade80', 2.1);
      }
      return;
    }

    // Dojo Mode: Infinite HP
    if (getMode().id === 'dojo') {
      p.flash = 0.16;
      p.invuln = 0.4;
      R.Audio.hurt();
      popup(p.x, p.z - 102, 'DOJO HIT', '#38bdf8', 1.8);
      return;
    }

    // #10 Getting hit while Taunting cancels taunt & deals +25% counter damage!
    let tauntMult = 1.0;
    if (p.tauntT > 0) {
      p.tauntT = 0;
      tauntMult = 1.25;
      popup(p.x, p.z - 126, 'TAUNT PUNISHED!', '#f43f5e', 2.0);
    }

    // #7 Elemental effects on player (burn / poison / freeze / shock)
    if (elem && p.status) {
      if (elem === 'burn') p.status.burn = Math.max(p.status.burn, 2.8);
      else if (elem === 'poison') p.status.poison = Math.max(p.status.poison, 3.5);
      else if (elem === 'freeze') p.status.freeze = Math.max(p.status.freeze, 2.2);
    }

    const dailyEnemyMult = Wd.dailyMod && Wd.dailyMod.enemyDmgMult ? Wd.dailyMod.enemyDmgMult : 1.0;
    const ngDmg = Wd.ngPlus ? 1.18 : 1.0;
    const scaledDmg = Math.max(2, Math.round(dmg * getDiff().enemyDmg * dailyEnemyMult * ngDmg * tauntMult));
    if (p.grabTarget) {
      if (p.grabTarget.state === 'grabbed') p.grabTarget.state = 'approach';
      p.grabTarget = null;
    }
    if (p.carrying) {
      Wd.props.push({ type: p.carrying.type, x: p.x + p.facing * 28, z: p.z, hp: 1, maxHp: 2, wobble: 0.2, drop: p.carrying.drop });
      p.carrying = null;
    }

    const v13Left = v13Hook('absorb', scaledDmg, p);
    const finalDmg = typeof v13Left === 'number' ? v13Left : scaledDmg;
    if (finalDmg <= 0) { p.flash = 0.12; p.invuln = Math.max(p.invuln, 0.35); return; }
    p.hp -= finalDmg;
    if (attacker && attacker.eliteMod === 'vampiric' && attacker.state !== 'dead' && attacker.hp > 0) {
      const leech = Math.max(6, Math.round(attacker.maxHp * 0.12));
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + leech);
      popup(attacker.x, attacker.z - 114, 'LEECH +' + leech, '#f472b6', 1.6, 'status', 2);
    }
    if (R.StageContracts) R.StageContracts.noteDamage();
    p.flash = 0.25;
    Wd.stageHits++;
    Wd.stylePts = Math.max(0, Wd.stylePts - 45);
    if (p.rageT <= 0) p.rage = clamp(p.rage + 10 * (p.rageMult || 1), 0, 100);
    Wd.combo = 0;
    Wd.comboTimer = 0;
    setShake(knockdown ? 10 : 6);
    setFlash(0.24);
    R.Audio.hurt();
    if (R.Audio.heroVoice) R.Audio.heroVoice(p.hero.id, 'hurt');
    hitSpark(p.x, p.z - p.y - 52, knockdown);
    popup(p.x, p.z - p.y - 102, '-' + scaledDmg, '#f87171', 2.1);

    if (p.hp <= 0) {
      // #29 Phoenix Seal Charm Auto-Revive (1x at 50% HP!)
      if (p.phoenixLeft > 0) {
        p.phoenixLeft--;
        p.hp = Math.round(p.maxHp * 0.5);
        p.invuln = 2.6;
        p.state = 'idle';
        R.Audio.rage();
        setFlash(0.35);
        burst(p.x, p.z - 52, 34, ['#fb923c', '#fde047', '#ffffff'], 340, 0.55, 6, 60);
        popup(p.x, p.z - 134, 'PHOENIX REVIVE!!', '#fb923c', 3.0);
        return;
      }
      p.hp = 0;
      Wd.lives--;
      Wd.stageDeaths++;
      // #14 Nemesis Bounty: promote the enemy that KO'd the player!
      if (attacker && attacker.def && !attacker.def.boss && !attacker.def.dummy && R.Nemesis && getMode().id !== 'dojo') {
        const nem = R.Nemesis.promote(attacker.type, attacker.def.name, Wd.stageIdx);
        popup(p.x, p.z - 138, 'NEMESIS PROMOTED: ' + nem.name + '!', '#ef4444', 2.2, 'ko', 4);
      }
      p.state = 'down';
      p.stateT = 1.2;
      p.vx = knockDir * 220;
      p.vy = 360;
      p.invuln = 2.6;
      if (Wd.lives <= 0) {
        triggerGameOver();
      } else {
        popup(p.x, p.z - 120, 'LIVES x' + Wd.lives, '#fbbf24', 2.8);
        p.hp = p.maxHp;
        p.guard = p.maxGuard;
        p.weapon = null;
      }
      return;
    }

    // #7 Armored Tackle super-armor prevents flinch/knockdown!
    if (p.state === 'tackle') {
      popup(p.x, p.z - 110, 'ARMOR THROUGH!', '#facc15', 1.8, 'combo', 3);
      return;
    }

    if (knockdown) {
      p.state = 'down';
      p.stateT = 0.72;
      p.vx = knockDir * 220;
      p.vy = 310;
      p.invuln = 1.25;
    } else {
      p.state = 'hurt';
      p.stateT = 0.26;
      p.vx = knockDir * 95;
      p.invuln = 0.45;
    }
  }

  function enterEndFlow(outcome) {
    const Wd = R.World;
    if (R.SuspendRun) R.SuspendRun.clear();
    Wd.pendingOutcome = outcome;
    if (R.Audio.setTempoMult) R.Audio.setTempoMult(1.0);
    if (R.Audio.setAdaptiveState) R.Audio.setAdaptiveState({ combo: 0, lowHp: false, bossPhase2: false });
    R.Audio.stopMusic();
    // #30 Record Run History Log (last 10 runs: hero, mode, score, grade, time)!
    if (R.RunHistory && getMode().id !== 'dojo') {
      R.RunHistory.record({
        hero: Wd.player ? Wd.player.hero.name : 'ROOK',
        mode: getMode().id === 'daily' ? ('DAILY ' + (Wd.resumedDailyDate || Wd.dailyDate || (R.Daily && R.Daily.dateKey) || '') + ' · ' + ((Wd.dailyMod && Wd.dailyMod.name) || 'RUN')) : getMode().name,
        score: Wd.score,
        grade: Wd.stageGrade ? Wd.stageGrade.grade : outcome === 'victory' ? 'S' : 'C',
        timeSec: Math.max(1, Wd.time - (Wd.stageStartT || 0)),
        victory: outcome === 'victory'
      });
    }
    if (outcome === 'victory') {
      if (R.Progress) R.Progress.markCleared();
      if (Wd.player && R.EndingGallery) R.EndingGallery.unlock(Wd.player.hero.id);
      if (R.Unlocks.unlockCyber()) {
        R.Audio.unlock();
        popup(W / 2, 130, 'CYBER-ROOK UNLOCKED!', '#22d3ee', 3.0);
      } else {
        R.Audio.stageClear();
      }
    } else {
      R.Audio.gameOver();
    }

    if (!Wd.scoreSubmitted && getMode().id !== 'dojo' && R.Leaderboard.qualifies(Wd.score) && (outcome === 'victory' || Wd.continues <= 0)) {
      Wd.state = 'nameEntry';
      Wd.entryPos = 0;
      Wd.stateTimer = 0.5;
      return;
    }

    Wd.state = outcome;
    if (outcome === 'gameover') Wd.gameOverLock = 0.75;
    else Wd.stateTimer = 1.1;
  }

  function triggerGameOver() {
    const Wd = R.World;
    // #36 Arcade Continue Countdown (9..0) when player still has continues!
    if (Wd.continues > 0 && !Wd.ironmanActive && getMode().id !== 'dojo') {
      Wd.state = 'continueCountdown';
      Wd.continueCount = 9;
      Wd.continueTimer = 1.0;
      R.Audio.stopMusic();
      if (R.Audio.announcerCall) R.Audio.announcerCall('continue');
      R.Audio.continueTick();
      return;
    }
    enterEndFlow('gameover');
  }

  /* ------------------------------------------------------------------------
     INTERACTIVE STREET PROPS, LIFT/THROW, WEAPON THROW & KICKABLE GRENADES
     ------------------------------------------------------------------------ */
  function tryLiftProp(p) {
    const Wd = R.World;
    if (p.carrying || p.weapon || p.mountedRaptor || p.y > 0) return false;
    for (let i = 0; i < Wd.props.length; i++) {
      const pr = Wd.props[i];
      if (pr.type !== 'crate' && pr.type !== 'barrel') continue;
      if (Math.abs(pr.x - p.x) < 62 && Math.abs(pr.z - p.z) < 38) {
        p.carrying = { type: pr.type, drop: pr.drop };
        Wd.props.splice(i, 1);
        R.Audio.lift();
        popup(p.x, p.z - 108, 'LIFTED!', '#7dd3fc', 2.0);
        return true;
      }
    }
    return false;
  }

  function tryWeaponThrow(p) {
    const Wd = R.World;
    if (!p.weapon || p.carrying || p.mountedRaptor) return false;
    const wp = R.WEAPONS[p.weapon.id];
    const wid = p.weapon.id;
    const wElem = p.weapon.elem || (wp && wp.elem) || null;
    p.weapon = null;
    p.state = 'throw';
    p.stateT = 0.25;
    R.Audio.throwMove();
    addStyle(20, 'wthrow');
    const airThrow = p.y > 8;
    popup(p.x, p.z - p.y - 108, (airThrow ? 'AIR THROW ' : 'THROW ') + (wp ? wp.short : 'WPN') + '!', '#38bdf8', 2.1);
    Wd.projectiles.push({
      from: 'player',
      kind: 'thrownWeapon',
      weaponId: wid,
      elem: wElem,
      x: p.x + p.facing * 26,
      z: p.z,
      y: airThrow ? p.y + 42 : 54,
      vx: p.facing * 640,
      vz: 0,
      vy: 140,
      rot: 0,
      damage: Math.round((wp && wp.id === 'broken_shield' ? 52 : 44) * playerDamageMult(p)),
      pierceCount: 2,
      knockdown: true,
      color: wp ? wp.accent : '#38bdf8',
      life: 1.05
    });
    return true;
  }

  function tryKickGrenade(p) {
    const Wd = R.World;
    for (const pr of Wd.projectiles) {
      if (pr.kind === 'grenade' && pr.from === 'enemy' && pr.y < 36) {
        if (Math.abs(pr.x - p.x) < 76 && Math.abs(pr.z - p.z) < 42) {
          pr.from = 'player';
          pr.vx = p.facing * 540;
          pr.vy = 280;
          pr.fuse = Math.max(pr.fuse, 0.75);
          R.Audio.punch(true);
          addStyle(28, 'kickback');
          popup(pr.x, pr.z - 64, 'KICK BACK!', '#4ade80', 2.4);
          hitSpark(pr.x, pr.z - 22, true);
          return true;
        }
      }
    }
    return false;
  }

  // #2 & #15 Raptor / Armored Stegosaurus / Acid Dilophosaurus Mounts with Range Ring!
  function tryMountRaptor(p, explicitPress) {
    const Wd = R.World;
    if (p.mountedRaptor || p.carrying || p.y > 0) return false;
    let nearest = null;
    let bestD = 9999;
    for (let i = 0; i < Wd.mounts.length; i++) {
      const m = Wd.mounts[i];
      const dx = Math.abs(m.x - p.x);
      const dz = Math.abs(m.z - p.z);
      if (dx < 68 && dz < 44) {
        const mk = m.kind || 'raptor';
        const mDef = (R.MOUNT_TYPES && R.MOUNT_TYPES[mk]) || { name: 'VELOCIRAPTOR', color: '#4ade80' };
        const mHp = mk === 'stego' ? 5 : 3;
        Wd.mounts.splice(i, 1);
        p.mountedRaptor = { kind: mk, hp: mHp, maxHp: mHp, stamina: 100, maxStamina: 100, lowWarned: false };
        v13Hook('onMount', p, mk);
        p.mountKind = mk;
        p.weapon = null;
        p.grabTarget = null;
        p.invuln = Math.max(p.invuln, 0.7);
        R.Audio.roar();
        unlockMedal('dinorider');
        if (Wd.tutorial && !Wd.tutorial.finished && Wd.tutorial.step === 7) Wd.tutorial.done[7] = true;
        burst(p.x, p.z - 40, 18, [mDef.color || '#4ade80', '#fde047', '#ffffff'], 230, 0.4, 5);
        popup(p.x, p.z - 122, mDef.name + ' MOUNT!', mDef.color || '#4ade80', 2.2, 'ko', 4);
        return true;
      }
      const d = Math.hypot(dx, dz);
      if (d < bestD) {
        bestD = d;
        nearest = m;
      }
    }
    if (explicitPress && nearest && bestD < 250) {
      nearest.tooFarT = 0.85;
      R.Audio.hurt();
      popup(nearest.x, nearest.z - 98, 'TOO FAR! MOVE CLOSER!', '#facc15', 1.9, 'combo', 3);
      return true;
    }
    return false;
  }

  // #16 Environmental Weapons: Rip street signposts & steam pipes out of the ground!
  function tryPullEnvWeapon(p) {
    const Wd = R.World;
    if (p.carrying || p.mountedRaptor || p.y > 0) return false;
    for (let i = 0; i < Wd.props.length; i++) {
      const pr = Wd.props[i];
      if (pr.type !== 'pullSign' && pr.type !== 'pullPipe') continue;
      if (Math.abs(pr.x - p.x) < 68 && Math.abs(pr.z - p.z) < 44) {
        const wId = pr.type === 'pullSign' ? 'env_signpost' : 'env_pipe';
        const wp = R.WEAPONS[wId];
        const durBonus = R.WeaponMastery ? R.WeaponMastery.get('env').durBonus : 0;
        p.weapon = { id: wId, uses: (wp ? wp.uses : 8) + durBonus };
        Wd.props.splice(i, 1);
        R.Audio.lift();
        burst(pr.x, pr.z - 20, 14, ['#94a3b8', '#fde047', '#ffffff'], 210, 0.4, 4);
        popup(p.x, p.z - 110, 'RIPPED ' + (wp ? wp.short : 'PIPE') + '!', '#4ade80', 2.0, 'status', 2);
        return true;
      }
    }
    return false;
  }

  // #20 Execution Finisher on Low-HP Elites & Bosses (<22% HP) + #24 Camera Micro-Zoom!
  function tryExecuteFinisher(p) {
    const Wd = R.World;
    if (!Wd.finishPrompt || p.mountedRaptor || p.y > 0) return false;
    const e = Wd.finishPrompt;
    if (!e || e.state === 'dead' || e.hp <= 0) return false;
    if (Math.abs(e.x - p.x) < 110 && Math.abs(e.z - p.z) < 54) {
      Wd.finishPrompt = null;
      Wd.executeTarget = e;
      Wd.executeAnimT = 0.55;
      p.invuln = 0.8;
      p.x = e.x - p.facing * 42;
      p.z = e.z;
      R.Audio.execute();
      if (R.Audio.announcerCall) R.Audio.announcerCall('finish');
      triggerCamZoom(1.18, e.x, e.z - 55, 0.65);
      triggerChromatic(0.45);
      setShake(16);
      setFlash(0.32);
      spawnSlash(e.x, e.z - 56, p.facing, 86, '#f43f5e');
      spawnSlash(e.x, e.z - 56, -p.facing, 86, '#fde047');
      spawnSmear(e.x, e.z - 56, p.facing, 88, '#f43f5e');
      burst(e.x, e.z - 54, 40, ['#f43f5e', '#fde047', '#ffffff', '#22d3ee'], 360, 0.7, 6);
      unlockMedal('executor');
      addStyle(55, 'execute');
      addScore(2500);
      popup(e.x, e.z - 130, 'EXECUTION FINISHER!!', '#f43f5e', 2.3, 'ko', 4);
      damageEnemy(e, e.hp + 999, p.facing * 380, 460, true, e.x, e.z - 56, { forceCrit: true, heavy: true, styleTag: 'execute' });
      return true;
    }
    return false;
  }

  // #35 Interactive Stage Switches (Crane Drop / Gate Trap / Sprinkler Hazard!)
  function tryActivateSwitch(p) {
    const Wd = R.World;
    if (v13Hook('interact', p)) return true;
    if (!Wd.switches || Wd.switches.length === 0) return false;
    for (const sw of Wd.switches) {
      if (sw.cd > 0) continue;
      if (Math.abs(sw.x - p.x) < 76 && Math.abs(sw.z - p.z) < 56) {
        sw.cd = 8.0;
        sw.activeT = 1.6;
        R.Audio.switchHit();
        setShake(11);
        if (sw.type === 'crane') {
          R.Audio.boom();
          spawnCrack(sw.x + 120, 420, 48);
          burst(sw.x + 120, 410, 32, ['#facc15', '#f97316', '#94a3b8'], 320, 0.65, 6);
          popup(sw.x, sw.z - 90, 'CRANE CARGO DROP!!', '#facc15', 2.1, 'status', 3);
          for (const e of Wd.enemies) {
            if (e.state !== 'dead' && Math.abs(e.x - (sw.x + 120)) < 170) {
              damageEnemy(e, 95, 180, 380, true, e.x, e.z - 50, { heavy: true, armorDmg: 80 });
            }
          }
        } else if (sw.type === 'gate') {
          R.Audio.taserShock();
          popup(sw.x, sw.z - 90, 'LASER GATE TRAP!!', '#f43f5e', 2.1, 'status', 3);
          for (const e of Wd.enemies) {
            if (e.state !== 'dead' && Math.abs(e.x - sw.x) < 220) {
              damageEnemy(e, 65, 120, 220, true, e.x, e.z - 50, { elem: 'shock', stunDur: 2.2 });
            }
          }
        } else {
          R.Audio.waterSpray();
          if (Wd.floodLevel > 0) Wd.floodLevel = Math.max(0, Wd.floodLevel - 0.55);
          popup(sw.x, sw.z - 90, 'SPRINKLER SURGE!!', '#38bdf8', 2.1, 'status', 3);
          for (const e of Wd.enemies) {
            if (e.state !== 'dead' && Math.abs(e.x - sw.x) < 260) {
              applyStatusToEnemy(e, 'freeze');
              damageEnemy(e, 38, 140, 180, false, e.x, e.z - 50, { elem: 'freeze' });
            }
          }
        }
        return true;
      }
    }
    return false;
  }

  // #11 Elemental Weapon Infusion Helper (Shared by Garage Shop & Mid-Stage Shop Van!)
  function infusePlayerWeapon(p) {
    const Wd = R.World;
    const cores = R.ELEM_INFUSIONS || [{ id: 'burn', name: 'FIRE CORE', short: 'FIRE', color: '#f97316' }];
    const core = cores[(Wd.infuseCycleIdx || 0) % cores.length];
    Wd.infuseCycleIdx = ((Wd.infuseCycleIdx || 0) + 1) % cores.length;
    if (!p.weapon) {
      p.weapon = { id: 'katana', uses: R.WEAPONS.katana.uses, maxUses: R.WEAPONS.katana.uses };
    }
    p.weapon.elem = core.id;
    p.weapon.elemName = core.short;
    p.weapon.elemColor = core.color;
    p.weapon.uses = Math.max(p.weapon.uses || 8, 10);
    R.Audio.infuse();
    unlockMedal('infusion_master');
    return core;
  }

  // #38 Random Mid-Stage NPC Shop Van (Rare Items + #11 Elemental Infusion!)
  const VAN_ITEMS = [
    { id: 'elixir', name: 'HYPER ELIXIR', desc: 'FULL HP + 100% RAGE', cost: 160, color: '#4ade80' },
    { id: 'infuse', name: 'ELEMENTAL CORE', desc: 'INFUSE FIRE/CRYO/VOLT/VENOM', cost: 110, color: '#22d3ee' },
    { id: 'overclock', name: 'RARE OVERCLOCK', desc: '+20% DMG THIS RUN', cost: 210, color: '#facc15' },
    { id: 'repair', name: 'WEAPON REPAIR', desc: 'RESTORE HELD WEAPON USES', cost: 80, color: '#67e8f9' }
  ];
  R.VAN_ITEMS = VAN_ITEMS;

  function tryOpenShopVan(p) {
    const Wd = R.World;
    if (!Wd.shopVan || !Wd.shopVan.active || Wd.shopVan.leaving) return false;
    if (Math.abs(Wd.shopVan.x - p.x) < 92 && Math.abs(Wd.shopVan.z - p.z) < 62) {
      if (!Array.isArray(Wd.shopVan.items)) {
        Wd.shopVan.items = VAN_ITEMS.map((it) => Object.assign({ bought: false }, it));
      }
      Wd.shopVanOpen = true;
      Wd.shopVanSel = 0;
      R.Audio.confirm();
      return true;
    }
    return false;
  }

  function buyVanItem(idx) {
    const Wd = R.World;
    const item = VAN_ITEMS[idx];
    const p = Wd.player;
    if (!item || !p) return false;
    if (Wd.shopVan && Wd.shopVan.items && Wd.shopVan.items[idx] && Wd.shopVan.items[idx].bought) return false;
    const vanCost = v13Hook('cost', item.cost) || item.cost;
    if (Wd.gold < vanCost) {
      R.Audio.hurt();
      popup(p.x, p.z - 110, 'NEED ' + vanCost + 'G!', '#f87171', 1.8, 'status', 2);
      return false;
    }
    Wd.gold -= vanCost;
    R.Audio.buy();
    if (Wd.shopVan && Wd.shopVan.items && Wd.shopVan.items[idx]) {
      Wd.shopVan.items[idx].bought = true;
    }
    if (item.id === 'elixir') {
      p.hp = p.maxHp;
      p.rage = 100;
      popup(p.x, p.z - 116, 'FULL HP + MAX RAGE!', '#4ade80', 2.0, 'ko', 4);
    } else if (item.id === 'infuse') {
      const core = infusePlayerWeapon(p);
      popup(p.x, p.z - 116, 'INFUSED: ' + core.name + '!', core.color, 2.0, 'ko', 4);
    } else if (item.id === 'overclock') {
      p.powerBonus *= 1.2;
      popup(p.x, p.z - 116, '+20% POWER BOOST!', '#facc15', 2.0, 'ko', 4);
    } else if (item.id === 'repair') {
      if (!p.weapon) {
        Wd.gold += item.cost;
        if (Wd.shopVan && Wd.shopVan.items && Wd.shopVan.items[idx]) Wd.shopVan.items[idx].bought = false;
        popup(p.x, p.z - 116, 'NO WEAPON TO REPAIR!', '#f87171', 1.8, 'status', 2);
        R.Audio.hurt();
        return false;
      }
      const wp = R.WEAPONS[p.weapon.id];
      const maxUses = p.weapon.maxUses || (wp ? wp.uses : 8);
      p.weapon.uses = maxUses;
      p.weapon.maxUses = maxUses;
      popup(p.x, p.z - 116, 'WEAPON REPAIRED!', '#67e8f9', 2.0, 'ko', 4);
    }
    Wd.shopVanOpen = false;
    if (Wd.shopVan) Wd.shopVan.leaving = true;
    return true;
  }

  function breakProp(pr, depth) {
    const Wd = R.World;
    if (!pr || pr._broken) return;
    pr._broken = true;
    pr.hp = 0;
    addScore(pr.type === 'parkedCar' || pr.type === 'secretVault' ? 800 : 180);
    addGold(pr.type === 'parkedCar' ? 80 : 20, pr.x, pr.z - 55);

    if (pr.type === 'secretVault') {
      // #26 Secret Route + Secret Boss Portal behind breakable Vault Wall!
      R.Audio.boom();
      setShake(14);
      setFlash(0.28);
      burst(pr.x, pr.z - 40, 38, ['#fde047', '#a855f7', '#22d3ee', '#ffffff'], 340, 0.7, 6);
      Wd.secretPortal = { x: pr.x, z: pr.z + 18, t: 0 };
      popup(pr.x, pr.z - 125, 'SECRET VAULT OPEN! WALK IN!', '#c084fc', 2.7);
      spawnPickup(pr.x + 28, pr.z + 10, pr.drop);
      return;
    }

    if (pr.type === 'dinoCage') {
      burst(pr.x, pr.z - 36, 30, ['#94a3b8', '#475569', '#fde047', '#4ade80'], 310, 0.7, 6);
      spawnTriceratops(pr.z);
    } else if (pr.type === 'hydrant') {
      R.Audio.waterSpray();
      setShake(7);
      Wd.geysers.push({ x: pr.x, z: pr.z, t: 0, life: 4.0, hitCd: 0 });
      popup(pr.x, pr.z - 92, 'HYDRO BLAST!', '#38bdf8', 2.4);
      burst(pr.x, pr.z - 22, 26, ['#38bdf8', '#bae6fd', '#ffffff'], 280, 0.55, 5, 420);
    } else if (pr.type === 'neonSign') {
      // #21 Falling Neon Sign shocks nearby enemies + careless players inside the telegraphed drop zone!
      R.Audio.taserShock();
      setShake(10);
      spawnCrack(pr.x, pr.z, 36);
      burst(pr.x, pr.z - 44, 34, ['#22d3ee', '#ec4899', '#fde047', '#ffffff'], 320, 0.65, 5.5);
      popup(pr.x, pr.z - 115, 'NEON SIGN CRASH!', '#22d3ee', 2.5);
      for (const e of Wd.enemies) {
        if (e.state !== 'dead' && Math.abs(e.x - pr.x) < 145 && Math.abs(e.z - pr.z) < 75) {
          damageEnemy(e, 46, (e.x >= pr.x ? 1 : -1) * 200, 260, true, e.x, e.z - 48, { elem: 'shock', stunDur: 2.0, styleTag: 'env' });
        }
      }
      if (Wd.player && Wd.player.invuln <= 0 && Wd.player.y < 38 && Math.abs(Wd.player.x - pr.x) < 110 && Math.abs(Wd.player.z - pr.z) < 52) {
        damagePlayer(12, Wd.player.x >= pr.x ? 1 : -1, false, null);
      }
      spawnPickup(pr.x, pr.z, pr.drop);
    } else if (pr.type === 'gasPump' || pr.type === 'chainCrate' || pr.type === 'flameBarrel') {
      // #21 Destructible Environment Chain Reactions (fair damage to enemies & careless players + staggered chain arming!)
      const rad = pr.type === 'gasPump' ? 195 : 160;
      const dmg = pr.type === 'gasPump' ? 68 : 50;
      const lbl = pr.type === 'gasPump' ? 'GAS PUMP BLAST!!' : pr.type === 'chainCrate' ? 'CHAIN BLAST!' : 'BOOM!';
      explodeArea(pr.x, pr.z, rad, dmg, lbl);
      for (const e of Wd.enemies) {
        if (e.state !== 'dead' && Math.abs(e.x - pr.x) < rad && Math.abs(e.z - pr.z) < 80) {
          applyStatusToEnemy(e, 'burn');
        }
      }
      if (Wd.player && Wd.player.invuln <= 0 && Wd.player.y < 38 && Math.abs(Wd.player.x - pr.x) < rad * 0.78 && Math.abs(Wd.player.z - pr.z) < 58) {
        damagePlayer(14, Wd.player.x >= pr.x ? 1 : -1, false, null);
      }
      spawnPickup(pr.x, pr.z, pr.drop);
      if ((depth || 0) < 3) {
        let chained = false;
        for (const other of Wd.props) {
          if (other !== pr && !other._broken && other.hp > 0 && Math.abs(other.x - pr.x) < rad + 50 && Math.abs(other.z - pr.z) < 92) {
            chained = true;
            if (other.type === 'flameBarrel' || other.type === 'gasPump' || other.type === 'chainCrate' || other.type === 'neonSign') {
              if (!other.armed) {
                other.armed = true;
                other.armMax = 0.38;
                other.armT = 0.38;
                other.armDepth = (depth || 0) + 1;
                other.wobble = 0.38;
              }
            } else {
              breakProp(other, (depth || 0) + 1);
            }
          }
        }
        if (chained) {
          unlockMedal('chain_boom');
          addStyle(25, 'chain');
          popup(pr.x, pr.z - 135, 'CHAIN REACTION!!', '#fb923c', 2.6);
        }
      }
    } else if (pr.type === 'parkedCar') {
      explodeArea(pr.x, pr.z, 165, 44, 'CAR WRECKED!');
      spawnPickup(pr.x, pr.z, pr.drop);
    } else {
      R.Audio.smash();
      setShake(7);
      burst(
        pr.x,
        pr.z - 28,
        24,
        pr.type === 'crate' ? ['#92400e', '#b45309', '#d97706', '#fef3c7'] : ['#334155', '#ef4444', '#f97316', '#94a3b8'],
        280,
        0.7,
        6
      );
      spawnPickup(pr.x, pr.z, pr.drop);
    }
  }

  function armHazardProp(pr, fuseSec, depth) {
    if (!pr || pr._broken || pr.armed) return false;
    pr.armed = true;
    pr.armMax = fuseSec;
    pr.armT = fuseSec;
    pr.armDepth = depth || 0;
    pr.armBeepT = 0.22;
    pr.hp = Math.max(1, pr.hp);
    pr.wobble = 0.35;
    R.Audio.clang();
    showTacticalTip('hazard_telegraph');
    popup(pr.x, pr.z - 98, pr.type === 'neonSign' ? 'SIGN FALLING!' : 'ARMED! MOVE!', '#facc15', 1.65, 'status', 3);
    return true;
  }

  function hitPropsInRange(x, z, reach, facing) {
    const Wd = R.World;
    let hitAny = false;
    for (const pr of Wd.props) {
      if (pr.hp <= 0 || pr._broken) continue;
      const halfW = pr.type === 'parkedCar' ? 78 : pr.type === 'dinoCage' || pr.type === 'secretVault' ? 44 : 26;
      const dx = pr.x - x;
      const dz = Math.abs(pr.z - z);
      if (dz <= Z_HIT_DEPTH + 18 && ((facing > 0 && dx >= -halfW && dx <= reach + halfW * 0.6) || (facing < 0 && dx <= halfW && dx >= -reach - halfW * 0.6))) {
        pr.hp--;
        pr.wobble = 0.24;
        hitAny = true;
        hitSpark(pr.x, pr.z - 32, pr.hp <= 0);
        if (pr.type === 'parkedCar' && pr.hp > 0) {
          pr.alarmT = 4.5;
          pr.alarmBeepT = 0;
          R.Audio.clang();
          showTacticalTip('hazard_telegraph');
          popup(pr.x, pr.z - 102, 'CAR ALARM! LURING THUGS!', '#fde047', 1.75, 'status', 3);
        } else if (pr.hp <= 0 && (pr.type === 'flameBarrel' || pr.type === 'gasPump' || pr.type === 'chainCrate' || pr.type === 'neonSign')) {
          if (!pr.armed) {
            armHazardProp(pr, pr.type === 'neonSign' ? 0.75 : 0.85, 0);
          } else {
            // Hitting an already-armed hazard detonates it early!
            pr.armT = 0.04;
          }
        } else if (pr.hp <= 0) {
          breakProp(pr, 0);
        } else {
          R.Audio.clang();
        }
      }
    }
    Wd.props = Wd.props.filter((pr) => (pr.hp > 0 || pr.armed) && !pr._broken);
    return hitAny;
  }

  /* ------------------------------------------------------------------------
     PLAYER ACTIONS & STATE MACHINE (v7.0.0 Deep Combat)
     ------------------------------------------------------------------------ */
  function tryPickup(p) {
    const Wd = R.World;
    for (let i = 0; i < Wd.pickups.length; i++) {
      const pk = Wd.pickups[i];
      if (pk.y > 18) continue;
      if (pk.noPickupT > 0) continue;
      if (Math.abs(pk.x - p.x) < 56 && Math.abs(pk.z - p.z) < 36) {
        if (pk.kind === 'item') {
          const item = R.ITEMS[pk.id];
          if (item.gold) addGold(item.gold);
          if (item.kind === 'heal') {
            const healV = Math.round(item.value * (v13Hook('healMult') || 1));
            p.hp = clamp(p.hp + healV, 0, p.maxHp);
            addScore(item.score || 200);
            popup(p.x, p.z - 105, item.name + ' +' + healV + 'HP', '#4ade80', 2.2);
            R.Audio.heal();
          } else if (item.kind === 'lore') {
            addScore(item.value || 1000);
            const card = R.Codex ? R.Codex.unlockRandomLore() : null;
            popup(p.x, p.z - 115, card ? 'LORE: ' + card.title : 'ARCHIVE DATA +1000', '#c084fc', 2.3);
            R.Audio.unlock();
          } else {
            addScore(item.value);
            popup(p.x, p.z - 105, item.name + ' +' + item.gold + 'G', '#fde047', 2.2);
            R.Audio.pickup();
          }
        } else if (pk.kind === 'weapon' && !p.mountedRaptor) {
          const wp = R.WEAPONS[pk.id];
          if (p.weapon) {
            const old = p.weapon;
            Wd.pickups.push({
              kind: 'weapon',
              id: old.id,
              uses: old.uses,
              maxUses: old.maxUses,
              elem: old.elem || null,
              elemName: old.elemName || null,
              elemColor: old.elemColor || null,
              x: p.x - p.facing * 36,
              z: clamp(p.z + 10, Z_MIN + 10, Z_MAX - 10),
              y: 18,
              vy: 160,
              vx: -p.facing * 70,
              t: 0,
              life: 24,
              noPickupT: 0.55
            });
            popup(p.x, p.z - 128, 'DROPPED ' + (R.WEAPONS[old.id] ? R.WEAPONS[old.id].short : 'WPN'), '#94a3b8', 1.6);
          }
          p.weapon = {
            id: pk.id,
            uses: pk.uses != null ? pk.uses : wp.uses,
            maxUses: pk.maxUses != null ? pk.maxUses : wp.uses,
            elem: pk.elem || undefined,
            elemName: pk.elemName || undefined,
            elemColor: pk.elemColor || undefined
          };
          p.weaponCombo = 0;
          if (R.StageContracts) R.StageContracts.noteWeapon();
          popup(p.x, p.z - 105, wp.name + '!', '#38bdf8', 2.4);
          R.Audio.pickup();
        } else {
          continue;
        }
        burst(pk.x, pk.z - 18, 12, ['#fde047', '#4ade80', '#fff'], 170, 0.35, 4, 240);
        Wd.pickups.splice(i, 1);
        if (Wd.tutorial && !Wd.tutorial.finished && Wd.tutorial.step === 6) Wd.tutorial.done[6] = true;
        return true;
      }
    }
    return false;
  }

  // #5 OTG (Off-The-Ground) Pickup Attack on downed enemies!
  function tryOtgPickup(p) {
    const Wd = R.World;
    for (const e of Wd.enemies) {
      if (e.state === 'down' && e.y <= 14 && !e.otgUsed && Math.abs(e.x - p.x) < 88 && Math.abs(e.z - p.z) < Z_HIT_DEPTH + 8) {
        e.otgUsed = true;
        p.facing = e.x >= p.x ? 1 : -1;
        p.state = 'uppercut';
        p.stateT = 0.28;
        p.hitDealt = true;
        R.Audio.juggleHit();
        if (R.Audio.heroVoice) R.Audio.heroVoice(p.hero.id, 'heavy');
        unlockMedal('otg_scoop');
        spawnSlash(e.x, e.z - 22, p.facing, 52, '#f43f5e');
        popup(e.x, e.z - 115, 'OTG PICKUP!!', '#f43f5e', 2.4);
        if (R.DojoTools) R.DojoTools.note('otg');
        damageEnemy(e, Math.round(24 * playerDamageMult(p)), p.facing * 110, 440, true, e.x, e.z - 28, {
          forceCrit: true,
          heavy: true,
          styleTag: 'otg'
        });
        return true;
      }
    }
    return false;
  }

  function triggerPlayerAttack(p, input, isHeavy) {
    const Wd = R.World;
    p.tauntT = 0;
    p.blocking = false;

    // Carrying a lifted Crate or Barrel? HURL IT AT ENEMIES!
    if (p.carrying) {
      const item = p.carrying;
      p.carrying = null;
      p.state = 'throw';
      p.stateT = 0.28;
      R.Audio.throwMove();
      addStyle(20, 'hurl');
      popup(p.x, p.z - 108, 'HURL!', '#fbbf24', 2.2);
      Wd.projectiles.push({
        from: 'player',
        kind: 'thrownProp',
        propType: item.type,
        drop: item.drop,
        x: p.x + p.facing * 24,
        z: p.z,
        y: 72,
        vx: p.facing * 520,
        vz: 0,
        vy: 240,
        damage: Math.round(52 * playerDamageMult(p)),
        life: 1.4
      });
      return;
    }

    // #15 Mounted Dino Attacks (Raptor Bite, Armored Stego Spike-Tail Slam, Acid Dilo Ranged Spit!)
    if (p.mountedRaptor) {
      if (p.state === 'attack' && p.stateT > 0.08) return;
      const mk = p.mountedRaptor.kind || 'raptor';
      if (mk === 'dilo') {
        p.state = 'attack';
        p.stateT = 0.28;
        p.comboStep = 4;
        p.hitDealt = true;
        if (R.Audio.panAt) R.Audio.panAt(p.x);
        R.Audio.spit ? R.Audio.spit() : R.Audio.roar();
        Wd.projectiles.push({
          from: 'player',
          kind: 'bullet',
          elem: 'poison',
          x: p.x + p.facing * 42,
          z: p.z,
          y: 52,
          vx: p.facing * 560,
          vz: 0,
          vy: 0,
          damage: Math.round(32 * playerDamageMult(p)),
          pierce: true,
          knockdown: true,
          color: '#a3e635',
          life: 0.72
        });
        burst(p.x + p.facing * 42, p.z - 52, 10, ['#a3e635', '#4ade80', '#fde047'], 190, 0.25, 4);
        popup(p.x, p.z - 118, 'DILO ACID SPIT!', '#a3e635', 1.9, 'combo', 3);
        return;
      }
      p.state = 'attack';
      p.stateT = mk === 'stego' ? 0.34 : 0.26;
      p.comboStep = 4;
      p.comboBranch = mk === 'stego' ? 'stegoSlam' : 'light';
      p.hitDealt = false;
      p.vx = p.facing * (mk === 'stego' ? 150 : 120);
      p.mountTailFlashT = 0.26;
      R.Audio.roar();
      const sCol = mk === 'stego' ? '#38bdf8' : '#4ade80';
      spawnSlash(p.x + p.facing * 42, p.z - p.y - 54, p.facing, mk === 'stego' ? 84 : 62, sCol);
      spawnSmear(p.x + p.facing * 42, p.z - p.y - 54, p.facing, mk === 'stego' ? 84 : 62, sCol);
      if (mk === 'stego') {
        spawnShockwave(p.x + p.facing * 32, p.z, 150, '#38bdf8', 0, 'player');
        setShake(9);
      }
      return;
    }

    // Kick back nearby enemy grenade!
    if (tryKickGrenade(p)) return;

    // #5 OTG Pickup on downed enemies with Down+Attack or Heavy!
    if ((input.dz > 0.45 || isHeavy) && p.y <= 0 && !p.weapon && tryOtgPickup(p)) return;

    // #10 Throwable Broken Shield fires immediately on Attack!
    if (p.weapon && R.WEAPONS[p.weapon.id] && R.WEAPONS[p.weapon.id].kind === 'thrown' && tryWeaponThrow(p)) return;

    // Down + Attack while holding a weapon throws it, including mid-air!
    if (p.weapon && input.dz > 0.55 && tryWeaponThrow(p)) return;

    // #7 DIRECTIONAL COMMAND NORMALS (Forward+Heavy Armored Tackle & Down+Heavy Sweep Knockdown!)
    if (isHeavy && p.y <= 0 && !p.weapon && p.state !== 'hurt' && p.state !== 'down' && p.state !== 'special' && p.state !== 'tackle') {
      if (input.dz > 0.45) {
        // Down + Heavy: LOW SWEEP KNOCKDOWN!
        p.state = 'attack';
        p.stateT = 0.34;
        p.comboStep = 4;
        p.comboBranch = 'sweep';
        p.hitDealt = false;
        p.vx = p.facing * 120;
        R.Audio.whoosh();
        spawnSlash(p.x + p.facing * 36, p.z - 22, p.facing, 68, '#38bdf8');
        spawnSmear(p.x + p.facing * 36, p.z - 22, p.facing, 68, '#38bdf8');
        popup(p.x, p.z - 114, 'LOW SWEEP!', '#38bdf8', 2.0, 'combo', 3);
        if (R.DojoTools) R.DojoTools.note('sweep');
        return;
      }
      if (Math.abs(input.dx) > 0.45 && Math.sign(input.dx) === p.facing) {
        // Forward + Heavy: ARMORED TACKLE (Super-Armor Lunge!)
        p.state = 'tackle';
        p.stateT = 0.38;
        p.vx = p.facing * (p.hero.speed * 1.95);
        p.hitDealt = false;
        R.Audio.dash();
        if (R.Audio.heroVoice) R.Audio.heroVoice(p.hero.id, 'heavy');
        spawnSmear(p.x + p.facing * 34, p.z - 48, p.facing, 62, '#facc15');
        popup(p.x, p.z - 118, 'ARMORED TACKLE!', '#facc15', 2.1, 'combo', 3);
        if (R.DojoTools) R.DojoTools.note('tackle');
        return;
      }
    }

    // Holding Up + Attack: Lift crate/barrel if near, else LAUNCHER UPPERCUT!
    if (input.dz < -0.45 && p.y <= 0) {
      if (tryLiftProp(p)) return;
      if (p.state !== 'hurt' && p.state !== 'down' && p.state !== 'special' && p.state !== 'uppercut') {
        p.state = 'uppercut';
        p.stateT = 0.32;
        p.vy = 250;
        p.vx = p.facing * 95;
        p.hitDealt = false;
        R.Audio.whoosh();
        if (R.Audio.heroVoice) R.Audio.heroVoice(p.hero.id, 'heavy');
        spawnSlash(p.x + p.facing * 28, p.z - 68, p.facing, 58, '#38bdf8');
        spawnSmear(p.x + p.facing * 28, p.z - 68, p.facing, 58, '#38bdf8');
        popup(p.x, p.z - 114, 'UPPERCUT!', '#38bdf8', 2.0);
        if (R.DojoTools) R.DojoTools.note('launcher');
        return;
      }
    }

    // #4 HERO-SPECIFIC GRAB FINISHERS + BOWLING THROW!
    if (p.state === 'grab' && p.grabTarget) {
      const target = p.grabTarget;
      const throwDir = input.dx !== 0 ? Math.sign(input.dx) : 0;
      if (throwDir !== 0 || isHeavy || p.grabHits >= 2) {
        const dir = throwDir || -p.facing;
        const mult = playerDamageMult(p);
        p.facing = dir;
        p.state = 'throw';
        p.stateT = 0.34;
        p.grabTarget = null;
        R.Audio.throwMove();
        if (R.Audio.heroVoice) R.Audio.heroVoice(p.hero.id, 'heavy');

        if (p.hero.id === 'jack') {
          p.vy = 320;
          spawnCrack(target.x, target.z, 50);
          spawnShockwave(target.x, target.z, 145, '#f97316', 0, 'player');
          setShake(13);
          popup(p.x, p.z - 122, 'PILEDRIVER!!', '#f97316', 2.7);
          damageEnemy(target, Math.round(46 * mult), dir * 240, 380, true, target.x, target.z - 25, { groundBounce: true, armorDmg: 75, styleTag: 'piledriver' });
          for (const other of Wd.enemies) {
            if (other !== target && other.state !== 'dead' && Math.abs(other.x - target.x) < 120 && Math.abs(other.z - target.z) < 55) {
              damageEnemy(other, Math.round(24 * mult), (other.x >= target.x ? 1 : -1) * 260, 290, true, other.x, other.z - 45, { styleTag: 'piledriver' });
            }
          }
        } else if (p.hero.id === 'rook') {
          target.x = p.x - p.facing * 48;
          target.state = 'thrown';
          target.stateT = 0.85;
          target.vx = -p.facing * 490;
          target.vy = 350;
          spawnCrack(target.x, target.z, 38);
          setShake(10);
          popup(p.x, p.z - 118, 'METEOR SUPLEX!!', '#fde047', 2.5);
          damageEnemy(target, Math.round(38 * mult), -p.facing * 490, 350, true, target.x, target.z - 40, { groundBounce: true, styleTag: 'suplex' });
        } else if (p.hero.id === 'cyber') {
          spawnCrack(target.x, target.z, 44);
          R.Audio.taserShock();
          popup(p.x, p.z - 120, 'PLASMA POWERBOMB!', '#22d3ee', 2.6);
          damageEnemy(target, Math.round(42 * mult), dir * 340, 360, true, target.x, target.z - 35, { elem: 'shock', groundBounce: true, styleTag: 'powerbomb' });
        } else if (p.hero.id === 'kai') {
          target.state = 'thrown';
          target.stateT = 0.85;
          target.vx = dir * 510;
          target.vy = 340;
          R.Audio.roar();
          popup(p.x, p.z - 120, 'FANG SLAM!!', '#4ade80', 2.5);
          damageEnemy(target, Math.round(38 * mult), dir * 510, 340, true, target.x, target.z - 45, { elem: 'poison', styleTag: 'fangslam' });
        } else {
          target.state = 'thrown';
          target.stateT = 0.92;
          target.vx = dir * 580;
          target.vy = 310;
          target.facing = -dir;
          popup(p.x, p.z - 118, 'HURRICANRANA!', '#38bdf8', 2.5);
          damageEnemy(target, Math.round(34 * mult), dir * 580, 310, true, target.x, target.z - 55, { styleTag: 'throw' });
        }
      } else {
        p.grabHits++;
        p.grabTimer = 1.6;
        R.Audio.punch(false);
        spawnSlash(p.x + p.facing * 26, p.z - 54, p.facing, 34, '#38bdf8');
        damageEnemy(target, Math.round(14 * playerDamageMult(p)), 0, 0, false, target.x, target.z - 48, { styleTag: 'grab' });
        if (target.hp <= 0) p.grabTarget = null;
      }
      return;
    }

    if (p.y > 4) {
      // #7 Midair Down + Attack: METEOR DIVEKICK!
      if (input.dz > 0.4 && p.state !== 'divekick') {
        p.state = 'divekick';
        p.stateT = 0.55;
        p.hitDealt = false;
        p.vx = p.facing * (p.hero.speed * 1.65);
        p.vy = -520;
        R.Audio.dash();
        spawnSmear(p.x + p.facing * 24, p.z - p.y - 34, p.facing, 56, '#f97316');
        popup(p.x, p.z - p.y - 96, 'DIVEKICK!', '#f97316', 2.0, 'combo', 3);
        if (R.DojoTools) R.DojoTools.note('divekick');
        return;
      }
      if (p.state !== 'jumpKick' && p.state !== 'divekick') {
        p.state = 'jumpKick';
        p.stateT = 0.45;
        p.hitDealt = false;
        p.vx = p.facing * (p.hero.speed * 1.15);
        R.Audio.whoosh();
        spawnSlash(p.x + p.facing * 28, p.z - p.y - 42, p.facing, 48, p.hero.palette.accent);
      }
      return;
    }

    if (p.state === 'hurt' || p.state === 'down' || p.state === 'special' || p.state === 'throw' || p.state === 'uppercut' || p.state === 'tackle') return;
    if (p.state !== 'attack' && tryMountRaptor(p)) return;
    if (p.state !== 'attack' && tryPickup(p)) return;

    // #2 BACK ATTACK: enemy immediately behind you triggers instant turn-around strike!
    if (p.state !== 'attack' && !p.weapon) {
      let foeFront = false;
      let foeBack = null;
      for (const e of Wd.enemies) {
        if (e.state === 'dead' || (e.state === 'down' && e.y <= 14)) continue;
        const dx = e.x - p.x;
        const dz = Math.abs(e.z - p.z);
        if (dz <= Z_HIT_DEPTH + 10) {
          if (Math.sign(dx) === p.facing && Math.abs(dx) < 92) foeFront = true;
          else if (Math.sign(dx) === -p.facing && Math.abs(dx) < 88) foeBack = e;
        }
      }
      if (!foeFront && foeBack) {
        p.facing = -p.facing;
        p.state = 'attack';
        p.stateT = 0.26;
        p.comboStep = 4;
        p.comboBranch = 'back';
        p.hitDealt = true;
        R.Audio.punch(true);
        if (R.Audio.heroVoice) R.Audio.heroVoice(p.hero.id, 'heavy');
        spawnSlash(p.x + p.facing * 32, p.z - 54, p.facing, 56, '#fbbf24');
        spawnSmear(p.x + p.facing * 32, p.z - 54, p.facing, 56, '#fbbf24');
        popup(p.x, p.z - 114, 'BACK STRIKE!', '#fbbf24', 2.15);
        damageEnemy(foeBack, Math.round(24 * playerDamageMult(p)), p.facing * 290, 260, true, foeBack.x, foeBack.z - 52, {
          heavy: true,
          styleTag: 'backAttack'
        });
        return;
      }
    }

    if (p.dashing && Math.abs(input.dx) > 0.2) {
      p.state = 'dashAttack';
      p.stateT = 0.38;
      p.vx = p.facing * (p.hero.speed * 1.85);
      p.vy = 220;
      p.hitDealt = false;
      p.dashing = false;
      R.Audio.dash();
      spawnSlash(p.x + p.facing * 32, p.z - 48, p.facing, 56, '#fbbf24');
      spawnSmear(p.x + p.facing * 32, p.z - 48, p.facing, 56, '#fbbf24');
      popup(p.x, p.z - 105, 'BLITZ KICK!', '#fbbf24', 2);
      return;
    }

    // #6 PER-WEAPON-CLASS COMBO FINISHERS (Gun / Flame / Heavy / Melee)!
    if (p.weapon) {
      const wp = R.WEAPONS[p.weapon.id];
      const wElem = p.weapon.elem || (wp && wp.elem) || null;
      p.weaponCombo = (p.weaponCombo || 0) + 1;
      const isWpnFinisher = wp.wClass === 'heavy' ? p.weaponCombo >= 2 : p.weaponCombo >= 3;

      if (wp.kind === 'flame') {
        if (p.state === 'attack' && p.stateT > 0.03) return;
        p.state = 'attack';
        p.stateT = wp.fireCd || 0.11;
        p.comboStep = 1;
        p.hitDealt = true;
        R.Audio.flamethrower();
        setShake(isWpnFinisher ? 4.5 : 2.2);
        const shots = isWpnFinisher ? 5 : 3;
        if (isWpnFinisher) {
          p.weaponCombo = 0;
          unlockMedal('weapon_master');
          popup(p.x, p.z - 110, 'INFERNO CONE!', '#f97316', 2.0);
        }
        for (let i = 0; i < shots; i++) {
          Wd.projectiles.push({
            from: 'player',
            kind: 'flame',
            elem: wElem || 'burn',
            x: p.x + p.facing * 44,
            z: p.z + rand(-14, 14),
            y: 48,
            vx: p.facing * rand(380, 520),
            vz: rand(-62, 62),
            vy: 0,
            damage: Math.round(wp.damage * p.hero.weaponBonus * (p.rageT > 0 ? 1.4 : 1) * (isWpnFinisher ? 1.3 : 1)),
            pierce: true,
            knockdown: isWpnFinisher,
            color: p.weapon.elemColor || (i === 0 ? '#fde047' : '#f97316'),
            life: 0.36
          });
        }
        p.weapon.uses--;
        if (p.weapon.uses <= 0) {
          popup(p.x, p.z - 102, wp.short + ' EMPTY', '#94a3b8', 1.8);
          p.weapon = null;
        }
        return;
      }

      if (wp.kind === 'gun') {
        if (p.state === 'attack' && p.stateT > 0.04) return;
        p.state = 'attack';
        p.stateT = wp.fireCd || 0.24;
        p.comboStep = 1;
        p.hitDealt = true;
        if (R.Audio.panAt) R.Audio.panAt(p.x);
        if (p.weapon.id === 'uzi') R.Audio.uzi();
        else R.Audio.gun();
        setShake(isWpnFinisher ? 7 : p.weapon.id === 'uzi' ? 2.5 : 5);
        // #23 Eject Spinning Brass Shell Casing!
        spawnCasing(p.x + p.facing * 18, p.z, 54, p.facing);

        const count = isWpnFinisher ? Math.max(3, (wp.spread || 1) + 2) : (wp.spread || 1);
        if (isWpnFinisher) {
          p.weaponCombo = 0;
          unlockMedal('weapon_master');
          popup(p.x, p.z - 112, 'FAN OVERCHARGE!', '#38bdf8', 2.1);
        }
        for (let i = 0; i < count; i++) {
          const mid = (count - 1) / 2;
          const vzSpread = count > 1 ? (i - mid) * 78 : p.weapon.id === 'uzi' ? rand(-24, 24) : 0;
          Wd.projectiles.push({
            from: 'player',
            kind: 'bullet',
            elem: wElem,
            x: p.x + p.facing * 38,
            z: p.z,
            y: 52,
            vx: p.facing * (wp.bulletSpeed || 760),
            vz: vzSpread,
            vy: 0,
            damage: Math.round(wp.damage * p.hero.weaponBonus * (p.rageT > 0 ? 1.4 : 1) * (isWpnFinisher ? 1.25 : 1) * (p.weapon.elem ? 1.15 : 1)),
            pierce: !!wp.pierce || isWpnFinisher,
            knockdown: !!wp.knockdown || isWpnFinisher,
            color: p.weapon.elemColor || (isWpnFinisher ? '#fde047' : wp.accent),
            life: 0.72
          });
        }
        burst(p.x + p.facing * 42, p.z - 52, 6, [p.weapon.elemColor || '#fde047', '#f97316', '#fff'], 190, 0.12, 3.5, 0);
        if (R.STAGES[Wd.stageIdx].mode !== 'bonusTarget') {
          p.weapon.uses--;
          if (p.weapon.uses <= 0) {
            popup(p.x, p.z - 102, wp.short + ' EMPTY', '#94a3b8', 1.8);
            p.weapon = null;
          }
        }
        return;
      }

      if (wp.kind === 'rocket') {
        if (p.state === 'attack' && p.stateT > 0.06) return;
        p.state = 'attack';
        p.stateT = wp.fireCd || 0.44;
        p.comboStep = 1;
        p.hitDealt = true;
        p.vx = -p.facing * 95;
        R.Audio.rocket();
        setShake(isWpnFinisher ? 12 : 8);
        const salvos = isWpnFinisher ? [-1, 0, 1] : [0];
        if (isWpnFinisher) {
          p.weaponCombo = 0;
          unlockMedal('weapon_master');
          popup(p.x, p.z - 114, 'CLUSTER SALVO!!', '#ef4444', 2.3);
        }
        salvos.forEach((s) => {
          Wd.projectiles.push({
            from: 'player',
            kind: 'rocket',
            elem: 'burn',
            x: p.x + p.facing * 44,
            z: clamp(p.z + s * 22, Z_MIN + 8, Z_MAX - 8),
            y: 56,
            vx: p.facing * wp.bulletSpeed,
            vz: s * 40,
            vy: 0,
            damage: Math.round(wp.damage * p.hero.weaponBonus * (p.rageT > 0 ? 1.4 : 1)),
            life: 1.0
          });
        });
        burst(p.x - p.facing * 18, p.z - 56, 12, ['#94a3b8', '#f97316', '#fde047'], 160, 0.35, 5, -40);
        p.weapon.uses--;
        if (p.weapon.uses <= 0) {
          popup(p.x, p.z - 102, 'BAZOOKA EMPTY', '#94a3b8', 1.8);
          p.weapon = null;
        }
        return;
      }

      if (wp.kind === 'throw') {
        p.state = 'attack';
        p.stateT = 0.28;
        p.comboStep = 1;
        p.hitDealt = true;
        R.Audio.whoosh();
        const throws = isWpnFinisher ? [-1, 1] : [0];
        if (isWpnFinisher) {
          p.weaponCombo = 0;
          unlockMedal('weapon_master');
          popup(p.x, p.z - 112, wp.elem === 'freeze' ? 'CRYO CLUSTER!' : 'TWIN DYNAMITE!', wp.accent, 2.2);
        }
        throws.forEach((o) => {
          Wd.projectiles.push({
            from: 'player',
            kind: wp.elem === 'freeze' ? 'cryo' : 'dynamite',
            elem: wp.elem || 'burn',
            x: p.x + p.facing * 26,
            z: clamp(p.z + o * 24, Z_MIN + 8, Z_MAX - 8),
            y: 54,
            vx: p.facing * (340 + o * 45),
            vz: o * 35,
            vy: 360,
            damage: Math.round(wp.damage * p.hero.weaponBonus),
            life: 1.5
          });
        });
        p.weapon.uses--;
        if (p.weapon.uses <= 0) p.weapon = null;
        return;
      }
    }

    if (p.state === 'attack' && p.stateT > 0.08) return;
    if (p.comboWindow > 0 && p.comboStep < 4) p.comboStep++;
    else p.comboStep = 1;

    // #3 Branching Light / Heavy Combo Routes!
    if (isHeavy) {
      if (p.comboStep === 1 || p.comboStep === 2) p.comboBranch = 'crusher';
      else if (p.comboStep === 3) p.comboBranch = 'launchHeavy';
      else p.comboBranch = 'meteorBounce';
    } else {
      p.comboBranch = 'light';
    }

    p.state = 'attack';
    const isFinisher = p.comboStep === 4 || isHeavy;
    p.stateT = isFinisher ? 0.34 : 0.21;
    p.comboWindow = 0.62;
    p.hitDealt = false;
    p.vx = p.facing * (isFinisher ? 115 : 45);
    R.Audio.whoosh();
    if (isFinisher && R.Audio.heroVoice) R.Audio.heroVoice(p.hero.id, 'heavy');
    else if (Math.random() < 0.45 && R.Audio.heroVoice) R.Audio.heroVoice(p.hero.id, 'light');
    spawnSlash(
      p.x + p.facing * (isFinisher ? 34 : 26),
      p.z - 56,
      p.facing,
      isFinisher ? 58 : p.weapon && p.weapon.id === 'katana' ? 60 : p.hero.whipReach ? 58 : 42,
      p.comboBranch === 'crusher' ? '#facc15' : p.comboBranch === 'meteorBounce' ? '#f43f5e' : p.rageT > 0 ? '#fde047' : p.weapon ? (R.WEAPONS[p.weapon.id].accent || '#38bdf8') : isFinisher ? '#f97316' : '#fef08a'
    );
  }

  function triggerPlayerSpecial(p, isEx) {
    const Wd = R.World;
    // #15 COMBO BREAKER: press Special while being hit-stunned for 35 RAGE!
    if (p.state === 'hurt' && p.rage >= 35) {
      p.rage = Math.max(0, p.rage - 35);
      p.state = 'idle';
      p.invuln = 0.85;
      p.blocking = false;
      p.grabbedBy = null;
      p.lassoedBy = null;
      R.Audio.exBurst();
      setShake(12);
      setFlash(0.24);
      spawnShockwave(p.x, p.z, 175, '#22d3ee', 0, 'player');
      for (const e of Wd.enemies) {
        if (e.state !== 'dead' && Math.abs(e.x - p.x) < 165 && Math.abs(e.z - p.z) < 75) {
          damageEnemy(e, 18, (e.x >= p.x ? 1 : -1) * 320, 320, true, e.x, e.z - 50, { heavy: true });
        }
      }
      popup(p.x, p.z - 126, 'COMBO BREAKER!!', '#22d3ee', 2.2, 'ko', 4);
      return;
    }
    if (p.state === 'hurt' || p.state === 'down' || p.state === 'special') return;

    // #13 EX SPECIAL (+ v13.1 Momentum Overdrive free EX + v15.0 5 Hero-Unique EX Mechanics!)
    const freeEx = !!(R.V12 && R.V12.combat && R.V12.combat.freeExReady && !p.mountedRaptor);
    const useEx = !!(freeEx || (isEx && p.rage >= 50 && p.rage < 100 && !p.mountedRaptor));
    let exLabel = 'EX ' + p.hero.specialName;
    let exColor = '#fde047';
    if (useEx) {
      if (freeEx) {
        R.V12.combat.consumeFreeEx();
      } else {
        p.rage = Math.max(0, p.rage - 50);
      }
      p.isExSpecial = true;
      R.Audio.exBurst();
      unlockMedal('ex_master');
      if (R.Audio.announcerCall) R.Audio.announcerCall('super');
      const mult = playerDamageMult(p);
      const hid = p.hero.id;
      if (hid === 'rook') {
        // ROOK: EX HURRICANE RUSH — forward blazing lunge, pulls foes in + burn + ground-bounce!
        exLabel = 'EX HURRICANE RUSH';
        exColor = '#fb923c';
        p.vx = (p.facing || 1) * 420;
        spawnShockwave(p.x + (p.facing || 1) * 48, p.z, 215, '#fb923c', 0, 'player');
        for (const e of Wd.enemies) {
          if (e.state !== 'dead' && Math.abs(e.x - (p.x + (p.facing || 1) * 40)) < 215 && Math.abs(e.z - p.z) < 92) {
            e.x = R.lerp(e.x, p.x + (p.facing || 1) * 72, 0.45);
            damageEnemy(e, Math.round(52 * mult), (p.facing || 1) * 320, 410, true, e.x, e.z - 54, {
              forceCrit: true,
              heavy: true,
              elem: 'burn',
              groundBounce: true,
              armorDmg: 65,
              styleTag: 'ex'
            });
          }
        }
      } else if (hid === 'jack') {
        // JACK: EX SEISMIC QUAKE — earth-shattering slam, 3 ground cracks, high launch + 100 armor break + 1.4s stun!
        exLabel = 'EX SEISMIC QUAKE';
        exColor = '#facc15';
        spawnShockwave(p.x, p.z, 240, '#facc15', 0, 'player');
        for (let i = -1; i <= 1; i++) spawnCrack(p.x + i * 78, p.z + Math.abs(i) * 10, 38);
        for (const e of Wd.enemies) {
          if (e.state !== 'dead' && Math.abs(e.x - p.x) < 240 && Math.abs(e.z - p.z) < 98) {
            e.stunT = Math.max(e.stunT || 0, 1.4);
            damageEnemy(e, Math.round(56 * mult), (e.x >= p.x ? 1 : -1) * 260, 520, true, e.x, e.z - 54, {
              forceCrit: true,
              heavy: true,
              armorDmg: 100,
              styleTag: 'ex'
            });
          }
        }
      } else if (hid === 'hanna') {
        // HANNA: EX 6-KUNAI FAN — fires 6 piercing venomous kunai both directions (540px range)!
        exLabel = 'EX 6-KUNAI FAN';
        exColor = '#38bdf8';
        p.vx = -(p.facing || 1) * 140;
        spawnShockwave(p.x, p.z, 145, '#38bdf8', 0, 'player');
        for (const dir of [-1, 1]) {
          for (let k = -1; k <= 1; k++) {
            Wd.projectiles.push({
              from: 'player',
              kind: 'bullet',
              x: p.x + dir * 20,
              z: clamp(p.z + k * 24, Z_MIN + 8, Z_MAX - 8),
              y: 50,
              vx: dir * 740,
              vz: k * 18,
              vy: 0,
              damage: Math.round(38 * mult),
              pierce: true,
              knockdown: true,
              elem: 'poison',
              color: '#38bdf8',
              life: 0.75
            });
          }
        }
        for (const e of Wd.enemies) {
          if (e.state !== 'dead' && Math.abs(e.x - p.x) < 130 && Math.abs(e.z - p.z) < 76) {
            damageEnemy(e, Math.round(32 * mult), (e.x >= p.x ? 1 : -1) * 300, 340, true, e.x, e.z - 50, {
              forceCrit: true,
              elem: 'poison',
              armorDmg: 45,
              styleTag: 'ex'
            });
          }
        }
      } else if (hid === 'cyber') {
        // CYBER-ROOK: EX EMP CHAIN DOME — 260px shock dome, 2.0s stun + vaporizes enemy projectiles!
        exLabel = 'EX EMP DOME';
        exColor = '#22d3ee';
        spawnShockwave(p.x, p.z, 265, '#22d3ee', 0, 'player');
        R.Audio.taserShock();
        let clearedProj = 0;
        Wd.projectiles = (Wd.projectiles || []).filter((pr) => {
          if (pr.from === 'enemy' && Math.abs(pr.x - p.x) < 280) {
            clearedProj++;
            burst(pr.x, pr.z - (pr.y || 40), 6, ['#22d3ee', '#fde047'], 160, 0.25, 3, 20);
            return false;
          }
          return true;
        });
        if (clearedProj > 0) popup(p.x, p.z - 142, 'EMP CLEARED ' + clearedProj + ' SHOTS!', '#22d3ee', 1.45, 'status', 3);
        for (const e of Wd.enemies) {
          if (e.state !== 'dead' && Math.abs(e.x - p.x) < 265 && Math.abs(e.z - p.z) < 96) {
            e.stunT = Math.max(e.stunT || 0, 2.0);
            damageEnemy(e, Math.round(46 * mult), (e.x >= p.x ? 1 : -1) * 280, 360, true, e.x, e.z - 54, {
              forceCrit: true,
              heavy: true,
              elem: 'shock',
              armorDmg: 85,
              styleTag: 'ex'
            });
          }
        }
      } else {
        // KAI: EX VENOM PACK — 280px forward whip pull/poison + charging spirit raptor wave!
        exLabel = 'EX VENOM PACK';
        exColor = '#4ade80';
        const f = p.facing || 1;
        spawnShockwave(p.x + f * 90, p.z, 220, '#4ade80', 0, 'player');
        Wd.superFX.push({ kind: 'stampede', x: p.x - f * 40, z: p.z, vx: f * 640, t: 0, life: 0.92, hitIds: Object.create(null), dmg: Math.round(44 * mult), elem: 'poison', armorDmg: 65 });
        for (const e of Wd.enemies) {
          if (e.state !== 'dead' && ((e.x - p.x) * f > -40) && Math.abs(e.x - p.x) < 280 && Math.abs(e.z - p.z) < 92) {
            e.x = R.lerp(e.x, p.x + f * 90, 0.38);
            damageEnemy(e, Math.round(42 * mult), f * 260, 380, true, e.x, e.z - 52, {
              forceCrit: true,
              elem: 'poison',
              armorDmg: 60,
              styleTag: 'ex'
            });
          }
        }
      }
    } else {
      p.isExSpecial = false;
      if (p.rage >= 100 && p.rageT <= 0) {
        activateRage(p);
      }
    }
    if (p.grabTarget) {
      if (p.grabTarget.state === 'grabbed') p.grabTarget.state = 'approach';
      p.grabTarget = null;
    }
    let mountSpecLabel = 'RAPTOR POUNCE SPIN';
    let mountSpecColor = '#4ade80';
    if (p.mountedRaptor) {
      const mk = p.mountedRaptor.kind || 'raptor';
      const mult = playerDamageMult(p);
      p.mountedRaptor.stamina = Math.max(0, (p.mountedRaptor.stamina != null ? p.mountedRaptor.stamina : 100) - 18);
      if (mk === 'stego') {
        // STEGO: THAGOMIZER QUAKE — seismic spike wave + 3 ground cracks + 90 armor break + 1.5s stun!
        mountSpecLabel = 'THAGOMIZER QUAKE';
        mountSpecColor = '#f59e0b';
        spawnShockwave(p.x, p.z, 235, '#f59e0b', 0, 'player');
        for (let i = -1; i <= 1; i++) spawnCrack(p.x + i * 74, p.z + Math.abs(i) * 8, 36);
        for (const e of Wd.enemies) {
          if (e.state !== 'dead' && Math.abs(e.x - p.x) < 235 && Math.abs(e.z - p.z) < 96) {
            e.stunT = Math.max(e.stunT || 0, 1.5);
            damageEnemy(e, Math.round(52 * mult), (e.x >= p.x ? 1 : -1) * 320, 420, true, e.x, e.z - 52, {
              heavy: true,
              armorDmg: 90,
              styleTag: 'mount'
            });
          }
        }
      } else if (mk === 'dilo') {
        // DILO: ACID BARRAGE — 3-way toxic acid spit + 2 player-owned bubbling acid pools that poison foes!
        mountSpecLabel = 'ACID BARRAGE';
        mountSpecColor = '#a3e635';
        const f = p.facing || 1;
        spawnShockwave(p.x + f * 40, p.z, 150, '#a3e635', 0, 'player');
        for (let k = -1; k <= 1; k++) {
          Wd.projectiles.push({
            from: 'player',
            kind: 'bullet',
            x: p.x + f * 32,
            z: clamp(p.z + k * 24, Z_MIN + 8, Z_MAX - 8),
            y: 48,
            vx: f * 620,
            vz: k * 28,
            vy: 0,
            damage: Math.round(34 * mult),
            pierce: false,
            knockdown: true,
            elem: 'poison',
            color: '#a3e635',
            life: 0.72
          });
        }
        for (let k = 1; k <= 2; k++) {
          if (Wd.acidPools.length > 7) Wd.acidPools.shift();
          Wd.acidPools.push({
            from: 'player',
            x: clamp(p.x + f * (95 * k), Wd.camX + 40, Wd.camX + W - 40),
            z: clamp(p.z + (k === 1 ? -14 : 14), Z_MIN + 10, Z_MAX - 10),
            r: 50,
            t: 0,
            life: 5.5,
            hitCd: 0
          });
        }
      } else {
        // RAPTOR: POUNCE SPIN — 360 leaping tail slash with high juggle!
        mountSpecLabel = 'RAPTOR POUNCE SPIN';
        mountSpecColor = '#4ade80';
        p.vx = (p.facing || 1) * 260;
        spawnShockwave(p.x, p.z, 185, '#4ade80', 0, 'player');
        for (const e of Wd.enemies) {
          if (e.state !== 'dead' && Math.abs(e.x - p.x) < 185 && Math.abs(e.z - p.z) < 86) {
            damageEnemy(e, Math.round(42 * mult), (e.x >= p.x ? 1 : -1) * 280, 440, true, e.x, e.z - 52, {
              heavy: true,
              armorDmg: 55,
              styleTag: 'mount'
            });
          }
        }
      }
    }
    p.blocking = false;
    p.tauntT = 0;
    p.state = 'special';
    p.stateT = useEx ? 0.58 : 0.52;
    p.hitDealt = false;
    p.invuln = useEx ? 0.85 : 0.68;
    p.vy = useEx ? 310 : p.mountedRaptor ? 330 : 260;
    if (p.mountedRaptor) p.mountTailFlashT = 0.42; // #2 Tail-attack hitbox flash!
    if (Wd.tutorial && !Wd.tutorial.finished && Wd.tutorial.step === 5) Wd.tutorial.done[5] = true;
    Wd.dojoFrameData = { move: useEx ? exLabel : p.mountedRaptor ? mountSpecLabel : 'SPECIAL', startup: 4, active: 14, recovery: 16, dmg: useEx ? 50 : p.mountedRaptor ? 45 : 30 };
    if (!useEx && p.rageT <= 0 && !p.mountedRaptor && getMode().id !== 'dojo' && p.hp > 10) p.hp = Math.max(1, p.hp - 10);
    if (p.mountedRaptor || p.hero.id === 'kai') R.Audio.roar();
    R.Audio.special();
    if (R.Audio.heroVoice) R.Audio.heroVoice(p.hero.id, 'heavy');
    setShake(useEx ? 13 : 9);
    setFlash(useEx ? 0.28 : 0.18);
    const specCol = useEx ? exColor : p.mountedRaptor ? mountSpecColor : p.hero.palette.accent;
    spawnSlash(p.x + 20, p.z - 50, 1, useEx ? 84 : 68, specCol);
    spawnSlash(p.x - 20, p.z - 50, -1, useEx ? 84 : 68, specCol);
    popup(p.x, p.z - 115, freeEx ? 'FREE ' + exLabel + '!!' : useEx ? exLabel + '!!' : p.mountedRaptor ? mountSpecLabel + '!' : p.hero.specialName + '!', specCol, 2.2, useEx ? 'ko' : 'combo', useEx ? 4 : 3);
    burst(p.x, p.z - 46, useEx ? 38 : 26, [specCol, '#fde047', '#fff'], 340, 0.48, 5.5, 80);
  }

  function updatePlayerBrawler(dt, input) {
    const Wd = R.World;
    const p = Wd.player;
    p.invuln = Math.max(0, p.invuln - dt);
    p.flash = Math.max(0, p.flash - dt);
    p.comboWindow = Math.max(0, p.comboWindow - dt);
    p.dodgeWindow = Math.max(0, p.dodgeWindow - dt);
    p.guardBreakT = Math.max(0, p.guardBreakT - dt);
    p.mountTailFlashT = Math.max(0, (p.mountTailFlashT || 0) - dt);
    p.stanceFlashT = Math.max(0, (p.stanceFlashT || 0) - dt);
    p.airDashT = Math.max(0, (p.airDashT || 0) - dt);
    if (Wd.executeAnimT > 0) Wd.executeAnimT = Math.max(0, Wd.executeAnimT - dt);

    // #47 & v16.0.0 Interactive 8-Step Tutorial (advances ONLY when player performs each real action!)
    if (Wd.tutorial && !Wd.tutorial.finished) {
      const tut = Wd.tutorial;
      tut.timer = (tut.timer || 0) + dt;
      if (tut.step === 0 && (Math.abs(input.dx) > 0.2 || Math.abs(input.dz) > 0.2)) tut.done[0] = true;
      if (tut.step === 1 && input.attackPressed) tut.done[1] = true;
      if (tut.step === 2 && input.heavyPressed) tut.done[2] = true;
      if (tut.step === 3 && (input.dashPressed || p.dashing)) tut.done[3] = true;
      if (tut.step === 4 && (input.blockHeld || p.blocking || (Wd.time - (p.blockStartT || -10)) < 0.25)) tut.done[4] = true;
      if (tut.step === 5 && (input.specialPressed || input.ragePressed || p.state === 'special')) tut.done[5] = true;
      if (tut.done[tut.step]) {
        tut.stepT = (tut.stepT || 0) + dt;
        if (tut.stepT > 0.45) {
          tut.step++;
          tut.stepT = 0;
          R.Audio.confirm();
          // Grant meter on EX/Super step so player can practice EX right away
          if (tut.step === 5 && p.rage < 60) p.rage = 60;
          // Spawn a nearby training weapon pickup for Step 6 (Pickup)
          if (tut.step === 6) {
            const hasNearPk = Wd.pickups.some((pk) => Math.abs(pk.x - p.x) < 220);
            if (!hasNearPk) {
              Wd.pickups.push({
                kind: 'weapon',
                id: 'pipe',
                x: clamp(p.x + 92, Wd.camX + 70, Wd.camX + W - 70),
                z: p.z,
                y: 0,
                vy: 0,
                vx: 0,
                t: 0,
                life: 30
              });
            }
          }
          // Spawn a nearby Velociraptor mount for Step 7 (Mount)
          if (tut.step === 7) {
            const hasNearMount = Wd.mounts.some((m) => Math.abs(m.x - p.x) < 260);
            if (!hasNearMount) {
              Wd.mounts.push({ x: clamp(p.x + 110, Wd.camX + 90, Wd.camX + W - 90), z: p.z, kind: 'raptor' });
            }
          }
          if (tut.step >= 8) {
            tut.finished = true;
            if (R.TutorialState) R.TutorialState.markDone();
            popup(p.x, p.z - 125, 'TRAINING COMPLETE! +500', '#4ade80', 2.2, 'ko', 4);
            addScore(500);
          }
        }
      }
    }

    // Lasso Trapper root: dash or mash free. Distinct from close-range Brute Grab.
    if (p.lassoedBy) {
      const g = p.lassoedBy;
      if (!g || g.state === 'dead' || g.hp <= 0) {
        p.lassoedBy = null;
        p.lassoEscapeMash = 0;
      } else {
        p.vx = 0;
        p.vz = 0;
        if (input.dashPressed) {
          p.lassoedBy = null;
          p.lassoEscapeMash = 0;
          p.invuln = 0.45;
          p.state = 'dash';
          p.stateT = 0.22;
          p.vx = (p.facing || 1) * 320;
          R.Audio.dash();
          popup(p.x, p.z - 120, 'LASSO BROKEN!', '#a3e635', 2.0, 'combo', 3);
        } else if (input.attackPressed || input.heavyPressed || input.jumpPressed || input.tapDir !== 0) {
          p.lassoEscapeMash = (p.lassoEscapeMash || 0) + 1;
          p.flash = 0.06;
          R.Audio.select();
          if (p.lassoEscapeMash >= 5) {
            p.lassoedBy = null;
            p.lassoEscapeMash = 0;
            p.invuln = 0.55;
            R.Audio.punch(true);
            popup(p.x, p.z - 120, 'LASSO ESCAPED!!', '#4ade80', 2.1, 'combo', 3);
          }
        }
        if (input.specialPressed && p.rage >= 35) triggerPlayerSpecial(p, false);
        if (p.lassoedBy) return;
      }
    }

    // #15 GRAB ESCAPE BY MASHING (when grabbed by Brute Grabber!)
    if (p.grabbedBy) {
      const g = p.grabbedBy;
      if (!g || g.state === 'dead' || g.hp <= 0) {
        p.grabbedBy = null;
        p.lassoedBy = null;
        p.grabEscapeMash = 0;
      } else {
        p.x = g.x + g.facing * 36;
        p.z = g.z;
        p.vx = 0;
        p.vz = 0;
        if (input.attackPressed || input.heavyPressed || input.jumpPressed || input.tapDir !== 0) {
          p.grabEscapeMash = (p.grabEscapeMash || 0) + 1;
          p.flash = 0.06;
          R.Audio.select();
          if (p.grabEscapeMash >= 4) {
            p.grabbedBy = null;
            p.lassoedBy = null;
            p.grabEscapeMash = 0;
            p.invuln = 0.65;
            g.state = 'hurt';
            g.stateT = 0.55;
            g.vx = -g.facing * 180;
            R.Audio.punch(true);
            popup(p.x, p.z - 120, 'GRAB ESCAPED!!', '#4ade80', 2.1, 'combo', 3);
          }
        }
        if (input.specialPressed && p.rage >= 35) triggerPlayerSpecial(p, false);
        return;
      }
    }

    // #9 Input Buffering (140ms window for razor-sharp CPS-2 combos!)
    const ib = p.inputBuf || (p.inputBuf = { attack: 0, heavy: 0, jump: 0, special: 0, dash: 0 });
    ['attack', 'heavy', 'jump', 'special', 'dash'].forEach((k) => {
      if (ib[k] > 0) ib[k] = Math.max(0, ib[k] - dt);
    });
    if (input.attackPressed) ib.attack = 0.14;
    if (input.heavyPressed) ib.heavy = 0.14;
    if (input.jumpPressed) ib.jump = 0.14;
    if (input.specialPressed) ib.special = 0.14;
    if (input.dashPressed) ib.dash = 0.14;

    const canAct = p.state === 'idle' || p.state === 'walk' || p.state === 'dash' || (p.state === 'attack' && p.stateT <= 0.08);
    if (canAct) {
      if (!input.specialPressed && ib.special > 0) { input.specialPressed = true; ib.special = 0; }
      else if (!input.heavyPressed && ib.heavy > 0) { input.heavyPressed = true; ib.heavy = 0; }
      else if (!input.attackPressed && ib.attack > 0) { input.attackPressed = true; ib.attack = 0; }
      else if (!input.dashPressed && ib.dash > 0) { input.dashPressed = true; ib.dash = 0; }
      else if (!input.jumpPressed && ib.jump > 0 && p.y <= 0) { input.jumpPressed = true; ib.jump = 0; }
    }

    // #14 Stance Switch per Hero (Speed Stance vs Power Stance!)
    if (input.stancePressed && !p.mountedRaptor) {
      p.stance = p.stance === 'speed' ? 'power' : 'speed';
      p.stanceFlashT = 0.45;
      R.Audio.stanceSwap(p.stance === 'power');
      const col = p.stance === 'power' ? '#f97316' : '#22d3ee';
      burst(p.x, p.z - 46, 14, [col, '#ffffff'], 200, 0.3, 4);
      popup(p.x, p.z - 122, p.stance === 'power' ? 'POWER STANCE (+25% DMG)' : 'SPEED STANCE (+22% SPD)', col, 1.9, 'combo', 3);
    }

    // #17 Lock-On Indicator on Nearest Enemy + Target Switch Button (Tab)!
    const aliveEnemies = Wd.enemies.filter((e) => e.state !== 'dead' && e.hp > 0 && !e.mimicHidden);
    if (aliveEnemies.length === 0) {
      Wd.lockTarget = null;
    } else if (input.lockSwitchPressed) {
      const idx = aliveEnemies.indexOf(Wd.lockTarget);
      Wd.lockTarget = aliveEnemies[(idx + 1) % aliveEnemies.length];
      R.Audio.select();
    } else if (!Wd.lockTarget || Wd.lockTarget.state === 'dead' || Wd.lockTarget.hp <= 0) {
      let best = aliveEnemies[0];
      let bd = 99999;
      for (const e of aliveEnemies) {
        const d = Math.hypot(e.x - p.x, (e.z - p.z) * 1.4);
        if (d < bd) { bd = d; best = e; }
      }
      Wd.lockTarget = best;
    }

    // #20 Low-HP Finisher Prompt on Elites / Bosses (<22% HP)!
    Wd.finishPrompt = null;
    for (const e of aliveEnemies) {
      if ((e.def.boss || e.elite || e.def.turretBoss) && e.hp > 0 && e.hp / e.maxHp <= 0.22 && Math.abs(e.x - p.x) < 130 && Math.abs(e.z - p.z) < 62) {
        Wd.finishPrompt = e;
        break;
      }
    }

    // #12 3-Tier Charge Attack (hold Heavy/Attack -> release for Tier 1 / 2 / 3 NOVA!)
    if (input.heavyHeld && !p.mountedRaptor && !p.carrying && p.y <= 0 && (p.state === 'idle' || p.state === 'walk' || p.state === 'attack')) {
      p.chargeT = Math.min(1.65, (p.chargeT || 0) + dt);
      p.chargeTier = p.chargeT >= 1.45 ? 3 : p.chargeT >= 0.9 ? 2 : p.chargeT >= 0.42 ? 1 : 0;
    } else if ((p.chargeT || 0) > 0) {
      const tier = p.chargeTier || 0;
      p.chargeT = 0;
      p.chargeTier = 0;
      if (tier >= 1 && p.state !== 'hurt' && p.state !== 'down') {
        const multC = playerDamageMult(p) * (tier === 3 ? 2.6 : tier === 2 ? 1.9 : 1.4);
        p.state = 'attack';
        p.stateT = 0.36;
        p.hitDealt = true;
        p.vx = p.facing * (140 + tier * 70);
        R.Audio.chargeRelease(tier);
        setShake(6 + tier * 3);
        const col = tier === 3 ? '#f43f5e' : tier === 2 ? '#f97316' : '#fde047';
        spawnSlash(p.x + p.facing * 42, p.z - 54, p.facing, 62 + tier * 14, col);
        burst(p.x + p.facing * 36, p.z - 50, 14 + tier * 8, [col, '#ffffff'], 280, 0.45, 5);
        if (tier === 3) {
          unlockMedal('charge_nova');
          spawnShockwave(p.x + p.facing * 40, p.z, 170, '#f43f5e', 0, 'player');
        }
        const reachC = 96 + tier * 24;
        for (const e of aliveEnemies) {
          const dx = e.x - p.x;
          if (Math.abs(e.z - p.z) < 48 && ((p.facing > 0 && dx >= -16 && dx <= reachC) || (p.facing < 0 && dx <= 16 && dx >= -reachC))) {
            damageEnemy(e, Math.round(28 * multC), p.facing * (240 + tier * 70), 320 + tier * 50, tier >= 2, e.x, e.z - 54, {
              heavy: true,
              forceCrit: tier === 3,
              armorDmg: 40 * tier,
              groundBounce: tier === 3,
              styleTag: 'charge'
            });
          }
        }
        Wd.dojoFrameData = { move: 'CHARGE LV' + tier, startup: 6, active: 8, recovery: 14, dmg: Math.round(28 * multC) };
        popup(p.x, p.z - 122, tier === 3 ? 'CHARGE LV3 NOVA!!' : 'CHARGE LV' + tier + '!', col, 2.0, 'combo', 3);
      }
    }

    // Tick afterimages (Dash-Cancel & Air Dash ghosts!)
    for (const ai of p.afterimages) ai.t += dt;
    p.afterimages = p.afterimages.filter((ai) => ai.t < 0.24);

    // #7 Tick Player Elemental Statuses
    if (p.status) {
      let hasDot = false;
      ['burn', 'freeze', 'shock', 'poison'].forEach((k) => {
        if (p.status[k] > 0) {
          p.status[k] = Math.max(0, p.status[k] - dt);
          if (k === 'burn' || k === 'poison') hasDot = true;
        }
      });
      if (hasDot && getMode().id !== 'dojo') {
        p.statusTickT += dt;
        if (p.statusTickT >= 0.9) {
          p.statusTickT = 0;
          p.hp = Math.max(1, p.hp - 3);
          popup(p.x, p.z - 96, p.status.burn > 0 ? '-3 BURN' : '-3 POISON', p.status.burn > 0 ? '#f97316' : '#4ade80', 1.5, 'status', 2);
        }
      }
    }

    if (p.rageT > 0) {
      p.rageT = Math.max(0, p.rageT - dt);
      if (Math.random() < 0.45) {
        burst(p.x + rand(-16, 16), p.z - rand(14, 72), 1, ['#fde047', '#f97316', '#ef4444'], 70, 0.28, 4, -90);
      }
    }

    // #12 DANGER ZONE COMEBACK (<20% HP: heartbeat audio, red glow, +15% crit, 1.6x guard regen!)
    const inDanger = p.hp > 0 && p.hp / p.maxHp <= 0.2 && getMode().id !== 'dojo';
    if (inDanger && !Wd.dangerZone) showTacticalTip('danger_zone');
    Wd.dangerZone = inDanger;
    if (inDanger) {
      Wd.heartbeatT = (Wd.heartbeatT || 0) - dt;
      if (Wd.heartbeatT <= 0) {
        Wd.heartbeatT = 1.05;
        if (R.Audio.heartbeat) R.Audio.heartbeat();
      }
    }

    // #8 Single-Player AI Striker Assist Trigger (KeyB / STRK button)
    if (input.strikerPressed) {
      triggerStrikerAssist(p);
    }

    // #1 Dedicated Block / Parry State & Guard Regen
    const canBlock = p.y <= 0 && !p.mountedRaptor && !p.carrying && p.guardBreakT <= 0 && (p.state === 'idle' || p.state === 'walk' || p.state === 'block');
    if (input.blockHeld && canBlock) {
      if (!p.blocking) {
        p.blocking = true;
        p.blockStartT = Wd.time;
        p.state = 'block';
        p.vx = 0;
        p.vz = 0;
      }
    } else {
      if (p.blocking) {
        p.blocking = false;
        if (p.state === 'block') p.state = 'idle';
      }
      if (p.guardBreakT <= 0 && p.guard < p.maxGuard) {
        p.guard = Math.min(p.maxGuard, p.guard + (Wd.dangerZone ? 26 : 16) * dt);
      }
    }

    // #10 Taunt Button (Risky, builds RAGE fast!)
    if (input.tauntPressed && p.y <= 0 && !p.mountedRaptor && (p.state === 'idle' || p.state === 'walk')) {
      p.state = 'taunt';
      p.tauntT = 1.2;
      p.vx = 0;
      p.vz = 0;
      R.Audio.taunt();
      if (R.Audio.heroVoice) R.Audio.heroVoice(p.hero.id, 'taunt');
      const lines = ['COME ON!!', 'TOO SLOW!', 'BRING IT!', 'IS THAT ALL?'];
      popup(p.x, p.z - 122, lines[irand(0, lines.length - 1)], '#c084fc', 1.9, 'combo', 3);
    }

    if (p.state === 'taunt') {
      p.tauntT -= dt;
      if (p.rageT <= 0) p.rage = clamp(p.rage + 20 * (p.rageMult || 1) * dt, 0, 100);
      if (input.attackPressed || input.jumpPressed || input.specialPressed || input.dashPressed) {
        p.tauntT = 0;
        p.state = 'idle';
      } else if (p.tauntT <= 0) {
        p.state = 'idle';
        unlockMedal('taunt_master');
        addStyle(20, 'taunt');
        popup(p.x, p.z - 116, '+RAGE BOOST!', '#fde047', 1.9, 'combo', 3);
      }
    }

    // v15.0 Mount Stamina drain, low-stamina warning & safe auto-dismount with 0.75s i-frames!
    const curMountStage = R.STAGES && R.STAGES[Wd.stageIdx];
    if (p.mountedRaptor && (!curMountStage || curMountStage.mode !== 'raptorChase')) {
      const m = p.mountedRaptor;
      if (m.maxStamina == null) m.maxStamina = 100;
      if (m.stamina == null) m.stamina = m.maxStamina;
      const moving = Math.abs(input.dx) > 0.15 || Math.abs(input.dz) > 0.15;
      m.stamina = Math.max(0, m.stamina - (moving ? 7.5 : 3.2) * dt);
      if (m.stamina <= m.maxStamina * 0.25 && m.stamina > 0 && !m.lowWarned) {
        m.lowWarned = true;
        if (R.Audio && R.Audio.tick) R.Audio.tick();
        popup(p.x, p.z - 124, 'MOUNT LOW STAMINA!', '#facc15', 1.8, 'status', 3);
      }
      if (m.stamina <= 0) {
        const restKind = m.kind || 'raptor';
        Wd.mounts.push({ x: clamp(p.x - p.facing * 36, Wd.camX + 48, Wd.camX + W - 48), z: p.z, kind: restKind });
        p.mountedRaptor = null;
        p.vy = 260;
        p.invuln = Math.max(p.invuln, 0.75);
        R.Audio.jump();
        popup(p.x, p.z - 124, 'MOUNT TIRED! DISMOUNT!', '#fde047', 2.0, 'status', 3);
      }
    }

    if (input.ragePressed) activateRage(p);
    if (input.liftPressed) {
      // #49 & v15.0 Reliable Mount Dismount on E (with 0.75s safe i-frames and mount kind preserved!)
      if (p.mountedRaptor) {
        const restKind = p.mountedRaptor.kind || 'raptor';
        Wd.mounts.push({ x: clamp(p.x - p.facing * 28, Wd.camX + 48, Wd.camX + W - 48), z: p.z, kind: restKind });
        p.mountedRaptor = null;
        p.vy = 260;
        p.invuln = Math.max(p.invuln, 0.75);
        R.Audio.jump();
        popup(p.x, p.z - 118, 'DISMOUNTED! (I-FRAMES)', '#4ade80', 1.9, 'status', 2);
      } else if (
        !tryExecuteFinisher(p) &&
        !tryOpenShopVan(p) &&
        !tryActivateSwitch(p) &&
        !tryMountRaptor(p, true) &&
        !tryPickup(p) &&
        !tryPullEnvWeapon(p) &&
        !tryLiftProp(p) &&
        !tryWeaponThrow(p)
      ) {
        if (p.y <= 0 && (p.state === 'idle' || p.state === 'walk' || p.state === 'dash')) {
          p.dodgeWindow = 0.24;
          p.vx = (input.dx !== 0 ? Math.sign(input.dx) : p.facing) * 280;
          dust(p.x, p.z, 5);
          R.Audio.dash();
        }
      }
    }

    if (input.tapDir) {
      if (input.tapDir === p.lastTapDir && Wd.time - p.lastTapTime < 0.28) {
        // #11 AIR DASH when double-tapping midair!
        if (p.y > 10 && !p.airDashUsed && !p.mountedRaptor) {
          p.airDashUsed = true;
          p.airDashT = 0.2;
          p.facing = input.tapDir;
          p.vx = input.tapDir * (p.hero.speed * 2.2);
          p.vy = Math.max(p.vy, 90);
          p.afterimages.push({ x: p.x, z: p.z, y: p.y, facing: p.facing, t: 0 });
          R.Audio.dash();
          popup(p.x, p.z - p.y - 105, 'AIR DASH!', '#22d3ee', 1.85, 'combo', 3);
        } else {
          p.dashing = true;
          p.dashDir = input.tapDir;
          dust(p.x, p.z, 6);
          R.Audio.dash();
        }
      }
      p.lastTapDir = input.tapDir;
      p.lastTapTime = Wd.time;
    }
    if (input.touchSprint && Math.abs(input.dx) > 0.7) {
      p.dashing = true;
      p.dashDir = Math.sign(input.dx);
    } else if (input.dx === 0 || Math.sign(input.dx) !== p.dashDir) {
      p.dashing = false;
    }

    // #11 AIR DASH on DASH button while airborne!
    if (input.dashPressed && p.y > 10 && !p.airDashUsed && !p.mountedRaptor) {
      p.airDashUsed = true;
      p.airDashT = 0.2;
      if (input.dx !== 0) p.facing = input.dx > 0 ? 1 : -1;
      p.vx = p.facing * (p.hero.speed * 2.2);
      p.vy = Math.max(p.vy, 95);
      p.afterimages.push({ x: p.x, z: p.z, y: p.y, facing: p.facing, t: 0 });
      R.Audio.dash();
      popup(p.x, p.z - p.y - 105, 'AIR DASH!', '#22d3ee', 1.85, 'combo', 3);
    }

    // #3 DASH-CANCEL (can cancel out of attack recovery into Blitz Dash with afterimages!)
    if (input.dashPressed && !p.carrying && !p.mountedRaptor && p.y <= 0 && p.state !== 'hurt' && p.state !== 'down' && p.state !== 'special' && p.state !== 'dashAttack' && p.state !== 'throw') {
      const wasAttacking = p.state === 'attack' || p.state === 'uppercut';
      if (p.grabTarget) {
        if (p.grabTarget.state === 'grabbed') p.grabTarget.state = 'approach';
        p.grabTarget = null;
      }
      if (wasAttacking) {
        p.afterimages.push({ x: p.x, z: p.z, y: p.y, facing: p.facing, t: 0 });
        unlockMedal('dash_cancel');
        addStyle(18, 'dashcancel');
        popup(p.x, p.z - 122, 'DASH CANCEL!', '#22d3ee', 1.95, 'combo', 3);
      }
      if (input.dx !== 0) p.facing = input.dx > 0 ? 1 : -1;
      p.state = 'dashAttack';
      p.stateT = 0.38;
      p.vx = p.facing * (p.hero.speed * 1.85);
      p.vy = 220;
      p.hitDealt = false;
      p.dashing = false;
      dust(p.x, p.z, 8);
      R.Audio.dash();
      spawnSlash(p.x + p.facing * 30, p.z - 48, p.facing, 56, '#fbbf24');
      if (!wasAttacking) popup(p.x, p.z - 105, 'BLITZ KICK!', '#fbbf24', 1.9, 'combo', 3);
    }

    if (input.specialPressed) triggerPlayerSpecial(p, !!(input.heavyHeld || input.exSpecial));
    if (input.heavyPressed) {
      Wd.dojoFrameData = { move: 'HEAVY STRIKE', startup: 7, active: 6, recovery: 13, dmg: Math.round(28 * playerDamageMult(p)) };
      triggerPlayerAttack(p, input, true);
    } else if (input.attackPressed) {
      Wd.dojoFrameData = { move: 'LIGHT ' + ((p.comboStep % 4) + 1), startup: 4, active: 5, recovery: 8, dmg: Math.round(15 * playerDamageMult(p)) };
      triggerPlayerAttack(p, input, false);
    }

    // #11 Hero-Variant Double Jump + Ground Jump!
    if (input.jumpPressed && p.y <= 0 && (p.state === 'idle' || p.state === 'walk' || p.state === 'dash' || p.state === 'block')) {
      p.blocking = false;
      p.doubleJumpUsed = false;
      p.airDashUsed = false;
      p.vy = p.mountedRaptor ? 660 : p.hero.jumpV;
      p.state = 'jump';
      p.vx = input.dx * p.hero.speed * (p.dashing || p.mountedRaptor ? 1.35 : 1.0);
      p.vz = input.dz * p.hero.zSpeed;
      dust(p.x, p.z, 7);
      R.Audio.jump();
    } else if (input.jumpPressed && p.y > 12 && !p.doubleJumpUsed && !p.mountedRaptor && (p.state === 'jump' || p.state === 'jumpKick')) {
      p.doubleJumpUsed = true;
      p.vy = p.hero.jumpV * 0.92;
      if (input.dx !== 0) {
        p.facing = input.dx > 0 ? 1 : -1;
        p.vx = p.facing * p.hero.speed * 1.3;
      }
      const djNames = { rook: 'RISING KNEE!', jack: 'JET HOP!', hanna: 'ACRO FLIP!', cyber: 'THRUSTER BOOST!', kai: 'DINO VAULT!' };
      p.afterimages.push({ x: p.x, z: p.z, y: p.y, facing: p.facing, t: 0 });
      burst(p.x, p.z - p.y, 12, [p.hero.palette.accent, '#ffffff'], 180, 0.3, 4);
      R.Audio.jump();
      popup(p.x, p.z - p.y - 108, djNames[p.hero.id] || 'DOUBLE JUMP!', p.hero.palette.accent, 1.85, 'combo', 3);
    }

    if (p.state === 'block' || p.state === 'taunt') {
      return;
    }

    if (p.state === 'grab') {
      p.grabTimer -= dt;
      if (!p.grabTarget || p.grabTarget.hp <= 0 || p.grabTimer <= 0) {
        if (p.grabTarget && p.grabTarget.state === 'grabbed') p.grabTarget.state = 'approach';
        p.grabTarget = null;
        p.state = 'idle';
      } else {
        p.grabTarget.x = p.x + p.facing * 42;
        p.grabTarget.z = p.z;
        p.grabTarget.facing = -p.facing;
      }
      return;
    }

    const mult = playerDamageMult(p);
    const atkDt = dt * (p.v12AttackSpeedMult || 1);
    if (p.state === 'uppercut') {
      p.stateT -= atkDt;
      p.x += p.vx * dt;
      p.vx *= Math.pow(0.05, dt);
      if (!p.hitDealt && p.stateT < 0.24) {
        p.hitDealt = true;
        hitPropsInRange(p.x, p.z, 84, p.facing);
        for (const t of Wd.bonusTargets) {
          if (!t.dead && Math.abs(t.x - p.x) < 92 && Math.abs(t.z - p.z) < 46) hitBonusTarget(t, t.x);
        }
        for (const e of Wd.enemies) {
          if (e.state === 'dead') continue;
          const dx = e.x - p.x;
          const dz = Math.abs(e.z - p.z);
          if (dz <= Z_HIT_DEPTH + 6 && ((p.facing > 0 && dx >= -18 && dx <= 86) || (p.facing < 0 && dx <= 18 && dx >= -86))) {
            damageEnemy(e, Math.round(22 * mult), p.facing * 120, 520, true, e.x, e.z - 64, { heavy: true, armorDmg: 42, styleTag: 'launch' });
            R.Audio.punch(true);
            popup(e.x, e.z - 126, 'LAUNCH!', '#38bdf8', 2.2);
          }
        }
      }
      if (p.stateT <= 0 && p.y <= 0) p.state = 'idle';
    } else if (p.state === 'attack') {
      p.stateT -= atkDt;
      p.x += p.vx * dt;
      p.vx *= Math.pow(0.01, dt);
      if (!p.hitDealt && p.stateT < (p.comboStep === 4 || p.comboBranch !== 'light' ? 0.24 : 0.14)) {
        p.hitDealt = true;
        const wp = !p.mountedRaptor && p.weapon ? R.WEAPONS[p.weapon.id] : null;
        // #6 Melee Class 3rd-Hit 360° Whirlwind Cleave Finisher!
        const meleeFinisher = !!(wp && wp.wClass === 'melee' && p.weaponCombo >= 3);
        if (meleeFinisher) {
          p.weaponCombo = 0;
          unlockMedal('weapon_master');
          spawnSlash(p.x - 24, p.z - 54, -1, 68, wp.accent || '#22d3ee');
          popup(p.x, p.z - 120, 'WHIRLWIND CLEAVE!', wp.accent || '#22d3ee', 2.2);
        }

        const whipExtra = !wp && !p.mountedRaptor && p.hero.whipReach ? p.hero.whipReach : 0;
        const reach = meleeFinisher ? 132 : p.mountedRaptor ? 108 : wp && wp.kind === 'melee' ? wp.reach : (p.comboStep === 4 ? 86 : 74) + whipExtra;
        const isBranchHeavy = p.comboBranch === 'crusher' || p.comboBranch === 'launchHeavy' || p.comboBranch === 'meteorBounce';
        const baseDmg = p.mountedRaptor
          ? Math.round(36 * mult * (p.hero.id === 'kai' ? 1.25 : 1.0))
          : wp && wp.kind === 'melee'
            ? Math.round(wp.damage * p.hero.weaponBonus * (p.rageT > 0 ? 1.5 : 1) * (meleeFinisher ? 1.38 : 1))
            : Math.round((isBranchHeavy ? 28 : p.comboStep === 4 ? 25 : p.comboStep === 3 ? 17 : 13) * mult);
        const isKD = !!p.mountedRaptor || p.comboStep === 4 || isBranchHeavy || meleeFinisher || (wp && wp.knockdown);

        hitPropsInRange(p.x, p.z, reach, p.facing);

        for (const t of Wd.bonusTargets) {
          if (!t.dead && Math.abs(t.x - p.x) < reach + 24 && Math.abs(t.z - p.z) < 42 && t.y < 60) {
            hitBonusTarget(t, t.x);
          }
        }

        if (Wd.bonusCar && !Wd.bonusCar.wrecked) {
          const bc = Wd.bonusCar;
          if (Math.abs(bc.x - p.x) < 118 + reach * 0.45 && Math.abs(bc.z - p.z) < 56) {
            damageBonusCar(baseDmg, p.x + p.facing * 48);
            if (wp && wp.kind === 'melee') {
              p.weapon.uses--;
              if (p.weapon.uses <= 0) p.weapon = null;
            }
          }
        }

        // #11 Elemental Weapon Infusion + Charm / Mutator Elemental Procs!
        let elem = (p.weapon && p.weapon.elem) || (wp && wp.elem) || null;
        if (p.weapon && p.weapon.elem) baseDmg = Math.round(baseDmg * 1.15);
        if (p.comboBranch === 'stegoSlam') baseDmg = Math.round(baseDmg * 1.45);
        if (!elem && isBranchHeavy && R.CharmLoadout && R.CharmLoadout.has('frost')) elem = 'freeze';
        if (!elem && (p.comboStep === 4 || meleeFinisher) && R.CharmLoadout && R.CharmLoadout.has('venom')) elem = 'poison';
        if (!elem && (p.comboStep === 4 || meleeFinisher) && Wd.activeMutators.indexOf('elem_storm') >= 0) {
          elem = Math.random() < 0.5 ? 'burn' : 'shock';
        }

        const isSweepOrStego = p.comboBranch === 'sweep' || p.comboBranch === 'stegoSlam';
        let landed = false;
        for (const e of Wd.enemies) {
          if (e.state === 'dead') continue;
          if (e.state === 'down' && e.y <= 14) continue;
          const dx = e.x - p.x;
          const dz = Math.abs(e.z - p.z);
          const inReach = meleeFinisher || isSweepOrStego
            ? Math.abs(dx) <= reach + 24 && dz <= Z_HIT_DEPTH + 24
            : dz <= Z_HIT_DEPTH && ((p.facing > 0 && dx >= -18 && dx <= reach) || (p.facing < 0 && dx <= 18 && dx >= -reach));
          if (inReach && e.y < 85) {
            const bypass = !!p.mountedRaptor || p.comboBranch === 'crusher' || isSweepOrStego || meleeFinisher;
            if (isShieldBlocked(e, p.x, bypass)) {
              blockShieldHit(e, e.x + e.facing * 18, e.z - 54);
              continue;
            }
            const knockUp = p.comboBranch === 'launchHeavy' ? 510 : p.comboBranch === 'meteorBounce' ? 390 : (isKD || isSweepOrStego) ? 310 : 0;
            const knockX = p.facing * (p.comboBranch === 'launchHeavy' ? 120 : (isKD || isSweepOrStego) ? 270 : 85);
            if (p.comboBranch === 'crusher') popup(e.x, e.z - 122, 'GUARD CRUSHER!', '#facc15', 2.1);
            if (p.comboBranch === 'meteorBounce') popup(e.x, e.z - 122, 'METEOR SLAM!', '#f43f5e', 2.2);
            damageEnemy(e, baseDmg, knockX, knockUp, isKD || isSweepOrStego, e.x, e.z - e.y - 54, {
              critChance: wp && wp.critChance ? wp.critChance : 0.1,
              stunDur: wp ? (wp.stun || wp.stunDur || 0) : 0,
              elem,
              heavy: isBranchHeavy || meleeFinisher || isSweepOrStego,
              groundBounce: p.comboBranch === 'meteorBounce' || p.comboBranch === 'stegoSlam',
              armorDmg: p.comboBranch === 'crusher' || p.comboBranch === 'stegoSlam' ? 68 : (isBranchHeavy || isSweepOrStego) ? 44 : 0,
              styleTag: wp ? wp.id : p.comboBranch !== 'light' ? p.comboBranch : 'combo' + p.comboStep
            });
            landed = true;
          }
        }
        if (landed) {
          if (wp && wp.kind === 'melee') {
            if (p.weapon.id === 'pipe') R.Audio.clang();
            else if (p.weapon.id === 'taser') R.Audio.taserShock();
            else R.Audio.slash();
            p.weapon.uses--;
            if (p.weapon.uses <= 0) {
              popup(p.x, p.z - 102, wp.short + ' BROKE!', '#94a3b8', 1.8);
              p.weapon = null;
            }
          } else {
            R.Audio.punch(p.comboStep === 4 || isBranchHeavy || !!p.mountedRaptor);
          }
        }
      }
      if (p.stateT <= 0) p.state = 'idle';
    } else if (p.state === 'tackle') {
      // #7 Forward + Heavy Armored Tackle State!
      p.stateT -= atkDt;
      p.x += p.vx * dt;
      p.vx *= Math.pow(0.08, dt);
      if (Math.random() < 0.45) dust(p.x - p.facing * 12, p.z, 1);
      if (!p.hitDealt) {
        hitPropsInRange(p.x, p.z, 86, p.facing);
        for (const e of Wd.enemies) {
          if (e.state === 'dead' || (e.state === 'down' && e.y <= 14)) continue;
          if (Math.abs(e.x - p.x) < 76 && Math.abs(e.z - p.z) < Z_HIT_DEPTH + 10) {
            damageEnemy(e, Math.round(34 * mult), p.facing * 380, 320, true, e.x, e.z - 52, { heavy: true, armorDmg: 70, styleTag: 'tackle' });
            R.Audio.punch(true);
            setShake(9);
            p.hitDealt = true;
          }
        }
      }
      if (p.stateT <= 0) p.state = 'idle';
    } else if (p.state === 'divekick') {
      // #7 Midair Down + Attack Meteor Divekick!
      p.stateT -= atkDt;
      p.x += p.vx * dt;
      if (!p.hitDealt) {
        for (const e of Wd.enemies) {
          if (e.state === 'dead' || (e.state === 'down' && e.y <= 14)) continue;
          if (Math.abs(e.x - p.x) < 78 && Math.abs(e.z - p.z) < Z_HIT_DEPTH + 8 && Math.abs(p.y - e.y) < 86) {
            damageEnemy(e, Math.round(30 * mult), p.facing * 310, 340, true, e.x, e.z - p.y - 42, { heavy: true, armorDmg: 55, groundBounce: true, styleTag: 'divekick' });
            R.Audio.punch(true);
            p.vy = 340;
            p.vx = -p.facing * 110;
            p.hitDealt = true;
            break;
          }
        }
      }
      if (p.y <= 0) p.state = 'idle';
    } else if (p.state === 'dashAttack') {
      p.stateT -= atkDt;
      p.x += p.vx * dt;
      p.vx *= Math.pow(0.08, dt);
      if (!p.hitDealt) {
        hitPropsInRange(p.x, p.z, 86, p.facing);
        if (Wd.bonusCar && !Wd.bonusCar.wrecked && Math.abs(Wd.bonusCar.x - p.x) < 130 && Math.abs(Wd.bonusCar.z - p.z) < 56) {
          damageBonusCar(Math.round(32 * mult), p.x + p.facing * 45);
          p.hitDealt = true;
        }
        for (const e of Wd.enemies) {
          if (e.state === 'dead' || (e.state === 'down' && e.y <= 14)) continue;
          if (Math.abs(e.x - p.x) < 74 && Math.abs(e.z - p.z) < Z_HIT_DEPTH + 4) {
            if (isShieldBlocked(e, p.x, false)) {
              blockShieldHit(e, e.x + e.facing * 18, e.z - 54);
              p.hitDealt = true;
              continue;
            }
            damageEnemy(e, Math.round(28 * mult), p.facing * 350, 340, true, e.x, e.z - 54, { heavy: true, styleTag: 'blitz' });
            R.Audio.punch(true);
            p.hitDealt = true;
          }
        }
      }
      if (p.stateT <= 0 && p.y <= 0) p.state = 'idle';
    } else if (p.state === 'jumpKick') {
      p.stateT -= atkDt;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      if (!p.hitDealt) {
        for (const t of Wd.bonusTargets) {
          if (!t.dead && Math.abs(t.x - p.x) < 78 && Math.abs(t.z - p.z) < 42 && Math.abs(p.y - t.y) < 75) {
            hitBonusTarget(t, t.x);
            p.hitDealt = true;
          }
        }
        if (Wd.bonusCar && !Wd.bonusCar.wrecked && Math.abs(Wd.bonusCar.x - p.x) < 126 && Math.abs(Wd.bonusCar.z - p.z) < 56) {
          damageBonusCar(Math.round(26 * mult), p.x + p.facing * 40);
          p.hitDealt = true;
        }
        for (const e of Wd.enemies) {
          if (e.state === 'dead' || (e.state === 'down' && e.y <= 14)) continue;
          if (Math.abs(e.x - p.x) < 76 && Math.abs(e.z - p.z) < Z_HIT_DEPTH + 4 && Math.abs(p.y - e.y) < 82) {
            if (e.def.spikyTop && e.stunT <= 0 && e.state !== 'down') {
              p.vy = 320;
              p.vx = -p.facing * 190;
              p.hitDealt = true;
              R.Audio.shieldClang();
              popup(e.x, e.z - 88, 'SPIKY SHELL!', '#facc15', 2.0);
              damagePlayer(8, -p.facing, false, e);
              continue;
            }
            // Jump kicks cleanly break Shield & Phalanx walls from above!
            damageEnemy(e, Math.round(24 * mult), p.facing * 290, 290, true, e.x, e.z - p.y - 45, { armorDmg: 45, styleTag: 'jkick' });
            R.Audio.punch(true);
            p.hitDealt = true;
          }
        }
      }
    } else if (p.state === 'special') {
      p.stateT -= atkDt;
      p.anim += dt * 26;
      if (!p.hitDealt && p.stateT < 0.36) {
        p.hitDealt = true;
        hitPropsInRange(p.x - 100, p.z, 200, 1);
        for (const t of Wd.bonusTargets) {
          if (!t.dead && Math.abs(t.x - p.x) < 160 && Math.abs(t.z - p.z) < 70) hitBonusTarget(t, t.x);
        }
        if (Wd.bonusCar && !Wd.bonusCar.wrecked && Math.abs(Wd.bonusCar.x - p.x) < 168 && Math.abs(Wd.bonusCar.z - p.z) < 72) {
          damageBonusCar(Math.round(42 * mult), Wd.bonusCar.x);
        }
        for (const e of Wd.enemies) {
          if (e.state === 'dead') continue;
          if (Math.abs(e.x - p.x) < 162 && Math.abs(e.z - p.z) < 70) {
            const dir = e.x >= p.x ? 1 : -1;
            damageEnemy(e, Math.round((p.mountedRaptor ? 44 : 38) * mult), dir * 340, 360, true, e.x, e.z - 54, {
              heavy: true,
              armorDmg: 55,
              elem: p.hero.id === 'cyber' ? 'shock' : p.hero.id === 'kai' ? 'poison' : null,
              styleTag: 'special'
            });
          }
        }
      }
      if (p.stateT <= 0 && p.y <= 0) p.state = 'idle';
    } else if (p.state === 'hurt' || p.state === 'down' || p.state === 'throw') {
      p.stateT -= dt;
      p.x += p.vx * dt;
      p.vx *= Math.pow(0.04, dt);
      // #9 Wake-Up Tech Roll + Reversal Uppercut on Knockdown Timing!
      if (p.state === 'down' && p.y <= 18 && p.stateT < 0.58 && p.hp > 0) {
        if (input.jumpPressed || input.dashPressed) {
          const rDir = input.dx !== 0 ? Math.sign(input.dx) : p.facing;
          p.state = 'dash';
          p.stateT = 0.24;
          p.y = 0;
          p.vy = 0;
          p.vx = rDir * (p.hero.speed * 2.1);
          p.facing = rDir;
          p.invuln = Math.max(p.invuln, 0.72);
          R.Audio.techRoll();
          burst(p.x, p.z - 22, 12, ['#22d3ee', '#ffffff'], 220, 0.3, 4);
          popup(p.x, p.z - 114, 'WAKE-UP TECH ROLL!', '#22d3ee', 2.0, 'combo', 3);
        } else if (input.attackPressed || input.heavyPressed) {
          p.state = 'uppercut';
          p.stateT = 0.34;
          p.y = 0;
          p.vy = 310;
          p.vx = p.facing * 110;
          p.hitDealt = false;
          p.invuln = Math.max(p.invuln, 0.65);
          R.Audio.techRoll();
          R.Audio.whoosh();
          spawnSlash(p.x + p.facing * 28, p.z - 64, p.facing, 64, '#fde047');
          spawnSmear(p.x + p.facing * 28, p.z - 64, p.facing, 64, '#fde047');
          popup(p.x, p.z - 122, 'REVERSAL UPPERCUT!!', '#fde047', 2.1, 'combo', 3);
        }
      }
      if (p.stateT <= 0 && p.y <= 0) p.state = 'idle';
    } else {
      let inMud = false;
      if (p.y <= 0) {
        for (const tr of Wd.traps) {
          if (tr.type === 'mud' && Math.abs(p.x - tr.x) < tr.w * 0.5 && Math.abs(p.z - tr.z) < 34) {
            inMud = true;
            break;
          }
        }
      }
      const dailySpd = Wd.dailyMod && Wd.dailyMod.speedMult ? Wd.dailyMod.speedMult : 1.0;
      const charmSpd = R.CharmLoadout && R.CharmLoadout.has('sneakers') ? 1.14 : 1.0;
      const mutSpd = Wd.activeMutators.indexOf('hyper_spd') >= 0 ? 1.22 : 1.0;
      const stanceSpd = p.stance === 'speed' ? 1.16 : 0.92;
      const floodSpd = Wd.floodLevel > 0.35 && p.y <= 2 ? 0.68 : 1.0;
      const freezeSpd = p.status && p.status.freeze > 0 ? 0.52 : 1.0;
      const mountSpd = p.mountedRaptor ? (p.mountedRaptor.kind === 'stego' ? 1.08 : 1.32) : 1.0;
      const spdBoost = (p.rageT > 0 ? 1.25 : 1.0) * (p.carrying ? 0.8 : 1.0) * mountSpd * (inMud ? 0.55 : 1.0) * dailySpd * charmSpd * mutSpd * stanceSpd * floodSpd * freezeSpd;
      const spd = p.hero.speed * (p.dashing && !p.carrying ? 1.55 : 1.0) * spdBoost;

      if (p.y <= 0) {
        const targetVx = input.dx * spd;
        const targetVz = input.dz * p.hero.zSpeed * spdBoost;
        if (Wd.weather === 'rain') {
          p.vx = R.lerp(p.vx, targetVx, clamp(dt * 7.5, 0, 1));
          p.vz = R.lerp(p.vz, targetVz, clamp(dt * 8.5, 0, 1));
        } else {
          p.vx = targetVx;
          p.vz = targetVz;
        }
        if (input.dx !== 0) p.facing = input.dx > 0 ? 1 : -1;
        if (input.dx !== 0 || input.dz !== 0) {
          p.state = p.dashing ? 'dash' : 'walk';
          p.idleT = 0;
          p.anim += dt * (p.dashing || p.mountedRaptor ? 16 : 11);
          if ((p.dashing || p.mountedRaptor) && Math.random() < 0.35) dust(p.x - p.facing * 12, p.z, 1);
        } else {
          p.state = 'idle';
          p.idleT = (p.idleT || 0) + dt;
          p.anim += dt * 4;
        }
      } else {
        p.vx += input.dx * 320 * dt;
        p.vx = clamp(p.vx, -p.hero.speed * 1.4, p.hero.speed * 1.4);
      }
      // #33 Sky Bridge Wind Gust pushes player!
      p.x += (p.vx + (Wd.windForce || 0) * 0.85) * dt;
      p.z += p.vz * dt;

      // #26 Enter Secret Vault Portal if opened!
      if (Wd.secretPortal && Math.abs(p.x - Wd.secretPortal.x) < 42 && Math.abs(p.z - Wd.secretPortal.z) < 34) {
        Wd.secretPortal = null;
        if (R.StageRecords) R.StageRecords.recordSecret(Wd.stageIdx);
        enterSecretBossRoute();
        return;
      }

      if (p.y <= 0 && !p.mountedRaptor && !p.weapon && !p.carrying && Wd.mounts.length > 0) {
        tryMountRaptor(p, false);
      }

      if (p.y <= 0 && (p.state === 'walk' || p.state === 'dash')) {
        p.stepT = (p.stepT || 0) - dt;
        if (p.stepT <= 0 && R.Audio.footstep) {
          p.stepT = p.state === 'dash' ? 0.18 : 0.28;
          const stNow = R.STAGES[Wd.stageIdx] || {};
          const surface = stNow.theme === 'train' || stNow.theme === 'highway' ? 'metal' : stNow.theme === 'jungle' ? 'mud' : stNow.theme === 'volcano' ? 'sand' : 'street';
          if (R.Audio.panAt) R.Audio.panAt(p.x);
          R.Audio.footstep(surface);
          if (R.Audio.setPan) R.Audio.setPan(0);
        }
      }

      if (p.y <= 0 && !p.weapon && !p.carrying && !p.mountedRaptor && (p.state === 'walk' || p.state === 'dash')) {
        for (const e of Wd.enemies) {
          if (!e.def.grabable) continue;
          if (e.state !== 'approach' && e.state !== 'hurt') continue;
          if (Math.abs(e.x - p.x) < 36 && Math.abs(e.z - p.z) < 18 && e.y <= 0) {
            p.state = 'grab';
            p.grabTarget = e;
            p.grabHits = 0;
            p.grabTimer = 1.9;
            p.facing = e.x >= p.x ? 1 : -1;
            e.state = 'grabbed';
            e.vx = 0;
            e.vz = 0;
            popup(p.x, p.z - 98, e.def.bomberDino ? 'GRABBED BOMBER! THROW!' : 'GRAB!', '#7dd3fc', 1.85, 'combo', 3);
            break;
          }
        }
      }
    }

    // #19 Stage 13 Orbital Low-Gravity Jump Zone check!
    let inLowG = false;
    if (Wd.lowGZones && Wd.lowGZones.length > 0) {
      for (const lz of Wd.lowGZones) {
        if (p.x >= lz.x - lz.w * 0.5 && p.x <= lz.x + lz.w * 0.5) {
          inLowG = true;
          break;
        }
      }
    }
    if (p.y > 0 || p.vy > 0) {
      const gravMult = inLowG ? 0.54 : 1.0;
      p.y += p.vy * dt;
      p.vy -= GRAVITY * gravMult * dt;
      if (p.y <= 0) {
        p.y = 0;
        p.vy = 0;
        p.doubleJumpUsed = false;
        p.airDashUsed = false;
        dust(p.x, p.z, 7);
        if (p.state === 'jump' || p.state === 'jumpKick' || p.state === 'divekick' || p.state === 'uppercut') p.state = 'idle';
      }
    }

    // #39 Hidden R-O-O-K Letters Collectible in Every Stage (All 4 = +1UP!)
    if (Wd.rookLetters && Wd.rookLetters.length > 0) {
      for (const rl of Wd.rookLetters) {
        if (rl.found) continue;
        if (Math.abs(rl.x - p.x) < 42 && Math.abs(rl.z - p.z) < 34) {
          rl.found = true;
          Wd.rookFoundCount = (Wd.rookFoundCount || 0) + 1;
          R.Audio.pickup();
          addScore(1000);
          burst(rl.x, rl.z - 32, 16, ['#fde047', '#f97316', '#ffffff'], 220, 0.45, 5);
          if (R.StageRecords) R.StageRecords.recordRookLetter(Wd.stageIdx, rl.idx);
          if (Wd.rookFoundCount >= 4) {
            Wd.lives++;
            R.Audio.stageClear();
            unlockMedal('rook_collector');
            popup(p.x, p.z - 125, 'R-O-O-K COMPLETE! +1UP!', '#fde047', 2.3, 'ko', 4);
          } else {
            popup(rl.x, rl.z - 92, 'FOUND [' + rl.letter + '] ' + Wd.rookFoundCount + '/4', '#fde047', 1.9, 'status', 2);
          }
        }
      }
    }

    for (let i = Wd.pickups.length - 1; i >= 0; i--) {
      const pk = Wd.pickups[i];
      if (pk.kind === 'item' && pk.y <= 14 && Math.abs(pk.x - p.x) < 36 && Math.abs(pk.z - p.z) < 24) {
        tryPickup(p);
        break;
      }
    }

    p.z = clamp(p.z, Z_MIN, Z_MAX);
    const minX = Wd.activeZone ? Wd.camX + 34 : Math.max(Wd.camX + 34, 34);
    const maxX = Wd.activeZone ? Wd.camX + W - 34 : Wd.lockMaxX - 34;
    p.x = clamp(p.x, minX, maxX);
  }

  /* ------------------------------------------------------------------------
     ENEMY AI & FRIENDLY TRICERATOPS STAMPEDE UPDATE
     ------------------------------------------------------------------------ */
  function updateAllies(dt) {
    const Wd = R.World;
    for (const a of Wd.allies) {
      a.x += a.vx * dt;
      a.anim += dt * 15;
      if (Math.random() < 0.65) dust(a.x - 36, a.z, 1);
      for (const e of Wd.enemies) {
        if (e.state === 'dead' || a.hitIds[e.id]) continue;
        if (Math.abs(e.x - a.x) < 92 && Math.abs(e.z - a.z) < 62) {
          a.hitIds[e.id] = true;
          damageEnemy(e, 72, 420, 420, true, e.x, e.z - 50);
          R.Audio.smash();
        }
      }
    }
    Wd.allies = Wd.allies.filter((a) => a.x < Wd.camX + W + 180);
  }

  function updateEnemies(dt) {
    const Wd = R.World;
    const p = Wd.player;
    const locked = !!(Wd.activeZone || getMode().id !== 'arcade');
    const diff = getDiff();
    const maxAttackers = Math.max(1, diff.maxAttackers || 2);
    const aggr = diff.aggression || 1.0;

    // v16.0.0 Beat-'Em-Up Attack-Token Director:
    // Count active non-boss attackers (bosses are exempt but still telegraphed)
    // and spread flank/Z-lanes so groups surround fairly without stacking or stunlocking.
    let activeAttackers = 0;
    let slotIdx = 0;
    for (let i = 0; i < Wd.enemies.length; i++) {
      const e = Wd.enemies[i];
      if (!e || e.state === 'dead' || e.def.dummy) continue;
      const attackingNow =
        e.state === 'telegraph' || e.state === 'attack' || e.state === 'charge' ||
        e.state === 'swoop' || e.state === 'sniperAim' || e.state === 'grabHold' || e.state === 'burrow';
      if (!e.def.boss && attackingNow) {
        activeAttackers++;
        e.hasAttackToken = true;
      } else {
        e.hasAttackToken = false;
      }
      if (!e.def.boss && e.state === 'approach') {
        // Alternate left/right flank sides & Z-lanes deterministically per squad slot
        const desiredSide = slotIdx % 2 === 0 ? 1 : -1;
        if (Wd.enemies.length >= 2 && e.slotAssignedSide !== desiredSide && e.aiT > 0.25) {
          e.flankSide = desiredSide;
          e.slotAssignedSide = desiredSide;
          e.flankZ = (slotIdx % 3 - 1) * 32;
        }
        slotIdx++;
      }
    }
    Wd.attackTokens = { used: activeAttackers, max: maxAttackers };

    for (const e of Wd.enemies) {
      e.flash = Math.max(0, e.flash - dt);
      e.staggerBrokenT = Math.max(0, (e.staggerBrokenT || 0) - dt);
      e.parryOpenT = Math.max(0, (e.parryOpenT || 0) - dt);
      e.postAttackT = Math.max(0, (e.postAttackT || 0) - dt);
      e.retreatT = Math.max(0, (e.retreatT || 0) - dt);
      e.waitTauntT = Math.max(0, (e.waitTauntT || 0) - dt);

      // Regenerate enemy stagger armor after stagger-break ends
      if (e.maxArmor > 0 && e.staggerBrokenT <= 0 && e.armor <= 0 && e.state !== 'dead') {
        e.armor = e.maxArmor;
        e.armorHits = e.def.armor || 0;
      }

      // #7 Tick Elemental Status Effects (Burn, Poison, Freeze, Shock)
      if (e.status && e.state !== 'dead') {
        let dotDmg = 0;
        let dotCol = '#f97316';
        ['burn', 'freeze', 'shock', 'poison'].forEach((k) => {
          if (e.status[k] > 0) e.status[k] = Math.max(0, e.status[k] - dt);
        });
        if (e.status.burn > 0) {
          dotDmg += 6;
          dotCol = '#f97316';
          if (Math.random() < 0.35) burst(e.x + rand(-12, 12), e.z - e.y - rand(22, 68), 1, ['#f97316', '#fde047'], 55, 0.24, 3.5, -90);
        }
        if (e.status.poison > 0) {
          dotDmg += 4;
          dotCol = '#4ade80';
          if (Math.random() < 0.25) burst(e.x + rand(-12, 12), e.z - e.y - rand(22, 68), 1, ['#4ade80', '#bef264'], 45, 0.28, 3, -60);
        }
        if (dotDmg > 0) {
          e.statusTickT = (e.statusTickT || 0) + dt;
          if (e.statusTickT >= 0.72) {
            e.statusTickT = 0;
            e.hp = Math.max(1, e.hp - dotDmg);
            popup(e.x, e.z - e.y - 84, '-' + dotDmg, dotCol, 1.35);
          }
        }
      }

      const isFlyer = !!(e.def.flyer || e.def.flying);
      const isGrenadier = !!(e.def.grenadier || e.def.grenade);
      const isMutant = !!(e.def.mutantBoss || e.def.mutates);

      // #33 Sky Bridge Wind Gusts also push grounded enemies!
      if (Wd.windForce && e.state !== 'dead' && !e.def.dummy && !e.mimicHidden) {
        e.x = clamp(e.x + Wd.windForce * 0.5 * dt, Wd.camX + 24, Wd.camX + W - 24);
      }

      // #17 TIMED 20s BOUNTY HUNTER ASSASSIN ESCAPE COUNTDOWN!
      if (e.def.bountyHunter && e.state !== 'dead') {
        if (Wd.bountyTimer > 0) {
          Wd.bountyTimer -= dt;
          if (Wd.bountyTimer <= 0) {
            Wd.bountyTimer = 0;
            Wd.bountyRef = null;
            e.state = 'dead';
            e.hp = 0;
            e.stateT = 0.05;
            R.Audio.teleport();
            burst(e.x, e.z - 48, 24, ['#facc15', '#ffffff', '#64748b'], 280, 0.5, 5);
            popup(e.x, e.z - 120, 'BOUNTY HUNTER ESCAPED!', '#94a3b8', 2.1, 'status', 3);
            continue;
          }
        }
      }

      // #13 MULTI-PART OMEGA DINO-TITAN BOSS PART ATTACKS (Left Claw / Right Cannon / Exposed Core Beam)!
      if (e.titanParts && e.state !== 'dead' && p) {
        const tp = e.titanParts;
        e.x = clamp(e.x, Wd.camX + W * 0.56, Wd.camX + W - 96);
        if (!tp.leftClaw.broken) {
          tp.leftClaw.slamCd -= dt;
          if (tp.leftClaw.slamCd <= 0) {
            tp.leftClaw.slamCd = 3.2;
            setShake(10);
            R.Audio.boom();
            spawnCrack(e.x - 95, e.z, 44);
            spawnShockwave(e.x - 95, e.z, 155, '#f97316', 18, 'enemy');
            popup(e.x - 60, e.z - 130, 'TITAN CLAW SLAM!', '#f97316', 1.9, 'status', 2);
          }
        }
        if (!tp.rightCannon.broken) {
          tp.rightCannon.fireCd -= dt;
          if (tp.rightCannon.fireCd <= 0) {
            tp.rightCannon.fireCd = 2.9;
            R.Audio.rocket();
            for (let b = -1; b <= 1; b++) {
              Wd.projectiles.push({
                from: 'enemy',
                kind: 'bullet',
                elem: 'burn',
                x: e.x - 42,
                z: clamp(e.z + b * 28, Z_MIN + 8, Z_MAX - 8),
                y: 66,
                vx: -430,
                vz: b * 55,
                vy: 0,
                damage: 18,
                color: '#38bdf8',
                life: 1.4
              });
            }
          }
        }
        if (tp.core.exposed) {
          tp.core.beamCd -= dt;
          if (tp.core.beamCd <= 0) {
            tp.core.beamCd = 4.2;
            R.Audio.titanBeam();
            setShake(12);
            spawnShockwave(e.x - 40, e.z, 240, '#f43f5e', 24, 'enemy');
            popup(e.x, e.z - 140, 'TITAN CORE BEAM!!', '#f43f5e', 2.1, 'ko', 4);
          }
        }
      }

      // #16 ENEMY TEAM-UP SYNERGY COMBOS!
      if (e.state !== 'dead' && !e.def.dummy && !e.mimicHidden && p) {
        if (e.synergyBuffT > 0) e.synergyBuffT = Math.max(0, e.synergyBuffT - dt);
        e.synergyCd = (e.synergyCd || 3.0) - dt;
        if (e.synergyCd <= 0 && e.state === 'approach') {
          e.synergyCd = rand(4.5, 6.8);
          // Brute Grabber throws nearby Bomber Dino at the player!
          if (e.def.bruteGrab) {
            const bomber = Wd.enemies.find((o) => o !== e && o.state !== 'dead' && o.def.bomberDino && Math.abs(o.x - e.x) < 130 && Math.abs(o.z - e.z) < 60);
            if (bomber) {
              const dir = Math.sign(p.x - e.x) || -1;
              bomber.state = 'thrown';
              bomber.stateT = 0.7;
              bomber.vx = dir * 480;
              bomber.vy = 280;
              bomber.bombFuseT = Math.min(bomber.bombFuseT, 0.9);
              R.Audio.throwMove();
              popup(e.x, e.z - 122, 'SYNERGY: BRUTE TOSS!!', '#f97316', 2.0, 'status', 3);
            }
          } else if (e.type === 'medic') {
            // Medic overcharges nearby Shield Phalanx!
            const ph = Wd.enemies.find((o) => o !== e && o.state !== 'dead' && (o.def.phalanx || o.def.shield) && Math.abs(o.x - e.x) < 190);
            if (ph) {
              ph.armor = ph.maxArmor;
              ph.synergyBuffT = 5.0;
              ph.shieldBroken = false;
              burst(ph.x, ph.z - 48, 12, ['#4ade80', '#38bdf8', '#ffffff'], 160, 0.35, 4);
              popup(ph.x, ph.z - 120, 'SYNERGY: PHALANX BUFF!', '#4ade80', 1.9, 'status', 2);
            }
          } else if (e.type === 'summoner') {
            // Summoner frenzies nearby Raptors!
            const rap = Wd.enemies.find((o) => o !== e && o.state !== 'dead' && o.type === 'raptor' && Math.abs(o.x - e.x) < 220);
            if (rap) {
              rap.synergyBuffT = 5.0;
              rap.speedMod = 1.35;
              burst(rap.x, rap.z - 40, 10, ['#c084fc', '#fde047'], 160, 0.35, 4);
              popup(rap.x, rap.z - 115, 'SYNERGY: PACK FRENZY!', '#c084fc', 1.9, 'status', 2);
            }
          }
        }
      }

      // #30 Boss Rematch Modifier: MINION SWARM periodically summons helpers!
      if (e.def.boss && e.minionCd > 0 && e.state !== 'dead') {
        e.minionCd -= dt;
        if (e.minionCd <= 0) {
          e.minionCd = 7.5;
          if (Wd.enemies.filter((o) => o.state !== 'dead' && !o.def.boss).length < 3) {
            const side = Math.random() < 0.5 ? -1 : 1;
            Wd.enemies.push(createEnemy(Math.random() < 0.5 ? 'raptor' : 'punk', Wd.camX + (side < 0 ? 40 : W - 40), rand(Z_MIN + 20, Z_MAX - 20), 0.75));
            popup(e.x, e.z - 120, 'MINION SWARM!', '#f43f5e', 1.85, 'status', 2);
          }
        }
      }

      // #27 MIMIC CRATE: disguised as breakable crate until player approaches!
      if (e.mimicHidden && e.state !== 'dead') {
        if (p && Math.abs(p.x - e.x) < 105 && Math.abs(p.z - e.z) < 54) {
          e.mimicHidden = false;
          e.vy = 260;
          e.flash = 0.2;
          R.Audio.roar();
          burst(e.x, e.z - 32, 16, ['#92400e', '#fde047', '#f43f5e'], 230, 0.45, 5);
          popup(e.x, e.z - 110, 'MIMIC AMBUSH!!', '#f43f5e', 2.0, 'status', 3);
        } else {
          continue;
        }
      }

      // #22 SUICIDE BOMBER DINO: beeps, shows blast radius ring, can be grabbed & thrown!
      if (e.def.bomberDino && e.state !== 'dead') {
        if (e.state === 'thrown') e.bombThrown = true;
        if (e.state !== 'grabbed') {
          e.bombFuseT -= dt;
          e.bombBeepT -= dt;
          if (e.bombBeepT <= 0) {
            e.bombBeepT = Math.max(0.12, e.bombFuseT * 0.14);
            e.flash = 0.08;
            R.Audio.bombBeep();
          }
          if (e.bombFuseT <= 0 || (e.bombThrown && e.y <= 4 && e.state === 'thrown')) {
            e.hp = 0;
            e.state = 'dead';
            e.stateT = 0.1;
            explodeArea(e.x, e.z, 138, 34, e.bombThrown ? 'BOMBER THROWN BOOM!' : 'BOMBER BLAST!', !e.bombThrown);
            continue;
          }
        }
      }

      // #23 BURROWER DINO: tunnels underground with dirt trail, erupts under player!
      if (e.def.burrower && e.state !== 'dead' && e.state !== 'down' && e.state !== 'hurt' && e.stunT <= 0) {
        e.burrowT -= dt;
        if (e.burrowState === 'surface' && e.burrowT <= 0 && p) {
          e.burrowState = 'burrowed';
          e.burrowT = 1.65;
          R.Audio.burrow();
          dust(e.x, e.z, 14);
        } else if (e.burrowState === 'burrowed') {
          if (p) {
            const dxB = p.x - e.x;
            const dzB = p.z - e.z;
            e.x += clamp(dxB, -220 * dt, 220 * dt);
            e.z = clamp(e.z + clamp(dzB, -140 * dt, 140 * dt), Z_MIN + 10, Z_MAX - 10);
          }
          if (Math.random() < 0.65) dust(e.x, e.z, 2);
          if (e.burrowT <= 0) {
            e.burrowState = 'surface';
            e.burrowT = rand(3.2, 4.6);
            e.vy = 320;
            R.Audio.burrow();
            dust(e.x, e.z, 16);
            if (p && Math.abs(p.x - e.x) < 62 && Math.abs(p.z - e.z) < 38 && p.y < 36) {
              damagePlayer(e.def.damage, p.x >= e.x ? 1 : -1, true, e);
            }
          }
          continue;
        }
      }

      // #24 TELEPORT NINJA: vanishes & blinks behind player!
      if (e.def.teleNinja && e.state !== 'dead' && e.state !== 'down' && e.state !== 'hurt' && e.stunT <= 0) {
        if (e.teleVanishT > 0) {
          e.teleVanishT -= dt;
          if (e.teleVanishT <= 0 && p) {
            e.x = clamp(p.x - p.facing * 72, Wd.camX + 36, Wd.camX + W - 36);
            e.z = clamp(p.z + rand(-14, 14), Z_MIN + 10, Z_MAX - 10);
            e.facing = p.x >= e.x ? 1 : -1;
            e.state = 'telegraph';
            e.stateT = 0.34;
            R.Audio.teleport();
            burst(e.x, e.z - 46, 14, ['#c084fc', '#ffffff', '#312e81'], 220, 0.32, 4);
          }
          continue;
        }
        e.teleCd -= dt;
        if (e.teleCd <= 0 && p && Math.abs(p.x - e.x) > 110) {
          e.teleCd = rand(3.6, 5.2);
          e.teleVanishT = 0.38;
          R.Audio.teleport();
          burst(e.x, e.z - 46, 12, ['#c084fc', '#1e1b4b'], 180, 0.3, 4);
          continue;
        }
      }

      // #21 LASER SNIPER: locks visible red laser telegraph before firing!
      if (e.def.sniper && e.state !== 'dead' && e.state !== 'down' && e.state !== 'hurt' && e.stunT <= 0 && p) {
        if (e.sniperAimT > 0) {
          e.sniperAimT -= dt;
          e.facing = p.x >= e.x ? 1 : -1;
          e.sniperTargetY = p.z - 48;
          if (e.sniperAimT <= 0) {
            if (R.Audio.panAt) R.Audio.panAt(e.x);
            R.Audio.gun();
            Wd.projectiles.push({
              from: 'enemy',
              owner: e,
              kind: 'laser',
              x: e.x + e.facing * 32,
              z: e.z,
              y: 52,
              vx: e.facing * 780,
              vz: 0,
              damage: e.def.damage,
              color: '#ef4444',
              life: 1.3
            });
            e.aiT = 1.6;
          }
          continue;
        } else if (e.aiT <= 0 && Math.abs(p.x - e.x) > 160 && Math.abs(p.z - e.z) < 58) {
          e.sniperAimT = 1.05;
          R.Audio.laserLock();
          continue;
        }
      }

      // Lasso Trapper: readable ranged wind-up, then roots the hero until dash or mash.
      if (e.def.lassoTrap && e.state !== 'dead' && e.state !== 'down' && e.state !== 'hurt' && e.stunT <= 0 && p && !p.lassoedBy && !p.grabbedBy && !p.mountedRaptor && p.invuln <= 0) {
        e.lassoCd = Math.max(0, (e.lassoCd || 0) - dt);
        const dist = Math.abs(p.x - e.x);
        if (e.lassoWindT > 0) {
          e.lassoWindT -= dt;
          e.state = 'telegraph';
          e.facing = p.x >= e.x ? 1 : -1;
          if (e.lassoWindT <= 0) {
            e.state = 'idle';
            e.lassoCd = rand(3.4, 4.8);
            if (dist < 300 && Math.abs(p.z - e.z) < 46 && p.y <= 18 && p.invuln <= 0) {
              p.lassoedBy = e;
              p.lassoEscapeMash = 0;
              popup(p.x, p.z - 122, 'LASSOED! DASH OR MASH!', '#a3e635', 2.1, 'combo', 3);
              R.Audio.hurt();
            } else {
              popup(e.x, e.z - 110, 'LASSO MISS', '#94a3b8', 1.4);
            }
          }
        } else if (e.lassoCd <= 0 && dist > 90 && dist < 280 && Math.abs(p.z - e.z) < 50) {
          e.lassoWindT = 0.85;
          e.aiT = 1.1;
          popup(e.x, e.z - 118, 'LASSO WIND-UP!', '#fde047', 1.5, 'status', 2);
          R.Audio.laserLock();
        }
      }

      // #25 BRUTE GRABBER: clinches player if close so player must mash out!
      if (e.def.bruteGrab && e.state !== 'dead' && e.state !== 'down' && e.state !== 'hurt' && e.stunT <= 0 && p && !p.grabbedBy && !p.mountedRaptor && p.invuln <= 0 && p.y <= 4) {
        if (Math.abs(p.x - e.x) < 46 && Math.abs(p.z - e.z) < 24 && e.aiT <= 0) {
          p.grabbedBy = e;
          p.grabEscapeMash = 0;
          e.state = 'telegraph';
          e.stateT = 1.35;
          e.aiT = 3.6;
          popup(p.x, p.z - 122, 'GRABBED! MASH TO ESCAPE!', '#f97316', 2.0, 'combo', 3);
        }
      }

      // #26 ACID SPITTER: leaves bubbling acid pools on ground!
      if (e.def.acidPool && e.state !== 'dead' && e.state !== 'down' && e.state !== 'hurt' && e.stunT <= 0 && p) {
        e.specialCd -= dt;
        if (e.specialCd <= 0 && Math.abs(p.x - e.x) < 340) {
          e.specialCd = rand(3.6, 5.2);
          if (R.Audio.panAt) R.Audio.panAt(e.x);
          if (R.Audio.spit) R.Audio.spit();
          else R.Audio.roar();
          if (Wd.acidPools.length > 6) Wd.acidPools.shift();
          Wd.acidPools.push({ x: clamp(p.x + rand(-24, 24), Wd.camX + 40, Wd.camX + W - 40), z: clamp(p.z, Z_MIN + 10, Z_MAX - 10), r: 44, t: 0, life: 6.5, hitCd: 0 });
          popup(e.x, e.z - 105, 'ACID POOL!', '#a3e635', 1.8, 'status', 2);
        }
      }

      // #28 TURRET VEHICLE MINI-BOSS: rotates cannon & weak rear core!
      if (e.def.turretBoss && e.state !== 'dead') {
        e.turretAngle = (e.turretAngle || 0) + dt * 1.15;
        e.specialCd -= dt;
        if (e.specialCd <= 0 && e.stunT <= 0 && p) {
          e.specialCd = 2.1;
          const dir = Math.cos(e.turretAngle) >= 0 ? 1 : -1;
          e.facing = dir;
          if (R.Audio.panAt) R.Audio.panAt(e.x);
          R.Audio.gun();
          Wd.projectiles.push({
            from: 'enemy',
            owner: e,
            kind: 'bullet',
            x: e.x + dir * 48,
            z: e.z,
            y: 56,
            vx: dir * 560,
            vz: 0,
            damage: e.def.damage,
            color: '#facc15',
            life: 1.4
          });
        }
      }

      // Flying Pterodactyl altitude vs standard gravity + #5 GROUND BOUNCE!
      if (isFlyer && e.state !== 'down' && e.state !== 'dead' && e.state !== 'thrown' && e.state !== 'swoop') {
        const targetY = 82 + Math.sin(Wd.time * 4 + e.anim) * 8;
        e.y = R.lerp(e.y, targetY, clamp(dt * 5, 0, 1));
        e.vy = 0;
      } else if (e.y > 0 || e.vy !== 0) {
        e.y += e.vy * dt;
        const jugGrav = 1 + (e.juggleCount || 0) * 0.22; // #18 Juggle gravity scaling!
        e.vy -= GRAVITY * jugGrav * dt;
        if (e.y <= 0) {
          e.y = 0;
          e.juggleCount = 0;
          if (e.groundBounce && e.state === 'down' && Math.abs(e.vy) > 170) {
            e.groundBounce = false;
            e.vy = 395;
            e.vx *= 0.45;
            e.stateT = Math.max(e.stateT, 0.85);
            dust(e.x, e.z, 12);
            spawnCrack(e.x, e.z, 34);
            R.Audio.wallBounce();
            setShake(8);
            unlockMedal('ground_bounce');
            addStyle(22, 'groundbounce');
            popup(e.x, e.z - 94, 'GROUND BOUNCE!', '#f43f5e', 2.0, 'combo', 3);
          } else if (Math.abs(e.vy) > 220 && (e.state === 'down' || e.state === 'dead' || e.state === 'thrown')) {
            e.vy = Math.abs(e.vy) * 0.34;
            e.vx *= 0.55;
            dust(e.x, e.z, 8);
            R.Audio.smash();
          } else {
            e.vy = 0;
          }
        }
      }

      if (e.state === 'dead') {
        e.stateT -= dt;
        e.x += e.vx * dt;
        e.vx *= Math.pow(0.06, dt);
        continue;
      }
      if (e.state === 'grabbed') continue;

      // WALL BOUNCE check when knocked/thrown into locked screen borders!
      if (locked && (e.state === 'down' || e.state === 'thrown') && Math.abs(e.vx) > 165) {
        const leftWall = Wd.camX + 26;
        const rightWall = Wd.camX + W - 26;
        if (e.x <= leftWall && e.vx < 0) {
          e.x = leftWall + 2;
          e.vx = -e.vx * 0.65;
          e.vy = Math.max(e.vy, 340);
          e.stateT = Math.max(e.stateT, 0.72);
          R.Audio.wallBounce();
          setShake(7);
          addStyle(24, 'wallbounce');
          Wd.wallBounces.push({ x: leftWall, y: e.z - e.y - 44, t: 0, life: 0.32 });
          popup(leftWall + 64, e.z - e.y - 96, 'WALL BOUNCE!', '#fde047', 2.2);
        } else if (e.x >= rightWall && e.vx > 0) {
          e.x = rightWall - 2;
          e.vx = -e.vx * 0.65;
          e.vy = Math.max(e.vy, 340);
          e.stateT = Math.max(e.stateT, 0.72);
          R.Audio.wallBounce();
          setShake(7);
          addStyle(24, 'wallbounce');
          Wd.wallBounces.push({ x: rightWall, y: e.z - e.y - 44, t: 0, life: 0.32 });
          popup(rightWall - 64, e.z - e.y - 96, 'WALL BOUNCE!', '#fde047', 2.2);
        }
      }

      if (e.state === 'thrown') {
        e.stateT -= dt;
        e.x += e.vx * dt;
        e.vx *= Math.pow(0.2, dt);
        for (const other of Wd.enemies) {
          if (other === e || other.state === 'dead' || other.state === 'down') continue;
          if (Math.abs(other.x - e.x) < 48 && Math.abs(other.z - e.z) < 34) {
            damageEnemy(other, 26, Math.sign(e.vx) * 260, 280, true, other.x, other.z - 50, { styleTag: 'bowling' });
            popup(other.x, other.z - 102, 'STRIKE!', '#fde047', 1.9);
            R.Audio.punch(true);
          }
        }
        if (e.stateT <= 0 && e.y <= 0) e.state = 'approach';
        continue;
      }

      if (e.state === 'down' || e.state === 'hurt') {
        e.stateT -= dt;
        e.x += e.vx * dt;
        e.vx *= Math.pow(0.04, dt);
        if (e.stateT <= 0 && e.y <= 0) {
          e.state = 'approach';
          e.aiT = rand(0.25, 0.7);
          e.armorHits = e.def.armor || 0;
        }
        continue;
      }

      // Electric Shock Stun / Parry Open Lock!
      if (e.stunT > 0) {
        e.stunT = Math.max(0, e.stunT - dt);
        e.x += Math.sin(Wd.time * 55) * 1.4;
        continue;
      }

      // Training Dummy stands still and regenerates slowly when not being hit
      if (e.def.dummy) {
        e.facing = p.x >= e.x ? 1 : -1;
        e.anim += dt * 3;
        const dummyMode = Wd.dojoDummyMode || 'stand';
        e.blocking = dummyMode === 'block';
        if (dummyMode === 'block') e.state = 'block';
        else if (e.state === 'block') e.state = 'idle';
        if (dummyMode === 'attack' && p && e.state !== 'hurt' && e.state !== 'down') {
          e.dummyAtkT = (e.dummyAtkT || 0) - dt;
          if (e.dummyAtkT <= 0 && Math.abs(p.x - e.x) < 78 && Math.abs(p.z - e.z) < 28) {
            e.dummyAtkT = 1.35;
            e.state = 'attack';
            e.stateT = 0.28;
            damagePlayer(p, 8, e.facing * 80, false, e);
          }
        }
        if (Wd.combo === 0 && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + 90 * dt);
        continue;
      }

      // v11 COUNTERFIGHTER: read player attack commitment and guard briefly, with a cooldown.
      if (e.def.counterfighter && p && e.state === 'approach') {
        e.counterCd = Math.max(0, (e.counterCd || 0) - dt);
        const near = Math.abs(p.x - e.x) < 138 && Math.abs(p.z - e.z) < 34;
        if (near && p.state === 'attack' && e.counterCd <= 0) {
          e.counterCd = 2.2;
          e.blocking = true;
          e.state = 'block';
          e.stateT = 0.42;
          e.facing = p.x >= e.x ? 1 : -1;
          popup(e.x, e.z - 112, 'READ & GUARD!', '#2dd4bf', 1.4);
          continue;
        }
      }
      if (e.def.counterfighter && e.state === 'block') {
        e.stateT -= dt;
        e.blocking = e.stateT > 0;
        if (e.stateT <= 0) e.state = 'approach';
        continue;
      }

      // v11 COMMANDER: nearby syndicate allies receive a modest coordinated tempo buff.
      if (e.def.commander && e.state === 'approach') {
        for (const ally of Wd.enemies) {
          if (ally !== e && ally.state !== 'dead' && ally.def.faction === 'syndicate' && Math.abs(ally.x - e.x) < 220 && Math.abs(ally.z - e.z) < 90) {
            ally.commandBuffT = Math.max(ally.commandBuffT || 0, 0.35);
          }
        }
      }

      // BOSS PHASE 2 ENRAGED CUT-IN + DYNAMIC TEMPO + DR. FESSENDEN MUTATION!
      if (e.def.boss && e.bossPhase === 1 && e.hp < e.maxHp * 0.45) {
        e.bossPhase = 2;
        Wd.bossArenaPhase = 1;
        Wd.bossArenaPulse = 0;
        R.Audio.roar();
        setShake(14);
        setFlash(0.26);
        if (R.Audio.setTempoMult) R.Audio.setTempoMult(1.16);
        if (isMutant && !e.mutated) {
          e.mutated = true;
          e.hp = Math.min(e.maxHp, e.hp + 90);
          Wd.enrageCutIn = { name: 'MUTANT FESSENDEN', quote: 'BEHOLD MY JURASSIC FORM!!', t: 1.45, color: '#a855f7' };
          popup(e.x, e.z - 155, 'MUTANT EVOLUTION!!', '#c084fc', 3.4);
          burst(e.x, e.z - 75, 42, ['#a855f7', '#22c55e', '#f43f5e', '#fde047'], 340, 0.75, 6.5, 120);
        } else {
          const bLabel = e.rivalHero ? 'DARK ' + e.rivalHero.name : e.def.name;
          Wd.enrageCutIn = { name: bLabel, quote: 'FULL POWER UNLEASHED!!', t: 1.3, color: '#ef4444' };
          popup(e.x, e.z - 135, 'ENRAGED!!', '#ef4444', 3.2);
          burst(e.x, e.z - 65, 24, ['#ef4444', '#f97316', '#fde047'], 280, 0.55, 5, 160);
        }
      }

      // #14 BOSS DESPERATION PHASE (<35% HP on EVERY boss triggers arena hazards!)
      if (e.def.boss && !e.desperation && e.hp < e.maxHp * 0.35) {
        e.desperation = true;
        Wd.bossArenaPhase = 2;
        Wd.bossArenaPulse = 0;
        e.despHazardT = 1.6;
        R.Audio.superMove();
        setShake(12);
        popup(e.x, e.z - 148, 'DESPERATION PHASE!!', '#f43f5e', 2.8);
      }
      if (e.def.boss && e.desperation) {
        e.despHazardT -= dt;
        if (e.despHazardT <= 0) {
          e.despHazardT = rand(2.5, 3.6);
          const hx = clamp(p.x + rand(-90, 90), Wd.camX + 60, Wd.camX + W - 60);
          const hz = clamp(p.z + rand(-36, 36), Z_MIN + 18, Z_MAX - 16);
          Wd.reticles.push({ x: hx, z: hz, t: 0, life: 0.95, dmg: 20, elem: e.type === 'boss_apex' ? 'freeze' : 'burn' });
        }
      }

      // v15.0 BOSS PHASE-2 REAL TELEGRAPHED PATTERNS (fair counterplay + punish recovery!)
      if (e.def.boss && e.bossPhase >= 2 && e.state !== 'dead') {
        if (e.state === 'p2Windup') {
          e.stateT -= dt;
          e.anim += dt * 10;
          if (e.stateT <= 0) {
            const p2k = e.p2Kind;
            e.p2Telegraph = null;
            if (p2k === 'cleaverCharge' || p2k === 'drillCharge') {
              e.state = 'p2Exec';
              e.stateT = p2k === 'drillCharge' ? 0.72 : 0.62;
              e.p2HitDealt = false;
              R.Audio.dash();
              setShake(p2k === 'drillCharge' ? 9 : 6);
              if (p2k === 'drillCharge') spawnCrack(e.x, e.z, 34);
            } else if (p2k === 'harpoonSweep') {
              // Captain Ironjaw: 3-shot chained harpoon line + spaced anchor drop
              for (const dz of [-48, 0, 48]) {
                Wd.projectiles.push({
                  from: 'enemy',
                  kind: 'harpoon',
                  x: e.x + e.facing * 44,
                  z: clamp(e.z + dz, Z_MIN + 14, Z_MAX - 14),
                  y: 42,
                  vx: e.facing * 460,
                  vz: 0,
                  vy: 0,
                  damage: 20,
                  color: '#38bdf8',
                  life: 1.4
                });
              }
              Wd.reticles.push({ x: clamp(p.x, Wd.camX + 60, Wd.camX + W - 60), z: clamp(p.z, Z_MIN + 18, Z_MAX - 16), t: 0, life: 0.9, dmg: 22, elem: 'shock' });
              R.Audio.clashHit();
              setShake(7);
              e.state = 'p2Recover';
              e.stateT = 0.72;
            } else if (p2k === 'voltCross') {
              // Overload Warden: 4 spaced Tesla cross arcs with safe diagonal pockets
              const cx = clamp(p.x, Wd.camX + 180, Wd.camX + W - 180);
              for (const off of [[-145, 0], [145, 0], [0, -42], [0, 42]]) {
                Wd.reticles.push({ x: clamp(cx + off[0], Wd.camX + 56, Wd.camX + W - 56), z: clamp(p.z + off[1], Z_MIN + 16, Z_MAX - 14), t: 0, life: 0.88, dmg: 21, elem: 'shock' });
              }
              R.Audio.laser();
              setShake(8);
              e.state = 'p2Recover';
              e.stateT = 0.76;
            } else if (p2k === 'steamVent') {
              // 3 spaced blast circles with guaranteed safe pockets between them!
              const cx = clamp(p.x, Wd.camX + 200, Wd.camX + W - 200);
              for (const off of [-170, 0, 170]) {
                Wd.reticles.push({ x: clamp(cx + off, Wd.camX + 56, Wd.camX + W - 56), z: clamp(p.z + (off === 0 ? 0 : 18), Z_MIN + 18, Z_MAX - 16), t: 0, life: 0.85, dmg: 20, elem: 'burn' });
              }
              R.Audio.boom();
              e.state = 'p2Recover';
              e.stateT = 0.68;
            } else if (p2k === 'bioSpore') {
              // 3 spaced mutagenic spore zones spawning short-lived acid puddles!
              for (const off of [-155, 0, 155]) {
                Wd.reticles.push({ x: clamp(e.x + e.facing * 120 + off, Wd.camX + 60, Wd.camX + W - 60), z: clamp(p.z + (off === 0 ? -16 : 20), Z_MIN + 18, Z_MAX - 16), t: 0, life: 0.85, dmg: 18, elem: 'poison', spawnAcid: true });
              }
              R.Audio.roar();
              e.state = 'p2Recover';
              e.stateT = 0.72;
            } else if (p2k === 'tremorRoar') {
              // Low ground shockwave cleanly avoided by jumping (p.y > 24)!
              spawnShockwave(e.x, e.z, 310, '#f97316', 22, 'enemy');
              spawnCrack(e.x, e.z, 46);
              R.Audio.roar();
              setShake(10);
              e.state = 'p2Recover';
              e.stateT = 0.75;
            } else {
              // Shadow Blitz 3-lane energy fan with wide dodge corridors
              for (const vz of [-78, 0, 78]) {
                Wd.projectiles.push({
                  from: 'enemy',
                  kind: 'laser',
                  x: e.x + e.facing * 42,
                  z: e.z,
                  y: 44,
                  vx: e.facing * 440,
                  vz,
                  vy: 0,
                  damage: 18,
                  color: '#c084fc',
                  life: 1.4
                });
              }
              R.Audio.laser();
              e.state = 'p2Recover';
              e.stateT = 0.68;
            }
          }
          continue;
        }
        if (e.state === 'p2Exec') {
          e.stateT -= dt;
          e.x = clamp(e.x + e.facing * 510 * dt, Wd.camX + 36, Wd.camX + W - 36);
          e.anim += dt * 22;
          if (!e.p2HitDealt && p && p.y < 36 && Math.abs(p.x - e.x) < 62 && Math.abs(p.z - e.z) < 28) {
            e.p2HitDealt = true;
            damagePlayer(Math.round(eDmg * 1.15), e.facing, true, e);
          }
          if (e.stateT <= 0) {
            e.state = 'p2Recover';
            e.stateT = 0.72;
            popup(e.x, e.z - 122, 'OPEN! PUNISH!', '#4ade80', 1.4, 'status', 2);
          }
          continue;
        }
        if (e.state === 'p2Recover') {
          e.stateT -= dt;
          e.postAttackT = Math.max(e.postAttackT || 0, e.stateT);
          if (e.stateT <= 0) {
            e.state = 'approach';
            e.aiT = 0.55;
          }
          continue;
        }
        if (e.state === 'approach' && e.stunT <= 0) {
          e.p2MoveCd = (e.p2MoveCd != null ? e.p2MoveCd : 2.6) - dt;
          if (e.p2MoveCd <= 0) {
            e.p2MoveCd = rand(5.4, 6.8);
            e.facing = p.x >= e.x ? 1 : -1;
            e.state = 'p2Windup';
            R.Audio.clashHit();
            if (e.type === 'boss_vice' || e.type === 'boss_slisa') {
              e.p2Kind = 'cleaverCharge';
              e.stateT = 0.8;
              e.p2Telegraph = { kind: 'lane', x1: e.x, x2: clamp(e.x + e.facing * 320, Wd.camX + 36, Wd.camX + W - 36), z: e.z, halfZ: 28, color: '#ef4444', label: 'SIDESTEP! WHIRLWIND' };
              popup(e.x, e.z - 134, 'CLEAVER WHIRLWIND!', '#ef4444', 1.85, 'status', 3);
            } else if (e.type === 'boss_ironjaw') {
              e.p2Kind = 'harpoonSweep';
              e.stateT = 0.82;
              e.p2Telegraph = { kind: 'fan', x: e.x, z: e.z, dir: e.facing, color: '#38bdf8', label: 'HARPOON VOLLEY!' };
              popup(e.x, e.z - 134, 'HARPOON CHAIN VOLLEY!', '#38bdf8', 1.85, 'status', 3);
            } else if (e.type === 'boss_crusher') {
              e.p2Kind = 'drillCharge';
              e.stateT = 0.84;
              e.p2Telegraph = { kind: 'lane', x1: e.x, x2: clamp(e.x + e.facing * 360, Wd.camX + 36, Wd.camX + W - 36), z: e.z, halfZ: 30, color: '#f59e0b', label: 'SIDESTEP! DRILL RUSH' };
              popup(e.x, e.z - 134, 'QUARRY DRILL CHARGE!', '#f59e0b', 1.85, 'status', 3);
            } else if (e.type === 'boss_warden') {
              e.p2Kind = 'voltCross';
              e.stateT = 0.82;
              e.p2Telegraph = { kind: 'quake', x: e.x, z: e.z, r: 115, color: '#22d3ee', label: 'VOLT SURGE CROSS!' };
              popup(e.x, e.z - 134, 'TESLA OVERLOAD CROSS!', '#22d3ee', 1.85, 'status', 3);
            } else if (e.type === 'boss_conductor') {
              e.p2Kind = 'steamVent';
              e.stateT = 0.78;
              e.p2Telegraph = { kind: 'quake', x: e.x, z: e.z, r: 95, color: '#fb923c', label: 'BOILER VENT!' };
              popup(e.x, e.z - 134, 'STEAM BOILER VENT!', '#fb923c', 1.85, 'status', 3);
            } else if (e.type === 'boss_fessenden') {
              e.p2Kind = 'bioSpore';
              e.stateT = 0.8;
              e.p2Telegraph = { kind: 'quake', x: e.x, z: e.z, r: 105, color: '#a3e635', label: 'BIO-SPORE NOVA!' };
              popup(e.x, e.z - 134, 'BIO-SPORE NOVA!', '#a3e635', 1.85, 'status', 3);
            } else if (e.type === 'boss_rex' || e.type === 'boss_apex' || e.type === 'boss_secret') {
              e.p2Kind = 'tremorRoar';
              e.stateT = 0.85;
              e.p2Telegraph = { kind: 'quake', x: e.x, z: e.z, r: 300, color: '#f97316', label: 'JUMP! TREMOR WAVE' };
              popup(e.x, e.z - 142, 'JURASSIC TREMOR! JUMP!', '#f97316', 1.9, 'status', 3);
            } else {
              e.p2Kind = 'blitzBarrage';
              e.stateT = 0.8;
              e.p2Telegraph = { kind: 'fan', x: e.x, z: e.z, dir: e.facing, color: '#c084fc', label: 'BLITZ BARRAGE!' };
              popup(e.x, e.z - 134, 'SHADOW BLITZ BARRAGE!', '#c084fc', 1.85, 'status', 3);
            }
            continue;
          }
        }
      }

      const freezeMult = e.status && e.status.freeze > 0 ? 0.45 : 1.0;
      const ngSpd = Wd.ngPlus ? 1.12 : 1.0;
      e.commandBuffT = Math.max(0, (e.commandBuffT || 0) - dt);
      const speedMult = (e.bossPhase === 2 ? 1.28 : 1.0) * (e.desperation ? 1.12 : 1.0) * (e.commandBuffT > 0 ? 1.12 : 1.0) * freezeMult * ngSpd;
      const poisonDmgMult = e.status && e.status.poison > 0 ? 0.8 : 1.0;
      const heldBonus = e.heldWeapon ? 1.35 : 1.0;
      const eDmg = Math.max(4, Math.round(e.def.damage * poisonDmgMult * heldBonus));

      // #16 TECH SUMMONER: calls mini-raptors / drones periodically!
      if (e.def.summoner && e.state === 'approach') {
        e.summonCd -= dt;
        if (e.summonCd <= 0 && Wd.enemies.length < 7) {
          e.summonCd = rand(6.2, 8.2);
          const sumType = Math.random() < 0.5 ? 'raptor' : 'pterodactyl';
          const sx = clamp(e.x + e.facing * 55, Wd.camX + 40, Wd.camX + W - 40);
          Wd.enemies.push(createEnemy(sumType, sx, clamp(e.z + rand(-30, 30), Z_MIN + 12, Z_MAX - 12), 0.72));
          R.Audio.select();
          burst(sx, e.z - 40, 16, ['#e879f9', '#38bdf8', '#fff'], 220, 0.4, 4.5);
          popup(e.x, e.z - 118, 'DEPLOYING BACKUP!', '#e879f9', 1.9);
        }
      }

      // #16 BIO MEDIC: heals injured allies with green bio-beam!
      if (e.def.medic && e.state === 'approach') {
        e.healCd -= dt;
        if (e.healCd <= 0) {
          let patient = null;
          for (const ally of Wd.enemies) {
            if (ally !== e && ally.state !== 'dead' && ally.hp < ally.maxHp * 0.8) {
              patient = ally;
              break;
            }
          }
          if (patient) {
            e.healCd = 5.4;
            const amt = Math.min(34, patient.maxHp - patient.hp);
            patient.hp += amt;
            R.Audio.heal();
            burst(patient.x, patient.z - 45, 14, ['#4ade80', '#bbf7d0', '#fff'], 160, 0.4, 4, -80);
            popup(patient.x, patient.z - 108, 'HEALED +' + amt, '#4ade80', 1.75);
          } else {
            e.healCd = 2.0;
          }
        }
      }

      // #11 & v16.0.0 AI Director: Low-HP non-boss foes retreat/regroup briefly once (thugs may call backup)
      if (!e.def.boss && !e.didRetreat && e.hp < e.maxHp * 0.28 && e.state === 'approach') {
        e.didRetreat = true;
        e.retreatT = 1.45;
        if (!e.def.dino && !e.calledBackup && Wd.enemies.length < 6 && Math.random() < 0.35 && getMode().id !== 'dojo') {
          e.calledBackup = true;
          const sx = e.x > Wd.camX + W * 0.5 ? Wd.camX + W + 40 : Wd.camX - 40;
          Wd.enemies.push(createEnemy('punk', sx, clamp(e.z + rand(-24, 24), Z_MIN + 12, Z_MAX - 12), 0.8));
          popup(e.x, e.z - 114, 'BACKUP!!', '#fbbf24', 1.85);
        } else {
          popup(e.x, e.z - 110, e.def.dino ? 'REGROUP!' : 'FALL BACK!', '#94a3b8', 1.6);
        }
      }

      // #11 AI Director: Unarmed thugs pick up nearby dropped weapons!
      if (e.def.canPickupWeapon && !e.heldWeapon && e.state === 'approach' && Wd.pickups.length > 0) {
        for (let i = 0; i < Wd.pickups.length; i++) {
          const pk = Wd.pickups[i];
          if (pk.kind === 'weapon' && pk.y <= 14 && !(pk.noPickupT > 0) && Math.abs(pk.x - e.x) < 42 && Math.abs(pk.z - e.z) < 28) {
            e.heldWeapon = pk.id;
            Wd.pickups.splice(i, 1);
            R.Audio.pickup();
            popup(e.x, e.z - 106, 'STOLE ' + R.WEAPONS[pk.id].short + '!', '#f97316', 1.75);
            break;
          }
        }
      }

      // #15 FACTION FIGHTS: wild dinos occasionally aggro onto nearby Syndicate thugs!
      if (!e.def.boss && !e.factionTarget && e.def.faction === 'dino' && Math.random() < 0.004 * dt * 60) {
        for (const other of Wd.enemies) {
          if (other !== e && other.state !== 'dead' && !other.def.boss && other.def.faction === 'syndicate' && Math.abs(other.x - e.x) < 170) {
            e.factionTarget = other;
            other.factionTarget = e;
            unlockMedal('faction_chaos');
            popup(e.x, e.z - 114, 'FACTION CLASH!', '#4ade80', 1.9);
            break;
          }
        }
      }
      if (e.factionTarget && (e.factionTarget.state === 'dead' || e.factionTarget.hp <= 0)) {
        e.factionTarget = null;
      }

      // Pterodactyl Dive-Swoop Attack!
      if (e.state === 'swoop') {
        e.stateT -= dt;
        e.x += e.vx * dt;
        e.y = Math.max(8, 82 * Math.abs(Math.cos((1 - e.stateT / 0.72) * Math.PI)));
        e.anim += dt * 18;
        if (!e.hitDealt && e.y < 36 && Math.abs(e.x - p.x) < 62 && Math.abs(e.z - p.z) < Z_HIT_DEPTH + 4) {
          damagePlayer(eDmg, e.facing, true, e);
          e.hitDealt = true;
        }
        if (e.stateT <= 0) {
          e.state = 'approach';
          e.postAttackT = 0.35;
          e.aiT = rand(0.9, 1.5);
        }
        continue;
      }

      // Unique Boss Jump Slam (Vice / Mutant Fessenden / Apex Cyber-Rex) & Rooftop Leap (Iron Conductor)
      if (e.state === 'bossJumpSlam') {
        e.x += e.vx * dt;
        e.z = clamp(e.z + e.vz * dt, Z_MIN + 14, Z_MAX - 14);
        if (e.y <= 0 && e.vy <= 0) {
          e.state = 'approach';
          e.postAttackT = 0.45;
          e.aiT = 0.85 / speedMult;
          e.vx = 0;
          e.vz = 0;
          R.Audio.shockwave();
          setShake(14);
          spawnCrack(e.x, e.z, 44);
          const col = e.type === 'boss_apex' ? '#22d3ee' : e.mutated ? '#a855f7' : '#f97316';
          spawnShockwave(e.x, e.z, e.mutated || e.type === 'boss_apex' ? 240 : 200, col, e.mutated ? 24 : 20, 'enemy');
          burst(e.x, e.z - 12, 24, [col, '#fde047', '#cbd5e1'], 290, 0.45, 5.5);
          popup(e.x, e.z - 125, e.type === 'boss_apex' ? 'CRYO QUAKE!' : e.mutated ? 'MUTANT QUAKE!' : 'SHOCKWAVE SLAM!', col, 2.4);
        }
        continue;
      }

      if (e.state === 'bossLeap') {
        e.x += e.vx * dt;
        e.z = clamp(e.z + e.vz * dt, Z_MIN + 14, Z_MAX - 14);
        if (e.y <= 0 && e.vy <= 0) {
          e.state = 'approach';
          e.postAttackT = 0.4;
          e.aiT = 0.85 / speedMult;
          e.vx = 0;
          e.vz = 0;
          e.facing = p.x >= e.x ? 1 : -1;
          R.Audio.rocket();
          setShake(10);
          spawnCrack(e.x, e.z, 32);
          popup(e.x, e.z - 125, 'FLARE AMBUSH!', '#f97316', 2.3);
          for (let k = -1; k <= 1; k++) {
            Wd.projectiles.push({
              from: 'enemy',
              kind: 'fireball',
              x: e.x + e.facing * 42,
              z: e.z + k * 24,
              y: 52,
              vx: e.facing * 440,
              vz: k * 34,
              vy: 0,
              damage: 16,
              color: '#f97316',
              life: 1.3
            });
          }
        }
        continue;
      }

      if (e.def.boss && e.state === 'approach') {
        e.specialCd = (e.specialCd || 3.5) - dt;
        if (e.specialCd <= 0) {
          e.specialCd = rand(3.2, 4.8) / speedMult;
          if (e.type === 'boss_rival') {
            // #13 Rival Mirror Boss uses Hero Blitz Dash & Signature Special!
            e.state = 'charge';
            e.stateT = 0.48;
            e.facing = p.x >= e.x ? 1 : -1;
            e.vx = e.facing * 480;
            e.vy = 240;
            R.Audio.special();
            spawnSlash(e.x + e.facing * 32, e.z - 52, e.facing, 62, '#f43f5e');
            popup(e.x, e.z - 130, 'DARK ' + (e.rivalHero ? e.rivalHero.specialName : 'BLITZ') + '!', '#f43f5e', 2.3);
            continue;
          } else if (e.type === 'boss_secret') {
            // #26 Secret Boss Mecha-Triceratops horn ram charge!
            e.state = 'charge';
            e.stateT = 0.72;
            e.facing = p.x >= e.x ? 1 : -1;
            e.vx = e.facing * 520;
            R.Audio.stampede();
            popup(e.x, e.z - 135, 'HORN STAMPEDE!!', '#fde047', 2.5);
            continue;
          } else if (e.type === 'boss_vice' || e.type === 'boss_apex' || (e.type === 'boss_fessenden' && e.mutated && Math.random() < 0.55)) {
            e.state = 'bossJumpSlam';
            e.vy = 660;
            e.vx = clamp((p.x - e.x) * 1.35, -340, 340);
            e.vz = clamp((p.z - e.z) * 1.15, -160, 160);
            R.Audio.jump();
            popup(e.x, e.z - 130, e.type === 'boss_apex' ? 'APEX LEAP!' : e.mutated ? 'MUTANT LEAP!' : 'BUTCHER SLAM!', '#fbbf24', 2.3);
            continue;
          } else if (e.type === 'boss_conductor') {
            e.state = 'bossLeap';
            const destX = p.x > Wd.camX + W * 0.5 ? Wd.camX + 120 : Wd.camX + W - 120;
            e.vy = 580;
            e.vx = clamp((destX - e.x) * 1.75, -520, 520);
            e.vz = clamp((p.z - e.z) * 1.1, -150, 150);
            R.Audio.trainHorn();
            popup(e.x, e.z - 130, 'ROOFTOP LEAP!', '#38bdf8', 2.3);
            continue;
          } else if (e.type === 'boss_rex' || e.type === 'boss_fessenden') {
            R.Audio.roar();
            R.Audio.rocket();
            setShake(9);
            popup(e.x, e.z - 145, e.type === 'boss_fessenden' ? 'VOLCANO STRIKE!' : 'MISSILE BARRAGE!', '#ef4444', 2.6);
            for (let m = 0; m < 3; m++) {
              Wd.reticles.push({
                x: clamp(p.x + (m - 1) * 95 + rand(-24, 24), Wd.camX + 60, Wd.camX + W - 60),
                z: clamp(p.z + rand(-34, 34), Z_MIN + 18, Z_MAX - 16),
                t: 0,
                life: 0.92 + m * 0.16,
                dmg: 22
              });
            }
          }
        }
      }

      if (e.state === 'telegraph') {
        e.stateT -= dt;
        const tgt = e.factionTarget || p;
        e.facing = tgt.x >= e.x ? 1 : -1;
        if (e.stateT <= 0) {
          e.state = 'attack';
          e.hitDealt = false;
          if (isFlyer) {
            e.state = 'swoop';
            e.stateT = 0.72;
            e.vx = e.facing * 430;
            R.Audio.roar();
          } else if (isGrenadier) {
            e.stateT = 0.44;
            R.Audio.throwMove();
            Wd.projectiles.push({
              from: 'enemy',
              kind: 'grenade',
              owner: e,
              x: e.x + e.facing * 24,
              z: e.z,
              y: 52,
              vx: e.facing * clamp(Math.abs(p.x - e.x) * 1.15, 190, 380),
              vz: clamp((p.z - e.z) * 0.6, -70, 70),
              vy: 300,
              fuse: 1.55,
              damage: 34,
              color: '#4ade80',
              life: 2.6
            });
            e.hitDealt = true;
          } else if (e.def.flamer && Math.random() < 0.5) {
            e.stateT = 0.44;
            R.Audio.rocket();
            for (let k = -1; k <= 1; k++) {
              Wd.projectiles.push({
                from: 'enemy',
                kind: 'fireball',
                x: e.x + e.facing * 48,
                z: e.z + k * 24,
                y: 54,
                vx: e.facing * 430,
                vz: k * 26,
                vy: 0,
                damage: 16,
                color: '#f97316',
                life: 1.25
              });
            }
            e.hitDealt = true;
          } else if (e.def.pounce || (e.def.boss && Math.random() < 0.45)) {
            e.state = 'charge';
            e.stateT = 0.52;
            e.vx = e.facing * e.def.speed * 2.15 * speedMult;
            if (e.def.dino || e.mutated) {
              e.vy = 320;
              if (R.Audio.panAt) R.Audio.panAt(e.x);
              R.Audio.roar();
            } else {
              R.Audio.dash();
            }
          } else if (e.def.ranged) {
            e.stateT = 0.42;
            if (R.Audio.panAt) R.Audio.panAt(e.x);
            if (e.def.spit) R.Audio.roar();
            else R.Audio.gun();
            Wd.projectiles.push({
              from: 'enemy',
              kind: e.def.spit ? 'acid' : 'ebullet',
              x: e.x + e.facing * 36,
              z: e.z,
              y: e.def.dino ? 48 : 54,
              vx: e.facing * (e.def.spit ? 380 : 520),
              vz: 0,
              vy: 0,
              damage: eDmg,
              color: e.def.spit ? '#84cc16' : '#fbbf24',
              life: 1.5
            });
            e.hitDealt = true;
          } else {
            e.stateT = 0.36;
            R.Audio.whoosh();
            if ((e.type === 'boss_rex' || e.type === 'boss_fessenden' || e.type === 'boss_apex') && (e.bossPhase === 2 || !e.mutated) && Math.random() < 0.55) {
              R.Audio.roar();
              for (let k = -1; k <= 1; k++) {
                Wd.projectiles.push({
                  from: 'enemy',
                  kind: 'laser',
                  x: e.x + e.facing * 56,
                  z: e.z + k * 28,
                  y: 66,
                  vx: e.facing * 540,
                  vz: k * 35,
                  vy: 0,
                  damage: 18,
                  color: e.type === 'boss_apex' ? '#38bdf8' : e.type === 'boss_fessenden' ? '#c084fc' : '#22d3ee',
                  life: 1.3
                });
              }
            }
          }
        }
        continue;
      }

      if (e.state === 'charge') {
        e.stateT -= dt;
        e.x += e.vx * dt;
        e.vx *= Math.pow(0.28, dt);
        if (!e.hitDealt && Math.abs(e.x - p.x) < e.def.reach * 0.85 && Math.abs(e.z - p.z) < Z_HIT_DEPTH + 4) {
          damagePlayer(eDmg, e.facing, true, e);
          e.hitDealt = true;
        }
        if (e.stateT <= 0 && e.y <= 0) {
          e.state = 'approach';
          e.postAttackT = 0.42;
          e.aiT = rand(0.6, 1.2) / speedMult;
        }
        continue;
      }

      if (e.state === 'attack') {
        e.stateT -= dt;
        if (!e.hitDealt && e.stateT < 0.22) {
          e.hitDealt = true;
          if (e.factionTarget && e.factionTarget.state !== 'dead') {
            if (Math.abs(e.factionTarget.x - e.x) < e.def.reach + 16 && Math.abs(e.factionTarget.z - e.z) < Z_HIT_DEPTH + 10) {
              damageEnemy(e.factionTarget, Math.round(eDmg * 1.2), e.facing * 180, 180, false, e.factionTarget.x, e.factionTarget.z - 48, { fromEnemy: true });
            }
          } else {
            const dx = p.x - e.x;
            const dz = Math.abs(p.z - e.z);
            const inFront = (e.facing > 0 && dx >= -16 && dx <= e.def.reach) || (e.facing < 0 && dx <= 16 && dx >= -e.def.reach);
            if (inFront && dz <= Z_HIT_DEPTH && p.y < 52) {
              damagePlayer(eDmg, e.facing, e.def.boss || e.type === 'brawler' || e.type === 'ankylo' || e.type === 'phalanx', e);
            }
          }
        }
        if (e.stateT <= 0) {
          e.state = 'approach';
          e.postAttackT = 0.36;
          e.aiT = rand(0.55, 1.25) / speedMult;
        }
        continue;
      }

      e.aiT -= dt * aggr;
      const alarmCar = !e.def.boss && Wd.props && Wd.props.find((pr) => pr.type === 'parkedCar' && pr.alarmT > 0 && Math.abs(pr.x - e.x) < 360);
      const tgt = alarmCar || e.factionTarget || p;
      const hasTokenSlot = e.def.boss || activeAttackers < maxAttackers;

      // Waiting enemies without an attack token flank/circle at safe spacing or briefly taunt!
      let desiredDist = alarmCar ? 64 : e.retreatT > 0 ? 285 : isFlyer ? 210 : e.def.ranged || e.def.medic ? 250 : e.def.reach * 0.78;
      let circleZOff = 0;
      if (!alarmCar && !e.def.boss && e.retreatT <= 0 && !hasTokenSlot) {
        desiredDist = Math.max(desiredDist, 165 + ((e.id || 0) % 3) * 26);
        circleZOff = Math.sin(Wd.time * 2.1 + (e.id || 0) * 1.7) * 34;
        if (e.waitTauntT <= 0 && Math.random() < 0.008 * dt * 60 && Math.abs(tgt.x - e.x) < 260) {
          e.waitTauntT = 0.72;
          popup(e.x, e.z - 104, e.def.dino ? 'SNARL!' : 'COME ON!', '#fbbf24', 1.45);
        }
      }

      const targetX = tgt.x + e.flankSide * desiredDist;
      const targetZ = clamp(tgt.z + e.flankZ + circleZOff, Z_MIN + 10, Z_MAX - 10);
      const dx = targetX - e.x;
      const dz = targetZ - e.z;
      const speedFactor = e.waitTauntT > 0 ? 0 : !hasTokenSlot && !e.def.boss ? 0.78 : 1.0;
      const moveX = Math.abs(dx) > 12 ? Math.sign(dx) * e.def.speed * speedMult * speedFactor : 0;
      const moveZ = Math.abs(dz) > 8 ? Math.sign(dz) * e.def.zSpeed * speedMult * speedFactor : 0;

      e.x += moveX * dt;
      e.z = clamp(e.z + moveZ * dt, Z_MIN + 8, Z_MAX - 8);
      e.facing = tgt.x >= e.x ? 1 : -1;
      e.anim += dt * (e.waitTauntT > 0 ? 6 : isFlyer ? 12 : moveX !== 0 || moveZ !== 0 ? 9.5 : 3.5);

      if (locked) e.x = clamp(e.x, Wd.camX - 24, Wd.camX + W + 24);

      const distX = Math.abs(tgt.x - e.x);
      const distZ = Math.abs(tgt.z - e.z);
      const attackRange = isFlyer ? 240 : e.def.reach + (e.def.pounce || e.def.flamer ? 95 : 10);
      if (!alarmCar && e.aiT <= 0 && e.retreatT <= 0 && e.waitTauntT <= 0 && distX <= attackRange && distZ <= Z_HIT_DEPTH + (isFlyer ? 16 : 0)) {
        if (e.def.boss || activeAttackers < maxAttackers) {
          e.state = 'telegraph';
          e.stateT = e.def.boss ? 0.36 / speedMult : 0.44 / Math.max(0.8, Math.min(1.25, aggr));
          if (!e.def.boss) {
            activeAttackers++;
            e.hasAttackToken = true;
            Wd.attackTokens.used = activeAttackers;
          }
        } else {
          // No token free: shift flank/lane smoothly instead of dogpiling
          e.flankZ = clamp((e.flankZ || 0) + (Math.random() < 0.5 ? -30 : 30), -48, 48);
          e.aiT = rand(0.32, 0.65);
        }
      } else if (e.aiT <= -1.2) {
        e.flankSide = Math.random() < 0.5 ? -1 : 1;
        e.flankZ = rand(-34, 34);
        e.aiT = rand(0.35, 0.85) / aggr;
      }
    }

    // v16.0.0 Anti-Stacking Separation Force: keep enemies clearly separated & readable
    const enList = Wd.enemies;
    for (let i = 0; i < enList.length; i++) {
      const a = enList[i];
      if (!a || a.state === 'dead' || a.state === 'knockdown' || a.def.dummy) continue;
      for (let j = i + 1; j < enList.length; j++) {
        const b = enList[j];
        if (!b || b.state === 'dead' || b.state === 'knockdown' || b.def.dummy) continue;
        const sepX = b.x - a.x;
        const sepZ = b.z - a.z;
        const minX = 48;
        const minZ = 24;
        if (Math.abs(sepX) < minX && Math.abs(sepZ) < minZ) {
          const pushX = (sepX >= 0 ? 1 : -1) * (minX - Math.abs(sepX)) * 3.2 * dt;
          const pushZ = (sepZ >= 0 ? 1 : -1) * (minZ - Math.abs(sepZ)) * 2.6 * dt;
          if (!a.def.boss) {
            a.x -= pushX * 0.5;
            a.z = clamp(a.z - pushZ * 0.5, Z_MIN + 8, Z_MAX - 8);
          }
          if (!b.def.boss) {
            b.x += pushX * 0.5;
            b.z = clamp(b.z + pushZ * 0.5, Z_MIN + 8, Z_MAX - 8);
          }
          if (locked) {
            a.x = clamp(a.x, Wd.camX - 24, Wd.camX + W + 24);
            b.x = clamp(b.x, Wd.camX - 24, Wd.camX + W + 24);
          }
        }
      }
    }

    compactInPlace(Wd.enemies, (e) => !(e.state === 'dead' && e.stateT <= 0));
  }

  /* ------------------------------------------------------------------------
     STAGE 2: 1953 TURBO CADILLAC HIGHWAY RAMPAGE
     ------------------------------------------------------------------------ */
  function updateCadillacStage(dt, input) {
    const Wd = R.World;
    const st = R.STAGES[Wd.stageIdx];
    const c = Wd.car;
    c.invuln = Math.max(0, c.invuln - dt);
    c.hurtT = Math.max(0, c.hurtT - dt);
    c.fireCd = Math.max(0, c.fireCd - dt);

    const boosting = c.boostT > 0;
    const scrollSpd = boosting ? 760 : 460;
    Wd.roadDist += scrollSpd * dt;
    addScore(scrollSpd * dt * 0.05);

    if (c.boostT > 0) {
      c.boostT -= dt;
      if (Math.random() < 0.85) burst(c.x - 68, c.z - c.y - 16, 2, ['#38bdf8', '#f97316', '#fde047'], 160, 0.22, 5, 0);
    } else {
      c.nitro = clamp(c.nitro + 16 * dt, 0, 100);
    }

    c.x = clamp(c.x + input.dx * 320 * dt, 120, W - 210);
    c.z = clamp(c.z + input.dz * 235 * dt, Z_MIN + 12, Z_MAX - 14);

    if (input.jumpPressed && c.y <= 0) {
      c.vy = 620;
      R.Audio.jump();
      dust(c.x, c.z, 10);
    }
    if (c.y > 0 || c.vy !== 0) {
      c.y += c.vy * dt;
      c.vy -= GRAVITY * dt;
      if (c.y <= 0) {
        c.y = 0;
        c.vy = 0;
        dust(c.x, c.z, 10);
        Wd.shake = Math.max(Wd.shake, 4);
      }
    }

    if ((input.specialPressed || input.dashPressed) && c.nitro >= 35 && c.boostT <= 0) {
      c.boostT = 1.45;
      c.nitro -= 35;
      c.invuln = Math.max(c.invuln, 1.5);
      R.Audio.engineRev();
      R.Audio.special();
      Wd.shake = Math.max(Wd.shake, 9);
      popup(c.x, c.z - 88, 'TURBO RAM!', '#22d3ee', 2.8);
    }

    if (input.attackPressed && c.fireCd <= 0) {
      c.fireCd = 0.2;
      if (R.Audio.panAt) R.Audio.panAt(c.x);
      R.Audio.gun();
      Wd.projectiles.push({
        from: 'player',
        kind: 'bullet',
        x: c.x + 68,
        z: c.z,
        y: c.y + 38,
        vx: 960,
        vz: 0,
        vy: 0,
        damage: 24,
        pierce: false,
        color: '#fde047',
        life: 0.9
      });
      burst(c.x + 74, c.z - c.y - 38, 5, ['#fde047', '#f97316'], 150, 0.12, 4, 0);
    }

    // Giant Chasing Highway T-Rex stalking behind the Cadillac!
    if (Wd.chaseRex) {
      const rx = Wd.chaseRex;
      rx.biteCd = Math.max(0, rx.biteCd - dt);
      const targetX = Wd.roadBoss ? -95 : boosting ? -38 : 64 + Math.sin(Wd.time * 2.2) * 16;
      rx.x = R.lerp(rx.x, targetX, clamp(dt * (boosting ? 4.2 : 1.4), 0, 1));
      rx.z = R.lerp(rx.z, c.z, clamp(dt * 3.0, 0, 1));
      if (!Wd.roadBoss && rx.biteCd <= 0 && c.x < rx.x + 115 && Math.abs(c.z - rx.z) < 44 && c.y < 38) {
        rx.biteCd = 1.65;
        R.Audio.roar();
        hurtCadillac(18);
        c.x = clamp(c.x + 85, 130, W - 210);
        popup(rx.x + 75, rx.z - 120, 'REX BITE!', '#ef4444', 2.4);
      }
    }

    if (!Wd.roadBoss && Wd.roadDist < st.bossAt) {
      Wd.roadSpawnT -= dt;
      if (Wd.roadSpawnT <= 0) {
        const roll = Math.random();
        const hz = rand(Z_MIN + 22, Z_MAX - 22);
        if (roll < 0.26) Wd.roadHazards.push({ type: 'biker', x: W + 90, z: hz, hp: 36, maxHp: 36, speed: 170, score: 500, flash: 0, t: 0 });
        else if (roll < 0.48) Wd.roadHazards.push({ type: 'raptor', x: W + 90, z: hz, hp: 44, maxHp: 44, speed: 240, score: 700, flash: 0, t: 0 });
        else if (roll < 0.66) Wd.roadHazards.push({ type: 'barricade', x: W + 80, z: hz, hp: 20, maxHp: 20, speed: scrollSpd, score: 250, flash: 0, t: 0 });
        else if (roll < 0.86) {
          // Highway Jump Ramp + Floating Golden Nitro Ring!
          Wd.roadHazards.push({ type: 'ramp', x: W + 90, z: hz, hp: 1, maxHp: 1, speed: scrollSpd, score: 300, flash: 0, t: 0 });
          Wd.roadHazards.push({ type: 'ring', x: W + 305, z: hz, y: 108, hp: 1, maxHp: 1, speed: scrollSpd, score: 1000, flash: 0, t: 0 });
        } else {
          Wd.roadHazards.push({ type: 'repair', x: W + 80, z: hz, hp: 1, maxHp: 1, speed: scrollSpd * 0.82, score: 400, flash: 0, t: 0 });
        }
        Wd.roadSpawnT = rand(0.62, 1.18);
      }
    }

    if (!Wd.roadBoss && Wd.roadDist >= st.bossAt) {
      Wd.bossActive = true;
      const bHp = Math.round(420 * getDiff().enemyHp);
      Wd.roadBoss = { name: 'WAR RIG MK-IV', x: W + 190, z: 410, hp: bHp, maxHp: bHp, flash: 0, t: 0, shootT: 1.4, entered: false };
      showBossDialogue('WAR RIG MK-IV', 'HIGHWAY BOSS', 'TIME TO FLATTEN THAT CADILLAC!', 'war_rig');
    }

    for (const h of Wd.roadHazards) {
      h.t += dt;
      h.flash = Math.max(0, h.flash - dt);
      const spd =
        h.type === 'barricade' || h.type === 'ramp' || h.type === 'ring'
          ? scrollSpd
          : h.type === 'repair'
            ? scrollSpd * 0.8
            : scrollSpd * 0.48 + h.speed * 0.4;
      h.x -= spd * dt;
      if (h.type === 'biker') h.z = clamp(h.z + Math.sin(h.t * 3.5) * 90 * dt, Z_MIN + 18, Z_MAX - 18);

      // Aerial Gold Nitro Ring!
      if (h.type === 'ring') {
        if (Math.abs(h.x - c.x) < 78 && Math.abs(h.z - c.z) < 42 && c.y > 42) {
          h.hp = 0;
          addScore(1000);
          addGold(40);
          c.nitro = clamp(c.nitro + 30, 0, 100);
          R.Audio.pickup();
          burst(h.x, h.z - h.y, 18, ['#fde047', '#ffffff', '#38bdf8'], 240, 0.38, 5, 60);
          popup(c.x, c.z - c.y - 68, 'GOLD RING +1000!', '#fde047', 2.4);
        }
        continue;
      }

      if (Math.abs(h.x - c.x) < 76 && Math.abs(h.z - c.z) < 34 && c.y < 36) {
        if (h.type === 'ramp') {
          c.vy = 780;
          c.nitro = clamp(c.nitro + 12, 0, 100);
          R.Audio.rampJump();
          Wd.shake = Math.max(Wd.shake, 5);
          dust(c.x, c.z, 12);
          popup(c.x, c.z - 88, 'AIRBORNE!!', '#fde047', 2.4);
          h.hp = 0;
        } else if (h.type === 'repair') {
          c.hp = clamp(c.hp + 30, 0, c.maxHp);
          c.nitro = clamp(c.nitro + 35, 0, 100);
          popup(c.x, c.z - 82, 'REPAIR +30 HP', '#4ade80', 2.2);
          R.Audio.heal();
          h.hp = 0;
        } else if (boosting || h.type === 'raptor' || h.type === 'biker') {
          if (h.type === 'barricade' && !boosting) {
            hurtCadillac(16);
          } else {
            R.Audio.smash();
            Wd.shake = Math.max(Wd.shake, 9);
            Wd.hitStop = 0.04;
            addScore(h.score);
            addGold(25);
            Wd.kos++;
            if (Wd.kos >= 10) unlockMedal('first10');
            popup(h.x, h.z - 64, 'ROADKILL! +' + h.score, '#fde047', 2.2);
            burst(h.x, h.z - 28, 22, ['#f97316', '#fde047', '#ef4444', '#94a3b8'], 320, 0.55, 5);
          }
          h.hp = 0;
        }
      }
    }

    if (Wd.roadBoss) {
      const b = Wd.roadBoss;
      b.t += dt;
      b.flash = Math.max(0, b.flash - dt);
      if (!b.entered) {
        b.x -= 220 * dt;
        if (b.x <= W - 150) {
          b.x = W - 150;
          b.entered = true;
        }
      } else {
        b.z = clamp(410 + Math.sin(b.t * 1.35) * 74, Z_MIN + 26, Z_MAX - 24);
        b.shootT -= dt;
        if (b.shootT <= 0) {
          R.Audio.boom();
          Wd.projectiles.push({
            from: 'enemy',
            kind: 'barrelBomb',
            x: b.x - 84,
            z: b.z + rand(-18, 18),
            y: 26,
            vx: -420,
            vz: 0,
            vy: 0,
            damage: 18,
            color: '#f97316',
            life: 2.6
          });
          b.shootT = b.hp < b.maxHp * 0.45 ? 0.82 : 1.25;
        }
        if (boosting && Math.abs(b.x - c.x) < 128 && Math.abs(b.z - c.z) < 42) {
          b.hp -= 55 * dt;
          b.flash = 0.1;
          Wd.shake = Math.max(Wd.shake, 8);
          if (Math.random() < 0.4) hitSpark(b.x - 65, b.z - 35, true);
        }
      }
      if (b.hp <= 0) {
        R.Audio.koSlowMo();
        Wd.koSlowMoT = 0.7;
        Wd.koBannerT = 1.4;
        unlockMedal('bosskill');
        if (getDiff().id === 'maniac') unlockMedal('maniac');
        Wd.shake = 18;
        burst(b.x, b.z - 42, 70, ['#f97316', '#fde047', '#ef4444', '#fff', '#475569'], 420, 1.1, 7);
        addScore(6500);
        addGold(220);
        popup(W / 2, 180, 'WAR RIG DESTROYED!', '#fde047', 3.4);
        Wd.roadBoss = null;
        Wd.player.hp = clamp(c.hp, 1, Wd.player.maxHp);
        completeStage();
      }
    }

    for (const pr of Wd.projectiles) {
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.z += (pr.vz || 0) * dt;
      if (pr.from === 'player') {
        for (const h of Wd.roadHazards) {
          if (h.hp <= 0 || h.type === 'repair' || h.type === 'ramp' || h.type === 'ring') continue;
          if (Math.abs(pr.x - h.x) < 44 && Math.abs(pr.z - h.z) < 30) {
            h.hp -= pr.damage;
            h.flash = 0.12;
            pr.life = 0;
            hitSpark(pr.x, pr.z - 34, h.hp <= 0);
            if (h.hp <= 0) {
              R.Audio.boom();
              addScore(h.score);
              addGold(20);
              Wd.kos++;
              if (Wd.kos >= 10) unlockMedal('first10');
              burst(h.x, h.z - 24, 18, ['#f97316', '#fde047', '#ef4444'], 260, 0.5, 5);
            }
            break;
          }
        }
        if (pr.life > 0 && Wd.roadBoss && Math.abs(pr.x - Wd.roadBoss.x) < 86 && Math.abs(pr.z - Wd.roadBoss.z) < 46) {
          Wd.roadBoss.hp -= pr.damage;
          Wd.roadBoss.flash = 0.1;
          pr.life = 0;
          hitSpark(pr.x, pr.z - 42, false);
          R.Audio.clang();
          addScore(40);
        }
      } else {
        if (Math.abs(pr.x - c.x) < 62 && Math.abs(pr.z - c.z) < 30 && c.y < 38) {
          pr.life = 0;
          if (boosting) {
            R.Audio.smash();
            burst(pr.x, pr.z - 25, 16, ['#f97316', '#fde047'], 240, 0.4, 5);
          } else {
            hurtCadillac(pr.damage);
          }
        }
      }
    }

    Wd.roadHazards = Wd.roadHazards.filter((h) => h.hp > 0 && h.x > -140);
    Wd.projectiles = Wd.projectiles.filter((pr) => pr.life > 0 && pr.x > -80 && pr.x < W + 120);
  }

  function hurtCadillac(dmg) {
    const Wd = R.World;
    const c = Wd.car;
    if (c.invuln > 0) return;
    const scaled = Math.max(4, Math.round(dmg * getDiff().enemyDmg));
    c.hp -= scaled;
    c.invuln = 1.05;
    c.hurtT = 0.35;
    Wd.shake = Math.max(Wd.shake, 10);
    Wd.flash = 0.25;
    R.Audio.hurt();
    popup(c.x, c.z - 84, '-' + scaled, '#f87171', 2.2);
    if (c.hp <= 0) {
      Wd.lives--;
      if (Wd.lives <= 0) {
        c.hp = 0;
        triggerGameOver();
      } else {
        c.hp = c.maxHp;
        c.invuln = 2.2;
        popup(c.x, c.z - 110, 'LIVES x' + Wd.lives, '#fbbf24', 2.8);
      }
    }
  }

  /* ------------------------------------------------------------------------
     PROJECTILES, THROWN PROPS, GEYSERS, PICKUPS, WAVES & CAMERA
     ------------------------------------------------------------------------ */
  function updateProjectilesAndPickups(dt) {
    const Wd = R.World;
    const p = Wd.player;

    for (const g of Wd.geysers) {
      g.t += dt;
      g.hitCd = Math.max(0, g.hitCd - dt);
      if (Math.random() < 0.7) burst(g.x + rand(-8, 8), g.z - rand(20, 120), 2, ['#38bdf8', '#bae6fd', '#ffffff'], 140, 0.3, 4, 340);
      if (g.hitCd <= 0) {
        for (const e of Wd.enemies) {
          if (e.state === 'dead' || e.state === 'down') continue;
          if (Math.abs(e.x - g.x) < 52 && Math.abs(e.z - g.z) < 38) {
            damageEnemy(e, 16, (e.x >= g.x ? 1 : -1) * 260, 290, true, e.x, e.z - 48);
            g.hitCd = 0.45;
          }
        }
      }
    }
    Wd.geysers = Wd.geysers.filter((g) => g.t < g.life);

    for (const pk of Wd.pickups) {
      pk.t += dt;
      pk.life -= dt;
      if (pk.noPickupT > 0) pk.noPickupT = Math.max(0, pk.noPickupT - dt);
      if (pk.y > 0 || pk.vy !== 0) {
        pk.x += pk.vx * dt;
        pk.y += pk.vy * dt;
        pk.vy -= GRAVITY * dt;
        if (pk.y <= 0) {
          pk.y = 0;
          pk.vy = Math.abs(pk.vy) > 120 ? Math.abs(pk.vy) * 0.35 : 0;
          pk.vx *= 0.5;
        }
      }
    }
    Wd.pickups = Wd.pickups.filter((pk) => pk.life > 0);

    for (const pr of Wd.projectiles) {
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.z += (pr.vz || 0) * dt;

      if (pr.kind === 'thrownProp') {
        pr.y += pr.vy * dt;
        pr.vy -= GRAVITY * 0.78 * dt;
        let smashed = pr.y <= 0;
        for (const e of Wd.enemies) {
          if (e.state === 'dead') continue;
          if (Math.abs(pr.x - e.x) < 52 && Math.abs(pr.z - e.z) < 42) {
            damageEnemy(e, pr.damage, Math.sign(pr.vx) * 340, 340, true, e.x, e.z - 52, { styleTag: 'prop' });
            smashed = true;
          }
        }
        if (Wd.bonusCar && !Wd.bonusCar.wrecked && Math.abs(pr.x - Wd.bonusCar.x) < 92 && Math.abs(pr.z - Wd.bonusCar.z) < 56) {
          damageBonusCar(pr.damage, pr.x);
          smashed = true;
        }
        if (smashed) {
          pr.life = 0;
          R.Audio.smash();
          setShake(9);
          burst(pr.x, pr.z - 22, 26, pr.propType === 'crate' ? ['#92400e', '#d97706', '#fef3c7'] : ['#b91c1c', '#f97316', '#cbd5e1'], 300, 0.65, 6);
          spawnPickup(pr.x, pr.z, pr.drop);
        }
        continue;
      }

      if (pr.kind === 'thrownWeapon') {
        pr.rot = (pr.rot || 0) + dt * 18;
        pr.y += pr.vy * dt;
        pr.vy -= GRAVITY * 0.45 * dt;
        if (pr.y <= 8) {
          pr.y = 8;
          pr.vy = Math.abs(pr.vy) * 0.35;
          pr.vx *= 0.6;
        }
        for (const t of Wd.bonusTargets) {
          if (!t.dead && Math.abs(pr.x - t.x) < 44 && Math.abs(pr.z - t.z) < 38) hitBonusTarget(t, pr.x);
        }
        if (Wd.bonusCar && !Wd.bonusCar.wrecked && Math.abs(pr.x - Wd.bonusCar.x) < 88 && Math.abs(pr.z - Wd.bonusCar.z) < 52) {
          damageBonusCar(pr.damage, pr.x);
          pr.life = 0;
          continue;
        }
        for (const e of Wd.enemies) {
          if (e.state === 'dead') continue;
          if (Math.abs(pr.x - e.x) < 46 && Math.abs(pr.z - e.z) < Z_HIT_DEPTH + 6) {
            damageEnemy(e, pr.damage, Math.sign(pr.vx) * 320, 340, true, pr.x, pr.z - pr.y, { forceCrit: true, styleTag: 'wthrow' });
            R.Audio.clang();
            pr.pierceCount = (pr.pierceCount || 1) - 1;
            if (pr.pierceCount <= 0) {
              pr.life = 0;
              break;
            }
          }
        }
        continue;
      }

      if (pr.kind === 'grenade') {
        pr.fuse -= dt;
        pr.y += pr.vy * dt;
        pr.vy -= GRAVITY * 0.8 * dt;
        if (pr.y <= 0) {
          pr.y = 0;
          if (Math.abs(pr.vy) > 90) {
            pr.vy = Math.abs(pr.vy) * 0.45;
            pr.vx *= 0.65;
            R.Audio.clang();
          } else {
            pr.vy = 0;
            pr.vx *= Math.pow(0.08, dt);
          }
        }
        let detonate = pr.fuse <= 0;
        if (pr.from === 'player') {
          for (const e of Wd.enemies) {
            if (e.state === 'dead') continue;
            if (Math.abs(pr.x - e.x) < 42 && Math.abs(pr.z - e.z) < 34) {
              detonate = true;
              break;
            }
          }
        }
        if (detonate) {
          pr.life = 0;
          explodeArea(pr.x, pr.z, 138, pr.damage, pr.from === 'player' ? 'RETURN TO SENDER!' : 'GRENADE!', pr.from === 'enemy');
        }
        continue;
      }

      if (pr.kind === 'rocket') {
        if (Math.random() < 0.85) burst(pr.x - Math.sign(pr.vx) * 14, pr.z - pr.y, 2, ['#cbd5e1', '#f97316', '#fde047'], 80, 0.25, 5, -20);
        let hit = pr.life <= 0;
        if (Wd.bonusCar && !Wd.bonusCar.wrecked && Math.abs(pr.x - Wd.bonusCar.x) < 88 && Math.abs(pr.z - Wd.bonusCar.z) < 52) hit = true;
        for (const t of Wd.bonusTargets) {
          if (!t.dead && Math.abs(pr.x - t.x) < 42 && Math.abs(pr.z - t.z) < 36) hit = true;
        }
        for (const e of Wd.enemies) {
          if (e.state === 'dead') continue;
          if (Math.abs(pr.x - e.x) < 48 && Math.abs(pr.z - e.z) < Z_HIT_DEPTH + 10) {
            hit = true;
            break;
          }
        }
        if (hit) {
          pr.life = 0;
          explodeArea(pr.x, pr.z, 175, pr.damage, 'KABOOM!');
        }
        continue;
      }

      if (pr.kind === 'dynamite' || pr.kind === 'cryo') {
        pr.y += pr.vy * dt;
        pr.vy -= GRAVITY * 0.72 * dt;
        if (pr.y <= 0) {
          pr.y = 0;
          pr.life = 0;
          if (pr.kind === 'cryo') {
            R.Audio.freezeShatter();
            setShake(10);
            burst(pr.x, pr.z - 22, 34, ['#67e8f9', '#22d3ee', '#e0f2fe', '#ffffff'], 310, 0.55, 6, 120);
            popup(pr.x, pr.z - 95, 'CRYO NOVA!!', '#67e8f9', 2.4);
            for (const e of Wd.enemies) {
              if (e.state !== 'dead' && Math.abs(e.x - pr.x) < 155 && Math.abs(e.z - pr.z) < 76) {
                damageEnemy(e, pr.damage, (e.x >= pr.x ? 1 : -1) * 140, 220, false, e.x, e.z - 45, { elem: 'freeze', styleTag: 'cryo' });
              }
            }
          } else {
            explodeArea(pr.x, pr.z, 155, pr.damage, 'KABOOM!');
            for (const e of Wd.enemies) {
              if (e.state !== 'dead' && Math.abs(e.x - pr.x) < 155 && Math.abs(e.z - pr.z) < 76) {
                applyStatusToEnemy(e, 'burn');
              }
            }
          }
        }
        continue;
      }

      if (pr.from === 'player') {
        for (const t of Wd.bonusTargets) {
          if (!t.dead && Math.abs(pr.x - t.x) < 38 && Math.abs(pr.z - t.z) < 40 && Math.abs((pr.y || 52) - t.y) < 62) {
            hitBonusTarget(t, pr.x);
            if (!pr.pierce) {
              pr.life = 0;
              break;
            }
          }
        }
        if (pr.life <= 0) continue;

        if (Wd.bonusCar && !Wd.bonusCar.wrecked && Math.abs(pr.x - Wd.bonusCar.x) < 88 && Math.abs(pr.z - Wd.bonusCar.z) < 52) {
          damageBonusCar(pr.damage, pr.x);
          pr.life = 0;
          continue;
        }
        for (const e of Wd.enemies) {
          if (e.state === 'dead' || (e.state === 'down' && e.y <= 14)) continue;
          if (Math.abs(pr.x - e.x) < 42 && Math.abs(pr.z - e.z) < Z_HIT_DEPTH + 4 && Math.abs((pr.y || 52) - (e.y + 42)) < 75) {
            if (isShieldBlocked(e, pr.x - Math.sign(pr.vx) * 24, pr.kind === 'flame')) {
              blockShieldHit(e, pr.x, pr.z - 52);
              pr.life = 0;
              break;
            }
            damageEnemy(e, pr.damage, Math.sign(pr.vx) * (pr.knockdown ? 240 : 65), pr.knockdown ? 260 : 0, !!pr.knockdown, pr.x, pr.z - e.y - 52, {
              elem: pr.elem || (pr.kind === 'flame' ? 'burn' : null),
              styleTag: pr.kind
            });
            if (!pr.pierce) {
              pr.life = 0;
              break;
            }
          }
        }
      } else {
        if (Math.abs(pr.x - p.x) < 38 && Math.abs(pr.z - p.z) < Z_HIT_DEPTH && p.y < 58) {
          // #19 PERFECT-BLOCK PROJECTILE REFLECT BACK AT SHOOTER!
          const parryWin = R.CharmLoadout && R.CharmLoadout.has('bulwark') ? 0.34 : 0.26;
          if (p.blocking && p.guardBreakT <= 0 && Wd.time - p.blockStartT <= parryWin) {
            pr.from = 'player';
            pr.vx = -pr.vx * 1.45;
            pr.damage = Math.round((pr.damage || 16) * 2.0);
            pr.color = '#22d3ee';
            pr.life = 1.4;
            p.rage = clamp(p.rage + 18, 0, 100);
            Wd.parrySlowT = 0.25;
            R.Audio.reflect();
            unlockMedal('reflect_king');
            addStyle(35, 'reflect');
            addScore(600);
            hitSpark(pr.x, pr.z - 48, true);
            popup(p.x, p.z - 126, 'PROJECTILE REFLECT!!', '#22d3ee', 2.2, 'ko', 4);
            continue;
          }
          pr.life = 0;
          const elem = pr.kind === 'acid' ? 'poison' : pr.kind === 'fireball' ? 'burn' : null;
          damagePlayer(pr.damage, Math.sign(pr.vx), pr.kind === 'laser' || pr.kind === 'fireball', pr.owner, elem);
        }
      }
    }

    Wd.projectiles = Wd.projectiles.filter((pr) => pr.life > 0 && pr.x > Wd.camX - 120 && pr.x < Wd.camX + W + 120);

    // #26 & v15.0 Tick Bubbling Acid Pools on ground (enemy acid hurts player; player Dilo acid hurts enemies!)
    if (Wd.acidPools && Wd.acidPools.length > 0) {
      for (const ap of Wd.acidPools) {
        ap.t += dt;
        ap.hitCd = Math.max(0, (ap.hitCd || 0) - dt);
        if (ap.from === 'player') {
          if (ap.hitCd <= 0) {
            let hitAny = false;
            for (const e of Wd.enemies) {
              if (e.state !== 'dead' && e.y <= 10 && Math.abs(e.x - ap.x) < ap.r + 14 && Math.abs(e.z - ap.z) < ap.r * 0.6) {
                damageEnemy(e, 14, (e.x >= ap.x ? 1 : -1) * 70, 0, false, e.x, e.z - 32, { elem: 'poison', styleTag: 'mount' });
                hitAny = true;
              }
            }
            if (hitAny) ap.hitCd = 0.65;
          }
        } else if (p && p.y <= 8 && ap.hitCd <= 0 && Math.abs(p.x - ap.x) < ap.r && Math.abs(p.z - ap.z) < ap.r * 0.55) {
          ap.hitCd = 0.75;
          damagePlayer(8, p.x >= ap.x ? 1 : -1, false, null, 'poison');
        }
      }
      Wd.acidPools = Wd.acidPools.filter((ap) => ap.t < ap.life);
    }
  }

  function updateStageTraps(dt) {
    const Wd = R.World;
    const p = Wd.player;

    // Stage 5 Lava Geyser Vents
    for (const tr of Wd.traps) {
      if (tr.type !== 'lavaVent') continue;
      tr.timer = (tr.timer + dt) % 5.2;
      tr.hitCd = Math.max(0, tr.hitCd - dt);
      const erupting = tr.timer >= 4.0;
      if (erupting) {
        if (Math.random() < 0.65) {
          burst(tr.x + rand(-18, 18), tr.z - rand(10, 96), 2, ['#ef4444', '#f97316', '#fde047'], 160, 0.3, 5, -140);
        }
        if (tr.hitCd <= 0) {
          let hit = false;
          if (p && p.y < 32 && Math.abs(p.x - tr.x) < 42 && Math.abs(p.z - tr.z) < 28) {
            damagePlayer(14, p.x >= tr.x ? 1 : -1, true);
            hit = true;
          }
          for (const e of Wd.enemies) {
            if (e.state === 'dead' || e.y > 32) continue;
            if (Math.abs(e.x - tr.x) < 44 && Math.abs(e.z - tr.z) < 28) {
              damageEnemy(e, 24, (e.x >= tr.x ? 1 : -1) * 180, 340, true, e.x, e.z - 42, { styleTag: 'trap' });
              hit = true;
            }
          }
          if (hit) tr.hitCd = 0.55;
        }
      }
    }

    // Stage 3 Subway Express Overhead Low Tunnel Girder Warning!
    const ts = Wd.tunnelSign;
    if (ts) {
      if (ts.warnT > 0) {
        ts.warnT -= dt;
        if (ts.warnT <= 0) {
          ts.sweepT = 0.62;
          ts.hitDone = false;
          R.Audio.tunnelWhoosh();
          setShake(10);
        }
      } else if (ts.sweepT > 0) {
        ts.sweepT -= dt;
        if (!ts.hitDone && ts.sweepT < 0.36) {
          ts.hitDone = true;
          if (p && p.z < 405 && p.y < 14) {
            damagePlayer(18, -1, true);
            popup(p.x, p.z - 115, 'TUNNEL HIT!', '#ef4444', 2.4);
          }
          for (const e of Wd.enemies) {
            if (e.state === 'dead' || e.def.boss) continue;
            if (e.z < 405) {
              damageEnemy(e, 30, -260, 260, true, e.x, e.z - 55, { styleTag: 'trap' });
            }
          }
        }
        if (ts.sweepT <= 0) ts.cd = 9.0;
      } else {
        ts.cd -= dt;
        if (ts.cd <= 0) {
          ts.warnT = 1.75;
          R.Audio.trainHorn();
        }
      }
    }
  }

  function updateBonusTargetStage(dt, input) {
    const Wd = R.World;
    updatePlayerBrawler(dt, input);
    updateProjectilesAndPickups(dt);

    Wd.bonusSpawnT -= dt;
    if (Wd.bonusSpawnT <= 0 && Wd.bonusTargets.length < 7) {
      const fromRight = Math.random() < 0.55;
      const isGold = Math.random() < 0.25;
      Wd.bonusTargets.push({
        id: Math.random() * 1000,
        x: fromRight ? W + 30 : -30,
        z: rand(Z_MIN + 20, Z_MAX - 20),
        y: rand(14, 72),
        vx: (fromRight ? -1 : 1) * rand(135, isGold ? 270 : 210),
        gold: isGold,
        dead: false
      });
      Wd.bonusSpawnT = 0.68;
    }

    for (const t of Wd.bonusTargets) {
      t.x += t.vx * dt;
    }
    Wd.bonusTargets = Wd.bonusTargets.filter((t) => !t.dead && t.x > -70 && t.x < W + 70);

    Wd.bonusTimer -= dt;
    if (Wd.bonusTimer <= 0) {
      Wd.bonusTimer = 0;
      const success = Wd.bonusHits >= 15;
      const bonus = Wd.bonusHits * 300 + (success ? 3500 : 0);
      addScore(bonus);
      addGold(success ? 180 : Wd.bonusHits * 8);
      if (success) Wd.lives++;
      Wd.bonusResult = { success, bonus, hits: Wd.bonusHits, extraLife: success };
      completeStage();
    }
  }

  /* ------------------------------------------------------------------------
     #24 RESCUE FLEEING CIVILIANS
     ------------------------------------------------------------------------ */
  function updateCivilians(dt) {
    const Wd = R.World;
    const p = Wd.player;
    if (!p || !Wd.civilians || Wd.civilians.length === 0) return;
    for (const c of Wd.civilians) {
      if (c.rescued) continue;
      c.anim += dt * 7;
      c.shoutT -= dt;
      if (c.shoutT <= 0 && Math.abs(c.x - p.x) < 420) {
        c.shoutT = 3.2;
        popup(c.x, c.z - 86, 'HELP ME!!', '#7dd3fc', 1.55);
      }
      if (Math.abs(c.x - p.x) < 58 && Math.abs(c.z - p.z) < 44) {
        c.rescued = true;
        R.Audio.rescue();
        unlockMedal('civilian_hero');
        addScore(1000);
        addGold(65, c.x, c.z - 55);
        Wd.lifeShards = (Wd.lifeShards || 0) + 1;
        if (Wd.lifeShards >= 3) {
          Wd.lifeShards = 0;
          Wd.lives++;
          popup(c.x, c.z - 122, '3 SHARDS = +1UP!!', '#4ade80', 2.6);
        } else {
          popup(c.x, c.z - 114, 'RESCUED! SHARD ' + Wd.lifeShards + '/3', '#4ade80', 2.2);
        }
        burst(c.x, c.z - 38, 18, ['#4ade80', '#fde047', '#ffffff'], 210, 0.45, 4.5, 90);
      }
    }
    Wd.civilians = Wd.civilians.filter((c) => !c.rescued);
  }

  /* ------------------------------------------------------------------------
     #23 STAGE 3B: MOUNTED RAPTOR CHASE STAGE (Race-Fight vs Rival Riders!)
     ------------------------------------------------------------------------ */
  function updateRaptorChaseStage(dt, input) {
    const Wd = R.World;
    const rc = Wd.raptorChase;
    const p = Wd.player;
    if (!rc || !p) return;

    rc.boostT = Math.max(0, rc.boostT - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.flash = Math.max(0, p.flash - dt);

    const spd = rc.speed * (rc.boostT > 0 ? 1.45 : 1.0);
    rc.dist += spd * dt;
    Wd.trainScroll += spd * dt;
    p.anim += dt * 16;

    // Steer Raptor X/Z & Jump over logs/spikes
    p.x = clamp(p.x + input.dx * 280 * dt, 90, W - 180);
    p.z = clamp(p.z + input.dz * 220 * dt, Z_MIN + 10, Z_MAX - 10);
    p.facing = 1;
    if (input.jumpPressed && p.y <= 0) {
      p.vy = 690;
      R.Audio.jump();
      dust(p.x, p.z, 8);
    }
    if (p.y > 0 || p.vy > 0) {
      p.y += p.vy * dt;
      p.vy -= GRAVITY * dt;
      if (p.y <= 0) {
        p.y = 0;
        p.vy = 0;
        dust(p.x, p.z, 6);
      }
    }

    // Bite / Slash Rival Riders & Boost with Special/Dash
    if ((input.specialPressed || input.dashPressed) && rc.boostT <= 0) {
      rc.boostT = 1.6;
      R.Audio.roar();
      setShake(6);
      popup(p.x, p.z - 122, 'RAPTOR SPRINT!!', '#4ade80', 2.2);
    }
    if (input.attackPressed || input.heavyPressed) {
      R.Audio.slash();
      spawnSlash(p.x + 56, p.z - p.y - 48, 1, 68, '#4ade80');
      for (const r of rc.riders) {
        if (!r.dead && Math.abs(r.x - p.x) < 118 && Math.abs(r.z - p.z) < 48) {
          r.hp -= 35;
          r.flash = 0.14;
          hitSpark(r.x, r.z - 46, true);
          R.Audio.punch(true);
          if (r.hp <= 0) {
            r.dead = true;
            addScore(900);
            addGold(55, r.x, r.z - 60);
            popup(r.x, r.z - 100, 'RIDER KO! +900', '#fde047', 2.1);
            burst(r.x, r.z - 42, 22, ['#4ade80', '#f97316', '#fde047'], 280, 0.5, 5);
          }
        }
      }
      if (rc.boss && rc.boss.hp > 0 && Math.abs(rc.boss.x - p.x) < 135 && Math.abs(rc.boss.z - p.z) < 54) {
        rc.boss.hp -= 38;
        rc.boss.flash = 0.14;
        hitSpark(rc.boss.x, rc.boss.z - 52, true);
        R.Audio.punch(true);
        setShake(6);
        if (rc.boss.hp <= 0) {
          R.Audio.koSlowMo();
          unlockMedal('raptor_chase');
          addScore(4500);
          popup(rc.boss.x, rc.boss.z - 115, 'ALPHA RIDER KO!!', '#fde047', 3.0);
          completeStage();
          return;
        }
      }
    }

    // Spawn obstacles, meat pickups, and rival riders
    rc.spawnT -= dt;
    if (rc.spawnT <= 0 && !rc.boss) {
      rc.spawnT = rand(0.75, 1.25);
      const roll = Math.random();
      if (roll < 0.45) {
        rc.obstacles.push({
          kind: Math.random() < 0.35 ? 'meat' : 'log',
          x: W + 80,
          z: rand(Z_MIN + 20, Z_MAX - 16),
          hit: false
        });
      } else {
        rc.riders.push({
          x: W + 70,
          z: clamp(p.z + rand(-65, 65), Z_MIN + 16, Z_MAX - 16),
          hp: 65,
          maxHp: 65,
          flash: 0,
          dead: false,
          anim: 0
        });
      }
    }

    // Spawn Alpha Rider Boss near finish!
    if (rc.dist >= rc.goal * 0.78 && !rc.boss) {
      rc.boss = {
        name: 'ALPHA RAPTOR RIDER',
        x: W - 150,
        z: 410,
        hp: 260,
        maxHp: 260,
        flash: 0,
        anim: 0,
        dashCd: 2.2
      };
      R.Audio.roar();
      popup(W / 2, 150, 'ALPHA RAPTOR RIDER APPROACHING!!', '#ef4444', 2.8);
    }

    for (const ob of rc.obstacles) {
      ob.x -= spd * dt;
      if (!ob.hit && Math.abs(ob.x - p.x) < 48 && Math.abs(ob.z - p.z) < 32) {
        if (ob.kind === 'meat') {
          ob.hit = true;
          p.hp = clamp(p.hp + 22, 1, p.maxHp);
          rc.boostT = 1.4;
          R.Audio.heal();
          addScore(400);
          popup(p.x, p.z - 108, 'DINO STEAK +SPEED!', '#4ade80', 2.0);
        } else if (p.y < 36) {
          ob.hit = true;
          if (rc.boostT > 0) {
            R.Audio.smash();
            addScore(300);
            popup(ob.x, ob.z - 75, 'SMASHED!', '#fde047', 1.8);
          } else if (p.invuln <= 0) {
            p.invuln = 0.9;
            p.flash = 0.25;
            p.hp = Math.max(1, p.hp - 14);
            setShake(8);
            R.Audio.hurt();
            popup(p.x, p.z - 104, 'TRIPPED! JUMP LOGS!', '#f87171', 2.0);
          }
        }
      }
    }
    rc.obstacles = rc.obstacles.filter((ob) => !ob.hit && ob.x > -100);

    for (const r of rc.riders) {
      r.flash = Math.max(0, r.flash - dt);
      r.anim += dt * 15;
      r.x -= (spd * 0.42) * dt;
      r.z = R.lerp(r.z, p.z, clamp(dt * 1.4, 0, 1));
      if (!r.dead && Math.abs(r.x - p.x) < 44 && Math.abs(r.z - p.z) < 28 && p.y < 32 && p.invuln <= 0) {
        p.invuln = 0.85;
        p.flash = 0.22;
        p.hp = Math.max(1, p.hp - 12);
        R.Audio.hurt();
        setShake(7);
        popup(p.x, p.z - 102, '-12 RAMMED!', '#f87171', 1.9);
      }
    }
    rc.riders = rc.riders.filter((r) => !r.dead && r.x > -120);

    if (rc.boss && rc.boss.hp > 0) {
      const b = rc.boss;
      b.flash = Math.max(0, b.flash - dt);
      b.anim += dt * 16;
      b.z = R.lerp(b.z, p.z, clamp(dt * 2.2, 0, 1));
      b.x = clamp(W - 180 + Math.sin(Wd.time * 2.4) * 110, p.x + 70, W - 90);
      b.dashCd -= dt;
      if (b.dashCd <= 0) {
        b.dashCd = 2.4;
        rc.obstacles.push({ kind: 'log', x: b.x - 40, z: b.z, hit: false });
        R.Audio.throwMove();
      }
    }

    if (rc.dist >= rc.goal && !rc.boss) {
      unlockMedal('raptor_chase');
      completeStage();
    }
  }

  /* ------------------------------------------------------------------------
     #45 LIVE PLAYABLE ATTRACT-MODE FIGHT BEHIND TITLE SCREEN!
     ------------------------------------------------------------------------ */
  function updateAttractFight(dt) {
    const Wd = R.World;
    if (!Wd.attract) {
      Wd.attract = {
        hero: { x: 240, z: 420, facing: 1, anim: 0, state: 'walk', attackT: 0 },
        foes: [
          { type: 'raptor', x: 640, z: 405, facing: -1, anim: 0, flash: 0, vx: 0 },
          { type: 'punk', x: 760, z: 445, facing: -1, anim: 2, flash: 0, vx: 0 }
        ],
        sparks: []
      };
    }
    const at = Wd.attract;
    const h = at.hero;
    h.anim += dt * 10;
    h.attackT = Math.max(0, h.attackT - dt);
    const target = at.foes[0];
    if (target) {
      const dx = target.x - h.x;
      h.facing = dx >= 0 ? 1 : -1;
      if (Math.abs(dx) > 74) {
        h.x += Math.sign(dx) * 165 * dt;
        h.state = 'walk';
      } else {
        h.state = 'attack';
        if (h.attackT <= 0) {
          h.attackT = 0.55;
          target.flash = 0.16;
          target.vx = h.facing * 260;
          at.sparks.push({ x: target.x, y: target.z - 52, t: 0, life: 0.28 });
        }
      }
    }
    for (const f of at.foes) {
      f.anim += dt * 9;
      f.flash = Math.max(0, f.flash - dt);
      f.x += f.vx * dt;
      f.vx *= Math.pow(0.04, dt);
      if (Math.abs(f.vx) < 20) {
        const dx = h.x - f.x;
        f.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) > 78) f.x += Math.sign(dx) * 95 * dt;
      }
      if (f.x < 90 || f.x > W - 90) {
        f.x = f.x < 90 ? W - 120 : 120;
        f.vx = 0;
      }
    }
    for (const sp of at.sparks) sp.t += dt;
    at.sparks = at.sparks.filter((sp) => sp.t < sp.life);
  }

  function updateWavesAndCamera(dt) {
    const Wd = R.World;
    const st = R.STAGES[Wd.stageIdx];
    const p = Wd.player;

    // #44 Palette / Day-Cycle Shift across waves in EVERY brawler stage!
    Wd.dayProgress = clamp(Wd.camX / Math.max(1, st.length - W), 0, 1);

    // #20 Branching Route Mid-Stage Fork Detection!
    if (Wd.branchPrompt && !Wd.branchPrompt.triggered && !Wd.activeZone && p.x >= Wd.branchPrompt.x) {
      Wd.branchPrompt.triggered = true;
      const upper = p.z < (Z_MIN + Z_MAX) * 0.5;
      Wd.branchChosen = upper ? 'upper' : 'lower';
      R.Audio.confirm();
      if (upper) {
        popup(p.x, p.z - 125, 'UPPER ROUTE: ' + Wd.branchPrompt.labels.upper, '#fde047', 2.2);
        spawnPickup(p.x + 85, Z_MIN + 35, { kind: 'item', id: 'gold' });
      } else {
        popup(p.x, p.z - 125, 'LOWER ROUTE: ' + Wd.branchPrompt.labels.lower, '#4ade80', 2.2);
        spawnPickup(p.x + 85, Z_MAX - 35, { kind: 'item', id: 'bbq' });
      }
    }

    if (Wd.secretPortal) Wd.secretPortal.t += dt;

    if (!Wd.activeZone) {
      Wd.elevatorActive = false;
      for (const z of Wd.stageZones || []) {
        if (!z.triggered && p.x >= z.triggerX) {
          z.triggered = true;
          Wd.activeZone = z;
          const chosenList = z.branchSpawns && Wd.branchChosen && z.branchSpawns[Wd.branchChosen] ? z.branchSpawns[Wd.branchChosen] : z.spawns;
          const q = chosenList.map((s) => Object.assign({}, s));
          const diffNow = getDiff();
          if (diffNow && !z.boss && !z.midBoss && q.length >= 3) {
            if ((diffNow.spawnMult || 1) < 0.92 && q.length >= 4) {
              // Easy: remove 1 non-boss extra mob from dense waves
              const trimIdx = q.findIndex((s) => !(R.ENEMY_TYPES[s.type] && R.ENEMY_TYPES[s.type].boss));
              if (trimIdx >= 0) q.splice(trimIdx, 1);
            } else if ((diffNow.spawnMult || 1) >= 1.12 && q.length <= 6) {
              // Hard / Arcade: add 1 extra flanker scaled safely with slight delay
              const sample = q.find((s) => !(R.ENEMY_TYPES[s.type] && R.ENEMY_TYPES[s.type].boss)) || q[0];
              if (sample) {
                q.push(Object.assign({}, sample, { side: sample.side === 'left' ? 'right' : 'left', delay: (sample.delay || 0.6) + 0.95 }));
              }
            }
          }
          Wd.zoneQueue = q;
          if (z.elevator) {
            Wd.elevatorActive = true;
            popup(Wd.camX + W / 2, 138, 'CARGO ELEVATOR ASCENDING!!', '#38bdf8', 2.8);
          }
          if (z.midBoss) {
            popup(Wd.camX + W / 2, 168, 'MID-BOSS AMBUSH!!', '#f97316', 2.9);
            R.Audio.goArrow();
          }
          if (z.boss) {
            Wd.bossActive = true;
            const bossSpawn = chosenList.find((s) => R.ENEMY_TYPES[s.type] && R.ENEMY_TYPES[s.type].boss);
            if (bossSpawn) {
              const def = R.ENEMY_TYPES[bossSpawn.type];
              showBossDialogue(def.name, def.role, def.quote || 'FACE ME IF YOU DARE!', bossSpawn.type);
            } else {
              R.Audio.playMusic('boss');
            }
          }
          break;
        }
      }
    }

    if (Wd.activeZone) {
      if (Wd.elevatorActive) Wd.elevatorScroll += 260 * dt;
      for (let i = Wd.zoneQueue.length - 1; i >= 0; i--) {
        const s = Wd.zoneQueue[i];
        s.delay -= dt;
        if (s.delay <= 0) {
          const sx = s.side === 'left' ? Wd.camX - 55 : Wd.camX + W + 55;
          const enemy = createEnemy(s.type, sx, s.z, s.nemesis ? 1.35 : 1.0, s.nemesis ? 'gold' : null);
          // #14 Promoted Nemesis Bounty Ambush!
          if (s.nemesis) {
            enemy.isNemesis = true;
            enemy.nemesisName = s.nemesis.name;
            enemy.nemesisBounty = s.nemesis;
            showTacticalTip('nemesis');
            R.Audio.bountyAlarm();
            popup(Wd.camX + W / 2, 152, 'NEMESIS: ' + s.nemesis.name + '!', '#ef4444', 2.2, 'ko', 4);
          }
          if (enemy.def.boss) Wd.bossRef = enemy;
          Wd.enemies.push(enemy);
          if (enemy.def.dino) R.Audio.roar();
          Wd.zoneQueue.splice(i, 1);
        }
      }

      // #17 Timed 20s Bounty Hunter Assassin random mid-stage ambush!
      if (!Wd.bountySpawned && !Wd.activeZone.boss && Wd.zonesCleared === 1 && Wd.zoneQueue.length === 0 && Wd.enemies.length <= 2 && Math.random() < 0.008) {
        Wd.bountySpawned = true;
        const bh = createEnemy('bounty_hunter', Wd.camX + W - 40, 412, 1.0);
        Wd.bountyRef = bh;
        Wd.bountyTimer = 20.0;
        Wd.enemies.push(bh);
        R.Audio.bountyAlarm();
        popup(Wd.camX + W / 2, 150, 'BOUNTY ASSASSIN! BEAT IN 20S!', '#facc15', 2.2, 'ko', 4);
      }

      Wd.camX = R.lerp(Wd.camX, clamp(Wd.activeZone.lockX, 0, st.length - W), clamp(dt * 4, 0, 1));

      if (Wd.zoneQueue.length === 0 && Wd.enemies.length === 0) {
        const wasBoss = Wd.activeZone.boss;
        Wd.activeZone.cleared = true;
        Wd.activeZone = null;
        Wd.elevatorActive = false;
        Wd.zonesCleared++;
        if (wasBoss) {
          completeStage();
        } else {
          Wd.goArrowTimer = 3.2;
          R.Audio.goArrow();
        }
      }
    } else {
      const targetCam = clamp(p.x - W * 0.38, Wd.camX, Math.max(0, st.length - W));
      Wd.camX = R.lerp(Wd.camX, targetCam, clamp(dt * 6, 0, 1));
    }
  }

  // #19 Stage 13 Orbital Cycling Laser Grids Hazard Update!
  function updateOrbitalHazards(dt) {
    const Wd = R.World;
    const p = Wd.player;
    if (!Wd.laserGrids || Wd.laserGrids.length === 0) return;
    for (const lg of Wd.laserGrids) {
      const cyc = (Wd.time + (lg.phase || 0)) % (lg.period || 3.2);
      const half = (lg.period || 3.2) * 0.5;
      lg.warn = cyc >= half - 0.55 && cyc < half;
      lg.active = cyc >= half && cyc < half + 0.9;
      if (lg.active && p && p.y < 36 && Math.abs(p.x - lg.x) < lg.w * 0.48) {
        damagePlayer(14, -p.facing, true, null, 'shock');
      }
    }
  }

  // #22 Bonus Stage: Baby Dino Stampede Rescue (+1UP & Gold!)
  function updateBonusRescueStage(dt, input) {
    const Wd = R.World;
    const p = Wd.player;
    if (!p) return;
    updatePlayerBrawler(dt, input);
    Wd.rescueTimer -= dt;
    Wd.rescueSpawnT -= dt;
    if (Wd.rescueSpawnT <= 0) {
      Wd.rescueSpawnT = 0.72;
      // Spawn fleeing baby dino across lanes!
      Wd.rescueBabies.push({
        x: W + 30,
        z: rand(Z_MIN + 18, Z_MAX - 18),
        vx: -rand(165, 255),
        anim: rand(0, 10),
        color: Math.random() < 0.5 ? '#4ade80' : '#facc15',
        rescued: false
      });
      // Spawn stampeding dino hazard to jump/dodge!
      if (Math.random() < 0.55) {
        Wd.rescueStampede.push({
          x: W + 70,
          z: rand(Z_MIN + 22, Z_MAX - 22),
          vx: -rand(340, 450),
          anim: 0,
          hit: false
        });
      }
    }

    for (const b of Wd.rescueBabies) {
      if (b.rescued) continue;
      b.x += b.vx * dt;
      b.anim += dt * 16;
      if (Math.abs(b.x - p.x) < 46 && Math.abs(b.z - p.z) < 34 && p.y < 32) {
        b.rescued = true;
        v13Hook('onBabyRescued', b);
        Wd.rescueCount++;
        addScore(1500);
        addGold(45, b.x, b.z - 40);
        R.Audio.babyRescue();
        burst(b.x, b.z - 18, 14, ['#4ade80', '#fde047', '#ffffff'], 220, 0.4, 4);
        popup(b.x, b.z - 84, 'BABY SAVED! ' + Wd.rescueCount + '/' + Wd.rescueGoal, '#4ade80', 2.0, 'combo', 3);
      }
    }
    Wd.rescueBabies = Wd.rescueBabies.filter((b) => !b.rescued && b.x > -60);

    for (const stmp of Wd.rescueStampede) {
      stmp.x += stmp.vx * dt;
      stmp.anim += dt * 18;
      if (!stmp.hit && p.y < 24 && Math.abs(stmp.x - p.x) < 52 && Math.abs(stmp.z - p.z) < 28) {
        stmp.hit = true;
        p.vx = -220;
        p.vy = 260;
        p.flash = 0.2;
        setShake(7);
        R.Audio.hurt();
        popup(p.x, p.z - 96, 'STAMPEDE BUMP!', '#f97316', 1.8, 'status', 2);
      }
    }
    Wd.rescueStampede = Wd.rescueStampede.filter((s) => s.x > -120);

    if (Wd.rescueTimer <= 0) {
      Wd.rescueTimer = 0;
      const won = Wd.rescueCount >= Wd.rescueGoal;
      if (won) {
        Wd.lives++;
        addScore(6000);
        addGold(300);
        unlockMedal('baby_savior');
        popup(W / 2, 150, 'STAMPEDE RESCUE PERFECT! +1UP!', '#4ade80', 2.5, 'ko', 4);
      } else {
        addScore(Wd.rescueCount * 500);
      }
      Wd.bonusResult = { success: won, bonus: won ? 6000 : Wd.rescueCount * 500, extraLife: won };
      completeStage();
    }
  }

  function completeStage() {
    const Wd = R.World;
    const st = R.STAGES[Wd.stageIdx];
    const modeId = getMode().id;
    if (R.Audio.setTempoMult) R.Audio.setTempoMult(1.0);
    if (R.Audio.setAdaptiveState) R.Audio.setAdaptiveState({ combo: 0, lowHp: false, bossPhase2: false });
    R.Audio.stopMusic();
    R.Audio.stageClear();
    R.Audio.gradeStamp();

    // #26 Returning from Secret Vault Boss!
    if (Wd.inSecretRoute) {
      Wd.inSecretRoute = false;
      addScore(5000);
      addGold(250);
      if (Wd.player) Wd.player.hp = Wd.player.maxHp;
      if (R.SkillTree) R.SkillTree.addPoints(2);
      if (Wd.storyActive) {
        const heroId = Wd.player ? Wd.player.hero.id : 'rook';
        if (R.StoryProgress) R.StoryProgress.completeNode(Wd.storyNodeIdx, heroId);
        openStoryMap(Math.min(R.STORY_NODES.length - 1, (Wd.storyNodeIdx || 0) + 1));
      } else {
        enterWorldMap(Wd.secretReturnStage + 1);
      }
      return;
    }

    // #35 Time Attack Mode: save Best Time + Ghost!
    if (modeId === 'timeattack') {
      const rankedSpeed = !(R.Settings && R.Settings.data && R.Settings.data.gameSpeed === 0.75) && !Wd.turbo15x && !Wd.hyperTurbo;
      const isNewRecord = rankedSpeed && R.TimeAttack ? R.TimeAttack.saveBest(Wd.stageIdx, Wd.taTimer, Wd.player ? Wd.player.hero.id : 'rook', Wd.taGhostRec) : false;
      if (!rankedSpeed) popup(W / 2, 140, 'TIME NOT RANKED AT THIS SPEED', '#fde047', 2.4);
      if (isNewRecord) popup(W / 2, 140, 'NEW TIME ATTACK RECORD!!', '#22d3ee', 3.0);
      if (R.SkillTree) R.SkillTree.addPoints(1);
      enterEndFlow('victory');
      return;
    }

    const clearSec = Math.max(1, Math.round(Wd.time - Wd.stageStartT));
    const noDeath = Wd.stageDeaths === 0;
    let pts = 0;
    if (noDeath) pts += 35;
    if (Wd.stageMaxCombo >= 10) pts += 30;
    else if (Wd.stageMaxCombo >= 5) pts += 18;
    if (clearSec <= 95) pts += 25;
    else if (clearSec <= 140) pts += 15;
    pts += Math.min(20, Wd.stageDodges * 10);
    const grade = Wd.ironmanActive && noDeath ? 'IRON S+' : pts >= 85 ? 'S' : pts >= 65 ? 'A' : pts >= 40 ? 'B' : 'C';
    const gradeBonus = grade === 'IRON S+' ? 5000 : grade === 'S' ? 2500 : grade === 'A' ? 1500 : grade === 'B' ? 800 : 300;
    Wd.stageGrade = {
      grade,
      timeSec: clearSec,
      maxCombo: Wd.stageMaxCombo,
      dodges: Wd.stageDodges,
      noDeath,
      bonus: gradeBonus
    };
    Wd.victoryPoseT = 2.8;

    if (R.StageContracts) R.StageContracts.settle();
    if (R.StageRecords && modeId !== 'dojo') R.StageRecords.recordClear(Wd.stageIdx, grade, clearSec);
    if (R.Stats && modeId !== 'dojo') R.Stats.recordStageClear(grade === 'IRON S+' ? 'S' : grade);
    if (R.SkillTree && modeId !== 'dojo') R.SkillTree.addPoints(Wd.ngPlus ? 2 : 1);
    if (Wd.player && R.HeroMastery && modeId !== 'dojo') R.HeroMastery.addXp(Wd.player.hero.id, 180);
    if (st.id === 6) unlockMedal('stage6_clear');

    if (st.mode !== 'bonusCar' && st.mode !== 'bonusTarget' && st.mode !== 'bonusRescue') {
      addScore(2500 + gradeBonus + (Wd.player ? Wd.player.hp * 20 : 0));
      addGold(120 + (grade === 'S' || grade === 'IRON S+' ? 80 : grade === 'A' ? 40 : 0));
    }

    // STORY MODE PROGRESSION: Play Post-Boss Cutscene -> Unlock Next World Map Node!
    if (Wd.storyActive) {
      const node = R.STORY_NODES[Wd.storyNodeIdx];
      const postId = R.StoryCampaign && R.StoryCampaign.postSceneId(node);
      if (postId && openStoryScene(postId, 'post')) return;
      finishStoryNode();
      return;
    }

    if (Wd.customRunActive && R.CustomRun) {
      Wd.state = 'stageClear';
      Wd.stageClearTimer = 2.4;
      return;
    }

    const lastStage = R.STAGES.length - 1;
    if (Wd.stageIdx >= lastStage) {
      if (Wd.ironmanActive) unlockMedal('ironman_clear');
      if (Wd.weeklyActive && R.Weekly) {
        R.Weekly.claimReward();
        unlockMedal('weekly_champ');
      }
      if (Wd.player && R.EndingGallery) R.EndingGallery.unlock(Wd.player.hero.id);
      enterEndFlow('victory');
    } else {
      Wd.state = 'stageClear';
      Wd.stageClearTimer = 3.4;
    }
  }

  /* ------------------------------------------------------------------------
     GARAGE MINI-SHOP ACTIONS (+ #11 Elemental Weapon Infusion!)
     ------------------------------------------------------------------------ */
  function buyShopItem(idx) {
    const Wd = R.World;
    const item = R.SHOP_ITEMS[idx];
    const p = Wd.player;
    if (!item || !p) return false;
    const shopCost = v13Hook('cost', item.cost) || item.cost;
    if (Wd.gold < shopCost) {
      Wd.shopMsg = 'NOT ENOUGH GOLD!';
      Wd.shopMsgT = 1.4;
      R.Audio.hurt();
      return false;
    }
    Wd.gold -= shopCost;
    R.Audio.buy();
    if (item.id === 'heal') {
      p.hp = p.maxHp;
      Wd.shopMsg = 'HP RESTORED TO 100%!';
    } else if (item.id === 'power') {
      p.powerBonus += 0.18;
      Wd.shopMsg = 'ATTACK POWER BOOSTED!';
    } else if (item.id === 'bazooka') {
      p.weapon = { id: 'bazooka', uses: R.WEAPONS.bazooka.uses, maxUses: R.WEAPONS.bazooka.uses };
      Wd.shopMsg = 'BAZOOKA EQUIPPED!';
    } else if (item.id === 'life') {
      Wd.lives++;
      Wd.shopMsg = '+1 EXTRA LIFE!';
    } else if (item.id === 'infuse') {
      const core = infusePlayerWeapon(p);
      Wd.shopMsg = 'INFUSED ' + core.name + '!';
    } else if (item.id === 'repair') {
      if (!p.weapon) {
        Wd.gold += item.cost;
        Wd.shopMsg = 'NO WEAPON TO REPAIR!';
        Wd.shopMsgT = 1.8;
        R.Audio.hurt();
        return false;
      }
      const wp = R.WEAPONS[p.weapon.id];
      const maxUses = p.weapon.maxUses || (wp ? wp.uses : 8);
      if ((p.weapon.uses || 0) >= maxUses) {
        Wd.gold += item.cost;
        Wd.shopMsg = 'WEAPON ALREADY FULL!';
        Wd.shopMsgT = 1.8;
        R.Audio.hurt();
        return false;
      }
      p.weapon.uses = maxUses;
      p.weapon.maxUses = maxUses;
      Wd.shopMsg = 'WEAPON USES RESTORED!';
    }
    Wd.shopMsgT = 1.8;
    return true;
  }

  /* ------------------------------------------------------------------------
     MASTER UPDATE TICK
     ------------------------------------------------------------------------ */
  function updateWorld(dt, input) {
    const Wd = R.World;
    // #39 Photo Mode freezes gameplay cleanly!
    if (Wd.photoMode) return;

    Wd.time += dt;
    if (Wd.splitMsgT > 0) Wd.splitMsgT = Math.max(0, Wd.splitMsgT - dt);
    if (Wd.soundCaptionT > 0) Wd.soundCaptionT = Math.max(0, Wd.soundCaptionT - dt);
    if (R.Audio.setPan) R.Audio.setPan(0);
    Wd.shake *= Math.pow(0.0014, dt);
    if (Wd.shake < 0.15) Wd.shake = 0;
    Wd.flash = Math.max(0, Wd.flash - dt * 2.8);
    Wd.chromaticT = Math.max(0, (Wd.chromaticT || 0) - dt);
    Wd.goArrowTimer = Math.max(0, Wd.goArrowTimer - dt);
    Wd.lastHitTimer = Math.max(0, Wd.lastHitTimer - dt);
    if (Wd.lastHitTimer <= 0) Wd.lastHitEnemy = null;
    if (Wd.shopMsgT > 0) Wd.shopMsgT = Math.max(0, Wd.shopMsgT - dt);
    if (Wd.koBannerT > 0) Wd.koBannerT = Math.max(0, Wd.koBannerT - dt);
    if (Wd.challengeBannerT > 0) Wd.challengeBannerT = Math.max(0, Wd.challengeBannerT - dt);
    if (Wd.copyMsgT > 0) Wd.copyMsgT = Math.max(0, Wd.copyMsgT - dt);
    if (Wd.enrageCutIn) {
      Wd.enrageCutIn.t -= dt;
      if (Wd.enrageCutIn.t <= 0) Wd.enrageCutIn = null;
    }

    // #40 KO Instant Replay Playback (unscaled so slow-mo never stalls it!)
    if (Wd.replayPlay) {
      Wd.replayPlay.t += Math.max(dt, 0.016);
      const frac = clamp(Wd.replayPlay.t / Math.max(0.2, Wd.replayPlay.dur || 1.8), 0, 1);
      Wd.replayPlay.idx = Math.min(Wd.replayPlay.frames.length - 1, Math.floor(frac * Wd.replayPlay.frames.length));
      if (Wd.replayPlay.t >= (Wd.replayPlay.dur || 1.8)) {
        Wd.replayPlay = null;
      }
      return;
    }

    if (Wd.comboTimer > 0) {
      Wd.comboTimer -= dt;
      if (Wd.comboTimer <= 0) {
        Wd.combo = 0;
        Wd.dojoDmg = 0;
      }
    }

    if (Wd.styleDecayT > 0) {
      Wd.styleDecayT -= dt;
    } else if (Wd.stylePts > 0) {
      Wd.stylePts = Math.max(0, Wd.stylePts - 28 * dt);
    }

    if (Wd.saveCodeMsgT > 0) Wd.saveCodeMsgT = Math.max(0, Wd.saveCodeMsgT - dt);
    if (Wd.keyConflictT > 0) Wd.keyConflictT = Math.max(0, Wd.keyConflictT - dt);
    if (Wd.victoryPoseT > 0) Wd.victoryPoseT = Math.max(0, Wd.victoryPoseT - dt);
    if (Wd.shopVanOpen) return;

    // #36 Arcade Continue Countdown (9..0)!
    if (Wd.state === 'continueCountdown') {
      Wd.continueTimer -= dt;
      if (Wd.continueTimer <= 0) {
        Wd.continueTimer = 1.0;
        Wd.continueCount--;
        if (Wd.continueCount < 0) {
          enterEndFlow('gameover');
        } else {
          R.Audio.continueTick();
        }
      }
      return;
    }

    for (const mt of Wd.medalToasts) mt.t += dt;
    Wd.medalToasts = Wd.medalToasts.filter((mt) => mt.t < mt.life);
    // #7 Flush Queued Medal Banners ONLY when combat is calm / post-fight / KO / menu!
    if (Wd.medalToasts.length === 0 && Wd.medalQueue && Wd.medalQueue.length > 0) {
      const calm =
        Wd.state !== 'playing' ||
        (Wd.popups.length === 0 && Wd.comboTimer <= 0 && (!Wd.activeZone || Wd.enemies.every((e) => e.hp <= 0 || e.def.dummy)));
      if (calm) {
        const nextMt = Wd.medalQueue.shift();
        R.Audio.medal();
        Wd.medalToasts.push(nextMt);
      }
    }

    // #45 Animated Title Screen (Logo Slam + Playable Attract-Mode Fight!)
    if (Wd.state === 'title') {
      Wd.titleIdle += dt;
      if (Wd.titleSlamT > 0) {
        Wd.titleSlamT = Math.max(0, Wd.titleSlamT - dt * 2.2);
        if (Wd.titleSlamT === 0) setShake(10);
      }
      updateAttractFight(dt);
      return;
    } else {
      Wd.titleIdle = 0;
    }

    const st = R.STAGES[Wd.stageIdx];
    if (st && st.theme === 'train' && (Wd.state === 'playing' || Wd.state === 'stageIntro' || Wd.state === 'bossDialogue' || Wd.state === 'clashQte')) {
      Wd.trainScroll += 540 * dt;
    }

    if (st && st.theme === 'jungle' && Wd.state === 'playing') {
      Wd.lightning = Math.max(0, Wd.lightning - dt * 2.6);
      Wd.lightningT -= dt;
      if (Wd.lightningT <= 0) {
        Wd.lightning = 1.0;
        Wd.lightningX = rand(140, W - 140);
        Wd.lightningT = rand(5.5, 11.0);
        R.Audio.thunder();
      }
    }

    // #31 Stage 10 Museum Alarm Waves, #32 Stage 11 Sewer Flood, #33 Stage 12 Wind Gusts, #35 Switches, #38 Shop Van, #40 World Events!
    if (st && Wd.state === 'playing') {
      if (R.StoryCampaign && R.StoryCampaign.tickBark) R.StoryCampaign.tickBark(dt);
      if (Wd.player && Wd.player.x > Wd.checkpointX + 750) {
        Wd.checkpointX = Math.floor(Wd.player.x / 750) * 750;
        if (R.TimeAttackSplits) R.TimeAttackSplits.note(Wd.stageIdx, Wd.checkpointX, Wd.taTimer || (Wd.time - (Wd.stageStartT || 0)));
      }
      if (st.alarmHeist) {
        Wd.alarmTimer -= dt;
        if (Wd.alarmTimer <= 0) {
          Wd.alarmActive = !Wd.alarmActive;
          Wd.alarmTimer = Wd.alarmActive ? 4.2 : 7.0;
          if (Wd.alarmActive) {
            R.Audio.laserLock();
            popup(Wd.camX + W / 2, 130, 'MUSEUM ALARM!!', '#ef4444', 2.0, 'status', 3);
            if (Wd.enemies.filter((e) => e.state !== 'dead').length < 5) {
              Wd.enemies.push(createEnemy('tele_ninja', Wd.camX + W + 30, rand(Z_MIN + 20, Z_MAX - 20), 0.85));
            }
          }
        }
      }
      if (st.floodTimer) {
        Wd.floodTimer -= dt;
        if (Wd.floodTimer <= 0) {
          Wd.floodPhase = Wd.floodPhase === 'dry' ? 'rising' : Wd.floodPhase === 'rising' ? 'high' : 'dry';
          Wd.floodTimer = Wd.floodPhase === 'high' ? 4.8 : Wd.floodPhase === 'rising' ? 2.2 : 6.5;
          if (Wd.floodPhase === 'rising') {
            R.Audio.waterSpray();
            popup(Wd.camX + W / 2, 130, 'SEWER FLOOD RISING!', '#38bdf8', 2.0, 'status', 3);
          }
        }
        const targetFlood = Wd.floodPhase === 'high' ? 0.85 : Wd.floodPhase === 'rising' ? 0.45 : 0;
        Wd.floodLevel = R.lerp(Wd.floodLevel, targetFlood, clamp(dt * 1.8, 0, 1));
      } else {
        Wd.floodLevel = 0;
      }
      if (st.windGusts || Wd.weather === 'wind') {
        Wd.windTimer -= dt;
        if (Wd.windTimer <= 0) {
          Wd.windActiveT = 3.2;
          Wd.windForce = (Math.random() < 0.65 ? -1 : 1) * 145;
          Wd.windTimer = rand(6.2, 9.2);
          R.Audio.windGust();
          popup(Wd.camX + W / 2, 130, Wd.windForce < 0 ? '<< GALE WIND GUST! <<' : '>> GALE WIND GUST! >>', '#7dd3fc', 1.9, 'status', 2);
        }
        if (Wd.windActiveT > 0) {
          Wd.windActiveT -= dt;
          if (Wd.windActiveT <= 0) Wd.windForce = 0;
        }
      } else {
        Wd.windForce = 0;
      }
      // v17.0.0 Stage 7 Rust Dockyards: subtle harbor barge swell
      if (st.harborBarge) {
        Wd.bargeSway = Math.sin(Wd.time * 1.45) * 3.5;
      } else {
        Wd.bargeSway = 0;
      }
      // v17.0.0 Stage 8 Amber Quarry: telegraphed boulder landslides + sticky amber pools
      if (st.quarryHazard && Wd.player) {
        Wd.quarryBoulderT = (Wd.quarryBoulderT || 5.2) - dt;
        if (Wd.quarryBoulderT <= 0 && Wd.enemies.some((e) => e.state !== 'dead')) {
          Wd.quarryBoulderT = rand(6.4, 8.8);
          const bx = clamp(Wd.player.x + rand(-140, 140), Wd.camX + 70, Wd.camX + W - 70);
          const bz = clamp(Wd.player.z + rand(-34, 34), Z_MIN + 18, Z_MAX - 16);
          Wd.reticles.push({ x: bx, z: bz, t: 0, life: 1.05, dmg: 18, elem: null, friendlyFire: true });
          R.Audio.clashHit();
          popup(bx, bz - 55, 'ROCKSLIDE!', '#f59e0b', 1.45, 'status', 2);
        }
        // Sticky amber slows grounded fighters slightly (fair to both player & enemies)
        if (Wd.amberPools && Wd.amberPools.length) {
          for (const ap of Wd.amberPools) {
            if (Wd.player.y < 8 && Math.abs(Wd.player.x - ap.x) < ap.rx && Math.abs(Wd.player.z - ap.z) < ap.rz) {
              Wd.player.vx *= 0.86;
              Wd.player.vz *= 0.86;
            }
            for (const en of Wd.enemies) {
              if (en.state !== 'dead' && en.y < 8 && Math.abs(en.x - ap.x) < ap.rx && Math.abs(en.z - ap.z) < ap.rz) {
                en.x -= (en.vx || 0) * dt * 0.35;
              }
            }
          }
        }
      }
      // v17.0.0 Stage 9 Blackout Substation: cycling telegraphed Tesla floor grids
      if (st.substationGrid && Wd.teslaZones && Wd.teslaZones.length) {
        for (const tz of Wd.teslaZones) {
          if (tz.hitCd > 0) tz.hitCd = Math.max(0, tz.hitCd - dt);
          const cyc = (Wd.time + tz.phase) % tz.period;
          tz.warn = cyc >= tz.period - 1.9 && cyc < tz.period - 1.0;
          tz.active = cyc >= tz.period - 1.0;
          if (tz.active && tz.hitCd <= 0) {
            if (Wd.player && Wd.player.y < 14 && Wd.player.x > tz.x && Wd.player.x < tz.x + tz.w && Wd.player.invuln <= 0) {
              tz.hitCd = 0.75;
              damagePlayer(12, -Wd.player.facing, false, null);
              burst(Wd.player.x, Wd.player.z - 36, 12, ['#38bdf8', '#e0f2fe', '#60a5fa'], 200, 0.32, 4);
              popup(Wd.player.x, Wd.player.z - 84, 'GRID SHOCK!', '#38bdf8', 1.5, 'status', 2);
            }
            for (const en of Wd.enemies) {
              if (en.state !== 'dead' && en.y < 14 && en.x > tz.x && en.x < tz.x + tz.w && (!en.teslaCd || en.teslaCd <= 0)) {
                en.teslaCd = 0.9;
                applyStatus(en, 'shock', 2.0);
                damageEnemy(en, 14, 0, false, null);
              }
              if (en.teslaCd > 0) en.teslaCd -= dt;
            }
          }
        }
      }
      for (const sw of Wd.switches) {
        if (sw.cd > 0) sw.cd = Math.max(0, sw.cd - dt);
        if (sw.activeT > 0) sw.activeT = Math.max(0, sw.activeT - dt);
      }
      for (const m of Wd.mounts) {
        if (m.tooFarT > 0) m.tooFarT = Math.max(0, m.tooFarT - dt);
      }
      // #38 NPC Shop Van Arrival / Departure
      if (Wd.shopVan) {
        const sv = Wd.shopVan;
        if (!sv.arrived && Wd.player && Math.abs(Wd.player.x - sv.x) < 420) {
          sv.arrived = true;
          if (!sv.honked) {
            sv.honked = true;
            R.Audio.trainHorn();
            popup(sv.x, sv.z - 80, 'SHOP VAN PARKED! [E]', '#fde047', 1.9, 'status', 2);
          }
        }
        if (sv.leaving) {
          sv.x += 440 * dt;
          if (sv.x > Wd.camX + W + 220) Wd.shopVan = null;
        }
      }
      // #40 Ambient Background World Events (Dino Stampede, Police Chase, Fireworks!)
      Wd.worldEventTimer -= dt;
      if (Wd.worldEventTimer <= 0) {
        Wd.worldEventTimer = rand(11, 18);
        const kinds = ['stampede', 'police', 'fireworks'];
        const kind = kinds[irand(0, kinds.length - 1)];
        Wd.worldEvents.push({
          kind,
          x: kind === 'fireworks' ? rand(180, W - 180) : -120,
          y: kind === 'fireworks' ? rand(70, 145) : 292,
          vx: kind === 'police' ? 380 : kind === 'stampede' ? 210 : 0,
          t: 0,
          life: kind === 'fireworks' ? 2.4 : 5.5
        });
        if (kind === 'fireworks') R.Audio.firework();
      }
      for (const ev of Wd.worldEvents) {
        ev.t += dt;
        ev.x += ev.vx * dt;
      }
      Wd.worldEvents = Wd.worldEvents.filter((ev) => ev.t < ev.life && ev.x < W + 240);
    }

    for (let i = 0; i < Wd.particles.length; i++) {
      const pt = Wd.particles[i];
      pt.t += dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += pt.grav * dt;
      pt.rot += pt.vr * dt;
      if (pt.shape === 'dust') {
        pt.vx *= 0.93;
        pt.size += 12 * dt;
      }
    }
    compactInPlace(Wd.particles, (pt) => pt.t < pt.life, particlePool, PARTICLE_POOL_MAX);

    // #1 Lock each popup strictly inside its 48px lane slot (max 10px gentle rise — ZERO overlap possible!)
    for (let i = 0; i < Wd.popups.length; i++) {
      const pp = Wd.popups[i];
      pp.t += dt;
      pp.y = (pp.baseY != null ? pp.baseY : pp.y) - Math.min(10, pp.t * 13);
    }
    compactInPlace(Wd.popups, (pp) => pp.t < pp.life);
    flushPopupQueue();

    for (let i = 0; i < Wd.slashes.length; i++) Wd.slashes[i].t += dt;
    compactInPlace(Wd.slashes, (sl) => sl.t < sl.life);

    for (let i = 0; i < Wd.cracks.length; i++) Wd.cracks[i].t += dt;
    compactInPlace(Wd.cracks, (cr) => cr.t < cr.life);

    for (let i = 0; i < Wd.wallBounces.length; i++) Wd.wallBounces[i].t += dt;
    compactInPlace(Wd.wallBounces, (wb) => wb.t < wb.life);

    for (const fx of Wd.superFX) {
      fx.t += dt;
      if (fx.vx) fx.x += fx.vx * dt;
      if ((fx.kind === 'cadillac' || fx.kind === 'orbitalBeam' || fx.kind === 'stampede') && Wd.state === 'playing') {
        const hitW = fx.kind === 'cadillac' ? 115 : fx.kind === 'stampede' ? 130 : 92;
        for (const e of Wd.enemies) {
          if (e.state === 'dead' || (fx.hitIds && fx.hitIds[e.id])) continue;
          if (Math.abs(e.x - fx.x) < hitW) {
            if (fx.hitIds) fx.hitIds[e.id] = true;
            if (fx.stunDur) e.stunT = Math.max(e.stunT || 0, fx.stunDur);
            damageEnemy(e, fx.dmg || 80, (fx.vx >= 0 ? 1 : -1) * 380, 400, true, e.x, e.z - 54, {
              forceCrit: true,
              elem: fx.elem || (fx.kind === 'orbitalBeam' ? 'shock' : fx.kind === 'stampede' ? 'poison' : 'burn'),
              armorDmg: fx.armorDmg || 90,
              styleTag: 'super'
            });
            R.Audio.smash();
          }
        }
        if (Wd.bonusCar && !Wd.bonusCar.wrecked && !fx.hitCar && Math.abs(Wd.bonusCar.x - fx.x) < 115) {
          fx.hitCar = true;
          damageBonusCar(fx.dmg || 75, Wd.bonusCar.x);
        }
      }
    }
    compactInPlace(Wd.superFX, (fx) => fx.t < fx.life);

    for (const sw of Wd.shockwaves) {
      sw.t += dt;
      if (sw.from === 'enemy' && !sw.hitPlayer && Wd.player && Wd.state === 'playing') {
        const prog = clamp(sw.t / sw.life, 0, 1);
        const curR = 24 + prog * sw.maxR;
        const p = Wd.player;
        if (p.y < 24 && Math.abs(p.x - sw.x) < curR && Math.abs(p.z - sw.z) < curR * 0.36) {
          sw.hitPlayer = true;
          damagePlayer(sw.dmg || 18, p.x >= sw.x ? 1 : -1, true, null, sw.color === '#22d3ee' ? 'freeze' : null);
        }
      }
    }
    compactInPlace(Wd.shockwaves, (sw) => sw.t < sw.life);

    for (const rt of Wd.reticles) {
      rt.t += dt;
      if (rt.t >= rt.life) {
        R.Audio.boom();
        setShake(11);
        spawnCrack(rt.x, rt.z, 34);
        burst(rt.x, rt.z - 22, 30, rt.elem === 'freeze' ? ['#67e8f9', '#22d3ee', '#ffffff'] : rt.elem === 'poison' ? ['#a3e635', '#4ade80', '#ffffff'] : ['#ef4444', '#f97316', '#fde047', '#ffffff'], 320, 0.55, 6, 200);
        if (rt.spawnAcid) {
          if (Wd.acidPools.length > 6) Wd.acidPools.shift();
          Wd.acidPools.push({ x: rt.x, z: rt.z, r: 42, t: 0, life: 4.2, hitCd: 0 });
        }
        if (Wd.player && Wd.state === 'playing') {
          const p = Wd.player;
          if (Math.abs(p.x - rt.x) < 58 && Math.abs(p.z - rt.z) < 32 && p.y < 60) {
            damagePlayer(rt.dmg || 22, p.x >= rt.x ? 1 : -1, true, null, rt.elem || 'burn');
          }
          for (const e of Wd.enemies) {
            if (e.state === 'dead' || e.def.boss) continue;
            if (Math.abs(e.x - rt.x) < 62 && Math.abs(e.z - rt.z) < 34) {
              popup(e.x, e.z - 108, 'FRIENDLY FIRE!', '#fb923c', 1.7);
              damageEnemy(e, Math.round((rt.dmg || 22) * 0.65), (e.x >= rt.x ? 1 : -1) * 240, 280, true, e.x, e.z - 45, { fromEnemy: true });
            }
          }
        }
      }
    }
    compactInPlace(Wd.reticles, (rt) => rt.t < rt.life);

    let anyPropDetonated = false;
    for (const pr of Wd.props) {
      if (pr.wobble > 0) pr.wobble = Math.max(0, pr.wobble - dt);
      if (pr.armed && !pr._broken) {
        pr.armT = (pr.armT || 0) - dt;
        pr.wobble = Math.max(pr.wobble || 0, 0.14);
        pr.armBeepT = (pr.armBeepT || 0) - dt;
        if (pr.armBeepT <= 0 && pr.armT > 0) {
          pr.armBeepT = Math.max(0.11, pr.armT * 0.35);
          if (R.Audio && R.Audio.tick) R.Audio.tick();
          burst(pr.x, pr.z - 46, 4, pr.type === 'neonSign' ? ['#22d3ee', '#fde047'] : ['#fb923c', '#fde047'], 120, 0.22, 3, 60);
        }
        if (pr.armT <= 0) {
          breakProp(pr, pr.armDepth || 0);
          anyPropDetonated = true;
        }
      }
      if (pr.alarmT > 0) {
        pr.alarmT = Math.max(0, pr.alarmT - dt);
        pr.alarmBeepT = (pr.alarmBeepT || 0) - dt;
        if (pr.alarmBeepT <= 0) {
          pr.alarmBeepT = 0.45;
          if (R.Audio && R.Audio.tick) R.Audio.tick();
        }
      }
    }
    if (anyPropDetonated) {
      compactInPlace(Wd.props, (pr) => (pr.hp > 0 || pr.armed) && !pr._broken);
    }
    if (Wd.bonusCar) {
      if (Wd.bonusCar.wobble > 0) Wd.bonusCar.wobble = Math.max(0, Wd.bonusCar.wobble - dt);
      if (Wd.bonusCar.flash > 0) Wd.bonusCar.flash = Math.max(0, Wd.bonusCar.flash - dt);
    }

    // #18 Interactive Boss-Intro Clash QTE State!
    if (Wd.state === 'clashQte' && Wd.clashQte) {
      const q = Wd.clashQte;
      q.t -= dt;
      q.mashPulse = Math.max(0, q.mashPulse - dt * 5);
      q.power = clamp(q.power - 16 * dt, 0, 100);
      if (input.attackPressed || input.heavyPressed || input.specialPressed || input.jumpPressed) {
        q.power = clamp(q.power + 11, 0, 100);
        q.mashPulse = 1;
        R.Audio.clashHit();
        setShake(4);
      }
      if (q.t <= 0 || q.power >= 96) {
        const won = q.power >= 55;
        Wd.clashQte = null;
        Wd.state = 'playing';
        if (won && Wd.bossRef && Wd.player) {
          const bonusDmg = Math.round(Wd.bossRef.maxHp * 0.12);
          Wd.bossRef.hp = Math.max(10, Wd.bossRef.hp - bonusDmg);
          Wd.player.rage = clamp(Wd.player.rage + 35, 0, 100);
          addScore(1500);
          unlockMedal('clash_winner');
          if (R.Audio.crowdCheer) R.Audio.crowdCheer(1.3);
          setShake(12);
          setFlash(0.25);
          popup(Wd.camX + W / 2, 165, 'CLASH VICTORY!! -' + bonusDmg + ' BOSS HP!', '#fde047', 2.8);
        } else if (Wd.player) {
          Wd.player.vx = -220;
          popup(Wd.camX + W / 2, 165, 'CLASH DEFLECTED!', '#f87171', 2.3);
        }
      }
      return;
    }

    if (Wd.state === 'storyIntro') {
      Wd.storyTimer -= dt;
      if (Wd.storyTimer <= 0) {
        Wd.storyPanel++;
        if (Wd.storyPanel >= 3) {
          enterWorldMap(Wd.nextStageTarget || 0);
        } else {
          Wd.storyTimer = 2.4;
          R.Audio.select();
        }
      }
      return;
    }

    if (Wd.state === 'worldMap') {
      Wd.mapTimer -= dt;
      if (Wd.mapTimer <= 0) {
        loadStage(Wd.nextStageTarget || 0);
      }
      return;
    }

    if (Wd.state === 'stageIntro') {
      Wd.stateTimer -= dt;
      if (Wd.stateTimer <= 0) Wd.state = 'playing';
      return;
    }

    if (Wd.state === 'bossDialogue') {
      if (Wd.bossDialog) {
        Wd.bossDialog.timer -= dt;
        if (Wd.bossDialog.timer <= 0) {
          Wd.bossDialog = null;
          startBossClashQTE();
        }
      } else {
        Wd.state = 'playing';
      }
      return;
    }

    if (Wd.state === 'stageClear') {
      Wd.stageClearTimer -= dt;
      if (Wd.stageClearTimer <= 0) {
        if (Wd.customRunActive && R.CustomRun) {
          if (!R.CustomRun.nextStage()) enterEndFlow('victory');
          return;
        }
        if ((getMode().id === 'arcade' || getMode().id === 'randomizer') && Wd.stageIdx < R.STAGES.length - 1) {
          Wd.state = 'shop';
          Wd.shopSel = 0;
          Wd.shopMsg = '';
          R.Audio.playMusic('bonus');
        } else {
          enterWorldMap(Wd.stageIdx + 1);
        }
      }
      return;
    }

    if (Wd.state === 'shop' || Wd.state === 'nameEntry' || Wd.state === 'mutatorDraft') {
      Wd.stateTimer = Math.max(0, Wd.stateTimer - dt);
      return;
    }

    if (Wd.state === 'gameover') {
      Wd.gameOverLock = Math.max(0, Wd.gameOverLock - dt);
      return;
    }

    if (Wd.state === 'victory') {
      Wd.stateTimer = Math.max(0, Wd.stateTimer - dt);
      return;
    }

    if (Wd.state !== 'playing') return;

    // Game speed: 75% option, Hyper Turbo 1.5x, and the two multiplied together.
    if (Wd.turbo15x) Wd.hyperTurbo = true;
    const baseSpeed = R.Settings && R.Settings.data && R.Settings.data.gameSpeed === 0.75 ? 0.75 : 1;
    const turboSpeed = Wd.hyperTurbo || Wd.turbo15x ? 1.45 : 1;
    if (baseSpeed !== 1 || turboSpeed !== 1) dt = Math.min(0.06, dt * baseSpeed * turboSpeed);

    // #6 Auto Performance Particle Budget Scaling based on FPS!
    const fpsNow = Wd.fps || 60;
    const lowMode = R.Settings && R.Settings.data ? R.Settings.data.lowQuality : 'auto';
    if (lowMode === 'on' || Wd.lowQualityActive || fpsNow < 30) Wd.particleBudget = 80;
    else if (fpsNow < 42) Wd.particleBudget = 160;
    else if (fpsNow < 52) Wd.particleBudget = 280;
    else Wd.particleBudget = 560;

    // #24 Dynamic Camera Micro-Zoom Smooth Spring
    if (Wd.camZoomT > 0) {
      Wd.camZoomT = Math.max(0, Wd.camZoomT - dt);
      if (Wd.camZoomT <= 0) Wd.camZoomTarget = 1.0;
    } else {
      Wd.camZoomTarget = 1.0;
    }
    Wd.camZoom = R.lerp(Wd.camZoom || 1.0, Wd.camZoomTarget || 1.0, clamp(dt * 9, 0, 1));

    // #23 Tick Smears, Brass Shell Casings & Persistent Decals!
    for (let i = 0; i < Wd.smears.length; i++) Wd.smears[i].t += dt;
    compactInPlace(Wd.smears, (sm) => sm.t < sm.life);
    for (let i = 0; i < Wd.casings.length; i++) {
      const cs = Wd.casings[i];
      cs.t += dt;
      cs.x += cs.vx * dt;
      cs.y += cs.vy * dt;
      cs.vy -= 980 * dt;
      if (cs.y < 0) {
        cs.y = 0;
        cs.vy = Math.abs(cs.vy) * 0.35;
        cs.vx *= 0.65;
      }
      cs.rot += cs.vr * dt;
    }
    compactInPlace(Wd.casings, (cs) => cs.t < cs.life);
    for (let i = 0; i < Wd.decals.length; i++) Wd.decals[i].t += dt;
    compactInPlace(Wd.decals, (dc) => dc.t < dc.life);

    // #29 Tick One-Line First-Encounter Tactical Tip
    if (Wd.activeTipT > 0) {
      Wd.activeTipT = Math.max(0, Wd.activeTipT - dt);
      if (Wd.activeTipT <= 0) Wd.activeTip = null;
    }

    // #25 & v16.0.0 Dynamic Multi-Layer WebAudio Sync (explore / combat / boss / tension)!
    if (R.Audio.setAdaptiveState) {
      let hasAliveFoe = false;
      for (let i = 0; i < Wd.enemies.length; i++) {
        const e = Wd.enemies[i];
        if (e && e.state !== 'dead' && e.hp > 0 && !e.def.dummy) { hasAliveFoe = true; break; }
      }
      R.Audio.setAdaptiveState({
        combo: Wd.combo || 0,
        lowHp: !!Wd.dangerZone,
        inCombat: hasAliveFoe || !!Wd.activeZone,
        bossActive: !!Wd.bossActive,
        bossPhase2: !!(Wd.bossRef && (Wd.bossRef.desperation || Wd.bossRef.bossPhase >= 2 || (Wd.bossRef.titanParts && Wd.bossRef.titanParts.core.exposed))),
        stageTheme: (st && st.theme) || 'downtown'
      });
    }

    // #8 Tick Single-Player AI Striker Assist!
    updateStriker(dt);
    // #19 Tick Orbital Laser Grids!
    updateOrbitalHazards(dt);

    // #40 Capture lightweight KO Instant Replay Ring-Buffer during boss fights!
    if (Wd.bossActive && Wd.player) {
      Wd.replaySampleT += dt;
      if (Wd.replaySampleT >= 0.065) {
        Wd.replaySampleT = 0;
        Wd.replayBuf.push({
          camX: Wd.camX,
          px: Wd.player.x,
          pz: Wd.player.z,
          py: Wd.player.y,
          pf: Wd.player.facing,
          ps: Wd.player.state,
          enemies: Wd.enemies.slice(0, 4).map((e) => ({
            type: e.type,
            x: e.x,
            z: e.z,
            y: e.y,
            facing: e.facing,
            mutated: e.mutated,
            flash: e.flash
          }))
        });
        if (Wd.replayBuf.length > 34) Wd.replayBuf.shift();
      }
    }

    // #35 Time Attack Timer & Ghost Frame Recording
    const modeId = getMode().id;
    if (modeId === 'timeattack' && Wd.player) {
      Wd.taTimer += dt;
      Wd.taSampleT += dt;
      if (Wd.taSampleT >= 0.16 && Wd.taGhostRec.length < 420) {
        Wd.taSampleT = 0;
        Wd.taGhostRec.push([Math.round(Wd.player.x), Math.round(Wd.player.z), Math.round(Wd.player.y), Wd.player.facing]);
      }
    }

    // #18 Roguelike Dino Tower Room Combat Loop!
    if (modeId === 'tower' && Wd.tower) {
      updatePlayerBrawler(dt, input);
      updateAllies(dt);
      updateEnemies(dt);
      updateProjectilesAndPickups(dt);
      if (Wd.enemies.length === 0) completeTowerRoom();
      return;
    }

    // #26 Secret Vault Boss Route Arena!
    if (Wd.inSecretRoute) {
      updatePlayerBrawler(dt, input);
      updateAllies(dt);
      updateEnemies(dt);
      updateProjectilesAndPickups(dt);
      if (Wd.enemies.length === 0) completeStage();
      return;
    }

    if (modeId === 'dojo') {
      if (Wd.player && Wd.player.rage < 100 && Wd.player.rageT <= 0) {
        Wd.player.rage = clamp(Wd.player.rage + 25 * dt, 0, 100);
      }
      updatePlayerBrawler(dt, input);
      updateAllies(dt);
      updateEnemies(dt);
      updateProjectilesAndPickups(dt);
      if (R.DojoTools) R.DojoTools.update(dt);
      if (!Wd.dojoBossPractice && !Wd.enemies.some((e) => e.type === 'dummy')) {
        Wd.enemies.push(createEnemy('dummy', 580, 420, 1));
      }
      if (!Wd.dojoBossPractice && Wd.enemies.length < 2) {
        Wd.enemies.push(createEnemy('phalanx', 740, 390, 1));
      }
      return;
    }

    if (modeId === 'bossrush' || modeId === 'bossrushex') {
      const roster = getRushRoster();
      Wd.rushTimer += dt;
      updatePlayerBrawler(dt, input);
      updateAllies(dt);
      updateEnemies(dt);
      updateProjectilesAndPickups(dt);
      if (Wd.enemies.length === 0) {
        if (Wd.rushIdx < roster.length - 1) {
          spawnBossRushRound(Wd.rushIdx + 1);
        } else {
          const speedBonus = Math.max(0, Math.round((260 - Wd.rushTimer) * 45));
          addScore((modeId === 'bossrushex' ? 12000 : 5000) + speedBonus);
          if (modeId === 'bossrushex') unlockMedal('boss_rush_ex');
          if (R.SkillTree) R.SkillTree.addPoints(modeId === 'bossrushex' ? 4 : 2);
          enterEndFlow('victory');
        }
      }
      return;
    }

    if (modeId === 'endless' || modeId === 'daily') {
      updatePlayerBrawler(dt, input);
      updateAllies(dt);
      updateEnemies(dt);
      updateProjectilesAndPickups(dt);
      if (Wd.enemies.length === 0) {
        Wd.endlessDelay += dt;
        if (Wd.endlessDelay >= 1.2) {
          Wd.endlessDelay = 0;
          // #36 Endless Survival Mutator Draft between waves!
          if (modeId === 'endless') {
            openMutatorDraft();
          } else {
            spawnEndlessWave(Wd.endlessWave + 1);
          }
        }
      }
      return;
    }

    // Standard Arcade / Story / Time Attack / Randomizer Campaign Stages
    if (st.mode === 'cadillac') {
      updateCadillacStage(dt, input);
    } else if (st.mode === 'raptorChase') {
      updateRaptorChaseStage(dt, input);
    } else if (st.mode === 'bonusCar') {
      updatePlayerBrawler(dt, input);
      updateProjectilesAndPickups(dt);
      if (Wd.bonusCar && !Wd.bonusCar.wrecked) {
        Wd.bonusTimer -= dt;
        if (Wd.bonusTimer <= 0) {
          Wd.bonusTimer = 0;
          const pct = Math.round(((Wd.bonusCar.maxHp - Wd.bonusCar.hp) / Wd.bonusCar.maxHp) * 100);
          const consolation = pct * 25;
          addScore(consolation);
          Wd.bonusResult = { success: false, bonus: consolation, pct };
          completeStage();
        }
      }
    } else if (st.mode === 'bonusTarget') {
      updateBonusTargetStage(dt, input);
    } else if (st.mode === 'bonusRescue') {
      updateBonusRescueStage(dt, input);
    } else {
      updatePlayerBrawler(dt, input);
      updateAllies(dt);
      updateCivilians(dt);
      updateEnemies(dt);
      updateProjectilesAndPickups(dt);
      updateStageTraps(dt);
      updateWavesAndCamera(dt);
    }
  }

  R.Engine = {
    spawnPickup,
    popup,
    addGold,
    addScore,
    startNewGame,
    loadStage,
    spawnEndlessWave,
    updateWorld,
    buyShopItem,
    buyVanItem,
    openStoryMap,
    launchStoryNode,
    advanceChapterIntro,
    retreatChapterIntro,
    advanceStoryDialog,
    retreatStoryDialog,
    pickStoryChoice,
    openStoryArchive() {
      const Wd = R.World;
      Wd.storyArchiveSel = Wd.storyArchiveSel || 0;
      Wd.state = 'storyArchive';
      R.Audio.select();
    },
    replayArchiveScene(sceneId) {
      const Wd = R.World;
      const heroId = storyHeroId();
      const panels = R.StoryCampaign ? R.StoryCampaign.panelsForArchive(sceneId, heroId) : [];
      if (!panels.length) return false;
      const meta = R.StoryCampaign.sceneById(sceneId);
      Wd.storyDialog = {
        panels: panels,
        idx: 0,
        mode: sceneId.indexOf('hero_intro_') === 0 ? 'heroIntro' : 'archive',
        heroId: sceneId.indexOf('hero_intro_') === 0 ? sceneId.replace('hero_intro_', '') : heroId,
        headline: (meta && meta.title) || 'SCENE ARCHIVE',
        returnToArchive: true,
        returnToGallery: false
      };
      Wd.state = 'storyDialogue';
      R.Audio.confirm();
      return true;
    },
    startDinoTower,
    enterTowerRoom,
    triggerStrikerAssist,
    infusePlayerWeapon,
    replayHeroIntro(heroIdOrIdx) {
      const Wd = R.World;
      const heroId = typeof heroIdOrIdx === 'number'
        ? (R.HEROES[heroIdOrIdx] ? R.HEROES[heroIdOrIdx].id : 'rook')
        : (heroIdOrIdx || 'rook');
      const intro = R.HERO_STORY_INTROS && R.HERO_STORY_INTROS[heroId];
      if (!intro) return false;
      Wd.storyDialog = {
        panels: (R.StoryCampaign ? R.StoryCampaign.resolvePanels(intro.panels, heroId) : intro.panels).map((pl) => ({ speaker: pl.speaker, color: pl.color || intro.accent, text: pl.text })),
        idx: 0,
        mode: 'heroIntro',
        heroId,
        headline: intro.headline,
        returnToGallery: true
      };
      Wd.state = 'storyDialogue';
      R.Audio.confirm();
      return true;
    },
    closeShopVan() {
      R.World.shopVanOpen = false;
      R.Audio.select();
    },
    skipTutorial() {
      if (R.World.tutorial) R.World.tutorial.finished = true;
      R.World.tutorial = null;
      if (R.TutorialState) R.TutorialState.markDone();
      R.Audio.select();
    },
    startTutorial() {
      const arcadeIdx = (R.MODES || []).findIndex((m) => m.id === 'arcade');
      R.World.modeIdx = arcadeIdx >= 0 ? arcadeIdx : 0;
      if (R.TutorialState) R.TutorialState.reset();
      startNewGame(R.World.heroIdx, 0);
      loadStage(0);
      R.World.state = 'playing';
      R.World.tutorial = { step: 0, total: 8, done: [false, false, false, false, false, false, false, false], stepT: 0, finished: false, timer: 0, replayMode: true };
      if (R.World.player) {
        const p = R.World.player;
        R.World.enemies.push(createEnemy('dummy', clamp(p.x + 150, 260, W - 120), p.z, 1));
      }
      R.Audio.confirm();
    },
    toggleDojoHitboxes() {
      R.World.dojoHitboxes = !R.World.dojoHitboxes;
      R.Audio.select();
    },
    dojoSpawn,
    dojoSpawnBoss(typeId) {
      const Wd = R.World;
      if (getMode().id !== 'dojo' || Wd.state !== 'playing') return;
      Wd.dojoBossPractice = true;
      Wd.enemies = [];
      const boss = createEnemy(typeId || 'boss_vice', W - 140, 420, 1);
      Wd.enemies.push(boss);
      Wd.bossRef = boss;
      Wd.bossActive = true;
      R.Audio.roar();
      popup(W / 2, 155, (boss.def.name || 'BOSS') + ' PRACTICE!', '#f97316', 2.2);
    },
    getStyleRank,
    pickMutator,
    getRushRoster,
    spawnBossRushRound,
    restoreSuspendCombat(snap) {
      const Wd = R.World;
      if (!snap) return;
      if (Array.isArray(snap.enemies)) {
        Wd.enemies = [];
        Wd.bossRef = null;
        Wd.bossActive = false;
        Wd.bountyRef = null;
        snap.enemies.forEach((s) => {
          if (!s || !s.type || !R.ENEMY_TYPES[s.type]) return;
          const e = createEnemy(s.type, s.x, s.z, 1, s.elite || null);
          if (s.maxHp) e.maxHp = s.maxHp;
          if (s.hp != null) e.hp = s.hp;
          e.y = s.y || 0;
          e.facing = s.facing || 1;
          if (s.state) e.state = s.state;
          Wd.enemies.push(e);
          if (e.def && e.def.boss) {
            Wd.bossRef = e;
            Wd.bossActive = true;
          }
          if (e.def && e.def.bountyHunter) Wd.bountyRef = e;
        });
      }
      if (Array.isArray(snap.pickups)) {
        Wd.pickups = snap.pickups.map((pk) => Object.assign({
          vx: 0, vy: 0, t: 0, y: 0, life: 24, noPickupT: 0
        }, pk, {
          vx: pk.vx || 0,
          vy: pk.vy || 0,
          t: pk.t || 0,
          life: pk.life == null ? 24 : pk.life
        }));
      }
      if (Array.isArray(snap.props)) {
        Wd.props = snap.props.map((pr) => Object.assign({}, pr));
      }
      if (Array.isArray(snap.mounts)) {
        Wd.mounts = snap.mounts.map((m) => ({ x: m.x, z: m.z, kind: m.kind || 'raptor', tooFarT: m.tooFarT || 0 }));
      }
      if (snap.bossActive != null) Wd.bossActive = !!snap.bossActive && !!Wd.bossRef;
    },
    mashClashQte() {
      if (R.World.state === 'clashQte' && R.World.clashQte) {
        R.World.clashQte.power = clamp(R.World.clashQte.power + 11, 0, 100);
        R.World.clashQte.mashPulse = 1;
        R.Audio.clashHit();
        setShake(4);
      }
    },
    skipReplay() {
      R.World.replayPlay = null;
    },
    enterPhotoMode() {
      R.World.photoMode = true;
      R.World.photoFilter = 0;
      R.World.photoFrame = 0;
      R.World.photoZoom = 1;
      R.World.photoPanX = 0;
      R.World.photoPanY = 0;
      R.World.state = 'playing';
      R.Audio.confirm();
    },
    exitPhotoMode() {
      R.World.photoMode = false;
      R.World.state = 'paused';
      R.Audio.select();
    },
    skipStoryOrMap() {
      const Wd = R.World;
      if (Wd.state === 'storyIntro') {
        enterWorldMap(Wd.nextStageTarget || 0);
      } else if (Wd.state === 'worldMap') {
        loadStage(Wd.nextStageTarget || 0);
      }
    },
    restartCurrentRun() {
      const Wd = R.World;
      R.Audio.confirm();
      startNewGame(Wd.heroIdx, 0);
    },
    quitToMenu() {
      const Wd = R.World;
      Wd.photoMode = false;
      Wd.replayPlay = null;
      Wd.shopVanOpen = false;
      if (R.Audio.setTempoMult) R.Audio.setTempoMult(1.0);
      R.Audio.stopMusic();
      R.Audio.select();
      if (R.SuspendRun) R.SuspendRun.save();
      Wd.state = 'title';
      Wd.titleIdle = 0;
      Wd.titleSlamT = 1.0;
    },
    openGarageShop(returnState) {
      const Wd = R.World;
      if (!Wd.player) Wd.player = createPlayer(Wd.heroIdx || 0);
      if (returnState && (returnState === 'title' || returnState === 'select')) {
        if ((Wd.gold || 0) < 120) Wd.gold = 120;
      }
      Wd.shopReturnState = returnState || null;
      Wd.shopSel = 0;
      Wd.shopMsg = '';
      Wd.shopMsgT = 0;
      Wd.state = 'shop';
      R.Audio.confirm();
    },
    leaveShop() {
      const Wd = R.World;
      if (Wd.state === 'shop') {
        R.Audio.confirm();
        if (Wd.shopReturnState) {
          const ret = Wd.shopReturnState;
          Wd.shopReturnState = null;
          Wd.state = ret;
        } else {
          enterWorldMap(Wd.stageIdx + 1);
        }
      }
    },
    dismissBossDialogue() {
      if (R.World.state === 'bossDialogue') {
        R.World.bossDialog = null;
        startBossClashQTE();
      }
    },
    submitInitials() {
      const Wd = R.World;
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      const initials = Wd.entryLetters.map((i) => chars[i % chars.length]).join('');
      const heroName = Wd.player ? Wd.player.hero.name : 'ROOK';
      const modeName = getMode().name;
      Wd.leaderboard = R.Leaderboard.add(initials, Wd.score, heroName, modeName);
      Wd.scoreSubmitted = true;
      Wd.state = Wd.pendingOutcome || 'gameover';
      Wd.gameOverLock = 0.45;
      Wd.stateTimer = 0.45;
      R.Audio.confirm();
    },
    continueGame() {
      const Wd = R.World;
      if (Wd.continues <= 0 || Wd.ironmanActive) return false;
      Wd.continues--;
      Wd.lives = getDiff().lives;
      Wd.score = Math.floor(Wd.score / 10) * 10;
      if (Wd.player) {
        Wd.player.hp = Wd.player.maxHp;
        Wd.player.guard = Wd.player.maxGuard;
        Wd.player.state = 'idle';
        Wd.player.grabbedBy = null;
        Wd.player.lassoedBy = null;
        Wd.player.invuln = 2.6;
        if (!Wd.activeZone && Wd.checkpointX > 0) {
          Wd.player.x = Math.max(Wd.camX + 120, Wd.checkpointX);
        }
      }
      if (Wd.car) {
        Wd.car.hp = Wd.car.maxHp;
        Wd.car.invuln = 2.4;
      }
      Wd.state = 'playing';
      const st = R.STAGES[Wd.stageIdx];
      R.Audio.playMusic(Wd.bossActive ? 'boss' : st.music);
      return true;
    }
  };
})(window.ROOK);
