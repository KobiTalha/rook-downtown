'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS
   3 Full Arcade Stages:
     Stage 1: CITY IN THE SEA (Downtown Neon Streets) — Boss: Vice The Butcher
     Stage 2: JURASSIC HIGHWAY (1953 Turbo Cadillac Rampage!) — Boss: War Rig
     Stage 3: SWAMP CITADEL (Prehistoric Ruins & Lab) — Final Boss: Rex-Mech Alpha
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
      length: 3400,
      props: [
        { type: 'barrel', x: 520, z: 365, drop: { kind: 'weapon', id: 'pipe' } },
        { type: 'crate', x: 960, z: 445, drop: { kind: 'item', id: 'burger' } },
        { type: 'barrel', x: 1380, z: 350, drop: { kind: 'weapon', id: 'knife' } },
        { type: 'crate', x: 1620, z: 470, drop: { kind: 'item', id: 'gold' } },
        { type: 'barrel', x: 2040, z: 375, drop: { kind: 'weapon', id: 'revolver' } },
        { type: 'crate', x: 2320, z: 455, drop: { kind: 'item', id: 'bbq' } },
        { type: 'barrel', x: 2740, z: 360, drop: { kind: 'weapon', id: 'dynamite' } },
        { type: 'crate', x: 2980, z: 475, drop: { kind: 'item', id: 'bbq' } }
      ],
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
          triggerX: 1920,
          lockX: 1740,
          spawns: [
            { type: 'raptor', side: 'right', z: 365, delay: 0.15 },
            { type: 'raptor', side: 'left', z: 455, delay: 0.7 },
            { type: 'gunner', side: 'right', z: 415, delay: 1.2 },
            { type: 'brawler', side: 'right', z: 380, delay: 2.2 },
            { type: 'punk', side: 'left', z: 445, delay: 2.6 }
          ]
        },
        {
          triggerX: 2660,
          lockX: 2440,
          boss: true,
          spawns: [
            { type: 'boss_vice', side: 'right', z: 410, delay: 0.4 },
            { type: 'punk', side: 'left', z: 360, delay: 2.0 },
            { type: 'knifer', side: 'right', z: 465, delay: 5.5 }
          ]
        }
      ]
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
      title: 'SWAMP CITADEL',
      subtitle: 'JURASSIC RUINS & BIO-LAB',
      theme: 'jungle',
      mode: 'brawler',
      music: 'street',
      length: 3500,
      props: [
        { type: 'crate', x: 500, z: 375, drop: { kind: 'weapon', id: 'shotgun' } },
        { type: 'barrel', x: 900, z: 455, drop: { kind: 'item', id: 'burger' } },
        { type: 'crate', x: 1320, z: 365, drop: { kind: 'weapon', id: 'pipe' } },
        { type: 'barrel', x: 1740, z: 465, drop: { kind: 'item', id: 'bbq' } },
        { type: 'crate', x: 2140, z: 380, drop: { kind: 'weapon', id: 'dynamite' } },
        { type: 'barrel', x: 2560, z: 465, drop: { kind: 'weapon', id: 'shotgun' } },
        { type: 'crate', x: 2820, z: 360, drop: { kind: 'item', id: 'bbq' } },
        { type: 'barrel', x: 3060, z: 470, drop: { kind: 'item', id: 'gold' } }
      ],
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
            { type: 'brawler', side: 'right', z: 370, delay: 0.1 },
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
            { type: 'boss_rex', side: 'right', z: 415, delay: 0.5 },
            { type: 'raptor', side: 'left', z: 375, delay: 3.5 }
          ]
        }
      ]
    }
  ];
})(window.ROOK);
