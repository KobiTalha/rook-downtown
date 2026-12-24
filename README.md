<div align="center">

![ROOK: DINO STREETS](assets/banner.svg)

# ROOK: DINO STREETS — Hyper CPS-2 Infinity Edition (v8.0.0)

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

## Features (v8.0.0 Hyper CPS-2 Infinity Edition)

| Area | Highlights |
|---|---|
| **v8 Polish, Strict Popups & Accessibility** | **Strict Non-Overlapping Popups** (max 3 active in 3 guaranteed 48px-spaced pill lanes + priority queue; medals queue until post-fight/calm), **Raptor Mount Range Ring + `"TOO FAR!"` + Tail-Sweep Hitbox Flash**, **Mode Overview Grid** (all 10 modes at once), **Completed Codex (`12/12` Lore + `16/16` Dino)** with every entry named + unlock hint, **Always-Visible Pulsing Start Prompt**, **Verified Portrait (`390×844`) & Landscape (`844×390`) Mobile** with enforced `>=44×44px` touch targets, **Colorblind-Safe High-Contrast Palette**, **Combo Input Buffering (`140ms`) + Key-Remap Conflict Detection**, and **Versioned `ROOK8` Save Code Export/Import** |
| **CPS-2 Combat Mastery** | **Air Dash & Hero-Variant Double Jump**, **3-Tier Charge Attack** (hold & release `U`/`HVY`), **EX Special** (`U+L`, 50% Rage), **Stance Switch** (`V`: Speed vs. Power stance), **Grab Escape Mash & Combo Breaker** (35 Rage), **Pullable Environmental Weapons** (Signposts & Heavy Pipes), **Lock-On Reticle & Target Switch (`Tab`)**, **Juggle Gravity Scaling & Enemy Air-Tech**, **Perfect-Block Projectile Reflect**, and **Low-HP Finisher Execution (`[E] EXECUTE!`)** — plus v7 Parry, Back Strike, Dash-Cancel, OTG, Elemental Statuses, and Taunt |
| **8 New Enemies, Boss Parts & Modifiers** | **Sniper** (laser sight telegraph), **Suicide Bomber Dino** (beeping blast radius, throwable!), **Burrower Dino** (underground dirt trail), **Teleport Ninja**, **Brute Grabber** (clinch & throw), **Poison Spitter** (acid pools), **Mimic Crate**, and **Turret Rig MK-II Mini-Boss** (rotating rear weak point) — plus **Boss Elemental Weakness Chart**, **Breakable Boss Parts** with bonus drops, and selectable **Boss Rematch Modifiers** (*Hyper Speed*, *Heavy Armor*, *Minion Swarm*) |
| **12 Stages, Remixes & World Events** | 12-stage campaign adding **Stage 10: Dino Museum** (night heist + alarm waves), **Stage 11: Sewer Flood** (rising toxic water timer), and **Stage 12: Sky Bridge** (pushing gale wind gusts) — with **3 new BGM tracks (11 total)**, **Stage Select Preview Cards** (best grade, best time, R-O-O-K letters, secrets), **Interactive Stage Switches** (*Crane Drop*, *Gate Trap*, *Sprinkler Valve*), **Checkpoint + Arcade Continue Countdown (`9..0`)**, unlockable **Night & Mirrored Stage Remixes**, mid-stage **Rare NPC Shop Van**, hidden **`R-O-O-K` Letters** (`+1UP`) in every stage, and **Background World Events** (*Dino Stampede*, *Police Chase*, *Fireworks*) |
| **10 Modes, Mastery, Profile & 3 Save Slots** | **10 Modes** (adding **WEEKLY CHALLENGE** serverless ISO-week seed + reward & **IRONMAN** 1-life `IRON S+` gauntlet), **Hero Mastery Ranks (`1–10`)**, **Weapon Class Mastery (`1–5`)**, **Profile Card** with equippable Titles & Badges + **Shareable PNG Export**, **3 Independent Save Slots**, **40 Achievements**, **Interactive First-Run Tutorial**, **Dojo Frame-Data & Hitbox Viewer (`H`)**, **4 Unlockable Announcer Voice Packs**, and **Victory Poses + Hero Ending Gallery** |

---

## Controls

| Action | Keyboard (Remappable in Settings) | Mobile Touch | Gamepad |
|---|---|---|---|
| Move (8-way) / Steer Cadillac / Raptor | `WASD` or Arrow Keys | 8-Way Thumbstick (rim = sprint) | Left Stick / D-Pad |
| Light Attack / Pick Up / Shoot | `J`, `Z`, or `X` (hold = auto-combo) | `HIT` button (tap or hold!) | `X` / `B` |
| Heavy Strike / Hold 3-Tier Charge / OTG | `U` (tap = Heavy, hold & release = Charge) | `HVY` button (tap or hold!) | `RB` |
| Block / Timed Parry & Projectile Reflect | Hold/Tap `Q` | `BLK` button | `LB` |
| Jump / Hero Double Jump / Air Kick | `Space` or `K` (tap again midair = 2× Jump) | `JUMP` button | `A` |
| Dash / Air Dash / Dash-Cancel | `Shift` or double-tap `←`/`→` | `DASH` button | `RB` / Stick rim |
| Special / EX Special / Combo Breaker | `L` (`U+L` = EX Special; `L` while hit = Breaker) | `SPEC` button | `Y` |
| Stance Switch (Speed ↔ Power) | `V` | Keyboard `V` / Gamepad `L3` | `L3` |
| Lock-On Target Switch | `Tab` | Auto-locks nearest enemy | `R3` |
| Action / Mount / Pull Sign / Shop Van / Execute | `E` | `E` / `DASH` near target | `LT` |
| Cinematic Super / Overdrive (100% Rage) | `R` | `SPEC` (at 100% Rage) | `RT` |
| Risky Taunt (+RAGE Boost) | `T` | Desktop `T` | `Select` |
| Title Shortcuts & Dojo Hitboxes | `P`/`Esc` Pause · `V` Mode Grid · `G` Challenges · `K` Skills · `N` Profile · `L` Codex · `E` Saves · `H` Moves / Dojo Hitboxes · `O` Settings | `II` pill / Title buttons | `Start` |

Full combat move list, v8 mechanics, weapons guide, mounted Raptor controls, and mode breakdowns in [docs/CONTROLS.md](docs/CONTROLS.md).

---

## License

[MIT](LICENSE) — play it, fork it, remix it.
