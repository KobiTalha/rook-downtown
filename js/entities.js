'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS (v4.0.0 ULTIMATE ARCADE EDITION)
   - Difficulty Modes (EASY / ARCADE / MANIAC)
   - 3 Game Modes: ARCADE (+ Gold Mini-Shop), BOSS RUSH, ENDLESS SURVIVAL
   - RAGE / OVERDRIVE Mode (1.75x Power, 1.25x Speed, Free Specials!)
   - Friendly Triceratops Stampede (smash Dino Cages!)
   - Lift & Throw Barrels/Crates (E or Up+Attack!)
   - Dynamic Weather (Stage 1 Dusk->Midnight, Stage 4 Lightning/Thunder)
   - Secret 4th Hero Unlock (CYBER-ROOK) & Arcade Attract Mode Timer
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  const { W, H, Z_MIN, Z_MAX, Z_HIT_DEPTH, GRAVITY, clamp, rand, irand, TAU } = R;

  R.World = {
    state: 'title', // title | select | stageIntro | bossDialogue | playing | stageClear | shop | paused | nameEntry | gameover | victory
    stateTimer: 0,
    time: 0,
    titleIdle: 0, // drives Arcade Attract Mode!
    stageIdx: 0,
    heroIdx: 0,
    modeIdx: 0, // 0=arcade, 1=bossrush, 2=endless
    diffIdx: 1, // 0=easy, 1=arcade, 2=maniac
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
    dayProgress: 0, // 0 sunset -> 1 midnight (Stage 1)
    lightning: 0,
    lightningX: 480,
    lightningT: 5.5,

    // Special Mode sub-state (Boss Rush & Endless Survival)
    rushIdx: 0,
    rushTimer: 0,
    endlessWave: 1,
    endlessDelay: 0,

    // Entities
    player: null,
    enemies: [],
    allies: [], // Friendly Triceratops Stampede!
    props: [],
    geysers: [],
    pickups: [],
    projectiles: [],
    particles: [],
    popups: [],

    // Bonus Stage ("SMASH THE CAR!")
    bonusCar: null,
    bonusTimer: 30,
    bonusResult: null,

    // Stage 2 Cadillac driving
    car: null,
    roadDist: 0,
    roadHazards: [],
    roadBoss: null,
    roadSpawnT: 0,
    chaseRex: null,

    // v5.0.0 Legendary Arcade Edition state
    slashes: [],
    cracks: [],
    shockwaves: [],
    reticles: [],
    mounts: [],
    medalToasts: [],
    koSlowMoT: 0,
    koBannerT: 0,
    parrySlowT: 0,
    pauseSel: 0,
    prevMenuState: 'title',
    challengeBannerT: 0,
    copyMsgT: 0
  };

  function getDiff() {
    return R.DIFFICULTIES[R.World.diffIdx] || R.DIFFICULTIES[1];
  }

  function getMode() {
    return R.MODES[R.World.modeIdx] || R.MODES[0];
  }

  function unlockMedal(id) {
    if (!R.Medals) return;
    const meta = R.Medals.unlock(id);
    if (!meta) return;
    R.Audio.medal();
    R.World.medalToasts.push({
      name: meta.name,
      desc: meta.desc,
      color: meta.color || '#fde047',
      t: 0,
      life: 3.4
    });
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
      popup(W / 2, 130, 'CYBER-ROOK UNLOCKED!', '#22d3ee', 3.0);
    }
  }

  function addScore(pts) {
    const Wd = R.World;
    Wd.score += Math.round(pts * getDiff().scoreMult);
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
      popup(Wd.camX + W / 2, 165, 'CHALLENGE BEATEN! +2000', '#4ade80', 3.1);
    }
    checkSecretUnlock();
  }

  function addGold(amount, x, y) {
    if (!amount) return;
    R.World.gold += amount;
    if (x != null && y != null) popup(x, y, '+' + amount + 'G', '#facc15', 1.65);
  }

  function popup(x, y, text, color, scale) {
    R.World.popups.push({
      x,
      y,
      text: String(text),
      color: color || '#fde047',
      scale: scale || 2,
      t: 0,
      life: 0.98
    });
  }

  function burst(x, y, n, colors, speed, life, size, grav, shape) {
    const parts = R.World.particles;
    for (let i = 0; i < n; i++) {
      if (parts.length > 560) parts.shift();
      const a = rand(0, TAU);
      const s = rand(speed * 0.25, speed);
      parts.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - speed * 0.22,
        t: 0,
        life: rand(life * 0.55, life),
        size: rand(size * 0.55, size),
        color: colors[irand(0, colors.length - 1)],
        grav: grav == null ? 680 : grav,
        shape: shape || 'rect',
        rot: rand(0, TAU),
        vr: rand(-11, 11)
      });
    }
  }

  function dust(x, z, n) {
    const parts = R.World.particles;
    for (let i = 0; i < n; i++) {
      if (parts.length > 560) parts.shift();
      parts.push({
        x: x + rand(-14, 14),
        y: z + rand(-3, 3),
        vx: rand(-55, 55),
        vy: rand(-34, -8),
        t: 0,
        life: rand(0.28, 0.55),
        size: rand(4, 10),
        color: 'rgba(203,190,170,',
        grav: -35,
        shape: 'dust',
        rot: 0,
        vr: 0
      });
    }
  }

  function hitSpark(x, y, heavy) {
    const parts = R.World.particles;
    parts.push({
      x,
      y,
      vx: 0,
      vy: 0,
      t: 0,
      life: heavy ? 0.2 : 0.14,
      size: heavy ? 34 : 22,
      color: heavy ? '#fde047' : '#ffffff',
      grav: 0,
      shape: 'star',
      rot: rand(0, TAU),
      vr: 0
    });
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

  function explodeArea(x, z, radius, dmg, label) {
    const Wd = R.World;
    R.Audio.boom();
    Wd.shake = Math.max(Wd.shake, 15);
    Wd.flash = 0.28;
    spawnCrack(x, z, Math.max(36, radius * 0.26));
    burst(x, z - 28, 52, ['#ef4444', '#f97316', '#fde047', '#fff', '#475569'], 400, 0.78, 7, 250);
    if (label) popup(x, z - 94, label, '#fde047', 3);
    hitPropsInRange(x - radius * 0.7, z, radius * 1.4, 1);
    for (const e of Wd.enemies) {
      if (e.state === 'dead') continue;
      if (Math.abs(e.x - x) < radius && Math.abs(e.z - z) < radius * 0.52) {
        damageEnemy(e, dmg, (e.x >= x ? 1 : -1) * 350, 380, true, e.x, e.z - 52);
      }
    }
    if (Wd.bonusCar && Wd.bonusCar.hp > 0 && Math.abs(Wd.bonusCar.x - x) < radius + 75) {
      damageBonusCar(dmg, x);
    }
  }

  /* ------------------------------------------------------------------------
     FRIENDLY TRICERATOPS STAMPEDE!
     ------------------------------------------------------------------------ */
  function spawnTriceratops(z) {
    const Wd = R.World;
    R.Audio.stampede();
    unlockMedal('dinorider');
    Wd.shake = Math.max(Wd.shake, 12);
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
     ENTITY FACTORIES
     ------------------------------------------------------------------------ */
  function createPlayer(heroIdx) {
    const hero = R.HEROES[heroIdx] || R.HEROES[0];
    return {
      hero,
      x: 190,
      z: 420,
      y: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      facing: 1,
      hp: hero.maxHp,
      maxHp: hero.maxHp,
      rage: 0,
      rageT: 0, // >0 means OVERDRIVE active!
      powerBonus: 1.0, // upgraded in Garage Shop
      carrying: null, // { type: 'crate'|'barrel', drop }
      mountedRaptor: null, // { hp: 3, maxHp: 3 }
      dodgeWindow: 0,
      state: 'idle',
      stateT: 0,
      anim: 0,
      comboStep: 0,
      comboWindow: 0,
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
      dashing: false
    };
  }

  function createEnemy(typeId, x, z, hpScale) {
    const def = R.ENEMY_TYPES[typeId] || R.ENEMY_TYPES.punk;
    const diff = getDiff();
    const scaledHp = Math.max(20, Math.round(def.hp * diff.enemyHp * (hpScale || 1)));
    return {
      id: Math.random().toString(36).slice(2, 8),
      type: typeId,
      def,
      x,
      z: clamp(z, Z_MIN + 8, Z_MAX - 8),
      y: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      facing: -1,
      hp: scaledHp,
      maxHp: scaledHp,
      state: 'approach',
      stateT: 0,
      aiT: rand(0.35, 1.0),
      specialCd: rand(3.0, 5.2),
      anim: rand(0, 10),
      flash: 0,
      hitDealt: false,
      flankSide: Math.random() < 0.5 ? -1 : 1,
      flankZ: rand(-26, 26),
      armorHits: def.armor || 0,
      bossPhase: 1
    };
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
    Wd.bossDialog = { name, role, quote, type, timer: 2.5 };
    Wd.state = 'bossDialogue';
    R.Audio.playMusic('boss');
    if (type === 'boss_rex') R.Audio.roar();
    else if (type === 'boss_conductor') R.Audio.trainHorn();
    else R.Audio.confirm();
  }

  /* ------------------------------------------------------------------------
     STAGE & SPECIAL MODE LOADING (Arcade, Boss Rush, Endless Survival)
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
    Wd.bossRef = null;
    Wd.bossDialog = null;
    Wd.lastHitEnemy = null;
    Wd.lastHitTimer = 0;
    Wd.enemies = [];
    Wd.allies = [];
    Wd.geysers = [];
    Wd.pickups = [];
    Wd.projectiles = [];
    Wd.particles = [];
    Wd.popups = [];
    Wd.slashes = [];
    Wd.cracks = [];
    Wd.shockwaves = [];
    Wd.reticles = [];
    Wd.mounts = [];
    Wd.koSlowMoT = 0;
    Wd.koBannerT = 0;
    Wd.parrySlowT = 0;
    Wd.roadHazards = [];
    Wd.roadBoss = null;
    Wd.roadDist = 0;
    Wd.roadSpawnT = 1.0;
    Wd.chaseRex = null;
    Wd.bonusCar = null;
    Wd.bonusResult = null;
    Wd.dayProgress = 0;
    Wd.lightning = 0;
    Wd.lightningT = rand(4.5, 8.5);
  }

  function loadStage(idx) {
    const Wd = R.World;
    Wd.stageIdx = idx;
    const st = R.STAGES[idx];
    resetArenaEntities();
    Wd.lockMaxX = st.length;

    if (!Wd.player) {
      Wd.player = createPlayer(Wd.heroIdx);
    } else {
      const p = Wd.player;
      p.x = st.mode === 'bonusCar' ? 230 : 180;
      p.z = 425;
      p.y = 0;
      p.vx = 0;
      p.vz = 0;
      p.vy = 0;
      p.facing = 1;
      p.state = 'idle';
      p.stateT = 0;
      p.grabTarget = null;
      p.carrying = null;
      p.mountedRaptor = null;
      p.dodgeWindow = 0;
      p.invuln = 1.4;
      p.hp = clamp(p.hp + Math.round(p.maxHp * 0.35), 1, p.maxHp);
    }

    Wd.props = (st.props || []).map((pr) => ({
      type: pr.type,
      x: pr.x,
      z: pr.z,
      hp: pr.type === 'parkedCar' ? 6 : 2,
      maxHp: pr.type === 'parkedCar' ? 6 : 2,
      wobble: 0,
      drop: pr.drop
    }));

    Wd.mounts = (st.mounts || []).map((m) => ({ x: m.x, z: m.z }));

    Wd.stageZones = (st.zones || []).map((z) => ({
      triggerX: z.triggerX,
      lockX: z.lockX,
      boss: !!z.boss,
      triggered: false,
      cleared: false,
      spawns: z.spawns.map((s) => Object.assign({}, s))
    }));

    if (st.mode === 'bonusCar') {
      Wd.bonusTimer = st.timeLimit || 30;
      Wd.bonusCar = { x: 495, z: 420, hp: 260, maxHp: 260, wobble: 0, flash: 0, wrecked: false };
      Wd.car = null;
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
    } else {
      Wd.car = null;
    }

    Wd.state = 'stageIntro';
    Wd.stateTimer = 2.1;
    R.Audio.playMusic(st.music);
    if (st.mode === 'cadillac') R.Audio.engineRev();
    if (st.theme === 'train') R.Audio.trainHorn();
  }

  // BOSS RUSH GAUNTLET
  const RUSH_BOSSES = [
    { type: 'boss_vice', stageIdx: 0 },
    { type: 'boss_conductor', stageIdx: 3 },
    { type: 'boss_rex', stageIdx: 4 }
  ];

  function spawnBossRushRound(idx) {
    const Wd = R.World;
    Wd.rushIdx = idx;
    const entry = RUSH_BOSSES[idx];
    Wd.stageIdx = entry.stageIdx;
    resetArenaEntities();
    Wd.lockMaxX = W;
    Wd.player.x = 200;
    Wd.player.z = 420;
    Wd.player.y = 0;
    Wd.player.carrying = null;
    Wd.player.mountedRaptor = null;
    Wd.player.hp = clamp(Wd.player.hp + 45, 1, Wd.player.maxHp);
    Wd.props = [
      { type: 'crate', x: 170, z: 365, hp: 2, maxHp: 2, wobble: 0, drop: { kind: 'item', id: 'bbq' } },
      { type: 'barrel', x: 780, z: 465, hp: 2, maxHp: 2, wobble: 0, drop: { kind: 'weapon', id: idx === 2 ? 'bazooka' : 'uzi' } }
    ];
    const boss = createEnemy(entry.type, W - 160, 415);
    Wd.bossRef = boss;
    Wd.bossActive = true;
    Wd.enemies.push(boss);
    showBossDialogue(boss.def.name, 'BOSS RUSH ' + (idx + 1) + '/3', boss.def.quote, entry.type);
  }

  // ENDLESS SURVIVAL ARENA
  function spawnEndlessWave(wave) {
    const Wd = R.World;
    Wd.endlessWave = wave;
    Wd.stageIdx = wave % 2 === 1 ? 0 : 4; // alternates Downtown & Swamp Citadel!
    Wd.lockMaxX = W;
    Wd.dayProgress = clamp((wave - 1) * 0.18, 0, 1);
    popup(W / 2, 155, 'SURVIVAL WAVE ' + wave + '!', '#fde047', 3.4);
    R.Audio.goArrow();

    // Supply drop + occasional Triceratops Cage & Mountable Raptor
    const wPool = ['pipe', 'uzi', 'shotgun', 'bazooka', 'dynamite'];
    Wd.props = [
      { type: 'crate', x: rand(160, 320), z: rand(355, 470), hp: 2, maxHp: 2, wobble: 0, drop: { kind: 'weapon', id: wPool[wave % wPool.length] } },
      { type: wave % 2 === 0 ? 'dinoCage' : 'flameBarrel', x: rand(640, 810), z: rand(360, 470), hp: 2, maxHp: 2, wobble: 0, drop: { kind: 'item', id: 'burger' } }
    ];
    if (wave % 3 === 0 && Wd.mounts.length === 0 && !(Wd.player && Wd.player.mountedRaptor)) {
      Wd.mounts.push({ x: W / 2, z: 430 });
    }

    const hpScale = 1 + (wave - 1) * 0.1;
    if (wave % 4 === 0) {
      const bTypes = ['boss_vice', 'boss_conductor', 'boss_rex'];
      const bType = bTypes[(Math.floor(wave / 4) - 1) % bTypes.length];
      const boss = createEnemy(bType, W - 120, 415, hpScale * 0.85);
      Wd.bossRef = boss;
      Wd.bossActive = true;
      Wd.enemies.push(boss);
      showBossDialogue(boss.def.name, 'SURVIVAL WAVE ' + wave, boss.def.quote, bType);
      return;
    }

    const pool = ['punk', 'knifer', 'raptor', 'shielder', 'brawler', 'gunner', 'spitter'];
    const count = Math.min(3 + wave, 8);
    for (let i = 0; i < count; i++) {
      const t = pool[irand(0, Math.min(pool.length - 1, 1 + wave))];
      const sx = i % 2 === 0 ? W + 50 + i * 35 : -50 - i * 35;
      Wd.enemies.push(createEnemy(t, sx, rand(Z_MIN + 20, Z_MAX - 16), hpScale));
    }
    R.Audio.playMusic(wave % 2 === 1 ? 'street' : 'jungle');
  }

  function startNewGame(heroIdx, startStageIdx) {
    const Wd = R.World;
    const diff = getDiff();
    const mode = getMode();
    Wd.heroIdx = heroIdx;
    Wd.score = 0;
    Wd.gold = 80;
    Wd.scoreSubmitted = false;
    Wd.lives = diff.lives;
    Wd.continues = mode.id === 'arcade' ? 2 : 0;
    Wd.combo = 0;
    Wd.comboTimer = 0;
    Wd.maxCombo = 0;
    Wd.kos = 0;
    Wd.rushTimer = 0;
    Wd.endlessWave = 1;
    Wd.player = createPlayer(heroIdx);

    if (mode.id === 'bossrush') {
      spawnBossRushRound(0);
    } else if (mode.id === 'endless') {
      resetArenaEntities();
      Wd.player.x = 240;
      Wd.player.z = 420;
      Wd.state = 'playing';
      spawnEndlessWave(1);
    } else {
      loadStage(clamp(startStageIdx || 0, 0, R.STAGES.length - 1));
    }
  }

  /* ------------------------------------------------------------------------
     RAGE / OVERDRIVE ACTIVATION
     ------------------------------------------------------------------------ */
  function activateRage(p) {
    if (!p || p.rage < 100 || p.rageT > 0) return false;
    p.rage = 0;
    p.rageT = 8.0;
    p.invuln = Math.max(p.invuln, 0.9);
    R.Audio.rage();
    unlockMedal('overdrive');
    R.World.shake = Math.max(R.World.shake, 11);
    R.World.flash = 0.25;
    popup(p.x, p.z - 122, 'OVERDRIVE!!', '#fde047', 3.1);
    burst(p.x, p.z - 48, 34, ['#fde047', '#f97316', '#ef4444', '#ffffff'], 340, 0.55, 6, 90);
    return true;
  }

  function playerDamageMult(p) {
    return p.hero.power * p.powerBonus * (p.rageT > 0 ? 1.75 : 1.0);
  }

  /* ------------------------------------------------------------------------
     COMBAT & BONUS CAR DAMAGE HELPERS
     ------------------------------------------------------------------------ */
  function registerCombo() {
    const Wd = R.World;
    Wd.combo++;
    Wd.comboTimer = 2.6;
    if (Wd.combo > Wd.maxCombo) Wd.maxCombo = Wd.combo;
    if (Wd.combo >= 8) unlockMedal('combo8');
    if (Wd.player && Wd.player.rageT <= 0) {
      Wd.player.rage = clamp(Wd.player.rage + 7, 0, 100);
    }
  }

  function damageBonusCar(dmg, hitX) {
    const Wd = R.World;
    const bc = Wd.bonusCar;
    if (!bc || bc.wrecked) return;
    bc.hp = Math.max(0, bc.hp - dmg);
    bc.wobble = 0.24;
    bc.flash = 0.12;
    registerCombo();
    addScore(dmg * 6);
    hitSpark(hitX || bc.x, bc.z - 42, dmg >= 22);
    R.Audio.clang();
    Wd.shake = Math.max(Wd.shake, dmg >= 25 ? 8 : 4);
    Wd.hitStop = Math.max(Wd.hitStop, 0.032);
    burst(bc.x + rand(-40, 40), bc.z - 34, 8, ['#cbd5e1', '#38bdf8', '#fde047', '#ef4444'], 250, 0.45, 5);

    if (bc.hp <= 0) {
      bc.wrecked = true;
      R.Audio.boom();
      unlockMedal('carwreck');
      spawnCrack(bc.x, bc.z, 54);
      Wd.shake = 18;
      Wd.flash = 0.35;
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
    if (!e || !e.def || !e.def.shield || bypassShield) return false;
    if (e.state === 'down' || e.state === 'dead' || e.state === 'grabbed' || e.state === 'thrown') return false;
    return Math.sign(attackerX - e.x) === e.facing;
  }

  function blockShieldHit(e, hitX, hitY) {
    R.Audio.shieldClang();
    e.flash = 0.08;
    e.vx = -e.facing * 65;
    hitSpark(hitX != null ? hitX : e.x + e.facing * 20, hitY != null ? hitY : e.z - 52, false);
    popup(e.x, e.z - 102, 'BLOCKED!', '#38bdf8', 1.85);
  }

  function damageEnemy(e, dmg, knockX, knockUp, knockdown, hitX, hitY) {
    const Wd = R.World;
    if (e.state === 'dead') return;
    e.hp -= dmg;
    e.flash = 0.14;
    Wd.lastHitEnemy = e;
    Wd.lastHitTimer = 3.5;
    registerCombo();

    const heavy = knockdown || dmg >= 26;
    hitSpark(hitX != null ? hitX : e.x, hitY != null ? hitY : e.z - e.y - 54, heavy);
    if (heavy) spawnCrack(e.x, e.z, e.def.boss ? 34 : 24);
    Wd.hitStop = Math.max(Wd.hitStop, heavy ? 0.065 : 0.032);
    Wd.shake = Math.max(Wd.shake, heavy ? 8 : 3.5);
    addScore(dmg * (1 + Math.min(Wd.combo, 12) * 0.12));

    if (e.hp <= 0) {
      e.hp = 0;
      e.state = 'dead';
      e.stateT = 0.95;
      e.vx = knockX || Wd.player.facing * 240;
      e.vy = Math.max(knockUp || 380, 320);
      Wd.kos++;
      if (Wd.kos >= 10) unlockMedal('first10');
      addScore(e.def.score);
      addGold(e.def.gold || 25, e.x, e.z - 68);
      popup(e.x, e.z - e.y - 95, e.def.boss ? 'BOSS KO!' : 'KO! +' + e.def.score, '#fde047', e.def.boss ? 3.5 : 2);
      if (e.def.boss) {
        Wd.koSlowMoT = 0.95;
        Wd.koBannerT = 1.65;
        R.Audio.koSlowMo();
        unlockMedal('bosskill');
        if (getDiff().id === 'maniac') unlockMedal('maniac');
        spawnCrack(e.x, e.z, 48);
      } else {
        R.Audio.ko();
      }
      if (e.def.dino) R.Audio.roar();
      Wd.hitStop = Math.max(Wd.hitStop, e.def.boss ? 0.18 : 0.08);
      Wd.shake = Math.max(Wd.shake, e.def.boss ? 16 : 9);

      if (!e.def.boss && Math.random() < 0.25) {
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

    if (!knockdown && e.armorHits > 0 && !e.def.boss) {
      e.armorHits--;
      popup(e.x, e.z - 90, 'ARMOR!', '#94a3b8', 1.6);
      return;
    }

    if (knockdown) {
      e.state = 'down';
      e.stateT = e.def.boss ? 0.55 : 0.85;
      e.vx = knockX || Wd.player.facing * 260;
      e.vy = knockUp || 340;
    } else if (!e.def.boss || Math.random() < 0.45) {
      e.state = 'hurt';
      e.stateT = e.def.boss ? 0.18 : 0.34;
      e.vx = (knockX || Wd.player.facing * 90) * 0.55;
    }
  }

  function damagePlayer(dmg, knockDir, knockdown) {
    const Wd = R.World;
    const p = Wd.player;
    if (!p || p.invuln > 0 || p.state === 'special' || Wd.state !== 'playing') return;

    // PERFECT DODGE / SHADOW COUNTER slow-mo!
    if (p.dodgeWindow > 0 || p.state === 'dash' || (p.state === 'dashAttack' && p.stateT > 0.14)) {
      p.dodgeWindow = 0;
      p.invuln = 0.95;
      p.flash = 0.18;
      Wd.parrySlowT = 0.45;
      if (p.rageT <= 0) p.rage = clamp(p.rage + 18, 0, 100);
      addScore(350);
      R.Audio.parry();
      unlockMedal('parry');
      burst(p.x, p.z - 54, 20, ['#22d3ee', '#ffffff', '#fde047'], 280, 0.36, 4.5, 120);
      popup(p.x, p.z - 120, 'PERFECT DODGE!', '#22d3ee', 2.7);
      return;
    }

    // Mounted Raptor absorbs up to 3 hits before dismounting!
    if (p.mountedRaptor) {
      p.mountedRaptor.hp--;
      p.invuln = 0.85;
      p.flash = 0.22;
      Wd.shake = Math.max(Wd.shake, 7);
      R.Audio.roar();
      hitSpark(p.x, p.z - 48, true);
      if (p.mountedRaptor.hp <= 0) {
        p.mountedRaptor = null;
        p.vy = 260;
        p.vx = (knockDir || -p.facing) * 140;
        popup(p.x, p.z - 118, 'RAPTOR FLED!', '#4ade80', 2.5);
        burst(p.x, p.z - 42, 20, ['#4ade80', '#facc15', '#fff'], 260, 0.45, 5);
      } else {
        popup(p.x, p.z - 118, 'MOUNT HP ' + p.mountedRaptor.hp + '/3', '#4ade80', 2.1);
      }
      return;
    }

    const scaledDmg = Math.max(2, Math.round(dmg * getDiff().enemyDmg));
    if (p.grabTarget) {
      if (p.grabTarget.state === 'grabbed') p.grabTarget.state = 'approach';
      p.grabTarget = null;
    }
    if (p.carrying) {
      // Drop carried prop on hit
      Wd.props.push({ type: p.carrying.type, x: p.x + p.facing * 28, z: p.z, hp: 1, maxHp: 2, wobble: 0.2, drop: p.carrying.drop });
      p.carrying = null;
    }

    p.hp -= scaledDmg;
    p.flash = 0.25;
    if (p.rageT <= 0) p.rage = clamp(p.rage + 10, 0, 100);
    Wd.combo = 0;
    Wd.comboTimer = 0;
    Wd.shake = Math.max(Wd.shake, knockdown ? 10 : 6);
    Wd.flash = 0.24;
    R.Audio.hurt();
    hitSpark(p.x, p.z - p.y - 52, knockdown);
    popup(p.x, p.z - p.y - 102, '-' + scaledDmg, '#f87171', 2.1);

    if (p.hp <= 0) {
      p.hp = 0;
      Wd.lives--;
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
        p.weapon = null;
      }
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
    Wd.pendingOutcome = outcome;
    R.Audio.stopMusic();
    if (outcome === 'victory') {
      if (R.Unlocks.unlockCyber()) {
        R.Audio.unlock();
        popup(W / 2, 130, 'CYBER-ROOK UNLOCKED!', '#22d3ee', 3.0);
      } else {
        R.Audio.stageClear();
      }
    } else {
      R.Audio.gameOver();
    }

    if (!Wd.scoreSubmitted && R.Leaderboard.qualifies(Wd.score) && (outcome === 'victory' || Wd.continues <= 0)) {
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
    enterEndFlow('gameover');
  }

  /* ------------------------------------------------------------------------
     INTERACTIVE STREET PROPS + LIFT & THROW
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

  function tryMountRaptor(p) {
    const Wd = R.World;
    if (p.mountedRaptor || p.carrying || p.y > 0) return false;
    for (let i = 0; i < Wd.mounts.length; i++) {
      const m = Wd.mounts[i];
      if (Math.abs(m.x - p.x) < 62 && Math.abs(m.z - p.z) < 40) {
        Wd.mounts.splice(i, 1);
        p.mountedRaptor = { hp: 3, maxHp: 3 };
        p.weapon = null;
        p.grabTarget = null;
        p.invuln = Math.max(p.invuln, 0.7);
        R.Audio.roar();
        unlockMedal('dinorider');
        burst(p.x, p.z - 40, 18, ['#4ade80', '#fde047', '#ffffff'], 230, 0.4, 5);
        popup(p.x, p.z - 122, 'RAPTOR MOUNT!', '#4ade80', 2.7);
        return true;
      }
    }
    return false;
  }

  function hitPropsInRange(x, z, reach, facing) {
    const Wd = R.World;
    let hitAny = false;
    for (const pr of Wd.props) {
      if (pr.hp <= 0) continue;
      const halfW = pr.type === 'parkedCar' ? 78 : pr.type === 'dinoCage' ? 42 : 22;
      const dx = pr.x - x;
      const dz = Math.abs(pr.z - z);
      if (dz <= Z_HIT_DEPTH + 14 && ((facing > 0 && dx >= -halfW && dx <= reach + halfW * 0.6) || (facing < 0 && dx <= halfW && dx >= -reach - halfW * 0.6))) {
        pr.hp--;
        pr.wobble = 0.22;
        hitAny = true;
        hitSpark(pr.x, pr.z - 32, pr.hp <= 0);
        if (pr.hp <= 0) {
          addScore(pr.type === 'parkedCar' ? 800 : 180);
          addGold(pr.type === 'parkedCar' ? 80 : 20, pr.x, pr.z - 55);
          if (pr.type === 'dinoCage') {
            burst(pr.x, pr.z - 36, 30, ['#94a3b8', '#475569', '#fde047', '#4ade80'], 310, 0.7, 6);
            spawnTriceratops(pr.z);
          } else if (pr.type === 'hydrant') {
            R.Audio.waterSpray();
            Wd.shake = Math.max(Wd.shake, 7);
            Wd.geysers.push({ x: pr.x, z: pr.z, t: 0, life: 4.0, hitCd: 0 });
            popup(pr.x, pr.z - 92, 'HYDRO BLAST!', '#38bdf8', 2.4);
            burst(pr.x, pr.z - 22, 26, ['#38bdf8', '#bae6fd', '#ffffff'], 280, 0.55, 5, 420);
          } else if (pr.type === 'flameBarrel') {
            explodeArea(pr.x, pr.z, 155, 48, 'BOOM!');
            spawnPickup(pr.x, pr.z, pr.drop);
          } else if (pr.type === 'parkedCar') {
            explodeArea(pr.x, pr.z, 165, 44, 'CAR WRECKED!');
            spawnPickup(pr.x, pr.z, pr.drop);
          } else {
            R.Audio.smash();
            Wd.shake = Math.max(Wd.shake, 7);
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
        } else {
          R.Audio.clang();
        }
      }
    }
    Wd.props = Wd.props.filter((pr) => pr.hp > 0);
    return hitAny;
  }

  /* ------------------------------------------------------------------------
     PLAYER ACTIONS & STATE MACHINE
     ------------------------------------------------------------------------ */
  function tryPickup(p) {
    const Wd = R.World;
    for (let i = 0; i < Wd.pickups.length; i++) {
      const pk = Wd.pickups[i];
      if (pk.y > 18) continue;
      if (Math.abs(pk.x - p.x) < 56 && Math.abs(pk.z - p.z) < 36) {
        if (pk.kind === 'item') {
          const item = R.ITEMS[pk.id];
          if (item.gold) addGold(item.gold);
          if (item.kind === 'heal') {
            p.hp = clamp(p.hp + item.value, 0, p.maxHp);
            addScore(item.score || 200);
            popup(p.x, p.z - 105, item.name + ' +' + item.value + 'HP', '#4ade80', 2.2);
            R.Audio.heal();
          } else {
            addScore(item.value);
            popup(p.x, p.z - 105, item.name + ' +' + item.gold + 'G', '#fde047', 2.2);
            R.Audio.pickup();
          }
        } else if (pk.kind === 'weapon' && !p.mountedRaptor) {
          const wp = R.WEAPONS[pk.id];
          p.weapon = { id: pk.id, uses: wp.uses };
          popup(p.x, p.z - 105, wp.name + '!', '#38bdf8', 2.4);
          R.Audio.pickup();
        } else {
          continue;
        }
        burst(pk.x, pk.z - 18, 12, ['#fde047', '#4ade80', '#fff'], 170, 0.35, 4, 240);
        Wd.pickups.splice(i, 1);
        return true;
      }
    }
    return false;
  }

  function triggerPlayerAttack(p, input) {
    const Wd = R.World;

    // Carrying a lifted Crate or Barrel? HURL IT AT ENEMIES!
    if (p.carrying) {
      const item = p.carrying;
      p.carrying = null;
      p.state = 'throw';
      p.stateT = 0.28;
      R.Audio.throwMove();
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

    // Mounted Raptor Chomping Bite!
    if (p.mountedRaptor) {
      if (p.state === 'attack' && p.stateT > 0.08) return;
      p.state = 'attack';
      p.stateT = 0.26;
      p.comboStep = 4;
      p.hitDealt = false;
      p.vx = p.facing * 120;
      R.Audio.roar();
      spawnSlash(p.x + p.facing * 42, p.z - p.y - 54, p.facing, 62, '#4ade80');
      return;
    }

    // Holding Up + Attack next to a crate/barrel lifts it overhead!
    if (input.dz < -0.45 && tryLiftProp(p)) return;

    if (p.state === 'grab' && p.grabTarget) {
      const target = p.grabTarget;
      const throwDir = input.dx !== 0 ? Math.sign(input.dx) : 0;
      if (throwDir !== 0 || p.grabHits >= 2) {
        const dir = throwDir || -p.facing;
        p.facing = dir;
        p.state = 'throw';
        p.stateT = 0.32;
        p.grabTarget = null;
        target.state = 'thrown';
        target.stateT = 0.85;
        target.vx = dir * 470;
        target.vy = 330;
        target.facing = -dir;
        R.Audio.throwMove();
        popup(p.x, p.z - 105, 'THROW!', '#38bdf8', 2.3);
        damageEnemy(target, Math.round(28 * playerDamageMult(p)), dir * 470, 330, true, target.x, target.z - 55);
      } else {
        p.grabHits++;
        p.grabTimer = 1.6;
        R.Audio.punch(false);
        spawnSlash(p.x + p.facing * 26, p.z - 54, p.facing, 34, '#38bdf8');
        damageEnemy(target, Math.round(14 * playerDamageMult(p)), 0, 0, false, target.x, target.z - 48);
        if (target.hp <= 0) p.grabTarget = null;
      }
      return;
    }

    if (p.y > 4) {
      if (p.state !== 'jumpKick') {
        p.state = 'jumpKick';
        p.stateT = 0.45;
        p.hitDealt = false;
        p.vx = p.facing * (p.hero.speed * 1.15);
        R.Audio.whoosh();
        spawnSlash(p.x + p.facing * 28, p.z - p.y - 42, p.facing, 48, p.hero.palette.accent);
      }
      return;
    }

    if (p.state === 'hurt' || p.state === 'down' || p.state === 'special' || p.state === 'throw') return;
    if (p.state !== 'attack' && tryMountRaptor(p)) return;
    if (p.state !== 'attack' && tryPickup(p)) return;

    if (p.dashing && Math.abs(input.dx) > 0.2) {
      p.state = 'dashAttack';
      p.stateT = 0.38;
      p.vx = p.facing * (p.hero.speed * 1.85);
      p.vy = 220;
      p.hitDealt = false;
      p.dashing = false;
      R.Audio.dash();
      spawnSlash(p.x + p.facing * 32, p.z - 48, p.facing, 56, '#fbbf24');
      popup(p.x, p.z - 105, 'BLITZ KICK!', '#fbbf24', 2);
      return;
    }

    if (p.weapon) {
      const wp = R.WEAPONS[p.weapon.id];
      if (wp.kind === 'gun') {
        if (p.state === 'attack' && p.stateT > 0.04) return;
        p.state = 'attack';
        p.stateT = wp.fireCd || 0.24;
        p.comboStep = 1;
        p.hitDealt = true;
        if (p.weapon.id === 'uzi') R.Audio.uzi();
        else R.Audio.gun();
        Wd.shake = Math.max(Wd.shake, p.weapon.id === 'uzi' ? 2.5 : 5);

        const count = wp.spread || 1;
        for (let i = 0; i < count; i++) {
          const vzSpread = count > 1 ? (i - 1) * 95 : p.weapon.id === 'uzi' ? rand(-24, 24) : 0;
          Wd.projectiles.push({
            from: 'player',
            kind: 'bullet',
            x: p.x + p.facing * 38,
            z: p.z,
            y: 52,
            vx: p.facing * wp.bulletSpeed,
            vz: vzSpread,
            vy: 0,
            damage: Math.round(wp.damage * p.hero.weaponBonus * (p.rageT > 0 ? 1.4 : 1)),
            pierce: !!wp.pierce,
            knockdown: !!wp.knockdown,
            color: wp.accent,
            life: 0.72
          });
        }
        burst(p.x + p.facing * 42, p.z - 52, 6, ['#fde047', '#f97316', '#fff'], 190, 0.12, 3.5, 0);
        p.weapon.uses--;
        if (p.weapon.uses <= 0) {
          popup(p.x, p.z - 102, wp.short + ' EMPTY', '#94a3b8', 1.8);
          p.weapon = null;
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
        Wd.shake = Math.max(Wd.shake, 8);
        Wd.projectiles.push({
          from: 'player',
          kind: 'rocket',
          x: p.x + p.facing * 44,
          z: p.z,
          y: 56,
          vx: p.facing * wp.bulletSpeed,
          vz: 0,
          vy: 0,
          damage: Math.round(wp.damage * p.hero.weaponBonus * (p.rageT > 0 ? 1.4 : 1)),
          life: 1.0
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
        Wd.projectiles.push({
          from: 'player',
          kind: 'dynamite',
          x: p.x + p.facing * 26,
          z: p.z,
          y: 54,
          vx: p.facing * 340,
          vz: 0,
          vy: 360,
          damage: Math.round(wp.damage * p.hero.weaponBonus),
          life: 1.5
        });
        p.weapon.uses--;
        if (p.weapon.uses <= 0) p.weapon = null;
        return;
      }
    }

    if (p.state === 'attack' && p.stateT > 0.08) return;
    if (p.comboWindow > 0 && p.comboStep < 4) p.comboStep++;
    else p.comboStep = 1;

    p.state = 'attack';
    const isFinisher = p.comboStep === 4;
    p.stateT = isFinisher ? 0.34 : 0.21;
    p.comboWindow = 0.58;
    p.hitDealt = false;
    p.vx = p.facing * (isFinisher ? 110 : 45);
    R.Audio.whoosh();
    spawnSlash(
      p.x + p.facing * (isFinisher ? 34 : 26),
      p.z - 56,
      p.facing,
      isFinisher ? 56 : 42,
      p.rageT > 0 ? '#fde047' : p.weapon ? '#38bdf8' : isFinisher ? '#f97316' : '#fef08a'
    );
  }

  function triggerPlayerSpecial(p) {
    if (p.state === 'hurt' || p.state === 'down' || p.state === 'special') return;
    // If RAGE bar is 100%, pressing Special unleashes OVERDRIVE first (super friendly on mobile!)
    if (p.rage >= 100 && p.rageT <= 0) {
      activateRage(p);
    }
    if (p.grabTarget) {
      if (p.grabTarget.state === 'grabbed') p.grabTarget.state = 'approach';
      p.grabTarget = null;
    }
    p.state = 'special';
    p.stateT = 0.52;
    p.hitDealt = false;
    p.invuln = 0.68;
    p.vy = 260;
    // Free special during OVERDRIVE or while riding Raptor!
    if (p.rageT <= 0 && !p.mountedRaptor && p.hp > 10) p.hp = Math.max(1, p.hp - 10);
    if (p.mountedRaptor) R.Audio.roar();
    R.Audio.special();
    R.World.shake = Math.max(R.World.shake, 9);
    R.World.flash = 0.18;
    const specCol = p.mountedRaptor ? '#4ade80' : p.hero.palette.accent;
    spawnSlash(p.x + 20, p.z - 50, 1, 68, specCol);
    spawnSlash(p.x - 20, p.z - 50, -1, 68, specCol);
    popup(p.x, p.z - 115, p.mountedRaptor ? 'RAPTOR TAIL WHIP!' : p.hero.specialName + '!', specCol, 2.5);
    burst(p.x, p.z - 46, 26, [specCol, '#fde047', '#fff'], 320, 0.45, 5, 80);
  }

  function updatePlayerBrawler(dt, input) {
    const Wd = R.World;
    const p = Wd.player;
    p.invuln = Math.max(0, p.invuln - dt);
    p.flash = Math.max(0, p.flash - dt);
    p.comboWindow = Math.max(0, p.comboWindow - dt);
    p.dodgeWindow = Math.max(0, p.dodgeWindow - dt);

    if (p.rageT > 0) {
      p.rageT = Math.max(0, p.rageT - dt);
      if (Math.random() < 0.45) {
        burst(p.x + rand(-16, 16), p.z - rand(14, 72), 1, ['#fde047', '#f97316', '#ef4444'], 70, 0.28, 4, -90);
      }
    }

    if (input.ragePressed) activateRage(p);
    if (input.liftPressed) {
      if (!tryMountRaptor(p) && !tryLiftProp(p)) {
        // Quick evasive dodge step / parry window!
        if (p.y <= 0 && (p.state === 'idle' || p.state === 'walk' || p.state === 'dash')) {
          p.dodgeWindow = 0.24;
          p.vx = (input.dx !== 0 ? Math.sign(input.dx) : p.facing) * 280;
          dust(p.x, p.z, 5);
          R.Audio.dash();
        }
      }
    }

    if (input.tapDir !== 0) {
      if (input.tapDir === p.lastTapDir && Wd.time - p.lastTapTime < 0.28) {
        p.dashing = true;
        p.dashDir = input.tapDir;
        dust(p.x, p.z, 6);
        R.Audio.dash();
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

    if (input.dashPressed && !p.carrying && !p.mountedRaptor && p.y <= 0 && p.state !== 'hurt' && p.state !== 'down' && p.state !== 'special' && p.state !== 'dashAttack' && p.state !== 'throw') {
      if (p.grabTarget) {
        if (p.grabTarget.state === 'grabbed') p.grabTarget.state = 'approach';
        p.grabTarget = null;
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
      popup(p.x, p.z - 105, 'BLITZ KICK!', '#fbbf24', 2);
    }

    if (input.specialPressed) triggerPlayerSpecial(p);
    if (input.attackPressed) triggerPlayerAttack(p, input);
    if (input.jumpPressed && p.y <= 0 && (p.state === 'idle' || p.state === 'walk' || p.state === 'dash')) {
      p.vy = p.mountedRaptor ? 660 : p.hero.jumpV;
      p.state = 'jump';
      p.vx = input.dx * p.hero.speed * (p.dashing || p.mountedRaptor ? 1.35 : 1.0);
      p.vz = input.dz * p.hero.zSpeed;
      dust(p.x, p.z, 7);
      R.Audio.jump();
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
    if (p.state === 'attack') {
      p.stateT -= dt;
      p.x += p.vx * dt;
      p.vx *= Math.pow(0.01, dt);
      if (!p.hitDealt && p.stateT < (p.comboStep === 4 ? 0.24 : 0.14)) {
        p.hitDealt = true;
        const wp = !p.mountedRaptor && p.weapon ? R.WEAPONS[p.weapon.id] : null;
        const reach = p.mountedRaptor ? 104 : wp && wp.kind === 'melee' ? wp.reach : p.comboStep === 4 ? 86 : 74;
        const baseDmg = p.mountedRaptor
          ? Math.round(36 * mult)
          : wp && wp.kind === 'melee'
            ? Math.round(wp.damage * p.hero.weaponBonus * (p.rageT > 0 ? 1.5 : 1))
            : Math.round((p.comboStep === 4 ? 25 : p.comboStep === 3 ? 17 : 13) * mult);
        const isKD = !!p.mountedRaptor || p.comboStep === 4 || (wp && wp.knockdown);

        hitPropsInRange(p.x, p.z, reach, p.facing);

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

        let landed = false;
        for (const e of Wd.enemies) {
          if (e.state === 'dead' || e.state === 'down') continue;
          const dx = e.x - p.x;
          const dz = Math.abs(e.z - p.z);
          if (dz <= Z_HIT_DEPTH && ((p.facing > 0 && dx >= -18 && dx <= reach) || (p.facing < 0 && dx <= 18 && dx >= -reach))) {
            if (isShieldBlocked(e, p.x, !!p.mountedRaptor)) {
              blockShieldHit(e, e.x + e.facing * 18, e.z - 54);
              continue;
            }
            damageEnemy(e, baseDmg, p.facing * (isKD ? 270 : 85), isKD ? 310 : 0, isKD, e.x, e.z - 54);
            landed = true;
          }
        }
        if (landed) {
          if (wp && wp.kind === 'melee') {
            if (p.weapon.id === 'pipe') R.Audio.clang();
            else R.Audio.slash();
            p.weapon.uses--;
            if (p.weapon.uses <= 0) {
              popup(p.x, p.z - 102, wp.short + ' BROKE!', '#94a3b8', 1.8);
              p.weapon = null;
            }
          } else {
            R.Audio.punch(p.comboStep === 4 || !!p.mountedRaptor);
          }
        }
      }
      if (p.stateT <= 0) p.state = 'idle';
    } else if (p.state === 'dashAttack') {
      p.stateT -= dt;
      p.x += p.vx * dt;
      p.vx *= Math.pow(0.08, dt);
      if (!p.hitDealt) {
        hitPropsInRange(p.x, p.z, 86, p.facing);
        if (Wd.bonusCar && !Wd.bonusCar.wrecked && Math.abs(Wd.bonusCar.x - p.x) < 130 && Math.abs(Wd.bonusCar.z - p.z) < 56) {
          damageBonusCar(Math.round(32 * mult), p.x + p.facing * 45);
          p.hitDealt = true;
        }
        for (const e of Wd.enemies) {
          if (e.state === 'dead' || e.state === 'down') continue;
          if (Math.abs(e.x - p.x) < 74 && Math.abs(e.z - p.z) < Z_HIT_DEPTH + 4) {
            if (isShieldBlocked(e, p.x, false)) {
              blockShieldHit(e, e.x + e.facing * 18, e.z - 54);
              p.hitDealt = true;
              continue;
            }
            damageEnemy(e, Math.round(28 * mult), p.facing * 350, 340, true, e.x, e.z - 54);
            R.Audio.punch(true);
            p.hitDealt = true;
          }
        }
      }
      if (p.stateT <= 0 && p.y <= 0) p.state = 'idle';
    } else if (p.state === 'jumpKick') {
      p.stateT -= dt;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      if (!p.hitDealt) {
        if (Wd.bonusCar && !Wd.bonusCar.wrecked && Math.abs(Wd.bonusCar.x - p.x) < 126 && Math.abs(Wd.bonusCar.z - p.z) < 56) {
          damageBonusCar(Math.round(26 * mult), p.x + p.facing * 40);
          p.hitDealt = true;
        }
        for (const e of Wd.enemies) {
          if (e.state === 'dead' || e.state === 'down') continue;
          if (Math.abs(e.x - p.x) < 76 && Math.abs(e.z - p.z) < Z_HIT_DEPTH + 4 && Math.abs(p.y - e.y) < 75) {
            // Jump Kick bypasses Riot Shield from above!
            damageEnemy(e, Math.round(24 * mult), p.facing * 290, 290, true, e.x, e.z - p.y - 45);
            R.Audio.punch(true);
            p.hitDealt = true;
          }
        }
      }
    } else if (p.state === 'special') {
      p.stateT -= dt;
      p.anim += dt * 26;
      if (!p.hitDealt && p.stateT < 0.36) {
        p.hitDealt = true;
        hitPropsInRange(p.x - 100, p.z, 200, 1);
        if (Wd.bonusCar && !Wd.bonusCar.wrecked && Math.abs(Wd.bonusCar.x - p.x) < 168 && Math.abs(Wd.bonusCar.z - p.z) < 72) {
          damageBonusCar(Math.round(42 * mult), Wd.bonusCar.x);
        }
        for (const e of Wd.enemies) {
          if (e.state === 'dead') continue;
          if (Math.abs(e.x - p.x) < 156 && Math.abs(e.z - p.z) < 66) {
            const dir = e.x >= p.x ? 1 : -1;
            damageEnemy(e, Math.round((p.mountedRaptor ? 44 : 38) * mult), dir * 340, 360, true, e.x, e.z - 54);
          }
        }
      }
      if (p.stateT <= 0 && p.y <= 0) p.state = 'idle';
    } else if (p.state === 'hurt' || p.state === 'down' || p.state === 'throw') {
      p.stateT -= dt;
      p.x += p.vx * dt;
      p.vx *= Math.pow(0.04, dt);
      if (p.stateT <= 0 && p.y <= 0) p.state = 'idle';
    } else {
      const spdBoost = (p.rageT > 0 ? 1.25 : 1.0) * (p.carrying ? 0.8 : 1.0) * (p.mountedRaptor ? 1.32 : 1.0);
      const spd = p.hero.speed * (p.dashing && !p.carrying ? 1.55 : 1.0) * spdBoost;
      if (p.y <= 0) {
        p.vx = input.dx * spd;
        p.vz = input.dz * p.hero.zSpeed * spdBoost;
        if (input.dx !== 0) p.facing = input.dx > 0 ? 1 : -1;
        if (input.dx !== 0 || input.dz !== 0) {
          p.state = p.dashing ? 'dash' : 'walk';
          p.anim += dt * (p.dashing || p.mountedRaptor ? 16 : 11);
          if ((p.dashing || p.mountedRaptor) && Math.random() < 0.35) dust(p.x - p.facing * 12, p.z, 1);
        } else {
          p.state = 'idle';
          p.anim += dt * 4;
        }
      } else {
        p.vx += input.dx * 320 * dt;
        p.vx = clamp(p.vx, -p.hero.speed * 1.4, p.hero.speed * 1.4);
      }
      p.x += p.vx * dt;
      p.z += p.vz * dt;

      // Auto-mount friendly Raptor when walking onto it unarmed!
      if (p.y <= 0 && !p.mountedRaptor && !p.weapon && !p.carrying && Wd.mounts.length > 0) {
        tryMountRaptor(p);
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
            popup(p.x, p.z - 98, 'GRAB!', '#7dd3fc', 1.8);
            break;
          }
        }
      }
    }

    if (p.y > 0 || p.vy > 0) {
      p.y += p.vy * dt;
      p.vy -= GRAVITY * dt;
      if (p.y <= 0) {
        p.y = 0;
        p.vy = 0;
        dust(p.x, p.z, 7);
        if (p.state === 'jump' || p.state === 'jumpKick') p.state = 'idle';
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

    for (const e of Wd.enemies) {
      e.flash = Math.max(0, e.flash - dt);

      if (e.y > 0 || e.vy !== 0) {
        e.y += e.vy * dt;
        e.vy -= GRAVITY * dt;
        if (e.y <= 0) {
          e.y = 0;
          if (Math.abs(e.vy) > 220 && (e.state === 'down' || e.state === 'dead' || e.state === 'thrown')) {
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

      if (e.state === 'thrown') {
        e.stateT -= dt;
        e.x += e.vx * dt;
        e.vx *= Math.pow(0.2, dt);
        for (const other of Wd.enemies) {
          if (other === e || other.state === 'dead' || other.state === 'down') continue;
          if (Math.abs(other.x - e.x) < 48 && Math.abs(other.z - e.z) < 34) {
            damageEnemy(other, 22, Math.sign(e.vx) * 240, 260, true, other.x, other.z - 50);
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

      if (e.def.boss && e.bossPhase === 1 && e.hp < e.maxHp * 0.45) {
        e.bossPhase = 2;
        R.Audio.roar();
        Wd.shake = Math.max(Wd.shake, 11);
        popup(e.x, e.z - 135, 'ENRAGED!!', '#ef4444', 3.2);
        burst(e.x, e.z - 65, 24, ['#ef4444', '#f97316', '#fde047'], 280, 0.55, 5, 160);
      }

      const speedMult = e.bossPhase === 2 ? 1.28 : 1.0;

      // Unique Boss Jump Slam (Vice) & Rooftop Leap Ambush (Iron Conductor)
      if (e.state === 'bossJumpSlam') {
        e.x += e.vx * dt;
        e.z = clamp(e.z + e.vz * dt, Z_MIN + 14, Z_MAX - 14);
        if (e.y <= 0 && e.vy <= 0) {
          e.state = 'approach';
          e.aiT = 0.85 / speedMult;
          e.vx = 0;
          e.vz = 0;
          R.Audio.shockwave();
          Wd.shake = Math.max(Wd.shake, 14);
          spawnCrack(e.x, e.z, 44);
          spawnShockwave(e.x, e.z, 200, '#f97316', 20, 'enemy');
          burst(e.x, e.z - 12, 24, ['#f97316', '#fde047', '#cbd5e1'], 290, 0.45, 5.5);
          popup(e.x, e.z - 125, 'SHOCKWAVE SLAM!', '#f97316', 2.4);
        }
        continue;
      }

      if (e.state === 'bossLeap') {
        e.x += e.vx * dt;
        e.z = clamp(e.z + e.vz * dt, Z_MIN + 14, Z_MAX - 14);
        if (e.y <= 0 && e.vy <= 0) {
          e.state = 'approach';
          e.aiT = 0.85 / speedMult;
          e.vx = 0;
          e.vz = 0;
          e.facing = p.x >= e.x ? 1 : -1;
          R.Audio.rocket();
          Wd.shake = Math.max(Wd.shake, 10);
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
          e.specialCd = rand(3.6, 5.4) / speedMult;
          if (e.type === 'boss_vice') {
            e.state = 'bossJumpSlam';
            e.vy = 660;
            e.vx = clamp((p.x - e.x) * 1.35, -340, 340);
            e.vz = clamp((p.z - e.z) * 1.15, -160, 160);
            R.Audio.jump();
            popup(e.x, e.z - 130, 'BUTCHER SLAM!', '#fbbf24', 2.3);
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
          } else if (e.type === 'boss_rex') {
            R.Audio.roar();
            R.Audio.rocket();
            Wd.shake = Math.max(Wd.shake, 9);
            popup(e.x, e.z - 145, 'MISSILE BARRAGE!', '#ef4444', 2.6);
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
        e.facing = p.x >= e.x ? 1 : -1;
        if (e.stateT <= 0) {
          e.state = 'attack';
          e.hitDealt = false;
          if (e.def.flamer && Math.random() < 0.5) {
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
            if (e.def.dino) {
              e.vy = 320;
              R.Audio.roar();
            } else {
              R.Audio.dash();
            }
          } else if (e.def.ranged) {
            e.stateT = 0.42;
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
              damage: e.def.damage,
              color: e.def.spit ? '#84cc16' : '#fbbf24',
              life: 1.5
            });
            e.hitDealt = true;
          } else {
            e.stateT = 0.36;
            R.Audio.whoosh();
            if (e.type === 'boss_rex' && e.bossPhase === 2 && Math.random() < 0.5) {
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
                  color: '#22d3ee',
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
          damagePlayer(e.def.damage, e.facing, true);
          e.hitDealt = true;
        }
        if (e.stateT <= 0 && e.y <= 0) {
          e.state = 'approach';
          e.aiT = rand(0.6, 1.2) / speedMult;
        }
        continue;
      }

      if (e.state === 'attack') {
        e.stateT -= dt;
        if (!e.hitDealt && e.stateT < 0.22) {
          e.hitDealt = true;
          const dx = p.x - e.x;
          const dz = Math.abs(p.z - e.z);
          const inFront = (e.facing > 0 && dx >= -16 && dx <= e.def.reach) || (e.facing < 0 && dx <= 16 && dx >= -e.def.reach);
          if (inFront && dz <= Z_HIT_DEPTH && p.y < 52) {
            damagePlayer(e.def.damage, e.facing, e.def.boss || e.type === 'brawler');
          }
        }
        if (e.stateT <= 0) {
          e.state = 'approach';
          e.aiT = rand(0.55, 1.25) / speedMult;
        }
        continue;
      }

      e.aiT -= dt;
      const desiredDist = e.def.ranged ? 250 : e.def.reach * 0.78;
      const targetX = p.x + e.flankSide * desiredDist;
      const targetZ = clamp(p.z + e.flankZ, Z_MIN + 10, Z_MAX - 10);
      const dx = targetX - e.x;
      const dz = targetZ - e.z;
      const moveX = Math.abs(dx) > 12 ? Math.sign(dx) * e.def.speed * speedMult : 0;
      const moveZ = Math.abs(dz) > 8 ? Math.sign(dz) * e.def.zSpeed * speedMult : 0;

      e.x += moveX * dt;
      e.z = clamp(e.z + moveZ * dt, Z_MIN + 8, Z_MAX - 8);
      e.facing = p.x >= e.x ? 1 : -1;
      e.anim += dt * (moveX !== 0 || moveZ !== 0 ? 9.5 : 3.5);

      if (Wd.activeZone || getMode().id !== 'arcade') e.x = clamp(e.x, Wd.camX - 24, Wd.camX + W + 24);

      const distX = Math.abs(p.x - e.x);
      const distZ = Math.abs(p.z - e.z);
      if (e.aiT <= 0 && distX <= e.def.reach + (e.def.pounce || e.def.flamer ? 95 : 10) && distZ <= Z_HIT_DEPTH) {
        e.state = 'telegraph';
        e.stateT = e.def.boss ? 0.34 / speedMult : 0.42;
      } else if (e.aiT <= -1.2) {
        e.flankSide = Math.random() < 0.5 ? -1 : 1;
        e.flankZ = rand(-22, 22);
        e.aiT = rand(0.4, 0.9);
      }
    }

    Wd.enemies = Wd.enemies.filter((e) => !(e.state === 'dead' && e.stateT <= 0));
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
            damageEnemy(e, pr.damage, Math.sign(pr.vx) * 340, 340, true, e.x, e.z - 52);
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
          Wd.shake = Math.max(Wd.shake, 9);
          burst(pr.x, pr.z - 22, 26, pr.propType === 'crate' ? ['#92400e', '#d97706', '#fef3c7'] : ['#b91c1c', '#f97316', '#cbd5e1'], 300, 0.65, 6);
          spawnPickup(pr.x, pr.z, pr.drop);
        }
        continue;
      }

      if (pr.kind === 'rocket') {
        if (Math.random() < 0.85) burst(pr.x - Math.sign(pr.vx) * 14, pr.z - pr.y, 2, ['#cbd5e1', '#f97316', '#fde047'], 80, 0.25, 5, -20);
        let hit = pr.life <= 0;
        if (Wd.bonusCar && !Wd.bonusCar.wrecked && Math.abs(pr.x - Wd.bonusCar.x) < 88 && Math.abs(pr.z - Wd.bonusCar.z) < 52) hit = true;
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

      if (pr.kind === 'dynamite') {
        pr.y += pr.vy * dt;
        pr.vy -= GRAVITY * 0.72 * dt;
        if (pr.y <= 0) {
          pr.y = 0;
          pr.life = 0;
          explodeArea(pr.x, pr.z, 155, pr.damage, 'KABOOM!');
        }
        continue;
      }

      if (pr.from === 'player') {
        if (Wd.bonusCar && !Wd.bonusCar.wrecked && Math.abs(pr.x - Wd.bonusCar.x) < 88 && Math.abs(pr.z - Wd.bonusCar.z) < 52) {
          damageBonusCar(pr.damage, pr.x);
          pr.life = 0;
          continue;
        }
        for (const e of Wd.enemies) {
          if (e.state === 'dead' || e.state === 'down') continue;
          if (Math.abs(pr.x - e.x) < 40 && Math.abs(pr.z - e.z) < Z_HIT_DEPTH) {
            if (isShieldBlocked(e, pr.x - Math.sign(pr.vx) * 24, false)) {
              blockShieldHit(e, pr.x, pr.z - 52);
              pr.life = 0;
              break;
            }
            damageEnemy(e, pr.damage, Math.sign(pr.vx) * (pr.knockdown ? 240 : 75), pr.knockdown ? 260 : 0, !!pr.knockdown, pr.x, pr.z - 52);
            if (!pr.pierce) {
              pr.life = 0;
              break;
            }
          }
        }
      } else {
        if (Math.abs(pr.x - p.x) < 34 && Math.abs(pr.z - p.z) < Z_HIT_DEPTH && p.y < 58) {
          pr.life = 0;
          damagePlayer(pr.damage, Math.sign(pr.vx), pr.kind === 'laser' || pr.kind === 'fireball');
        }
      }
    }

    Wd.projectiles = Wd.projectiles.filter((pr) => pr.life > 0 && pr.x > Wd.camX - 120 && pr.x < Wd.camX + W + 120);
  }

  function updateWavesAndCamera(dt) {
    const Wd = R.World;
    const st = R.STAGES[Wd.stageIdx];
    const p = Wd.player;

    if (st.theme === 'downtown') {
      Wd.dayProgress = clamp(Wd.camX / Math.max(1, st.length - W), 0, 1);
    }

    if (!Wd.activeZone) {
      for (const z of Wd.stageZones) {
        if (!z.triggered && p.x >= z.triggerX) {
          z.triggered = true;
          Wd.activeZone = z;
          Wd.zoneQueue = z.spawns.map((s) => Object.assign({}, s));
          if (z.boss) {
            Wd.bossActive = true;
            const bossSpawn = z.spawns.find((s) => R.ENEMY_TYPES[s.type] && R.ENEMY_TYPES[s.type].boss);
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
      for (let i = Wd.zoneQueue.length - 1; i >= 0; i--) {
        const s = Wd.zoneQueue[i];
        s.delay -= dt;
        if (s.delay <= 0) {
          const sx = s.side === 'left' ? Wd.camX - 55 : Wd.camX + W + 55;
          const enemy = createEnemy(s.type, sx, s.z);
          if (enemy.def.boss) Wd.bossRef = enemy;
          Wd.enemies.push(enemy);
          if (enemy.def.dino) R.Audio.roar();
          Wd.zoneQueue.splice(i, 1);
        }
      }

      Wd.camX = R.lerp(Wd.camX, clamp(Wd.activeZone.lockX, 0, st.length - W), clamp(dt * 4, 0, 1));

      if (Wd.zoneQueue.length === 0 && Wd.enemies.length === 0) {
        const wasBoss = Wd.activeZone.boss;
        Wd.activeZone.cleared = true;
        Wd.activeZone = null;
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

  function completeStage() {
    const Wd = R.World;
    const st = R.STAGES[Wd.stageIdx];
    R.Audio.stopMusic();
    R.Audio.stageClear();
    if (st.mode !== 'bonusCar') {
      addScore(2500 + (Wd.player ? Wd.player.hp * 20 : 0));
      addGold(120);
    }
    if (Wd.stageIdx >= R.STAGES.length - 1) {
      enterEndFlow('victory');
    } else {
      Wd.state = 'stageClear';
      Wd.stageClearTimer = 2.8;
    }
  }

  /* ------------------------------------------------------------------------
     GARAGE MINI-SHOP ACTIONS
     ------------------------------------------------------------------------ */
  function buyShopItem(idx) {
    const Wd = R.World;
    const item = R.SHOP_ITEMS[idx];
    const p = Wd.player;
    if (!item || !p) return false;
    if (Wd.gold < item.cost) {
      Wd.shopMsg = 'NOT ENOUGH GOLD!';
      Wd.shopMsgT = 1.4;
      R.Audio.hurt();
      return false;
    }
    Wd.gold -= item.cost;
    R.Audio.buy();
    if (item.id === 'heal') {
      p.hp = p.maxHp;
      Wd.shopMsg = 'HP RESTORED TO 100%!';
    } else if (item.id === 'power') {
      p.powerBonus += 0.18;
      Wd.shopMsg = 'ATTACK POWER BOOSTED!';
    } else if (item.id === 'bazooka') {
      p.weapon = { id: 'bazooka', uses: R.WEAPONS.bazooka.uses };
      Wd.shopMsg = 'BAZOOKA EQUIPPED!';
    } else if (item.id === 'life') {
      Wd.lives++;
      Wd.shopMsg = '+1 EXTRA LIFE!';
    }
    Wd.shopMsgT = 1.8;
    return true;
  }

  /* ------------------------------------------------------------------------
     MASTER UPDATE TICK
     ------------------------------------------------------------------------ */
  function updateWorld(dt, input) {
    const Wd = R.World;
    Wd.time += dt;
    Wd.shake *= Math.pow(0.0014, dt);
    if (Wd.shake < 0.15) Wd.shake = 0;
    Wd.flash = Math.max(0, Wd.flash - dt * 2.8);
    Wd.goArrowTimer = Math.max(0, Wd.goArrowTimer - dt);
    Wd.lastHitTimer = Math.max(0, Wd.lastHitTimer - dt);
    if (Wd.lastHitTimer <= 0) Wd.lastHitEnemy = null;
    if (Wd.shopMsgT > 0) Wd.shopMsgT = Math.max(0, Wd.shopMsgT - dt);
    if (Wd.koBannerT > 0) Wd.koBannerT = Math.max(0, Wd.koBannerT - dt);
    if (Wd.challengeBannerT > 0) Wd.challengeBannerT = Math.max(0, Wd.challengeBannerT - dt);
    if (Wd.copyMsgT > 0) Wd.copyMsgT = Math.max(0, Wd.copyMsgT - dt);
    if (Wd.comboTimer > 0) {
      Wd.comboTimer -= dt;
      if (Wd.comboTimer <= 0) Wd.combo = 0;
    }

    // Tick live medal unlock toasts even across menus/clears
    for (const mt of Wd.medalToasts) mt.t += dt;
    Wd.medalToasts = Wd.medalToasts.filter((mt) => mt.t < mt.life);

    if (Wd.state === 'title') {
      Wd.titleIdle += dt;
    } else {
      Wd.titleIdle = 0;
    }

    const st = R.STAGES[Wd.stageIdx];
    if (st && st.theme === 'train' && (Wd.state === 'playing' || Wd.state === 'stageIntro' || Wd.state === 'bossDialogue')) {
      Wd.trainScroll += 540 * dt;
    }

    // Dynamic Jungle Lightning & Thunder in Stage 4!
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

    for (const pt of Wd.particles) {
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
    Wd.particles = Wd.particles.filter((pt) => pt.t < pt.life);

    for (const pp of Wd.popups) {
      pp.t += dt;
      pp.y -= 36 * dt;
    }
    Wd.popups = Wd.popups.filter((pp) => pp.t < pp.life);

    for (const sl of Wd.slashes) sl.t += dt;
    Wd.slashes = Wd.slashes.filter((sl) => sl.t < sl.life);

    for (const cr of Wd.cracks) cr.t += dt;
    Wd.cracks = Wd.cracks.filter((cr) => cr.t < cr.life);

    for (const sw of Wd.shockwaves) {
      sw.t += dt;
      if (sw.from === 'enemy' && !sw.hitPlayer && Wd.player && Wd.state === 'playing') {
        const prog = clamp(sw.t / sw.life, 0, 1);
        const curR = 24 + prog * sw.maxR;
        const p = Wd.player;
        if (p.y < 24 && Math.abs(p.x - sw.x) < curR && Math.abs(p.z - sw.z) < curR * 0.36) {
          sw.hitPlayer = true;
          damagePlayer(sw.dmg || 18, p.x >= sw.x ? 1 : -1, true);
        }
      }
    }
    Wd.shockwaves = Wd.shockwaves.filter((sw) => sw.t < sw.life);

    for (const rt of Wd.reticles) {
      rt.t += dt;
      if (rt.t >= rt.life) {
        R.Audio.boom();
        Wd.shake = Math.max(Wd.shake, 11);
        spawnCrack(rt.x, rt.z, 34);
        burst(rt.x, rt.z - 22, 30, ['#ef4444', '#f97316', '#fde047', '#ffffff'], 320, 0.55, 6, 200);
        if (Wd.player && Wd.state === 'playing') {
          const p = Wd.player;
          if (Math.abs(p.x - rt.x) < 58 && Math.abs(p.z - rt.z) < 32 && p.y < 60) {
            damagePlayer(rt.dmg || 22, p.x >= rt.x ? 1 : -1, true);
          }
        }
      }
    }
    Wd.reticles = Wd.reticles.filter((rt) => rt.t < rt.life);

    for (const pr of Wd.props) if (pr.wobble > 0) pr.wobble = Math.max(0, pr.wobble - dt);
    if (Wd.bonusCar) {
      if (Wd.bonusCar.wobble > 0) Wd.bonusCar.wobble = Math.max(0, Wd.bonusCar.wobble - dt);
      if (Wd.bonusCar.flash > 0) Wd.bonusCar.flash = Math.max(0, Wd.bonusCar.flash - dt);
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
          Wd.state = 'playing';
        }
      } else {
        Wd.state = 'playing';
      }
      return;
    }

    if (Wd.state === 'stageClear') {
      Wd.stageClearTimer -= dt;
      if (Wd.stageClearTimer <= 0) {
        // Open Between-Stage Gold Garage Shop in Arcade Mode!
        if (getMode().id === 'arcade' && Wd.stageIdx < R.STAGES.length - 1) {
          Wd.state = 'shop';
          Wd.shopSel = 0;
          Wd.shopMsg = '';
          R.Audio.playMusic('bonus');
        } else {
          loadStage(Wd.stageIdx + 1);
        }
      }
      return;
    }

    if (Wd.state === 'shop' || Wd.state === 'nameEntry') {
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

    const modeId = getMode().id;
    if (modeId === 'bossrush') {
      Wd.rushTimer += dt;
      updatePlayerBrawler(dt, input);
      updateAllies(dt);
      updateEnemies(dt);
      updateProjectilesAndPickups(dt);
      if (Wd.enemies.length === 0) {
        if (Wd.rushIdx < RUSH_BOSSES.length - 1) {
          spawnBossRushRound(Wd.rushIdx + 1);
        } else {
          const speedBonus = Math.max(0, Math.round((180 - Wd.rushTimer) * 40));
          addScore(5000 + speedBonus);
          enterEndFlow('victory');
        }
      }
      return;
    }

    if (modeId === 'endless') {
      updatePlayerBrawler(dt, input);
      updateAllies(dt);
      updateEnemies(dt);
      updateProjectilesAndPickups(dt);
      if (Wd.enemies.length === 0) {
        Wd.endlessDelay += dt;
        if (Wd.endlessDelay >= 1.3) {
          Wd.endlessDelay = 0;
          spawnEndlessWave(Wd.endlessWave + 1);
        }
      }
      return;
    }

    // Standard Arcade Campaign Mode
    if (st.mode === 'cadillac') {
      updateCadillacStage(dt, input);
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
    } else {
      updatePlayerBrawler(dt, input);
      updateAllies(dt);
      updateEnemies(dt);
      updateProjectilesAndPickups(dt);
      updateWavesAndCamera(dt);
    }
  }

  R.Engine = {
    startNewGame,
    loadStage,
    updateWorld,
    buyShopItem,
    restartCurrentRun() {
      const Wd = R.World;
      R.Audio.confirm();
      startNewGame(Wd.heroIdx, 0);
    },
    quitToMenu() {
      const Wd = R.World;
      R.Audio.stopMusic();
      R.Audio.select();
      Wd.state = 'title';
      Wd.titleIdle = 0;
    },
    leaveShop() {
      if (R.World.state === 'shop') {
        R.Audio.confirm();
        loadStage(R.World.stageIdx + 1);
      }
    },
    dismissBossDialogue() {
      if (R.World.state === 'bossDialogue') {
        R.World.bossDialog = null;
        R.World.state = 'playing';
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
      if (Wd.continues <= 0) return false;
      Wd.continues--;
      Wd.lives = getDiff().lives;
      Wd.score = Math.floor(Wd.score / 10) * 10;
      if (Wd.player) {
        Wd.player.hp = Wd.player.maxHp;
        Wd.player.state = 'idle';
        Wd.player.invuln = 2.4;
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
