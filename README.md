<div align="center">

![ROOK: DINO STREETS](assets/banner.svg)

# ROOK: DINO STREETS

**A 16-bit 2.5D belt-scrolling arcade beat-'em-up inspired by *Cadillacs and Dinosaurs*.**
Zero build step. Zero dependencies. Pure HTML5 Canvas 2D + WebAudio — open it or host it statically and play.

![Zero dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![Architecture](https://img.shields.io/badge/engine-2.5D%20Canvas%20%2B%20WebAudio-orange)
![Platform](https://img.shields.io/badge/platform-browser%20%28desktop%20%2B%20mobile%29-blue)
![Controls](https://img.shields.io/badge/controls-keyboard%20%2B%20touch%20%2B%20gamepad-purple)

</div>

---

## Play

Open `index.html` directly in any modern browser — or serve it locally / host on GitHub Pages:

```bash
git clone https://github.com/KobiTalha/rook-downtown.git
cd rook-downtown
python3 -m http.server 8000
# open http://localhost:8000
```

> High scores and CRT/Sound preferences are persisted via `localStorage` when served over `http://` or `https://` (and degrade safely on `file://`).

---

## Features

| Area | Highlights |
|---|---|
| **3 Playable Heroes** | **ROOK** (Blitz Speed / Cyclone Kick), **JACK** (Power Brawler / Tiger Uppercut), **HANNA** (Weapon Master / Tempest Spin) — each with distinct stats, palettes, and specials |
| **True 2.5D Combat** | 8-direction movement (`X + Z` depth sorting), 4-hit melee combo, double-tap **Dash Attack**, **Jump Kick**, **Auto-Grab + Knee Bash / Bowling Throw**, and HP-cost **Desperation Special** |
| **3 Full Arcade Stages** | **Stage 1:** *City in the Sea* (Downtown Neon Streets + Boss *Vice The Butcher*), **Stage 2:** *Jurassic Highway* (**1953 Turbo Cadillac Rampage** + Boss *War Rig Mk-IV*), **Stage 3:** *Swamp Citadel* (Prehistoric Ruins & Bio-Lab + Final Boss *Rex-Mech Alpha*) |
| **Weapons & Pickups** | Smash oil barrels and crates for **Steel Pipe**, **Combat Knife**, **Magnum .44**, **Riot Shotgun**, **Dynamite**, **Roast BBQ / Burger / Cola** heals, and gold treasure |
| **Enemies & Dinosaurs** | Street Punks, Knife Thugs, Armored Heavy Brawlers, Rifle Poachers, leaping **Velociraptors**, acid-spitting **Dilophosaurs**, plus 3 multi-phase bosses |
| **Authentic Arcade HUD** | Hero portrait, segmented HP bar, **3 Lives + 2 Continues**, live enemy HP bar on hit, combo counter, flashing **`GO →`** wave indicator, and Starting Stage selector |
| **WebAudio Synth** | 3 original 16-bit chiptune/FM arcade tracks (*Street*, *Highway*, *Boss*) + synthesized punches, clangs, gunshots, explosions, and dino roars |
| **Controls & Polish** | Keyboard, **Gamepad API**, and Mobile Virtual Thumbstick + Touch Buttons, CRT scanlines toggle, fullscreen, auto-pause on tab switch |

---

## Controls

| Action | Keyboard | Touch | Gamepad |
|---|---|---|---|
| Move (8-way) / Steer Cadillac | `WASD` or Arrow Keys | Virtual Thumbstick | Left Stick / D-Pad |
| Dash / Blitz Attack | Double-tap `←`/`→` or `A`/`D`, then Hit | — | — |
| Attack / Pick Up / Throw / Shoot | `J`, `Z`, or `X` | `HIT` button | `X` / `B` |
| Jump / Cadillac Hop | `Space` or `K` | `JUMP` button | `A` |
| Desperation Special / Turbo Ram | `L` or `Shift` | `SPEC` button | `Y` / `RB` |
| Pause / Resume | `P` or `Esc` | `II` button | `Start` |
| Mute / CRT / Fullscreen | `M` / `C` / `F` | Toolbar buttons | — |

Full combat move list & boss tips in [docs/CONTROLS.md](docs/CONTROLS.md).

---

## Project Structure

```text
rook-downtown/
├── index.html          # Responsive arcade cabinet shell & script loader
├── css/
│   └── style.css       # Retro cabinet UI, CRT scanlines, mobile thumbstick
├── js/
│   ├── config.js       # Heroes, weapons, items, enemy/dino specs, 5x7 pixel font
│   ├── audio.js        # Multi-track WebAudio arcade music & SFX synthesizer
│   ├── stages.js       # Stage 1–3 layouts, props, camera-lock wave zones
│   ├── entities.js     # 2.5D combat state machine, grab/throw, AI, Cadillac mode
│   ├── renderer.js     # 3 parallax worlds, procedural sprites, HUD & screens
│   └── game.js         # Main loop, keyboard/gamepad/touch input, auto-pause
├── assets/
│   └── banner.svg      # Title banner artwork
├── docs/
│   └── CONTROLS.md     # Complete move list and strategy guide
├── CHANGELOG.md
└── LICENSE
```

Classic deferred scripts (`window.ROOK` namespace) are used intentionally so the game works **both** over `file://` and on any static web host with zero build step.

---

## License

[MIT](LICENSE) — play it, fork it, remix it.
