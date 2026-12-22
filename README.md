<div align="center">

![ROOK: DINO STREETS](assets/banner.svg)

# ROOK: DINO STREETS — Ultimate Edition (v4.0.0)

**A 16-bit 2.5D belt-scrolling arcade beat-'em-up inspired by *Cadillacs and Dinosaurs*.**
Zero build step. Zero dependencies. Pure HTML5 Canvas 2D + WebAudio — play directly on desktop or mobile in your browser!

[![Play Live](https://img.shields.io/badge/PLAY%20LIVE-GitHub%20Pages-brightgreen?style=for-the-badge)](https://kobitalha.github.io/rook-downtown/)
![Zero dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![Architecture](https://img.shields.io/badge/engine-2.5D%20Canvas%20%2B%20WebAudio-orange)
![Controls](https://img.shields.io/badge/controls-keyboard%20%2B%20mobile%20touch%20%2B%20gamepad-purple)

</div>

---

## Play

Play online directly at **[https://kobitalha.github.io/rook-downtown/](https://kobitalha.github.io/rook-downtown/)** — or run locally with zero install:

```bash
git clone https://github.com/KobiTalha/rook-downtown.git
cd rook-downtown
python3 -m http.server 8000
# open http://localhost:8000
```

---

## Features (v4.0.0 Ultimate Arcade Edition)

| Area | Highlights |
|---|---|
| **4 Playable Heroes** | **ROOK**, **JACK**, **HANNA**, plus unlockable secret 4th hero **CYBER-ROOK** (clear the game or reach `15,000` score!) — outlined & shaded 16-bit sprites with dynamic expressions |
| **3 Modes & 3 Difficulties** | **ARCADE** (5 stages + Gold Garage Shop), **BOSS RUSH** (timed 3-boss gauntlet), and **ENDLESS SURVIVAL** arena across **EASY / ARCADE / MANIAC** difficulties |
| **True 2.5D Combat & Rage** | 4-hit combo, Blitz Dash Kick, Jump Kick, Auto-Grab + Bowling Throw, **Lift & Throw Crates/Barrels** (`E` or `Up + Hit`), **RAGE / OVERDRIVE** mode (1.75× power + fire aura + free specials!), and **Friendly Triceratops Stampede** (smash Dino Cages!) |
| **5 Stages & Gold Shop** | **City in the Sea** (Sunset→Midnight weather) → **Bonus: Smash The Car!** → **Jurassic Highway** (1953 Turbo Cadillac) → **Subway Express** (Moving Train) → **Swamp Citadel** (Storm Lightning & Thunder), with a **Gold Garage Mini-Shop** between stages |
| **7 Weapons & Boss Dialogues** | Steel Pipe, Knife, Magnum .44, **UZI SMG**, Riot Shotgun, **Bazooka**, Dynamite, interactive Fire Hydrants / Flaming TNT Barrels / Parked Cars, and comic Boss Intro Dialogues |
| **Hall of Fame & Share Card** | Arcade **Attract Mode** on Title, **3-Letter Initials (`AAA`)** Top-10 Hall of Fame (cloud-ready + local fallback), and one-click **Download Scorecard PNG** |
| **6-Track Audio + Mixer** | 6 rich stage-specific WebAudio chiptune/FM tracks + independent persistent **BGM & SFX Volume Sliders** on desktop and mobile |
| **Mobile Landscape & Touch** | Full-height `100dvh` safe-area landscape mode with **GO LANDSCAPE**, docked portrait **Gamepad Deck**, true multi-touch 8-way thumbstick, and 4-button action cluster |

---

## Controls

| Action | Keyboard | Mobile Touch | Gamepad |
|---|---|---|---|
| Move (8-way) / Steer Cadillac | `WASD` or Arrow Keys | 8-Way Thumbstick (rim = sprint) | Left Stick / D-Pad |
| Dash / Blitz Kick | Double-tap `←`/`→` or `A`/`D`, then Hit | `DASH` button | `LB` |
| Attack / Pick Up / Throw / Shoot | `J`, `Z`, or `X` | `HIT` button (tap or hold!) | `X` / `B` |
| Jump / Cadillac Hop | `Space` or `K` | `JUMP` button | `A` |
| Desperation Special / Turbo Ram | `L` or `Shift` | `SPEC` button | `Y` / `RB` |
| Pause / Audio Mixer / Fullscreen | `P` / `M` / `F` | `II` / `VOL` / `FULL` pills | `Start` |

Full combat move list, weapons guide & boss details in [docs/CONTROLS.md](docs/CONTROLS.md).

---

## License

[MIT](LICENSE) — play it, fork it, remix it.
