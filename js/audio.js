'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS (v3.0.0 ARCADE DELUXE)
   WebAudio 16-bit CPS-1 Inspired Multi-Stage Music & SFX Synthesizer
   - 6 Rich Stage-Specific Tracks: street, bonus, highway, train, jungle, boss
   - Independent Persistent BGM & SFX Volume Controls
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  let ac = null;
  let master = null;
  let musicGain = null;
  let sfxGain = null;
  let noiseBuf = null;
  let muted = R.store.get('rook_muted', '0') === '1';
  let bgmVol = R.clamp(Number(R.store.get('rook_bgm_vol', '0.65')), 0, 1);
  let sfxVol = R.clamp(Number(R.store.get('rook_sfx_vol', '0.85')), 0, 1);
  if (Number.isNaN(bgmVol)) bgmVol = 0.65;
  if (Number.isNaN(sfxVol)) sfxVol = 0.85;

  let step = 0;
  let nextTime = 0;
  let timer = null;
  let currentTrack = null;
  let tempoMult = 1.0;
  let waveLead = null;
  let waveSynth = null;
  let waveBrass = null;

  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // 7 distinct 64-step CPS-1 arcade music tracks with counter-melodies & stage percussion
  const TRACKS = {
    // Stage 1: Funky Neon Street Beat (Downtown)
    street: {
      title: 'CITY IN THE SEA',
      bpm: 138,
      style: 'funk',
      lead: [
        64, -1, 67, -1, 71, -1, 74, -1, 71, -1, 67, 69, 67, -1, 64, -1,
        62, -1, 64, -1, 67, -1, 71, -1, 69, -1, 67, -1, 64, -1, -1, -1,
        76, -1, 74, -1, 71, -1, 69, -1, 67, -1, 69, 71, 74, -1, 71, -1,
        69, -1, 67, -1, 64, -1, 62, -1, 64, -1, 67, 69, 64, -1, -1, -1
      ],
      harmony: [
        59, -1, -1, -1, 64, -1, -1, -1, 64, -1, -1, -1, 62, -1, 59, -1,
        57, -1, -1, -1, 62, -1, -1, -1, 64, -1, 62, -1, 59, -1, -1, -1,
        71, -1, 69, -1, 67, -1, 64, -1, 62, -1, -1, 67, 69, -1, 67, -1,
        64, -1, 62, -1, 59, -1, 57, -1, 59, -1, 62, 64, 59, -1, -1, -1
      ],
      bass: [
        40, -1, 40, 40, -1, 40, 43, -1, 45, -1, 45, -1, 43, -1, 40, -1,
        38, -1, 38, 38, -1, 38, 40, -1, 43, -1, 43, -1, 40, -1, 38, -1,
        45, -1, 45, 45, -1, 45, 47, -1, 48, -1, 48, -1, 47, -1, 45, -1,
        43, -1, 43, -1, 42, -1, 42, -1, 40, -1, 40, 43, 47, -1, 40, -1
      ],
      arp: [
        52, 55, 59, 55, 52, 55, 59, 55, 57, 60, 64, 60, 52, 55, 59, 55,
        50, 54, 57, 54, 50, 54, 57, 54, 55, 59, 62, 59, 52, 55, 59, 55,
        57, 60, 64, 60, 57, 60, 64, 60, 60, 64, 67, 64, 57, 60, 64, 60,
        55, 59, 62, 59, 54, 57, 62, 57, 52, 55, 59, 64, 59, -1, 52, -1
      ]
    },
    // Bonus Stage: Smash The Car! Upbeat Arcade Sprint
    bonus: {
      title: 'BONUS SPRINT',
      bpm: 162,
      style: 'arcade',
      lead: [
        72, -1, 76, -1, 79, -1, 76, 79, 84, -1, 81, -1, 79, -1, 76, -1,
        74, -1, 77, -1, 81, -1, 77, 81, 83, -1, 79, -1, 76, -1, 74, -1,
        72, -1, 76, -1, 79, -1, 84, -1, 86, -1, 84, -1, 81, -1, 79, -1,
        77, 79, 81, 83, 84, -1, 79, -1, 84, -1, -1, -1, -1, -1, -1, -1
      ],
      harmony: [
        67, -1, 72, -1, 76, -1, -1, -1, 79, -1, 76, -1, 72, -1, -1, -1,
        69, -1, 74, -1, 77, -1, -1, -1, 79, -1, 74, -1, 71, -1, -1, -1,
        67, -1, 72, -1, 76, -1, 79, -1, 81, -1, 79, -1, 77, -1, 74, -1,
        72, 74, 76, 79, 79, -1, 76, -1, 79, -1, -1, -1, -1, -1, -1, -1
      ],
      bass: [
        48, -1, 55, -1, 48, -1, 55, -1, 48, -1, 53, -1, 55, -1, 48, -1,
        50, -1, 57, -1, 50, -1, 57, -1, 55, -1, 59, -1, 55, -1, 50, -1,
        48, -1, 55, -1, 52, -1, 55, -1, 53, -1, 57, -1, 53, -1, 55, -1,
        53, -1, 55, -1, 48, -1, 55, -1, 48, -1, 52, 55, 60, -1, -1, -1
      ],
      arp: [
        60, 64, 67, 72, 60, 64, 67, 72, 60, 64, 67, 72, 60, 64, 67, 64,
        62, 65, 69, 74, 62, 65, 69, 74, 62, 67, 71, 74, 62, 67, 71, 67,
        60, 64, 67, 72, 60, 64, 67, 72, 65, 69, 72, 77, 65, 69, 72, 69,
        62, 65, 69, 71, 60, 64, 67, 72, 60, -1, 67, -1, 60, -1, -1, -1
      ]
    },
    // Stage 2: Jurassic Highway Turbo Rock
    highway: {
      title: 'JURASSIC HIGHWAY',
      bpm: 160,
      style: 'rock',
      lead: [
        69, -1, 72, -1, 76, -1, 72, 74, 76, -1, 79, -1, 76, -1, 72, -1,
        67, -1, 71, -1, 74, -1, 71, 72, 74, -1, 76, -1, 74, -1, 71, -1,
        65, -1, 69, -1, 72, -1, 76, -1, 74, -1, 72, -1, 69, -1, 67, -1,
        64, 67, 71, 74, 76, -1, 79, -1, 81, -1, 79, 76, 74, -1, -1, -1
      ],
      harmony: [
        64, -1, 69, -1, 72, -1, -1, -1, 72, -1, 76, -1, 72, -1, 69, -1,
        62, -1, 67, -1, 71, -1, -1, -1, 71, -1, 72, -1, 71, -1, 67, -1,
        60, -1, 65, -1, 69, -1, 72, -1, 71, -1, 69, -1, 65, -1, 62, -1,
        59, 64, 67, 71, 72, -1, 76, -1, 76, -1, 74, 72, 71, -1, -1, -1
      ],
      bass: [
        33, 33, 45, 33, 33, 33, 45, 33, 33, 33, 45, 33, 43, -1, 45, -1,
        31, 31, 43, 31, 31, 31, 43, 31, 31, 31, 43, 31, 40, -1, 43, -1,
        29, 29, 41, 29, 29, 29, 41, 29, 31, 31, 43, 31, 31, 31, 43, 31,
        28, 28, 40, 28, 28, 40, 44, 47, 52, -1, 47, -1, 44, -1, 40, -1
      ],
      arp: [
        57, 60, 64, 69, 57, 60, 64, 69, 57, 60, 64, 69, 57, 60, 64, 60,
        55, 59, 62, 67, 55, 59, 62, 67, 55, 59, 62, 67, 55, 59, 62, 59,
        53, 57, 60, 65, 53, 57, 60, 65, 55, 59, 62, 67, 55, 59, 62, 67,
        52, 56, 59, 64, 56, 59, 64, 68, 64, -1, 59, -1, 56, -1, 52, -1
      ]
    },
    // Stage 3: Subway Express — High-Tempo Driving Night Rail Synth-Rock!
    train: {
      title: 'SUBWAY EXPRESS',
      bpm: 154,
      style: 'train',
      lead: [
        62, -1, 65, -1, 69, -1, 72, -1, 74, -1, 72, 69, 65, -1, 69, -1,
        67, -1, 70, -1, 74, -1, 72, -1, 70, -1, 69, -1, 67, -1, 65, -1,
        74, -1, 77, -1, 81, -1, 79, -1, 77, -1, 74, -1, 72, -1, 69, -1,
        70, -1, 69, -1, 67, -1, 65, -1, 64, 65, 67, 69, 73, -1, -1, -1
      ],
      harmony: [
        57, -1, 62, -1, 65, -1, 69, -1, 69, -1, 65, -1, 62, -1, 65, -1,
        62, -1, 67, -1, 70, -1, 67, -1, 67, -1, 65, -1, 62, -1, 60, -1,
        69, -1, 74, -1, 77, -1, 74, -1, 74, -1, 69, -1, 67, -1, 65, -1,
        65, -1, 64, -1, 62, -1, 60, -1, 61, -1, 64, -1, 69, -1, -1, -1
      ],
      bass: [
        38, 38, 50, 38, 38, 38, 50, 38, 38, 38, 50, 38, 48, 38, 50, 38,
        43, 43, 55, 43, 43, 43, 55, 43, 41, 41, 53, 41, 41, 41, 53, 41,
        46, 46, 58, 46, 46, 46, 58, 46, 48, 48, 60, 48, 48, 48, 60, 48,
        45, 45, 57, 45, 45, 45, 57, 45, 45, 49, 52, 57, 61, -1, 45, -1
      ],
      arp: [
        50, 53, 57, 62, 50, 53, 57, 62, 50, 53, 57, 62, 50, 53, 57, 60,
        55, 58, 62, 67, 55, 58, 62, 67, 53, 57, 60, 65, 53, 57, 60, 65,
        58, 62, 65, 70, 58, 62, 65, 70, 60, 64, 67, 72, 60, 64, 67, 72,
        57, 61, 64, 69, 57, 61, 64, 69, 57, 61, 64, 69, 64, -1, 57, -1
      ]
    },
    // Stage 4: Swamp Citadel — Prehistoric Tribal Jungle Suspense Theme!
    jungle: {
      title: 'SWAMP CITADEL',
      bpm: 132,
      style: 'tribal',
      lead: [
        61, -1, -1, 64, 66, -1, 64, -1, 61, -1, 59, -1, 61, -1, -1, -1,
        66, -1, -1, 68, 71, -1, 68, -1, 66, -1, 64, -1, 61, -1, -1, -1,
        73, -1, 71, -1, 68, -1, 66, -1, 64, -1, 66, 68, 71, -1, 68, -1,
        66, -1, 64, -1, 61, -1, 59, -1, 60, -1, 61, -1, -1, -1, -1, -1
      ],
      harmony: [
        56, -1, -1, -1, 61, -1, -1, -1, 56, -1, 54, -1, 56, -1, -1, -1,
        61, -1, -1, -1, 64, -1, -1, -1, 61, -1, 59, -1, 56, -1, -1, -1,
        68, -1, 66, -1, 64, -1, 61, -1, 59, -1, -1, 64, 66, -1, 64, -1,
        61, -1, 59, -1, 56, -1, 54, -1, 56, -1, 56, -1, -1, -1, -1, -1
      ],
      bass: [
        37, -1, 37, -1, -1, 37, 40, -1, 42, -1, 37, -1, 35, -1, 37, -1,
        42, -1, 42, -1, -1, 42, 44, -1, 47, -1, 44, -1, 42, -1, 37, -1,
        44, -1, 44, -1, 42, -1, 40, -1, 37, -1, 40, -1, 42, -1, 44, -1,
        40, -1, 39, -1, 37, -1, 35, -1, 37, -1, 37, 40, 44, -1, 37, -1
      ],
      arp: [
        49, 52, 56, 52, 49, 52, 56, 61, 49, 52, 56, 52, 47, 51, 54, 51,
        54, 57, 61, 57, 54, 57, 61, 66, 54, 57, 61, 57, 49, 52, 56, 52,
        56, 59, 64, 59, 54, 57, 61, 57, 52, 56, 59, 56, 54, 57, 61, 64,
        52, 56, 59, 56, 51, 54, 59, 54, 49, 52, 56, 61, 56, -1, 49, -1
      ]
    },
    // Stage 5: Volcano Core Lab Finale — Molten Industrial Synth-Metal!
    volcano: {
      title: 'VOLCANO CORE LAB',
      bpm: 162,
      style: 'boss',
      lead: [
        62, -1, 65, 68, 69, -1, 68, 65, 62, -1, 60, -1, 62, -1, -1, -1,
        69, -1, 72, 74, 77, -1, 74, 72, 69, -1, 68, -1, 69, -1, -1, -1,
        74, -1, 77, -1, 80, -1, 77, -1, 74, 72, 69, 68, 69, -1, 65, -1,
        62, 65, 68, 69, 72, 74, 77, 80, 81, -1, 77, -1, 74, -1, -1, -1
      ],
      harmony: [
        57, -1, 62, -1, 65, -1, 62, -1, 57, -1, 55, -1, 57, -1, -1, -1,
        62, -1, 65, -1, 69, -1, 68, -1, 65, -1, 62, -1, 64, -1, -1, -1,
        69, -1, 72, -1, 74, -1, 72, -1, 69, -1, 65, -1, 64, -1, 62, -1,
        57, 60, 62, 65, 68, 69, 72, 74, 74, -1, 72, -1, 69, -1, -1, -1
      ],
      bass: [
        38, 38, 38, 41, 38, 38, 44, 41, 38, 38, 36, 36, 38, 38, 41, 44,
        45, 45, 45, 48, 45, 45, 44, 41, 45, 45, 44, 44, 45, 45, 41, 38,
        38, 38, 41, 41, 44, 44, 45, 45, 46, 46, 45, 45, 43, 43, 41, 41,
        38, 38, 41, 44, 45, 48, 50, 53, 50, -1, 45, -1, 38, -1, 38, -1
      ],
      arp: [
        50, 53, 57, 62, 50, 53, 57, 62, 50, 53, 56, 62, 50, 53, 57, 62,
        57, 60, 64, 69, 57, 60, 64, 69, 56, 60, 62, 68, 57, 60, 64, 69,
        50, 53, 57, 62, 56, 59, 62, 68, 53, 57, 60, 65, 52, 55, 59, 64,
        50, 53, 57, 62, 57, 62, 65, 69, 62, -1, 57, -1, 50, -1, -1, -1
      ]
    },
    // Boss Theme: Relentless Heavy Arcade Metal
    boss: {
      title: 'BOSS SHOWDOWN',
      bpm: 168,
      style: 'boss',
      lead: [
        64, 65, 64, -1, 64, 67, 65, -1, 64, 65, 64, 62, 60, -1, 59, -1,
        64, 65, 64, -1, 71, -1, 70, -1, 69, -1, 67, -1, 65, -1, 64, -1,
        76, -1, 75, -1, 74, -1, 71, -1, 72, -1, 71, -1, 69, -1, 67, -1,
        64, 67, 71, 76, 75, 74, 71, 69, 67, 65, 64, 62, 64, -1, -1, -1
      ],
      harmony: [
        59, -1, 59, -1, 59, 62, 60, -1, 59, -1, 59, 57, 55, -1, 54, -1,
        59, -1, 59, -1, 64, -1, 63, -1, 62, -1, 60, -1, 59, -1, 57, -1,
        71, -1, 70, -1, 69, -1, 64, -1, 67, -1, 64, -1, 62, -1, 60, -1,
        59, 62, 64, 71, 70, 69, 64, 62, 60, 59, 59, 57, 59, -1, -1, -1
      ],
      bass: [
        40, 40, 40, 41, 40, 40, 43, 41, 40, 40, 40, 38, 36, 36, 35, 35,
        40, 40, 40, 41, 47, 47, 46, 46, 45, 45, 43, 43, 41, 41, 40, 40,
        45, 45, 44, 44, 43, 43, 40, 40, 41, 41, 40, 40, 38, 38, 35, 35,
        40, 40, 43, 43, 46, 46, 47, 47, 48, 47, 45, 43, 40, -1, 40, -1
      ],
      arp: [
        52, 59, 53, 59, 52, 59, 55, 59, 52, 59, 53, 59, 48, 55, 47, 54,
        52, 59, 53, 59, 59, 64, 58, 63, 57, 62, 55, 60, 53, 59, 52, 59,
        57, 64, 56, 63, 55, 62, 52, 59, 53, 60, 52, 59, 50, 57, 47, 54,
        52, 55, 59, 64, 58, 62, 64, 67, 64, 62, 59, 55, 52, -1, 52, -1
      ]
    },
    // Stage 6: Neon Dino Zoo Escape (Synthwave Arcade Finale!)
    zoo: {
      title: 'NEON DINO ZOO',
      bpm: 158,
      style: 'rock',
      lead: [
        73, -1, 76, -1, 80, -1, 83, -1, 80, -1, 76, 78, 76, -1, 73, -1,
        71, -1, 73, -1, 76, -1, 80, -1, 78, -1, 76, -1, 73, -1, -1, -1,
        85, -1, 83, -1, 80, -1, 78, -1, 76, -1, 78, 80, 83, -1, 80, -1,
        78, -1, 76, -1, 73, -1, 71, -1, 73, -1, 76, 80, 85, -1, -1, -1
      ],
      harmony: [
        68, -1, -1, -1, 73, -1, -1, -1, 73, -1, -1, -1, 71, -1, 68, -1,
        66, -1, -1, -1, 71, -1, -1, -1, 73, -1, 71, -1, 68, -1, -1, -1,
        80, -1, 78, -1, 76, -1, 73, -1, 71, -1, -1, 76, 78, -1, 76, -1,
        73, -1, 71, -1, 68, -1, 66, -1, 68, -1, 71, 73, 80, -1, -1, -1
      ],
      bass: [
        37, 37, 49, 37, 37, 37, 49, 37, 40, 40, 52, 40, 42, -1, 37, -1,
        35, 35, 47, 35, 35, 35, 47, 35, 37, 37, 49, 37, 35, -1, 37, -1,
        44, 44, 56, 44, 42, 42, 54, 42, 40, 40, 52, 40, 37, -1, 40, -1,
        35, 35, 47, 35, 37, 37, 49, 37, 44, -1, 49, -1, 37, -1, -1, -1
      ],
      arp: [
        61, 64, 68, 73, 61, 64, 68, 73, 64, 68, 71, 76, 61, 64, 68, 73,
        59, 63, 66, 71, 59, 63, 66, 71, 61, 64, 68, 73, 59, 63, 66, 71,
        68, 71, 75, 80, 66, 69, 73, 78, 64, 68, 71, 76, 61, 64, 68, 73,
        59, 63, 66, 71, 61, 64, 68, 73, 61, -1, 68, -1, 73, -1, -1, -1
      ]
    },
    // Stage 10: Dino Museum Night Heist (Stealth Synth-Funk Groove)
    museum: {
      title: 'DINO MUSEUM HEIST',
      bpm: 146,
      style: 'rock',
      lead: [
        69, -1, 72, -1, 76, 75, 72, -1, 69, -1, 67, -1, 69, -1, -1, -1,
        72, -1, 76, -1, 79, 78, 76, -1, 74, -1, 72, -1, 69, -1, -1, -1,
        81, -1, 79, -1, 76, -1, 74, -1, 72, -1, 74, 76, 79, -1, -1, -1,
        76, -1, 74, -1, 72, -1, 69, -1, 67, -1, 69, 72, 76, -1, -1, -1
      ],
      harmony: [
        64, -1, -1, -1, 69, -1, -1, -1, 64, -1, 62, -1, 64, -1, -1, -1,
        67, -1, -1, -1, 72, -1, -1, -1, 69, -1, 67, -1, 64, -1, -1, -1,
        76, -1, 74, -1, 72, -1, 69, -1, 67, -1, -1, 72, 74, -1, -1, -1,
        72, -1, 69, -1, 67, -1, 64, -1, 62, -1, 64, 67, 72, -1, -1, -1
      ],
      bass: [
        33, -1, 45, 33, 36, -1, 45, 33, 33, -1, 43, 33, 33, 36, 40, -1,
        36, -1, 48, 36, 38, -1, 48, 36, 38, -1, 45, 38, 33, -1, 40, -1,
        41, -1, 53, 41, 40, -1, 52, 40, 38, -1, 50, 38, 36, -1, 48, -1,
        38, -1, 50, 38, 36, -1, 48, 36, 33, -1, 40, 43, 45, -1, -1, -1
      ],
      arp: [
        57, 60, 64, 69, 57, 60, 64, 69, 55, 59, 62, 67, 57, 60, 64, 69,
        60, 64, 67, 72, 60, 64, 67, 72, 62, 65, 69, 74, 57, 60, 64, 69,
        65, 69, 72, 77, 64, 67, 71, 76, 62, 65, 69, 74, 60, 64, 67, 72,
        62, 65, 69, 74, 60, 64, 67, 72, 57, -1, 64, -1, 69, -1, -1, -1
      ]
    },
    // Stage 11: Sewer Flood (Dark Industrial Bass Pulse)
    sewer: {
      title: 'TOXIC SEWER FLOOD',
      bpm: 142,
      style: 'jungle',
      lead: [
        64, -1, 67, -1, 70, -1, 69, 67, 64, -1, 62, -1, 64, -1, -1, -1,
        67, -1, 70, -1, 74, -1, 72, 70, 67, -1, 64, -1, 62, -1, -1, -1,
        76, -1, 74, -1, 72, -1, 70, -1, 69, -1, 67, -1, 64, -1, 67, -1,
        69, -1, 67, -1, 64, -1, 62, -1, 64, -1, 67, 70, 76, -1, -1, -1
      ],
      harmony: [
        59, -1, 62, -1, 64, -1, 62, -1, 59, -1, 57, -1, 59, -1, -1, -1,
        62, -1, 64, -1, 67, -1, 64, -1, 62, -1, 59, -1, 57, -1, -1, -1,
        71, -1, 69, -1, 67, -1, 64, -1, 62, -1, 60, -1, 59, -1, 62, -1,
        64, -1, 62, -1, 59, -1, 57, -1, 59, -1, 62, 64, 71, -1, -1, -1
      ],
      bass: [
        28, 28, 40, 28, 28, 31, 40, 28, 31, 31, 43, 31, 28, -1, 35, -1,
        31, 31, 43, 31, 34, 34, 46, 34, 31, 31, 43, 31, 28, -1, 33, -1,
        36, 36, 48, 36, 34, 34, 46, 34, 33, 33, 45, 33, 31, -1, 35, -1,
        33, 33, 45, 33, 31, 31, 43, 31, 28, -1, 35, -1, 40, -1, -1, -1
      ],
      arp: [
        52, 55, 59, 64, 52, 55, 59, 64, 55, 58, 62, 67, 52, 55, 59, 64,
        55, 58, 62, 67, 58, 62, 65, 70, 55, 58, 62, 67, 52, 55, 59, 64,
        60, 64, 67, 72, 58, 62, 65, 70, 57, 60, 64, 69, 55, 59, 62, 67,
        57, 60, 64, 69, 55, 59, 62, 67, 52, -1, 59, -1, 64, -1, -1, -1
      ]
    },
    // Stage 12: Sky Bridge Gale (Soaring Heroic CPS-2 Anthem!)
    sky: {
      title: 'SKY BRIDGE GALE',
      bpm: 164,
      style: 'rock',
      lead: [
        76, -1, 79, -1, 83, -1, 88, -1, 86, -1, 83, 81, 79, -1, 76, -1,
        74, -1, 76, -1, 79, -1, 83, -1, 81, -1, 79, -1, 76, -1, -1, -1,
        88, -1, 86, -1, 83, -1, 81, -1, 79, -1, 81, 83, 86, -1, 83, -1,
        81, -1, 79, -1, 76, -1, 74, -1, 76, -1, 79, 83, 88, -1, -1, -1
      ],
      harmony: [
        71, -1, 74, -1, 79, -1, 83, -1, 81, -1, 79, 76, 74, -1, 71, -1,
        69, -1, 71, -1, 74, -1, 79, -1, 76, -1, 74, -1, 71, -1, -1, -1,
        83, -1, 81, -1, 79, -1, 76, -1, 74, -1, 76, 79, 81, -1, 79, -1,
        76, -1, 74, -1, 71, -1, 69, -1, 71, -1, 74, 79, 83, -1, -1, -1
      ],
      bass: [
        40, 40, 52, 40, 40, 40, 52, 40, 43, 43, 55, 43, 45, -1, 40, -1,
        38, 38, 50, 38, 38, 38, 50, 38, 40, 40, 52, 40, 38, -1, 40, -1,
        48, 48, 60, 48, 47, 47, 59, 47, 45, 45, 57, 45, 43, -1, 45, -1,
        40, 40, 52, 40, 38, 38, 50, 38, 43, -1, 47, -1, 52, -1, -1, -1
      ],
      arp: [
        64, 67, 71, 76, 64, 67, 71, 76, 67, 71, 74, 79, 64, 67, 71, 76,
        62, 66, 69, 74, 62, 66, 69, 74, 64, 67, 71, 76, 62, 66, 69, 74,
        72, 76, 79, 84, 71, 74, 78, 83, 69, 72, 76, 81, 67, 71, 74, 79,
        64, 67, 71, 76, 62, 66, 69, 74, 64, -1, 71, -1, 76, -1, -1, -1
      ]
    },
    // #19 Stage 13: Orbital Dino Carrier (Zero-G Synthwave Space Boss Anthem!)
    orbital: {
      title: 'ORBITAL DINO CARRIER',
      bpm: 166,
      style: 'boss',
      lead: [
        69, -1, 72, -1, 76, -1, 79, -1, 81, -1, 79, 76, 72, -1, 76, -1,
        68, -1, 71, -1, 76, -1, 80, -1, 83, -1, 80, 76, 71, -1, -1, -1,
        84, -1, 83, -1, 81, -1, 79, -1, 76, -1, 79, 81, 84, -1, 88, -1,
        86, -1, 84, -1, 81, -1, 79, -1, 76, 79, 81, 83, 88, -1, -1, -1
      ],
      harmony: [
        64, -1, 69, -1, 72, -1, 76, -1, 76, -1, 72, -1, 69, -1, 72, -1,
        64, -1, 68, -1, 71, -1, 76, -1, 76, -1, 71, -1, 68, -1, -1, -1,
        79, -1, 77, -1, 76, -1, 72, -1, 71, -1, 72, 76, 79, -1, 83, -1,
        81, -1, 79, -1, 76, -1, 74, -1, 71, 74, 76, 79, 83, -1, -1, -1
      ],
      bass: [
        33, 33, 45, 33, 33, 33, 45, 33, 36, 36, 48, 36, 38, -1, 33, -1,
        32, 32, 44, 32, 32, 32, 44, 32, 35, 35, 47, 35, 32, -1, 35, -1,
        41, 41, 53, 41, 40, 40, 52, 40, 38, 38, 50, 38, 36, -1, 40, -1,
        38, 38, 50, 38, 36, 36, 48, 36, 35, 35, 47, 35, 45, -1, 33, -1
      ],
      arp: [
        57, 60, 64, 69, 57, 60, 64, 69, 60, 64, 67, 72, 57, 60, 64, 69,
        56, 59, 64, 68, 56, 59, 64, 68, 59, 64, 68, 71, 56, 59, 64, 68,
        65, 69, 72, 77, 64, 67, 71, 76, 62, 65, 69, 74, 60, 64, 67, 72,
        62, 65, 69, 74, 60, 64, 67, 72, 59, 64, 68, 71, 69, -1, 64, -1
      ]
    },
    // v17.0.0 Stage 7: Rust Dockyards (Gritty Industrial Harbor Groove)
    harbor: {
      title: 'RUST DOCKYARDS',
      bpm: 138,
      style: 'funk',
      lead: [
        62, -1, 65, 69, -1, 67, 65, -1, 62, -1, 60, 62, 65, -1, -1, -1,
        67, -1, 69, 72, -1, 69, 67, -1, 65, 62, 60, -1, 62, -1, -1, -1,
        74, -1, 72, 69, -1, 67, 65, -1, 67, -1, 69, 67, 65, -1, 62, -1,
        60, -1, 62, 65, 67, -1, 69, -1, 72, -1, 69, 67, 62, -1, -1, -1
      ],
      harmony: [
        57, -1, 60, 62, -1, 62, 60, -1, 57, -1, 55, 57, 60, -1, -1, -1,
        62, -1, 65, 67, -1, 65, 62, -1, 60, 57, 55, -1, 57, -1, -1, -1,
        69, -1, 67, 65, -1, 62, 60, -1, 62, -1, 65, 62, 60, -1, 57, -1,
        55, -1, 57, 60, 62, -1, 65, -1, 67, -1, 65, 62, 57, -1, -1, -1
      ],
      bass: [
        38, -1, 38, 45, 38, -1, 41, -1, 38, -1, 36, 38, 41, -1, 43, -1,
        43, -1, 43, 50, 43, -1, 45, -1, 41, -1, 36, -1, 38, -1, 45, -1,
        46, -1, 46, 53, 45, -1, 41, -1, 43, -1, 43, 50, 41, -1, 38, -1,
        36, -1, 38, -1, 43, -1, 45, -1, 48, -1, 45, 43, 38, -1, -1, -1
      ],
      arp: [
        50, 53, 57, 62, 50, 53, 57, 62, 48, 52, 55, 60, 50, 53, 57, 62,
        55, 58, 62, 67, 55, 58, 62, 67, 53, 57, 60, 65, 50, 53, 57, 62,
        58, 62, 65, 70, 57, 60, 64, 69, 55, 58, 62, 67, 53, 57, 60, 65,
        48, 52, 55, 60, 55, 58, 62, 67, 57, 60, 64, 69, 62, -1, 57, -1
      ]
    },
    // v17.0.0 Stage 8: Amber Quarry (Sun-Baked Canyon Rock Riff)
    quarry: {
      title: 'AMBER QUARRY',
      bpm: 150,
      style: 'rock',
      lead: [
        64, 64, -1, 67, 71, -1, 69, 67, 64, -1, 62, 64, 67, -1, -1, -1,
        71, 71, -1, 74, 76, -1, 74, 71, 69, -1, 67, 64, 62, -1, -1, -1,
        76, -1, 74, 71, -1, 69, 67, 69, 71, -1, 74, 71, 67, -1, 64, -1,
        62, -1, 64, 67, 69, -1, 71, 74, 76, -1, 74, 71, 64, -1, -1, -1
      ],
      harmony: [
        59, 59, -1, 62, 67, -1, 64, 62, 59, -1, 57, 59, 62, -1, -1, -1,
        67, 67, -1, 69, 71, -1, 69, 67, 64, -1, 62, 59, 57, -1, -1, -1,
        71, -1, 69, 67, -1, 64, 62, 64, 67, -1, 69, 67, 62, -1, 59, -1,
        57, -1, 59, 62, 64, -1, 67, 69, 71, -1, 69, 67, 59, -1, -1, -1
      ],
      bass: [
        40, 40, 47, 40, 43, 43, 50, 43, 40, 40, 38, 40, 43, -1, 45, -1,
        47, 47, 54, 47, 45, 45, 52, 45, 43, 43, 40, -1, 38, -1, 43, -1,
        48, 48, 55, 48, 47, 47, 54, 47, 45, 45, 52, 45, 43, -1, 40, -1,
        38, 38, 40, 43, 45, 45, 47, 50, 52, -1, 47, 43, 40, -1, -1, -1
      ],
      arp: [
        52, 55, 59, 64, 52, 55, 59, 64, 50, 54, 57, 62, 52, 55, 59, 64,
        55, 59, 62, 67, 57, 60, 64, 69, 55, 59, 62, 67, 50, 54, 57, 62,
        60, 64, 67, 72, 59, 62, 66, 71, 57, 60, 64, 69, 55, 59, 62, 67,
        50, 54, 57, 62, 57, 60, 64, 69, 59, 62, 66, 71, 64, -1, 59, -1
      ]
    },
    // v17.0.0 Stage 9: Blackout Substation (High-Voltage Electro-Synth Pulse)
    substation: {
      title: 'BLACKOUT SUBSTATION',
      bpm: 158,
      style: 'zoo',
      lead: [
        69, -1, 72, 76, -1, 79, 76, -1, 74, -1, 72, 69, 72, -1, 76, -1,
        69, -1, 72, 76, -1, 81, 79, -1, 76, 74, 72, -1, 69, -1, -1, -1,
        81, -1, 79, 76, -1, 74, 72, -1, 74, -1, 76, 79, 81, -1, 84, -1,
        83, -1, 81, 79, 76, -1, 74, 72, 76, -1, 79, 81, 84, -1, -1, -1
      ],
      harmony: [
        64, -1, 69, 72, -1, 74, 72, -1, 69, -1, 67, 64, 67, -1, 72, -1,
        64, -1, 69, 72, -1, 76, 74, -1, 72, 69, 67, -1, 64, -1, -1, -1,
        76, -1, 74, 72, -1, 69, 67, -1, 69, -1, 72, 74, 76, -1, 79, -1,
        79, -1, 76, 74, 72, -1, 69, 67, 72, -1, 74, 76, 79, -1, -1, -1
      ],
      bass: [
        33, 45, 33, 45, 36, 48, 36, 48, 38, 50, 38, 50, 36, 48, 33, 45,
        33, 45, 33, 45, 40, 52, 40, 52, 38, 50, 36, 48, 33, 45, 33, -1,
        41, 53, 41, 53, 40, 52, 40, 52, 38, 50, 38, 50, 36, 48, 40, 52,
        43, 55, 41, 53, 40, 52, 38, 50, 36, 48, 40, 52, 45, -1, 33, -1
      ],
      arp: [
        57, 60, 64, 69, 60, 64, 67, 72, 62, 65, 69, 74, 57, 60, 64, 69,
        57, 60, 64, 69, 64, 67, 71, 76, 62, 65, 69, 74, 57, 60, 64, 69,
        65, 69, 72, 77, 64, 67, 71, 76, 62, 65, 69, 74, 60, 64, 67, 72,
        67, 71, 74, 79, 65, 69, 72, 77, 64, 67, 71, 76, 69, -1, 64, -1
      ]
    }
  };

  // #25 & v16.0.0 Dynamic Multi-Layer Adaptive Music State + Transient Ducking
  let adaptiveCombo = 0;
  let adaptiveLowHp = false;
  let adaptiveBossP2 = false;
  let adaptiveInCombat = false;
  let adaptiveBoss = false;
  let adaptiveStageTheme = 'downtown';
  let adaptiveLayerName = 'explore';
  let musicDuckGain = null;
  let layerExploreGain = null;
  let layerCombatGain = null;
  let layerBossGain = null;
  let layerTensionGain = null;
  let duckUntil = 0;

  function pulseWave(duty) {
    const n = 32;
    const real = new Float32Array(n);
    const imag = new Float32Array(n);
    for (let i = 1; i < n; i++) {
      imag[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * duty);
    }
    return ac.createPeriodicWave(real, imag);
  }

  function applyGains() {
    if (!ac) return;
    const t = ac.currentTime;
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, t, 0.02);
    if (musicGain) musicGain.gain.setTargetAtTime(bgmVol * 0.56, t, 0.03);
    if (sfxGain) sfxGain.gain.setTargetAtTime(sfxVol * 0.96, t, 0.02);
  }

  function applyLayerMix() {
    adaptiveLayerName = adaptiveBoss ? 'boss' : adaptiveInCombat ? 'combat' : 'explore';
    if (!ac || !layerExploreGain) return;
    const t = ac.currentTime;
    const exploreTgt = 1.0;
    const combatTgt = adaptiveBoss ? 1.0 : adaptiveInCombat ? 1.0 : 0.18;
    const bossTgt = adaptiveBoss ? (adaptiveBossP2 ? 1.08 : 0.92) : 0.0;
    const tensionTgt = adaptiveLowHp ? 1.0 : (adaptiveBoss && adaptiveBossP2 ? 0.35 : 0.0);
    layerExploreGain.gain.setTargetAtTime(exploreTgt, t, 0.16);
    layerCombatGain.gain.setTargetAtTime(combatTgt, t, 0.16);
    layerBossGain.gain.setTargetAtTime(bossTgt, t, 0.18);
    layerTensionGain.gain.setTargetAtTime(tensionTgt, t, 0.14);
  }

  function duckMusic(depth, holdSec) {
    if (!ac || !musicDuckGain || muted) return;
    const t = ac.currentTime;
    const d = R.clamp(depth == null ? 0.65 : depth, 0.2, 1.0);
    const hold = R.clamp(holdSec == null ? 0.2 : holdSec, 0.05, 1.2);
    try {
      musicDuckGain.gain.cancelScheduledValues(t);
      musicDuckGain.gain.setTargetAtTime(d, t, 0.02);
      musicDuckGain.gain.setTargetAtTime(1.0, t + hold, 0.14);
      duckUntil = Math.max(duckUntil, t + hold + 0.14);
    } catch (_) {}
  }

  function init() {
    try {
      if (ac) {
        if (ac.state === 'suspended') ac.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain();
      const comp = ac.createDynamicsCompressor();
      master.connect(comp);
      comp.connect(ac.destination);

      musicGain = ac.createGain();
      musicGain.connect(master);

      musicDuckGain = ac.createGain();
      musicDuckGain.gain.value = 1.0;
      musicDuckGain.connect(musicGain);

      layerExploreGain = ac.createGain();
      layerCombatGain = ac.createGain();
      layerBossGain = ac.createGain();
      layerTensionGain = ac.createGain();
      layerExploreGain.connect(musicDuckGain);
      layerCombatGain.connect(musicDuckGain);
      layerBossGain.connect(musicDuckGain);
      layerTensionGain.connect(musicDuckGain);

      sfxGain = ac.createGain();
      sfxGain.connect(master);

      applyGains();
      applyLayerMix();

      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

      waveLead = pulseWave(0.25);
      waveSynth = pulseWave(0.5);
      waveBrass = pulseWave(0.18);
    } catch (_) {
      ac = null;
    }
  }

  function tone(freq, t, dur, type, vol, wave, dest, slideTo) {
    if (!ac) return;
    const o = ac.createOscillator();
    const g = ac.createGain();
    if (wave) o.setPeriodicWave(wave);
    else o.type = type || 'square';
    o.frequency.setValueAtTime(Math.max(20, freq), t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest || (typeof sfxDest === 'function' ? sfxDest(currentPan) : sfxGain));
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function noise(t, dur, vol, filterFreq, type, dest) {
    if (!ac || !noiseBuf) return;
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = ac.createBiquadFilter();
    f.type = type || 'lowpass';
    f.frequency.value = filterFreq || 1200;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest || (typeof sfxDest === 'function' ? sfxDest(currentPan) : sfxGain));
    src.start(t, Math.random());
    src.stop(t + dur + 0.02);
  }

  function scheduleStep(tr, s, t, stepDur) {
    const i = s % 64;
    // #25 Adaptive Music: +2 semitone key shift during Boss Phase 2!
    const shift = adaptiveBossP2 ? 2 : 0;
    const expDest = layerExploreGain || musicGain;
    const cmbDest = layerCombatGain || musicGain;
    const bosDest = layerBossGain || musicGain;
    const tenDest = layerTensionGain || musicGain;

    // EXPLORE LAYER (always active base: lead melody + bass groove)
    if (tr.lead[i] > 0) {
      const leadWave = tr.style === 'tribal' ? waveBrass : waveLead;
      tone(mf(tr.lead[i] + shift), t, stepDur * 1.8, null, 0.13, leadWave, expDest);
      // High-Combo Extra Octave Lead Layer (8+ combo) on combat bus
      if (adaptiveCombo >= 8 && i % 2 === 0) {
        tone(mf(tr.lead[i] + shift + 12), t, stepDur * 1.15, null, 0.055, waveSynth, cmbDest);
      }
    }
    if (tr.bass[i] > 0) {
      const bassType = tr.style === 'tribal' ? 'triangle' : 'sawtooth';
      tone(mf(tr.bass[i] + 12 + shift), t, stepDur * 1.55, bassType, tr.style === 'tribal' ? 0.28 : 0.17, null, expDest);
    }

    // COMBAT LAYER (harmony + arp + stage-specific motif accents!)
    if (tr.harmony && tr.harmony[i] > 0) {
      tone(mf(tr.harmony[i] + shift), t, stepDur * 1.5, null, 0.068, waveSynth, cmbDest);
    }
    if (tr.arp && tr.arp[i] > 0) {
      tone(mf(tr.arp[i] + shift), t, stepDur * 0.88, null, adaptiveCombo >= 12 ? 0.072 : 0.052, waveSynth, cmbDest);
    }
    // Per-stage combat motif variations (brass stabs / rock power-5ths / orbital sparkles / tribal fills)
    if (adaptiveInCombat || adaptiveBoss) {
      if (tr.style === 'funk' && (i % 16 === 6 || i % 16 === 14) && tr.lead[i] > 0) {
        tone(mf(tr.lead[i] + shift - 5), t, stepDur * 0.7, null, 0.055, waveBrass, cmbDest);
      } else if (tr.style === 'rock' && i % 8 === 0 && tr.bass[i] > 0) {
        tone(mf(tr.bass[i] + 19 + shift), t, stepDur * 1.2, 'sawtooth', 0.06, null, cmbDest);
      } else if (adaptiveStageTheme === 'orbital' || adaptiveStageTheme === 'zoo') {
        if (i % 8 === 3 && tr.arp && tr.arp[i] > 0) {
          tone(mf(tr.arp[i] + 12 + shift), t, stepDur * 0.65, 'triangle', 0.048, null, cmbDest);
        }
      }
    }

    // BOSS INTENSITY LAYER (driving octave pulse + double-kick snare accent)
    if (adaptiveBoss && tr.bass[i] > 0 && i % 2 === 0) {
      tone(mf(tr.bass[i] + 24 + shift), t, stepDur * 0.75, 'sawtooth', 0.075, null, bosDest);
    }
    if (adaptiveBoss && (s % 16 === 14 || s % 16 === 15)) {
      noise(t, 0.07, 0.14, 2100, 'bandpass', bosDest);
    }

    // TENSION LAYER (Danger Zone <25% HP lub-dub heartbeat sub-bass pulse)
    if (adaptiveLowHp && (s % 8 === 0 || s % 8 === 2)) {
      tone(s % 8 === 0 ? 74 : 62, t, 0.14, 'sine', 0.28, null, tenDest, 34);
    }

    // Stage-tailored percussion routed across explore (base pulse) + combat (snare/fills)!
    if (tr.style === 'tribal') {
      if (s % 4 === 0 || s % 16 === 6 || s % 16 === 14) {
        tone(s % 8 === 0 ? 135 : 175, t, 0.11, 'sine', 0.26, null, expDest, 52);
      }
      if (s % 8 === 4) noise(t, 0.09, 0.16, 1400, 'bandpass', cmbDest);
      if (s % 2 === 1) noise(t, 0.028, 0.05, 6200, 'highpass', expDest);
    } else if (tr.style === 'train') {
      if (s % 4 === 0) tone(130, t, 0.08, 'sine', 0.26, null, expDest, 45);
      if (s % 4 === 2) noise(t, 0.04, 0.12, 3400, 'bandpass', cmbDest);
      if (s % 16 === 4 || s % 16 === 12) noise(t, 0.12, 0.2, 1850, 'bandpass', cmbDest);
      noise(t, 0.02, 0.04, 7800, 'highpass', expDest);
    } else {
      if (s % 4 === 0 || (tr.style === 'boss' && s % 16 === 14)) {
        tone(128, t, 0.09, 'sine', 0.26, null, expDest, 42);
        noise(t, 0.05, 0.13, 290, 'lowpass', cmbDest);
      }
      if (s % 16 === 4 || s % 16 === 12) {
        noise(t, 0.12, 0.19, 1750, 'bandpass', cmbDest);
        tone(215, t, 0.07, 'triangle', 0.12, null, cmbDest, 90);
      }
      if (s % 2 === 0 || adaptiveCombo >= 8) noise(t, 0.025, adaptiveCombo >= 8 ? 0.06 : 0.042, 7600, 'highpass', expDest);
    }
  }

  function playMusic(trackName) {
    if (!TRACKS[trackName]) trackName = 'street';
    if (currentTrack === trackName && timer) return;
    stopMusic();
    currentTrack = trackName;
    if (!ac) return;
    const tr = TRACKS[trackName];
    step = 0;
    nextTime = ac.currentTime + 0.05;
    timer = setInterval(() => {
      if (!ac || currentTrack !== trackName || ac.state !== 'running') return;
      // Mobile tab-resume crackle guard: never burst-schedule backlog after backgrounding!
      if (nextTime < ac.currentTime - 0.16) nextTime = ac.currentTime + 0.04;
      const stepDur = 60 / (tr.bpm * tempoMult) / 4;
      let guard = 0;
      while (nextTime < ac.currentTime + 0.14 && guard < 6) {
        scheduleStep(tr, step, nextTime, stepDur);
        step++;
        nextTime += stepDur;
        guard++;
      }
    }, 35);
  }

  function stopMusic() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    currentTrack = null;
  }

  const now = () => (ac ? ac.currentTime : 0);

  let currentPan = 0;
  function sfxDest(pan) {
    if (!ac || pan == null || !ac.createStereoPanner) return sfxGain;
    try {
      // One panner per sound so a later pan change cannot drag a sound already playing.
      const node = ac.createStereoPanner();
      node.pan.setValueAtTime(R.clamp(pan, -1, 1), ac.currentTime);
      node.connect(sfxGain);
      return node;
    } catch (_) {
      return sfxGain;
    }
  }
  function panFromX(x) {
    const camX = R.World ? R.World.camX || 0 : 0;
    const w = R.W || 960;
    return R.clamp(((Number(x) - camX) / w) * 2 - 1, -1, 1);
  }

  function caption(label) {
    if (!(R.Settings && R.Settings.data && R.Settings.data.soundCaptions)) return;
    if (!R.World) return;
    R.World.soundCaption = label;
    R.World.soundCaptionT = 1.4;
  }

  R.Audio = {
    init,
    playMusic,
    duckMusic,
    setPan(pan) {
      currentPan = pan == null ? 0 : pan;
    },
    panAt(x) {
      currentPan = panFromX(x);
      return currentPan;
    },
    caption,
    stopMusic,
    setTempoMult(m) {
      tempoMult = R.clamp(Number(m) || 1.0, 0.75, 1.55);
    },
    setAdaptiveState(opts) {
      if (!opts) return;
      adaptiveCombo = Math.max(0, Number(opts.combo) || 0);
      const nextLow = !!opts.lowHp;
      const nextP2 = !!opts.bossPhase2;
      const nextCombat = opts.inCombat != null ? !!opts.inCombat : adaptiveInCombat;
      const nextBoss = opts.bossActive != null ? !!opts.bossActive : adaptiveBoss;
      if (opts.stageTheme) adaptiveStageTheme = String(opts.stageTheme);
      const changed = nextLow !== adaptiveLowHp || nextP2 !== adaptiveBossP2 || nextCombat !== adaptiveInCombat || nextBoss !== adaptiveBoss;
      adaptiveLowHp = nextLow;
      adaptiveBossP2 = nextP2;
      adaptiveInCombat = nextCombat;
      adaptiveBoss = nextBoss;
      if (changed) applyLayerMix();
    },
    getAdaptiveState() {
      return {
        layer: adaptiveLayerName,
        combo: adaptiveCombo,
        lowHp: adaptiveLowHp,
        inCombat: adaptiveInCombat,
        bossActive: adaptiveBoss,
        bossPhase2: adaptiveBossP2,
        stageTheme: adaptiveStageTheme,
        ducking: !!(ac && ac.currentTime < duckUntil),
        initialized: !!ac
      };
    },
    get currentTrack() {
      return currentTrack;
    },
    TRACK_LIST: Object.keys(TRACKS).map((id) => ({ id, title: TRACKS[id].title || id.toUpperCase() })),
    SFX_LIST: [
      { id: 'roar', label: 'T-REX ROAR' },
      { id: 'superMove', label: 'HERO SUPER' },
      { id: 'koSlowMo', label: 'BOSS K.O.!' },
      { id: 'parry', label: 'PERFECT DODGE' },
      { id: 'rocket', label: 'BAZOOKA BLAST' },
      { id: 'flamethrower', label: 'FLAMETHROWER' },
      { id: 'taserShock', label: 'SHOCK BATON' },
      { id: 'wallBounce', label: 'WALL BOUNCE' },
      { id: 'stampede', label: 'TRICERATOPS' },
      { id: 'trainHorn', label: 'TRAIN HORN' },
      { id: 'medal', label: 'MEDAL UNLOCK' },
      { id: 'gradeStamp', label: 'RANK STAMP' }
    ],
    get muted() {
      return muted;
    },
    get bgmVolume() {
      return bgmVol;
    },
    get sfxVolume() {
      return sfxVol;
    },
    setBgmVolume(v) {
      bgmVol = R.clamp(Number(v), 0, 1);
      R.store.set('rook_bgm_vol', bgmVol.toFixed(2));
      if (bgmVol > 0 && muted) {
        muted = false;
        R.store.set('rook_muted', '0');
      }
      applyGains();
    },
    setSfxVolume(v) {
      sfxVol = R.clamp(Number(v), 0, 1);
      R.store.set('rook_sfx_vol', sfxVol.toFixed(2));
      if (sfxVol > 0 && muted) {
        muted = false;
        R.store.set('rook_muted', '0');
      }
      applyGains();
    },
    toggleMute() {
      muted = !muted;
      R.store.set('rook_muted', muted ? '1' : '0');
      applyGains();
      return muted;
    },
    whoosh() {
      noise(now(), 0.08, 0.12, 1600, 'bandpass');
      tone(340, now(), 0.07, 'triangle', 0.06, null, null, 140);
    },
    punch(heavy) {
      const t = now();
      tone(heavy ? 185 : 240, t, heavy ? 0.16 : 0.09, 'square', heavy ? 0.22 : 0.14, null, null, heavy ? 42 : 78);
      noise(t, heavy ? 0.14 : 0.08, heavy ? 0.28 : 0.16, heavy ? 1100 : 1600, 'lowpass');
    },
    clang() {
      const t = now();
      tone(880, t, 0.14, 'square', 0.15, null, null, 410);
      tone(1320, t, 0.1, 'triangle', 0.1, null, null, 720);
      noise(t, 0.08, 0.18, 3200, 'highpass');
    },
    slash() {
      const t = now();
      noise(t, 0.11, 0.22, 4200, 'highpass');
      tone(980, t, 0.09, 'sawtooth', 0.09, null, null, 280);
    },
    gun() {
      const t = now();
      noise(t, 0.16, 0.34, 1850, 'bandpass');
      tone(220, t, 0.11, 'sawtooth', 0.2, null, null, 45);
    },
    uzi() {
      const t = now();
      noise(t, 0.06, 0.26, 2600, 'bandpass');
      tone(320, t, 0.05, 'square', 0.14, null, null, 90);
    },
    rocket() {
      const t = now();
      noise(t, 0.34, 0.32, 950, 'bandpass');
      tone(190, t, 0.28, 'sawtooth', 0.2, null, null, 55);
    },
    waterSpray() {
      const t = now();
      noise(t, 0.45, 0.26, 2800, 'bandpass');
      tone(480, t, 0.25, 'sine', 0.08, null, null, 980);
    },
    jump() {
      tone(250, now(), 0.13, 'square', 0.09, null, null, 620);
    },
    dash() {
      noise(now(), 0.12, 0.15, 900, 'lowpass');
      tone(190, now(), 0.1, 'sawtooth', 0.08, null, null, 340);
    },
    special() {
      const t = now();
      [440, 554, 659, 880].forEach((f, i) => tone(f, t + i * 0.04, 0.16, 'sawtooth', 0.13, null, null, f * 1.2));
      noise(t, 0.26, 0.24, 1400, 'bandpass');
    },
    throwMove() {
      const t = now();
      tone(320, t, 0.18, 'triangle', 0.14, null, null, 110);
      noise(t, 0.12, 0.15, 1100, 'bandpass');
    },
    hurt() {
      const t = now();
      tone(360, t, 0.18, 'sawtooth', 0.18, null, null, 95);
      noise(t, 0.12, 0.18, 900, 'lowpass');
    },
    ko() {
      const t = now();
      duckMusic(0.55, 0.38);
      tone(160, t, 0.3, 'sawtooth', 0.24, null, null, 38);
      noise(t, 0.28, 0.3, 850, 'lowpass');
    },
    roar() {
      const t = now();
      duckMusic(0.5, 0.45);
      tone(165, t, 0.42, 'sawtooth', 0.26, null, null, 62);
      tone(118, t + 0.05, 0.38, 'square', 0.16, null, null, 48);
      noise(t, 0.36, 0.22, 720, 'bandpass');
    },
    smash() {
      const t = now();
      duckMusic(0.78, 0.14);
      noise(t, 0.24, 0.3, 1200, 'lowpass');
      tone(140, t, 0.2, 'square', 0.18, null, null, 45);
    },
    boom() {
      const t = now();
      duckMusic(0.62, 0.35);
      noise(t, 0.65, 0.42, 780, 'lowpass');
      tone(110, t, 0.55, 'triangle', 0.34, null, null, 28);
    },
    pickup() {
      const t = now();
      [69, 73, 76, 81].forEach((n, i) => tone(mf(n), t + i * 0.045, 0.11, 'square', 0.1));
    },
    heal() {
      const t = now();
      [64, 67, 71, 76, 79].forEach((n, i) => tone(mf(n), t + i * 0.05, 0.14, 'triangle', 0.16));
    },
    goArrow() {
      const t = now();
      tone(784, t, 0.09, 'square', 0.11);
      tone(1046, t + 0.09, 0.14, 'square', 0.11);
    },
    select() {
      tone(587, now(), 0.07, 'square', 0.1, null, null, 740);
    },
    confirm() {
      const t = now();
      [64, 69, 76].forEach((n, i) => tone(mf(n), t + i * 0.06, 0.14, 'square', 0.12));
    },
    stageClear() {
      const t = now();
      [64, 67, 71, 76, 74, 76, 79].forEach((n, i) => tone(mf(n), t + i * 0.09, 0.22, 'square', 0.14));
    },
    gameOver() {
      const t = now();
      [64, 62, 60, 57, 52].forEach((n, i) => tone(mf(n), t + i * 0.2, 0.32, 'triangle', 0.22));
    },
    engineRev() {
      const t = now();
      tone(72, t, 0.22, 'sawtooth', 0.14, null, null, 155);
      noise(t, 0.2, 0.12, 480, 'lowpass');
    },
    trainHorn() {
      const t = now();
      tone(233, t, 0.45, 'sawtooth', 0.16);
      tone(294, t, 0.45, 'sawtooth', 0.14);
    },
    thunder() {
      const t = now();
      noise(t, 0.9, 0.34, 420, 'lowpass');
      tone(75, t, 0.65, 'sawtooth', 0.22, null, null, 28);
    },
    rage() {
      const t = now();
      [330, 440, 554, 659, 880].forEach((f, i) => tone(f, t + i * 0.045, 0.24, 'sawtooth', 0.15, null, null, f * 1.15));
      noise(t, 0.32, 0.24, 1800, 'bandpass');
    },
    stampede() {
      const t = now();
      [0, 0.14, 0.28, 0.42].forEach((o) => {
        tone(110, t + o, 0.11, 'sine', 0.3, null, null, 42);
        noise(t + o, 0.08, 0.2, 550, 'lowpass');
      });
      tone(145, t + 0.05, 0.45, 'sawtooth', 0.2, null, null, 72);
    },
    lift() {
      tone(180, now(), 0.12, 'triangle', 0.14, null, null, 340);
    },
    buy() {
      const t = now();
      tone(988, t, 0.08, 'square', 0.12);
      tone(1318, t + 0.08, 0.16, 'square', 0.12);
    },
    unlock() {
      const t = now();
      [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => tone(mf(n), t + i * 0.07, 0.22, 'square', 0.14));
    },
    parry() {
      const t = now();
      duckMusic(0.7, 0.18);
      tone(1046, t, 0.14, 'triangle', 0.2, null, null, 1568);
      tone(784, t + 0.03, 0.18, 'square', 0.12, null, null, 1175);
      noise(t, 0.08, 0.16, 4800, 'highpass');
    },
    koSlowMo() {
      const t = now();
      duckMusic(0.38, 0.68);
      tone(150, t, 0.72, 'sawtooth', 0.28, null, null, 28);
      noise(t, 0.65, 0.35, 620, 'lowpass');
    },
    medal() {
      const t = now();
      [72, 76, 79, 84].forEach((n, i) => tone(mf(n), t + i * 0.06, 0.18, 'triangle', 0.16));
    },
    shockwave() {
      const t = now();
      tone(120, t, 0.38, 'sine', 0.34, null, null, 34);
      noise(t, 0.32, 0.28, 520, 'lowpass');
    },
    rampJump() {
      const t = now();
      tone(220, t, 0.26, 'sawtooth', 0.14, null, null, 740);
      noise(t, 0.18, 0.12, 1400, 'bandpass');
    },
    shieldClang() {
      const t = now();
      tone(640, t, 0.12, 'square', 0.16, null, null, 380);
      tone(1480, t, 0.09, 'triangle', 0.12);
    },
    flamethrower() {
      const t = now();
      noise(t, 0.16, 0.26, 980, 'bandpass');
      tone(160, t, 0.12, 'sawtooth', 0.09, null, null, 90);
    },
    taserShock() {
      const t = now();
      [1400, 920, 1720, 840].forEach((f, i) => tone(f, t + i * 0.03, 0.045, 'square', 0.13));
      noise(t, 0.16, 0.18, 5200, 'highpass');
    },
    wallBounce() {
      const t = now();
      tone(145, t, 0.18, 'square', 0.24, null, null, 48);
      noise(t, 0.14, 0.26, 900, 'lowpass');
    },
    superMove() {
      const t = now();
      duckMusic(0.42, 0.55);
      [262, 330, 392, 523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.038, 0.28, 'sawtooth', 0.16, null, null, f * 1.12));
      noise(t, 0.45, 0.32, 1600, 'bandpass');
    },
    juggleHit() {
      const t = now();
      tone(420, t, 0.1, 'triangle', 0.15, null, null, 880);
      noise(t, 0.07, 0.14, 2400, 'bandpass');
    },
    tunnelWhoosh() {
      const t = now();
      noise(t, 0.36, 0.28, 1200, 'bandpass');
      tone(480, t, 0.32, 'sawtooth', 0.14, null, null, 110);
    },
    gradeStamp() {
      const t = now();
      tone(180, t, 0.16, 'square', 0.24, null, null, 58);
      tone(784, t + 0.04, 0.24, 'triangle', 0.18, null, null, 1046);
    },
    // #41 Hero Formant Grunt / Shout / Taunt Voice Synth!
    heroVoice(heroId, kind) {
      if (!ac) return;
      const t = now();
      const pitchMap = { rook: 185, jack: 128, hanna: 265, cyber: 162, kai: 210 };
      const base = pitchMap[heroId] || 180;
      const o = ac.createOscillator();
      const f = ac.createBiquadFilter();
      const g = ac.createGain();
      o.type = heroId === 'cyber' ? 'square' : 'sawtooth';
      f.type = 'bandpass';
      f.Q.value = 3.2;
      let dur = 0.11;
      let fStart = 720;
      let fEnd = 440;
      let pStart = base;
      let pEnd = base * 0.78;
      if (kind === 'heavy') {
        dur = 0.16;
        pStart = base * 1.15;
        pEnd = base * 0.7;
        fStart = 980;
      } else if (kind === 'super') {
        dur = 0.34;
        pStart = base * 1.1;
        pEnd = base * 1.55;
        fStart = 1280;
        fEnd = 820;
      } else if (kind === 'hurt') {
        dur = 0.19;
        pStart = base * 1.25;
        pEnd = base * 0.58;
        fStart = 640;
        fEnd = 320;
      } else if (kind === 'taunt') {
        dur = 0.26;
        pStart = base * 0.95;
        pEnd = base * 1.32;
        fStart = 1100;
        fEnd = 1480;
      }
      o.frequency.setValueAtTime(pStart, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(40, pEnd), t + dur);
      f.frequency.setValueAtTime(fStart, t);
      f.frequency.exponentialRampToValueAtTime(Math.max(120, fEnd), t + dur);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(f);
      f.connect(g);
      g.connect(sfxGain);
      o.start(t);
      o.stop(t + dur + 0.01);
    },
    // #41 Combo-Reactive Arcade Crowd / Ambience Cheer!
    crowdCheer(intensity) {
      if (!ac) return;
      const t = now();
      const lv = R.clamp(intensity || 1, 0.5, 2.0);
      noise(t, 0.45 * lv, 0.13 * lv, 1150, 'bandpass');
      noise(t + 0.08, 0.38 * lv, 0.09 * lv, 2200, 'bandpass');
      tone(523, t, 0.14, 'triangle', 0.07 * lv, null, null, 659);
    },
    guardBlock() {
      const t = now();
      tone(420, t, 0.09, 'triangle', 0.18, null, null, 220);
      noise(t, 0.05, 0.14, 2400, 'bandpass');
    },
    guardBreak() {
      const t = now();
      tone(320, t, 0.28, 'sawtooth', 0.24, null, null, 68);
      noise(t, 0.26, 0.32, 1600, 'highpass');
    },
    freezeShatter() {
      const t = now();
      [1560, 2093, 1860, 2637].forEach((f, i) => tone(f, t + i * 0.025, 0.08, 'triangle', 0.13));
      noise(t, 0.14, 0.22, 4600, 'highpass');
    },
    taunt() {
      const t = now();
      tone(440, t, 0.09, 'square', 0.11, null, null, 587);
      tone(659, t + 0.09, 0.16, 'square', 0.12, null, null, 880);
    },
    clashHit() {
      const t = now();
      tone(780, t, 0.08, 'square', 0.18, null, null, 1240);
      noise(t, 0.07, 0.2, 3200, 'highpass');
    },
    rescue() {
      const t = now();
      [587, 740, 880, 1175].forEach((f, i) => tone(f, t + i * 0.055, 0.15, 'triangle', 0.15));
    },
    cameraShutter() {
      const t = now();
      noise(t, 0.045, 0.28, 3800, 'highpass');
      tone(1200, t + 0.03, 0.04, 'square', 0.12, null, null, 480);
    },
    logoSlam() {
      const t = now();
      tone(110, t, 0.35, 'sine', 0.35, null, null, 32);
      noise(t, 0.28, 0.3, 620, 'lowpass');
    },
    // #49 Unlockable Announcer Voice Packs (classic / cyber / dino / retro8)
    announcerCall(kind) {
      if (!ac) return;
      const t = now();
      const pack = R.VoicePacks ? R.VoicePacks.getSelected() : 'classic';
      const wave = pack === 'cyber' ? 'square' : pack === 'retro8' ? 'triangle' : 'sawtooth';
      const basePitch = pack === 'dino' ? 98 : pack === 'cyber' ? 215 : pack === 'retro8' ? 320 : 165;
      const calls = {
        ko: [[1.4, 0.14, 1.0], [0.82, 0.28, 0.55]],
        combo: [[1.0, 0.08, 1.2], [1.28, 0.12, 1.5]],
        super: [[0.9, 0.12, 1.4], [1.35, 0.16, 1.85], [1.65, 0.22, 1.4]],
        perfect: [[1.2, 0.09, 1.5], [1.55, 0.18, 1.9]],
        finish: [[1.1, 0.11, 0.85], [0.95, 0.16, 0.65]],
        round: [[1.0, 0.1, 1.25], [1.25, 0.14, 1.5]],
        continue: [[1.1, 0.12, 0.9], [0.9, 0.16, 0.72]]
      };
      const seq = calls[kind] || calls.ko;
      let off = 0;
      seq.forEach(([m0, dur, m1]) => {
        const o = ac.createOscillator();
        const f = ac.createBiquadFilter();
        const g = ac.createGain();
        o.type = wave;
        f.type = 'bandpass';
        f.Q.value = pack === 'cyber' ? 6.5 : 3.2;
        o.frequency.setValueAtTime(basePitch * m0, t + off);
        o.frequency.exponentialRampToValueAtTime(Math.max(45, basePitch * m1), t + off + dur);
        f.frequency.setValueAtTime(pack === 'dino' ? 520 : 980 * m0, t + off);
        f.frequency.exponentialRampToValueAtTime(pack === 'dino' ? 240 : 620 * m1, t + off + dur);
        g.gain.setValueAtTime(0.14, t + off);
        g.gain.exponentialRampToValueAtTime(0.001, t + off + dur);
        o.connect(f);
        f.connect(g);
        g.connect(sfxGain);
        o.start(t + off);
        o.stop(t + off + dur + 0.015);
        off += dur * 0.88;
      });
      if (pack === 'retro8') {
        tone(basePitch * 2.5, t, 0.18, 'square', 0.08, null, null, basePitch * 3.2);
      } else if (pack === 'dino') {
        noise(t, 0.26, 0.18, 520, 'bandpass');
      }
    },
    laserLock() {
      const t = now();
      tone(1320, t, 0.09, 'sine', 0.11, null, null, 1760);
    },
    bombBeep() {
      const t = now();
      tone(1480, t, 0.05, 'square', 0.11);
    },
    burrow() {
      const t = now();
      noise(t, 0.22, 0.22, 420, 'lowpass');
      tone(95, t, 0.2, 'sawtooth', 0.14, null, null, 45);
    },
    teleport() {
      const t = now();
      tone(920, t, 0.12, 'triangle', 0.14, null, null, 280);
      noise(t, 0.1, 0.14, 3400, 'highpass');
    },
    chargeRelease(tier) {
      const t = now();
      const lv = Math.max(1, Math.min(3, tier || 1));
      tone(240 * lv, t, 0.22, 'sawtooth', 0.2, null, null, 880 + lv * 220);
      noise(t, 0.18, 0.22, 1800, 'bandpass');
    },
    exBurst() {
      const t = now();
      [330, 440, 659, 880].forEach((f, i) => tone(f, t + i * 0.03, 0.2, 'sawtooth', 0.16, null, null, f * 1.25));
      noise(t, 0.26, 0.24, 2200, 'bandpass');
    },
    stanceSwap(isPower) {
      const t = now();
      tone(isPower ? 260 : 520, t, 0.11, 'square', 0.14, null, null, isPower ? 180 : 880);
    },
    reflect() {
      const t = now();
      tone(1046, t, 0.12, 'triangle', 0.2, null, null, 1860);
      noise(t, 0.07, 0.16, 4800, 'highpass');
    },
    execute() {
      const t = now();
      tone(140, t, 0.28, 'sawtooth', 0.28, null, null, 42);
      [523, 659, 1046].forEach((f, i) => tone(f, t + 0.04 + i * 0.035, 0.18, 'square', 0.14));
      noise(t, 0.26, 0.3, 1400, 'bandpass');
    },
    switchHit() {
      const t = now();
      tone(440, t, 0.08, 'square', 0.16, null, null, 720);
      tone(720, t + 0.07, 0.1, 'triangle', 0.14);
    },
    windGust() {
      const t = now();
      noise(t, 0.55, 0.14, 780, 'bandpass');
    },
    firework() {
      const t = now();
      tone(420, t, 0.16, 'sine', 0.09, null, null, 980);
      noise(t + 0.14, 0.22, 0.16, 2600, 'highpass');
    },
    continueTick() {
      const t = now();
      tone(587, t, 0.1, 'square', 0.15, null, null, 440);
    },
    // v9.0 SFX Suite
    heartbeat() {
      const t = now();
      tone(78, t, 0.11, 'sine', 0.24, null, null, 38);
      tone(66, t + 0.16, 0.13, 'sine', 0.2, null, null, 32);
    },
    strikerCall() {
      const t = now();
      [440, 587, 880, 1175].forEach((f, i) => tone(f, t + i * 0.035, 0.15, 'square', 0.14));
      noise(t + 0.08, 0.16, 0.18, 2200, 'bandpass');
    },
    techRoll() {
      const t = now();
      tone(340, t, 0.1, 'triangle', 0.16, null, null, 760);
      noise(t, 0.08, 0.12, 3200, 'highpass');
    },
    disarm() {
      const t = now();
      tone(980, t, 0.08, 'square', 0.16, null, null, 360);
      noise(t, 0.14, 0.2, 2600, 'bandpass');
    },
    infuse() {
      const t = now();
      [392, 523, 659, 1046].forEach((f, i) => tone(f, t + i * 0.045, 0.2, 'triangle', 0.16, null, null, f * 1.15));
    },
    titanBeam() {
      const t = now();
      tone(120, t, 0.42, 'sawtooth', 0.26, null, null, 48);
      tone(640, t, 0.36, 'square', 0.14, null, null, 180);
      noise(t, 0.4, 0.28, 920, 'bandpass');
    },
    bountyAlarm() {
      const t = now();
      tone(880, t, 0.11, 'sawtooth', 0.16, null, null, 1240);
      tone(880, t + 0.15, 0.11, 'sawtooth', 0.16, null, null, 1240);
    },
    babyRescue() {
      const t = now();
      tone(659, t, 0.08, 'triangle', 0.16, null, null, 880);
      tone(880, t + 0.07, 0.12, 'triangle', 0.16, null, null, 1318);
    },
    towerAscend() {
      const t = now();
      [330, 440, 554, 659, 880].forEach((f, i) => tone(f, t + i * 0.05, 0.18, 'square', 0.13));
    },
    footstep(surface) {
      const t = now();
      const kind = surface || 'street';
      if (kind === 'metal') {
        tone(420, t, 0.04, 'square', 0.035, null, null, 180);
        noise(t, 0.03, 0.03, 2400, 'highpass');
      } else if (kind === 'mud') {
        noise(t, 0.07, 0.045, 500, 'lowpass');
        tone(90, t, 0.05, 'sine', 0.03);
      } else if (kind === 'sand') {
        noise(t, 0.05, 0.04, 1400, 'bandpass');
      } else {
        tone(160, t, 0.035, 'triangle', 0.03, null, null, 90);
        noise(t, 0.03, 0.025, 900, 'lowpass');
      }
    }
  };

  ['punch', 'hurt', 'confirm', 'roar', 'parry', 'medal', 'stageClear', 'buy'].forEach((name) => {
    const orig = R.Audio[name];
    if (typeof orig !== 'function') return;
    R.Audio[name] = function () {
      caption(String(name).toUpperCase());
      return orig.apply(this, arguments);
    };
  });
})(window.ROOK);
