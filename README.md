<div align="center">

![ROOK: DINO STREETS](assets/banner.svg)

# ROOK: DINO STREETS — Ultimate CPS-1 Masterpiece Edition (v7.0.0)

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

## Features (v7.0.0 Ultimate CPS-1 Masterpiece Edition)

| Area | Highlights |
|---|---|
| **Deep CPS-1 Combat** | **Dedicated Block & Timed Parry** (`Q` + Guard-Break Meter), **Back Attack** turn-around strikes, **Dash-Cancel** & branching **Light (`J`) / Heavy (`U`)** combo routes, **Hero-Specific Grab Finishers** (Suplex / Piledriver / Flip Throw / Plasma Slam / Dino Chomp) with bowling throws, **Ground-Bounce & OTG** pickup attacks, **Per-Weapon-Class Finishers** (Melee / Gun / Heavy), **Elemental Status Effects** (*Burn*, *Freeze*, *Shock*, *Poison*), **Enemy Super-Armor & Visible Stagger Meter**, **Counter-Hit Bonus + Micro Slow-Mo**, and **Risky Taunt (`T`)** for rapid RAGE gain |
| **Smarter Enemies & Bosses** | **Enemy AI Director** (surrounds player, retreats when hurt, calls backup, picks up dropped weapons), **Rare Golden & Silver Elites**, **Rival Mirror Boss** (`DARK <HERO>`), **Boss Desperation Phases** (<35% HP arena hazards), **Faction Fights** (dinosaurs vs. thugs), **Priority Summoner & Field Medic** enemies, **Shield Phalanx** formations (flank or jump-attack), and **Interactive Boss-Intro Clash QTE** |
| **9 Stages, Routes & World** | 9-stage campaign including **Stage 3B: Raptor Chase** (mounted race-fight with obstacles & rival riders), unlockable postgame **Stage 6: Neon Dino Zoo** (`Apex Bio-Rex`), **Mid-Stage Branching Routes** (Upper/Lower forks), **Chain-Reaction Props** (Gas Pumps, Falling Neon Signs, Exploding Crates), **Vertical Elevator Fight** section, **Rescuable Fleeing Civilians** (`+1000` & Life Shards), **Gameplay Weather** (*Rain* slippery ground, *Fog* reduced visibility, *Heat* faster RAGE), and a **Hidden Secret Route + Secret Boss** (*Mecha-Triceratops* behind Stage 1's Secret Vault!) |
| **5 Heroes & Meta-Progression** | 5 playable heroes including unlockable **CYBER-ROOK** and **5th Hero KAI** (Dino-Tamer with *Raptor Stampede* Super), **Permanent Hero Skill Tree** (spend SP earned per clear), **Charm Loadout** (equip 2 of 8 run perks), **Custom Costume Palette Studio** per hero (`CUSTOM` skin), **Hero-Specific Ending & Epilogue Cards**, **New Game+ (`NG+`)**, **32 Achievements with Rewards**, and **12 Collectible Lore Cards + 10-Entry Dinosaur Codex** |
| **8 Modes, Photo Mode & Replay** | **ARCADE**, **TIME ATTACK** (with local Best-Time Ghost), **BOSS RUSH**, **BOSS RUSH EX** (6 bosses back-to-back, no healing), **ENDLESS SURVIVAL** (with **Mutator Draft** — pick 1 of 3 between waves), **DAILY RUN**, **RANDOMIZER** (with shareable `?seed=XXXXXX` URLs), and **TRAINING DOJO** — plus **Photo Mode** (pause, hide HUD, 5 filters, 3 frames, save PNG) and **KO Instant Replay** slow-mo cam on boss KOs |
| **Audio, Visual & Title Polish** | **Hero Voice/Grunt Formant Synth** + combo-reactive **Crowd Ambience**, **8 Stage-Specific Music Tracks** (including *Neon Dino Zoo*), **Scaled Hitstop/Shake & Chromatic Super Flash** (respects Reduced Flash), **Foreground Parallax Silhouettes & Wet-Street Reflections**, **Wave Day-Cycle Palette Shifts**, and **Animated Title Screen** (Logo Slam + live playable Attract-Mode Fight) |
| **Mobile, UX & Performance** | **Anti-Stacking Spatial Popups**, dedicated **Challenges Hub (`G`)**, **Verified Portrait (`390×844`) & Landscape (`844×390`) Mobile Layouts** with 8-way thumbstick + 6-button action deck (`HIT/JUMP/DASH/SPEC/BLK/HVY`), reliable **Raptor Mount** floating prompts & HUD guide, **Live FPS Counter**, and **Auto Low-End Quality Mode** |

---

## Controls

| Action | Keyboard (Remappable in Settings) | Mobile Touch | Gamepad |
|---|---|---|---|
| Move (8-way) / Steer Cadillac / Raptor | `WASD` or Arrow Keys | 8-Way Thumbstick (rim = sprint) | Left Stick / D-Pad |
| Light Attack / Pick Up / Shoot | `J`, `Z`, or `X` (hold = auto-combo) | `HIT` button (tap or hold!) | `X` / `B` |
| Heavy Strike / Branch Finisher / OTG | `U` | `HVY` button | `RB` |
| Block / Timed Parry (Guard Meter) | Hold/Tap `Q` | `BLK` button | `LB` |
| Jump / Air Kick / Cadillac Hop | `Space` or `K` | `JUMP` button | `A` |
| Lift / Throw Weapon / Dodge / Mount Raptor | `E` (or `Down + Attack` to throw) | `E/ACT` / `DASH` | `LT` |
| Desperation Special / Turbo Ram | `L` or `Shift` | `SPEC` button | `Y` |
| Cinematic Super / Overdrive (100% Rage) | `R` | `SPEC` (at 100% Rage) | `RT` |
| Risky Taunt (+RAGE Boost) | `T` | Tap in Pause / Desktop `T` | `Select` |
| Title Shortcuts & Pause | `P`/`Esc` Pause · `G` Challenges · `K` Skills · `H` Moves · `B` Achievements · `U` Jukebox · `I` Stats · `O` Settings | `II` pill / Title buttons | `Start` |

Full combat move list, weapons guide, mounted Raptor controls, and mode breakdowns in [docs/CONTROLS.md](docs/CONTROLS.md).

---

## License

[MIT](LICENSE) — play it, fork it, remix it.
