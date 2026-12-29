'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS (v7.0.0 ULTIMATE CPS-1 MASTERPIECE EDITION)
   9-Stage Arcade Campaign + Secret Vault Boss + Branching Routes + Elevators:
     0. STAGE 1: CITY IN THE SEA (Rain Weather + Branch Split + Secret Vault!) — Boss: Vice The Butcher
     1. BONUS STAGE 1: SMASH THE CAR! (30s Classic Car Smash Bonus!)
     2. STAGE 2: JURASSIC HIGHWAY (1953 Turbo Cadillac!) — Boss: War Rig Mk-IV
     3. STAGE 3: SUBWAY EXPRESS (Night Train Roof + Tunnel Trap + Rain!) — Boss: Iron Conductor
     4. STAGE 3B: RAPTOR CHASE! (Mounted Raptor Race-Fight + Rival Riders!) — Boss: Alpha Rider
     5. BONUS STAGE 2: DRONE GALLERY! (20s Moving Target Gallery Bonus!)
     6. STAGE 4: SWAMP CITADEL (Fog Weather + Branch Split + Quicksand!) — Boss: Rex-Mech Alpha
     7. STAGE 5: VOLCANO CORE LAB (Heat Wave + Cargo Elevator + Lava Vents!) — Boss: Dr. Fessenden (2-Phase!)
     8. STAGE 6: NEON DINO ZOO ESCAPE (Postgame! Elevator + Rival Mirror!) — Final Boss: Apex Cyber-Rex
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  R.STAGES = [
    {
      id: 1,
      code: 'STAGE 1',
      title: 'CITY IN THE SEA',
      subtitle: 'DOWNTOWN NEON STREETS',
      theme: 'downtown',
      mode: 'brawler',
      music: 'street',
      weather: 'rain',
      length: 3500,
      branchAt: 1460,
      branchLabels: { upper: 'ROOFTOP ALLEY (ELITE GOLD)', lower: 'STREET MARKET (EXTRA HEAL)' },
      civilians: [
        { x: 960, z: 365 },
        { x: 2240, z: 455 }
      ],
      props: [
        { type: 'hydrant', x: 420, z: 346, drop: null },
        { type: 'neonSign', x: 520, z: 342, drop: { kind: 'item', id: 'token' } },
        { type: 'barrel', x: 580, z: 392, drop: { kind: 'weapon', id: 'katana' } },
        { type: 'gasPump', x: 890, z: 374, drop: { kind: 'item', id: 'gold' } },
        { type: 'chainCrate', x: 960, z: 455, drop: { kind: 'item', id: 'burger' } },
        { type: 'flameBarrel', x: 1220, z: 382, drop: { kind: 'weapon', id: 'uzi' } },
        // #26 Secret breakable Vault Door behind parked car opens Secret Boss Route!
        { type: 'secretVault', x: 1580, z: 342, drop: { kind: 'item', id: 'lore' } },
        { type: 'parkedCar', x: 1640, z: 386, drop: { kind: 'item', id: 'bbq' } },
        { type: 'hydrant', x: 1960, z: 344, drop: null },
        { type: 'dinoCage', x: 2060, z: 455, drop: null },
        { type: 'barrel', x: 2180, z: 428, drop: { kind: 'weapon', id: 'taser' } },
        { type: 'gasPump', x: 2580, z: 368, drop: { kind: 'weapon', id: 'cryo_bomb' } },
        { type: 'flameBarrel', x: 2660, z: 386, drop: { kind: 'weapon', id: 'bazooka' } },
        { type: 'crate', x: 2980, z: 472, drop: { kind: 'item', id: 'bbq' } }
      ],
      mounts: [{ x: 1120, z: 435 }],
      zones: [
        {
          triggerX: 280,
          lockX: 120,
          spawns: [
            { type: 'punk', side: 'right', z: 375, delay: 0.1 },
            { type: 'punk', side: 'right', z: 455, delay: 0.55 },
            { type: 'knifer', side: 'left', z: 410, delay: 1.4 }
          ]
        },
        {
          triggerX: 1080,
          lockX: 900,
          spawns: [
            { type: 'punk', side: 'right', z: 360, delay: 0.1 },
            { type: 'raptor', side: 'right', z: 440, delay: 0.5 },
            { type: 'grenadier', side: 'right', z: 395, delay: 1.15 },
            { type: 'brawler', side: 'left', z: 425, delay: 2.0 },
            { type: 'lasso_trap', side: 'right', z: 390, delay: 2.6 }
          ]
        },
        {
          triggerX: 1940,
          lockX: 1760,
          branchSpawns: {
            upper: [
              { type: 'phalanx', side: 'right', z: 390, delay: 0.15 },
              { type: 'medic', side: 'right', z: 445, delay: 0.6 },
              { type: 'raptor', side: 'left', z: 370, delay: 1.1 },
              { type: 'gunner', side: 'right', z: 425, delay: 1.8 }
            ],
            lower: [
              { type: 'raptor', side: 'right', z: 365, delay: 0.15 },
              { type: 'shielder', side: 'right', z: 415, delay: 0.65 },
              { type: 'raptor', side: 'left', z: 455, delay: 1.1 },
              { type: 'gunner', side: 'right', z: 380, delay: 1.8 },
              { type: 'punk', side: 'left', z: 445, delay: 2.5 }
            ]
          },
          spawns: [
            { type: 'raptor', side: 'right', z: 365, delay: 0.15 },
            { type: 'shielder', side: 'right', z: 415, delay: 0.65 },
            { type: 'raptor', side: 'left', z: 455, delay: 1.1 },
            { type: 'gunner', side: 'right', z: 380, delay: 1.8 },
            { type: 'punk', side: 'left', z: 445, delay: 2.5 }
          ]
        },
        {
          triggerX: 2680,
          lockX: 2460,
          boss: true,
          spawns: [
            { type: 'boss_vice', side: 'right', z: 410, delay: 0.35 },
            { type: 'punk', side: 'left', z: 360, delay: 2.5 },
            { type: 'knifer', side: 'right', z: 465, delay: 5.8 }
          ]
        }
      ]
    },
    {
      id: 'bonus',
      code: 'BONUS STAGE',
      title: 'SMASH THE CAR!',
      subtitle: 'WRECK THE SYNDICATE MUSCLE CAR IN 30 SECONDS',
      theme: 'downtown',
      mode: 'bonusCar',
      music: 'bonus',
      length: 960,
      timeLimit: 30,
      props: [
        { type: 'crate', x: 185, z: 445, drop: { kind: 'weapon', id: 'katana' } },
        { type: 'barrel', x: 785, z: 445, drop: { kind: 'weapon', id: 'uzi' } }
      ],
      zones: []
    },
    {
      id: 2,
      code: 'STAGE 2',
      title: 'JURASSIC HIGHWAY',
      subtitle: '1953 TURBO CADILLAC RAMPAGE',
      theme: 'highway',
      mode: 'cadillac',
      music: 'highway',
      length: 5600,
      bossAt: 4200,
      props: [],
      zones: []
    },
    {
      id: 3,
      code: 'STAGE 3',
      title: 'SUBWAY EXPRESS',
      subtitle: 'MIDNIGHT ROOFTOP TRAIN AMBUSH',
      theme: 'train',
      mode: 'brawler',
      music: 'train',
      weather: 'rain',
      length: 3400,
      hasTunnelTrap: true,
      civilians: [{ x: 1620, z: 385 }],
      props: [
        { type: 'crate', x: 460, z: 382, drop: { kind: 'weapon', id: 'uzi' } },
        { type: 'neonSign', x: 780, z: 346, drop: null },
        { type: 'flameBarrel', x: 860, z: 446, drop: { kind: 'item', id: 'burger' } },
        { type: 'chainCrate', x: 1320, z: 375, drop: { kind: 'weapon', id: 'flamethrower' } },
        { type: 'dinoCage', x: 1860, z: 455, drop: null },
        { type: 'flameBarrel', x: 1740, z: 392, drop: { kind: 'weapon', id: 'shotgun' } },
        { type: 'crate', x: 2140, z: 392, drop: { kind: 'item', id: 'bbq' } },
        { type: 'flameBarrel', x: 2660, z: 382, drop: { kind: 'weapon', id: 'bazooka' } },
        { type: 'crate', x: 2940, z: 466, drop: { kind: 'item', id: 'bbq' } }
      ],
      mounts: [{ x: 1420, z: 430 }],
      zones: [
        {
          triggerX: 280,
          lockX: 120,
          spawns: [
            { type: 'knifer', side: 'right', z: 375, delay: 0.1 },
            { type: 'pterodactyl', side: 'right', z: 410, delay: 0.55 },
            { type: 'gunner', side: 'right', z: 448, delay: 0.9 },
            { type: 'punk', side: 'left', z: 410, delay: 1.5 }
          ]
        },
        {
          triggerX: 1120,
          lockX: 940,
          midBoss: true,
          spawns: [
            { type: 'brawler', side: 'right', z: 395, delay: 0.15 },
            { type: 'phalanx', side: 'right', z: 435, delay: 0.45 },
            { type: 'summoner', side: 'left', z: 380, delay: 1.2 },
            { type: 'pterodactyl', side: 'right', z: 425, delay: 2.0 }
          ]
        },
        {
          triggerX: 1940,
          lockX: 1760,
          spawns: [
            { type: 'raptor', side: 'left', z: 375, delay: 0.15 },
            { type: 'spitter', side: 'right', z: 448, delay: 0.65 },
            { type: 'medic', side: 'right', z: 400, delay: 1.3 },
            { type: 'pterodactyl', side: 'left', z: 445, delay: 2.1 }
          ]
        },
        {
          triggerX: 2680,
          lockX: 2440,
          boss: true,
          spawns: [
            { type: 'boss_conductor', side: 'right', z: 412, delay: 0.4 },
            { type: 'knifer', side: 'left', z: 365, delay: 3.2 }
          ]
        }
      ]
    },
    {
      // #23 Dedicated Mounted Raptor Chase Stage!
      id: 'raptorChase',
      code: 'STAGE 3B',
      title: 'RAPTOR CANYON CHASE',
      subtitle: 'MOUNTED RAPTOR RACE-FIGHT VS RIVAL RIDERS',
      theme: 'jungle',
      mode: 'raptorChase',
      music: 'highway',
      length: 4400,
      props: [],
      zones: []
    },
    {
      id: 'bonus2',
      code: 'BONUS STAGE 2',
      title: 'DRONE GALLERY!',
      subtitle: 'SMASH OR BLAST 15 TARGET DRONES IN 20 SECONDS',
      theme: 'downtown',
      mode: 'bonusTarget',
      music: 'bonus',
      length: 960,
      timeLimit: 20,
      props: [
        { type: 'crate', x: 190, z: 455, drop: { kind: 'weapon', id: 'flamethrower' } },
        { type: 'barrel', x: 770, z: 455, drop: { kind: 'weapon', id: 'bazooka' } }
      ],
      zones: []
    },
    {
      id: 4,
      code: 'STAGE 4',
      title: 'SWAMP CITADEL',
      subtitle: 'JURASSIC RUINS & QUICKSAND BIO-LAB',
      theme: 'jungle',
      mode: 'brawler',
      music: 'jungle',
      weather: 'fog',
      length: 3500,
      branchAt: 1480,
      branchLabels: { upper: 'DINO NEST (CRYO + GOLD)', lower: 'RUINS FLOOR (BBQ + MOUNT)' },
      traps: [
        { type: 'mud', x: 760, z: 420, w: 185 },
        { type: 'mud', x: 1840, z: 400, w: 200 }
      ],
      props: [
        { type: 'crate', x: 500, z: 375, drop: { kind: 'weapon', id: 'taser' } },
        { type: 'flameBarrel', x: 900, z: 455, drop: { kind: 'item', id: 'burger' } },
        { type: 'dinoCage', x: 1180, z: 448, drop: null },
        { type: 'chainCrate', x: 1320, z: 365, drop: { kind: 'weapon', id: 'cryo_bomb' } },
        { type: 'barrel', x: 1740, z: 465, drop: { kind: 'item', id: 'bbq' } },
        { type: 'flameBarrel', x: 2140, z: 380, drop: { kind: 'weapon', id: 'bazooka' } },
        { type: 'dinoCage', x: 2740, z: 465, drop: null },
        { type: 'barrel', x: 2560, z: 465, drop: { kind: 'weapon', id: 'katana' } },
        { type: 'crate', x: 2820, z: 360, drop: { kind: 'item', id: 'bbq' } },
        { type: 'barrel', x: 3060, z: 470, drop: { kind: 'item', id: 'gold' } }
      ],
      mounts: [{ x: 1620, z: 440 }],
      zones: [
        {
          triggerX: 280,
          lockX: 120,
          spawns: [
            { type: 'raptor', side: 'right', z: 380, delay: 0.1 },
            { type: 'ankylo', side: 'right', z: 445, delay: 0.6 },
            { type: 'pterodactyl', side: 'left', z: 405, delay: 1.4 }
          ]
        },
        {
          triggerX: 1120,
          lockX: 940,
          midBoss: true,
          spawns: [
            { type: 'phalanx', side: 'right', z: 380, delay: 0.1 },
            { type: 'ankylo', side: 'left', z: 450, delay: 0.65 },
            { type: 'spitter', side: 'right', z: 420, delay: 1.2 },
            { type: 'medic', side: 'right', z: 385, delay: 2.0 }
          ]
        },
        {
          triggerX: 1960,
          lockX: 1780,
          branchSpawns: {
            upper: [
              { type: 'ankylo', side: 'right', z: 390, delay: 0.1 },
              { type: 'spitter', side: 'left', z: 445, delay: 0.6 },
              { type: 'summoner', side: 'right', z: 410, delay: 1.2 },
              { type: 'raptor', side: 'left', z: 375, delay: 1.8 }
            ],
            lower: [
              { type: 'gunner', side: 'right', z: 365, delay: 0.1 },
              { type: 'brawler', side: 'left', z: 445, delay: 0.6 },
              { type: 'pterodactyl', side: 'right', z: 410, delay: 1.3 },
              { type: 'raptor', side: 'left', z: 460, delay: 2.2 }
            ]
          },
          spawns: [
            { type: 'gunner', side: 'right', z: 365, delay: 0.1 },
            { type: 'brawler', side: 'left', z: 445, delay: 0.6 },
            { type: 'pterodactyl', side: 'right', z: 410, delay: 1.3 },
            { type: 'ankylo', side: 'right', z: 390, delay: 2.1 },
            { type: 'raptor', side: 'left', z: 460, delay: 2.9 }
          ]
        },
        {
          triggerX: 2740,
          lockX: 2540,
          boss: true,
          spawns: [
            { type: 'boss_rex', side: 'right', z: 415, delay: 0.45 },
            { type: 'raptor', side: 'left', z: 375, delay: 3.5 }
          ]
        }
      ]
    },
    {
      id: 5,
      code: 'STAGE 5',
      title: 'VOLCANO CORE LAB',
      subtitle: 'MOLTEN ELEVATOR & DR. FESSENDEN LAB',
      theme: 'volcano',
      mode: 'brawler',
      music: 'volcano',
      weather: 'heat',
      length: 3650,
      traps: [
        { type: 'lavaVent', x: 740, z: 392 },
        { type: 'lavaVent', x: 1580, z: 448 },
        { type: 'lavaVent', x: 2420, z: 412 }
      ],
      props: [
        { type: 'crate', x: 460, z: 376, drop: { kind: 'weapon', id: 'katana' } },
        { type: 'gasPump', x: 820, z: 368, drop: { kind: 'item', id: 'gold' } },
        { type: 'flameBarrel', x: 880, z: 455, drop: { kind: 'item', id: 'burger' } },
        { type: 'crate', x: 1240, z: 375, drop: { kind: 'weapon', id: 'flamethrower' } },
        { type: 'dinoCage', x: 1460, z: 455, drop: null },
        { type: 'barrel', x: 1780, z: 400, drop: { kind: 'item', id: 'bbq' } },
        { type: 'flameBarrel', x: 2180, z: 378, drop: { kind: 'weapon', id: 'taser' } },
        { type: 'crate', x: 2620, z: 460, drop: { kind: 'weapon', id: 'bazooka' } },
        { type: 'dinoCage', x: 2960, z: 460, drop: null },
        { type: 'crate', x: 3120, z: 365, drop: { kind: 'item', id: 'bbq' } },
        { type: 'barrel', x: 3340, z: 465, drop: { kind: 'item', id: 'gold' } }
      ],
      mounts: [{ x: 1340, z: 440 }],
      zones: [
        {
          triggerX: 280,
          lockX: 120,
          spawns: [
            { type: 'shielder', side: 'right', z: 382, delay: 0.1 },
            { type: 'grenadier', side: 'right', z: 450, delay: 0.65 },
            { type: 'pterodactyl', side: 'left', z: 405, delay: 1.35 }
          ]
        },
        {
          // #22 Vertical Cargo Elevator Section!
          triggerX: 1140,
          lockX: 960,
          elevator: true,
          midBoss: true,
          spawns: [
            { type: 'phalanx', side: 'right', z: 435, delay: 0.2 },
            { type: 'summoner', side: 'left', z: 382, delay: 0.8 },
            { type: 'spitter', side: 'right', z: 410, delay: 1.5 },
            { type: 'medic', side: 'left', z: 455, delay: 2.3 }
          ]
        },
        {
          triggerX: 2020,
          lockX: 1840,
          spawns: [
            { type: 'pterodactyl', side: 'right', z: 380, delay: 0.1 },
            { type: 'phalanx', side: 'right', z: 445, delay: 0.6 },
            { type: 'ankylo', side: 'left', z: 412, delay: 1.3 },
            { type: 'gunner', side: 'right', z: 372, delay: 2.1 },
            { type: 'raptor', side: 'left', z: 458, delay: 2.8 }
          ]
        },
        {
          triggerX: 2880,
          lockX: 2680,
          boss: true,
          spawns: [
            { type: 'boss_fessenden', side: 'right', z: 415, delay: 0.5 },
            { type: 'raptor', side: 'left', z: 372, delay: 4.0 }
          ]
        }
      ]
    },
    {
      // #19 Postgame Stage 6: Neon Dino Zoo Escape (unlocked after clearing the game!)
      id: 6,
      code: 'STAGE 6',
      title: 'NEON DINO ZOO',
      subtitle: 'POSTGAME BIODOME ESCAPE & APEX CLONE',
      theme: 'zoo',
      mode: 'brawler',
      music: 'zoo',
      weather: 'rain',
      postgame: true,
      length: 3750,
      civilians: [
        { x: 640, z: 390 },
        { x: 2100, z: 445 }
      ],
      traps: [
        { type: 'lavaVent', x: 1460, z: 425 },
        { type: 'mud', x: 2360, z: 415, w: 170 }
      ],
      props: [
        { type: 'neonSign', x: 420, z: 342, drop: { kind: 'weapon', id: 'cryo_bomb' } },
        { type: 'chainCrate', x: 680, z: 452, drop: { kind: 'weapon', id: 'katana' } },
        { type: 'gasPump', x: 1080, z: 375, drop: { kind: 'item', id: 'bbq' } },
        { type: 'dinoCage', x: 1520, z: 460, drop: null },
        { type: 'crate', x: 1860, z: 378, drop: { kind: 'weapon', id: 'flamethrower' } },
        { type: 'neonSign', x: 2220, z: 344, drop: { kind: 'item', id: 'lore' } },
        { type: 'flameBarrel', x: 2640, z: 448, drop: { kind: 'weapon', id: 'bazooka' } },
        { type: 'crate', x: 3180, z: 382, drop: { kind: 'item', id: 'bbq' } }
      ],
      mounts: [{ x: 1740, z: 438 }],
      zones: [
        {
          triggerX: 280,
          lockX: 120,
          spawns: [
            { type: 'raptor', side: 'right', z: 385, delay: 0.1 },
            { type: 'phalanx', side: 'right', z: 440, delay: 0.5 },
            { type: 'summoner', side: 'left', z: 400, delay: 1.2 },
            { type: 'pterodactyl', side: 'right', z: 375, delay: 1.9 }
          ]
        },
        {
          // #13 Rival Mirror Boss Ambush on Zoo Elevator!
          triggerX: 1220,
          lockX: 1020,
          elevator: true,
          midBoss: true,
          spawns: [
            { type: 'boss_rival', side: 'right', z: 410, delay: 0.35 }
          ]
        },
        {
          triggerX: 2120,
          lockX: 1920,
          spawns: [
            { type: 'ankylo', side: 'right', z: 445, delay: 0.15 },
            { type: 'medic', side: 'right', z: 385, delay: 0.6 },
            { type: 'spitter', side: 'left', z: 415, delay: 1.25 },
            { type: 'phalanx', side: 'right', z: 435, delay: 2.0 }
          ]
        },
        {
          triggerX: 2980,
          lockX: 2780,
          boss: true,
          spawns: [
            { type: 'boss_apex', side: 'right', z: 415, delay: 0.5 },
            { type: 'raptor', side: 'left', z: 375, delay: 4.5 }
          ]
        }
      ]
    },
    {
      // v17.0.0 #5 Stage 7: Rust Dockyards (Container Harbor, Cargo Crane Drops & Capt. Ironjaw!)
      id: 7,
      code: 'STAGE 7',
      title: 'RUST DOCKYARDS',
      subtitle: 'HARBOR PIER · CARGO CRANE DROPS & SMUGGLER BARGE',
      theme: 'dockyards',
      mode: 'brawler',
      music: 'harbor',
      weather: 'fog',
      harborBarge: true,
      length: 3650,
      civilians: [
        { x: 760, z: 392 },
        { x: 2140, z: 452 }
      ],
      switches: [
        { type: 'crane', x: 1120, z: 348, label: 'CARGO CRANE' },
        { type: 'crane', x: 2420, z: 348, label: 'BARGE HOIST' }
      ],
      rookLetters: [
        { letter: 'R', x: 540, z: 370 },
        { letter: 'O', x: 1420, z: 465 },
        { letter: 'O', x: 2280, z: 368 },
        { letter: 'K', x: 3060, z: 448 }
      ],
      mounts: [
        { kind: 'raptor', x: 1620, z: 432 }
      ],
      props: [
        { type: 'crate', x: 460, z: 382, drop: { kind: 'weapon', id: 'pipe' } },
        { type: 'flameBarrel', x: 960, z: 445, drop: { kind: 'item', id: 'gold' } },
        { type: 'chainCrate', x: 1320, z: 372, drop: { kind: 'item', id: 'meat' } },
        { type: 'envSign', x: 1740, z: 348, drop: { kind: 'weapon', id: 'env_pipe' } },
        { type: 'crate', x: 2120, z: 380, drop: { kind: 'weapon', id: 'shotgun' } },
        { type: 'flameBarrel', x: 2580, z: 440, drop: { kind: 'item', id: 'roast' } },
        { type: 'crate', x: 3040, z: 378, drop: { kind: 'item', id: 'meat' } }
      ],
      zones: [
        {
          triggerX: 460,
          lockX: 240,
          spawns: [
            { type: 'punk', side: 'right', z: 385, delay: 0.1 },
            { type: 'brawler', side: 'right', z: 445, delay: 0.5 },
            { type: 'knifer', side: 'left', z: 410, delay: 1.0 },
            { type: 'raptor', side: 'right', z: 375, delay: 1.6 }
          ]
        },
        {
          triggerX: 1260,
          lockX: 1040,
          spawns: [
            { type: 'shielder', side: 'right', z: 420, delay: 0.15 },
            { type: 'gunner', side: 'right', z: 370, delay: 0.55 },
            { type: 'brute', side: 'left', z: 445, delay: 1.1 },
            { type: 'bomberDino', side: 'right', z: 400, delay: 1.75 }
          ]
        },
        {
          triggerX: 2180,
          lockX: 1960,
          spawns: [
            { type: 'commander', side: 'right', z: 415, delay: 0.15 },
            { type: 'phalanx', side: 'right', z: 450, delay: 0.6 },
            { type: 'spitter', side: 'left', z: 385, delay: 1.1 },
            { type: 'counterfighter', side: 'right', z: 420, delay: 1.8 }
          ]
        },
        {
          triggerX: 3040,
          lockX: 2820,
          boss: true,
          spawns: [
            { type: 'boss_ironjaw', side: 'right', z: 415, delay: 0.5 },
            { type: 'punk', side: 'left', z: 375, delay: 4.5 }
          ]
        }
      ]
    },
    {
      // v17.0.0 #6 Stage 8: Amber Quarry (Daylight Canyon, Boulder Landslides, Amber Pools & Foreman Crusher!)
      id: 8,
      code: 'STAGE 8',
      title: 'AMBER QUARRY',
      subtitle: 'FOSSIL EXCAVATION PIT · BOULDER LANDSLIDES & AMBER VENTS',
      theme: 'quarry',
      mode: 'brawler',
      music: 'quarry',
      weather: 'heat',
      quarryHazard: true,
      length: 3700,
      civilians: [
        { x: 820, z: 430 },
        { x: 2260, z: 388 }
      ],
      switches: [
        { type: 'gate', x: 1180, z: 348, label: 'BLAST GATE' },
        { type: 'crane', x: 2380, z: 348, label: 'QUARRY HOIST' }
      ],
      rookLetters: [
        { letter: 'R', x: 560, z: 458 },
        { letter: 'O', x: 1460, z: 372 },
        { letter: 'O', x: 2340, z: 462 },
        { letter: 'K', x: 3120, z: 375 }
      ],
      mounts: [
        { kind: 'stego', x: 1480, z: 438 }
      ],
      props: [
        { type: 'crate', x: 480, z: 386, drop: { kind: 'weapon', id: 'bat' } },
        { type: 'flameBarrel', x: 940, z: 438, drop: { kind: 'item', id: 'gold' } },
        { type: 'chainCrate', x: 1380, z: 378, drop: { kind: 'item', id: 'meat' } },
        { type: 'crate', x: 1920, z: 450, drop: { kind: 'weapon', id: 'machete' } },
        { type: 'flameBarrel', x: 2480, z: 382, drop: { kind: 'item', id: 'roast' } },
        { type: 'crate', x: 3060, z: 440, drop: { kind: 'item', id: 'meat' } }
      ],
      zones: [
        {
          triggerX: 480,
          lockX: 260,
          spawns: [
            { type: 'brawler', side: 'right', z: 405, delay: 0.1 },
            { type: 'ankylo', side: 'right', z: 445, delay: 0.5 },
            { type: 'burrower', side: 'left', z: 380, delay: 1.0 },
            { type: 'grenadier', side: 'right', z: 425, delay: 1.6 }
          ]
        },
        {
          triggerX: 1320,
          lockX: 1100,
          spawns: [
            { type: 'brute', side: 'right', z: 430, delay: 0.15 },
            { type: 'raptor', side: 'left', z: 385, delay: 0.55 },
            { type: 'trapper', side: 'right', z: 410, delay: 1.15 },
            { type: 'sniper', side: 'right', z: 365, delay: 1.75 }
          ]
        },
        {
          triggerX: 2240,
          lockX: 2020,
          spawns: [
            { type: 'ankylo', side: 'right', z: 440, delay: 0.15 },
            { type: 'medic', side: 'right', z: 375, delay: 0.55 },
            { type: 'phalanx', side: 'left', z: 420, delay: 1.15 },
            { type: 'pterodactyl', side: 'right', z: 380, delay: 1.75 }
          ]
        },
        {
          triggerX: 3080,
          lockX: 2860,
          boss: true,
          spawns: [
            { type: 'boss_crusher', side: 'right', z: 420, delay: 0.5 },
            { type: 'burrower', side: 'left', z: 380, delay: 4.5 }
          ]
        }
      ]
    },
    {
      // v17.0.0 #7 Stage 9: Blackout Substation (Tesla Floor Grids, Generator Overload & Overload Warden!)
      id: 9,
      code: 'STAGE 9',
      title: 'BLACKOUT SUBSTATION',
      subtitle: 'HIGH-VOLTAGE GRID CORE · TESLA FLOOR ARCS & OVERLOAD',
      theme: 'substation',
      mode: 'brawler',
      music: 'substation',
      weather: 'rain',
      substationGrid: true,
      length: 3750,
      civilians: [
        { x: 780, z: 388 },
        { x: 2240, z: 448 }
      ],
      switches: [
        { type: 'sprinkler', x: 1160, z: 348, label: 'GRID BREAKER' },
        { type: 'gate', x: 2440, z: 348, label: 'TESLA SHUNT' }
      ],
      rookLetters: [
        { letter: 'R', x: 540, z: 372 },
        { letter: 'O', x: 1480, z: 465 },
        { letter: 'O', x: 2360, z: 374 },
        { letter: 'K', x: 3160, z: 452 }
      ],
      mounts: [
        { kind: 'dilo', x: 1680, z: 432 }
      ],
      props: [
        { type: 'crate', x: 460, z: 384, drop: { kind: 'weapon', id: 'shotgun' } },
        { type: 'flameBarrel', x: 960, z: 442, drop: { kind: 'item', id: 'gold' } },
        { type: 'chainCrate', x: 1380, z: 376, drop: { kind: 'item', id: 'meat' } },
        { type: 'crate', x: 1960, z: 448, drop: { kind: 'weapon', id: 'katana' } },
        { type: 'flameBarrel', x: 2540, z: 386, drop: { kind: 'item', id: 'roast' } },
        { type: 'crate', x: 3100, z: 442, drop: { kind: 'item', id: 'meat' } }
      ],
      zones: [
        {
          triggerX: 460,
          lockX: 240,
          spawns: [
            { type: 'shielder', side: 'right', z: 410, delay: 0.1 },
            { type: 'sniper', side: 'right', z: 368, delay: 0.5 },
            { type: 'ninja', side: 'left', z: 438, delay: 1.0 },
            { type: 'counterfighter', side: 'right', z: 400, delay: 1.6 }
          ]
        },
        {
          triggerX: 1340,
          lockX: 1120,
          spawns: [
            { type: 'phalanx', side: 'right', z: 425, delay: 0.15 },
            { type: 'summoner', side: 'right', z: 375, delay: 0.55 },
            { type: 'raptor', side: 'left', z: 445, delay: 1.15 },
            { type: 'gunner', side: 'right', z: 390, delay: 1.7 }
          ]
        },
        {
          triggerX: 2260,
          lockX: 2040,
          spawns: [
            { type: 'commander', side: 'right', z: 415, delay: 0.15 },
            { type: 'medic', side: 'right', z: 370, delay: 0.55 },
            { type: 'brute', side: 'left', z: 442, delay: 1.15 },
            { type: 'bomberDino', side: 'right', z: 402, delay: 1.75 }
          ]
        },
        {
          triggerX: 3120,
          lockX: 2900,
          boss: true,
          spawns: [
            { type: 'boss_warden', side: 'right', z: 415, delay: 0.5 },
            { type: 'ninja', side: 'left', z: 375, delay: 4.5 }
          ]
        }
      ]
    },
    {
      // #31 Stage 10: Dino Museum Night Heist (Alarm Waves + Sniper + Blink Ninja + Turret Mini-Boss!)
      id: 10,
      code: 'STAGE 10',
      title: 'DINO MUSEUM',
      subtitle: 'NIGHT HEIST · ALARM LASER WAVES',
      theme: 'museum',
      mode: 'brawler',
      music: 'museum',
      weather: 'none',
      alarmHeist: true,
      length: 3650,
      civilians: [
        { x: 720, z: 392 },
        { x: 2050, z: 446 }
      ],
      switches: [
        { type: 'gate', x: 1040, z: 348, label: 'LASER GATE' },
        { type: 'sprinkler', x: 2260, z: 348, label: 'SPRINKLER' }
      ],
      rookLetters: [
        { letter: 'R', x: 520, z: 368 },
        { letter: 'O', x: 1380, z: 468 },
        { letter: 'O', x: 2220, z: 372 },
        { letter: 'K', x: 3060, z: 455 }
      ],
      props: [
        { type: 'pullSign', x: 420, z: 360, drop: null },
        { type: 'crate', x: 640, z: 445, drop: { kind: 'weapon', id: 'katana' } },
        { type: 'mimicCrate', x: 960, z: 418, drop: { kind: 'item', id: 'gold' } },
        { type: 'neonSign', x: 1280, z: 346, drop: { kind: 'weapon', id: 'cryo_bomb' } },
        { type: 'barrel', x: 1680, z: 452, drop: { kind: 'item', id: 'bbq' } },
        { type: 'pullPipe', x: 2040, z: 366, drop: null },
        { type: 'chainCrate', x: 2480, z: 438, drop: { kind: 'weapon', id: 'taser' } },
        { type: 'crate', x: 2980, z: 382, drop: { kind: 'item', id: 'bbq' } }
      ],
      mounts: [{ x: 1560, z: 438 }],
      zones: [
        {
          triggerX: 280,
          lockX: 120,
          alarm: true,
          spawns: [
            { type: 'sniper', side: 'right', z: 380, delay: 0.15 },
            { type: 'tele_ninja', side: 'right', z: 445, delay: 0.6 },
            { type: 'raptor', side: 'left', z: 405, delay: 1.3 },
            { type: 'bomber_dino', side: 'right', z: 430, delay: 2.0 }
          ]
        },
        {
          triggerX: 1220,
          lockX: 1020,
          midBoss: true,
          alarm: true,
          spawns: [
            { type: 'turret_boss', side: 'right', z: 418, delay: 0.25 },
            { type: 'tele_ninja', side: 'left', z: 380, delay: 1.4 }
          ]
        },
        {
          triggerX: 2140,
          lockX: 1940,
          alarm: true,
          spawns: [
            { type: 'sniper', side: 'right', z: 372, delay: 0.1 },
            { type: 'brute_grab', side: 'right', z: 440, delay: 0.65 },
            { type: 'lasso_trap', side: 'left', z: 400, delay: 1.6 },
            { type: 'bomber_dino', side: 'left', z: 412, delay: 1.4 },
            { type: 'medic', side: 'right', z: 392, delay: 2.1 }
          ]
        },
        {
          triggerX: 2920,
          lockX: 2720,
          boss: true,
          spawns: [
            { type: 'boss_museum', side: 'right', z: 415, delay: 0.45 },
            { type: 'tele_ninja', side: 'left', z: 380, delay: 4.5 }
          ]
        }
      ]
    },
    {
      // #32 Stage 11: Sewer Flood (Rising Water Timer Sections + Acid Spitter + Burrower!)
      id: 8,
      code: 'STAGE 11',
      title: 'SEWER FLOOD',
      subtitle: 'TOXIC TUNNELS · RISING WATER SURGE',
      theme: 'sewer',
      mode: 'brawler',
      music: 'sewer',
      weather: 'fog',
      floodTimer: true,
      length: 3650,
      civilians: [
        { x: 860, z: 388 },
        { x: 2240, z: 440 }
      ],
      switches: [
        { type: 'sprinkler', x: 960, z: 350, label: 'DRAIN VALVE' },
        { type: 'crane', x: 2180, z: 348, label: 'SLUDGE CRANE' }
      ],
      rookLetters: [
        { letter: 'R', x: 460, z: 455 },
        { letter: 'O', x: 1320, z: 368 },
        { letter: 'O', x: 2180, z: 462 },
        { letter: 'K', x: 3020, z: 374 }
      ],
      traps: [
        { type: 'mud', x: 1120, z: 425, w: 170 },
        { type: 'mud', x: 2420, z: 415, w: 170 }
      ],
      props: [
        { type: 'pullPipe', x: 390, z: 362, drop: null },
        { type: 'flameBarrel', x: 740, z: 448, drop: { kind: 'weapon', id: 'flamethrower' } },
        { type: 'mimicCrate', x: 1160, z: 390, drop: { kind: 'item', id: 'burger' } },
        { type: 'crate', x: 1620, z: 455, drop: { kind: 'weapon', id: 'cryo_bomb' } },
        { type: 'gasPump', x: 2060, z: 382, drop: { kind: 'item', id: 'bbq' } },
        { type: 'chainCrate', x: 2560, z: 446, drop: { kind: 'weapon', id: 'bazooka' } },
        { type: 'crate', x: 3040, z: 378, drop: { kind: 'item', id: 'bbq' } }
      ],
      mounts: [{ x: 1480, z: 432, kind: 'dilo' }],
      zones: [
        {
          triggerX: 280,
          lockX: 120,
          flood: true,
          spawns: [
            { type: 'acid_spitter', side: 'right', z: 395, delay: 0.15 },
            { type: 'burrower', side: 'right', z: 445, delay: 0.7 },
            { type: 'brute_grab', side: 'left', z: 415, delay: 1.4 }
          ]
        },
        {
          triggerX: 1180,
          lockX: 980,
          flood: true,
          midBoss: true,
          spawns: [
            { type: 'ankylo', side: 'right', z: 425, delay: 0.2 },
            { type: 'acid_spitter', side: 'left', z: 382, delay: 0.8 },
            { type: 'bomber_dino', side: 'right', z: 450, delay: 1.5 },
            { type: 'burrower', side: 'left', z: 412, delay: 2.2 }
          ]
        },
        {
          triggerX: 2120,
          lockX: 1920,
          flood: true,
          spawns: [
            { type: 'brute_grab', side: 'right', z: 395, delay: 0.15 },
            { type: 'acid_spitter', side: 'right', z: 450, delay: 0.6 },
            { type: 'summoner', side: 'left', z: 378, delay: 1.3 },
            { type: 'burrower', side: 'right', z: 425, delay: 2.0 }
          ]
        },
        {
          triggerX: 2920,
          lockX: 2720,
          boss: true,
          spawns: [
            { type: 'boss_sewer', side: 'right', z: 415, delay: 0.5 },
            { type: 'acid_spitter', side: 'left', z: 378, delay: 4.8 }
          ]
        }
      ]
    },
    {
      // #33 Stage 12: Sky Bridge Gale (Pushing Wind Gusts + Turret Rig + Aero-Raptor Ace!)
      id: 9,
      code: 'STAGE 12',
      title: 'SKY BRIDGE',
      subtitle: 'HIGH-ALTITUDE DECK · GALE WIND GUSTS',
      theme: 'sky',
      mode: 'brawler',
      music: 'sky',
      weather: 'wind',
      windGusts: true,
      length: 3750,
      civilians: [
        { x: 760, z: 395 },
        { x: 2180, z: 448 }
      ],
      switches: [
        { type: 'crane', x: 1120, z: 348, label: 'SKY CRANE' },
        { type: 'gate', x: 2380, z: 348, label: 'WIND BARRIER' }
      ],
      rookLetters: [
        { letter: 'R', x: 480, z: 368 },
        { letter: 'O', x: 1360, z: 465 },
        { letter: 'O', x: 2320, z: 372 },
        { letter: 'K', x: 3140, z: 458 }
      ],
      props: [
        { type: 'pullSign', x: 420, z: 362, drop: null },
        { type: 'neonSign', x: 720, z: 345, drop: { kind: 'weapon', id: 'katana' } },
        { type: 'mimicCrate', x: 1120, z: 442, drop: { kind: 'item', id: 'gold' } },
        { type: 'gasPump', x: 1620, z: 382, drop: { kind: 'weapon', id: 'bazooka' } },
        { type: 'pullPipe', x: 1980, z: 366, drop: null },
        { type: 'chainCrate', x: 2440, z: 448, drop: { kind: 'weapon', id: 'cryo_bomb' } },
        { type: 'dinoCage', x: 2740, z: 456, drop: null },
        { type: 'crate', x: 3180, z: 382, drop: { kind: 'item', id: 'bbq' } }
      ],
      mounts: [{ x: 1520, z: 438, kind: 'stego' }],
      zones: [
        {
          triggerX: 280,
          lockX: 120,
          spawns: [
            { type: 'pterodactyl', side: 'right', z: 385, delay: 0.1 },
            { type: 'sniper', side: 'right', z: 440, delay: 0.5 },
            { type: 'tele_ninja', side: 'left', z: 405, delay: 1.2 },
            { type: 'bomber_dino', side: 'right', z: 435, delay: 1.9 }
          ]
        },
        {
          triggerX: 1220,
          lockX: 1020,
          midBoss: true,
          spawns: [
            { type: 'turret_boss', side: 'right', z: 418, delay: 0.25 },
            { type: 'sniper', side: 'left', z: 376, delay: 1.4 },
            { type: 'pterodactyl', side: 'right', z: 448, delay: 2.2 }
          ]
        },
        {
          triggerX: 2140,
          lockX: 1940,
          spawns: [
            { type: 'brute_grab', side: 'right', z: 438, delay: 0.15 },
            { type: 'phalanx', side: 'right', z: 390, delay: 0.6 },
            { type: 'tele_ninja', side: 'left', z: 415, delay: 1.3 },
            { type: 'sniper', side: 'right', z: 372, delay: 2.0 }
          ]
        },
        {
          triggerX: 2980,
          lockX: 2780,
          boss: true,
          spawns: [
            { type: 'boss_sky', side: 'right', z: 415, delay: 0.5 },
            { type: 'pterodactyl', side: 'left', z: 378, delay: 4.5 }
          ]
        }
      ]
    },
    {
      // #22 Bonus Stage: Baby Dino Stampede Rescue (+1UP & Gold!)
      id: 10,
      code: 'BONUS 3',
      title: 'BABY DINO RESCUE!',
      subtitle: 'SAVE 8+ HATCHLINGS FROM THE STAMPEDE FOR +1UP',
      theme: 'jungle',
      mode: 'bonusRescue',
      music: 'bonus',
      weather: 'none',
      length: 960,
      duration: 24,
      targetRescues: 8,
      props: [],
      zones: []
    },
    {
      // #19 Stage 13: Orbital Dino Carrier (Low-Gravity Jump Zones + Laser Grids + Multi-Part Omega Dino-Titan!)
      id: 11,
      code: 'STAGE 13',
      title: 'ORBITAL DINO CARRIER',
      subtitle: 'LOW-G DECK · LASER GRIDS · OMEGA TITAN',
      theme: 'orbital',
      mode: 'brawler',
      music: 'orbital',
      weather: 'none',
      orbitalStage: true,
      length: 3850,
      lowGZones: [
        { x: 520, w: 300 },
        { x: 1580, w: 320 },
        { x: 2560, w: 320 },
        { x: 3260, w: 280 }
      ],
      laserGrids: [
        { x: 760, w: 72, period: 3.4, phase: 0 },
        { x: 1840, w: 76, period: 3.0, phase: 1.2 },
        { x: 2740, w: 76, period: 2.8, phase: 0.6 }
      ],
      civilians: [
        { x: 880, z: 392 },
        { x: 2240, z: 444 }
      ],
      switches: [
        { type: 'gate', x: 1140, z: 348, label: 'LASER CUTOFF' },
        { type: 'crane', x: 2360, z: 348, label: 'ORBITAL CLAMP' }
      ],
      rookLetters: [
        { letter: 'R', x: 500, z: 368 },
        { letter: 'O', x: 1440, z: 465 },
        { letter: 'O', x: 2420, z: 372 },
        { letter: 'K', x: 3240, z: 458 }
      ],
      props: [
        { type: 'pullPipe', x: 420, z: 360, drop: null },
        { type: 'crate', x: 720, z: 448, drop: { kind: 'weapon', id: 'katana' } },
        { type: 'chainCrate', x: 1220, z: 392, drop: { kind: 'weapon', id: 'cryo_bomb' } },
        { type: 'gasPump', x: 1720, z: 442, drop: { kind: 'item', id: 'bbq' } },
        { type: 'pullSign', x: 2100, z: 360, drop: null },
        { type: 'crate', x: 2620, z: 445, drop: { kind: 'weapon', id: 'bazooka' } },
        { type: 'crate', x: 3120, z: 382, drop: { kind: 'item', id: 'bbq' } }
      ],
      mounts: [
        { x: 1460, z: 432, kind: 'stego' },
        { x: 2480, z: 436, kind: 'dilo' }
      ],
      zones: [
        {
          triggerX: 280,
          lockX: 120,
          spawns: [
            { type: 'brute_grab', side: 'right', z: 435, delay: 0.15 },
            { type: 'bomber_dino', side: 'right', z: 410, delay: 0.55 },
            { type: 'sniper', side: 'left', z: 375, delay: 1.2 },
            { type: 'tele_ninja', side: 'right', z: 445, delay: 1.8 }
          ]
        },
        {
          triggerX: 1240,
          lockX: 1040,
          midBoss: true,
          spawns: [
            { type: 'phalanx', side: 'right', z: 420, delay: 0.2 },
            { type: 'medic', side: 'right', z: 388, delay: 0.55 },
            { type: 'turret_boss', side: 'right', z: 445, delay: 1.1 }
          ]
        },
        {
          triggerX: 2180,
          lockX: 1980,
          spawns: [
            { type: 'summoner', side: 'right', z: 388, delay: 0.15 },
            { type: 'raptor', side: 'left', z: 425, delay: 0.55 },
            { type: 'brute_grab', side: 'right', z: 445, delay: 1.1 },
            { type: 'bomber_dino', side: 'left', z: 395, delay: 1.7 }
          ]
        },
        {
          triggerX: 3040,
          lockX: 2840,
          boss: true,
          spawns: [
            { type: 'boss_titan', side: 'right', z: 416, delay: 0.55 }
          ]
        }
      ]
    }
  ];

  // Auto-populate hidden R-O-O-K letters, switches & pullable env weapons on earlier brawler stages too!
  const letters = ['R', 'O', 'O', 'K'];
  R.STAGES.forEach((st, idx) => {
    if (st.mode !== 'brawler') return;
    if (!st.rookLetters) {
      const len = st.length || 3400;
      st.rookLetters = letters.map((ch, i) => ({
        letter: ch,
        x: Math.round(len * (0.19 + i * 0.215)),
        z: i % 2 === 0 ? 378 : 458
      }));
    }
    if (!st.switches) {
      const swTypes = ['crane', 'gate', 'sprinkler'];
      const t0 = swTypes[idx % 3];
      st.switches = [{ type: t0, x: Math.round((st.length || 3200) * 0.36), z: 348, label: t0.toUpperCase() + ' SWITCH' }];
    }
    if (st.props && !st.props.some((p) => p.type === 'pullSign' || p.type === 'pullPipe')) {
      st.props.push({ type: idx % 2 === 0 ? 'pullSign' : 'pullPipe', x: 310, z: 382, drop: null });
    }
  });
})(window.ROOK);
