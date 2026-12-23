<div align="center">

![ROOK: DINO STREETS](assets/banner.svg)

# ROOK: DINO STREETS — Legendary Arcade Edition (v5.0.0)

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

## Features (v5.0.0 Legendary Arcade Edition)

| Area | Highlights |
|---|---|
| **16-Bit Pixel-Art Sprite Engine** | Dedicated offscreen-cached pixel-art sprite & VFX renderer (`js/sprites.js`), **Comic Melee Slash Arcs**, **Ground Impact Cracks**, and dramatic **Boss K.O. Slow-Motion Finishers (`K.O.!!`)** |
| **4 Playable Heroes & 3 Modes** | **ROOK**, **JACK**, **HANNA**, plus unlockable secret hero **CYBER-ROOK** (`15,000+` score or clear) across **ARCADE** (5 stages + Gold Shop), **BOSS RUSH**, and **ENDLESS SURVIVAL** on **EASY / ARCADE / MANIAC** |
| **Deep 2.5D Combat & Mounts** | 4-hit combos, **Perfect Dodge Slow-Mo Counter** (`E` or dash), **Mountable Friendly Raptor** (bite, tail whip & 3-hit shield!), **Friendly Triceratops Stampede**, **Lift & Hurl Crates/Barrels**, and **RAGE / OVERDRIVE** |
| **New Enemies & Boss Moves** | **Riot Shield Enforcer (`AEGIS`)** blocking frontal melee/bullets (flank, jump-kick, grab/throw, or explode!), plus signature boss patterns: *Vice* **Shockwave Slam**, *Iron Conductor* **Rooftop Leap Ambush**, and *Rex-Mech Alpha* **Missile Barrage** with ground reticles |
| **Upgraded Jurassic Highway** | 1953 Turbo Cadillac stage upgraded with **Highway Jump Ramps**, floating aerial **Golden Nitro Rings (`+1000`)**, and a giant **Chasing Highway T-Rex** snapping behind your bumper! |
| **Pause, Move List & 8 Medals** | Interactive **Pause Menu** (`RESUME / RESTART / MOVE LIST / MEDALS / MAIN MENU`), in-game **Move List Modal**, **8 Unlockable Arcade Medals** with live unlock toasts, and **Serverless Friend Challenge Links (`?challenge=NAME-SCORE`)** + PNG Scorecard export |
| **6-Track Audio + Mixer** | 6 rich stage-specific WebAudio chiptune/FM tracks, punchy combat/dino SFX, and independent persistent **BGM & SFX Volume Sliders** on desktop and mobile |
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
| Lift Prop / Perfect Dodge / Rage | `E` (or `R` for Rage Overdrive) | `Up + HIT` / `SPEC` | `LT` / `RT` |
| Pause Menu / Move List / Medals | `P` (`Esc`) / `H` / `B` (on Title) | `II` pill / Title buttons | `Start` |

Full combat move list, weapons guide & boss details in [docs/CONTROLS.md](docs/CONTROLS.md).

---

## License

[MIT](LICENSE) — play it, fork it, remix it.
