<div align="center">

![ROOK: DINO STREETS](assets/banner.svg)

# ROOK: DINO STREETS — Deluxe Edition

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

## Features (v3.0.0 Arcade Deluxe)

| Area | Highlights |
|---|---|
| **3 Playable Heroes** | **ROOK** (*Cyclone Kick*), **JACK** (*Tiger Uppercut*), **HANNA** (*Tempest Spin*) — outlined & shaded 16-bit sprites with battle expressions, distinct stats, and palettes |
| **True 2.5D Combat** | 8-direction (`X + Z`) depth sorting, 4-hit melee combo, double-tap / one-tap **Blitz Dash Kick**, **Jump Kick**, **Auto-Grab + Knee Bash / Bowling Throw**, and HP-cost **Desperation Special** |
| **5-Stage Arcade Campaign** | **Stage 1:** *City in the Sea* (Boss *Vice The Butcher*) → **Bonus Stage:** *Smash The Car!* (30s Car Wreck + 1UP) → **Stage 2:** *Jurassic Highway* (**1953 Turbo Cadillac** + Boss *War Rig Mk-IV*) → **Stage 3:** *Subway Express* (Moving Night Train Roof + Boss *Iron Conductor*) → **Stage 4:** *Swamp Citadel* (Final Boss *Rex-Mech Alpha*) |
| **Boss Intro Dialogues** | Dramatic comic portrait & one-liner dialogue cutscene before every boss encounter |
| **7 Iconic Weapons & Props** | **Steel Pipe**, **Combat Knife**, **Magnum .44**, **UZI SMG** (rapid fire), **Riot Shotgun**, **Bazooka** (explosive rockets), **Dynamite** — plus interactive **Fire Hydrants** (water geyser knockback), **Flaming TNT Barrels**, **Destructible Parked Cars**, BBQ/Burger/Cola heals, and gold treasure |
| **Arcade Hall of Fame** | Classic **3-Letter Initials (`AAA`)** entry screen (keyboard + mobile tap) & persistent Top-5 High-Score leaderboard |
| **6-Track Audio + Mixer** | 6 rich stage-specific WebAudio chiptune/FM tracks (*Street*, *Bonus*, *Highway*, *Subway Train*, *Tribal Jungle*, *Boss*) + independent **BGM & SFX Volume Sliders** on both desktop and mobile |
| **Mobile Landscape & Touch** | Full-height `100dvh` safe-area landscape mode with **GO LANDSCAPE** launcher, docked portrait **Arcade Gamepad Deck**, true multi-touch 8-way thumbstick (outer-rim sprint), and 4-button cluster (`HIT`, `JUMP`, `DASH`, `SPEC`) |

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
