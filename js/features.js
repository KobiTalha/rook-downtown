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
    { type: 'boss_titan', name: 'OMEGA DINO-TITAN' }
  ];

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
      turbo: false,
      ngPlus: false,
      remix: 0,
      diffIdx: 1,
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
        turbo: !!this.draft.turbo,
        ngPlus: !!this.draft.ngPlus,
        remix: this.draft.remix || 0,
        diffIdx: this.draft.diffIdx || 1
      });
      R.store.set('rook_v9_custom_runs', JSON.stringify(presets.slice(0, 6)));
    },
    applyPreset(idx) {
      const p = this.loadPresets()[idx];
      if (!p) return;
      this.draft.stages = (p.stages || [0]).slice();
      this.draft.bossesOnly = !!p.bossesOnly;
      this.draft.turbo = !!p.turbo;
      this.draft.ngPlus = !!p.ngPlus;
      this.draft.remix = p.remix || 0;
      this.draft.diffIdx = p.diffIdx || 1;
    },
    open() {
      R.World.state = 'customRun';
      R.World.customSel = 0;
      if (R.Audio.select) R.Audio.select();
    },
    start() {
      const Wd = R.World;
      const stages = (this.draft.stages || []).filter((i) => i >= 0 && i < R.STAGES.length);
      if (!stages.length) return false;
      const aIdx = R.MODES.findIndex((m) => m.id === 'arcade');
      if (aIdx >= 0) Wd.modeIdx = aIdx;
      Wd.diffIdx = this.draft.diffIdx || 1;
      Wd.ngPlus = !!this.draft.ngPlus;
      Wd.turbo15x = !!this.draft.turbo;
      Wd.hyperTurbo = !!this.draft.turbo;
      Wd.stageRemixIdx = this.draft.remix || 0;
      Wd.customRunActive = true;
      Wd.customQueue = stages.slice();
      Wd.customBossesOnly = !!this.draft.bossesOnly;
      if (R.Engine && R.Engine.startNewGame) R.Engine.startNewGame(Wd.heroIdx || 0, stages[0]);
      Wd.customRunActive = true;
      Wd.customQueue = stages.slice();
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
})(window.ROOK);
