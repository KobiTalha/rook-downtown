'use strict';
/* ==========================================================================
   ROOK: DINO STREETS — Story Mode campaign data and runtime
   Chapters, nodes, scenes, hero voices, save migration, archive, variants.
   Loaded after meta.js so it can replace the v9.1 four-chapter tables.
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  const HERO_COLOR = {
    rook: '#facc15',
    jack: '#f97316',
    hanna: '#38bdf8',
    cyber: '#22d3ee',
    kai: '#4ade80'
  };

  function P(speaker, text, extra) {
    return Object.assign({ speaker: speaker, text: text }, extra || {});
  }

  function heroLine(map, fallback) {
    return { speaker: 'HERO', heroLines: map, text: fallback || map.rook };
  }

  function resolvePanels(panels, heroId) {
    const hid = heroId || 'rook';
    const hero = (R.HEROES || []).find((h) => h.id === hid) || { name: 'ROOK', id: 'rook' };
    return (panels || []).map((pl) => {
      const line = pl.heroLines ? pl.heroLines[hid] || pl.heroLines.rook || pl.text : pl.text;
      const speaker = pl.speaker === 'HERO' ? hero.name : pl.speaker;
      return {
        speaker: speaker,
        text: line,
        color: pl.color || (pl.speaker === 'HERO' ? HERO_COLOR[hid] : '#fde047'),
        comp: pl.comp || 'panel',
        pose: pl.pose || 'idle',
        music: pl.music || null
      };
    });
  }

  /* ------------------------------------------------------------------------
     Chapters
     ------------------------------------------------------------------------ */
  R.STORY_CHAPTERS = [
    {
      id: 'ch1',
      num: 1,
      title: 'CHAPTER 1: NEON SYNDICATE UPRISING',
      subtitle: 'THE BLOCK FALLS. THE COLLARS COME OUT.',
      accent: '#facc15',
      villain: 'VICE THE BUTCHER',
      music: 'street',
      introPanels: [
        P('NEWS FLASH · 2513 AD', 'TECTONIC ALARMS. THEN A WORSE SOUND: CAGES OPENING ON KING STREET.', { comp: 'wide', music: 'street' }),
        P('DR. FESSENDEN', '"MUTAGEN X WILL REBUILD EVOLUTION. CRUSH ANY STREET HERO WHO INTERFERES."', { color: '#f43f5e', pose: 'taunt' }),
        P('HANNA', '"THOSE RAPTORS ARE NOT HUNTING. LOOK AT THE LIGHTS ON THEIR NECKS."', { color: '#38bdf8' }),
        heroLine({
          rook: '"THEN WE START WITH THE LIGHTS. AND THE MAN HOLDING THE SWITCH."',
          jack: '"THEY CAN STEAL A STREET. THEY DO NOT GET MY GARAGE."',
          hanna: '"I CUT COLLARS. YOU KEEP THE POACHERS OFF MY HANDS."',
          cyber: '"COLLAR FREQUENCY LOCKED. SOURCE: DOWNTOWN RELAY. MOVING."',
          kai: '"THE PACK IS SCREAMING WITHOUT SOUND. I HEAR IT."'
        })
      ]
    },
    {
      id: 'ch2',
      num: 2,
      title: 'CHAPTER 2: IRON RAILS',
      subtitle: 'EGGS ON A TIMETABLE. A TRAIN THAT DOES NOT STOP.',
      accent: '#38bdf8',
      villain: 'IRON CONDUCTOR',
      music: 'train',
      introPanels: [
        P('INTEL INTERCEPT', 'STOLEN EGGS ARE RIDING THE MIDNIGHT ELEVATED. NEXT STOP: SWAMP HATCHERY.', { comp: 'radio', music: 'train' }),
        P('IRON CONDUCTOR', '"ALL ABOARD THE GHOST LINE. CARGO DOES NOT GET A VOTE."', { color: '#38bdf8', pose: 'taunt' }),
        heroLine({
          rook: '"THEN WE PULL THE BRAKE WITH OUR HANDS."',
          jack: '"A TRAIN IS JUST A LONG CAR. I KNOW CARS."',
          hanna: '"THOSE EGGS ARE NOT CARGO. THEY ARE SOMEONE\'S KIDS."',
          cyber: '"HATCHERY COORDINATES MATCH THE CITADEL REACTOR. INTERCEPT."',
          kai: '"I CAN HEAR THE EGGS. THEY ARE AFRAID OF THE DARK."'
        })
      ]
    },
    {
      id: 'ch3',
      num: 3,
      title: 'CHAPTER 3: CANYON AND CITADEL',
      subtitle: 'THE PACK RUNS. THE REACTOR WAITS.',
      accent: '#4ade80',
      villain: 'REX-MECH ALPHA',
      music: 'jungle',
      introPanels: [
        P('CANYON WIND', 'RAPTOR RIDERS CUT ACROSS THE RED ROCK. BELOW THEM, CAGES RATTLE.', { comp: 'wide', music: 'jungle' }),
        P('KING REX', '"LET THEM CHASE US INTO THE SWAMP. REX-MECH ALPHA WILL BURY THEM."', { color: '#fb923c', pose: 'taunt' }),
        P('KAI', '"THAT IS NOT A KING. THAT IS A LOCK WITH TEETH."', { color: '#4ade80' })
      ]
    },
    {
      id: 'ch4',
      num: 4,
      title: 'CHAPTER 4: VOLCANO CORE',
      subtitle: 'A WIN THAT DOES NOT HOLD.',
      accent: '#f97316',
      villain: 'DR. FESSENDEN',
      music: 'volcano',
      introPanels: [
        P('VOLCANO SENSOR', 'THE CORE ELEVATOR IS STILL HOT. FESSENDEN WENT DOWN. HE DID NOT COME UP.', { comp: 'radio', music: 'volcano' }),
        P('DR. FESSENDEN', '"HUMANITY IS A FAILED DRAFT. I AM THE CORRECTION."', { color: '#f43f5e', pose: 'taunt' }),
        heroLine({
          rook: '"CORRECTION THIS."',
          jack: '"LAB COATS. ALWAYS THE LAB COATS."',
          hanna: '"YOU DO NOT GET TO REWRITE A LIVING THING."',
          cyber: '"MELTDOWN WINDOW: NARROW. END HIM BEFORE THE CORE PEAKS."',
          kai: '"THE STONE HERE IS SICK. SO IS HE."'
        })
      ]
    },
    {
      id: 'ch5',
      num: 5,
      title: 'CHAPTER 5: MUTAGEN FALLOUT',
      subtitle: 'THE LAB WENT QUIET. THE CITY DID NOT.',
      accent: '#c084fc',
      villain: 'APEX CYBER-REX',
      music: 'zoo',
      introPanels: [
        P('CITY BAND', 'FESSENDEN FELL IN THE CORE. THE CARRIER STILL CLIMBED.', { comp: 'wide', music: 'zoo' }),
        P('DR. FESSENDEN', '"MY VOLCANO LAB WAS PHASE ONE. PREPARE THE ORBITAL DINO CARRIER."', { color: '#f43f5e' }),
        heroLine({
          rook: '"HE DOES NOT GET A PHASE TWO."',
          jack: '"IF IT FLIES, IT CAN STILL BE HIT."',
          hanna: '"THE ZOO LIGHTS ARE ON. SOMETHING IN THERE IS STILL COLLARS-DEEP."',
          cyber: '"FALSE SUMMIT CONFIRMED. RECALCULATING. I SHOULD HAVE SEEN THE LAUNCH."',
          kai: '"THE SKY SMELLS LIKE THE LAB. WE FOLLOW."'
        })
      ]
    },
    {
      id: 'ch6',
      num: 6,
      title: 'CHAPTER 6: UNDERCITY FLOOD',
      subtitle: 'THE KEY IS WET. THE TIDE IS NOT WAITING.',
      accent: '#22d3ee',
      villain: 'SLUDGE HYDRA',
      music: 'sewer',
      introPanels: [
        P('MUSEUM LOG', 'LAUNCH KEY IN HAND. THE ONLY DRY ROAD TO THE BRIDGE IS UNDER THE CITY.', { music: 'sewer' }),
        P('SEWER WARDEN', '"RISING TOXIC TIDE. NOBODY SURVIVES THE UNDERCITY DRAIN."', { color: '#4ade80', pose: 'taunt' }),
        heroLine({
          rook: '"WATCH ME."',
          jack: '"I HAVE DRIVEN THROUGH WORSE WATER. NOT THIS COLOR, THOUGH."',
          hanna: '"STAY HIGH. THE GREEN POOLS BITE."',
          cyber: '"FLOOD CYCLE MAPPED. MOVE ON THE DRY BEAT."',
          kai: '"EVEN THE RATS LEFT. THAT IS A SIGN."'
        })
      ]
    },
    {
      id: 'ch7',
      num: 7,
      title: 'CHAPTER 7: SKYLINE STAMPEDE',
      subtitle: 'WIND ON THE BRIDGE. HATCHLINGS ON THE RAMP.',
      accent: '#7dd3fc',
      villain: 'AERO-RAPTOR ACE',
      music: 'sky',
      introPanels: [
        P('SKY BAND', 'THE BRIDGE IS A THROAT. THE CARRIER IS BREATHING ON THE FAR SIDE.', { comp: 'wide', music: 'sky' }),
        P('KING REX LIEUTENANT', '"GALE FORCE WINDS ON DECK. YOU WILL NEVER BOARD."', { color: '#38bdf8', pose: 'taunt' }),
        P('KAI', '"THE LITTLE ONES ARE RUNNING THE WRONG WAY. WE TURN THEM."', { color: '#4ade80' })
      ]
    },
    {
      id: 'ch8',
      num: 8,
      title: 'CHAPTER 8: ORBITAL TITAN',
      subtitle: 'IF THE STREETS WILL NOT KNEEL, THE SKY WILL TRY.',
      accent: '#ef4444',
      villain: 'OMEGA DINO-TITAN',
      music: 'orbital',
      introPanels: [
        P('ORBITAL ALERT', 'CARRIER LOCKED. LOW-G PADS LIVE. LASER GRIDS CYCLING.', { comp: 'radio', music: 'orbital' }),
        P('OMEGA DINO-TITAN', '"LEFT CLAW. RIGHT CANNON. CORE REACTOR. ARMED."', { color: '#ef4444', pose: 'taunt' }),
        P('DR. FESSENDEN (TITAN CORE)', '"WELCOME TO ORBIT. I WILL ERASE THE SUNKEN CITY FROM HERE."', { color: '#f43f5e' }),
        heroLine({
          rook: '"COME DOWN AND SAY THAT ON MY STREET."',
          jack: '"BIG ENGINE. SAME RULE. HIT THE CORE."',
          hanna: '"THAT MACHINE IS WEARING A DINOSAUR. I AM TAKING IT OFF."',
          cyber: '"THIS IS THE LAUNCH I WAS SENT FOR. NO SECOND JUMP."',
          kai: '"IT ROARS LIKE A PACK. IT IS NOT A PACK."'
        })
      ]
    }
  ];

  /* ------------------------------------------------------------------------
     31 mission nodes across 8 chapters covering all 17 stages.
     legacyIdx maps v9.1 progress onto the new list.
     ------------------------------------------------------------------------ */
  const NODES = [
    { id: 'ch1_downtown', chapterIdx: 0, stageIdx: 0, label: 'DOWNTOWN', legacyIdx: 0, brief: 'CLEAR VICE OFF THE BLOCK' },
    { id: 'ch1_car', chapterIdx: 0, stageIdx: 1, label: 'CAR SMASH', legacyIdx: 1, brief: 'WRECK THE SYNDICATE MUSCLE CAR' },
    { id: 'ch1_market', chapterIdx: 0, stageIdx: 0, label: 'NIGHT MARKET', brief: 'FREE THE CAGES AFTER DARK', variant: 'night_market' },
    { id: 'ch1_garage', chapterIdx: 0, stageIdx: 0, label: 'GARAGE', brief: 'HOLD JACK\'S GARAGE', variant: 'garage_hold' },
    { id: 'ch2_highway', chapterIdx: 1, stageIdx: 2, label: 'HIGHWAY', legacyIdx: 2, brief: 'CHASE THE EGG CONVOY' },
    { id: 'ch2_spotters', chapterIdx: 1, stageIdx: 0, label: 'ROOFTOPS', brief: 'CLEAR CONVOY SPOTTERS', variant: 'rooftop_spotters' },
    { id: 'ch2_subway', chapterIdx: 1, stageIdx: 3, label: 'SUBWAY', legacyIdx: 3, brief: 'STOP THE GHOST LINE' },
    { id: 'ch2_ghosthold', chapterIdx: 1, stageIdx: 3, label: 'EGG HOLD', brief: 'HOLD THE ROOF UNTIL THE EGGS ARE SAFE', variant: 'ghost_hold' },
    { id: 'ch3_canyon', chapterIdx: 2, stageIdx: 4, label: 'CANYON', legacyIdx: 4, brief: 'RIDE DOWN THE RAPTOR RAIDERS' },
    { id: 'ch3_drones', chapterIdx: 2, stageIdx: 5, label: 'DRONES', legacyIdx: 5, brief: 'BLIND THE CITADEL DRONE SCREEN' },
    { id: 'ch3_citadel', chapterIdx: 2, stageIdx: 6, label: 'CITADEL', legacyIdx: 6, brief: 'BREAK REX-MECH ALPHA' },
    { id: 'ch3_breach', chapterIdx: 2, stageIdx: 6, label: 'BREACH', brief: 'FINISH THE WOUNDED REX-MECH', variant: 'rex_breach' },
    { id: 'ch4_volcano', chapterIdx: 3, stageIdx: 7, label: 'VOLCANO', legacyIdx: 7, brief: 'STOP FESSENDEN IN THE CORE' },
    { id: 'ch4_ashfall', chapterIdx: 3, stageIdx: 7, label: 'ASHFALL', brief: 'GET OUT BEFORE THE LAB FALLS', variant: 'ashfall' },
    { id: 'ch4_floodcity', chapterIdx: 3, stageIdx: 0, label: 'FALLOUT', brief: 'PULL DOWNTOWN OUT OF THE MUTAGEN RAIN', variant: 'fallout_rain' },
    { id: 'ch5_zoo', chapterIdx: 4, stageIdx: 8, label: 'NEON ZOO', legacyIdx: 8, brief: 'BREAK THE APEX CLONE' },
    { id: 'ch5_after', chapterIdx: 4, stageIdx: 8, label: 'AFTERHOURS', brief: 'FACE THE MIRROR IN THE DARK ZOO', variant: 'zoo_after' },
    { id: 'ch5_dockyards', chapterIdx: 4, stageIdx: 9, label: 'DOCKYARDS', brief: 'RAID IRONJAW\'S SMUGGLER BARGE AT THE HARBOR' },
    { id: 'ch5_quarry', chapterIdx: 4, stageIdx: 10, label: 'QUARRY', brief: 'SHUT DOWN FOREMAN CRUSHER\'S AMBER DIG' },
    { id: 'ch5_museum', chapterIdx: 4, stageIdx: 12, label: 'MUSEUM', legacyIdx: 9, brief: 'TAKE THE LAUNCH KEY' },
    { id: 'ch5_exhibit', chapterIdx: 4, stageIdx: 12, label: 'NIGHT WING', brief: 'HOLD THE EXHIBIT WHILE THE KEY COOLS', variant: 'museum_hold' },
    { id: 'ch6_substation', chapterIdx: 5, stageIdx: 11, label: 'SUBSTATION', brief: 'KILL OVERLOAD WARDEN\'S HIGH-VOLT GRID' },
    { id: 'ch6_sewer', chapterIdx: 5, stageIdx: 13, label: 'SEWERS', legacyIdx: 10, brief: 'DROP THE SLUDGE HYDRA' },
    { id: 'ch6_floodgate', chapterIdx: 5, stageIdx: 13, label: 'FLOODGATE', brief: 'HOLD THE GATES THROUGH THE TIDE', variant: 'floodgate' },
    { id: 'ch6_climb', chapterIdx: 5, stageIdx: 13, label: 'CLIMB', brief: 'CLIMB OUT UNDER THE SKY BRIDGE', variant: 'undercity_climb' },
    { id: 'ch7_sky', chapterIdx: 6, stageIdx: 14, label: 'SKY BRIDGE', legacyIdx: 11, brief: 'CLEAR THE GALE DECK' },
    { id: 'ch7_babies', chapterIdx: 6, stageIdx: 15, label: 'HATCHLINGS', legacyIdx: 12, brief: 'TURN THE STAMPEDE' },
    { id: 'ch7_ramp', chapterIdx: 6, stageIdx: 14, label: 'LAUNCH RAMP', brief: 'KEEP THE LAST CAGES OFF THE CARRIER', variant: 'launch_ramp' },
    { id: 'ch8_deck', chapterIdx: 7, stageIdx: 16, label: 'CARRIER DECK', brief: 'BOARD THE ORBITAL CARRIER', variant: 'carrier_deck' },
    { id: 'ch8_titan', chapterIdx: 7, stageIdx: 16, label: 'TITAN', legacyIdx: 13, brief: 'BREAK CLAW, CANNON, CORE' },
    { id: 'ch8_silence', chapterIdx: 7, stageIdx: 16, label: 'AFTER', brief: 'WALK THE QUIET DECK', variant: 'after_titan', sceneOnly: false }
  ];

  // Last node is a short playable quiet deck, not padding: remaining collars drop, then ending.
  R.STORY_NODES = NODES.map((n, i) => {
    const ch = R.STORY_CHAPTERS[n.chapterIdx];
    return Object.assign({}, n, {
      idx: i,
      chapterNum: ch.num,
      chapterTitle: ch.title,
      accent: ch.accent
    });
  });

  R.STORY_LEGACY_TO_ID = {
    0: 'ch1_downtown',
    1: 'ch1_car',
    2: 'ch2_highway',
    3: 'ch2_subway',
    4: 'ch3_canyon',
    5: 'ch3_drones',
    6: 'ch3_citadel',
    7: 'ch4_volcano',
    8: 'ch5_zoo',
    9: 'ch5_museum',
    10: 'ch6_sewer',
    11: 'ch7_sky',
    12: 'ch7_babies',
    13: 'ch8_titan'
  };

  function nodeIndexById(id) {
    return R.STORY_NODES.findIndex((n) => n.id === id);
  }

  /* ------------------------------------------------------------------------
     Hero intros and endings — expanded, still in each hero's mouth
     ------------------------------------------------------------------------ */
  R.HERO_STORY_INTROS = {
    rook: {
      headline: 'ROOK · STREET BRAWLER PROLOGUE',
      accent: '#facc15',
      panels: [
        P('ROOK', '"SIX MONTHS OF PEACE. I ALMOST LEARNED HOW TO SIT STILL."'),
        P('ROOK', '"THEN FESSENDEN DROPPED ARMORED RAPTORS ON MY BLOCK."'),
        P('ROOK', '"TAPE THE KNUCKLES. NOBODY TURNS DOWNTOWN INTO A SYNDICATE ZOO."')
      ]
    },
    jack: {
      headline: 'JACK · 1953 CADILLAC DRIVER PROLOGUE',
      accent: '#f97316',
      panels: [
        P('JACK', '"THEY SMASHED MY GARAGE SIGN. CUTE."'),
        P('JACK', '"THEN THEY STOLE NITRO CELLS FOR KING REX\'S WAR RIGS. LESS CUTE."'),
        P('JACK', '"TURN THE KEY. DROP THE CLUTCH. THE CADILLAC REMEMBERS THE ROAD."')
      ]
    },
    hanna: {
      headline: 'HANNA · DINO DIPLOMAT PROLOGUE',
      accent: '#38bdf8',
      panels: [
        P('HANNA', '"PEOPLE KEEP SAYING THE DINOSAURS CAME BACK WRONG."'),
        P('HANNA', '"THEY CAME BACK FINE. THE COLLARS ARE THE WRONG PART."'),
        P('HANNA', '"I CUT EVERY LIGHT ON EVERY NECK. ALL THE WAY TO ORBIT IF I HAVE TO."')
      ]
    },
    cyber: {
      headline: 'CYBER-ROOK · FUTURE PROTOCOL PROLOGUE',
      accent: '#22d3ee',
      panels: [
        P('CYBER-ROOK', '"CHRONO-JUMP COMPLETE. YEAR 2513. CARRIER LAUNCH STILL AHEAD."'),
        P('CYBER-ROOK', '"IN MY CITY THIS STREET IS A NUMBER ON A CRATER WALL."'),
        P('CYBER-ROOK', '"DIRECTIVE: STOP FESSENDEN BEFORE THE SKY LEARNS HIS NAME."')
      ]
    },
    kai: {
      headline: 'KAI · RAPTOR WHISPERER PROLOGUE',
      accent: '#4ade80',
      panels: [
        P('KAI', '"THE PACK CALLED FROM THE CANYONS. THEN THE CALL CUT OFF."'),
        P('KAI', '"POACHERS. CAGES. HATCHLINGS THAT HAVE NOT LEARNED FEAR YET."'),
        P('KAI', '"CRACK THE WHIP. WE RIDE. EVERY LAST ONE COMES HOME."')
      ]
    }
  };

  R.HERO_EPILOGUES = {
    rook: {
      headline: 'ROOK: KING OF THE SUNKEN STREETS',
      quote: '"DINOS OR CYBORGS — NOBODY OWNS THIS CITY."',
      lines: [
        'THE COLLARS ARE OFF. ROOK WALKS THE BLOCK WITHOUT LOOKING OVER HIS SHOULDER EVERY STEP.',
        'HE STILL DOES, A LITTLE. THE ARCADE LIGHTS STAY ON EITHER WAY.'
      ],
      accent: '#facc15'
    },
    jack: {
      headline: 'JACK: TURBO CADILLAC LEGEND',
      quote: '"ENGINE STILL PURRS LIKE 1953. WHO NEEDS ROADS?"',
      lines: [
        'JACK PUT THE NITRO CELLS BACK WHERE THEY BELONGED AND LEFT THE GARAGE DOOR OPEN.',
        'RESCUE RUNS STILL ROLL. THE CADILLAC STILL COMPLAINS. HE STILL ANSWERS.'
      ],
      accent: '#f97316'
    },
    hanna: {
      headline: 'HANNA: PROTECTOR OF THE WILD',
      quote: '"THE DINOSAURS WERE NEVER THE MONSTERS."',
      lines: [
        'HANNA STACKED THE DEAD COLLARS IN A CRATE AND DID NOT MAKE A SPEECH.',
        'THE SANCTUARY GATE STAYS UNLOCKED. HER BLADE DOES NOT.'
      ],
      accent: '#38bdf8'
    },
    cyber: {
      headline: 'CYBER-ROOK: TIMELINE RESTORED',
      quote: '"PARADOX AVERTED. FUTURE PROTOCOL: PEACE."',
      lines: [
        'THE CRATER NUMBER IS GONE FROM THE FUTURE HE LEFT.',
        'HE STAYS ONE NIGHT ON THE BLOCK, LEARNING HOW TO SAY GOODBYE WITHOUT A DIRECTIVE.'
      ],
      accent: '#22d3ee'
    },
    kai: {
      headline: 'KAI: ALPHA OF THE PACK',
      quote: '"RUN FREE, MY FRIENDS. THE JUNGLE IS OURS."',
      lines: [
        'KAI WALKS THE HATCHLINGS PAST THE SWAMP LINE AND DOES NOT LOOK BACK UNTIL THEY DO.',
        'WHEN HUNTERS DRAW NEAR, A SONIC WHIP STILL ANSWERS FIRST.'
      ],
      accent: '#4ade80'
    }
  };

  /* ------------------------------------------------------------------------
     Scene book — pre, post, quiet, boss, choice. Keyed by node id.
     ------------------------------------------------------------------------ */
  const SCENES = {};

  function addScene(id, spec) {
    SCENES[id] = spec;
  }

  addScene('ch1_downtown_pre', {
    title: 'KING STREET, STILL WET',
    music: 'street',
    panels: [
      P('ROOK', '"RAIN AGAIN. GOOD. HIDES THE BLOOD ON THE SIGNS."', { comp: 'wide' }),
      P('VICE THE BUTCHER', '"DOWNTOWN PAYS KING REX NOW. YOU CAN PAY IN TEETH."', { color: '#f97316', pose: 'taunt' }),
      heroLine({
        rook: '"PUT IT ON MY TAB."',
        jack: '"I DO NOT PAY TOLLS ON MY OWN STREET."',
        hanna: '"CALL OFF THE COLLARS AND WALK."',
        cyber: '"YOUR TOLL IS A DELAY. I DO NOT HAVE DELAYS."',
        kai: '"YOUR BEASTS ARE CRYING. MOVE."'
      })
    ]
  });
  addScene('ch1_downtown_post', {
    title: 'THE LOCK COMES OFF',
    music: 'street',
    panels: [
      P('VICE THE BUTCHER', '"GHHK... TOO LATE. CONVOY ALREADY ROLLED."', { color: '#f97316', pose: 'hurt' }),
      P('HANNA', '"HE WAS A LOCK. NOT THE DOOR."', { color: '#38bdf8' }),
      heroLine({
        rook: '"THEN WE GO THROUGH THE CONVOY."',
        jack: '"THEY TOOK A CAR. I WANT IT BACK IN PIECES."',
        hanna: '"CHECK THE CAGES BEFORE WE CHASE ANYTHING."',
        cyber: '"CONVOY VECTOR: HIGHWAY. SECONDARY: MARKET RELAY."',
        kai: '"I SMELL EGGS ON THE WIND. EAST."'
      })
    ]
  });
  addScene('ch1_car_pre', {
    title: 'THIRTY SECONDS OF CHROME',
    music: 'bonus',
    panels: [
      P('JACK', '"THAT IS NOT THEIR CAR. THAT IS A STOLEN IDEA WITH OUR PARTS IN IT."', { color: '#f97316' }),
      heroLine({
        rook: '"THEN WE TAKE THE IDEA APART."',
        jack: '"STAND BACK. THIS PART I ENJOY."',
        hanna: '"HIT THE LOCKS. NOT THE ENGINE BLOCK IF YOU CAN HELP IT."',
        cyber: '"STRUCTURAL WEAK POINTS MARKED. THIRTY SECONDS."',
        kai: '"LOUD. BUT FAST. FINE."'
      })
    ]
  });
  addScene('ch1_car_post', {
    title: 'A SIGN IN THE GUTTER',
    music: 'street',
    panels: [
      P('JACK', '"GARAGE SIGN. THEY USED IT AS A MUD FLAP."', { color: '#f97316', pose: 'hurt' }),
      P('ROOK', '"MARKET NEXT. NIGHT SHIFT. THEY THINK DARK IS COVER."', { color: '#facc15' })
    ]
  });
  addScene('ch1_market_pre', {
    title: 'AFTER CLOSE',
    music: 'street',
    panels: [
      P('HANNA', '"CAGES BEHIND THE FISH STALLS. THE COLLARS ARE ON A TIMER."', { color: '#38bdf8', comp: 'close' }),
      heroLine({
        rook: '"WE BREAK STALLS AND LOCKS. SAME MOTION."',
        jack: '"I WILL TAKE THE HEAVY CAGE. YOU TAKE THE GUNS."',
        hanna: '"NO FIRE NEAR THE CAGES. I MEAN IT."',
        cyber: '"TIMER: FOUR MINUTES. THEN THE COLLARS PULSE."',
        kai: '"THEY KNOW MY STEP. LET ME GO FIRST."'
      })
    ]
  });
  addScene('ch1_market_post', {
    title: 'LIGHTS OFF',
    music: 'street',
    panels: [
      P('KAI', '"THREE WALKED. ONE STAYED BY MY KNEE. GOOD."', { color: '#4ade80' }),
      P('JACK', '"GARAGE RADIO JUST CLICKED. SOMEONE IS INSIDE MY SHOP."', { color: '#f97316' })
    ]
  });
  addScene('ch1_garage_pre', {
    title: 'THE DOOR IS OPEN',
    music: 'street',
    panels: [
      P('JACK', '"IF THEY TOUCH THE CADILLAC I WILL BE UNPLEASANT."', { color: '#f97316', pose: 'taunt' }),
      heroLine({
        rook: '"WE HOLD THE DOOR. YOU HOLD YOUR TEMPER."',
        jack: '"TEMPER IS A TOOL."',
        hanna: '"THERE ARE CIVILIANS IN THE OFFICE. GET THEM OUT FIRST."',
        cyber: '"HOSTILES USING YOUR LIFT AS COVER. FLANK LEFT."',
        kai: '"NO DINOS HERE. JUST MEN. EASIER."'
      })
    ]
  });
  addScene('ch1_garage_post', {
    title: 'NITRO, COUNTED',
    music: 'highway',
    panels: [
      P('JACK', '"TWO CELLS GONE. ENOUGH FOR THE HIGHWAY RIG."', { color: '#f97316' }),
      P('ROOK', '"THEN WE TAKE THE HIGHWAY."', { color: '#facc15' })
    ]
  });

  addScene('ch2_highway_pre', {
    title: 'JURASSIC ASPHALT',
    music: 'highway',
    panels: [
      P('JACK', '"WAR RIG AHEAD. IT EATS LANES."', { color: '#f97316', comp: 'wide' }),
      heroLine({
        rook: '"I WILL RIDE SHOTGUN. TRY NOT TO HIT THE EGG CRATES."',
        jack: '"I NEVER HIT CARGO I MEAN TO STEAL BACK."',
        hanna: '"IF A CRATE FALLS, WE STOP. I DO NOT CARE ABOUT THE RIG."',
        cyber: '"RIG ARMOR THIN AT THE REAR AXLE. CALL THE SHOT."',
        kai: '"THE REX BEHIND US IS NOT COLLARS. IT IS JUST HUNGRY. GREAT."'
      })
    ]
  });
  addScene('ch2_highway_post', {
    title: 'SPOTTERS ON THE ROOFS',
    music: 'highway',
    panels: [
      P('WAR RIG', '"CONVOY SCATTERED. SPOTTERS STILL HAVE YOUR FACES."', { color: '#fb923c', pose: 'hurt' }),
      P('ROOK', '"THEN WE TAKE THE FACES BACK."', { color: '#facc15' })
    ]
  });
  addScene('ch2_spotters_pre', {
    title: 'HIGH GROUND',
    music: 'street',
    panels: [
      P('HANNA', '"SNIPERS AND SUMMONERS. THEY ARE PAINTING THE TRAIN YARD."', { color: '#38bdf8' }),
      heroLine({
        rook: '"ROOFS IT IS."',
        jack: '"I HATE ROOFS. NO ROOM TO SWING A DOOR."',
        hanna: '"KEEP LOW. THE LASER TELLS YOU WHEN TO MOVE."',
        cyber: '"SPOTTER NET HAS A HOLE OVER THE DINER. WE USE IT."',
        kai: '"I CAN CLIMB. YOU CAN HIT."'
      })
    ]
  });
  addScene('ch2_spotters_post', {
    title: 'THE GHOST LINE WHISTLE',
    music: 'train',
    panels: [
      P('IRON CONDUCTOR', '"ALL ABOARD. NEXT STOP: SWAMP CITADEL BIO-LAB."', { color: '#38bdf8', comp: 'radio' }),
      P('KAI', '"THE EGGS ARE ON THAT TRAIN. I CAN HEAR THEM KNOCK."', { color: '#4ade80' })
    ]
  });
  addScene('ch2_subway_pre', {
    title: 'MIDNIGHT ROOF',
    music: 'train',
    panels: [
      P('IRON CONDUCTOR', '"TICKETS PLEASE. END OF THE LINE."', { color: '#38bdf8', pose: 'taunt' }),
      heroLine({
        rook: '"I DID NOT BUY A TICKET."',
        jack: '"YOUR TRAIN LEANS. BAD TRACK OR BAD DRIVER?"',
        hanna: '"OPEN THE EGG CAR OR I OPEN IT."',
        cyber: '"CONDUCTOR ARMOR: FLAME TANK. FREEZE IT."',
        kai: '"STOP THE TRAIN. THE LITTLE ONES ARE SLIDING."'
      })
    ]
  });
  addScene('ch2_subway_post', {
    title: 'NOT THE LAST CAR',
    music: 'train',
    panels: [
      P('IRON CONDUCTOR', '"MY RIDERS IN THE CANYON WILL FINISH THIS."', { color: '#38bdf8', pose: 'hurt' }),
      P('HANNA', '"THE EGG CAR IS STILL LOCKED. WE HOLD THE ROOF."', { color: '#38bdf8' })
    ]
  });
  addScene('ch2_ghosthold_pre', {
    title: 'HOLD THE ROOF',
    music: 'train',
    panels: [
      P('ROOK', '"THEY WILL THROW EVERYTHING AT THIS CAR."', { color: '#facc15' }),
      heroLine({
        rook: '"LET THEM. WE DO NOT LEAVE THE EGGS."',
        jack: '"I WILL STAND ON THE HATCH. THEY CAN TRY."',
        hanna: '"IF THE TUNNEL SIGN SWEEPS, DROP FLAT."',
        cyber: '"HOLD WINDOW: THREE WAVES. THEN THE LOCK FAILS OPEN."',
        kai: '"I WILL SING THEM QUIET. YOU KEEP THE POACHERS OFF."'
      })
    ]
  });
  addScene('ch2_ghosthold_post', {
    title: 'KNOCKING STOPS',
    music: 'jungle',
    panels: [
      P('KAI', '"THEY SLEEP. FOR NOW."', { color: '#4ade80', comp: 'close' }),
      P('JACK', '"CANYON NEXT. I BROUGHT THE WRONG SHOES."', { color: '#f97316' })
    ]
  });

  addScene('ch3_canyon_pre', {
    title: 'RED ROCK',
    music: 'highway',
    panels: [
      P('ALPHA RIDER', '"CITY FEET DO NOT LAST OUT HERE."', { color: '#fb923c', pose: 'taunt' }),
      heroLine({
        rook: '"GOOD THING I BROUGHT A RAPTOR."',
        jack: '"IF IT HAS A SADDLE I CAN DRIVE IT."',
        hanna: '"THOSE RIDERS ARE USING WHIPS ON COLLARS. I WANT THE WHIPS."',
        cyber: '"CHASE PATH OPTIMAL. DO NOT FALL."',
        kai: '"THIS CANYON KNOWS ME. THEY DO NOT."'
      })
    ]
  });
  addScene('ch3_canyon_post', {
    title: 'DRONE SCREEN',
    music: 'bonus',
    panels: [
      P('ALPHA RIDER', '"CITADEL SEES YOU. THE SKY IS FULL OF EYES."', { color: '#fb923c', pose: 'hurt' }),
      P('CYBER-ROOK', '"THEN WE BLIND THE EYES."', { color: '#22d3ee' })
    ]
  });
  addScene('ch3_drones_pre', {
    title: 'TWENTY SECONDS OF SKY',
    music: 'bonus',
    panels: [
      P('JACK', '"GIVE ME THE UZI. I WILL TALK TO THE DRONES."', { color: '#f97316' }),
      heroLine({
        rook: '"FIFTEEN EYES. THEN THE SWAMP."',
        jack: '"I COUNT LOUDER THAN I SHOOT. WATCH."',
        hanna: '"DO NOT HIT THE BIRDS. ONLY THE MACHINES."',
        cyber: '"DRONE IFF SPOOFED. THEY WILL DIVE US. GOOD."',
        kai: '"METAL BIRDS. FINE. REAL ONES WOULD BE WORSE."'
      })
    ]
  });
  addScene('ch3_drones_post', {
    title: 'FOG ON THE WATER',
    music: 'jungle',
    panels: [
      P('KING REX', '"REX-MECH ALPHA IS AWAKE. COME IN."', { color: '#fb923c', comp: 'radio' }),
      P('HANNA', '"FOG. QUICKSAND. AND A LOCK WITH TEETH."', { color: '#38bdf8' })
    ]
  });
  addScene('ch3_citadel_pre', {
    title: 'SWAMP GATE',
    music: 'jungle',
    panels: [
      P('REX-MECH ALPHA', '"ROAAAR. TITANIUM JAW LOCKED."', { color: '#ef4444', pose: 'taunt' }),
      heroLine({
        rook: '"LET\'S SCRAP IT BOLT BY BOLT."',
        jack: '"I HAVE WRENCHES FOR THIS. BIG ONES."',
        hanna: '"IT IS A CAGE THAT WALKS. BREAK THE CAGE."',
        cyber: '"REACTOR GUARD. SHOCK THE JAW. THEN THE CORE."',
        kai: '"IT SMELLS LIKE OIL AND FEAR. NOT LIKE REX."'
      })
    ]
  });
  addScene('ch3_citadel_post', {
    title: 'THE ELEVATOR HUMS',
    music: 'volcano',
    panels: [
      P('SWAMP COMM', '"FESSENDEN TOOK THE CORE ELEVATOR. THE MECH IS NOT DONE."', { color: '#facc15', comp: 'radio' }),
      P('ROOK', '"THEN WE FINISH THE LOCK BEFORE WE TAKE THE STAIRS."', { color: '#facc15' })
    ]
  });
  addScene('ch3_breach_pre', {
    title: 'WOUNDED LOCK',
    music: 'jungle',
    panels: [
      P('REX-MECH ALPHA', '"SECOND JAW. SAME ORDERS."', { color: '#ef4444' }),
      heroLine({
        rook: '"SAME ANSWER."',
        jack: '"YOU LEAK OIL. I LEAK PATIENCE."',
        hanna: '"STAY DOWN THIS TIME."',
        cyber: '"ARMOR AT FORTY PERCENT. PRESS."',
        kai: '"YOU ARE TIRED. SO ARE WE. WE STILL STAND."'
      })
    ]
  });
  addScene('ch3_choice', {
    title: 'TWO ROADS UNDER THE FOG',
    music: 'jungle',
    choice: {
      id: 'citadel_fork',
      prompt: 'THE ELEVATOR IS OPEN. SO IS THE LAST NEST.',
      a: { id: 'chase', label: 'CHASE THE ELEVATOR', hint: 'ASHFALL RUNS HOTTER' },
      b: { id: 'nests', label: 'CUT THE NEST COLLARS', hint: 'HATCHLINGS LATER START SAFER' }
    },
    panels: [
      P('HANNA', '"FESSENDEN IS GOING DOWN. THE NEST IS STILL SINGING."', { color: '#38bdf8' }),
      heroLine({
        rook: '"WE CANNOT BE IN TWO HOLES AT ONCE. PICK."',
        jack: '"ELEVATOR OR NEST. I CAN DRIVE TO EITHER. NOT BOTH."',
        hanna: '"I KNOW WHAT I WANT. I WILL NOT PRETEND IT IS FREE."',
        cyber: '"BOTH PATHS CONVERGE AT THE CORE. COST DIFFERS."',
        kai: '"THE NEST IS CALLING. THE STONE IS CALLING LOUDER."'
      })
    ]
  });
  addScene('ch3_breach_post', {
    title: 'HEAT FROM BELOW',
    music: 'volcano',
    panels: [
      P('JACK', '"ELEVATOR CABLE IS COOKING. WE RIDE IT ANYWAY."', { color: '#f97316' }),
      P('CYBER-ROOK', '"CORE PEAK IN MINUTES. THIS IS THE WINDOW."', { color: '#22d3ee' })
    ]
  });

  addScene('ch4_volcano_pre', {
    title: 'THE CORRECTION',
    music: 'boss',
    panels: [
      P('DR. FESSENDEN', '"BEHOLD MUTAGEN X. I AM THE APEX."', { color: '#f43f5e', pose: 'taunt', comp: 'close' }),
      heroLine({
        rook: '"YOU ARE A MAN IN A LAB COAT. FOR NOW."',
        jack: '"I HAVE SEEN ENGINES BLOW. YOU LOOK LIKE ONE."',
        hanna: '"GET OUT OF THAT BODY. IT WAS NEVER YOURS."',
        cyber: '"MUTANT PHASE PREDICTED. DO NOT LET HIM FINISH THE CHANGE."',
        kai: '"YOU SMELL WRONG. LIKE A STORM IN A JAR."'
      })
    ]
  });
  addScene('ch4_volcano_post', {
    title: 'PHASE TWO WAS A DOOR',
    music: 'volcano',
    panels: [
      P('DR. FESSENDEN', '"IMPOSSIBLE. ACTIVATE THE ZOO. LAUNCH THE CARRIER."', { color: '#f43f5e', pose: 'hurt' }),
      P('ROOK', '"HE FELL. WHY IS THE FLOOR STILL SHAKING?"', { color: '#facc15' }),
      P('CYBER-ROOK', '"BECAUSE THE LAB WAS NEVER THE END. MOVE. NOW."', { color: '#22d3ee' })
    ]
  });
  addScene('ch4_ashfall_pre', {
    title: 'THE LAB COMES DOWN',
    music: 'volcano',
    panels: [
      P('HANNA', '"CIVILIANS IN THE SAMPLE WING. THE VENTS ARE OPENING."', { color: '#38bdf8' }),
      heroLine({
        rook: '"WE GET THEM OUT. THEN WE GET US OUT."',
        jack: '"I WILL CARRY TWO. POINT ME."',
        hanna: '"NO HEROICS PAST THE LAST DOOR. I MEAN YOU, ROOK."',
        cyber: '"COLLAPSE PATH: EAST LIFT. HEAT WILL CLIMB."',
        kai: '"THE STONE IS BREATHING WRONG. RUN WITH ME."'
      })
    ]
  });
  addScene('ch4_ashfall_post', {
    title: 'ASH IN THE MOUTH',
    music: 'street',
    panels: [
      P('JACK', '"WE WON. WHY DOES IT FEEL LIKE WE MISSED?"', { color: '#f97316', pose: 'hurt' }),
      P('KAI', '"BECAUSE THE SKY JUST TOOK A PIECE OF THE LAB WITH IT."', { color: '#4ade80' })
    ]
  });
  addScene('ch4_quiet', {
    title: 'A ROOF, AFTER',
    music: 'street',
    quiet: true,
    panels: [
      P('ROOK', '"SIT. TWO MINUTES. THE CITY CAN WAIT THAT LONG."', { color: '#facc15', comp: 'close' }),
      heroLine({
        rook: '"I KEEP SEEING HIM GET UP."',
        jack: '"CARS DO THAT. BAD ONES. WE HIT HIM AGAIN."',
        hanna: '"THE DINOS IN THE STREET ARE NOT ATTACKING. THEY ARE LOST."',
        cyber: '"I FAILED THE PREDICTION. I WILL NOT FAIL THE NEXT ONE."',
        kai: '"THE PACK IS QUIET. THAT IS WORSE THAN NOISE."'
      }),
      P('HANNA', '"RAIN IS COMING. IT WILL NOT BE CLEAN RAIN."', { color: '#38bdf8' })
    ]
  });
  addScene('ch4_floodcity_pre', {
    title: 'MUTAGEN WEATHER',
    music: 'street',
    panels: [
      P('NEWS FLASH', 'DOWNTOWN FLOODING. COLLARS SPARKING IN THE RAIN.', { comp: 'radio' }),
      heroLine({
        rook: '"MY BLOCK AGAIN. OF COURSE."',
        jack: '"WATER IN THE GARAGE. I WILL BE BRIEF AND VIOLENT."',
        hanna: '"DO NOT KILL WHAT IS CONFUSED. DROP THE POACHERS."',
        cyber: '"MUTAGEN DILUTED IN RAIN. STILL DANGEROUS. MOVE CIVILIANS."',
        kai: '"THEY ARE WALKING IN CIRCLES. I WILL CALL THEM OFF THE ROAD."'
      })
    ]
  });
  addScene('ch4_floodcity_post', {
    title: 'THE ZOO LIGHTS',
    music: 'zoo',
    panels: [
      P('ZOO TERMINAL', '"APEX CLONE ACTIVE. BIODOME SEALED."', { color: '#c084fc', comp: 'radio' }),
      P('ROOK', '"HE HID A SECOND MONSTER IN A GIFT SHOP. CLASSY."', { color: '#facc15' })
    ]
  });

  addScene('ch5_zoo_pre', {
    title: 'BIODOME',
    music: 'zoo',
    panels: [
      P('APEX CYBER-REX', '"SKREEE. CRYOGENIC JAWS ENGAGED."', { color: '#c084fc', pose: 'taunt' }),
      heroLine({
        rook: '"SHATTER THE PLATES. FREE THE REST."',
        jack: '"COLD TEETH. I BROUGHT A WARM WELCOME."',
        hanna: '"IT IS A CLONE IN PAIN. END IT CLEAN."',
        cyber: '"CRYO JAW FIRST. PLASMA CHARGE SECOND."',
        kai: '"IT CALLS LIKE A REX. NO ONE ANSWERS. SAD MACHINE."'
      })
    ]
  });
  addScene('ch5_zoo_post', {
    title: 'A MIRROR IN THE GLASS',
    music: 'zoo',
    panels: [
      P('ZOO TERMINAL', '"LAUNCH KEY: DINO MUSEUM VAULT."', { color: '#4ade80', comp: 'radio' }),
      P('HANNA', '"SOMETHING IN THE GLASS MOVED LIKE US."', { color: '#38bdf8' })
    ]
  });
  addScene('ch5_after_pre', {
    title: 'AFTER HOURS',
    music: 'zoo',
    panels: [
      P('DARK RIVAL', '"I KNOW EVERY COMBO YOU HAVE."', { color: '#f43f5e', pose: 'taunt' }),
      heroLine({
        rook: '"THEN YOU KNOW THIS ONE HURTS."',
        jack: '"COPY MY FACE. NOT MY HOOK."',
        hanna: '"YOU ARE A PRINT. I AM THE HAND."',
        cyber: '"MEMETIC PRINTER. BREAK THE VISOR."',
        kai: '"YOU DO NOT SMELL LIKE ME. THAT HELPS."'
      })
    ]
  });
  addScene('ch5_choice', {
    title: 'VATS OR WIRES',
    music: 'museum',
    choice: {
      id: 'zoo_fork',
      prompt: 'CLONE VATS STILL HUM. THE MUSEUM KEY IS MOVING.',
      a: { id: 'vats', label: 'SMASH THE VATS', hint: 'MUSEUM ALARM RUNS THINNER' },
      b: { id: 'intel', label: 'PULL LAUNCH INTEL', hint: 'GOLD NOW. LOUDER ALARM' }
    },
    panels: [
      P('CYBER-ROOK', '"VATS MAKE MORE MIRRORS. INTEL MAKES THE KEY CHEAPER. NOT BOTH IN TIME."', { color: '#22d3ee' }),
      heroLine({
        rook: '"PICK THE ONE THAT SAVES TOMORROW."',
        jack: '"I VOTE SMASH. I LIKE SMASH."',
        hanna: '"NO MORE CLONES. PLEASE."',
        cyber: '"I WILL ABIDE THE CALL. I WILL NOT LIKE A TIE."',
        kai: '"VATS. THE SMELL IS WRONG."'
      })
    ]
  });
  addScene('ch5_after_post', {
    title: 'NIGHT HEIST',
    music: 'museum',
    panels: [
      P('ROOK', '"MUSEUM. QUIET FEET. LOUD HANDS IF QUIET FAILS."', { color: '#facc15' })
    ]
  });
  addScene('ch5_museum_pre', {
    title: 'NIGHT EXHIBIT',
    music: 'museum',
    panels: [
      P('BONE WARDEN REX', '"WELCOME TO THE NIGHT EXHIBIT. FOREVER."', { color: '#facc15', pose: 'taunt' }),
      heroLine({
        rook: '"I DO NOT LIKE FOREVER."',
        jack: '"FOSSIL. CUTE. I PREFER MOVING TARGETS."',
        hanna: '"THE KEY IS BEHIND YOU. STEP ASIDE."',
        cyber: '"BURN THE SKULL PLATE. KEY SIGNATURE BEHIND IT."',
        kai: '"OLD BONES. NEW TEETH. STILL A GUARD."'
      })
    ]
  });
  addScene('ch5_museum_post', {
    title: 'KEY, WARM',
    music: 'museum',
    panels: [
      P('HANNA', '"GOT IT. THE WING ALARM IS STILL CYCLING."', { color: '#38bdf8' }),
      P('JACK', '"THEN WE HOLD THE ROOM UNTIL IT COOLS."', { color: '#f97316' })
    ]
  });
  addScene('ch5_exhibit_pre', {
    title: 'HOLD THE WING',
    music: 'museum',
    panels: [
      P('TURRET RIG', '"SECURITY BREACH. ALARM WAVES ACTIVE."', { color: '#facc15' }),
      heroLine({
        rook: '"FLANK THE CORE. KEEP THE KEY IN A POCKET."',
        jack: '"I WILL STAND ON THE KEY. LITERALLY."',
        hanna: '"NINJAS IN THE DARK. WATCH YOUR BACK LANE."',
        cyber: '"ALARM CYCLE KNOWN. MOVE BETWEEN PULSES."',
        kai: '"TOO MANY ECHOES. I WILL WATCH THE CEILING."'
      })
    ]
  });
  addScene('ch5_exhibit_post', {
    title: 'UNDER THE BRIDGE',
    music: 'sewer',
    panels: [
      P('ROOK', '"SEWERS. THE ONLY ROAD THE CARRIER IS NOT WATCHING."', { color: '#facc15' })
    ]
  });

  addScene('ch6_sewer_pre', {
    title: 'GREEN WATER',
    music: 'sewer',
    panels: [
      P('SLUDGE HYDRA', '"DROWN IN THE TOXIC FLOOD."', { color: '#4ade80', pose: 'taunt' }),
      heroLine({
        rook: '"I HAVE HAD WORSE BATHS."',
        jack: '"IF THIS WATER TOUCHES THE CADILLAC I WILL SUE A RIVER."',
        hanna: '"FREEZE THE POOLS. THEN THE HEADS."',
        cyber: '"ACID SACS FIRST. TIDE SECOND."',
        kai: '"EVEN THE FISH LEFT. WE SHOULD BE FAST."'
      })
    ]
  });
  addScene('ch6_sewer_post', {
    title: 'GATES STILL OPEN',
    music: 'sewer',
    panels: [
      P('SEWER WARDEN', '"HYDRA DOWN. TIDE NOT DOWN."', { color: '#4ade80', pose: 'hurt' }),
      P('JACK', '"THEN WE HOLD THE GATES LIKE A GARAGE DOOR."', { color: '#f97316' })
    ]
  });
  addScene('ch6_floodgate_pre', {
    title: 'HANDS ON THE WHEEL',
    music: 'sewer',
    panels: [
      P('HANNA', '"WHEN THE WATER RISES, GET HIGH. WHEN IT DROPS, HIT THEM."', { color: '#38bdf8' }),
      heroLine({
        rook: '"SIMPLE. I LIKE SIMPLE."',
        jack: '"I WILL CRANK. YOU WILL COVER."',
        hanna: '"NO ONE STANDS IN THE GREEN."',
        cyber: '"GATE CYCLE: 6.5 DRY. USE IT."',
        kai: '"I WILL CALL IF THE WATER TASTES WORSE."'
      })
    ]
  });
  addScene('ch6_floodgate_post', {
    title: 'A LADDER UP',
    music: 'sky',
    panels: [
      P('KAI', '"FRESH AIR. FAR UP. THE LITTLE ONES ARE SOMEWHERE ABOVE."', { color: '#4ade80' })
    ]
  });
  addScene('ch6_climb_pre', {
    title: 'THE LONG LADDER',
    music: 'sewer',
    panels: [
      P('ROOK', '"NO HYDRA. JUST THE CLIMB AND WHATEVER THEY LEFT BEHIND."', { color: '#facc15' }),
      heroLine({
        rook: '"ONE ROOM AT A TIME."',
        jack: '"MY KNEES FILED A COMPLAINT. DENIED."',
        hanna: '"WATCH THE BURROWERS. THE DIRT MOVES FIRST."',
        cyber: '"EXIT SHAFT AHEAD. RESISTANCE LIGHT, NOT ZERO."',
        kai: '"I CAN SMELL SKY. KEEP GOING."'
      })
    ]
  });
  addScene('ch6_climb_post', {
    title: 'WIND IN THE TEETH',
    music: 'sky',
    panels: [
      P('JACK', '"SKY BRIDGE. I PREFER ROADS THAT STAY STILL."', { color: '#f97316' })
    ]
  });
  addScene('ch6_quiet', {
    title: 'UNDER A GRATE',
    music: 'sewer',
    quiet: true,
    panels: [
      P('JACK', '"ANYONE ELSE HEAR THEIR OWN HEART, OR IS THAT JUST THE PIPE?"', { color: '#f97316', comp: 'close' }),
      heroLine({
        rook: '"BOTH. SIT. THEN WE CLIMB."',
        jack: '"I MISS A FLOOR THAT DOES NOT MOVE."',
        hanna: '"WE ARE CLOSE. DO NOT SPEND THE LAST OF YOURSELF HERE."',
        cyber: '"REST IS EFFICIENT. I AM LEARNING THAT LATE."',
        kai: '"THE PACK WOULD SLEEP NOW. WE CAN TOO. A LITTLE."'
      })
    ]
  });

  addScene('ch7_sky_pre', {
    title: 'GALE DECK',
    music: 'sky',
    panels: [
      P('AERO-RAPTOR ACE', '"NO ONE SURVIVES THE SKY BRIDGE GALE."', { color: '#38bdf8', pose: 'taunt' }),
      heroLine({
        rook: '"THEN BE SOMEONE."',
        jack: '"WIND I CAN LEAN INTO. YOU I CAN HIT."',
        hanna: '"KEEP YOUR FEET. THE EDGE IS NOT A SUGGESTION."',
        cyber: '"GUST PATTERN MAPPED. STRIKE ON THE LULL."',
        kai: '"FLYERS. I KNOW FLYERS."'
      })
    ]
  });
  addScene('ch7_sky_post', {
    title: 'STAMPEDE BELOW THE RAMP',
    music: 'bonus',
    panels: [
      P('KAI', '"HATCHLINGS. RUNNING BLIND. WE CATCH THEM."', { color: '#4ade80' })
    ]
  });
  addScene('ch7_babies_pre', {
    title: 'SMALL FEET',
    music: 'bonus',
    panels: [
      P('HANNA', '"TOUCH THEM. DO NOT GRAB. THEY ARE ALREADY SCARED."', { color: '#38bdf8' }),
      heroLine({
        rook: '"I CAN BE GENTLE. FOR A MINUTE."',
        jack: '"I WILL MAKE A WALL WITH MY ARMS. YOU HERD."',
        hanna: '"EIGHT OR MORE. THEN WE BREATHE."',
        cyber: '"RESCUE PATH: WIDE ARCS. NO SUDDEN SHADOWS."',
        kai: '"COME ON, LITTLE ONES. THIS WAY."'
      })
    ]
  });
  addScene('ch7_babies_post', {
    title: 'CAGES ON THE RAMP',
    music: 'sky',
    panels: [
      P('KING REX LIEUTENANT', '"LAST CAGES BOARD IN NINETY SECONDS."', { color: '#38bdf8', comp: 'radio' }),
      P('ROOK', '"NOT IF THE RAMP IS OURS."', { color: '#facc15' })
    ]
  });
  addScene('ch7_ramp_pre', {
    title: 'NINETY SECONDS',
    music: 'sky',
    panels: [
      P('AERO-RAPTOR ACE', '"BACK FROM THE WIND. STILL HUNGRY."', { color: '#38bdf8' }),
      heroLine({
        rook: '"HOLD THE RAMP. NOTHING BOARDS."',
        jack: '"I WILL PARK MYSELF IN THE DOOR."',
        hanna: '"CAGES FIRST. ACE SECOND."',
        cyber: '"BOARDING CLOCK LIVE. BREAK THE CLOCK."',
        kai: '"NO MORE CAGES LEAVE THIS CITY."'
      })
    ]
  });
  addScene('ch7_ramp_post', {
    title: 'THE CARRIER WAITS',
    music: 'orbital',
    panels: [
      P('CYBER-ROOK', '"DECK ACCESS: TWO WAYS. QUIET, OR LOUD."', { color: '#22d3ee' })
    ]
  });
  addScene('ch7_choice', {
    title: 'BOARDING',
    music: 'orbital',
    choice: {
      id: 'board_fork',
      prompt: 'THE CARRIER RAMP IS OPEN. GUARDS ARE NOT LOOKING THE SAME WAY.',
      a: { id: 'quiet', label: 'BOARD QUIET', hint: 'FEWER DECK GUARDS' },
      b: { id: 'ram', label: 'RAM THE DECK', hint: 'MORE GUARDS. MORE GOLD' }
    },
    panels: [
      P('JACK', '"I CAN HIT THAT RAMP LIKE A GARAGE DOOR. OR WE CAN WALK."', { color: '#f97316' }),
      heroLine({
        rook: '"YOUR CALL. I HIT EITHER WAY."',
        jack: '"LOUD IS HONEST. QUIET IS SMART. PICK."',
        hanna: '"QUIET IF IT SAVES A DINO ON DECK."',
        cyber: '"BOTH WORK. SIGNATURE DIFFERS."',
        kai: '"QUIET. THE DECK MAY STILL HOLD EGGS."'
      })
    ]
  });

  addScene('ch8_deck_pre', {
    title: 'LOW G',
    music: 'orbital',
    panels: [
      P('KING REX', '"YOU CAME ALL THIS WAY TO FALL UP."', { color: '#fb923c', comp: 'radio' }),
      heroLine({
        rook: '"I CAME TO FINISH A FIGHT."',
        jack: '"NICE SHIP. BAD OWNER."',
        hanna: '"WHERE ARE THE LAST COLLARS?"',
        cyber: '"LASER GRIDS CYCLING. USE THE CYAN PADS."',
        kai: '"THE FLOOR DOES NOT HOLD. FINE. I DO NOT NEED IT."'
      })
    ]
  });
  addScene('ch8_deck_post', {
    title: 'CORE DOOR',
    music: 'boss',
    panels: [
      P('DR. FESSENDEN (TITAN CORE)', '"THE TITAN IS THE LAST SENTENCE."', { color: '#f43f5e' }),
      P('ROOK', '"THEN WE EDIT IT."', { color: '#facc15' })
    ]
  });
  addScene('ch8_titan_pre', {
    title: 'THREE LOCKS',
    music: 'orbital',
    panels: [
      P('OMEGA DINO-TITAN', '"LEFT CLAW. RIGHT CANNON. CORE."', { color: '#ef4444', pose: 'taunt', comp: 'wide' }),
      heroLine({
        rook: '"CLAW. CANNON. CORE. I CAN COUNT."',
        jack: '"BIG ENGINE. SAME RULE."',
        hanna: '"TAKE THE MACHINE OFF THE ANIMAL."',
        cyber: '"PART BREAK ORDER CONFIRMED. NO DRAMA."',
        kai: '"IT IS NOT A PACK. IT IS A CAGE THE SIZE OF A SKY."'
      })
    ]
  });
  addScene('ch8_titan_post', {
    title: 'THE SENTENCE BREAKS',
    music: 'orbital',
    panels: [
      P('DR. FESSENDEN', '"NO. MY TITAN. MY ORBIT."', { color: '#f43f5e', pose: 'hurt' }),
      P('HANNA', '"THE COLLARS JUST WENT DARK. ALL OF THEM."', { color: '#38bdf8' }),
      heroLine({
        rook: '"THEN WE WALK THE DECK AND MAKE SURE."',
        jack: '"I WANT TO HEAR THE CITY FROM UP HERE. THEN I WANT DOWN."',
        hanna: '"IF EVEN ONE LIGHT IS STILL ON, WE FIND IT."',
        cyber: '"CORE SILENT. CHECKING COLLAR NET. STANDBY."',
        kai: '"THEY ARE CALLING. NOT SCREAMING. CALLING."'
      })
    ]
  });
  addScene('ch8_silence_pre', {
    title: 'QUIET DECK',
    music: 'orbital',
    quiet: true,
    panels: [
      P('KAI', '"NO GUARDS. NO ROAR. JUST WIND THAT DOES NOT KNOW IT LOST."', { color: '#4ade80', comp: 'wide' }),
      heroLine({
        rook: '"WE CHECK EVERY CAGE. THEN WE GO HOME."',
        jack: '"SHIP CAN DRIFT. I WANT THE GARAGE LIGHT ON."',
        hanna: '"EMPTY COLLARS. I AM KEEPING ONE. SO I REMEMBER."',
        cyber: '"TIMELINE STABLE. I DO NOT KNOW WHAT TO DO WITH MY HANDS."',
        kai: '"HOME IS DOWN. THEY KNOW THE WAY."'
      })
    ]
  });
  addScene('ch8_silence_post', {
    title: 'STREETS, SHARED',
    music: 'street',
    panels: [
      P('ROOK', '"DINOS AND PEOPLE. SAME BLOCK. NOBODY OWNS IT."', { color: '#facc15' }),
      heroLine({
        rook: '"IF TROUBLE COMES BACK, IT KNOWS THE WAY TOO."',
        jack: '"GARAGE IS OPEN. BRING A BROKEN THING. OR A HUNGRY ONE."',
        hanna: '"SANCTUARY GATE IS UNLOCKED. SO IS MY PATIENCE, MOST DAYS."',
        cyber: '"I WILL STAY UNTIL MORNING. THEN I WILL SEE IF THE FUTURE KEPT ITS WORD."',
        kai: '"RUN FREE. I WILL BE CLOSE ENOUGH TO HEAR YOU."'
      })
    ]
  });

  // v17.0.0 #8 & #9: Stages 7-9 Story Scenes + 5-Hero Unique Boss Banter
  addScene('ch5_dockyards_pre', {
    title: 'RUST DOCKYARDS · PIER 9',
    music: 'harbor',
    panels: [
      P('HARBOR FOG', 'CRANES GROAN OVER SMUGGLER BARGE NINE. CAGED RAPTORS SLAM AGAINST RUSTED IRON.', { comp: 'wide', music: 'harbor' }),
      P('CAPT. IRONJAW', '"WHO LET STREET RATS ON MY PIER?! HOOK THE CHAIN — FEED THEM TO THE TIDE!"', { color: '#38bdf8', pose: 'taunt' }),
      heroLine({
        rook: '"NICE HARPOON, CAPTAIN. WATCH ME BEND IT AROUND YOUR NECK."',
        jack: '"THAT BARGE IS RUNNING STOLEN DIESEL AND STOLEN DINOS. BOTH STOP TONIGHT."',
        hanna: '"OPEN THOSE CARGO LOCKS OR I CUT THE HULL OPEN MYSELF."',
        cyber: '"MANIFEST SCAN: AMBER CARGO BOUND FOR QUARRY SITE 8. NEUTRALIZING CAPTAIN."',
        kai: '"THE HARBOR SMELLS LIKE FEAR AND SALT. LET THE CAGES BREATHE!"'
      })
    ]
  });
  addScene('ch5_dockyards_post', {
    title: 'SMUGGLER MANIFEST',
    music: 'harbor',
    panels: [
      P('CAPT. IRONJAW', '"UGH... CRUSHER ALREADY MOVED THE MAIN AMBER LODE TO THE QUARRY..."', { color: '#38bdf8' }),
      P('HANNA', '"THE BARGE STILL HAS CAGES BELOW DECK — AND A FULL SYNDICATE WEAPON LOCKER."', { color: '#38bdf8' }),
      heroLine({
        rook: '"ONE CALL BEFORE THE TIDE TURNS. THEN WE MARCH ON AMBER QUARRY."',
        jack: '"CHOOSE FAST. THE HARBOR CRANES ARE ALREADY SLIPPING."',
        hanna: '"LIVE HERD OR HEAVY IRON — WE LIVE WITH WHAT WE PICK."',
        cyber: '"TRAJECTORY LOCKED: AMBER QUARRY EXCAVATION PIT. AWAITING ORDER."',
        kai: '"LISTEN TO THE LOWER DECK. THEY KNOW WE ARE HERE."'
      })
    ]
  });
  addScene('ch5_quarry_pre', {
    title: 'AMBER QUARRY · EXCAVATION PIT',
    music: 'quarry',
    panels: [
      P('QUARRY SIREN', 'BLAZING SUNLIGHT OVER FOSSIL CANYON. DRILLS CHEW INTO ANCIENT AMBER VEINS.', { comp: 'wide', music: 'quarry' }),
      P('FOREMAN CRUSHER', '"FRESH BONES FOR MY ROTARY DRILL! NOBODY SHUTS DOWN MY DIG!"', { color: '#f59e0b', pose: 'taunt' }),
      heroLine({
        rook: '"YOUR DRILL IS LOUD, FOREMAN. MY UPPERCUT IS LOUDER."',
        jack: '"I HAVE REBUILT ENGINES BIGGER THAN THAT RIG. LET\'S SEE HOW IT CRACKS."',
        hanna: '"YOU ARE STRIP-MINING PREHISTORY TO FEED FESSENDEN\'S LAB. NOT ON MY WATCH."',
        cyber: '"SEISMIC WARNING: UNSTABLE BOULDER LEDGE ABOVE. STAY CLEAR OF AMBER POOLS."',
        kai: '"THE GROUND SHAKES WHEN HE DRILLS. THE STEGOSAURUS HERD IS FURIOUS."'
      })
    ]
  });
  addScene('ch5_quarry_post', {
    title: 'FOSSIL TELEMETRY',
    music: 'quarry',
    panels: [
      P('FOREMAN CRUSHER', '"GAAH... THE AMBER POWER CELLS ALREADY SHIPPED TO THE MUSEUM AND SUBSTATION..."', { color: '#f59e0b' }),
      heroLine({
        rook: '"THEN THE MUSEUM IS NEXT. WE TAKE THAT LAUNCH KEY BACK."',
        jack: '"DUST OFF THE BOOTS. ONE LESS SYNDICATE MINE STANDING."',
        hanna: '"THE QUARRY IS QUIET AGAIN. NOW WE LOCK DOWN THE MUSEUM."',
        cyber: '"AMBER CELL SIGNATURE TRACED TO MUSEUM VAULT AND GRID SUBSTATION 9."',
        kai: '"THE CANYON WIND CALMED DOWN. THE PACK CAN REST HERE."'
      })
    ]
  });
  addScene('ch6_substation_pre', {
    title: 'BLACKOUT SUBSTATION · GRID CORE',
    music: 'substation',
    panels: [
      P('HIGH-VOLTAGE HUM', 'BLUE ARCS CRACKLE ACROSS WET STEEL GRATES. THE CITY LIGHTS FLICKER.', { comp: 'wide', music: 'substation' }),
      P('OVERLOAD WARDEN', '"TEN MILLION VOLTS FEEDING THE CARRIER LAUNCH! STEP ON MY GRID AND FRY!"', { color: '#22d3ee', pose: 'taunt' }),
      heroLine({
        rook: '"YOU STOLE POWER FROM HALF THE CITY. TIME TO PULL YOUR PLUG."',
        jack: '"RUBBER SOLES AND IRON KNUCKLES — BRING YOUR TESLA COILS."',
        hanna: '"TIME THE FLOOR ARCS. WHEN THE COPPER GLOWS GOLD, JUMP OR MOVE!"',
        cyber: '"GRID CYCLE DETECTED: 4.4-SECOND SURGE. SHORT-CIRCUITING WARDEN CORE."',
        kai: '"THE RAIN MAKES THE SPARKS SING. WE STRIKE BETWEEN THE THUNDER."'
      })
    ]
  });
  addScene('ch6_substation_post', {
    title: 'BLACKOUT BROKEN',
    music: 'substation',
    panels: [
      P('GRID TELEMETRY', 'THE SUBSTATION BREAKERS DROP. STREETLIGHTS FLICKER BACK ON ACROSS DOWNTOWN.', { comp: 'radio' }),
      heroLine({
        rook: '"CARRIER LAUNCH DELAYED. NOW WE DROP INTO THE SEWERS BEFORE THE FLOOD PEAKS."',
        jack: '"LIGHTS ARE BACK ON AT THE GARAGE. THAT ALONE WAS WORTH THE SHOCK."',
        hanna: '"AUXILIARY POWER IS STILL RUNNING UNDERCITY DRAIN. WE FOLLOW THE CABLES."',
        cyber: '"MAIN GRID OFFLINE. REMAINING FEED ROUTES THROUGH SEWER SECTOR 6."',
        kai: '"THE HUM STOPPED. EVEN THE DILOPHOSAURUS CAN BREATHE AGAIN."'
      })
    ]
  });

  // Quiet / boss aliases already covered by pre/post.

  R.STORY_SCENES = SCENES;

  /* ------------------------------------------------------------------------
     In-stage barks — short, no pause
     ------------------------------------------------------------------------ */
  R.STORY_BARKS = {
    ch1_downtown: [
      { at: 'start', speaker: 'ROOK', text: 'RAIN ON THE SIGNS. KEEP MOVING.' },
      { at: 'zone', speaker: 'VICE', text: 'TOLL IS DUE.' }
    ],
    ch1_market: [
      { at: 'start', speaker: 'HANNA', text: 'CAGES FIRST. GUNS SECOND.' },
      { at: 'zone', speaker: 'KAI', text: 'THEY HEAR ME. COVER THE LEFT.' }
    ],
    ch1_garage: [
      { at: 'start', speaker: 'JACK', text: 'NOT THE CADILLAC. ANYTHING BUT THAT.' }
    ],
    ch2_highway: [
      { at: 'start', speaker: 'JACK', text: 'RIG AHEAD. HOLD THE LANE.' }
    ],
    ch2_ghosthold: [
      { at: 'start', speaker: 'HANNA', text: 'THIS CAR. NOBODY LEAVES IT.' },
      { at: 'zone', speaker: 'KAI', text: 'THEY ARE KNOCKING. STAY.' }
    ],
    ch3_citadel: [
      { at: 'start', speaker: 'KAI', text: 'FOG HIDES PITS. STEP WHERE I STEP.' }
    ],
    ch4_ashfall: [
      { at: 'start', speaker: 'CYBER-ROOK', text: 'COLLAPSE PATH EAST. DO NOT STOP FOR LOOT.' }
    ],
    ch4_floodcity: [
      { at: 'start', speaker: 'HANNA', text: 'CONFUSED DINOS. DROP THE POACHERS ONLY.' }
    ],
    ch5_dockyards: [
      { at: 'start', speaker: 'JACK', text: 'USE THE CARGO CRANES ON IRONJAW\'S CREW!' },
      { at: 'zone', speaker: 'IRONJAW', text: 'DROP THE CONTAINERS ON THEM!' }
    ],
    ch5_quarry: [
      { at: 'start', speaker: 'HANNA', text: 'WATCH FOR ROCKSLIDES — STICKY AMBER SLOWS EVERYONE!' },
      { at: 'zone', speaker: 'CRUSHER', text: 'MY ROTARY DRILL CHEWS STRAIGHT THROUGH HEROES!' }
    ],
    ch5_museum: [
      { at: 'start', speaker: 'ROOK', text: 'ALARM WILL CYCLE. MOVE BETWEEN IT.' }
    ],
    ch6_substation: [
      { at: 'start', speaker: 'CYBER-ROOK', text: 'GOLD FLASH MEANS FLOOR GRID ARCS IN ONE SECOND!' },
      { at: 'zone', speaker: 'WARDEN', text: 'HIGH VOLTAGE! NOBODY CROSSES MY SUBSTATION!' }
    ],
    ch6_floodgate: [
      { at: 'start', speaker: 'JACK', text: 'WHEN IT RISES, GET HIGH.' }
    ],
    ch7_ramp: [
      { at: 'start', speaker: 'KAI', text: 'NOTHING BOARDS. NOTHING.' }
    ],
    ch8_deck: [
      { at: 'start', speaker: 'CYBER-ROOK', text: 'CYAN PADS. LASERS LIE IF YOU WAIT.' }
    ],
    ch8_titan: [
      { at: 'start', speaker: 'ROOK', text: 'CLAW. CANNON. THEN THE HEART.' }
    ]
  };

  /* ------------------------------------------------------------------------
     Variants — applied only in Story Mode after loadStage
     ------------------------------------------------------------------------ */
  function Z(triggerX, lockX, spawns, extra) {
    return Object.assign({ triggerX: triggerX, lockX: lockX, spawns: spawns }, extra || {});
  }
  function S(type, side, z, delay) {
    return { type: type, side: side, z: z, delay: delay };
  }

  R.STORY_VARIANTS = {
    night_market: {
      remix: 1,
      weather: 'rain',
      title: 'NIGHT MARKET SWEEP',
      civilians: [{ x: 880, z: 370 }, { x: 1680, z: 450 }, { x: 2400, z: 390 }],
      zones: [
        Z(280, 120, [S('punk', 'right', 375, 0.1), S('knifer', 'right', 445, 0.5), S('raptor', 'left', 410, 1.1)]),
        Z(1080, 900, [S('medic', 'right', 390, 0.2), S('raptor', 'right', 440, 0.5), S('spitter', 'left', 370, 1.0), S('gunner', 'right', 420, 1.6)]),
        Z(1940, 1760, [S('phalanx', 'right', 400, 0.15), S('summoner', 'left', 380, 0.7), S('raptor', 'right', 450, 1.2)]),
        Z(2680, 2460, [S('brute_grab', 'right', 410, 0.3), S('brawler', 'left', 370, 1.0), S('knifer', 'right', 455, 1.8)], { boss: true })
      ]
    },
    garage_hold: {
      remix: 0,
      weather: null,
      title: 'GARAGE HOLD',
      zones: [
        Z(280, 120, [S('brawler', 'right', 380, 0.1), S('gunner', 'right', 440, 0.45), S('punk', 'left', 410, 1.0)]),
        Z(1080, 900, [S('grenadier', 'right', 390, 0.2), S('shielder', 'right', 430, 0.55), S('knifer', 'left', 370, 1.1)]),
        Z(1940, 1760, [S('brute_grab', 'right', 420, 0.2), S('medic', 'right', 380, 0.6), S('gunner', 'left', 450, 1.2)]),
        Z(2680, 2460, [S('phalanx', 'right', 400, 0.2), S('phalanx', 'right', 450, 0.4), S('summoner', 'left', 385, 1.0)], { boss: true })
      ]
    },
    rooftop_spotters: {
      remix: 1,
      weather: 'wind',
      title: 'ROOFTOP SPOTTERS',
      zones: [
        Z(280, 120, [S('sniper', 'right', 370, 0.2), S('punk', 'right', 440, 0.5), S('pterodactyl', 'left', 410, 1.0)]),
        Z(1080, 900, [S('summoner', 'right', 385, 0.2), S('sniper', 'left', 450, 0.7), S('tele_ninja', 'right', 410, 1.3)]),
        Z(1940, 1760, [S('sniper', 'right', 375, 0.15), S('gunner', 'right', 430, 0.5), S('pterodactyl', 'left', 400, 1.0)]),
        Z(2680, 2460, [S('bounty_hunter', 'right', 415, 0.35), S('sniper', 'left', 370, 1.2)], { boss: true })
      ]
    },
    ghost_hold: {
      remix: 1,
      weather: 'rain',
      title: 'GHOST LINE HOLD',
      zones: [
        Z(280, 120, [S('knifer', 'right', 380, 0.1), S('pterodactyl', 'right', 420, 0.5), S('gunner', 'left', 450, 1.0)]),
        Z(1120, 940, [S('phalanx', 'right', 400, 0.2), S('medic', 'right', 445, 0.55), S('summoner', 'left', 375, 1.1)], { midBoss: true }),
        Z(1940, 1760, [S('brute_grab', 'right', 410, 0.2), S('bomber_dino', 'left', 390, 0.7), S('pterodactyl', 'right', 450, 1.3)]),
        Z(2680, 2460, [S('turret_boss', 'right', 420, 0.4), S('knifer', 'left', 370, 1.5)], { boss: true })
      ]
    },
    rex_breach: {
      remix: 1,
      weather: 'fog',
      title: 'REACTOR BREACH',
      zones: [
        Z(280, 120, [S('burrower', 'right', 400, 0.2), S('raptor', 'right', 450, 0.5), S('spitter', 'left', 370, 1.0)]),
        Z(1100, 920, [S('ankylo', 'right', 420, 0.25), S('medic', 'right', 380, 0.7), S('phalanx', 'left', 440, 1.2)]),
        Z(1960, 1760, [S('summoner', 'right', 390, 0.2), S('bomber_dino', 'right', 445, 0.6), S('burrower', 'left', 410, 1.2)]),
        Z(2680, 2460, [S('boss_rex', 'right', 416, 0.45)], { boss: true })
      ]
    },
    ashfall: {
      remix: 0,
      weather: 'heat',
      title: 'ASHFALL RETREAT',
      civilians: [{ x: 760, z: 365 }, { x: 1500, z: 455 }, { x: 2300, z: 400 }],
      zones: [
        Z(280, 120, [S('spitter', 'right', 380, 0.1), S('grenadier', 'right', 440, 0.5), S('punk', 'left', 410, 1.0)]),
        Z(1080, 900, [S('sniper', 'right', 370, 0.2), S('ankylo', 'right', 430, 0.6), S('medic', 'left', 400, 1.1)]),
        Z(1940, 1760, [S('brute_grab', 'right', 415, 0.2), S('bomber_dino', 'left', 385, 0.7), S('summoner', 'right', 450, 1.2)]),
        Z(2680, 2460, [S('turret_boss', 'right', 418, 0.4), S('sniper', 'left', 370, 1.3)], { boss: true })
      ]
    },
    fallout_rain: {
      remix: 1,
      weather: 'rain',
      title: 'FALLOUT DOWNTOWN',
      civilians: [{ x: 920, z: 380 }, { x: 1880, z: 440 }],
      zones: [
        Z(280, 120, [S('raptor', 'right', 375, 0.1), S('spitter', 'right', 445, 0.5), S('punk', 'left', 410, 1.0)]),
        Z(1080, 900, [S('acid_spitter', 'right', 400, 0.2), S('medic', 'right', 370, 0.6), S('raptor', 'left', 450, 1.1)]),
        Z(1940, 1760, [S('phalanx', 'right', 410, 0.15), S('summoner', 'left', 385, 0.7), S('bomber_dino', 'right', 440, 1.2)]),
        Z(2680, 2460, [S('brute_grab', 'right', 420, 0.3), S('acid_spitter', 'left', 380, 1.0), S('brawler', 'right', 455, 1.7)], { boss: true })
      ]
    },
    zoo_after: {
      remix: 1,
      weather: null,
      title: 'ZOO AFTERHOURS',
      zones: [
        Z(280, 120, [S('tele_ninja', 'right', 380, 0.15), S('raptor', 'right', 440, 0.5), S('gunner', 'left', 410, 1.0)]),
        Z(1100, 920, [S('summoner', 'right', 390, 0.2), S('bomber_dino', 'right', 445, 0.55), S('medic', 'left', 375, 1.1)]),
        Z(1960, 1760, [S('phalanx', 'right', 400, 0.2), S('sniper', 'left', 370, 0.7), S('brute_grab', 'right', 450, 1.2)]),
        Z(2680, 2460, [S('boss_rival', 'right', 416, 0.4)], { boss: true })
      ]
    },
    museum_hold: {
      remix: 1,
      weather: null,
      title: 'NIGHT WING HOLD',
      zones: [
        Z(280, 120, [S('tele_ninja', 'right', 375, 0.1), S('gunner', 'right', 440, 0.5), S('knifer', 'left', 410, 1.0)]),
        Z(1100, 920, [S('turret_boss', 'right', 420, 0.3), S('medic', 'right', 380, 0.8)]),
        Z(1960, 1760, [S('tele_ninja', 'right', 390, 0.15), S('phalanx', 'right', 445, 0.5), S('sniper', 'left', 370, 1.0)]),
        Z(2680, 2460, [S('turret_boss', 'right', 418, 0.35), S('tele_ninja', 'left', 400, 1.2)], { boss: true })
      ]
    },
    floodgate: {
      remix: 0,
      weather: null,
      title: 'FLOODGATE SIEGE',
      zones: [
        Z(280, 120, [S('acid_spitter', 'right', 390, 0.15), S('burrower', 'right', 440, 0.55), S('knifer', 'left', 370, 1.0)]),
        Z(1100, 920, [S('brute_grab', 'right', 415, 0.2), S('acid_spitter', 'left', 380, 0.7), S('medic', 'right', 450, 1.1)]),
        Z(1960, 1760, [S('bomber_dino', 'right', 400, 0.2), S('phalanx', 'right', 445, 0.55), S('burrower', 'left', 375, 1.1)]),
        Z(2680, 2460, [S('turret_boss', 'right', 420, 0.35), S('acid_spitter', 'left', 390, 1.1)], { boss: true })
      ]
    },
    undercity_climb: {
      remix: 1,
      weather: null,
      title: 'UNDERCITY CLIMB',
      zones: [
        Z(280, 120, [S('burrower', 'right', 400, 0.15), S('knifer', 'right', 450, 0.5), S('spitter', 'left', 375, 1.0)]),
        Z(1100, 920, [S('tele_ninja', 'right', 385, 0.2), S('acid_spitter', 'right', 440, 0.6), S('gunner', 'left', 410, 1.1)]),
        Z(1960, 1760, [S('brute_grab', 'right', 420, 0.2), S('burrower', 'left', 390, 0.7), S('medic', 'right', 455, 1.2)]),
        Z(2680, 2460, [S('bounty_hunter', 'right', 416, 0.35), S('tele_ninja', 'left', 380, 1.2)], { boss: true })
      ]
    },
    launch_ramp: {
      remix: 1,
      weather: 'wind',
      title: 'LAUNCH RAMP DEFENSE',
      zones: [
        Z(280, 120, [S('bomber_dino', 'right', 390, 0.15), S('pterodactyl', 'right', 440, 0.5), S('gunner', 'left', 375, 1.0)]),
        Z(1100, 920, [S('brute_grab', 'right', 415, 0.2), S('sniper', 'left', 370, 0.7), S('phalanx', 'right', 450, 1.1)]),
        Z(1960, 1760, [S('summoner', 'right', 385, 0.2), S('bomber_dino', 'left', 430, 0.6), S('tele_ninja', 'right', 400, 1.2)]),
        Z(2680, 2460, [S('boss_sky', 'right', 416, 0.4)], { boss: true })
      ]
    },
    carrier_deck: {
      remix: 0,
      weather: null,
      title: 'CARRIER DECK',
      zones: [
        Z(280, 120, [S('brute_grab', 'right', 430, 0.15), S('bomber_dino', 'right', 400, 0.5), S('sniper', 'left', 375, 1.1)]),
        Z(1240, 1040, [S('phalanx', 'right', 420, 0.2), S('medic', 'right', 388, 0.55), S('turret_boss', 'right', 445, 1.0)], { midBoss: true }),
        Z(2180, 1980, [S('summoner', 'right', 388, 0.15), S('tele_ninja', 'left', 425, 0.55), S('brute_grab', 'right', 445, 1.1)]),
        Z(3040, 2840, [S('turret_boss', 'right', 418, 0.4), S('sniper', 'left', 375, 1.2)], { boss: true })
      ]
    },
    after_titan: {
      remix: 0,
      weather: null,
      title: 'QUIET DECK',
      zones: [
        Z(280, 120, [S('punk', 'right', 400, 0.2)]),
        Z(1240, 1040, [S('knifer', 'right', 410, 0.2), S('punk', 'left', 450, 0.8)]),
        Z(2180, 1980, [S('brawler', 'right', 416, 0.3)], { boss: true })
      ]
    }
  };

  /* ------------------------------------------------------------------------
     Progress + migration from v9.1 index saves
     ------------------------------------------------------------------------ */
  const STORY_SCHEMA = 2;

  function defaultProgress() {
    return {
      schema: STORY_SCHEMA,
      unlockedNode: 0,
      clearedNodes: [],
      clearedIds: [],
      introSeen: {},
      storyCleared: false,
      heroId: 'rook',
      scenesSeen: [],
      choices: {},
      chapterIntroSeen: {}
    };
  }

  function migrateProgress(raw) {
    const src = raw || {};
    const alreadyNew = src.schema >= STORY_SCHEMA && Array.isArray(src.clearedIds);
    const d = Object.assign(defaultProgress(), src);
    if (alreadyNew) {
      d.clearedNodes = (d.clearedIds || []).map(nodeIndexById).filter((i) => i >= 0);
      if (d.storyCleared) d.unlockedNode = R.STORY_NODES.length - 1;
      d.unlockedNode = Math.max(0, Math.min(R.STORY_NODES.length - 1, d.unlockedNode || 0));
      return d;
    }
    const oldCleared = Array.isArray(raw && raw.clearedNodes) ? raw.clearedNodes : [];
    const oldUnlocked = raw && typeof raw.unlockedNode === 'number' ? raw.unlockedNode : 0;
    const clearedIds = [];
    oldCleared.forEach((idx) => {
      const id = R.STORY_LEGACY_TO_ID[idx];
      if (id && clearedIds.indexOf(id) < 0) clearedIds.push(id);
    });
    if (raw && raw.storyCleared) {
      R.STORY_NODES.forEach((n) => {
        if (clearedIds.indexOf(n.id) < 0) clearedIds.push(n.id);
      });
    }
    let unlockedNode = 0;
    if (raw && raw.storyCleared) {
      unlockedNode = R.STORY_NODES.length - 1;
    } else {
      const legacyId = R.STORY_LEGACY_TO_ID[oldUnlocked] || R.STORY_LEGACY_TO_ID[0];
      unlockedNode = Math.max(0, nodeIndexById(legacyId));
      // Unlock inserted missions up through the mapped frontier so a mid-run save can continue.
      if (oldCleared.length) {
        const maxLegacy = Math.max.apply(null, oldCleared.concat([oldUnlocked]));
        const frontierId = R.STORY_LEGACY_TO_ID[Math.min(13, maxLegacy)] || legacyId;
        unlockedNode = Math.max(unlockedNode, nodeIndexById(frontierId));
      }
    }
    return {
      schema: STORY_SCHEMA,
      unlockedNode: unlockedNode,
      clearedIds: clearedIds,
      clearedNodes: clearedIds.map(nodeIndexById).filter((i) => i >= 0),
      introSeen: (raw && raw.introSeen) || {},
      storyCleared: !!(raw && raw.storyCleared),
      heroId: (raw && raw.heroId) || 'rook',
      scenesSeen: (raw && raw.scenesSeen) || [],
      choices: (raw && raw.choices) || {},
      chapterIntroSeen: (raw && raw.chapterIntroSeen) || {}
    };
  }

  R.StoryProgress = {
    load() {
      try {
        const raw = R.store.get('rook_v9_story', null);
        if (raw) {
          const parsed = JSON.parse(raw);
          const migrated = migrateProgress(parsed);
          if (!parsed || parsed.schema !== STORY_SCHEMA) this.save(migrated);
          return migrated;
        }
      } catch (_) {}
      return defaultProgress();
    },
    save(data) {
      const d = migrateProgress(data);
      d.clearedNodes = (d.clearedIds || []).map(nodeIndexById).filter((i) => i >= 0);
      R.store.set('rook_v9_story', JSON.stringify(d));
    },
    isUnlocked(nodeIdx) {
      return nodeIdx <= this.load().unlockedNode;
    },
    isCleared(nodeIdx) {
      const d = this.load();
      const node = R.STORY_NODES[nodeIdx];
      return !!(node && d.clearedIds.indexOf(node.id) >= 0);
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
    markSceneSeen(sceneId) {
      if (!sceneId) return;
      const d = this.load();
      d.scenesSeen = d.scenesSeen || [];
      if (d.scenesSeen.indexOf(sceneId) < 0) d.scenesSeen.push(sceneId);
      this.save(d);
    },
    hasSeenScene(sceneId) {
      const d = this.load();
      return !!(d.scenesSeen && d.scenesSeen.indexOf(sceneId) >= 0);
    },
    setChoice(choiceId, value) {
      const d = this.load();
      d.choices = d.choices || {};
      d.choices[choiceId] = value;
      this.save(d);
    },
    getChoice(choiceId) {
      const d = this.load();
      return d.choices ? d.choices[choiceId] : null;
    },
    completeNode(nodeIdx, heroId) {
      const d = this.load();
      const node = R.STORY_NODES[nodeIdx];
      if (node && d.clearedIds.indexOf(node.id) < 0) d.clearedIds.push(node.id);
      if (nodeIdx + 1 > d.unlockedNode && nodeIdx + 1 < R.STORY_NODES.length) {
        d.unlockedNode = nodeIdx + 1;
      }
      if (heroId) d.heroId = heroId;
      if (nodeIdx >= R.STORY_NODES.length - 1) {
        d.storyCleared = true;
        d.unlockedNode = R.STORY_NODES.length - 1;
        if (R.Progress && R.Progress.markCleared) R.Progress.markCleared();
        if (R.EndingGallery && heroId) R.EndingGallery.unlock(heroId);
        if (R.Achievements) R.Achievements.unlock('story_clear');
      }
      this.save(d);
      return this.load();
    },
    reset() {
      this.save(defaultProgress());
    }
  };

  /* ------------------------------------------------------------------------
     Runtime helpers used by entities / renderer / game
     ------------------------------------------------------------------------ */
  function currentHeroId() {
    const Wd = R.World;
    if (Wd && Wd.player && Wd.player.hero) return Wd.player.hero.id;
    if (Wd && R.HEROES && R.HEROES[Wd.heroIdx]) return R.HEROES[Wd.heroIdx].id;
    return 'rook';
  }

  function sceneById(id) {
    return SCENES[id] || null;
  }

  function markAndResolve(sceneId, heroId) {
    const sc = sceneById(sceneId);
    if (!sc) return null;
    if (R.StoryProgress) R.StoryProgress.markSceneSeen(sceneId);
    return {
      id: sceneId,
      title: sc.title,
      music: sc.music,
      choice: sc.choice || null,
      panels: resolvePanels(sc.panels, heroId || currentHeroId())
    };
  }

  function applyStoryChoiceEffects(node) {
    const Wd = R.World;
    if (!Wd || !node) return;
    const choices = (R.StoryProgress && R.StoryProgress.load().choices) || {};
    if (node.id === 'ch4_ashfall' && choices.citadel_fork === 'chase' && Wd.stageZones && Wd.stageZones[1]) {
      Wd.stageZones[1].spawns.push({ type: 'brute_grab', side: 'left', z: 400, delay: 1.4 });
    }
    if (node.id === 'ch7_babies' && choices.citadel_fork === 'nests') {
      Wd.rescueCount = Math.max(Wd.rescueCount || 0, 2);
    }
    if (node.id === 'ch5_museum' && choices.zoo_fork === 'vats' && Wd.stageZones && Wd.stageZones[1]) {
      Wd.stageZones[1].spawns = Wd.stageZones[1].spawns.filter((s) => s.type !== 'tele_ninja');
      Wd.alarmTimer = Math.max(Wd.alarmTimer || 0, 12);
    }
    if (node.id === 'ch5_museum' && choices.zoo_fork === 'intel') {
      Wd.gold = (Wd.gold || 0) + 80;
      Wd.alarmTimer = 2.2;
      if (Wd.stageZones && Wd.stageZones[1]) {
        Wd.stageZones[1].spawns.push({ type: 'gunner', side: 'left', z: 420, delay: 0.8 });
      }
    }
    if (node.id === 'ch5_quarry' || node.id === 'ch6_substation') {
      if (choices.harbor_fate === 'sink_barge') Wd.gold = (Wd.gold || 0) + 110;
      if (choices.harbor_fate === 'free_herd') Wd.rescueCount = (Wd.rescueCount || 0) + 2;
    }
    if (node.id === 'ch8_deck' && choices.board_fork === 'quiet' && Wd.stageZones && Wd.stageZones[0]) {
      Wd.stageZones[0].spawns = Wd.stageZones[0].spawns.slice(0, 2);
    }
    if (node.id === 'ch8_deck' && choices.board_fork === 'ram') {
      Wd.gold = (Wd.gold || 0) + 120;
      if (Wd.stageZones && Wd.stageZones[2]) Wd.stageZones[2].spawns.push({ type: 'tele_ninja', side: 'right', z: 400, delay: 1.5 });
    }
  }

  R.StoryCampaign = {
    resolvePanels: resolvePanels,
    nodeIndexById: nodeIndexById,
    sceneById: sceneById,
    currentHeroId: currentHeroId,
    markAndResolve: markAndResolve,

    chapterIntroScene(chapterIdx, heroId) {
      const ch = R.STORY_CHAPTERS[chapterIdx];
      if (!ch) return null;
      const id = 'chapter_' + ch.num + '_intro';
      if (R.StoryProgress) R.StoryProgress.markSceneSeen(id);
      return {
        id: id,
        title: ch.title,
        music: ch.music,
        panels: resolvePanels(ch.introPanels, heroId || currentHeroId())
      };
    },

    preSceneId(node) {
      if (!node) return null;
      if (node.id === 'ch3_breach') return 'ch3_breach_pre';
      return node.id + '_pre';
    },
    postSceneId(node) {
      if (!node) return null;
      return node.id + '_post';
    },
    choiceSceneId(node) {
      if (!node) return null;
      if (node.id === 'ch3_breach') return 'ch3_choice';
      if (node.id === 'ch5_after') return 'ch5_choice';
      if (node.id === 'ch7_ramp') return 'ch7_choice';
      return null;
    },
    quietSceneId(node) {
      if (!node) return null;
      if (node.id === 'ch4_ashfall') return 'ch4_quiet';
      if (node.id === 'ch6_floodgate') return 'ch6_quiet';
      return null;
    },

    applyAfterLoad() {
      const Wd = R.World;
      if (!Wd || !Wd.storyActive) return;
      const node = R.STORY_NODES[Wd.storyNodeIdx];
      if (!node) return;
      Wd.storyBark = null;
      Wd.storyBarkQueue = [];
      const barks = R.STORY_BARKS[node.id] || [];
      Wd.storyBarkQueue = barks.slice();
      if (barks[0] && barks[0].at === 'start') {
        Wd.storyBark = { speaker: barks[0].speaker, text: barks[0].text, t: 3.4 };
        Wd.storyBarkQueue.shift();
      }

      const variant = node.variant && R.STORY_VARIANTS[node.variant];
      if (!variant) {
        Wd.stageRemixIdx = Wd.storyBaseRemix || 0;
      } else if (typeof variant.remix === 'number') {
        Wd.stageRemixIdx = variant.remix;
      } else {
        Wd.stageRemixIdx = Wd.storyBaseRemix || 0;
      }
      if (!variant) {
        applyStoryChoiceEffects(node);
        return;
      }
      if (variant.weather !== undefined) Wd.weather = variant.weather;
      if (variant.civilians) {
        Wd.civilians = variant.civilians.map((c, i) => ({
          id: 'civ_story_' + i,
          x: c.x,
          z: c.z,
          rescued: false,
          fleeDir: 1,
          anim: 0,
          shoutT: 1.2
        }));
      }
      if (variant.zones) {
        Wd.stageZones = variant.zones.map((z) => ({
          triggerX: z.triggerX,
          lockX: z.lockX,
          boss: !!z.boss,
          midBoss: !!z.midBoss,
          elevator: false,
          alarm: false,
          flood: false,
          branchSpawns: null,
          triggered: false,
          cleared: false,
          spawns: z.spawns.map((s) => Object.assign({}, s))
        }));
      }

      applyStoryChoiceEffects(node);
      if (variant.title) Wd.storyStageTitle = variant.title;
    },

    tickBark(dt) {
      const Wd = R.World;
      if (!Wd || !Wd.storyActive) return;
      if (Wd.storyBark) {
        Wd.storyBark.t -= dt;
        if (Wd.storyBark.t <= 0) Wd.storyBark = null;
      }
      if (!Wd.storyBark && Wd.activeZone && Wd.storyBarkQueue && Wd.storyBarkQueue.length) {
        const next = Wd.storyBarkQueue[0];
        if (next.at === 'zone') {
          Wd.storyBarkQueue.shift();
          Wd.storyBark = { speaker: next.speaker, text: next.text, t: 2.8 };
        }
      }
    },

    archiveList() {
      const seen = (R.StoryProgress && R.StoryProgress.load().scenesSeen) || [];
      const list = [];
      R.STORY_CHAPTERS.forEach((ch) => {
        const id = 'chapter_' + ch.num + '_intro';
        if (seen.indexOf(id) >= 0) list.push({ id: id, title: ch.title, kind: 'intro' });
      });
      Object.keys(SCENES).forEach((id) => {
        if (seen.indexOf(id) >= 0) list.push({ id: id, title: SCENES[id].title, kind: SCENES[id].quiet ? 'quiet' : 'scene' });
      });
      const intros = R.HERO_STORY_INTROS || {};
      Object.keys(intros).forEach((hid) => {
        const id = 'hero_intro_' + hid;
        if (R.StoryProgress && R.StoryProgress.hasSeenIntro(hid)) {
          list.push({ id: id, title: intros[hid].headline, kind: 'hero' });
        }
      });
      return list;
    },

    panelsForArchive(sceneId, heroId) {
      if (sceneId.indexOf('chapter_') === 0) {
        const num = parseInt(sceneId.split('_')[1], 10);
        const ch = R.STORY_CHAPTERS[num - 1];
        return ch ? resolvePanels(ch.introPanels, heroId) : [];
      }
      if (sceneId.indexOf('hero_intro_') === 0) {
        const hid = sceneId.replace('hero_intro_', '');
        const intro = R.HERO_STORY_INTROS[hid];
        return intro ? resolvePanels(intro.panels.map((p) => Object.assign({ color: intro.accent }, p)), hid) : [];
      }
      const sc = SCENES[sceneId];
      return sc ? resolvePanels(sc.panels, heroId) : [];
    }
  };

  // Keep old stage-keyed table as a fallback for any leftover callers.
  R.STORY_BOSS_CUTSCENES = R.STORY_BOSS_CUTSCENES || {};
})(window.ROOK);
