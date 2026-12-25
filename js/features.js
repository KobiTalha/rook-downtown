'use strict';
/* ==========================================================================
   ROOK — extra single-player systems (dojo, runs, mobile, a11y, audio)
   Loaded after entities.js. Zero-build, no runtime dependencies.
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  const TRIALS = [
    { id: 'launcher', name: 'LAUNCHER TRIAL', goal: 'LAND 3 UPPERCUT LAUNCHERS', need: { launcher: 3 }, time: 18 },
    { id: 'sweep', name: 'SWEEP TRIAL', goal: 'LAND 3 DOWN+HEAVY SWEEPS', need: { sweep: 3 }, time: 18 },
    { id: 'otg', name: 'OTG PICKUP TRIAL', goal: 'LAND 2 GROUND OTG PICKUPS', need: { otg: 2 }, time: 22 },
    { id: 'command', name: 'COMMAND NORMAL TRIAL', goal: 'TACKLE, SWEEP, AND DIVEKICK', need: { tackle: 1, sweep: 1, divekick: 1 }, time: 24 }
  ];

  const BOSSES = [
    { type: 'boss_vice', name: 'VICE THE BUTCHER' },
    { type: 'boss_conductor', name: 'IRON CONDUCTOR' },
    { type: 'boss_rex', name: 'REX-MECH ALPHA' },
    { type: 'boss_fessenden', name: 'DR. FESSENDEN' },
    { type: 'boss_rival', name: 'RIVAL MIRROR' },
    { type: 'boss_apex', name: 'APEX CYBER-REX' },
    { type: 'boss_secret', name: 'MECHA-TRICERATOPS' },
    { type: 'boss_museum', name: 'BONE WARDEN REX' },
    { type: 'boss_sewer', name: 'SLUDGE HYDRA' },
    { type: 'boss_sky', name: 'AERO-RAPTOR ACE' },
    { type: 'boss_titan', name: 'OMEGA DINO-TITAN' }
  ];

  const BOSS_STAGES = {
    boss_vice: 0,
    boss_conductor: 3,
    boss_rex: 6,
    boss_fessenden: 7,
    boss_apex: 8,
    boss_museum: 9,
    boss_sewer: 10,
    boss_sky: 11,
    boss_titan: 13,
    boss_secret: 0,
    boss_rival: 8
  };

  const DUMMY_MODES = ['stand', 'block', 'attack'];

  function isDojo() {
    return R.MODES[R.World.modeIdx] && R.MODES[R.World.modeIdx].id === 'dojo';
  }

  R.InputDisplay = {
    recent: [],
    capture(input) {
      if (!input) return;
      const bits = [];
      if (input.dx < -0.3) bits.push('L');
      if (input.dx > 0.3) bits.push('R');
      if (input.dz < -0.3) bits.push('U');
      if (input.dz > 0.3) bits.push('D');
      if (input.attackPressed) bits.push('J');
      if (input.heavyPressed) bits.push('U+');
      if (input.jumpPressed) bits.push('JMP');
      if (input.specialPressed) bits.push('SPC');
      if (input.dashPressed) bits.push('DSH');
      if (input.blockHeld) bits.push('BLK');
      if (input.liftPressed) bits.push('ACT');
      if (input.strikerPressed) bits.push('STRK');
      if (input.tauntPressed) bits.push('TNT');
      if (input.ragePressed) bits.push('SUP');
      if (!bits.length) return;
      const label = bits.join(' ');
      if (this.recent[0] !== label) this.recent.unshift(label);
      if (this.recent.length > 8) this.recent.length = 8;
    }
  };

  R.DojoTools = {
    trials: TRIALS,
    bosses: BOSSES,
    dummyModes: DUMMY_MODES,
    note(kind) {
      const Wd = R.World;
      const trial = Wd.dojoTrial;
      if (!trial || trial.result || !isDojo()) return;
      trial.progress[kind] = (trial.progress[kind] || 0) + 1;
      const def = TRIALS[trial.idx];
      const done = Object.keys(def.need).every((k) => (trial.progress[k] || 0) >= def.need[k]);
      if (done) {
        trial.result = 'CLEAR';
        trial.resultT = 2.4;
        if (R.Audio.confirm) R.Audio.confirm();
      }
    },
    startTrial(idx) {
      const Wd = R.World;
      if (!isDojo() || Wd.state !== 'playing') return;
      const i = ((idx == null ? (Wd.dojoTrialIdx || 0) : idx) + TRIALS.length) % TRIALS.length;
      Wd.dojoTrialIdx = i;
      Wd.dojoTrial = { idx: i, t: TRIALS[i].time, progress: {}, result: null, resultT: 0 };
      if (R.Audio.select) R.Audio.select();
    },
    cycleBoss() {
      const Wd = R.World;
      if (!isDojo() || Wd.state !== 'playing' || !R.Engine || !R.Engine.dojoSpawnBoss) return;
      Wd.dojoBossIdx = ((Wd.dojoBossIdx == null ? -1 : Wd.dojoBossIdx) + 1) % BOSSES.length;
      R.Engine.dojoSpawnBoss(BOSSES[Wd.dojoBossIdx].type);
    },
    cycleDummy() {
      const Wd = R.World;
      if (!isDojo()) return;
      const cur = DUMMY_MODES.indexOf(Wd.dojoDummyMode || 'stand');
      Wd.dojoDummyMode = DUMMY_MODES[(cur + 1) % DUMMY_MODES.length];
      if (R.Audio.select) R.Audio.select();
    },
    toggleInputDisplay() {
      R.World.inputDisplay = !R.World.inputDisplay;
      if (R.Audio.select) R.Audio.select();
    },
    update(dt) {
      const Wd = R.World;
      const trial = Wd.dojoTrial;
      if (!trial) return;
      if (trial.result) {
        trial.resultT = Math.max(0, (trial.resultT || 0) - dt);
        if (trial.resultT <= 0) Wd.dojoTrial = null;
        return;
      }
      trial.t -= dt;
      if (trial.t <= 0) {
        trial.result = 'FAIL';
        trial.resultT = 2.2;
        if (R.Audio.hurt) R.Audio.hurt();
      }
    }
  };

  function loadJson(key, fallback) {
    try {
      const raw = R.store.get(key, null);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  R.CustomRun = {
    draft: {
      stages: [0, 1, 2],
      bossesOnly: false,
      bosses: [],
      turbo: false,
      ngPlus: false,
      remix: 0,
      diffIdx: 1,
      presetIdx: 0,
      sel: 0
    },
    loadPresets() {
      const arr = loadJson('rook_v9_custom_runs', []);
      return Array.isArray(arr) ? arr : [];
    },
    savePreset(name) {
      const presets = this.loadPresets();
      presets.unshift({
        name: String(name || 'PRESET').slice(0, 16),
        stages: this.draft.stages.slice(),
        bossesOnly: !!this.draft.bossesOnly,
        bosses: (this.draft.bosses || []).slice(),
        turbo: !!this.draft.turbo,
        ngPlus: !!this.draft.ngPlus,
        remix: this.draft.remix || 0,
        diffIdx: this.draft.diffIdx == null ? 1 : this.draft.diffIdx
      });
      R.store.set('rook_v9_custom_runs', JSON.stringify(presets.slice(0, 6)));
    },
    applyPreset(idx) {
      const p = this.loadPresets()[idx];
      if (!p) return;
      this.draft.stages = (p.stages || [0]).slice();
      this.draft.bossesOnly = !!p.bossesOnly;
      this.draft.bosses = (p.bosses || []).slice();
      this.draft.turbo = !!p.turbo;
      this.draft.ngPlus = !!p.ngPlus;
      this.draft.remix = p.remix || 0;
      this.draft.diffIdx = p.diffIdx == null ? 1 : p.diffIdx;
      this.draft.presetIdx = idx;
    },
    open() {
      R.World.state = 'customRun';
      R.World.customSel = 0;
      if (!Array.isArray(this.draft.bosses)) this.draft.bosses = [];
      if (R.Audio.select) R.Audio.select();
    },
    start() {
      const Wd = R.World;
      let stages = (this.draft.stages || []).filter((i) => i >= 0 && i < R.STAGES.length);
      const picked = this.draft.bosses || [];
      if (picked.length) {
        const bossStages = picked.map((id) => BOSS_STAGES[id]).filter((i) => i != null);
        stages = Array.from(new Set(bossStages)).sort((a, b) => a - b);
        this.draft.bossesOnly = true;
      }
      if (!stages.length) return false;
      const aIdx = R.MODES.findIndex((m) => m.id === 'arcade');
      if (aIdx >= 0) Wd.modeIdx = aIdx;
      Wd.diffIdx = this.draft.diffIdx == null ? 1 : this.draft.diffIdx;
      Wd.ngPlus = !!this.draft.ngPlus;
      Wd.turbo15x = !!this.draft.turbo;
      Wd.hyperTurbo = !!this.draft.turbo;
      Wd.stageRemixIdx = this.draft.remix || 0;
      Wd.customRunActive = true;
      Wd.customQueue = stages.slice();
      Wd.customBossesOnly = !!this.draft.bossesOnly || picked.length > 0;
      Wd.customBosses = picked.slice();
      if (R.Engine && R.Engine.startNewGame) R.Engine.startNewGame(Wd.heroIdx || 0, stages[0]);
      Wd.customRunActive = true;
      Wd.customQueue = stages.slice();
      Wd.customBossesOnly = !!this.draft.bossesOnly || picked.length > 0;
      Wd.customBosses = picked.slice();
      if (R.Engine.loadStage) R.Engine.loadStage(stages[0]);
      return true;
    },
    nextStage() {
      const Wd = R.World;
      if (!Wd.customRunActive || !Wd.customQueue) return false;
      const cur = Wd.customQueue.indexOf(Wd.stageIdx);
      const next = cur >= 0 ? Wd.customQueue[cur + 1] : Wd.customQueue[0];
      if (next == null) {
        Wd.customRunActive = false;
        return false;
      }
      if (R.Engine && R.Engine.loadStage) R.Engine.loadStage(next);
      return true;
    }
  };

  const CONTRACT_POOL = [
    { id: 'nodmg', name: 'NO DAMAGE', gold: 80 },
    { id: 'nowpn', name: 'NO WEAPONS', gold: 60 },
    { id: 'combo8', name: '8 HIT COMBO', gold: 50 },
    { id: 'fast', name: 'CLEAR UNDER 120S', gold: 70 },
    { id: 'nodeath', name: 'NO DEATHS', gold: 55 }
  ];

  R.StageContracts = {
    start(stageIdx) {
      const Wd = R.World;
      const picks = [];
      for (let i = 0; i < 3; i++) picks.push(CONTRACT_POOL[(stageIdx + i * 2) % CONTRACT_POOL.length]);
      Wd.contracts = picks.map((c) => Object.assign({ done: false, failed: false }, c));
      Wd.contractUsedWeapon = false;
      Wd.contractTookDamage = false;
    },
    noteDamage() {
      const Wd = R.World;
      Wd.contractTookDamage = true;
      (Wd.contracts || []).forEach((c) => {
        if (c.id === 'nodmg') c.failed = true;
      });
    },
    noteWeapon() {
      R.World.contractUsedWeapon = true;
      (R.World.contracts || []).forEach((c) => {
        if (c.id === 'nowpn') c.failed = true;
      });
    },
    settle() {
      const Wd = R.World;
      let gold = 0;
      (Wd.contracts || []).forEach((c) => {
        if (c.failed) return;
        if (c.id === 'nodmg' && !Wd.contractTookDamage) c.done = true;
        if (c.id === 'nowpn' && !Wd.contractUsedWeapon) c.done = true;
        if (c.id === 'combo8' && (Wd.stageMaxCombo || 0) >= 8) c.done = true;
        if (c.id === 'fast' && Wd.time - (Wd.stageStartT || 0) <= 120) c.done = true;
        if (c.id === 'nodeath' && (Wd.stageDeaths || 0) === 0) c.done = true;
        if (c.done) gold += c.gold;
      });
      if (gold > 0) {
        Wd.gold += gold;
        Wd.contractPayout = gold;
      }
      return gold;
    }
  };

  // Time Attack checkpoint splits vs local best.
  R.TimeAttackSplits = {
    load() {
      return loadJson('rook_v9_ta_splits', {});
    },
    note(stageIdx, checkpointX, timeSec) {
      const Wd = R.World;
      if (!R.MODES[Wd.modeIdx] || R.MODES[Wd.modeIdx].id !== 'timeattack') return;
      if (R.Settings && R.Settings.data && (R.Settings.data.gameSpeed === 0.75 || Wd.turbo15x || Wd.hyperTurbo)) {
        Wd.splitMsg = 'SPLITS OFF AT NON-100% SPEED';
        Wd.splitMsgT = 2.0;
        return;
      }
      const all = this.load();
      const key = String(stageIdx);
      const rec = all[key] || { best: {} };
      const ck = String(checkpointX);
      const prev = rec.best[ck];
      const delta = prev != null ? timeSec - prev : 0;
      if (prev == null || timeSec < prev) rec.best[ck] = Math.round(timeSec * 100) / 100;
      all[key] = rec;
      R.store.set('rook_v9_ta_splits', JSON.stringify(all));
      Wd.splitMsg = prev == null ? 'SPLIT ' + timeSec.toFixed(2) + 'S' : 'SPLIT ' + timeSec.toFixed(2) + 'S (' + (delta >= 0 ? '+' : '') + delta.toFixed(2) + ')';
      Wd.splitMsgT = 2.2;
    }
  };

  // Best Dino Tower floor is stored per save slot.
  R.TowerBest = {
    load() {
      return parseInt(R.store.get('rook_v9_tower_best', '0'), 10) || 0;
    },
    note(floor) {
      const best = this.load();
      if (floor > best) R.store.set('rook_v9_tower_best', String(floor));
    }
  };

  // Suspended runs cannot be used to cheat Ironman or reroll seeds.
  R.SuspendRun = {
    key: 'rook_v9_suspend',
    canSuspend() {
      const Wd = R.World;
      const mode = R.MODES[Wd.modeIdx] && R.MODES[Wd.modeIdx].id;
      if (!Wd.player || Wd.state === 'title' || Wd.state === 'dojo') return false;
      if (mode === 'ironman' || mode === 'dojo') return false;
      if (Wd.ironmanActive) return false;
      return Wd.state === 'playing' || Wd.state === 'paused' || Wd.state === 'shop' || Wd.state === 'stageClear' || Wd.state === 'towerMap' || Wd.state === 'storyMap';
    },
    save() {
      if (!this.canSuspend()) return false;
      const Wd = R.World;
      const p = Wd.player;
      const towerInRoom = !!(Wd.tower && Wd.tower.currentRoom && Wd.state !== 'towerMap');
      const snap = {
        modeIdx: Wd.modeIdx,
        heroIdx: Wd.heroIdx,
        stageIdx: Wd.stageIdx,
        score: Wd.score,
        gold: Wd.gold,
        lives: Wd.lives,
        continues: Wd.continues,
        hp: p.hp,
        maxHp: p.maxHp,
        rage: p.rage,
        guard: p.guard,
        maxGuard: p.maxGuard,
        powerBonus: p.powerBonus,
        rageMult: p.rageMult,
        critAdd: p.critAdd,
        weapon: p.weapon,
        mountedRaptor: p.mountedRaptor || null,
        mountKind: p.mountKind || (p.mountedRaptor && p.mountedRaptor.kind) || null,
        checkpointX: Wd.checkpointX || 0,
        ngPlus: !!Wd.ngPlus,
        turbo: !!(Wd.turbo15x || Wd.hyperTurbo),
        remix: Wd.stageRemixIdx || 0,
        storyActive: !!Wd.storyActive,
        storyNodeIdx: Wd.storyNodeIdx || 0,
        dailyDate: Wd.dailyDate || (R.Daily && R.Daily.dateKey) || null,
        dailyMod: Wd.dailyMod || null,
        weekly: !!Wd.weeklyActive,
        weeklyMod: Wd.weeklyActive && R.Weekly ? R.Weekly.mod : null,
        customRunActive: !!Wd.customRunActive,
        customQueue: Wd.customQueue || null,
        customBossesOnly: !!Wd.customBossesOnly,
        customBosses: Wd.customBosses || null,
        tower: Wd.tower ? JSON.parse(JSON.stringify(Wd.tower)) : null,
        towerInRoom: towerInRoom,
        runState: Wd.state,
        endlessWave: Wd.endlessWave || 1,
        rushIdx: Wd.rushIdx || 0,
        rushTimer: Wd.rushTimer || 0,
        diffIdx: Wd.diffIdx,
        seed: R.Randomizer ? R.Randomizer.seed : null,
        playerX: p.x,
        playerZ: p.z,
        clearedZoneIndices: (Wd.stageZones || []).map((z, i) => (z.cleared ? i : -1)).filter((i) => i >= 0),
        zonesCleared: Wd.zonesCleared || 0,
        branchChosen: Wd.branchChosen || null,
        activeMutators: (Wd.activeMutators || []).slice(),
        contracts: Wd.contracts ? JSON.parse(JSON.stringify(Wd.contracts)) : null,
        contractTookDamage: !!Wd.contractTookDamage,
        contractUsedWeapon: !!Wd.contractUsedWeapon,
        stageMaxCombo: Wd.stageMaxCombo || 0,
        stageDeaths: Wd.stageDeaths || 0,
        stageDodges: Wd.stageDodges || 0,
        stageHits: Wd.stageHits || 0,
        stageElapsed: Math.max(0, (Wd.time || 0) - (Wd.stageStartT || 0)),
        taTimer: Wd.taTimer || 0,
        taSampleT: Wd.taSampleT || 0,
        taGhostRec: Array.isArray(Wd.taGhostRec) ? Wd.taGhostRec.slice() : [],
        bossActive: !!Wd.bossActive,
        bountyTimer: Wd.bountyTimer || 0,
        lifeShards: Wd.lifeShards || 0,
        rookFound: (Wd.rookLetters || []).map((rl) => !!rl.found),
        rookFoundCount: Wd.rookFoundCount || 0,
        stance: p.stance || 'speed',
        phoenixLeft: p.phoenixLeft || 0,
        maxCombo: Wd.maxCombo || 0,
        kos: Wd.kos || 0,
        stylePts: Wd.stylePts || 0,
        shopVan: Wd.shopVan ? JSON.parse(JSON.stringify(Wd.shopVan)) : null,
        weather: Wd.weather || null,
        mounts: (Wd.mounts || []).map((m) => ({ x: m.x, z: m.z, kind: m.kind || 'raptor', tooFarT: m.tooFarT || 0 })),
        lockMaxX: Wd.lockMaxX || 0,
        enemies: (Wd.enemies || []).filter((e) => e && e.hp > 0 && e.state !== 'dead').map((e) => ({
          type: e.type || (e.def && (e.def.id || e.def.type)) || 'punk',
          x: e.x,
          z: e.z,
          y: e.y || 0,
          hp: e.hp,
          maxHp: e.maxHp,
          elite: e.elite || null,
          facing: e.facing || 1,
          state: e.state || 'idle'
        })),
        pickups: (Wd.pickups || []).map((pk) => ({
          x: pk.x, z: pk.z, y: pk.y || 0, vx: pk.vx || 0, vy: pk.vy || 0, t: pk.t || 0,
          kind: pk.kind, id: pk.id, uses: pk.uses, maxUses: pk.maxUses,
          elem: pk.elem || null, elemName: pk.elemName || null, elemColor: pk.elemColor || null,
          infusion: pk.infusion || null, life: pk.life == null ? 24 : pk.life, noPickupT: pk.noPickupT || 0
        })),
        props: (Wd.props || []).map((pr) => ({
          type: pr.type, x: pr.x, z: pr.z, hp: pr.hp, maxHp: pr.maxHp, drop: pr.drop || null
        })),
        ts: Date.now()
      };
      R.store.set(this.key, JSON.stringify(snap));
      return true;
    },
    load() {
      return loadJson(this.key, null);
    },
    clear() {
      R.store.remove(this.key);
    },
    resume() {
      const snap = this.load();
      if (!snap || !R.Engine) return false;
      const mode = R.MODES[snap.modeIdx] && R.MODES[snap.modeIdx].id;
      if (mode === 'ironman') return false;
      const Wd = R.World;
      Wd.modeIdx = snap.modeIdx || 0;
      Wd.heroIdx = snap.heroIdx || 0;
      Wd.diffIdx = snap.diffIdx == null ? 1 : snap.diffIdx;
      Wd.ngPlus = !!snap.ngPlus;
      Wd.turbo15x = !!snap.turbo;
      Wd.hyperTurbo = !!snap.turbo;
      Wd.stageRemixIdx = snap.remix || 0;
      Wd.customRunActive = !!snap.customRunActive;
      Wd.customQueue = snap.customQueue || null;
      Wd.customBossesOnly = !!snap.customBossesOnly;
      Wd.customBosses = snap.customBosses || null;
      Wd.weeklyActive = !!snap.weekly;
      if (snap.dailyMod) Wd.dailyMod = snap.dailyMod;
      if (snap.dailyDate) Wd.dailyDate = snap.dailyDate;
      if (snap.weeklyMod) Wd.dailyMod = snap.weeklyMod;
      if (snap.seed && R.Randomizer && R.Randomizer.setSeed) R.Randomizer.setSeed(snap.seed);
      Wd.resumingRun = true;
      const rushMode = mode === 'bossrush' || mode === 'bossrushex';
      const waveMode = mode === 'daily' || mode === 'endless';
      if (snap.storyActive) {
        Wd.storyActive = true;
        Wd.storyNodeIdx = snap.storyNodeIdx || 0;
        const node = R.STORY_NODES && R.STORY_NODES[Wd.storyNodeIdx];
        if (R.Engine.startNewGame) R.Engine.startNewGame(Wd.heroIdx, node ? node.stageIdx : snap.stageIdx || 0);
        Wd.storyActive = true;
        Wd.storyNodeIdx = snap.storyNodeIdx || 0;
        if (snap.runState === 'storyMap' && R.Engine.openStoryMap) {
          R.Engine.openStoryMap(Wd.storyNodeIdx);
        } else if (node && R.Engine.loadStage) {
          R.Engine.loadStage(node.stageIdx);
        }
      } else if (mode === 'tower') {
        if (R.Engine.startNewGame) R.Engine.startNewGame(Wd.heroIdx, 0);
        if (snap.tower) {
          Wd.tower = snap.tower;
          const inRoom = snap.towerInRoom != null ? !!snap.towerInRoom : !!(snap.tower.currentRoom && snap.runState !== 'towerMap');
          if (inRoom && snap.tower.currentRoom && R.Engine.enterTowerRoom) {
            const idx = Math.max(0, (snap.tower.choices || []).findIndex((c) => c && snap.tower.currentRoom && c.type === snap.tower.currentRoom.type));
            R.Engine.enterTowerRoom(idx < 0 ? 0 : idx);
          } else {
            Wd.tower.currentRoom = null;
            Wd.state = 'towerMap';
          }
        }
      } else {
        if (R.Engine.startNewGame) R.Engine.startNewGame(Wd.heroIdx, snap.stageIdx || 0);
        Wd.heroIdx = snap.heroIdx || 0;
        if (snap.dailyMod) Wd.dailyMod = snap.dailyMod;
        if (snap.dailyDate) Wd.dailyDate = snap.dailyDate;
        if (rushMode && R.Engine.spawnBossRushRound) {
          R.Engine.spawnBossRushRound(snap.rushIdx || 0);
        } else if (waveMode) {
          Wd.state = 'playing';
          if (R.Engine.spawnEndlessWave) R.Engine.spawnEndlessWave(snap.endlessWave || 1);
        } else if (R.Engine.loadStage) {
          Wd.customRunActive = !!snap.customRunActive;
          Wd.customBossesOnly = !!snap.customBossesOnly;
          Wd.customBosses = snap.customBosses || null;
          Wd.customQueue = snap.customQueue || null;
          R.Engine.loadStage(snap.stageIdx || 0);
        }
      }
      if (R.Engine.restoreSuspendCombat && (waveMode || mode === 'tower' || rushMode)) {
        R.Engine.restoreSuspendCombat(snap);
      } else if (R.Engine.restoreSuspendCombat && snap.runState !== 'storyMap' && snap.runState !== 'towerMap') {
        // Stage loads rebuild props and mounts. Put the saved ground state back without
        // replacing the fight: unfinished zones spawn again on the next tick.
        R.Engine.restoreSuspendCombat({
          pickups: snap.pickups,
          props: snap.props,
          mounts: snap.mounts
        });
      }
      Wd.resumingRun = false;
      Wd.score = snap.score || 0;
      Wd.gold = snap.gold || 0;
      Wd.lives = snap.lives || 1;
      Wd.continues = snap.continues || 0;
      Wd.diffIdx = snap.diffIdx == null ? Wd.diffIdx : snap.diffIdx;
      Wd.heroIdx = snap.heroIdx || 0;
      Wd.storyActive = !!snap.storyActive;
      Wd.storyNodeIdx = snap.storyNodeIdx || 0;
      Wd.customRunActive = !!snap.customRunActive;
      Wd.customQueue = snap.customQueue || null;
      Wd.customBossesOnly = !!snap.customBossesOnly;
      Wd.customBosses = snap.customBosses || null;
      Wd.weeklyActive = !!snap.weekly;
      Wd.endlessWave = snap.endlessWave || Wd.endlessWave || 1;
      Wd.rushIdx = snap.rushIdx || 0;
      Wd.rushTimer = snap.rushTimer || 0;
      Wd.activeMutators = Array.isArray(snap.activeMutators) ? snap.activeMutators.slice() : [];
      if (snap.contracts) Wd.contracts = snap.contracts;
      Wd.contractTookDamage = !!snap.contractTookDamage;
      Wd.contractUsedWeapon = !!snap.contractUsedWeapon;
      Wd.stageMaxCombo = snap.stageMaxCombo || 0;
      Wd.stageDeaths = snap.stageDeaths || 0;
      Wd.stageDodges = snap.stageDodges || 0;
      Wd.stageHits = snap.stageHits || 0;
      Wd.zonesCleared = snap.zonesCleared || 0;
      if (snap.branchChosen) Wd.branchChosen = snap.branchChosen;
      if (snap.stageElapsed != null) Wd.stageStartT = (Wd.time || 0) - snap.stageElapsed;
      if (snap.taTimer != null) Wd.taTimer = snap.taTimer;
      if (snap.taSampleT != null) Wd.taSampleT = snap.taSampleT;
      if (Array.isArray(snap.taGhostRec)) Wd.taGhostRec = snap.taGhostRec.slice();
      if (snap.dailyMod) Wd.dailyMod = snap.dailyMod;
      if (snap.dailyDate) {
        Wd.dailyDate = snap.dailyDate;
        Wd.resumedDailyDate = snap.dailyDate;
      }
      if (snap.weeklyMod) Wd.dailyMod = snap.weeklyMod;
      if (snap.remix != null) Wd.stageRemixIdx = snap.remix || 0;
      if (snap.tower && mode === 'tower') Wd.tower = snap.tower;
      if (snap.lifeShards != null) Wd.lifeShards = snap.lifeShards;
      if (snap.maxCombo != null) Wd.maxCombo = snap.maxCombo;
      if (snap.kos != null) Wd.kos = snap.kos;
      if (snap.stylePts != null) Wd.stylePts = snap.stylePts;
      if (snap.bountyTimer != null) Wd.bountyTimer = snap.bountyTimer;
      if (snap.weather !== undefined) Wd.weather = snap.weather;
      if (snap.shopVan !== undefined) Wd.shopVan = snap.shopVan;
      if (Array.isArray(snap.mounts)) Wd.mounts = snap.mounts.map((m) => ({ x: m.x, z: m.z, kind: m.kind || 'raptor', tooFarT: m.tooFarT || 0 }));
      if (snap.lockMaxX) Wd.lockMaxX = snap.lockMaxX;
      if (Array.isArray(snap.rookFound) && Wd.rookLetters) {
        Wd.rookLetters.forEach((rl, i) => { rl.found = !!snap.rookFound[i]; });
        Wd.rookFoundCount = snap.rookFoundCount || Wd.rookLetters.filter((rl) => rl.found).length;
      }
      if (Wd.player) {
        if (snap.stance) Wd.player.stance = snap.stance;
        if (snap.phoenixLeft != null) Wd.player.phoenixLeft = snap.phoenixLeft;
        if (snap.maxHp) Wd.player.maxHp = snap.maxHp;
        Wd.player.hp = Math.max(1, Math.min(Wd.player.maxHp, snap.hp || Wd.player.maxHp));
        Wd.player.rage = snap.rage || 0;
        if (snap.maxGuard) Wd.player.maxGuard = snap.maxGuard;
        if (snap.guard != null) Wd.player.guard = snap.guard;
        if (snap.powerBonus != null) Wd.player.powerBonus = snap.powerBonus;
        if (snap.rageMult != null) Wd.player.rageMult = snap.rageMult;
        if (snap.critAdd != null) Wd.player.critAdd = snap.critAdd;
        Wd.player.weapon = snap.weapon || null;
        Wd.player.mountedRaptor = snap.mountedRaptor || null;
        if (snap.mountKind) Wd.player.mountKind = snap.mountKind;
        const arcadeLike = !waveMode && !rushMode && mode !== 'tower';
        const resumeX = arcadeLike ? (snap.checkpointX || snap.playerX || Wd.player.x) : (snap.playerX || Wd.player.x);
        Wd.player.x = resumeX;
        if (snap.playerZ) Wd.player.z = snap.playerZ;
        Wd.checkpointX = snap.checkpointX || 0;
        Wd.camX = Math.max(0, resumeX - 180);
        const cleared = Array.isArray(snap.clearedZoneIndices) ? snap.clearedZoneIndices : [];
        (Wd.stageZones || []).forEach((z, i) => {
          if (cleared.indexOf(i) >= 0) {
            z.triggered = true;
            z.cleared = true;
          } else {
            z.triggered = false;
            z.cleared = false;
          }
        });
        Wd.activeZone = null;
        Wd.zoneQueue = [];
      }
      const towerMap = mode === 'tower' && !(snap.towerInRoom != null ? snap.towerInRoom : (snap.tower && snap.tower.currentRoom && snap.runState !== 'towerMap'));
      Wd.state = towerMap ? 'towerMap' : (snap.runState === 'storyMap' ? 'storyMap' : 'playing');
      this.clear();
      return true;
    }
  };
})(window.ROOK);
