<div align="center">

![ROOK: DINO STREETS](assets/banner.svg)

# ROOK: DINO STREETS — Limb Anatomy & New Frontiers Edition (v17.1.0)

**A 16-bit 2.5D belt-scrolling arcade beat-'em-up inspired by *Cadillacs and Dinosaurs*.**
Single-player only. Zero build step. Zero dependencies. Pure HTML5 Canvas 2D + WebAudio — play directly on desktop or mobile in your browser!

[![Play Live](https://img.shields.io/badge/PLAY%20LIVE-GitHub%20Pages-brightgreen?style=for-the-badge)](https://kobitalha.github.io/rook-downtown/)
![Zero dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![Architecture](https://img.shields.io/badge/engine-2.5D%20Canvas%20%2B%20WebAudio-orange)
![Controls](https://img.shields.io/badge/controls-keyboard%20%2B%20mobile%20touch%20%2B%20gamepad-purple)

</div>

---

## What's new in v17.1.0 — Limb Anatomy & Stance Overhaul

- **2-Bone IK Anatomical Legs (`solveTwoBoneIK` + `drawAnatomicalLeg`):** Replaced straight knee-less columns across **all 5 heroes, every enemy, and every boss (including Dr. Fessenden)** with biomechanically calibrated hip → quadriceps/hamstring thigh → sculpted patella kneecap + inner knee fold crease → curved gastrocnemius calf → slim ankle taper.
- **Sculpted Curved Sneakers & Boots (`drawArcadeBoot`):** Eliminated boxy flat wedges and `fillRect` sole bars in favor of curved Achilles heel counters, sloped laced insteps, recessed midfoot arches, upturned athletic toe boxes, ground contact shadows, and dynamic foot pitch / rear heel lift showing real stance weight.
- **2-Bone IK Arms with Elbow & Forearm Definition (`drawAnatomicalArm`):** Added deltoid shoulder caps, bicep/tricep upper arms, rolled sleeve cuffs (or armored elbow hinges), pointed olecranon elbows + cubital fold creases, brachioradialis forearms tapering cleanly into slim wrists, and distinct 5-finger gloved fists.
- **Athletic Stances, Gait & Attack Weight Shift:** Replaced stiff mannequin A-frame stances with coiled front-weighted fighting guards, 8-frame walk/run cycles with swing-phase foot lift and heel-to-toe roll, forward-lunging punches, and snapping high kicks.
- **Dino & Mount Leg Overhaul (`js/v14/sprites-dinos.js`):** Rebuilt quadrupedal Stegosaurus, Ankylosaurus, and Mecha-Triceratops legs into articulated upper/lower segments with anatomically correct knee/elbow bends and padded feet; upgraded theropod walk lift and mounted hero rider legs.
- **60 FPS Preserved:** Quantized pose-frame caching maintains **60.0 FPS** desktop, **60.0 FPS** mobile portrait, and **58.8–60.0 FPS** mobile landscape with `0` console errors.

### Graphics Gate — v17.1.0 Limb Anatomy Before (`v17.0.0`) vs After (`v17.1.0`)

![All 5 Heroes & Poses Limb Anatomy Before vs After v17.1.0](assets/v17.1-qa/before-after-heroes-poses.png)

![Enemies, Bosses (incl. Fessenden) & Dinos Before vs After v17.1.0](assets/v17.1-qa/before-after-enemies-dinos.png)

![Desktop 1280x720 Gameplay Size Before vs After v17.1.0](assets/v17.1-qa/before-after-desktop.png)

![Mobile Portrait 390x844 Before vs After v17.1.0](assets/v17.1-qa/before-after-mobile-portrait.png)

![Mobile Landscape 844x390 Before vs After v17.1.0](assets/v17.1-qa/before-after-mobile-landscape.png)

---

## v17.0.0 Highlights — Heroic Proportions & New Frontiers (17 Stages · 31 Story Missions)

- **3 Brand-New Playable Stages + Bosses + BGM + Lazy Parallax (`#5`, `#6`, `#7`, `#17`) — Now 17 Stages Total:**
  - **Stage 7 — RUST DOCKYARDS:** Foggy harbor pier, gantry cranes, corrugated shipping containers, subtle barge swell, interactive cargo crane drops, new `harbor` BGM, and boss **Captain Ironjaw** (harpoon cannon + Phase-2 *Harpoon Chain Volley*).
  - **Stage 8 — AMBER QUARRY:** Blazing daylight fossil canyon, embedded T-Rex ribcage cliff walls, telegraphed boulder rockslides, sticky amber slow-pools, new `quarry` BGM, and boss **Foreman Crusher** (rotary rock drill + Phase-2 *Quarry Drill Charge*).
  - **Stage 9 — BLACKOUT SUBSTATION:** Stormy high-voltage grid core, crackling overhead Tesla arcs, cycling telegraphed Tesla floor grids, new `substation` BGM, and boss **Overload Warden** (Tesla lance + Phase-2 *Volt Surge Cross*).
  - **Lazy Stage Parallax Cache (`#17`):** Static far/mid parallax strips are baked on demand for the active stage and immediately released on stage transitions to keep RAM low.
- **Story Mode Expansion (`#8`, `#9`) — 8 Chapters · 31 Missions Covering All 17 Stages:** Wired Stages 7–9 directly into Chapters 5–6 with full pre/post comic cutscenes, in-stage barks, **unique 5-hero pre-boss banter** against Ironjaw, Crusher, and Warden, and a new branching story choice after Stage 7 (**`harbor_fate`**: *Free the Caged Herd* spawns an allied wild mount in Stages 8 & 9 vs *Raid & Sink the Barge* drops a heavy weapon cache + 110 gold).
- **Title Declutter & 17-Stage Preview Cards (`#13`, `#15`):** Replaced the 14-button Title clutter with **4 clean Arcade Hubs** (**`PLAY`**, **`EXTRAS`**, **`CITY HUB`**, **`SETTINGS`**), a tabbed **`EXTRAS HUB`**, and a full **6×3 Numbered 17-Stage Select Preview Grid** (biome header swatch, boss badge, best grade, best time, `R-O-O-K` letters, secret star).
- **Major Code & Asset Cleanup (`#18`, `#19`, `#20`, `#21`):** Removed the unused Jukebox screen, deleted **~1,100 lines of unreachable legacy blocky draw code** in `js/sprites.js`, removed duplicate `SAVE SLOTS` & `CONTROLS` tabs from City Hub (leaving 5 focused tabs + unified Settings/Save Code quick-links), and purged stale pre-v14 SVG mockups & old `v14-qa`/`v15-qa` archive bloat.

![All 5 Heroes Sculpted Portraits & All 17 Stage Preview Cards](assets/v17-qa/heroes-and-stage-select.png)

![New Stages 7, 8, 9 Showcase](assets/v17-qa/new-stages-7-8-9.png)

![Title Screen 4-Hub Declutter Before vs After v17.0.0](assets/v17-qa/before-after-title.png)

---

## Previous Releases (v16 → v13.1 Highlights)

- **v16.0.0 — Arcade Feel & Balance:** Hot-path 60 FPS optimization (particle ring pool, cached gradients/stamps, native touch canvas), fair beat-'em-up enemy attack-token director, 4 persisted difficulty tiers (**Easy / Normal / Hard / Arcade**), interactive 8-step first-run training tutorial, 4-layer dynamic WebAudio with transient ducking, telegraphed elite modifiers (`Armored`, `Swift`, `Vampiric`, `Explosive`), color-independent geometric telegraphs + left-handed touch layout, and non-blocking Save Code Export/Import modal with preview.
- **v15.0.0 — Gameplay Depth & Portrait Fix:** Zero-overlap desktop/portrait/landscape HUD + strict `>=48×48px` mobile touch targets, 5 hero-unique EX Specials & enhanced Supers, telegraphed interactive stage hazards + car alarm lure, Mount Stamina & unique per-mount specials, Boss Phase-2 telegraphed signature moves, `prefers-reduced-motion` auto-detect, hardware+FPS quality tiers, and corrupt-save rolling snapshot recovery.
- **v14.0.0 — Arcade Graphics Edition:** Detailed CPS-1 sprites, bust portraits, shaded props/civilians/FX, and per-stage directional lighting.
- **v13.1.0 — Polish & Integration:** Removed all native `alert()` dialogs, animated pixel-art escort civilians & breakable crate barricades, Sanctuary/Safehouse real gameplay bonuses, in-arena boss machinery switches, and Momentum Overdrive. See [CHANGELOG.md](CHANGELOG.md) for the full release history.

### Difficulty Multipliers

| Difficulty | Enemy HP | Enemy Damage | Max Simultaneous Attackers | Spawn Mix | Starting Lives | Hero Damage | EX / Rage Gain | Score Mult | Gold Mult |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **EASY** | `0.75×` | `0.70×` | `1` | `0.85×` | `5` | `1.10×` | `1.15×` | `0.80×` | `1.00×` |
| **NORMAL** *(default)* | `1.00×` | `1.00×` | `2` | `1.00×` | `3` | `1.00×` | `1.00×` | `1.00×` | `1.00×` |
| **HARD** | `1.25×` | `1.30×` | `3` | `1.15×` | `3` | `1.08×` | `1.20×` | `1.35×` | `1.25×` |
| **ARCADE** | `1.12×` | `1.18×` | `2` | `1.10×` | `3` | `1.05×` | `1.10×` | `1.25×` | `1.15×` |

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

## Core Feature Matrix (v17.0.0)

| Area | Highlights |
|---|---|
| **Heroic Anatomy & Visuals** | 5.5–6 head CPS-1 proportions across all **5 Heroes**, enemies, bosses, and mounts; connected muscle limbs; **4-legged Armored Stegosaurus**; **128×128 sculpted bust portraits**; quantized pose-frame LRU cache + lazy stage parallax cache; 3 shader presets (`CPS-2 Crisp`, `CRT`, `Synthwave Neon`) |
| **Full STORY MODE (8 Chapters · 31 Missions)** | Covers all **17 stages** + story variants, skippable chapter intros & pre/post comic scenes, **5-hero unique boss banter**, in-stage barks, 5 consequential branching choices (including **`harbor_fate`** after Stage 7), 3 route endings (`SANCTUARY`, `IRON DAWN`, `SCARRED PEACE`), and Story Scene Archive |
| **17 Stages & 12 Modes** | Downtown, Car Smash, Highway, Subway, Raptor Canyon, Drones, Swamp Citadel, Volcano Core, Neon Zoo, **Rust Dockyards (Stage 7)**, **Amber Quarry (Stage 8)**, **Blackout Substation (Stage 9)**, Dino Museum, Sewer Flood, Sky Bridge, Baby Dino Rescue, and Orbital Dino Carrier + **Roguelike Dino Tower**, Boss Rush EX (10 bosses), Time Attack, Endless, Daily/Weekly, Ironman, Randomizer, and Dojo |
| **Single-Player Combat Depth** | Parry & Projectile Reflect, Directional Command Normals (`Fwd+U`, `Down+U`, `Air Down+J`), **5 Hero-Unique EX Specials & Supers**, Single-Player AI Striker (`B`), Wake-Up Tech Roll & Reversal Uppercut, Stance Switch, Disarm & Shield Shatter, Elemental Infusions, 3 Dino Mounts with Stamina & Mount Specials, Momentum Overdrive, and Fair AI Attack-Token Coordination |
| **Mobile Pro Controls, Accessibility & Save Safety** | Decluttered **4-Hub Title**, **17-Stage Preview Cards**, `390×844` Portrait + `844×390` Landscape playable layouts (`>=48×48px` touch targets), Left-Handed mirror, Drag-and-Drop Touch Editor, Hold-to-Attack, `100/115/130%` text scaling, geometric non-color telegraphs, `prefers-reduced-motion`, 3 Save Slots + lossless local `ROOK10` Export/Import (`ROOK8`/`ROOK9` compatible) |

---

## Controls

| Action | Keyboard (Remappable in Settings) | Mobile Touch | Gamepad |
|---|---|---|---|
| Move (8-way) / Steer Cadillac / Mounts | `WASD` or Arrow Keys | 8-Way Thumbstick (rim = sprint) | Left Stick / D-Pad |
| Light Attack / Pick Up / Divekick (`Air ↓+J`) | `J`, `Z`, or `X` (hold = auto-combo) | `HIT` button (tap or hold!) | `X` / `B` |
| Heavy / Charge / Tackle (`→+U`) / Sweep (`↓+U`) | `U` (tap Heavy · hold Charge · `→+U` Tackle · `↓+U` Sweep) | `HVY` button (tap or hold!) | `RB` |
| Block / Timed Parry & Projectile Reflect | Hold/Tap `Q` | `BLK` button | `LB` |
| Jump / Hero Double Jump / Tech Roll | `Space` or `K` (tap on knockdown = Tech Roll!) | `JUMP` button | `A` |
| Dash / Air Dash / Dash-Cancel | `Shift` or double-tap `←`/`→` | `DASH` button | `RB` / Stick rim |
| Special / EX Special / Free Overdrive EX / Combo Breaker | `L` (`U+L` = EX Special; `L` during Overdrive = Free EX; `L` while hit = Breaker) | `SPEC` button | `Y` |
| Single-Player AI Striker Assist | `B` | `STRK` smart button | `LB + RB` |
| Stance Switch (Speed ↔ Power) | `V` | `STN` smart button | `L3` |
| Action: Mount / Boss Switch / Pickup-Swap / Shop Van / Execute | `E` | `ACT` smart button | `LT` |
| Risky Taunt (+RAGE Boost) | `T` | `TNT` smart button | `Select` |
| Lock-On Target Switch | `Tab` | Auto-locks nearest enemy | `R3` |
| Cinematic Super / Overdrive (100% Rage) | `R` | `SPEC` (at 100% Rage) | `RT` |
| Title Hubs & Shortcuts | `←`/`→` + `Enter` (`PLAY` / `EXTRAS` / `CITY HUB` / `SETTINGS`) · `S` Stage Select (17) · `X` Extras Hub · `H` City Hub · `O` Settings · `W` Garage Shop · `C` Custom Run · `F` Continue Run · `V` Mode Grid · `R` Run History · `G` Challenges · `K` Skills · `N` Profile · `L` Codex · `E` Saves · `M` Moves · `P`/`Esc` Pause | `II` pill / Title hubs | D-Pad / Stick move · `A` confirm · `B` back · `Start` |

Full feature list, combat notes, and the all-stage smoke test are in [docs/CONTROLS.md](docs/CONTROLS.md).

## Smoke & Contract Tests

The shipped game stays a zero-build static site. Dev-only test scripts are not loaded by `index.html`:

```bash
node tools/v12-contract-test.mjs
node tools/v13-contract-test.mjs
python3 -m http.server 8000
npm install --no-save puppeteer-core
node tools/v13-browser-test.mjs
```

It verifies the served page identity (`v17.1.0`), 12 modes, 31 story nodes, all **17 stages**, mobile portrait/landscape layouts, touch input wiring, schema-10 compatibility, zero external requests, and zero console errors.

---

## License

[MIT](LICENSE) — play it, fork it, remix it.


## v12.0.0 — Story & Graphics Edition

- **Story expansion:** preserves the original 8 chapters and 28 mission nodes while adding four persistent high-impact choices, chapter-end reveals, deeper character beats, and three choice-weighted route endings (**SANCTUARY**, **IRON DAWN**, **SCARRED PEACE**).
- **Animated comic presentation:** procedural Canvas panel drift, portrait motion cues, boss reveal lighting, victory/defeat particles, and short screen transitions.
- **Graphics upgrade:** quality-scaled neon bloom, ambient lighting, rain streaks, foreground parallax cues, and stronger victory/defeat presentation. Existing sprite art, parallax worlds, stage hazards and shader options remain intact.
- **Combat and systems:** momentum telemetry, adaptive pressure/squad morale signals, boss phase/vulnerability memory, weapon mastery XP/evolution records, local challenge contracts, and local replay bookmarks.
- **Performance:** high/balanced/low optional-effect tiers sampled from runtime frame rate; core simulation timing is unchanged.
- **Compatibility:** save schema stays at 10. v12 story ending data, weapon XP and highlights use separate local keys; no destructive save rewrite.
- **Policy:** single-player, no Heaven/Hell, no PWA, no cloud services/leaderboards, no external assets, no build step, mobile-first.

Run the contract suites with `node tools/v12-contract-test.mjs` and `node tools/v13-contract-test.mjs`. Run the browser QA suite with `node tools/v13-browser-test.mjs`.
