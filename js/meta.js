'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS (v7.0.0 ULTIMATE CPS-1 MASTERPIECE EDITION)
   Meta-Progression, Skill Tree, Charms, Custom Palette Editor,
   32 Achievements, Lore Cards & Dino Codex, Hero Epilogues, NG+,
   Time Attack Ghosts, Survival Mutators, and Seeded Randomizer
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  /* ------------------------------------------------------------------------
     #28 PERMANENT HERO SKILL TREE (localStorage)
     ------------------------------------------------------------------------ */
  R.SKILL_DEFS = [
    { id: 'vitality', name: 'VITALITY', desc: '+16 MAX HP / LV', maxLv: 3, cost: [1, 2, 3], color: '#4ade80' },
    { id: 'power', name: 'STRIKE PWR', desc: '+9% ATTACK DMG / LV', maxLv: 3, cost: [1, 2, 3], color: '#f97316' },
    { id: 'rage', name: 'RAGE FLOW', desc: '+14% RAGE GAIN / LV', maxLv: 3, cost: [1, 2, 3], color: '#facc15' },
    { id: 'guard', name: 'CRIT & GUARD', desc: '+6% CRIT & +18 GUARD / LV', maxLv: 3, cost: [1, 2, 3], color: '#38bdf8' }
  ];

  R.SkillTree = {
    load() {
      try {
        const raw = R.store.get('rook_v7_skills', null);
        if (raw) {
          const d = JSON.parse(raw);
          return {
            sp: typeof d.sp === 'number' ? d.sp : 2,
            heroes: d.heroes || {}
          };
        }
      } catch (_) {}
      return { sp: 2, heroes: {} };
    },
    save(d) {
      R.store.set('rook_v7_skills', JSON.stringify(d));
    },
    getHeroLevels(heroId) {
      const d = this.load();
      return Object.assign({ vitality: 0, power: 0, rage: 0, guard: 0 }, d.heroes[heroId] || {});
    },
    addPoints(n) {
      if (!n) return;
      const d = this.load();
      d.sp = (d.sp || 0) + n;
      this.save(d);
    },
    upgrade(heroId, skillId) {
      const def = R.SKILL_DEFS.find((s) => s.id === skillId);
      if (!def) return false;
      const d = this.load();
      const h = Object.assign({ vitality: 0, power: 0, rage: 0, guard: 0 }, d.heroes[heroId] || {});
      if (h[skillId] >= def.maxLv) return false;
      const cost = def.cost[h[skillId]] || 1;
      if ((d.sp || 0) < cost) return false;
      d.sp -= cost;
      h[skillId]++;
      d.heroes[heroId] = h;
      this.save(d);
      return true;
    },
    getBonuses(heroId) {
      const lv = this.getHeroLevels(heroId);
      return {
        maxHp: lv.vitality * 16,
        powerMult: 1 + lv.power * 0.09,
        rageMult: 1 + lv.rage * 0.14,
        critAdd: lv.guard * 0.06,
        guardAdd: lv.guard * 18
      };
    }
  };

  /* ------------------------------------------------------------------------
     #29 CHARM / LOADOUT SYSTEM (Equip 2 perks before a run)
     ------------------------------------------------------------------------ */
  R.CHARMS = [
    { id: 'viper', name: 'VIPER FANG', desc: '+15% ALL ATTACK DMG', color: '#ef4444' },
    { id: 'sneakers', name: 'TURBO KICKS', desc: '+14% MOVE SPEED', color: '#38bdf8' },
    { id: 'midas', name: 'MIDAS COIN', desc: '+40% GOLD DROPS', color: '#facc15' },
    { id: 'phoenix', name: 'PHOENIX SEAL', desc: '1X AUTO-REVIVE (50% HP)', color: '#fb923c' },
    { id: 'frost', name: 'FROST CORE', desc: 'HEAVY HITS APPLY FREEZE', color: '#67e8f9' },
    { id: 'venom', name: 'VENOM EDGE', desc: 'FINISHERS APPLY POISON', color: '#4ade80' },
    { id: 'bulwark', name: 'IRON BULWARK', desc: '+40% GUARD & PARRY WINDOW', color: '#a855f7' },
    { id: 'fury', name: 'FURY CREST', desc: 'START EVERY STAGE 50% RAGE', color: '#f43f5e' }
  ];

  R.CharmLoadout = {
    load() {
      try {
        const raw = R.store.get('rook_v7_charms', null);
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) return arr.slice(0, 2);
        }
      } catch (_) {}
      return ['viper', 'bulwark'];
    },
    save(arr) {
      R.store.set('rook_v7_charms', JSON.stringify(arr.slice(0, 2)));
    },
    toggle(id) {
      const cur = this.load();
      const idx = cur.indexOf(id);
      if (idx >= 0) {
        cur.splice(idx, 1);
      } else {
        if (cur.length >= 2) cur.shift();
        cur.push(id);
      }
      this.save(cur);
      return cur;
    },
    has(id) {
      return this.load().indexOf(id) >= 0;
    }
  };

  /* ------------------------------------------------------------------------
     #30 CUSTOM COSTUME PALETTE EDITOR PER HERO (saved locally)
     ------------------------------------------------------------------------ */
  R.PALETTE_SWATCHES = [
    '#eab308', '#dc2626', '#0ea5e9', '#10b981', '#a855f7', '#f97316',
    '#ec4899', '#22d3ee', '#f8fafc', '#1e293b', '#3f6212', '#fde047'
  ];

  R.CustomPalettes = {
    loadAll() {
      try {
        const raw = R.store.get('rook_v7_palettes', null);
        if (raw) return JSON.parse(raw) || {};
      } catch (_) {}
      return {};
    },
    saveAll(map) {
      R.store.set('rook_v7_palettes', JSON.stringify(map));
    },
    get(heroId) {
      const all = this.loadAll();
      return all[heroId] || null;
    },
    setSlot(heroId, slot, color) {
      const all = this.loadAll();
      all[heroId] = Object.assign({}, all[heroId] || {}, { [slot]: color });
      this.saveAll(all);
    },
    resetHero(heroId) {
      const all = this.loadAll();
      delete all[heroId];
      this.saveAll(all);
    }
  };

  /* ------------------------------------------------------------------------
     #32 NEW GAME+ & POSTGAME UNLOCKS
     ------------------------------------------------------------------------ */
  R.Progress = {
    hasClearedGame() {
      return R.store.get('rook_v7_cleared', '0') === '1' || R.store.get('rook_unlock_cyber', '0') === '1';
    },
    markCleared() {
      const first = R.store.get('rook_v7_cleared', '0') !== '1';
      R.store.set('rook_v7_cleared', '1');
      if (first) R.SkillTree.addPoints(3);
      return first;
    },
    isStage6Unlocked() {
      return this.hasClearedGame();
    },
    isKaiUnlocked() {
      return (
        R.store.get('rook_unlock_kai', '0') === '1' ||
        this.hasClearedGame() ||
        (R.Achievements && R.Achievements.load().length >= 6)
      );
    },
    unlockKai() {
      const first = R.store.get('rook_unlock_kai', '0') !== '1';
      R.store.set('rook_unlock_kai', '1');
      return first;
    }
  };

  /* ------------------------------------------------------------------------
     #33 EXPANDED ACHIEVEMENTS (32 Achievements with Unlock Rewards!)
     ------------------------------------------------------------------------ */
  R.ACHIEVEMENT_LIST = [
    // Classic 8 (mapped cleanly to Medals too!)
    { id: 'first_blood', name: 'STREET CLEANER', desc: 'KO 15 ENEMIES IN ONE RUN', reward: '+1 SP', sp: 1, color: '#4ade80' },
    { id: 'combo_12', name: 'COMBO MASTER', desc: 'LAND A 12+ HIT COMBO', reward: '+1 SP', sp: 1, color: '#38bdf8' },
    { id: 'boss_slayer', name: 'BOSS SLAYER', desc: 'DEFEAT ANY STAGE BOSS', reward: '+1 SP', sp: 1, color: '#f97316' },
    { id: 'car_wrecker', name: 'CAR WRECKER', desc: 'SMASH THE BONUS CAR', reward: '+1 SP', sp: 1, color: '#a855f7' },
    { id: 'dino_tamer', name: 'DINO TAMER', desc: 'RIDE A FRIENDLY RAPTOR', reward: '+1 SP', sp: 1, color: '#facc15' },
    { id: 'shadow_dodge', name: 'SHADOW COUNTER', desc: 'LAND A PERFECT DODGE', reward: '+1 SP', sp: 1, color: '#22d3ee' },
    { id: 'overdrive', name: 'FULL OVERDRIVE', desc: 'ACTIVATE HERO SUPER / RAGE', reward: '+1 SP', sp: 1, color: '#ef4444' },
    { id: 'maniac_clear', name: 'MANIAC LEGEND', desc: 'CLEAR STAGE ON MANIAC', reward: '+2 SP', sp: 2, color: '#fde047' },
    // 24 New v7.0.0 Achievements (32 total!)
    { id: 'parry_ace', name: 'IRON PARRY', desc: 'LAND A TIMED BLOCK PARRY', reward: '+1 SP', sp: 1, color: '#38bdf8' },
    { id: 'parry_5', name: 'UNTOUCHABLE GUARD', desc: 'LAND 5 PARRIES IN ONE RUN', reward: '+2 SP', sp: 2, color: '#22d3ee' },
    { id: 'back_strike', name: 'EYES IN BACK', desc: 'KO FOE WITH BACK ATTACK', reward: '+1 SP', sp: 1, color: '#fbbf24' },
    { id: 'dash_cancel', name: 'HYPER CANCEL', desc: 'EXECUTE A DASH-CANCEL COMBO', reward: '+1 SP', sp: 1, color: '#f472b6' },
    { id: 'ground_bounce', name: 'EARTH SHAKER', desc: 'TRIGGER A GROUND BOUNCE', reward: '+1 SP', sp: 1, color: '#f97316' },
    { id: 'otg_scoop', name: 'NO MERCY OTG', desc: 'PICK UP A DOWNED FOE (OTG)', reward: '+1 SP', sp: 1, color: '#ef4444' },
    { id: 'weapon_master', name: 'ARSENAL FINISHER', desc: 'LAND A WEAPON CLASS FINISHER', reward: '+1 SP', sp: 1, color: '#38bdf8' },
    { id: 'elemental_4', name: 'ELEMENTALIST', desc: 'INFLICT BURN, FREEZE OR SHOCK', reward: '+1 SP', sp: 1, color: '#67e8f9' },
    { id: 'armor_break', name: 'ARMOR CRUSHER', desc: 'STAGGER-BREAK ARMORED FOE', reward: '+1 SP', sp: 1, color: '#facc15' },
    { id: 'counter_hit', name: 'WHIFF PUNISHER', desc: 'LAND A COUNTER-HIT SLOW-MO', reward: '+1 SP', sp: 1, color: '#fde047' },
    { id: 'taunt_master', name: 'SHOWBOAT', desc: 'COMPLETE A FULL TAUNT', reward: '+1 SP', sp: 1, color: '#c084fc' },
    { id: 'elite_hunter', name: 'GOLD HUNTER', desc: 'DEFEAT A GOLDEN OR SILVER ELITE', reward: '+2 SP', sp: 2, color: '#fde047' },
    { id: 'rival_slayer', name: 'MIRROR BREAKER', desc: 'DEFEAT YOUR RIVAL MIRROR BOSS', reward: '+2 SP', sp: 2, color: '#f43f5e' },
    { id: 'clash_winner', name: 'CLASH CHAMPION', desc: 'WIN A BOSS INTRO CLASH QTE', reward: '+1 SP', sp: 1, color: '#fbbf24' },
    { id: 'faction_chaos', name: 'CHAOS AGENT', desc: 'WITNESS A DINO VS THUG FIGHT', reward: '+1 SP', sp: 1, color: '#4ade80' },
    { id: 'priority_ko', name: 'TARGET ACQUIRED', desc: 'KO A SUMMONER OR MEDIC', reward: '+1 SP', sp: 1, color: '#38bdf8' },
    { id: 'civilian_hero', name: 'STREET SAVIOR', desc: 'RESCUE A FLEEING CIVILIAN', reward: '+1 SP', sp: 1, color: '#4ade80' },
    { id: 'chain_boom', name: 'DEMOLITIONIST', desc: 'TRIGGER PROP CHAIN REACTION', reward: '+1 SP', sp: 1, color: '#f97316' },
    { id: 'secret_boss', name: 'VAULT RAIDER', desc: 'FIND SECRET ROUTE & BOSS', reward: 'KAI + 3 SP', sp: 3, color: '#fde047' },
    { id: 'raptor_chase', name: 'JURASSIC JOCKEY', desc: 'CLEAR RAPTOR CHASE STAGE', reward: '+2 SP', sp: 2, color: '#4ade80' },
    { id: 'stage6_clear', name: 'ZOO BREAKER', desc: 'CLEAR STAGE 6 NEON DINO ZOO', reward: '+3 SP', sp: 3, color: '#22d3ee' },
    { id: 'style_sss', name: 'SUPREME STYLE', desc: 'REACH SSS COMBO RANK', reward: '+2 SP', sp: 2, color: '#f43f5e' },
    { id: 'boss_rush_ex', name: 'EX GAUNTLET GOD', desc: 'CLEAR BOSS RUSH EX', reward: '+3 SP', sp: 3, color: '#facc15' },
    { id: 'photo_pro', name: 'ARCADE SNAP', desc: 'CAPTURE A PHOTO MODE SNAP', reward: '+1 SP', sp: 1, color: '#c084fc' }
  ];

  R.Achievements = {
    load() {
      try {
        const raw = R.store.get('rook_v7_achievements', null);
        const old = R.Medals ? R.Medals.load() : [];
        const arr = raw ? JSON.parse(raw) : [];
        const merged = Array.isArray(arr) ? arr.slice() : [];
        old.forEach((id) => {
          if (merged.indexOf(id) < 0) merged.push(id);
        });
        return merged;
      } catch (_) {
        return [];
      }
    },
    has(id) {
      return this.load().indexOf(id) >= 0;
    },
    unlock(id) {
      const list = this.load();
      if (list.indexOf(id) >= 0) return null;
      const meta = R.ACHIEVEMENT_LIST.find((a) => a.id === id);
      if (!meta) return null;
      list.push(id);
      R.store.set('rook_v7_achievements', JSON.stringify(list));
      // Keep legacy 8 Medals store in sync too!
      if (R.Medals && R.MEDALS && R.MEDALS.some((m) => m.id === id)) {
        R.Medals.unlock(id);
      }
      if (meta.sp) R.SkillTree.addPoints(meta.sp);
      if (list.length >= 6 || id === 'secret_boss') R.Progress.unlockKai();
      return meta;
    }
  };

  /* ------------------------------------------------------------------------
     #34 COLLECTIBLE LORE CARDS & DINOSAUR ENCYCLOPEDIA
     ------------------------------------------------------------------------ */
  R.LORE_CARDS = [
    { id: 'lore_01', title: 'THE GREAT SHIFT', tag: 'CITY ARCHIVE', text: '2513 AD: TECTONIC RIFTS BROUGHT DINOSAURS BACK TO THE SUNKEN METROPOLIS.' },
    { id: 'lore_02', title: 'BLACK MARKET SYNDICATE', tag: 'INTEL', text: 'POACHERS REBUILT OLD ARCADE FACTORIES INTO CYBER-DINO ARMORIES.' },
    { id: 'lore_03', title: '1953 TURBO CADILLAC', tag: 'GARAGE LOG', text: 'JACK RESTORED THIS CHROME BEAST WITH NITRO THRUSTERS FOR DINO ROADS.' },
    { id: 'lore_04', title: 'PROJECT REX-MECH', tag: 'LAB FILE', text: 'ARMOR-PLATED CLONES DESIGNED TO GUARD THE SWAMP CITADEL REACTOR.' },
    { id: 'lore_05', title: 'DR. FESSENDEN SERUM', tag: 'BIO HAZARD', text: 'MUTAGEN X TURNS HUMAN DNA INTO AN APEX VOLCANIC TYRANT.' },
    { id: 'lore_06', title: 'SUBWAY GHOST LINE', tag: 'TRANSIT', text: 'IRON CONDUCTOR HAULS STOLEN EGGS ACROSS THE MIDNIGHT ELEVATED TRACKS.' },
    { id: 'lore_07', title: 'THE WHISPERER KAI', tag: 'HERO FILE', text: 'RAISED AMONG WILD RAPTORS, KAI COMMANDS PACKS WITH SONIC WHIPS.' },
    { id: 'lore_08', title: 'CYBER-ROOK PROTOTYPE', tag: 'TOP SECRET', text: 'A FUTURE COPY OF ROOK SENT BACK TO STOP THE VOLCANO CORE MELTDOWN.' },
    { id: 'lore_09', title: 'PHALANX PROTOCOL', tag: 'TACTICS', text: 'RIOT SQUADS LOCK SHIELDS FRONTWARD — FLANK OR JUMP KICK TO SHATTER!' },
    { id: 'lore_10', title: 'NEON DINO ZOO', tag: 'POSTGAME', text: 'THE SYNDICATE HID THEIR APEX CLONE INSIDE A GLOWING BIODOME ZOO.' },
    { id: 'lore_11', title: 'SHADOW MIRROR CLONE', tag: 'ANOMALY', text: 'MEMETIC BIOPRINTERS CAN CLONE ANY HERO FIGHTING STYLE ON CONTACT.' },
    { id: 'lore_12', title: 'VAULT OF THE TRI-HORN', tag: 'SECRET', text: 'BEHIND THE CRACKED DOWNTOWN VAULT LURKS THE MECHA-TRICERATOPS.' }
  ];

  R.DINO_CODEX = [
    { id: 'raptor', name: 'VELOCIRAPTOR', kind: 'DINO', hp: 82, weak: 'LAUNCHERS & FIRE', desc: 'FAST PACK HUNTER. LEAPS ACROSS LANES AND CLASHES WITH THUGS.' },
    { id: 'spitter', name: 'ACID SPITTER', kind: 'DINO', hp: 88, weak: 'RUSH DOWN / PARRY', desc: 'SPITS TOXIC POISON ORBS THAT APPLY POISON DOT OVER TIME.' },
    { id: 'pterodactyl', name: 'PTERO SWOOPER', kind: 'DINO', hp: 72, weak: 'JUMP KICK & AIR COMBO', desc: 'AERIAL PREDATOR THAT DIVES FROM ABOVE. KNOCK IT OUT OF THE SKY.' },
    { id: 'ankylo', name: 'ANKYLO TANK', kind: 'DINO', hp: 145, weak: 'HEAVY & EXPLOSIVES', desc: 'SPIKED SHELL REFLECTS JUMP KICKS. BREAK ITS STAGGER ARMOR FIRST.' },
    { id: 'phalanx', name: 'SHIELD PHALANX', kind: 'SYNDICATE', hp: 130, weak: 'BEHIND / ABOVE / GRAB', desc: 'INTERLOCKING RIOT WALL. IMMUNE FRONTALLY TO LIGHT STRIKES.' },
    { id: 'summoner', name: 'TECH SUMMONER', kind: 'PRIORITY', hp: 90, weak: 'BLITZ RUSH', desc: 'CALLS DRONES AND RAPTORS UNTIL ELIMINATED.' },
    { id: 'medic', name: 'BIO MEDIC', kind: 'PRIORITY', hp: 84, weak: 'SNIPE / THROW', desc: 'HEALS NEARBY ALLIES WITH GREEN BIO-PULSES. KO FIRST!' },
    { id: 'boss_rex', name: 'REX-MECH ALPHA', kind: 'BOSS', hp: 560, weak: 'PARRY & ROCKET', desc: 'CYBERNETIC T-REX WITH SKY MISSILE BARRAGES AND LASER DESPERATION.' },
    { id: 'boss_fessenden', name: 'MUTANT FESSENDEN', kind: 'FINAL BOSS', hp: 660, weak: 'SUPER & FREEZE', desc: 'MUTATES AT 45% HP INTO A LAVA-BREATHING TYRANT INSIDE VOLCANO LAB.' },
    { id: 'boss_apex', name: 'APEX CYBER-REX', kind: 'STAGE 6 BOSS', hp: 740, weak: 'CLASH QTE & PARRY', desc: 'POSTGAME NEON ZOO WARDEN WITH CRYO-SHOCKWAVES AND PLASMA CHARGE.' }
  ];

  R.Codex = {
    loadLore() {
      try {
        const raw = R.store.get('rook_v7_lore', null);
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      return ['lore_01', 'lore_02'];
    },
    unlockLore(id) {
      const list = this.loadLore();
      if (list.indexOf(id) >= 0) return null;
      const card = R.LORE_CARDS.find((c) => c.id === id);
      if (!card) return null;
      list.push(id);
      R.store.set('rook_v7_lore', JSON.stringify(list));
      return card;
    },
    unlockRandomLore() {
      const owned = this.loadLore();
      const missing = R.LORE_CARDS.filter((c) => owned.indexOf(c.id) < 0);
      if (missing.length === 0) return null;
      return this.unlockLore(missing[Math.floor(Math.random() * missing.length)].id);
    },
    loadSeen() {
      try {
        const raw = R.store.get('rook_v7_seen', null);
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      return ['raptor'];
    },
    markSeen(typeId) {
      const list = this.loadSeen();
      if (list.indexOf(typeId) < 0) {
        list.push(typeId);
        R.store.set('rook_v7_seen', JSON.stringify(list));
      }
    }
  };

  /* ------------------------------------------------------------------------
     #31 HERO-SPECIFIC ENDINGS + EPILOGUE CARDS
     ------------------------------------------------------------------------ */
  R.HERO_EPILOGUES = {
    rook: {
      headline: 'ROOK: KING OF THE SUNKEN STREETS',
      quote: '"DINOS OR CYBORGS — NOBODY OWNS THIS CITY."',
      lines: [
        'WITH DR. FESSENDEN DEFEATED, ROOK PATROLS THE NEON SKYLINE.',
        'THE STREETS ARE FREE AGAIN — AND THE ARCADE NEVER CLOSES.'
      ],
      accent: '#facc15'
    },
    jack: {
      headline: 'JACK: TURBO CADILLAC LEGEND',
      quote: '"ENGINE STILL PURRS LIKE 1953. WHO NEEDS ROADS?"',
      lines: [
        'JACK TUNED THE 1953 CADILLAC TO 900 HORSEPOWER AND REBUILT THE GARAGE.',
        'HE NOW LEADS RESCUE CONVOYS ACROSS THE JURASSIC HIGHWAYS.'
      ],
      accent: '#f97316'
    },
    hanna: {
      headline: 'HANNA: PROTECTOR OF THE WILD',
      quote: '"THE DINOSAURS WERE NEVER THE MONSTERS."',
      lines: [
        'HANNA SHUT DOWN THE POACHING RINGS AND FOUNDED THE DINO SANCTUARY.',
        'HER CYBER KATANA HANGS READY WHENEVER TROUBLE RETURNS.'
      ],
      accent: '#38bdf8'
    },
    cyber: {
      headline: 'CYBER-ROOK: TIMELINE RESTORED',
      quote: '"PARADOX AVERTED. FUTURE PROTOCOL: PEACE."',
      lines: [
        'THE VOLCANO CORE MELTDOWN WAS ERASED FROM THE TIMELINE.',
        'CYBER-ROOK VANISHES IN A FLASH OF BLUE PLASMA — MISSION COMPLETE.'
      ],
      accent: '#22d3ee'
    },
    kai: {
      headline: 'KAI: ALPHA OF THE PACK',
      quote: '"RUN FREE, MY FRIENDS. THE JUNGLE IS OURS."',
      lines: [
        'KAI LED THE FREED RAPTORS BACK BEYOND THE SWAMP CITADEL.',
        'LEGEND SAYS A SONIC WHIP STILL ECHOES WHEN HUNTERS DRAW NEAR.'
      ],
      accent: '#4ade80'
    }
  };

  /* ------------------------------------------------------------------------
     #35 TIME ATTACK BEST TIMES & LOCAL GHOST RECORDER
     ------------------------------------------------------------------------ */
  R.TimeAttack = {
    loadAll() {
      try {
        const raw = R.store.get('rook_v7_timeattack', null);
        if (raw) return JSON.parse(raw) || {};
      } catch (_) {}
      return {};
    },
    getBest(stageIdx) {
      return this.loadAll()[String(stageIdx)] || null;
    },
    saveBest(stageIdx, timeSec, heroId, ghostFrames) {
      const all = this.loadAll();
      const key = String(stageIdx);
      const prev = all[key];
      if (!prev || timeSec < prev.time) {
        all[key] = {
          time: Math.round(timeSec * 100) / 100,
          heroId: heroId || 'rook',
          // Compact ghost frames (max 420 samples @ ~6Hz = ~70s run)
          ghost: (ghostFrames || []).slice(0, 420)
        };
        R.store.set('rook_v7_timeattack', JSON.stringify(all));
        return true;
      }
      return false;
    }
  };

  /* ------------------------------------------------------------------------
     #36 SURVIVAL MUTATOR DRAFT POOL
     ------------------------------------------------------------------------ */
  R.MUTATORS = [
    { id: 'vampire', name: 'VAMPIRE FISTS', desc: 'HEAL +3 HP ON EVERY KO', color: '#f43f5e' },
    { id: 'glass_fury', name: 'GLASS FURY', desc: '+45% DMG, -15% MAX HP', color: '#ef4444' },
    { id: 'elem_storm', name: 'ELEMENTAL STORM', desc: 'COMBO FINISHERS BURN + SHOCK', color: '#38bdf8' },
    { id: 'hyper_spd', name: 'HYPER OVERCLOCK', desc: '+22% SPEED & +25% RAGE', color: '#facc15' },
    { id: 'crit_king', name: 'CRIT OVERLOAD', desc: '+30% CRIT CHANCE ON ALL HITS', color: '#f97316' },
    { id: 'dino_ally', name: 'RAPTOR BACKUP', desc: 'SPAWN FRIENDLY RAPTOR MOUNT', color: '#4ade80' },
    { id: 'heavy_drop', name: 'ARSENAL RAIN', desc: 'DROP KATANA + BAZOOKA NOW', color: '#c084fc' },
    { id: 'iron_guard', name: 'TITAN BARRIER', desc: '+35 MAX HP & FULL HEAL', color: '#22d3ee' }
  ];

  /* ------------------------------------------------------------------------
     #38 RANDOMIZER MODE WITH SHAREABLE SEED LINK (?seed=XXXXXX)
     ------------------------------------------------------------------------ */
  R.Randomizer = (() => {
    let seedStr = '';
    try {
      const params = new URLSearchParams(window.location.search || '');
      const raw = (params.get('seed') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      if (raw.length >= 3) seedStr = raw;
    } catch (_) {}

    function hashSeed(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return (h >>> 0) || 1337;
    }

    function makeRng(str) {
      let a = hashSeed(str || 'ROOK7');
      return function () {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function randomSeed() {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let out = '';
      for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
      return out;
    }

    if (!seedStr) seedStr = randomSeed();

    return {
      fromUrl: !!(window.location.search && window.location.search.indexOf('seed=') >= 0),
      get seed() {
        return seedStr;
      },
      setSeed(s) {
        seedStr = String(s || randomSeed()).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || randomSeed();
      },
      reroll() {
        seedStr = randomSeed();
        return seedStr;
      },
      createRng(salt) {
        return makeRng(seedStr + ':' + (salt || '0'));
      },
      buildUrl() {
        try {
          const base = window.location.origin + window.location.pathname;
          return base + '?seed=' + encodeURIComponent(seedStr);
        } catch (_) {
          return '?seed=' + encodeURIComponent(seedStr);
        }
      },
      copySeedUrl() {
        const url = this.buildUrl();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText('Play my ROOK: DINO STREETS Randomizer Seed (' + seedStr + ')! ' + url).catch(() => {});
          }
        } catch (_) {}
        return url;
      }
    };
  })();
})(window.ROOK);
