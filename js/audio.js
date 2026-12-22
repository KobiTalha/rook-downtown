'use strict';
/* ==========================================================================
   ROOK — DOWNTOWN: DINO STREETS
   WebAudio 16-bit CPS-1 Inspired Arcade Music & SFX Synthesizer
   ========================================================================== */
window.ROOK = window.ROOK || {};

(function (R) {
  let ac = null;
  let master = null;
  let musicGain = null;
  let sfxGain = null;
  let noiseBuf = null;
  let muted = R.store.get('rook_muted', '0') === '1';
  let step = 0;
  let nextTime = 0;
  let timer = null;
  let currentTrack = null;
  let waveLead = null;
  let waveSynth = null;

  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // 3 full 64-step arcade loops: street (funky beat'em up), highway (turbo rock), boss (intense)
  const TRACKS = {
    street: {
      bpm: 136,
      lead: [
        64, -1, 67, -1, 71, -1, 74, -1, 71, -1, 67, 69, 67, -1, 64, -1,
        62, -1, 64, -1, 67, -1, 71, -1, 69, -1, 67, -1, 64, -1, -1, -1,
        76, -1, 74, -1, 71, -1, 69, -1, 67, -1, 69, 71, 74, -1, 71, -1,
        69, -1, 67, -1, 64, -1, 62, -1, 64, -1, 67, 69, 64, -1, -1, -1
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
    highway: {
      bpm: 158,
      lead: [
        69, -1, 72, -1, 76, -1, 72, 74, 76, -1, 79, -1, 76, -1, 72, -1,
        67, -1, 71, -1, 74, -1, 71, 72, 74, -1, 76, -1, 74, -1, 71, -1,
        65, -1, 69, -1, 72, -1, 76, -1, 74, -1, 72, -1, 69, -1, 67, -1,
        64, 67, 71, 74, 76, -1, 79, -1, 81, -1, 79, 76, 74, -1, -1, -1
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
    boss: {
      bpm: 164,
      lead: [
        64, 65, 64, -1, 64, 67, 65, -1, 64, 65, 64, 62, 60, -1, 59, -1,
        64, 65, 64, -1, 71, -1, 70, -1, 69, -1, 67, -1, 65, -1, 64, -1,
        76, -1, 75, -1, 74, -1, 71, -1, 72, -1, 71, -1, 69, -1, 67, -1,
        64, 67, 71, 76, 75, 74, 71, 69, 67, 65, 64, 62, 64, -1, -1, -1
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
    }
  };

  function pulseWave(duty) {
    const n = 32;
    const real = new Float32Array(n);
    const imag = new Float32Array(n);
    for (let i = 1; i < n; i++) {
      imag[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * duty);
    }
    return ac.createPeriodicWave(real, imag);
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
      master.gain.value = muted ? 0 : 0.88;
      const comp = ac.createDynamicsCompressor();
      master.connect(comp);
      comp.connect(ac.destination);

      musicGain = ac.createGain();
      musicGain.gain.value = 0.42;
      musicGain.connect(master);

      sfxGain = ac.createGain();
      sfxGain.gain.value = 0.92;
      sfxGain.connect(master);

      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

      waveLead = pulseWave(0.25);
      waveSynth = pulseWave(0.5);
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
    g.connect(dest || sfxGain);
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
    g.connect(dest || sfxGain);
    src.start(t, Math.random());
    src.stop(t + dur + 0.02);
  }

  function scheduleStep(tr, s, t, stepDur) {
    const i = s % 64;
    if (tr.lead[i] > 0) tone(mf(tr.lead[i]), t, stepDur * 1.75, null, 0.14, waveLead, musicGain);
    if (tr.arp[i] > 0) tone(mf(tr.arp[i]), t, stepDur * 0.9, null, 0.055, waveSynth, musicGain);
    if (tr.bass[i] > 0) tone(mf(tr.bass[i] + 12), t, stepDur * 1.5, 'sawtooth', 0.18, null, musicGain);
    // Punchy arcade drums
    if (s % 4 === 0) {
      tone(125, t, 0.09, 'sine', 0.28, null, musicGain, 42);
      noise(t, 0.05, 0.14, 280, 'lowpass', musicGain);
    }
    if (s % 16 === 4 || s % 16 === 12) {
      noise(t, 0.12, 0.19, 1750, 'bandpass', musicGain);
      tone(210, t, 0.07, 'triangle', 0.12, null, musicGain, 90);
    }
    if (s % 2 === 0) noise(t, 0.025, 0.045, 7600, 'highpass', musicGain);
  }

  function playMusic(trackName) {
    if (!TRACKS[trackName]) trackName = 'street';
    if (currentTrack === trackName && timer) return;
    stopMusic();
    currentTrack = trackName;
    if (!ac) return;
    const tr = TRACKS[trackName];
    const stepDur = 60 / tr.bpm / 4;
    step = 0;
    nextTime = ac.currentTime + 0.05;
    timer = setInterval(() => {
      if (!ac || currentTrack !== trackName) return;
      while (nextTime < ac.currentTime + 0.14) {
        scheduleStep(tr, step, nextTime, stepDur);
        step++;
        nextTime += stepDur;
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

  R.Audio = {
    init,
    playMusic,
    stopMusic,
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      R.store.set('rook_muted', muted ? '1' : '0');
      if (master) master.gain.value = muted ? 0 : 0.88;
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
      noise(t, 0.18, 0.36, 1800, 'bandpass');
      tone(220, t, 0.12, 'sawtooth', 0.22, null, null, 45);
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
      tone(160, t, 0.3, 'sawtooth', 0.24, null, null, 38);
      noise(t, 0.28, 0.3, 850, 'lowpass');
    },
    roar() {
      const t = now();
      tone(165, t, 0.42, 'sawtooth', 0.26, null, null, 62);
      tone(118, t + 0.05, 0.38, 'square', 0.16, null, null, 48);
      noise(t, 0.36, 0.22, 720, 'bandpass');
    },
    smash() {
      const t = now();
      noise(t, 0.24, 0.3, 1200, 'lowpass');
      tone(140, t, 0.2, 'square', 0.18, null, null, 45);
    },
    boom() {
      const t = now();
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
    }
  };
})(window.ROOK);
