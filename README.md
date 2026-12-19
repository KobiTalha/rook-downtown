<div align="center">

![ROOK — DOWNTOWN](assets/banner.svg)

# ROOK — DOWNTOWN

**A retro 16-bit side-scrolling action game in a single HTML file.**
No build step. No dependencies. No install. Open it and play.

![Single file](https://img.shields.io/badge/single--file-HTML-orange)
![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![Platform](https://img.shields.io/badge/platform-browser-blue)
![Controls](https://img.shields.io/badge/controls-keyboard%20%2B%20touch-purple)

</div>

---

## ▶️ Play

Open `index.html` in any modern browser — that's it.

Or serve it locally:

```bash
git clone https://github.com/KobiTalha/rook-downtown.git
cd rook-downtown
python3 -m http.server 8000
# visit http://localhost:8000
```

> **Tip:** hi-score saving uses `localStorage`, which needs a hosted origin
> (http/https). Opening the file directly still plays fine — the score just
> won't persist between sessions.

## 🎮 What is it?

You are **Rook**, running rooftops across a neon dusk city that slowly
grades into night. Drones, crows, ground robots and helicopters hunt you
sector by sector — survive, chain combos, grab pickups, and face the
**boss gunship** every ~5,000 points.

## ✨ Features

| Area | Details |
|---|---|
| 🌆 World | 4-layer parallax neon city, dusk-to-night grading, fog, wet-road reflections |
| 💥 Feel | Particles, screen shake, hit-stop, CRT toggle, vignette |
| 👾 Enemies | 5 types — drone, crow, ground robot, turret, helicopter — plus an enraging boss gunship |
| 🔥 Systems | Combo multiplier up to **×8**, adrenaline slow-mo, sector progression with heals |
| 🎁 Pickups | Spread shot, rapid fire, shield, +30 HP |
| 🎵 Audio | WebAudio 150 BPM NES-style chiptune + SFX, mute toggle |
| 📱 Controls | Keyboard **and** mobile touch, fullscreen, pause |
| 🏆 Score | Persistent local hi-score |
| 🛡️ Robust | DPR-aware scaling, portrait letterbox with rotate hint, guarded storage/audio so it never blank-screens on phones |

## 🕹️ Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | Arrow keys / A, D | On-screen buttons |
| Jump | Space / W | On-screen button |
| Shoot | J / X | On-screen button |
| Adrenaline (slow-mo) | K / Shift | On-screen button |
| Pause | P / Esc | HUD button |
| Fullscreen | F | HUD button |

Full details in [docs/CONTROLS.md](docs/CONTROLS.md).

## 🗂️ Project structure

```
rook-downtown/
├── index.html          # the entire game — engine, art, audio, UI
├── assets/
│   └── banner.svg      # title banner used in this README
├── docs/
│   └── CONTROLS.md     # full control reference
├── CHANGELOG.md
└── LICENSE
```

Everything — rendering, physics, enemy AI, procedural audio — lives in
`index.html` on purpose: the whole game is one file you can send to a
friend and it just runs.

## 🛠️ Tech

- **Canvas 2D** rendering with device-pixel-ratio aware scaling
- **WebAudio** procedural chiptune (no audio files)
- Vanilla JavaScript, zero libraries, zero build tools

## 📜 Changelog

See [CHANGELOG.md](CHANGELOG.md).

## 📄 License

[MIT](LICENSE) — play it, fork it, remix it.
