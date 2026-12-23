'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS (v3.0.0 ARCADE DELUXE)
   5-Stage Arcade Campaign:
     1. STAGE 1: CITY IN THE SEA (Downtown Neon Streets) — Boss: Vice The Butcher
     2. BONUS STAGE: SMASH THE CAR! (30s Classic Car Smash Bonus!)
     3. STAGE 2: JURASSIC HIGHWAY (1953 Turbo Cadillac!) — Boss: War Rig Mk-IV
     4. STAGE 3: SUBWAY EXPRESS (Moving Night Train Roof!) — Boss: Iron Conductor
     5. STAGE 4: SWAMP CITADEL (Prehistoric Ruins & Lab) — Final Boss: Rex-Mech Alpha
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
      length: 3450,
      props: [
        { type: 'hydrant', x: 420, z: 346, drop: null },
        { type: 'barrel', x: 560, z: 392, drop: { kind: 'weapon', id: 'pipe' } },
        { type: 'crate', x: 960, z: 455, drop: { kind: 'item', id: 'burger' } },
        { type: 'flameBarrel', x: 1220, z: 382, drop: { kind: 'weapon', id: 'uzi' } },
        { type: 'parkedCar', x: 1580, z: 368, drop: { kind: 'item', id: 'bbq' } },
        { type: 'hydrant', x: 1960, z: 344, drop: null },
        { type: 'dinoCage', x: 2060, z: 455, drop: null },
        { type: 'barrel', x: 2180, z: 428, drop: { kind: 'weapon', id: 'revolver' } },
        { type: 'flameBarrel', x: 2660, z: 380, drop: { kind: 'weapon', id: 'bazooka' } },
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
            { type: 'knifer', side: 'left', z: 390, delay: 1.3 },
            { type: 'brawler', side: 'right', z: 425, delay: 2.0 }
          ]
        },
        {
          triggerX: 1940,
          lockX: 1760,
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
        { type: 'crate', x: 185, z: 445, drop: { kind: 'weapon', id: 'pipe' } },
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
      length: 3400,
      props: [
        { type: 'crate', x: 460, z: 382, drop: { kind: 'weapon', id: 'uzi' } },
        { type: 'flameBarrel', x: 860, z: 446, drop: { kind: 'item', id: 'burger' } },
        { type: 'crate', x: 1320, z: 375, drop: { kind: 'weapon', id: 'pipe' } },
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
            { type: 'gunner', side: 'right', z: 448, delay: 0.65 },
            { type: 'punk', side: 'left', z: 410, delay: 1.4 }
          ]
        },
        {
          triggerX: 1120,
          lockX: 940,
          spawns: [
            { type: 'shielder', side: 'right', z: 392, delay: 0.15 },
            { type: 'raptor', side: 'right', z: 445, delay: 0.7 },
            { type: 'knifer', side: 'left', z: 412, delay: 1.4 },
            { type: 'gunner', side: 'right', z: 368, delay: 2.2 }
          ]
        },
        {
          triggerX: 1940,
          lockX: 1760,
          spawns: [
            { type: 'raptor', side: 'left', z: 375, delay: 0.15 },
            { type: 'spitter', side: 'right', z: 448, delay: 0.65 },
            { type: 'shielder', side: 'right', z: 400, delay: 1.4 },
            { type: 'knifer', side: 'left', z: 455, delay: 2.3 }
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
      id: 4,
      code: 'STAGE 4',
      title: 'SWAMP CITADEL',
      subtitle: 'JURASSIC RUINS & BIO-LAB',
      theme: 'jungle',
      mode: 'brawler',
      music: 'jungle',
      length: 3500,
      props: [
        { type: 'crate', x: 500, z: 375, drop: { kind: 'weapon', id: 'shotgun' } },
        { type: 'flameBarrel', x: 900, z: 455, drop: { kind: 'item', id: 'burger' } },
        { type: 'dinoCage', x: 1180, z: 448, drop: null },
        { type: 'crate', x: 1320, z: 365, drop: { kind: 'weapon', id: 'uzi' } },
        { type: 'barrel', x: 1740, z: 465, drop: { kind: 'item', id: 'bbq' } },
        { type: 'flameBarrel', x: 2140, z: 380, drop: { kind: 'weapon', id: 'bazooka' } },
        { type: 'dinoCage', x: 2740, z: 465, drop: null },
        { type: 'barrel', x: 2560, z: 465, drop: { kind: 'weapon', id: 'dynamite' } },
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
            { type: 'spitter', side: 'right', z: 455, delay: 0.6 },
            { type: 'gunner', side: 'left', z: 410, delay: 1.5 }
          ]
        },
        {
          triggerX: 1120,
          lockX: 940,
          spawns: [
            { type: 'shielder', side: 'right', z: 380, delay: 0.1 },
            { type: 'raptor', side: 'left', z: 450, delay: 0.6 },
            { type: 'spitter', side: 'right', z: 420, delay: 1.2 },
            { type: 'knifer', side: 'right', z: 385, delay: 2.2 },
            { type: 'raptor', side: 'right', z: 460, delay: 2.8 }
          ]
        },
        {
          triggerX: 1960,
          lockX: 1780,
          spawns: [
            { type: 'gunner', side: 'right', z: 365, delay: 0.1 },
            { type: 'brawler', side: 'left', z: 445, delay: 0.6 },
            { type: 'spitter', side: 'right', z: 430, delay: 1.4 },
            { type: 'brawler', side: 'right', z: 390, delay: 2.4 },
            { type: 'raptor', side: 'left', z: 460, delay: 3.0 }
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
    }
  ];
})(window.ROOK);
