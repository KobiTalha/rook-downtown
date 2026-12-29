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
    spentPoints(heroId) {
      const lv = this.getHeroLevels(heroId);
      let spent = 0;
      R.SKILL_DEFS.forEach((def) => {
        const n = lv[def.id] || 0;
        for (let i = 0; i < n; i++) spent += def.cost[i] || 1;
      });
      return spent;
    },
    respec(heroId) {
      const d = this.load();
      const refund = this.spentPoints(heroId);
      d.sp = (d.sp || 0) + refund;
      d.heroes[heroId] = { vitality: 0, power: 0, rage: 0, guard: 0 };
      this.save(d);
      return refund;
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
     #33 EXPANDED ACHIEVEMENTS (48 Achievements with Unlock Rewards!)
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
    { id: 'photo_pro', name: 'ARCADE SNAP', desc: 'CAPTURE A PHOTO MODE SNAP', reward: '+1 SP', sp: 1, color: '#c084fc' },
    // 8 New v8.0.0 Achievements (40 total!)
    { id: 'charge_nova', name: 'NOVA CHARGER', desc: 'LAND A TIER-3 CHARGE STRIKE', reward: '+1 SP', sp: 1, color: '#fbbf24' },
    { id: 'ex_master', name: 'EX OVERDRIVE', desc: 'UNLEASH AN EX SPECIAL MOVE', reward: '+1 SP', sp: 1, color: '#f97316' },
    { id: 'reflect_king', name: 'MIRROR GUARD', desc: 'REFLECT AN ENEMY PROJECTILE', reward: '+2 SP', sp: 2, color: '#38bdf8' },
    { id: 'executor', name: 'FINISHER ACE', desc: 'EXECUTE A LOW-HP ELITE OR BOSS', reward: '+2 SP', sp: 2, color: '#f43f5e' },
    { id: 'rook_collector', name: 'R-O-O-K HUNTER', desc: 'COLLECT ALL 4 R-O-O-K LETTERS', reward: '+2 SP', sp: 2, color: '#fde047' },
    { id: 'part_breaker', name: 'PART BREAKER', desc: 'BREAK A BOSS ARMOR PART', reward: '+2 SP', sp: 2, color: '#fb923c' },
    { id: 'ironman_clear', name: 'IRONMAN GOD', desc: 'CLEAR IRONMAN MODE (1 LIFE)', reward: 'VOICE + 3 SP', sp: 3, color: '#22d3ee' },
    { id: 'weekly_champ', name: 'WEEKLY CHAMPION', desc: 'CLEAR A WEEKLY CHALLENGE RUN', reward: '+2 SP', sp: 2, color: '#a855f7' },
    { id: 'story_clear', name: 'STORY SAVIOR', desc: 'CLEAR ALL 4 STORY CHAPTERS', reward: '+3 SP', sp: 3, color: '#fde047' },
    { id: 'titan_slayer', name: 'TITAN BREAKER', desc: 'DESTROY ALL 3 PARTS OF OMEGA TITAN', reward: '+2 SP', sp: 2, color: '#f97316' },
    { id: 'tower_clear', name: 'TOWER CONQUEROR', desc: 'CLEAR FLOOR 10 OF DINO TOWER', reward: '+3 SP', sp: 3, color: '#c084fc' },
    { id: 'nemesis_avenged', name: 'NEMESIS AVENGED', desc: 'DEFEAT YOUR PROMOTED NEMESIS', reward: '+2 SP', sp: 2, color: '#ef4444' },
    { id: 'bounty_hunter_ko', name: 'MYTHIC COLLECTOR', desc: 'KO THE BOUNTY HUNTER WITHIN 20S', reward: '+2 SP', sp: 2, color: '#facc15' },
    { id: 'baby_savior', name: 'HATCHLING HERO', desc: 'RESCUE 8+ BABY DINOS IN BONUS', reward: '+1 SP', sp: 1, color: '#4ade80' },
    { id: 'striker_ace', name: 'STRIKER SYNERGY', desc: 'LAND AN AI STRIKER ASSIST KO', reward: '+1 SP', sp: 1, color: '#38bdf8' },
    { id: 'infusion_master', name: 'ELEMENTAL SMITH', desc: 'INFUSE A WEAPON WITH AN ELEM CORE', reward: '+1 SP', sp: 1, color: '#22d3ee' }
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
     #4 & #34 COMPLETE LORE ARCHIVE (12/12) & DINOSAUR CODEX (16/16)
     Every entry is named with an explicit unlock hint & exact count match!
     ------------------------------------------------------------------------ */
  R.LORE_CARDS = [
    { id: 'lore_01', title: 'THE GREAT SHIFT', tag: 'CITY ARCHIVE', hint: 'UNLOCKED BY DEFAULT', text: '2513 AD: TECTONIC RIFTS BROUGHT DINOSAURS BACK TO THE SUNKEN METROPOLIS.' },
    { id: 'lore_02', title: 'BLACK MARKET SYNDICATE', tag: 'INTEL', hint: 'UNLOCKED BY DEFAULT', text: 'POACHERS REBUILT OLD ARCADE FACTORIES INTO CYBER-DINO ARMORIES.' },
    { id: 'lore_03', title: '1953 TURBO CADILLAC', tag: 'GARAGE LOG', hint: 'COLLECT LORE CARD IN STAGE 2', text: 'JACK RESTORED THIS CHROME BEAST WITH NITRO THRUSTERS FOR DINO ROADS.' },
    { id: 'lore_04', title: 'PROJECT REX-MECH', tag: 'LAB FILE', hint: 'DEFEAT REX-MECH ALPHA OR PICK UP LORE', text: 'ARMOR-PLATED CLONES DESIGNED TO GUARD THE SWAMP CITADEL REACTOR.' },
    { id: 'lore_05', title: 'DR. FESSENDEN SERUM', tag: 'BIO HAZARD', hint: 'REACH STAGE 5 VOLCANO CORE LAB', text: 'MUTAGEN X TURNS HUMAN DNA INTO AN APEX VOLCANIC TYRANT.' },
    { id: 'lore_06', title: 'SUBWAY GHOST LINE', tag: 'TRANSIT', hint: 'COLLECT LORE CARD IN STAGE 3', text: 'IRON CONDUCTOR HAULS STOLEN EGGS ACROSS THE MIDNIGHT ELEVATED TRACKS.' },
    { id: 'lore_07', title: 'THE WHISPERER KAI', tag: 'HERO FILE', hint: 'UNLOCK 5TH HERO KAI (6 ACHIEVEMENTS)', text: 'RAISED AMONG WILD RAPTORS, KAI COMMANDS PACKS WITH SONIC WHIPS.' },
    { id: 'lore_08', title: 'CYBER-ROOK PROTOTYPE', tag: 'TOP SECRET', hint: 'UNLOCK CYBER-ROOK (15,000 PTS OR CLEAR)', text: 'A FUTURE COPY OF ROOK SENT BACK TO STOP THE VOLCANO CORE MELTDOWN.' },
    { id: 'lore_09', title: 'PHALANX PROTOCOL', tag: 'TACTICS', hint: 'BREAK A SHIELD PHALANX OR PICK UP LORE', text: 'RIOT SQUADS LOCK SHIELDS FRONTWARD — FLANK OR JUMP KICK TO SHATTER!' },
    { id: 'lore_10', title: 'NEON DINO ZOO', tag: 'POSTGAME', hint: 'REACH STAGE 6 NEON DINO ZOO', text: 'THE SYNDICATE HID THEIR APEX CLONE INSIDE A GLOWING BIODOME ZOO.' },
    { id: 'lore_11', title: 'SHADOW MIRROR CLONE', tag: 'ANOMALY', hint: 'FIGHT THE RIVAL MIRROR BOSS', text: 'MEMETIC BIOPRINTERS CAN CLONE ANY HERO FIGHTING STYLE ON CONTACT.' },
    { id: 'lore_12', title: 'VAULT OF THE TRI-HORN', tag: 'SECRET', hint: 'BREAK STAGE 1 SECRET VAULT PROP', text: 'BEHIND THE CRACKED DOWNTOWN VAULT LURKS THE MECHA-TRICERATOPS.' }
  ];

  R.DINO_CODEX = [
    { id: 'raptor', name: 'VELOCIRAPTOR', kind: 'DINO', hp: 82, weak: 'BURN / LAUNCHERS', hint: 'ENCOUNTER IN STAGE 1+', desc: 'FAST PACK HUNTER. LEAPS ACROSS LANES AND CLASHES WITH THUGS.' },
    { id: 'spitter', name: 'VENOM SPITTER', kind: 'DINO', hp: 88, weak: 'PARRY / REFLECT', hint: 'ENCOUNTER IN STAGE 1+', desc: 'SPITS TOXIC POISON ORBS THAT APPLY POISON DOT OVER TIME.' },
    { id: 'pterodactyl', name: 'PTERO SWOOPER', kind: 'DINO', hp: 72, weak: 'JUMP KICK & AIR', hint: 'ENCOUNTER IN STAGE 3+', desc: 'AERIAL PREDATOR THAT DIVES FROM ABOVE. KNOCK IT OUT OF THE SKY.' },
    { id: 'ankylo', name: 'ANKYLO TANK', kind: 'DINO', hp: 145, weak: 'HEAVY & EXPLOSIVES', hint: 'ENCOUNTER IN STAGE 4+', desc: 'SPIKED SHELL REFLECTS JUMP KICKS. BREAK ITS STAGGER ARMOR FIRST.' },
    { id: 'phalanx', name: 'SHIELD PHALANX', kind: 'SYNDICATE', hp: 130, weak: 'BEHIND / ABOVE / GRAB', hint: 'ENCOUNTER IN STAGE 3+', desc: 'INTERLOCKING RIOT WALL. IMMUNE FRONTALLY TO LIGHT STRIKES.' },
    { id: 'summoner', name: 'TECH SUMMONER', kind: 'PRIORITY', hp: 90, weak: 'BLITZ RUSH', hint: 'ENCOUNTER IN STAGE 4+', desc: 'CALLS DRONES AND RAPTORS UNTIL ELIMINATED.' },
    { id: 'medic', name: 'BIO MEDIC', kind: 'PRIORITY', hp: 84, weak: 'SNIPE / THROW', hint: 'ENCOUNTER IN STAGE 3+', desc: 'HEALS NEARBY ALLIES WITH GREEN BIO-PULSES. KO FIRST!' },
    { id: 'sniper', name: 'LASER SNIPER', kind: 'SYNDICATE', hp: 76, weak: 'REFLECT / DASH', hint: 'ENCOUNTER IN STAGE 5 / 10', desc: 'LOCKS ON WITH A RED LASER TELEGRAPH BEFORE FIRING HIGH-SPEED ROUNDS.' },
    { id: 'bomber_dino', name: 'BOMBER RAPTOR', kind: 'DINO', hp: 74, weak: 'GRAB & THROW AWAY!', hint: 'ENCOUNTER IN STAGE 6 / 10+', desc: 'BEEPING EXPLOSIVE DINO — GRAB AND HURL IT INTO ENEMIES BEFORE BLAST!' },
    { id: 'burrower', name: 'SAND BURROWER', kind: 'DINO', hp: 96, weak: 'JUMP / COUNTER', hint: 'ENCOUNTER IN STAGE 4 / 11', desc: 'TUNNELS UNDERGROUND WITH A DIRT TRAIL BEFORE ERUPTING UNDERFOOT.' },
    { id: 'tele_ninja', name: 'BLINK NINJA', kind: 'SYNDICATE', hp: 86, weak: 'BACK ATTACK / PARRY', hint: 'ENCOUNTER IN STAGE 10 / 12', desc: 'VANISHES IN SMOKE AND TELEPORTS BEHIND YOU FOR A BACKSTAB.' },
    { id: 'brute_grab', name: 'TITAN GRABBER', kind: 'SYNDICATE', hp: 150, weak: 'MASH TO ESCAPE GRAB', hint: 'ENCOUNTER IN STAGE 6 / 11+', desc: 'CRUSHING BRUTE THAT CLINCHES AND HURLS HEROES ACROSS THE LANE.' },
    { id: 'lasso_trap', name: 'LASSO TRAPPER', kind: 'SYNDICATE', hp: 92, weak: 'DASH OR MASH FREE', hint: 'ENCOUNTER IN STAGE 3+', desc: 'RANGED SYNDICATE HUNTER. WINDS UP A LASSO THAT ROOTS YOU IN PLACE UNTIL YOU DASH OR MASH FREE.' },
    { id: 'acid_spitter', name: 'ACID HYDRA-DINO', kind: 'DINO', hp: 105, weak: 'FREEZE / JUMP', hint: 'ENCOUNTER IN STAGE 11 SEWER', desc: 'COATS THE FLOOR IN BUBBLING ACID POOLS THAT BURN ON CONTACT.' },
    { id: 'mimic', name: 'CRATE MIMIC', kind: 'AMBUSH', hp: 112, weak: 'HEAVY / CHARGE', hint: 'APPROACH SUSPICIOUS CRATES', desc: 'DISGUISED AS A BREAKABLE CRATE — SPRINGS TO LIFE WHEN APPROACHED!' },
    { id: 'turret_boss', name: 'TURRET RIG MK-II', kind: 'MINI-BOSS', hp: 320, weak: 'ROTATING REAR CORE', hint: 'ENCOUNTER IN STAGE 10 / 12', desc: 'ARMORED GUN PLATFORM — FLANK ITS ROTATING WEAK POINT FOR 2X DMG!' },
    { id: 'boss_apex', name: 'APEX CYBER-REX', kind: 'POSTGAME BOSS', hp: 740, weak: 'SHOCK & PART BREAK', hint: 'FACE IN STAGE 6 NEON ZOO', desc: 'POSTGAME NEON ZOO WARDEN WITH BREAKABLE CRYO-JAW AND PLASMA CHARGE.' },
    { id: 'bounty_hunter', name: 'BOUNTY ASSASSIN', kind: 'TIMED AMBUSH', hp: 195, weak: 'BEAT IN 20S FOR MYTHIC', hint: 'RANDOM MID-STAGE AMBUSH', desc: 'CHROME SYNDICATE ASSASSIN. KO WITHIN 20S TO CLAIM A MYTHIC WEAPON!' },
    { id: 'boss_titan', name: 'OMEGA DINO-TITAN', kind: 'MULTI-PART BOSS', hp: 960, weak: 'CLAW / CANNON / CORE', hint: 'FACE IN STAGE 13 ORBITAL', desc: 'SCREEN-SPANNING DREADNOUGHT! SHATTER LEFT CLAW & RIGHT CANNON TO EXPOSE CORE.' }
  ];

  R.Codex = {
    loadLore() {
      try {
        const raw = R.store.get('rook_v7_lore', null);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            return parsed.filter((id) => R.LORE_CARDS.some((c) => c.id === id));
          }
        }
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
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            return parsed.filter((id) => R.DINO_CODEX.some((d) => d.id === id));
          }
        }
      } catch (_) {}
      return ['raptor'];
    },
    markSeen(typeId) {
      if (!R.DINO_CODEX.some((d) => d.id === typeId)) return;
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

  /* ------------------------------------------------------------------------
     #10 & #44 SAVE-DATA VERSIONING + 3 SAVE SLOTS + EXPORT/IMPORT SAVE CODE
     ------------------------------------------------------------------------ */
  const SAVE_SCHEMA_VER = 10;
  const SLOT_KEYS = [
    'rook_dino_hi', 'rook_dino_board', 'rook_dino_medals', 'rook_dino_stats',
    'rook_dino_settings',
    'rook_unlock_cyber', 'rook_unlock_kai', 'rook_v7_cleared', 'rook_v7_skills',
    'rook_v7_charms', 'rook_v7_palettes', 'rook_v7_achievements', 'rook_v7_lore',
    'rook_v7_seen', 'rook_v7_timeattack', 'rook_v8_stage_records',
    'rook_v8_hero_mastery', 'rook_v8_weapon_mastery', 'rook_v8_profile',
    'rook_v8_weekly_claimed', 'rook_v8_endings', 'rook_v8_tutorial_done',
    'rook_v8_voice_pack', 'rook_v8_schema',
    'rook_v9_story', 'rook_v9_nemesis', 'rook_v9_runs', 'rook_v9_tips_seen', 'rook_v9_touch_layout',
    'rook_v9_custom_runs', 'rook_v9_ta_splits', 'rook_v9_tower_best', 'rook_v9_suspend',
    'rook_v13_gold-bank', 'rook_v13_sanctuary', 'rook_v13_safehouse',
    'rook_v13_boss-arena', 'rook_v13_boss-records', 'rook_v13_weapon-upgrades',
    'rook_v13_controls', 'rook_v13_mission-history', 'rook_v13_hero-stats'
  ];
  const JSON_VALIDATED_KEYS = new Set([
    'rook_dino_board', 'rook_dino_medals', 'rook_dino_stats', 'rook_dino_settings',
    'rook_v7_skills', 'rook_v7_charms', 'rook_v7_palettes', 'rook_v7_achievements',
    'rook_v7_lore', 'rook_v7_seen', 'rook_v7_timeattack', 'rook_v8_stage_records',
    'rook_v8_hero_mastery', 'rook_v8_weapon_mastery', 'rook_v8_profile',
    'rook_v8_endings', 'rook_v9_story', 'rook_v9_nemesis', 'rook_v9_runs',
    'rook_v9_tips_seen', 'rook_v9_touch_layout', 'rook_v9_custom_runs',
    'rook_v9_ta_splits', 'rook_v9_suspend',
    'rook_v13_sanctuary', 'rook_v13_safehouse', 'rook_v13_boss-arena',
    'rook_v13_boss-records', 'rook_v13_weapon-upgrades', 'rook_v13_controls',
    'rook_v13_mission-history', 'rook_v13_hero-stats'
  ]);
  const LEGACY_PRESERVED_KEYS = new Set([
    'rook_dino_settings', 'rook_v13_gold-bank', 'rook_v13_sanctuary', 'rook_v13_safehouse',
    'rook_v13_boss-arena', 'rook_v13_boss-records', 'rook_v13_weapon-upgrades',
    'rook_v13_controls', 'rook_v13_mission-history', 'rook_v13_hero-stats'
  ]);

  function calcChecksum(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 999983).toString(36).toUpperCase().padStart(4, '0');
  }

  function safeParseJson(raw) {
    if (typeof raw !== 'string' || !raw) return null;
    try { return JSON.parse(raw); } catch (_) { return null; }
  }

  function resolveHeroLabel(heroIdOrIdx) {
    const heroes = Array.isArray(R.HEROES) ? R.HEROES : [];
    if (typeof heroIdOrIdx === 'number' && heroes[heroIdOrIdx]) return heroes[heroIdOrIdx].name;
    if (typeof heroIdOrIdx === 'string' && heroIdOrIdx) {
      const low = heroIdOrIdx.toLowerCase();
      const hit = heroes.find((h) => h.id === low || h.name.toLowerCase() === low);
      return hit ? hit.name : heroIdOrIdx.toUpperCase();
    }
    return 'ROOK';
  }

  function buildExportMeta(data) {
    const Wd = R.World;
    const story = safeParseJson(data.rook_v9_story);
    const suspend = safeParseJson(data.rook_v9_suspend);
    const runs = safeParseJson(data.rook_v9_runs);
    const stats = safeParseJson(data.rook_dino_stats);
    const settings = safeParseJson(data.rook_dino_settings);
    const bank = parseInt(data['rook_v13_gold-bank'] || '0', 10) || 0;
    const liveGold = Wd && typeof Wd.gold === 'number' && Wd.gold > 0 ? Math.floor(Wd.gold) : 0;
    const suspendGold = suspend && typeof suspend.gold === 'number' ? Math.floor(suspend.gold) : 0;
    const statGold = stats && typeof stats.gold === 'number' ? Math.floor(stats.gold) : 0;
    const coins = Math.max(liveGold, suspendGold, bank, statGold);

    let hero = 'ROOK';
    if (Wd && typeof Wd.selectedHero === 'number') hero = resolveHeroLabel(Wd.selectedHero);
    else if (suspend && suspend.hero != null) hero = resolveHeroLabel(suspend.hero);
    else if (story && story.heroId) hero = resolveHeroLabel(story.heroId);
    else if (Array.isArray(runs) && runs[0] && runs[0].hero) hero = resolveHeroLabel(runs[0].hero);

    let stageNum = 1;
    if (Wd && Wd.state && Wd.state !== 'title' && Wd.state !== 'select' && typeof Wd.stageIdx === 'number') {
      stageNum = Math.max(1, Wd.stageIdx + 1);
    } else if (suspend && typeof suspend.stageIdx === 'number') {
      stageNum = Math.max(1, suspend.stageIdx + 1);
    } else if (story && typeof story.unlockedNode === 'number') {
      stageNum = Math.max(1, story.unlockedNode + 1);
    }
    const clearedCount = story && Array.isArray(story.clearedNodes) ? story.clearedNodes.length : 0;
    const difficulty = (settings && settings.difficulty ? String(settings.difficulty) : 'normal').toUpperCase();

    return {
      gameVersion: (R.V14 && R.V14.version) || '16.0.0',
      hero,
      stage: stageNum,
      cleared: clearedCount,
      coins,
      difficulty
    };
  }

  function unwrapRawCode(rawStr) {
    if (typeof rawStr !== 'string') return { ok: false, err: 'EMPTY CODE' };
    const trimmed = rawStr.trim();
    if (!trimmed) return { ok: false, err: 'EMPTY CODE' };
    if (trimmed.length > 524288) return { ok: false, err: 'CODE TOO LARGE' };
    if (trimmed[0] === '{') {
      let backup;
      try { backup = JSON.parse(trimmed); } catch (_) { return { ok: false, err: 'INVALID BACKUP JSON' }; }
      if (!backup || backup.format !== 'ROOK_LOCAL_BACKUP' || backup.backupVersion !== 1 || typeof backup.saveCode !== 'string') {
        return { ok: false, err: 'UNRECOGNIZED BACKUP FORMAT' };
      }
      return { ok: true, code: backup.saveCode.trim(), fromBackup: true };
    }
    return { ok: true, code: trimmed, fromBackup: false };
  }

  function parseAndValidateCode(rawStr) {
    const unwrapped = unwrapRawCode(rawStr);
    if (!unwrapped.ok) return unwrapped;
    const trimmed = unwrapped.code;
    const m = trimmed.match(/^ROOK(8|9|10)-([A-Z0-9]{4})-([A-Za-z0-9+/=]+)$/);
    if (!m) return { ok: false, err: 'INVALID FORMAT (NEEDS ROOK10-... / ROOK9-... / ROOK8-...)' };
    const prefixVer = parseInt(m[1], 10);
    const sum = m[2];
    const b64 = m[3];
    if (calcChecksum(b64) !== sum) return { ok: false, err: 'CHECKSUM MISMATCH — CODE CORRUPTED OR INCOMPLETE' };
    let obj;
    try {
      const jsonStr = decodeURIComponent(escape(atob(b64)));
      obj = JSON.parse(jsonStr);
    } catch (_) {
      return { ok: false, err: 'DECODE FAILED — MALFORMED SAVE CODE' };
    }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      return { ok: false, err: 'CORRUPT SAVE PAYLOAD' };
    }
    if (typeof obj.v !== 'number' || !Number.isFinite(obj.v) || obj.v < 8) {
      return { ok: false, err: 'INVALID SCHEMA VERSION' };
    }
    if (obj.v > SAVE_SCHEMA_VER) return { ok: false, err: 'NEWER SAVE VERSION V' + obj.v };
    if (!obj.data || typeof obj.data !== 'object' || Array.isArray(obj.data)) {
      return { ok: false, err: 'CORRUPT SAVE DATA MAP' };
    }
    const keys = Object.keys(obj.data);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const val = obj.data[k];
      if (typeof val !== 'string') {
        return { ok: false, err: 'CORRUPT ENTRY FOR ' + k };
      }
      if (JSON_VALIDATED_KEYS.has(k) && val !== '') {
        try { JSON.parse(val); } catch (_) {
          return { ok: false, err: 'CORRUPT JSON IN ' + k };
        }
      }
    }

    const d = obj.data;
    const meta = obj.meta && typeof obj.meta === 'object' ? obj.meta : null;
    const story = safeParseJson(d.rook_v9_story);
    const suspend = safeParseJson(d.rook_v9_suspend);
    const runs = safeParseJson(d.rook_v9_runs);
    const stats = safeParseJson(d.rook_dino_stats);
    const medalsArr = safeParseJson(d.rook_dino_medals);
    const settings = safeParseJson(d.rook_dino_settings);
    const score = Number(d.rook_dino_hi || 0) || 0;
    const bank = parseInt(d['rook_v13_gold-bank'] || '0', 10) || 0;
    const coins = meta && typeof meta.coins === 'number'
      ? Math.max(0, Math.floor(meta.coins))
      : Math.max(bank, (suspend && suspend.gold) || 0, (stats && stats.gold) || 0);
    const hero = (meta && meta.hero)
      || (suspend && suspend.hero != null && resolveHeroLabel(suspend.hero))
      || (story && story.heroId && resolveHeroLabel(story.heroId))
      || (Array.isArray(runs) && runs[0] && runs[0].hero && resolveHeroLabel(runs[0].hero))
      || 'ROOK';
    const stageNum = (meta && typeof meta.stage === 'number' && meta.stage >= 1)
      ? Math.floor(meta.stage)
      : (suspend && typeof suspend.stageIdx === 'number'
        ? suspend.stageIdx + 1
        : (story && typeof story.unlockedNode === 'number' ? story.unlockedNode + 1 : 1));
    const cleared = (meta && typeof meta.cleared === 'number')
      ? Math.floor(meta.cleared)
      : (story && Array.isArray(story.clearedNodes) ? story.clearedNodes.length : 0);
    const difficulty = (meta && meta.difficulty)
      || (settings && settings.difficulty ? String(settings.difficulty).toUpperCase() : 'NORMAL');

    return {
      ok: true,
      code: trimmed,
      fromBackup: unwrapped.fromBackup,
      obj,
      format: 'ROOK' + prefixVer,
      schemaVersion: obj.v,
      gameVersion: (meta && meta.gameVersion) || ('v' + obj.v + '.x'),
      slot: obj.slot || 1,
      hero: String(hero),
      stage: stageNum,
      stageLabel: 'STAGE ' + stageNum + (cleared > 0 ? ' (' + cleared + ' CLEARED)' : ''),
      cleared,
      coins,
      score,
      medals: Array.isArray(medalsArr) ? medalsArr.length : 0,
      difficulty,
      keys: keys.length,
      exportedAt: obj.ts ? new Date(obj.ts).toISOString() : null
    };
  }

  R.SaveManager = {
    SCHEMA_VER: SAVE_SCHEMA_VER,
    SLOT_KEYS: SLOT_KEYS.slice(),
    getActiveSlot() {
      return R.store && R.store.getSlot ? R.store.getSlot() : 1;
    },
    setActiveSlot(slot) {
      const s = Math.max(1, Math.min(3, parseInt(slot, 10) || 1));
      if (R.store && R.store.setSlot) R.store.setSlot(s);
      this.ensureMigrated();
      return s;
    },
    ensureMigrated() {
      const curVer = parseInt(R.store.get('rook_v8_schema', '0'), 10) || 0;
      if (curVer < SAVE_SCHEMA_VER) {
        R.store.set('rook_v8_schema', String(SAVE_SCHEMA_VER));
      }
    },
    getSlotSummary(slot) {
      const prev = this.getActiveSlot();
      if (R.store && R.store.setSlot) R.store.setSlot(slot);
      const hi = Number(R.store.get('rook_dino_hi', '0')) || 0;
      let ach = 0;
      try {
        const raw = R.store.get('rook_v7_achievements', '[]');
        ach = JSON.parse(raw).length || 0;
      } catch (_) {}
      let cleared = R.store.get('rook_v7_cleared', '0') === '1';
      let sp = 2;
      try {
        const sk = JSON.parse(R.store.get('rook_v7_skills', '{}'));
        if (typeof sk.sp === 'number') sp = sk.sp;
      } catch (_) {}
      const towerBest = parseInt(R.store.get('rook_v9_tower_best', '0'), 10) || 0;
      if (R.store && R.store.setSlot) R.store.setSlot(prev);
      return { slot, hi, ach, cleared, sp, towerBest };
    },
    getSlotSummaries() {
      const cur = this.getActiveSlot();
      return [1, 2, 3].map((slot) => {
        const s = this.getSlotSummary(slot);
        return Object.assign({}, s, { active: slot === cur });
      });
    },
    switchSlot(slot) {
      return this.setActiveSlot(slot);
    },
    clearSlot(slot) {
      const prev = this.getActiveSlot();
      if (R.store && R.store.setSlot) R.store.setSlot(slot);
      SLOT_KEYS.forEach((k) => {
        if (R.store.remove) R.store.remove(k);
        else R.store.set(k, '');
      });
      R.store.set('rook_v8_schema', String(SAVE_SCHEMA_VER));
      if (R.store && R.store.setSlot) R.store.setSlot(prev);
    },
    exportCode() {
      this.ensureMigrated();
      const data = {};
      SLOT_KEYS.forEach((k) => {
        const v = R.store.get(k, null);
        if (v !== null && v !== '') data[k] = v;
      });
      const meta = buildExportMeta(data);
      const payload = JSON.stringify({ v: SAVE_SCHEMA_VER, slot: this.getActiveSlot(), ts: Date.now(), meta, data });
      const b64 = btoa(unescape(encodeURIComponent(payload)));
      return 'ROOK10-' + calcChecksum(b64) + '-' + b64;
    },
    previewCode(rawStr) {
      const parsed = parseAndValidateCode(rawStr);
      if (!parsed.ok) return { ok: false, err: parsed.err };
      return {
        ok: true,
        code: parsed.code,
        fromBackup: parsed.fromBackup,
        format: parsed.format,
        schemaVersion: parsed.schemaVersion,
        gameVersion: parsed.gameVersion,
        slot: parsed.slot,
        hero: parsed.hero,
        stage: parsed.stage,
        stageLabel: parsed.stageLabel,
        cleared: parsed.cleared,
        coins: parsed.coins,
        score: parsed.score,
        medals: parsed.medals,
        difficulty: parsed.difficulty,
        keys: parsed.keys,
        exportedAt: parsed.exportedAt
      };
    },
    exportBackup() {
      const code = this.exportCode();
      if (!code) return '';
      return JSON.stringify({
        format: 'ROOK_LOCAL_BACKUP',
        backupVersion: 1,
        schemaVersion: SAVE_SCHEMA_VER,
        slot: this.getActiveSlot(),
        exportedAt: new Date().toISOString(),
        saveCode: code
      }, null, 2);
    },
    importBackup(raw) {
      if (typeof raw !== 'string' || !raw.trim()) return { ok: false, err: 'EMPTY BACKUP' };
      let backup;
      try { backup = JSON.parse(raw); } catch (_) { return { ok: false, err: 'INVALID BACKUP JSON' }; }
      if (!backup || backup.format !== 'ROOK_LOCAL_BACKUP' || backup.backupVersion !== 1 || typeof backup.saveCode !== 'string') {
        return { ok: false, err: 'UNRECOGNIZED BACKUP FORMAT' };
      }
      return this.importCode(backup.saveCode);
    },
    importCode(rawStr) {
      const parsed = parseAndValidateCode(rawStr);
      if (!parsed.ok) return { ok: false, err: parsed.err };
      const obj = parsed.obj;
      const isV16Full = !!(obj.meta && typeof obj.meta === 'object');
      SLOT_KEYS.forEach((k) => {
        if (Object.prototype.hasOwnProperty.call(obj.data, k)) {
          R.store.set(k, obj.data[k]);
        } else if (isV16Full || !LEGACY_PRESERVED_KEYS.has(k)) {
          if (R.store.remove) R.store.remove(k);
          else R.store.set(k, '');
        }
      });
      R.store.set('rook_v8_schema', String(SAVE_SCHEMA_VER));
      // Sync live runtime state immediately without page reload
      try {
        if (R.Settings && R.Settings.reload) R.Settings.reload();
        if (R.World) {
          R.World.hi = Number(R.store.get('rook_dino_hi', '0')) || 0;
          if (R.Leaderboard && R.Leaderboard.load) R.World.leaderboard = R.Leaderboard.load();
          if (R.getDifficultyIndex) R.World.diffIdx = R.getDifficultyIndex();
        }
        if (R.V13) {
          const V = R.V13;
          if (V.bank && V.read) V.bank.amount = V.read('gold-bank', 0) || 0;
          if (V.sanctuary && V.read) V.sanctuary.data = V.read('sanctuary', V.sanctuary.data);
          if (V.safehouse && V.read) V.safehouse.data = V.read('safehouse', V.safehouse.data);
          if (V.boss && V.read) {
            V.boss.state = V.read('boss-arena', V.boss.state);
            V.boss.records = V.read('boss-records', V.boss.records);
          }
          if (V.weapon && V.read) V.weapon.data = V.read('weapon-upgrades', V.weapon.data);
          if (V.controls && V.read) V.controls.data = V.read('controls', V.controls.data);
          if (V.missions && V.read) V.missions.history = V.read('mission-history', V.missions.history);
          if (V.statsBoard && V.read) V.statsBoard.data = V.read('hero-stats', V.statsBoard.data);
        }
      } catch (_) {}
      return {
        ok: true,
        slot: this.getActiveSlot(),
        keys: parsed.keys,
        hero: parsed.hero,
        stage: parsed.stage,
        coins: parsed.coins,
        score: parsed.score,
        version: parsed.gameVersion
      };
    }
  };
  R.SaveManager.ensureMigrated();

  /* ------------------------------------------------------------------------
     #34 STAGE SELECT PREVIEW CARDS (Best Grade, Best Time, Secrets per Stage)
     ------------------------------------------------------------------------ */
  const GRADE_VAL = { C: 1, B: 2, A: 3, S: 4, 'S+': 5, 'IRON S+': 6 };
  R.StageRecords = {
    loadAll() {
      try {
        const raw = R.store.get('rook_v8_stage_records', null);
        if (raw) return JSON.parse(raw) || {};
      } catch (_) {}
      return {};
    },
    saveAll(map) {
      R.store.set('rook_v8_stage_records', JSON.stringify(map));
    },
    get(stageIdx) {
      const rec = this.loadAll()[String(stageIdx)] || {};
      const mask = rec.rookMask || 0;
      let rookFound = 0;
      for (let i = 0; i < 4; i++) if (mask & (1 << i)) rookFound++;
      return {
        bestGrade: rec.bestGrade || '-',
        bestTime: typeof rec.bestTime === 'number' ? rec.bestTime : null,
        rookMask: mask, // 4-bit mask for R-O-O-K letters (0..15)
        rookFound,
        secretFound: !!rec.secretFound
      };
    },
    recordClear(stageIdx, grade, timeSec) {
      const all = this.loadAll();
      const key = String(stageIdx);
      const cur = all[key] || { bestGrade: '-', bestTime: null, rookMask: 0, secretFound: false };
      if ((GRADE_VAL[grade] || 0) > (GRADE_VAL[cur.bestGrade] || 0)) cur.bestGrade = grade;
      if (typeof timeSec === 'number' && timeSec > 0 && (cur.bestTime === null || timeSec < cur.bestTime)) {
        cur.bestTime = Math.round(timeSec * 10) / 10;
      }
      all[key] = cur;
      this.saveAll(all);
    },
    recordRookLetter(stageIdx, letterIdx) {
      const all = this.loadAll();
      const key = String(stageIdx);
      const cur = all[key] || { bestGrade: '-', bestTime: null, rookMask: 0, secretFound: false };
      cur.rookMask = (cur.rookMask || 0) | (1 << letterIdx);
      all[key] = cur;
      this.saveAll(all);
      return cur.rookMask;
    },
    recordSecret(stageIdx) {
      const all = this.loadAll();
      const key = String(stageIdx);
      const cur = all[key] || { bestGrade: '-', bestTime: null, rookMask: 0, secretFound: false };
      cur.secretFound = true;
      all[key] = cur;
      this.saveAll(all);
    },
    countSecrets(stageIdx) {
      const r = this.get(stageIdx);
      let letters = 0;
      for (let i = 0; i < 4; i++) if (r.rookMask & (1 << i)) letters++;
      return { letters, totalLetters: 4, secretFound: r.secretFound };
    }
  };

  /* ------------------------------------------------------------------------
     #41 HERO MASTERY RANKS PER HERO (Ranks 1..10 with Reward Unlocks)
     ------------------------------------------------------------------------ */
  const HERO_MASTERY_TITLES = {
    rook: 'STREET KING',
    jack: 'CHROME DRIVER',
    hanna: 'BLADE SAINT',
    cyber: 'TIME BREAKER',
    kai: 'PACK ALPHA'
  };

  R.HeroMastery = {
    loadAll() {
      try {
        const raw = R.store.get('rook_v8_hero_mastery', null);
        if (raw) return JSON.parse(raw) || {};
      } catch (_) {}
      return {};
    },
    get(heroId) {
      const d = this.loadAll()[heroId] || { xp: 0 };
      const xp = d.xp || 0;
      const rank = Math.min(10, 1 + Math.floor(xp / 250));
      const nextXp = rank < 10 ? rank * 250 : 2500;
      return {
        xp,
        rank,
        nextXp,
        dmgBonus: (rank - 1) * 0.025, // up to +22.5%
        rageBonus: (rank - 1) * 0.03,
        titleUnlocked: rank >= 3 ? HERO_MASTERY_TITLES[heroId] || 'MASTER' : null
      };
    },
    getInfo(heroId) {
      return this.get(heroId);
    },
    addXp(heroId, amount) {
      if (!heroId || !amount) return null;
      const all = this.loadAll();
      const prev = this.get(heroId).rank;
      const cur = all[heroId] || { xp: 0 };
      cur.xp = Math.min(2500, (cur.xp || 0) + Math.round(amount));
      all[heroId] = cur;
      R.store.set('rook_v8_hero_mastery', JSON.stringify(all));
      const after = this.get(heroId).rank;
      if (after > prev) {
        if (R.SkillTree) R.SkillTree.addPoints(1);
        return { rankedUp: true, rank: after, heroId };
      }
      return { rankedUp: false, rank: after, heroId };
    }
  };

  /* ------------------------------------------------------------------------
     #42 WEAPON MASTERY LEVELS PER CLASS (melee / gun / heavy / env)
     ------------------------------------------------------------------------ */
  R.WEAPON_CLASSES = [
    { id: 'melee', name: 'MELEE BLADES', desc: 'PIPE, KNIFE, KATANA, TASER', color: '#38bdf8' },
    { id: 'gun', name: 'FIREARMS', desc: 'MAGNUM, UZI, SHOTGUN', color: '#facc15' },
    { id: 'heavy', name: 'HEAVY ORDNANCE', desc: 'BAZOOKA, FLAMER, DYNAMITE, CRYO', color: '#f97316' },
    { id: 'env', name: 'STREET PROPS', desc: 'SIGNPOSTS, PIPES, CRATES', color: '#4ade80' }
  ];

  R.WeaponMastery = {
    loadAll() {
      try {
        const raw = R.store.get('rook_v8_weapon_mastery', null);
        if (raw) return JSON.parse(raw) || {};
      } catch (_) {}
      return {};
    },
    get(cls) {
      const xp = (this.loadAll()[cls] || 0);
      const level = Math.min(5, 1 + Math.floor(xp / 18));
      return {
        xp,
        level,
        lv: level,
        nextXp: level < 5 ? level * 18 : 90,
        dmgMult: 1 + (level - 1) * 0.06,
        durBonus: level - 1
      };
    },
    getInfo(cls) {
      return this.get(cls);
    },
    addHit(cls, n) {
      if (!cls) return;
      const all = this.loadAll();
      all[cls] = Math.min(90, (all[cls] || 0) + (n || 1));
      R.store.set('rook_v8_weapon_mastery', JSON.stringify(all));
    }
  };

  /* ------------------------------------------------------------------------
     #45 WEEKLY CHALLENGE SEED WITH REWARD (Serverless ISO Week)
     ------------------------------------------------------------------------ */
  R.Weekly = (() => {
    const now = new Date();
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    const weekKey = d.getUTCFullYear() + '-W' + String(weekNo).padStart(2, '0');
    let h = 2166136261;
    for (let i = 0; i < weekKey.length; i++) {
      h ^= weekKey.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const seed = Math.abs(h);
    const mods = [
      { id: 'weekly_blitz', name: 'HYPER BLITZ', desc: '1.3X SPEED + EXTRA ELITES', speedMult: 1.3, dmgMult: 1.25, tempo: 1.15 },
      { id: 'weekly_mirror', name: 'MIRROR CHAOS', desc: 'MIRRORED ARENA + 1.5X SCORE', speedMult: 1.1, dmgMult: 1.2, tempo: 1.1, mirror: true },
      { id: 'weekly_iron', name: 'IRON GAUNTLET', desc: '2 LIVES · DOUBLE GOLD + BOSSES', speedMult: 1.05, dmgMult: 1.3, tempo: 1.08 },
      { id: 'weekly_elem', name: 'ELEMENTAL FURY', desc: 'FAST RAGE + ELEMENTAL FOES', speedMult: 1.12, dmgMult: 1.35, tempo: 1.12 }
    ];
    const mod = mods[seed % mods.length];
    return {
      weekKey,
      seed,
      seedCode: 'WK' + String(seed % 9999).padStart(4, '0'),
      heroIdx: seed % 5,
      mod,
      rewardText: '+3 SP & WEEKLY BADGE',
      isClaimed() {
        return R.store.get('rook_v8_weekly_claimed', '') === weekKey;
      },
      claimReward() {
        if (this.isClaimed()) return false;
        R.store.set('rook_v8_weekly_claimed', weekKey);
        if (R.SkillTree) R.SkillTree.addPoints(3);
        return true;
      }
    };
  })();

  /* ------------------------------------------------------------------------
     #49 UNLOCKABLE ANNOUNCER VOICE PACKS (Synth Voices for KO / Combo Calls)
     ------------------------------------------------------------------------ */
  R.VOICE_PACKS = [
    { id: 'classic', name: 'CLASSIC CPS-1', desc: 'ARCADE ANNOUNCER SYNTH', req: 0, color: '#fde047' },
    { id: 'cyber', name: 'HYPER CYBER', desc: 'ROBOTIC VOCODER CALLS', req: 4, color: '#22d3ee' },
    { id: 'dino', name: 'DINO ROAR', desc: 'FERAL PREHISTORIC GROWL', req: 8, color: '#4ade80' },
    { id: 'retro8', name: 'RETRO 8-BIT', desc: 'CHIPTUNE FANFARE VOICE', req: 12, color: '#f472b6' }
  ];

  R.VoicePacks = {
    isUnlocked(id) {
      const p = R.VOICE_PACKS.find((v) => v.id === id);
      if (!p || p.req <= 0) return true;
      if (id === 'cyber' && R.Achievements && R.Achievements.has('ironman_clear')) return true;
      const cnt = R.Achievements ? R.Achievements.load().length : 0;
      return cnt >= p.req;
    },
    getSelected() {
      const cur = R.store.get('rook_v8_voice_pack', 'classic');
      return this.isUnlocked(cur) ? cur : 'classic';
    },
    select(id) {
      if (!this.isUnlocked(id)) return false;
      R.store.set('rook_v8_voice_pack', id);
      return true;
    },
    cycle() {
      const cur = this.getSelected();
      const idx = R.VOICE_PACKS.findIndex((v) => v.id === cur);
      for (let step = 1; step <= R.VOICE_PACKS.length; step++) {
        const cand = R.VOICE_PACKS[(idx + step) % R.VOICE_PACKS.length];
        if (this.isUnlocked(cand.id)) {
          this.select(cand.id);
          return cand;
        }
      }
      return R.VOICE_PACKS[0];
    }
  };

  /* ------------------------------------------------------------------------
     #50 ENDING GALLERY (Replay Unlocked Hero Endings Anytime)
     ------------------------------------------------------------------------ */
  R.EndingGallery = {
    load() {
      try {
        const raw = R.store.get('rook_v8_endings', null);
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) return arr;
        }
      } catch (_) {}
      return R.Progress && R.Progress.hasClearedGame() ? ['rook'] : [];
    },
    unlock(heroId) {
      if (!heroId) return;
      const list = this.load();
      if (list.indexOf(heroId) < 0) {
        list.push(heroId);
        R.store.set('rook_v8_endings', JSON.stringify(list));
      }
    },
    has(heroId) {
      return this.load().indexOf(heroId) >= 0;
    }
  };

  /* ------------------------------------------------------------------------
     #43 PROFILE CARD (Equippable Titles & Badges + Shareable PNG Export)
     ------------------------------------------------------------------------ */
  R.PROFILE_TITLES = [
    { id: 'rookie', name: 'ARCADE ROOKIE', req: 'DEFAULT' },
    { id: 'brawler', name: 'DINO BRAWLER', req: '2 ACHIEVEMENTS' },
    { id: 'slayer', name: 'REX SLAYER', req: '5 ACHIEVEMENTS' },
    { id: 'master', name: 'CPS-2 MASTER', req: '10 ACHIEVEMENTS' },
    { id: 'iron', name: 'IRONMAN LEGEND', req: 'CLEAR IRONMAN' },
    { id: 'weekly', name: 'WEEKLY ACE', req: 'CLEAR WEEKLY RUN' },
    { id: 'king', name: 'STREET KING', req: 'HERO MASTERY RK 3' }
  ];

  R.PROFILE_BADGES = [
    { id: 'claw', label: 'DINO CLAW', color: '#4ade80' },
    { id: 'star', label: 'GOLD STAR', color: '#fde047' },
    { id: 'bolt', label: 'HYPER BOLT', color: '#22d3ee' },
    { id: 'skull', label: 'BOSS SKULL', color: '#f43f5e' },
    { id: 'crown', label: 'ARCADE CROWN', color: '#f97316' },
    { id: 'shield', label: 'IRON AEGIS', color: '#a855f7' }
  ];

  R.Profile = {
    load() {
      try {
        const raw = R.store.get('rook_v8_profile', null);
        if (raw) return Object.assign({ name: 'PLAYER 1', titleId: 'rookie', badgeId: 'claw', favHero: 'rook' }, JSON.parse(raw));
      } catch (_) {}
      return { name: 'PLAYER 1', titleId: 'rookie', badgeId: 'claw', favHero: 'rook' };
    },
    save(p) {
      R.store.set('rook_v8_profile', JSON.stringify(p));
    },
    isTitleUnlocked(id) {
      const ach = R.Achievements ? R.Achievements.load() : [];
      if (id === 'rookie') return true;
      if (id === 'brawler') return ach.length >= 2;
      if (id === 'slayer') return ach.length >= 5;
      if (id === 'master') return ach.length >= 10;
      if (id === 'iron') return ach.indexOf('ironman_clear') >= 0;
      if (id === 'weekly') return ach.indexOf('weekly_champ') >= 0;
      if (id === 'king') return ['rook', 'jack', 'hanna', 'cyber', 'kai'].some((h) => R.HeroMastery.get(h).rank >= 3);
      return true;
    },
    cycleTitle() {
      const p = this.load();
      const idx = R.PROFILE_TITLES.findIndex((t) => t.id === p.titleId);
      for (let s = 1; s <= R.PROFILE_TITLES.length; s++) {
        const cand = R.PROFILE_TITLES[(idx + s) % R.PROFILE_TITLES.length];
        if (this.isTitleUnlocked(cand.id)) {
          p.titleId = cand.id;
          this.save(p);
          return cand;
        }
      }
      return R.PROFILE_TITLES[0];
    },
    cycleBadge() {
      const p = this.load();
      const idx = R.PROFILE_BADGES.findIndex((b) => b.id === p.badgeId);
      const next = R.PROFILE_BADGES[(idx + 1) % R.PROFILE_BADGES.length];
      p.badgeId = next.id;
      this.save(p);
      return next;
    },
    exportCardPNG() {
      try {
        const p = this.load();
        const titleObj = R.PROFILE_TITLES.find((t) => t.id === p.titleId) || R.PROFILE_TITLES[0];
        const badgeObj = R.PROFILE_BADGES.find((b) => b.id === p.badgeId) || R.PROFILE_BADGES[0];
        const stats = R.Stats ? R.Stats.load() : { totalKOs: 0, maxCombo: 0, stagesCleared: 0, bestGrade: 'C' };
        const hi = Number(R.store.get('rook_dino_hi', '0')) || 0;
        const ach = R.Achievements ? R.Achievements.load().length : 0;
        const c = document.createElement('canvas');
        c.width = 760;
        c.height = 420;
        const g = c.getContext('2d');
        const bg = g.createLinearGradient(0, 0, 760, 420);
        bg.addColorStop(0, '#090d1f');
        bg.addColorStop(0.55, '#1e1b4b');
        bg.addColorStop(1, '#311042');
        g.fillStyle = bg;
        g.fillRect(0, 0, 760, 420);
        g.strokeStyle = badgeObj.color;
        g.lineWidth = 6;
        g.strokeRect(14, 14, 732, 392);
        g.fillStyle = '#fde047';
        g.font = 'bold 30px monospace';
        g.fillText('ROOK: DINO STREETS v' + (R.VERSION || '16.0.0'), 38, 64);
        g.fillStyle = badgeObj.color;
        g.fillRect(540, 32, 184, 38);
        g.fillStyle = '#090d1f';
        g.font = 'bold 16px monospace';
        g.fillText(badgeObj.label, 558, 57);
        g.fillStyle = '#ffffff';
        g.font = 'bold 26px monospace';
        g.fillText(p.name + ' · [' + titleObj.name + ']', 38, 114);
        g.fillStyle = '#94a3b8';
        g.font = 'bold 16px monospace';
        g.fillText('SAVE SLOT ' + R.SaveManager.getActiveSlot() + ' · WEEKLY: ' + R.Weekly.weekKey, 38, 146);
        const rows = [
          ['HIGH SCORE', String(hi).padStart(7, '0')],
          ['ACHIEVEMENTS', ach + ' / ' + R.ACHIEVEMENT_LIST.length],
          ['TOTAL KOS', String(stats.totalKOs || 0)],
          ['MAX COMBO', (stats.maxCombo || 0) + ' HITS'],
          ['STAGES CLEARED', String(stats.stagesCleared || 0)],
          ['BEST GRADE', stats.bestGrade || 'C']
        ];
        rows.forEach((r, i) => {
          const rx = 38 + (i % 2) * 350;
          const ry = 200 + Math.floor(i / 2) * 58;
          g.fillStyle = 'rgba(15,23,42,0.75)';
          g.fillRect(rx, ry - 26, 324, 44);
          g.fillStyle = '#94a3b8';
          g.font = 'bold 15px monospace';
          g.fillText(r[0], rx + 14, ry + 2);
          g.fillStyle = '#fde047';
          g.font = 'bold 18px monospace';
          g.fillText(r[1], rx + 184, ry + 2);
        });
        g.fillStyle = '#38bdf8';
        g.font = 'bold 14px monospace';
        g.fillText('PLAY LIVE: https://kobitalha.github.io/rook-downtown/', 38, 386);
        const a = document.createElement('a');
        a.href = c.toDataURL('image/png');
        a.download = 'rook-profile-slot' + R.SaveManager.getActiveSlot() + '.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        return true;
      } catch (_) {
        return false;
      }
    }
  };

  /* ------------------------------------------------------------------------
     #47 INTERACTIVE FIRST-RUN TUTORIAL STATE
     ------------------------------------------------------------------------ */
  R.TutorialState = {
    isDone() {
      return R.store.get('rook_v8_tutorial_done', '0') === '1';
    },
    markDone() {
      R.store.set('rook_v8_tutorial_done', '1');
    },
    reset() {
      R.store.set('rook_v8_tutorial_done', '0');
    }
  };

  /* ------------------------------------------------------------------------
     v9.0 MAIN FEATURE — STORY MODE (4 Chapters, Dr. Fessenden / King Rex Arc)
     Organizes all 12 core stages + Bonus Baby Dino Rescue + Stage 13 Orbital
     ------------------------------------------------------------------------ */
  R.STORY_CHAPTERS = [
    {
      id: 'ch1',
      num: 1,
      title: 'CHAPTER 1: NEON SYNDICATE UPRISING',
      subtitle: 'DR. FESSENDEN UNLEASHES CYBER-DINOS ON DOWNTOWN',
      accent: '#facc15',
      villain: 'VICE COMMANDER & KING REX VANGUARD',
      introPanels: [
        { speaker: 'NEWS FLASH · 2513 AD', color: '#38bdf8', text: 'TECTONIC ALARMS BLARE! DR. FESSENDEN AND HIS KING REX SYNDICATE SEIZED DOWNTOWN.' },
        { speaker: 'DR. FESSENDEN', color: '#f43f5e', text: '"MUTAGEN X WILL REBUILD EVOLUTION! CRUSH ANY STREET HERO WHO INTERFERES!"' }
      ],
      stages: [0, 1, 2],
      mapCoords: [
        { stageIdx: 0, label: 'DOWNTOWN', x: 112, y: 318 },
        { stageIdx: 1, label: 'CAR BONUS', x: 178, y: 266 },
        { stageIdx: 2, label: 'HIGHWAY', x: 248, y: 318 }
      ]
    },
    {
      id: 'ch2',
      num: 2,
      title: 'CHAPTER 2: IRON RAILS & SWAMP CITADEL',
      subtitle: 'INTERCEPT KING REX BIO-CARGO BEFORE IT REACHES THE CORE',
      accent: '#4ade80',
      villain: 'IRON CONDUCTOR & REX-MECH ALPHA',
      introPanels: [
        { speaker: 'INTEL INTERCEPT', color: '#4ade80', text: 'STOLEN DINO EGGS ARE SPEEDING OUT OF THE CITY ON THE MIDNIGHT ELEVATED TRAIN.' },
        { speaker: 'KING REX', color: '#fb923c', text: '"LET THEM CHASE US INTO THE SWAMP CITADEL. REX-MECH ALPHA WILL BURY THEM!"' }
      ],
      stages: [3, 4, 5, 6],
      mapCoords: [
        { stageIdx: 3, label: 'SUBWAY', x: 320, y: 248 },
        { stageIdx: 4, label: 'CANYON', x: 386, y: 306 },
        { stageIdx: 5, label: 'DRONES', x: 446, y: 246 },
        { stageIdx: 6, label: 'CITADEL', x: 512, y: 302 }
      ]
    },
    {
      id: 'ch3',
      num: 3,
      title: 'CHAPTER 3: MUTAGEN X FALLOUT',
      subtitle: 'HUNT FESSENDEN FROM THE VOLCANO CORE THROUGH THE FLOODED CITY',
      accent: '#f97316',
      villain: 'DR. FESSENDEN & APEX CYBER-REX',
      introPanels: [
        { speaker: 'VOLCANO SENSOR', color: '#f97316', text: 'FESSENDEN TRIGGERED THE CORE REACTOR! MUTATED APEX CLONES FLOOD THE ZOO & MUSEUM.' },
        { speaker: 'DR. FESSENDEN', color: '#f43f5e', text: '"MY VOLCANO LAB WAS ONLY PHASE ONE! PREPARE THE ORBITAL DINO CARRIER!"' }
      ],
      stages: [7, 8, 9, 10],
      mapCoords: [
        { stageIdx: 7, label: 'VOLCANO', x: 576, y: 234 },
        { stageIdx: 8, label: 'NEON ZOO', x: 642, y: 294 },
        { stageIdx: 9, label: 'MUSEUM', x: 702, y: 234 },
        { stageIdx: 10, label: 'SEWERS', x: 760, y: 294 }
      ]
    },
    {
      id: 'ch4',
      num: 4,
      title: 'CHAPTER 4: SKYLINE & ORBITAL TITAN',
      subtitle: 'BOARD THE ORBITAL CARRIER AND SHATTER OMEGA DINO-TITAN',
      accent: '#22d3ee',
      villain: 'KING REX & OMEGA DINO-TITAN',
      introPanels: [
        { speaker: 'ORBITAL ALERT', color: '#22d3ee', text: 'THE SKY BRIDGE LEADS TO FESSENDEN\'S LAUNCH DECK! BABY DINOS ARE CAUGHT IN THE STAMPEDE!' },
        { speaker: 'OMEGA DINO-TITAN', color: '#ef4444', text: '"ORBITAL DREADNOUGHT ONLINE. LEFT CLAW, RIGHT CANNON, CORE REACTOR: ARMED!"' }
      ],
      stages: [11, 12, 13],
      mapCoords: [
        { stageIdx: 11, label: 'SKY BRIDGE', x: 816, y: 224 },
        { stageIdx: 12, label: 'BABY DINO', x: 856, y: 288 },
        { stageIdx: 13, label: 'ORBITAL', x: 896, y: 186 }
      ]
    }
  ];

  // Flat ordered story nodes (14 nodes across 4 chapters)
  R.STORY_NODES = [];
  R.STORY_CHAPTERS.forEach((ch) => {
    ch.mapCoords.forEach((mc) => {
      R.STORY_NODES.push({
        chapterIdx: ch.num - 1,
        chapterNum: ch.num,
        chapterTitle: ch.title,
        stageIdx: mc.stageIdx,
        label: mc.label,
        x: mc.x,
        y: mc.y,
        accent: ch.accent
      });
    });
  });

  // Hero-Specific Story Intros (replayable from Ending Gallery alongside Hero Endings!)
  R.HERO_STORY_INTROS = {
    rook: {
      headline: 'ROOK · STREET BRAWLER PROLOGUE',
      accent: '#facc15',
      panels: [
        { speaker: 'ROOK', text: '"SIX MONTHS OF PEACE AND NOW FESSENDEN DROPS ARMORED RAPTORS ON MY BLOCK."' },
        { speaker: 'ROOK', text: '"TAPE THE KNUCKLES. NOBODY TURNS DOWNTOWN INTO A SYNDICATE ZOO ON MY WATCH!"' }
      ]
    },
    jack: {
      headline: 'JACK · 1953 CADILLAC DRIVER PROLOGUE',
      accent: '#f97316',
      panels: [
        { speaker: 'JACK', text: '"THEY SMASHED MY GARAGE SIGN AND STOLE NITRO CELLS FOR KING REX\'S WAR RIGS."' },
        { speaker: 'JACK', text: '"TURN THE KEY, DROP THE CLUTCH — TIME TO RUN OVER THE WHOLE SYNDICATE!"' }
      ]
    },
    hanna: {
      headline: 'HANNA · DINO DIPLOMAT PROLOGUE',
      accent: '#38bdf8',
      panels: [
        { speaker: 'HANNA', text: '"THESE DINOSAURS AREN\'T MONSTERS — FESSENDEN\'S NEURAL COLLARS ARE DRIVING THEM MAD."' },
        { speaker: 'HANNA', text: '"MY BLADE CUTS EVERY COLLAR LOOSE, ALL THE WAY TO HIS ORBITAL CARRIER!"' }
      ]
    },
    cyber: {
      headline: 'CYBER-ROOK · FUTURE PROTOCOL PROLOGUE',
      accent: '#22d3ee',
      panels: [
        { speaker: 'CYBER-ROOK', text: '"CHRONO-JUMP COMPLETE. YEAR 2513. OMEGA TITAN LAUNCH DETECTED IN 4 CHAPTERS."' },
        { speaker: 'CYBER-ROOK', text: '"DIRECTIVE: TERMINATE DR. FESSENDEN\'S TIMELINE ANOMALY AT ALL COSTS."' }
      ]
    },
    kai: {
      headline: 'KAI · RAPTOR WHISPERER PROLOGUE',
      accent: '#4ade80',
      panels: [
        { speaker: 'KAI', text: '"THE PACK CRIES OUT FROM THE CANYONS. POACHERS LOCKED THE HATCHLINGS IN CAGES."' },
        { speaker: 'KAI', text: '"CRACK THE SONIC WHIP! WE RIDE TOGETHER AND FREE EVERY LAST DINO!"' }
      ]
    }
  };

  // Pre-Boss & Post-Boss Comic Cutscenes for Story Mode
  R.STORY_BOSS_CUTSCENES = {
    0: {
      pre: [
        { speaker: 'VICE COMMANDER', color: '#f97316', text: '"DOWNTOWN BELONGS TO KING REX! MY RIOT SQUAD WILL CRUSH YOU FLAT!"' },
        { speaker: 'HERO', color: '#fde047', text: '"TELL DR. FESSENDEN HIS STREET TOLL ENDS RIGHT HERE!"' }
      ],
      post: [
        { speaker: 'VICE COMMANDER', color: '#f97316', text: '"GHHK... YOU\'RE TOO LATE! THE HIGHWAY CONVOY ALREADY ROLLED OUT!"' },
        { speaker: 'HERO', color: '#4ade80', text: '"THEN WE SMASH THEIR ESCORT CAR AND HIT THE JURASSIC HIGHWAY!"' }
      ]
    },
    3: {
      pre: [
        { speaker: 'IRON CONDUCTOR', color: '#38bdf8', text: '"ALL ABOARD THE GHOST LINE! NEXT STOP: SWAMP CITADEL BIO-LAB!"' },
        { speaker: 'HERO', color: '#fde047', text: '"PULL THE BRAKES OR I\'LL DERAIL THIS WHOLE TRAIN MYSELF!"' }
      ],
      post: [
        { speaker: 'IRON CONDUCTOR', color: '#38bdf8', text: '"NO! MY RAPTOR RIDERS IN THE CANYON WILL FINISH WHAT I STARTED!"' },
        { speaker: 'HERO', color: '#4ade80', text: '"SADDLE UP A RAPTOR — WE\'RE CHASING THEM STRAIGHT THROUGH THE CANYON!"' }
      ]
    },
    6: {
      pre: [
        { speaker: 'REX-MECH ALPHA', color: '#ef4444', text: '"ROAAAR!! TITANIUM JAW LOCKED! INTRUDER DETECTED IN SWAMP CITADEL!"' },
        { speaker: 'HERO', color: '#fde047', text: '"KING REX BUILT A CYBER-TYRANT... LET\'S SCRAP IT BOLT BY BOLT!"' }
      ],
      post: [
        { speaker: 'SWAMP COMM', color: '#facc15', text: '"WARNING: DR. FESSENDEN HAS RETREATED INTO THE VOLCANO CORE ELEVATOR!"' },
        { speaker: 'HERO', color: '#4ade80', text: '"INTO THE VOLCANO! NO ESCAPE THIS TIME, DOC!"' }
      ]
    },
    7: {
      pre: [
        { speaker: 'DR. FESSENDEN', color: '#f43f5e', text: '"BEHOLD MUTAGEN X!! HUMANITY IS OBSOLETE — I AM THE APEX REX!"' },
        { speaker: 'HERO', color: '#fde047', text: '"YOUR SERUM ENDS TONIGHT, FESSENDEN! BRING EVERYTHING YOU\'VE GOT!"' }
      ],
      post: [
        { speaker: 'DR. FESSENDEN', color: '#f43f5e', text: '"IMPOSSIBLE! ACTIVATE PROTOCOL ZOO... RELEASE THE APEX CLONE AND LAUNCH THE CARRIER!"' },
        { speaker: 'HERO', color: '#38bdf8', text: '"HE\'S HEADED FOR ORBIT! WE HAVE TO CLEAR THE NEON ZOO AND TRACK HIS SIGNAL!"' }
      ]
    },
    8: {
      pre: [
        { speaker: 'APEX CYBER-REX', color: '#c084fc', text: '"SKREEEEEE!! BIODOME SEALED! CRYOGENIC JAWS ENGAGED!"' },
        { speaker: 'HERO', color: '#fde047', text: '"SHATTER ITS ARMOR PLATES AND FREE THE ZOO DINOS!"' }
      ],
      post: [
        { speaker: 'ZOO TERMINAL', color: '#4ade80', text: '"DECRYPTED: LAUNCH KEY HIDDEN INSIDE THE DINO MUSEUM VAULT!"' },
        { speaker: 'HERO', color: '#fde047', text: '"NIGHT HEIST AT THE MUSEUM — LET\'S MOVE!"' }
      ]
    },
    9: {
      pre: [
        { speaker: 'TURRET RIG MK-II', color: '#facc15', text: '"SECURITY BREACH! ALARM WAVES ACTIVE — PROTECT THE LAUNCH KEY!"' },
        { speaker: 'HERO', color: '#fde047', text: '"FLANK THAT ROTATING CORE AND TAKE THE KEY!"' }
      ],
      post: [
        { speaker: 'HERO', color: '#38bdf8', text: '"GOT THE LAUNCH KEY! THE FLOODED SEWERS LEAD STRAIGHT UNDER THE SKY BRIDGE!"' }
      ]
    },
    10: {
      pre: [
        { speaker: 'SEWER WARDEN', color: '#4ade80', text: '"RISING TOXIC TIDE! NOBODY SURVIVES THE UNDERCITY DRAIN!"' },
        { speaker: 'HERO', color: '#fde047', text: '"WATCH ME SURF THIS FLOOD RIGHT UP TO THE SKY BRIDGE!"' }
      ],
      post: [
        { speaker: 'HERO', color: '#4ade80', text: '"FRESH AIR AHEAD! THE SKY BRIDGE LAUNCH PAD IS RIGHT ABOVE US!"' }
      ]
    },
    11: {
      pre: [
        { speaker: 'KING REX LIEUTENANT', color: '#38bdf8', text: '"GALE FORCE WINDS ON DECK! YOU\'LL NEVER BOARD THE ORBITAL CARRIER!"' },
        { speaker: 'HERO', color: '#fde047', text: '"CLEAR THE BRIDGE — AND SAVE THOSE BABY DINOS ON THE LAUNCH RAMP!"' }
      ],
      post: [
        { speaker: 'HERO', color: '#fde047', text: '"HOLD ON HATCHLINGS! RESCUE THE STAMPEDE, THEN WE BOARD THE ORBITAL CARRIER!"' }
      ]
    },
    13: {
      pre: [
        { speaker: 'DR. FESSENDEN (TITAN CORE)', color: '#ef4444', text: '"WELCOME TO ORBIT!! OMEGA DINO-TITAN WILL ERASE THE SUNKEN CITY FROM SPACE!"' },
        { speaker: 'HERO', color: '#fde047', text: '"SHATTER THE LEFT CLAW, WRECK THE RIGHT CANNON, AND BLOW THAT CORE SKY HIGH!"' }
      ],
      post: [
        { speaker: 'DR. FESSENDEN', color: '#f43f5e', text: '"NOOO!! MY TITAN... MY ORBITAL EMPIRE... IMPOSSIBLE!!"' },
        { speaker: 'HERO', color: '#4ade80', text: '"THE ORBITAL CARRIER IS DOWN. DINOS AND HUMANS CAN FINALLY SHARE THE STREETS IN PEACE!"' }
      ]
    }
  };

  // Per-Slot Story Mode Progression Persistence
  R.StoryProgress = {
    load() {
      try {
        const raw = R.store.get('rook_v9_story', null);
        if (raw) {
          const d = JSON.parse(raw);
          return Object.assign({ unlockedNode: 0, clearedNodes: [], introSeen: {}, storyCleared: false, heroId: 'rook' }, d);
        }
      } catch (_) {}
      return { unlockedNode: 0, clearedNodes: [], introSeen: {}, storyCleared: false, heroId: 'rook' };
    },
    save(data) {
      R.store.set('rook_v9_story', JSON.stringify(data));
    },
    isUnlocked(nodeIdx) {
      return nodeIdx <= this.load().unlockedNode;
    },
    isCleared(nodeIdx) {
      return this.load().clearedNodes.indexOf(nodeIdx) >= 0;
    },
    markIntroSeen(heroId) {
      const d = this.load();
      d.introSeen = d.introSeen || {};
      d.introSeen[heroId] = true;
      d.heroId = heroId;
      this.save(d);
    },
    hasSeenIntro(heroId) {
      const d = this.load();
      return !!(d.introSeen && d.introSeen[heroId]);
    },
    completeNode(nodeIdx, heroId) {
      const d = this.load();
      if (d.clearedNodes.indexOf(nodeIdx) < 0) d.clearedNodes.push(nodeIdx);
      if (nodeIdx + 1 > d.unlockedNode && nodeIdx + 1 < R.STORY_NODES.length) {
        d.unlockedNode = nodeIdx + 1;
      }
      if (heroId) d.heroId = heroId;
      if (nodeIdx >= R.STORY_NODES.length - 1) {
        d.storyCleared = true;
        if (R.Progress && R.Progress.markCleared) R.Progress.markCleared();
        if (R.EndingGallery && heroId) R.EndingGallery.unlock(heroId);
        if (R.Achievements) R.Achievements.unlock('story_clear');
      }
      this.save(d);
      return d;
    },
    reset() {
      this.save({ unlockedNode: 0, clearedNodes: [], introSeen: {}, storyCleared: false, heroId: 'rook' });
    }
  };

  /* ------------------------------------------------------------------------
     #14 NEMESIS BOUNTY SYSTEM (Killer Enemy Returns Promoted with Gold Bounty)
     ------------------------------------------------------------------------ */
  const NEMESIS_TITLES = ['DREAD', 'CHROME', 'APEX', 'SAVAGE', 'CRIMSON', 'IRON', 'VENOM'];
  R.Nemesis = {
    load() {
      try {
        const raw = R.store.get('rook_v9_nemesis', null);
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      return null;
    },
    promote(enemyType, baseName, stageIdx) {
      const prev = this.load();
      const rank = prev && prev.type === enemyType ? Math.min(5, (prev.rank || 1) + 1) : 1;
      const prefix = NEMESIS_TITLES[(stageIdx + rank) % NEMESIS_TITLES.length];
      const rec = {
        type: enemyType || 'brawler',
        name: prefix + ' ' + String(baseName || enemyType || 'RAIDER').toUpperCase().slice(0, 12),
        rank,
        bountyGold: 180 + rank * 90,
        bountyScore: 2500 + rank * 1200,
        stageOrigin: stageIdx || 0,
        createdAt: Date.now()
      };
      R.store.set('rook_v9_nemesis', JSON.stringify(rec));
      return rec;
    },
    clear() {
      if (R.store.remove) R.store.remove('rook_v9_nemesis');
      else R.store.set('rook_v9_nemesis', '');
    }
  };

  /* ------------------------------------------------------------------------
     #27 MOBILE DRAG-AND-DROP TOUCH LAYOUT PERSISTENCE (Per Profile/Slot)
     ------------------------------------------------------------------------ */
  R.TouchLayout = {
    defaults() {
      return {
        left: { dx: 0, dy: 0 },
        right: { dx: 0, dy: 0 },
        smart: { dx: 0, dy: 0 }
      };
    },
    load() {
      try {
        const raw = R.store.get('rook_v9_touch_layout', null);
        if (raw) {
          const p = JSON.parse(raw);
          return Object.assign(this.defaults(), p);
        }
      } catch (_) {}
      return this.defaults();
    },
    save(layout) {
      R.store.set('rook_v9_touch_layout', JSON.stringify(layout));
    },
    reset() {
      this.save(this.defaults());
      return this.defaults();
    }
  };

  /* ------------------------------------------------------------------------
     #29 FIRST-ENCOUNTER TACTICAL TIPS (One Line, Toggleable in Settings)
     ------------------------------------------------------------------------ */
  R.TACTICAL_TIPS = {
    phalanx: 'TIP: FLANK OR JUMP-KICK SHIELD PHALANX — HEAVY BREAKS SHIELDS INTO THROWABLES!',
    sniper: 'TIP: WATCH THE RED LASER — DASH OUT OR PERFECT-BLOCK (Q) TO REFLECT SNIPER SHOTS!',
    bomber_dino: 'TIP: GRAB BEEPING BOMBER DINOS AND THROW THEM INTO OTHER ENEMIES!',
    burrower: 'TIP: JUMP WHEN THE DIRT TRAIL REACHES YOUR FEET TO DODGE BURROWER AMBUSH!',
    tele_ninja: 'TIP: BLINK NINJA APPEARS BEHIND YOU — ATTACK BACKWARD FOR INSTANT TURN-AROUND HIT!',
    brute_grab: 'TIP: MASH ATTACK/JUMP TO ESCAPE BRUTE GRABS, OR PRESS SPECIAL TO COMBO BREAK!',
    lasso_trap: 'TIP: WATCH THE LASSO WIND-UP — DASH OR MASH ATTACK/JUMP TO BREAK THE ROOT!',
    bounty_hunter: 'TIP: KO THE BOUNTY ASSASSIN WITHIN 20S FOR A GUARANTEED MYTHIC WEAPON!',
    boss_titan: 'TIP: SHATTER TITAN LEFT CLAW & RIGHT CANNON FIRST TO EXPOSE THE REACTOR CORE!',
    nemesis: 'TIP: YOUR PROMOTED NEMESIS RETURNED! KO THEM TO CLAIM THEIR GOLD BOUNTY!',
    danger_zone: 'TIP: DANGER ZONE (<20% HP) — +15% CRIT CHANCE & FASTER GUARD REGEN ACTIVE!',
    striker: 'TIP: PRESS B (OR STRK BUTTON) TO CALL YOUR AI STRIKER ASSIST ON COOLDOWN!',
    low_g: 'TIP: STEP ON CYAN LOW-G PADS TO SOAR OVER ORBITAL LASER GRIDS!',
    baby_rescue: 'TIP: TOUCH FLEEING BABY DINOS TO RESCUE THEM — 8+ RESCUES EARNS +1UP!',
    hazard_telegraph: 'TIP: HIT BARRELS/SIGNS TO ARM HAZARDS (DODGE THE RING!) · HIT CARS TO LURE THUGS!'
  };

  R.TacticalTips = {
    loadSeen() {
      try {
        const raw = R.store.get('rook_v9_tips_seen', '[]');
        const arr = JSON.parse(raw);
        return Array.isArray(arr) ? arr : [];
      } catch (_) {
        return [];
      }
    },
    trigger(key) {
      if (R.Settings && R.Settings.data && R.Settings.data.tacticalTips === false) return null;
      const text = R.TACTICAL_TIPS[key];
      if (!text) return null;
      const seen = this.loadSeen();
      if (seen.indexOf(key) >= 0) return null;
      seen.push(key);
      R.store.set('rook_v9_tips_seen', JSON.stringify(seen));
      return text;
    },
    reset() {
      R.store.set('rook_v9_tips_seen', '[]');
    }
  };

  /* ------------------------------------------------------------------------
     #30 RUN HISTORY LOG (Last 10 Runs: Hero, Mode, Score, Grade, Time)
     ------------------------------------------------------------------------ */
  R.RunHistory = {
    load() {
      try {
        const raw = R.store.get('rook_v9_runs', '[]');
        const arr = JSON.parse(raw);
        return Array.isArray(arr) ? arr.slice(0, 10) : [];
      } catch (_) {
        return [];
      }
    },
    record(entry) {
      const list = this.load();
      list.unshift({
        hero: String(entry.hero || 'ROOK').toUpperCase(),
        mode: String(entry.mode || 'ARCADE').toUpperCase(),
        score: Math.floor(entry.score || 0),
        grade: String(entry.grade || 'C'),
        timeSec: Math.round((entry.timeSec || 0) * 10) / 10,
        outcome: entry.victory ? 'CLEAR' : 'KO',
        ts: Date.now()
      });
      const trimmed = list.slice(0, 10);
      R.store.set('rook_v9_runs', JSON.stringify(trimmed));
      return trimmed;
    }
  };
})(window.ROOK);
