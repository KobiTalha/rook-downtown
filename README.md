<div align="center">

![ROOK: DINO STREETS](assets/banner.svg)

# ROOK: DINO STREETS — Hyper CPS-1 Definitive Edition (v6.0.0)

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

## Features (v6.0.0 Hyper CPS-1 Definitive Edition)

| Area | Highlights |
|---|---|
| **Hyper CPS-1 Combat Depth** | **Air Juggle & Launcher Uppercut** (`Up + Hit` launches foes; midair hits trigger `AIR COMBO!` guaranteed crits), **Weapon Throw** (`E` or `Down + Hit`) + HUD Durability Bar, **Wall Bounce** combos off screen locks, **Enemy Friendly Fire**, and **Combo Style Rank (`D → C → B → A → S → SSS`, up to `2.0x` score)** |
| **Hero Cinematic Super Moves** | At 100% Rage, unleash signature screen-wide Supers: Rook **METEOR DINO BREAKER**, Jack **CADILLAC STRIKE**, Hanna **BLADE STORM**, and Cyber-Rook **ORBITAL PLASMA BEAM** |
| **7 Stages & 2-Phase Final Boss** | 5 main stages + 2 Bonus Stages (**Car Smash** & **Drone Shooting Gallery**), capped by **Stage 5: VOLCANO CORE LAB** with erupting lava vents and 2-phase final boss **Dr. Fessenden → Mutant T-Rex Fessenden** |
| **5 Modes & Unlockable Skins** | **ARCADE**, **BOSS RUSH** (4-boss gauntlet), **ENDLESS SURVIVAL**, **DAILY RUN** (deterministic UTC daily hero + modifier: *Turbo Speed*, *Weapons Rain*, *Glass Cannon*, *Dino Chaos*), and **TRAINING DOJO** (infinite HP, live Combo Damage tracker, instant spawn hotkeys `1`/`2`/`3`), plus unlockable hero skins (**CLASSIC**, **CYBER NEON**, **GOLD LEGEND**) |
| **10 Weapons, 3 New Foes & Traps** | Added **Katana**, **Shock Taser** (2.2s electro-stun), and **Flamethrower** (piercing fire cone); new enemies **Ptero Swooper**, **Grenadier** (kickable grenades!), and **Ankylosaurus Tank**; stage traps (**Subway Low Tunnel**, **Swamp Quicksand**, **Volcano Lava Vents**) + Mid-Boss Ambushes |
| **Story Cutscene, Map & Grades** | 3-panel comic **Story Intro**, 7-node **Operation Route Map**, **Boss Enraged Cut-In Banners** + dynamic tempo boost, offscreen `< ! / ! >` danger indicators, **Stage Clear Grade Report (`S/A/B/C`)**, and **Lifetime Career Stats** |
| **Jukebox, Settings & 16-Bit Art** | Full-body cached 16-bit pixel-art sprites, **Arcade Jukebox / Sound Test** (7 tracks + 12 SFX), and **Settings Menu** (Touch Size/Opacity, Screen Shake, Reduced Flash, Auto-Combo Hold, Desktop Key Remapping) |
| **Mobile Landscape & Touch** | Full-height `100dvh` safe-area landscape mode with **GO LANDSCAPE**, docked portrait **Gamepad Deck**, customizable Touch Size/Opacity, multi-touch 8-way thumbstick, and 4-button action cluster |

---

## Controls

| Action | Keyboard (Remappable in Settings) | Mobile Touch | Gamepad |
|---|---|---|---|
| Move (8-way) / Steer Cadillac | `WASD` or Arrow Keys | 8-Way Thumbstick (rim = sprint) | Left Stick / D-Pad |
| Attack / Pick Up / Shoot | `J`, `Z`, or `X` | `HIT` button (tap or hold!) | `X` / `B` |
| Air Launcher Uppercut | Hold `Up` + `Attack` | Stick Up + `HIT` | Up + `X` |
| Weapon Throw / Lift / Dodge | `E` (or `Down + Attack` to throw weapon) | `Up + HIT` / `SPEC` | `LT` |
| Jump / Cadillac Hop | `Space` or `K` | `JUMP` button | `A` |
| Desperation Special / Turbo Ram | `L` or `Shift` | `SPEC` button | `Y` / `RB` |
| Cinematic Super / Overdrive | `R` (at 100% Rage) | `SPEC` (at 100% Rage) | `RT` |
| Title Shortcuts & Pause | `P`/`Esc` Pause · `H` Moves · `B` Medals · `U` Jukebox · `I` Stats · `O` Settings | `II` pill / Title buttons | `Start` |

Full combat move list, weapons guide & boss details in [docs/CONTROLS.md](docs/CONTROLS.md).

---

## License

[MIT](LICENSE) — play it, fork it, remix it.
