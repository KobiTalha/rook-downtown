'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS (v3.0.0 ARCADE DELUXE)
   2.5D Combat Engine, UZI & Bazooka Weapons, Interactive Street Props,
   Boss Intro Dialogues, Bonus "Smash The Car!" Stage, Cadillac Highway,
   Subway Train Ambush & 3-Letter Arcade Hall of Fame Flow
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  const { W, H, Z_MIN, Z_MAX, Z_HIT_DEPTH, GRAVITY, clamp, rand, irand, TAU } = R;

  // Shared runtime world state
  R.World = {
    state: 'title', // title | select | stageIntro | bossDialogue | playing | stageClear | paused | nameEntry | gameover | victory
    stateTimer: 0,
    time: 0,
    stageIdx: 0,
    heroIdx: 0,
    score: 0,
    hi: Number(R.store.get('rook_dino_hi', '0')) || 0,
    leaderboard: R.Leaderboard.load(),
    scoreSubmitted: false,
    pendingOutcome: 'gameover', // 'gameover' | 'victory'
    entryLetters: [0, 0, 0],
    entryPos: 0,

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
    bossDialog: null, // { name, role, quote, type, timer }
    lastHitEnemy: null,
    lastHitTimer: 0,
    shake: 0,
    hitStop: 0,
    flash: 0,
    stageClearTimer: 0,
    gameOverLock: 0,
    trainScroll: 0,

    // Entities
    player: null,
    enemies: [],
    props: [],
    geysers: [], // active water geysers from smashed fire hydrants
    pickups: [],
    projectiles: [],
    particles: [],
    popups: [],

    // Bonus Stage ("SMASH THE CAR!") sub-state
    bonusCar: null,
    bonusTimer: 30,
    bonusResult: null,

    // Stage 2 Cadillac driving sub-state
    car: null,
    roadDist: 0,
    roadHazards: [],
    roadBoss: null,
    roadSpawnT: 0
  };

  function addScore(pts) {
    const Wd = R.World;
    Wd.score += Math.round(pts);
    if (Wd.score > Wd.hi) {
      Wd.hi = Wd.score;
      R.store.set('rook_dino_hi', Wd.hi);
    }
  }

  function popup(x, y, text, color, scale) {
    R.World.popups.push({
      x,
      y,
      text: String(text),
      color: color || '#fde047',
      scale: scale || 2,
      t: 0,
      life: 0.95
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

  function createEnemy(typeId, x, z) {
    const def = R.ENEMY_TYPES[typeId] || R.ENEMY_TYPES.punk;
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
      hp: def.hp,
      maxHp: def.hp,
      state: 'approach',
      stateT: 0,
      aiT: rand(0.35, 1.0),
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

  /* ------------------------------------------------------------------------
     BOSS INTRO DIALOGUE TRIGGER
     ------------------------------------------------------------------------ */
  function showBossDialogue(name, role, quote, type) {
    const Wd = R.World;
    Wd.bossDialog = {
      name,
      role,
      quote,
      type,
      timer: 2.5
    };
    Wd.state = 'bossDialogue';
    R.Audio.playMusic('boss');
    if (type === 'boss_rex') R.Audio.roar();
    else if (type === 'boss_conductor') R.Audio.trainHorn();
    else R.Audio.confirm();
  }

  /* ------------------------------------------------------------------------
     STAGE LOADING
     ------------------------------------------------------------------------ */
  function loadStage(idx) {
    const Wd = R.World;
    Wd.stageIdx = idx;
    const st = R.STAGES[idx];
    Wd.camX = 0;
    Wd.lockMinX = 0;
    Wd.lockMaxX = st.length;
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
    Wd.geysers = [];
    Wd.pickups = [];
    Wd.projectiles = [];
    Wd.particles = [];
    Wd.popups = [];
    Wd.roadHazards = [];
    Wd.roadBoss = null;
    Wd.roadDist = 0;
    Wd.roadSpawnT = 1.0;
    Wd.bonusCar = null;
    Wd.bonusResult = null;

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
      p.invuln = 1.4;
      p.hp = clamp(p.hp + Math.round(p.maxHp * 0.4), 1, p.maxHp);
    }

    // Clone interactive stage props
    Wd.props = (st.props || []).map((pr) => ({
      type: pr.type, // barrel | crate | hydrant | flameBarrel | parkedCar
      x: pr.x,
      z: pr.z,
      hp: pr.type === 'parkedCar' ? 6 : 2,
      maxHp: pr.type === 'parkedCar' ? 6 : 2,
      wobble: 0,
      drop: pr.drop
    }));

    Wd.stageZones = (st.zones || []).map((z) => ({
      triggerX: z.triggerX,
      lockX: z.lockX,
      boss: !!z.boss,
      triggered: false,
      cleared: false,
      spawns: z.spawns.map((s) => Object.assign({}, s))
    }));

    // Bonus Stage ("SMASH THE CAR!") setup
    if (st.mode === 'bonusCar') {
      Wd.bonusTimer = st.timeLimit || 30;
      Wd.bonusCar = {
        x: 495,
        z: 420,
        hp: 260,
        maxHp: 260,
        wobble: 0,
        flash: 0,
        wrecked: false
      };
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
    } else {
      Wd.car = null;
    }

    Wd.state = 'stageIntro';
    Wd.stateTimer = 2.2;
    R.Audio.playMusic(st.music);
    if (st.mode === 'cadillac') R.Audio.engineRev();
    if (st.theme === 'train') R.Audio.trainHorn();
  }

  function startNewGame(heroIdx, startStageIdx) {
    const Wd = R.World;
    Wd.heroIdx = heroIdx;
    Wd.score = 0;
    Wd.scoreSubmitted = false;
    Wd.lives = 3;
    Wd.continues = 2;
    Wd.combo = 0;
    Wd.comboTimer = 0;
    Wd.maxCombo = 0;
    Wd.kos = 0;
    Wd.player = createPlayer(heroIdx);
    loadStage(clamp(startStageIdx || 0, 0, R.STAGES.length - 1));
  }

  /* ------------------------------------------------------------------------
     COMBAT & BONUS CAR DAMAGE HELPERS
     ------------------------------------------------------------------------ */
  function registerCombo() {
    const Wd = R.World;
    Wd.combo++;
    Wd.comboTimer = 2.6;
    if (Wd.combo > Wd.maxCombo) Wd.maxCombo = Wd.combo;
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
      Wd.shake = 18;
      Wd.flash = 0.35;
      burst(bc.x, bc.z - 36, 70, ['#ef4444', '#f97316', '#fde047', '#94a3b8', '#1e293b'], 420, 1.0, 7);
      const timeBonus = Math.ceil(Wd.bonusTimer) * 200;
      addScore(5000 + timeBonus);
      Wd.lives++;
      Wd.bonusResult = {
        success: true,
        bonus: 5000 + timeBonus,
        extraLife: true
      };
      popup(bc.x, bc.z - 120, 'TOTAL WRECK! +1UP!', '#4ade80', 3.4);
      setTimeout(() => {
        if (R.World.state === 'playing' && R.STAGES[R.World.stageIdx].mode === 'bonusCar') {
          completeStage();
        }
      }, 1250);
    }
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
      addScore(e.def.score);
      popup(e.x, e.z - e.y - 95, e.def.boss ? 'BOSS KO!' : 'KO! +' + e.def.score, '#fde047', e.def.boss ? 3.5 : 2);
      R.Audio.ko();
      if (e.def.dino) R.Audio.roar();
      Wd.hitStop = Math.max(Wd.hitStop, e.def.boss ? 0.16 : 0.08);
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

    if (p.grabTarget) {
      if (p.grabTarget.state === 'grabbed') p.grabTarget.state = 'approach';
      p.grabTarget = null;
    }

    p.hp -= dmg;
    p.flash = 0.25;
    Wd.combo = 0;
    Wd.comboTimer = 0;
    Wd.shake = Math.max(Wd.shake, knockdown ? 10 : 6);
    Wd.flash = 0.24;
    R.Audio.hurt();
    hitSpark(p.x, p.z - p.y - 52, knockdown);
    popup(p.x, p.z - p.y - 102, '-' + dmg, '#f87171', 2.1);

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
    if (outcome === 'gameover') R.Audio.gameOver();
    else R.Audio.stageClear();

    // Open 3-Letter Arcade Initials Entry if score qualifies (and no continues left on gameover, or on victory)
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
     INTERACTIVE STREET PROPS (Barrels, Crates, Hydrants, Flame Barrels, Cars)
     ------------------------------------------------------------------------ */
  function hitPropsInRange(x, z, reach, facing) {
    const Wd = R.World;
    let hitAny = false;
    for (const pr of Wd.props) {
      if (pr.hp <= 0) continue;
      const halfW = pr.type === 'parkedCar' ? 78 : 22;
      const dx = pr.x - x;
      const dz = Math.abs(pr.z - z);
      if (dz <= Z_HIT_DEPTH + 14 && ((facing > 0 && dx >= -halfW && dx <= reach + halfW * 0.6) || (facing < 0 && dx <= halfW && dx >= -reach - halfW * 0.6))) {
        pr.hp--;
        pr.wobble = 0.22;
        hitAny = true;
        hitSpark(pr.x, pr.z - 32, pr.hp <= 0);
        if (pr.hp <= 0) {
          addScore(pr.type === 'parkedCar' ? 800 : 180);
          if (pr.type === 'hydrant') {
            // Burst pressurized water geyser!
            R.Audio.waterSpray();
            Wd.shake = Math.max(Wd.shake, 7);
            Wd.geysers.push({ x: pr.x, z: pr.z, t: 0, life: 4.0, hitCd: 0 });
            popup(pr.x, pr.z - 92, 'HYDRO BLAST!', '#38bdf8', 2.4);
            burst(pr.x, pr.z - 22, 26, ['#38bdf8', '#bae6fd', '#ffffff'], 280, 0.55, 5, 420);
          } else if (pr.type === 'flameBarrel') {
            // Fiery barrel explosion damaging nearby enemies!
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
     PLAYER ACTIONS & STATE MACHINE (Brawler + Bonus Car Smash)
     ------------------------------------------------------------------------ */
  function tryPickup(p) {
    const Wd = R.World;
    for (let i = 0; i < Wd.pickups.length; i++) {
      const pk = Wd.pickups[i];
      if (pk.y > 18) continue;
      if (Math.abs(pk.x - p.x) < 56 && Math.abs(pk.z - p.z) < 36) {
        if (pk.kind === 'item') {
          const item = R.ITEMS[pk.id];
          if (item.kind === 'heal') {
            p.hp = clamp(p.hp + item.value, 0, p.maxHp);
            addScore(item.score || 200);
            popup(p.x, p.z - 105, item.name + ' +' + item.value + 'HP', '#4ade80', 2.2);
            R.Audio.heal();
          } else {
            addScore(item.value);
            popup(p.x, p.z - 105, item.name + ' +' + item.value, '#fde047', 2.2);
            R.Audio.pickup();
          }
        } else if (pk.kind === 'weapon') {
          const wp = R.WEAPONS[pk.id];
          p.weapon = { id: pk.id, uses: wp.uses };
          popup(p.x, p.z - 105, wp.name + '!', '#38bdf8', 2.4);
          R.Audio.pickup();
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
        damageEnemy(target, Math.round(28 * p.hero.power), dir * 470, 330, true, target.x, target.z - 55);
      } else {
        p.grabHits++;
        p.grabTimer = 1.6;
        R.Audio.punch(false);
        damageEnemy(target, Math.round(14 * p.hero.power), 0, 0, false, target.x, target.z - 48);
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
      }
      return;
    }

    if (p.state === 'hurt' || p.state === 'down' || p.state === 'special' || p.state === 'throw') return;
    if (p.state !== 'attack' && tryPickup(p)) return;

    if (p.dashing && Math.abs(input.dx) > 0.2) {
      p.state = 'dashAttack';
      p.stateT = 0.38;
      p.vx = p.facing * (p.hero.speed * 1.85);
      p.vy = 220;
      p.hitDealt = false;
      p.dashing = false;
      R.Audio.dash();
      popup(p.x, p.z - 105, 'BLITZ KICK!', '#fbbf24', 2);
      return;
    }

    // Gun, UZI, Bazooka Rocket, or Dynamite weapon fire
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
            damage: Math.round(wp.damage * p.hero.weaponBonus),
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
        p.vx = -p.facing * 95; // meaty bazooka recoil!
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
          damage: Math.round(wp.damage * p.hero.weaponBonus),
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

    // Standard 4-hit arcade melee combo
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
  }

  function triggerPlayerSpecial(p) {
    if (p.state === 'hurt' || p.state === 'down' || p.state === 'special') return;
    if (p.grabTarget) {
      if (p.grabTarget.state === 'grabbed') p.grabTarget.state = 'approach';
      p.grabTarget = null;
    }
    p.state = 'special';
    p.stateT = 0.52;
    p.hitDealt = false;
    p.invuln = 0.65;
    p.vy = 260;
    if (p.hp > 10) p.hp = Math.max(1, p.hp - 10);
    R.Audio.special();
    R.World.shake = Math.max(R.World.shake, 9);
    R.World.flash = 0.18;
    popup(p.x, p.z - 115, p.hero.specialName + '!', p.hero.palette.accent, 2.5);
    burst(p.x, p.z - 46, 26, [p.hero.palette.accent, '#fde047', '#fff'], 320, 0.45, 5, 80);
  }

  function updatePlayerBrawler(dt, input) {
    const Wd = R.World;
    const p = Wd.player;
    p.invuln = Math.max(0, p.invuln - dt);
    p.flash = Math.max(0, p.flash - dt);
    p.comboWindow = Math.max(0, p.comboWindow - dt);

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

    if (input.dashPressed && p.y <= 0 && p.state !== 'hurt' && p.state !== 'down' && p.state !== 'special' && p.state !== 'dashAttack' && p.state !== 'throw') {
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
      popup(p.x, p.z - 105, 'BLITZ KICK!', '#fbbf24', 2);
    }

    if (input.specialPressed) triggerPlayerSpecial(p);
    if (input.attackPressed) triggerPlayerAttack(p, input);
    if (input.jumpPressed && p.y <= 0 && (p.state === 'idle' || p.state === 'walk' || p.state === 'dash')) {
      p.vy = p.hero.jumpV;
      p.state = 'jump';
      p.vx = input.dx * p.hero.speed * (p.dashing ? 1.35 : 1.0);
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

    if (p.state === 'attack') {
      p.stateT -= dt;
      p.x += p.vx * dt;
      p.vx *= Math.pow(0.01, dt);
      if (!p.hitDealt && p.stateT < (p.comboStep === 4 ? 0.24 : 0.14)) {
        p.hitDealt = true;
        const wp = p.weapon ? R.WEAPONS[p.weapon.id] : null;
        const reach = wp && wp.kind === 'melee' ? wp.reach : p.comboStep === 4 ? 86 : 74;
        const baseDmg = wp && wp.kind === 'melee'
          ? Math.round(wp.damage * p.hero.weaponBonus)
          : Math.round((p.comboStep === 4 ? 25 : p.comboStep === 3 ? 17 : 13) * p.hero.power);
        const isKD = p.comboStep === 4 || (wp && wp.knockdown);

        hitPropsInRange(p.x, p.z, reach, p.facing);

        // Bonus Car melee hit check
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
            R.Audio.punch(p.comboStep === 4);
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
          damageBonusCar(Math.round(32 * p.hero.power), p.x + p.facing * 45);
          p.hitDealt = true;
        }
        for (const e of Wd.enemies) {
          if (e.state === 'dead' || e.state === 'down') continue;
          if (Math.abs(e.x - p.x) < 74 && Math.abs(e.z - p.z) < Z_HIT_DEPTH + 4) {
            damageEnemy(e, Math.round(28 * p.hero.power), p.facing * 350, 340, true, e.x, e.z - 54);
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
          damageBonusCar(Math.round(26 * p.hero.power), p.x + p.facing * 40);
          p.hitDealt = true;
        }
        for (const e of Wd.enemies) {
          if (e.state === 'dead' || e.state === 'down') continue;
          if (Math.abs(e.x - p.x) < 76 && Math.abs(e.z - p.z) < Z_HIT_DEPTH + 4 && Math.abs(p.y - e.y) < 75) {
            damageEnemy(e, Math.round(24 * p.hero.power), p.facing * 290, 290, true, e.x, e.z - p.y - 45);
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
          damageBonusCar(Math.round(42 * p.hero.power), Wd.bonusCar.x);
        }
        for (const e of Wd.enemies) {
          if (e.state === 'dead') continue;
          if (Math.abs(e.x - p.x) < 145 && Math.abs(e.z - p.z) < 62) {
            const dir = e.x >= p.x ? 1 : -1;
            damageEnemy(e, Math.round(38 * p.hero.power), dir * 340, 360, true, e.x, e.z - 54);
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
      const spd = p.hero.speed * (p.dashing ? 1.55 : 1.0);
      if (p.y <= 0) {
        p.vx = input.dx * spd;
        p.vz = input.dz * p.hero.zSpeed;
        if (input.dx !== 0) p.facing = input.dx > 0 ? 1 : -1;
        if (input.dx !== 0 || input.dz !== 0) {
          p.state = p.dashing ? 'dash' : 'walk';
          p.anim += dt * (p.dashing ? 16 : 11);
          if (p.dashing && Math.random() < 0.35) dust(p.x - p.facing * 12, p.z, 1);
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

      if (p.y <= 0 && !p.weapon && (p.state === 'walk' || p.state === 'dash')) {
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
     ENEMY & DINOSAUR AI (incl. Iron Conductor Flamethrower & Rex-Mech)
     ------------------------------------------------------------------------ */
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

      if (e.state === 'telegraph') {
        e.stateT -= dt;
        e.facing = p.x >= e.x ? 1 : -1;
        if (e.stateT <= 0) {
          e.state = 'attack';
          e.hitDealt = false;
          if (e.def.flamer && Math.random() < 0.5) {
            // Iron Conductor shoots fiery railway flare/flame bursts!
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

      if (Wd.activeZone) e.x = clamp(e.x, Wd.camX - 30, Wd.camX + W + 30);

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
      if (Math.random() < 0.85) {
        burst(c.x - 68, c.z - c.y - 16, 2, ['#38bdf8', '#f97316', '#fde047'], 160, 0.22, 5, 0);
      }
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

    if (!Wd.roadBoss && Wd.roadDist < st.bossAt) {
      Wd.roadSpawnT -= dt;
      if (Wd.roadSpawnT <= 0) {
        const roll = Math.random();
        const hz = rand(Z_MIN + 22, Z_MAX - 22);
        if (roll < 0.34) Wd.roadHazards.push({ type: 'biker', x: W + 90, z: hz, hp: 36, maxHp: 36, speed: 170, score: 500, flash: 0, t: 0 });
        else if (roll < 0.62) Wd.roadHazards.push({ type: 'raptor', x: W + 90, z: hz, hp: 44, maxHp: 44, speed: 240, score: 700, flash: 0, t: 0 });
        else if (roll < 0.84) Wd.roadHazards.push({ type: 'barricade', x: W + 80, z: hz, hp: 20, maxHp: 20, speed: scrollSpd, score: 250, flash: 0, t: 0 });
        else Wd.roadHazards.push({ type: 'repair', x: W + 80, z: hz, hp: 1, maxHp: 1, speed: scrollSpd * 0.82, score: 400, flash: 0, t: 0 });
        Wd.roadSpawnT = rand(0.65, 1.25);
      }
    }

    if (!Wd.roadBoss && Wd.roadDist >= st.bossAt) {
      Wd.bossActive = true;
      Wd.roadBoss = {
        name: 'WAR RIG MK-IV',
        x: W + 190,
        z: 410,
        hp: 420,
        maxHp: 420,
        flash: 0,
        t: 0,
        shootT: 1.4,
        entered: false
      };
      showBossDialogue('WAR RIG MK-IV', 'HIGHWAY BOSS', 'TIME TO FLATTEN THAT CADILLAC!', 'war_rig');
    }

    for (const h of Wd.roadHazards) {
      h.t += dt;
      h.flash = Math.max(0, h.flash - dt);
      const spd = h.type === 'barricade' ? scrollSpd : h.type === 'repair' ? scrollSpd * 0.8 : scrollSpd * 0.48 + h.speed * 0.4;
      h.x -= spd * dt;
      if (h.type === 'biker') h.z = clamp(h.z + Math.sin(h.t * 3.5) * 90 * dt, Z_MIN + 18, Z_MAX - 18);

      if (Math.abs(h.x - c.x) < 76 && Math.abs(h.z - c.z) < 32 && c.y < 36) {
        if (h.type === 'repair') {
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
            Wd.kos++;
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
        R.Audio.boom();
        Wd.shake = 18;
        burst(b.x, b.z - 42, 70, ['#f97316', '#fde047', '#ef4444', '#fff', '#475569'], 420, 1.1, 7);
        addScore(6500);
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
          if (h.hp <= 0 || h.type === 'repair') continue;
          if (Math.abs(pr.x - h.x) < 44 && Math.abs(pr.z - h.z) < 30) {
            h.hp -= pr.damage;
            h.flash = 0.12;
            pr.life = 0;
            hitSpark(pr.x, pr.z - 34, h.hp <= 0);
            if (h.hp <= 0) {
              R.Audio.boom();
              addScore(h.score);
              Wd.kos++;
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
    c.hp -= dmg;
    c.invuln = 1.05;
    c.hurtT = 0.35;
    Wd.shake = Math.max(Wd.shake, 10);
    Wd.flash = 0.25;
    R.Audio.hurt();
    popup(c.x, c.z - 84, '-' + dmg, '#f87171', 2.2);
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
     PROJECTILES, GEYSERS, PICKUPS, WAVES & CAMERA PROGRESSION
     ------------------------------------------------------------------------ */
  function updateProjectilesAndPickups(dt) {
    const Wd = R.World;
    const p = Wd.player;

    // Active fire hydrant water geysers knock back enemies!
    for (const g of Wd.geysers) {
      g.t += dt;
      g.hitCd = Math.max(0, g.hitCd - dt);
      if (Math.random() < 0.7) {
        burst(g.x + rand(-8, 8), g.z - rand(20, 120), 2, ['#38bdf8', '#bae6fd', '#ffffff'], 140, 0.3, 4, 340);
      }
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

      if (pr.kind === 'rocket') {
        // Smoke trail behind bazooka rocket!
        if (Math.random() < 0.85) {
          burst(pr.x - Math.sign(pr.vx) * 14, pr.z - pr.y, 2, ['#cbd5e1', '#f97316', '#fde047'], 80, 0.25, 5, -20);
        }
        let hit = pr.life <= 0;
        if (Wd.bonusCar && !Wd.bonusCar.wrecked && Math.abs(pr.x - Wd.bonusCar.x) < 88 && Math.abs(pr.z - Wd.bonusCar.z) < 52) {
          hit = true;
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
    }
    if (Wd.stageIdx >= R.STAGES.length - 1) {
      enterEndFlow('victory');
    } else {
      Wd.state = 'stageClear';
      Wd.stageClearTimer = 3.2;
    }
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
    if (Wd.comboTimer > 0) {
      Wd.comboTimer -= dt;
      if (Wd.comboTimer <= 0) Wd.combo = 0;
    }

    const st = R.STAGES[Wd.stageIdx];
    if (st && st.theme === 'train' && (Wd.state === 'playing' || Wd.state === 'stageIntro' || Wd.state === 'bossDialogue')) {
      Wd.trainScroll += 540 * dt;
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

    for (const pr of Wd.props) {
      if (pr.wobble > 0) pr.wobble = Math.max(0, pr.wobble - dt);
    }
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
      if (Wd.stageClearTimer <= 0) loadStage(Wd.stageIdx + 1);
      return;
    }

    if (Wd.state === 'nameEntry') {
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
      updateEnemies(dt);
      updateProjectilesAndPickups(dt);
      updateWavesAndCamera(dt);
    }
  }

  R.Engine = {
    startNewGame,
    loadStage,
    updateWorld,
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
      Wd.leaderboard = R.Leaderboard.add(initials, Wd.score, heroName);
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
      Wd.lives = 3;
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
