<div align="center">

![ROOK: DINO STREETS](assets/banner.svg)

# ROOK: DINO STREETS — Arcade Feel & Balance Edition (v16.0.0)

**A 16-bit 2.5D belt-scrolling arcade beat-'em-up inspired by *Cadillacs and Dinosaurs*.**
Single-player only. Zero build step. Zero dependencies. Pure HTML5 Canvas 2D + WebAudio — play directly on desktop or mobile in your browser!

[![Play Live](https://img.shields.io/badge/PLAY%20LIVE-GitHub%20Pages-brightgreen?style=for-the-badge)](https://kobitalha.github.io/rook-downtown/)
![Zero dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![Architecture](https://img.shields.io/badge/engine-2.5D%20Canvas%20%2B%20WebAudio-orange)
![Controls](https://img.shields.io/badge/controls-keyboard%20%2B%20mobile%20touch%20%2B%20gamepad-purple)

</div>

---

## What's new in v16.0.0 — Arcade Feel & Balance Edition

- **Hot-Path 60 FPS Optimization (Zero HIGH-Tier Visual Downgrade):** Cached stage background/lighting/momentum gradients, pre-rendered dual-ellipse shadow & radial glow stamps, LRU bitmap text-stamp cache (360 entries), cached Downtown far skyline & mid storefront parallax layers, 600-object particle ring pool, in-place zero-alloc array compaction, mobile canvas native `960×540` sizing (eliminating 4× mobile overdraw), and removal of per-frame compositor filters/backdrop blurs on active touch buttons. Measured JS frame budget is **`~2.63ms/frame`** (`0.22ms` update + `2.41ms` render); headless Chromium HIGH-tier throughput improved by **+22% on desktop** (`44.3 → 54.0 FPS`) and **+191%–+222% on mobile DPR 2** (`16.5 → 53.2 FPS` portrait, `18.7 → 54.4 FPS` landscape, `p50` locked at `16.7ms`).
- **Fair Beat-'Em-Up Enemy AI Coordination (Attack Tokens):** Difficulty-scaled attack-token director caps simultaneous non-boss attackers (`1–3` depending on difficulty) while waiting foes flank into open Z-lanes, circle at spacing, or briefly taunt. Pairwise anti-stacking separation prevents enemies overlapping on one pixel, and low-HP enemies tactically regroup once per fight. Bosses remain exempt with full telegraphs.
- **Balanced 4-Tier Difficulty System (Persisted Across Saves):** Selectable **Easy / Normal / Hard / Arcade** in Settings, Fighter Select, and Custom Run — persisted in localStorage and applied consistently across Story, Arcade, Boss Rush, Tower, and Endless runs.

### Difficulty Multipliers (v16.0.0)

| Difficulty | Enemy HP | Enemy Damage | Max Simultaneous Attackers | Spawn Mix | Starting Lives | Hero Damage | EX / Rage Gain | Score Mult | Gold Mult |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **EASY** | `0.75×` | `0.70×` | `1` | `0.85×` | `5` | `1.10×` | `1.15×` | `0.80×` | `1.00×` |
| **NORMAL** *(default)* | `1.00×` | `1.00×` | `2` | `1.00×` | `3` | `1.00×` | `1.00×` | `1.00×` | `1.00×` |
| **HARD** | `1.25×` | `1.30×` | `3` | `1.15×` | `3` | `1.08×` | `1.20×` | `1.35×` | `1.25×` |
| **ARCADE** | `1.12×` | `1.18×` | `2` | `1.10×` | `3` | `1.05×` | `1.10×` | `1.25×` | `1.15×` |

- **Interactive 8-Step Training Tutorial:** First-run, skippable (clickable/tappable `SKIP` pill or `Backspace`), and replayable anytime from **Settings → TRAINING TUTORIAL**. Advances strictly when you perform each real action: **Move → Light Attack → Heavy Attack → Dodge/Dash → Block/Parry → EX/Super** (auto-grants 60 Rage) **→ Pickup** (spawns nearby pipe) **→ Mount Dino** (spawns nearby Velociraptor), with auto-detected Keyboard / Touch / Gamepad prompts.
- **Dynamic Multi-Layer WebAudio & Transient Ducking:** Smooth-ramped 4-layer procedural soundtrack (`explore`, `combat`, `boss`, `tension` low-HP heartbeat) with per-stage combat motifs, hit/KO/parry/super/boss-sting transient music ducking (`duckMusic`), mobile tab-resume crackle protection, strict mute/volume respect, and zero audio before first user gesture.
- **Telegraphed Elite Enemy Modifiers (Cap `<= 2`):** Starting mid-game, enemies can spawn as **Armored** (`SHLD` hex ring — light resistance, Heavy/EX shatters armor), **Swift** (`FAST` dashed aura — rapid dash, Parry/Sweep extended stun), **Vampiric** (`LEECH` concentric rings — steals HP on unblocked hits, Parry denies heal), or **Explosive** (`BOMB` pulsing reticle — 0.95s telegraphed KO blast), all readable via geometric shapes + icon badges (never color-only) with guaranteed bonus drops.
- **Accessibility Deepening:** Color-independent geometric enemy telegraph shapes (`▲!` melee, `◎` ranged/sniper, `◆!` unblockable/Boss P2), zero-overlap `100% / 115% / 130%` HUD/text scaling across all three viewports, persisted **Hold-to-Attack** toggle, and full **Left-Handed** touch layout mirroring in both portrait (`390×844`) and landscape (`844×390`).
- **Local-Only Non-Blocking Save Code Export/Import Modal:** Eliminates all native browser `window.prompt()` / `alert()` / `confirm()` dialogs. Export shows a selectable copyable `ROOK10-...` code + JSON backup download; Import strictly validates format, FNV-1a checksum, schema version, and per-key JSON, renders a full **Hero / Stage / Coins / Hi-Score / Version / Difficulty** preview card before enabling overwrite, gracefully blocks corrupt codes with inline error messages, guarantees **100% lossless round-trip**, and preserves `ROOK10`/`ROOK9`/`ROOK8` compatibility.

### Visual & FPS Comparison — Before (`v15.0.0`) vs After (`v16.0.0`)

![Desktop 1280x720 Before vs After v16.0.0](assets/v16-qa/before-after-desktop.png)

![Mobile Portrait 390x844 Before vs After v16.0.0](assets/v16-qa/before-after-portrait.png)

![Mobile Landscape 844x390 Before vs After v16.0.0](assets/v16-qa/before-after-landscape.png)

---

## What's new in v15.0.0 — Gameplay Depth & Portrait Fix Edition

- **Zero-overlap Portrait, Landscape & Desktop HUD + Strict `>= 48×48px` Touch Targets:** Fixed Player HUD / Stage Header collision (12px gap), R-O-O-K vs Combo overlap, Contracts vs Escort pill overlap, and mobile landscape smart-button coverage over Tip & Momentum bars; every mobile button across `390×844` portrait (15/15) and `844×390` landscape (14/14) is strictly `>= 48×48px` with zero clipping.
- **Complete v14 Sprite & Portrait Coverage:** Eliminated every remaining legacy sprite/portrait fallback across KO Replay, Ending Gallery, Title Boss Preview, Story Cutscenes, Raptor Chase riders, AI Strikers, Chase T-Rex, Kai Stampede, Time Attack Ghost, and City Hub portraits.
- **5 Hero-Unique EX Specials & Enhanced Supers:** Distinct gameplay effects per hero — **Rook** (*EX Hurricane Rush* vortex lunge + burn + ground-bounce), **Jack** (*EX Seismic Quake* armor shatter + stun + enhanced Cadillac Strike), **Hanna** (*EX 6-Kunai Fan* piercing poison), **Cyber-Rook** (*EX EMP Dome* + Orbital Beam projectile vaporizer + shock stun), and **Kai** (*EX Venom Pack* whip pull + fixed *Pack Stampede* raptor wave).
- **Telegraphed Interactive Stage Hazards:** Existing barrels, gas pumps, chain crates, and falling neon signs now arm with a pulsing floor blast ring, countdown arc, `!` icon, and sound telegraph (fair damage to enemies & careless players + staggered chain reactions); hitting parked cars blares a 4.5s `HONK!` alarm that lures nearby thugs.
- **Mount Depth:** Live **Mount Stamina** meter in the HUD scaled by Sanctuary trust (`100 + trust × 0.6`), low-stamina warning, safe auto-dismount, `0.75s` dismount i-frames, and unique per-mount special attacks (**Raptor Pounce Spin**, **Stego Thagomizer Quake**, **Dilo Acid Barrage** spawning enemy-damaging acid pools).
- **Boss Phase-2 Telegraphed Signature Patterns:** Every main boss gains a real telegraphed Phase-2 move with fair dodge/jump/sidestep counterplay and a punish recovery window (*Cleaver Whirlwind Charge*, *Steam Boiler Vent*, *Bio-Spore Nova*, *Jurassic Tremor Roar*, *Shadow Blitz Barrage*).
- **Accessibility, Low-End Performance Tiers & Save Safety:** First-run `prefers-reduced-motion: reduce` auto-detection + strict `reducedFlash`, hardware (`hardwareConcurrency`/`deviceMemory`) + FPS hysteresis quality tier (`AUTO`/`HIGH`/`BALANCED`/`LOW`, cache budgets `260`/`160`/`96`) with Settings override, subtle non-blocking autosave pill (`SAVED · SLOT N`), and corrupt-slot JSON detection offering non-blocking rolling snapshot recovery (100% `ROOK10`/`ROOK9`/`ROOK8` compatible).

### Visual Comparison — Before (`v14.0.0`) vs After (`v15.0.0`)

![Portrait 390x844 Before vs After v15.0.0](assets/v15-qa/before-after-portrait.png)

![Landscape 844x390 Before vs After v15.0.0](assets/v15-qa/before-after-landscape.png)

![Desktop 1280x720 Before vs After v15.0.0](assets/v15-qa/before-after-desktop.png)

---

## What's new in v14.0.0 — Arcade Graphics Edition

- **CPS-1 / Cadillacs & Dinosaurs–inspired full-body sprites:** Larger, detailed shaded sprites with clear faces, hair, layered outfits, and distinct silhouettes for all 5 heroes, 14+ enemy types, bosses (with Phase 2 transformations & weak points), dinosaurs, and saddle-fitted mounts.
- **Cached 96×96 arcade portraits:** Matching hero bust portraits on Character Select and reactive HUD.
- **Detailed props, civilians, FX & stage-matched lighting:** Cached 3-tone crates/barrels/pickups, full-body civilians, scaled CPS-1 slashes, 2-layer shadows, directional light cones, and wet-asphalt reflections at 60 FPS (97–100% bitmap cache hit rate).

### Visual Comparison — Before (`v13.1.0`) vs After (`v14.0.0`)

![Desktop Before vs After v14.0.0](assets/v14-qa/before-after-desktop.png)

![Mobile Portrait Before vs After v14.0.0](assets/v14-qa/before-after-mobile-portrait.png)

---

## What's new in v13.1.0 — Polish & Integration

- No more blocking browser alerts: comic dialogue cards and toasts in the City Hub.
- Pixel-art escort/protection civilians and breakable crate barricades.
- Sanctuary trust and Safehouse repairs now change real gameplay (mount HP/damage, shop discount, starting shield, better food).
- In-arena boss machinery switches + Arena Challenge gold reward.
- Cleaner HUD: hidden-by-default City badge, no ESCORT/MOMENTUM overlap. See [CHANGELOG.md](CHANGELOG.md).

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

## Screenshots

![ROOK title screen](assets/screenshot-title.svg)

![Stage 1 gameplay on desktop](assets/screenshot-stage1.svg)

![Stage 1 gameplay on mobile portrait with touch deck](assets/screenshot-mobile.svg)

---

## Features (v16.0.0 Arcade Feel & Balance Edition)

**v13.1.0:** Polish & Gameplay Integration — removes every blocking `window.alert()` (replaced by in-hub comic portrait dialogue cards + non-blocking toasts), hides the `#v13-hud` badge by default with an inline `DONE` button in edit mode, lifts the Momentum HUD bar above bottom strips and moves the Mission/Escort pill below the stage header/boss bars, replaces placeholder civilian/barricade circles with animated pixel-art sprites and breakable crate barricades, wires Sanctuary mount rescue/trust bonuses (+HP / +DMG) and Safehouse district bonuses (Garage shop discount, Clinic starting shield, Market heal/food boost, real request gold), spawns hittable in-arena boss machinery switches (`COOLANT VALVE`, `POWER GRID`, `BLAST DOOR`) with the Arena Challenge gold reward, and adds **Momentum Overdrive** at 100% momentum (guard-break aura + 20% attack speed + 1 free EX Special + smooth drain).

**v13.0.0:** Tactical enemy behaviors (flanking, cover, retreats, feints, ranged repositioning), boss-arena machinery/traps/summon interrupts and local rematch records, dinosaur sanctuary with trust and habitat presets, downtown safehouse with NPC routines/conversations and district restoration, escort/protection/barricade/objective-chain missions, a City Hub with HUD and controller calibration, objective-reactive music and directional threat cues, dialogue ducking, rolling local autosaves, save-slot comparison, per-hero stats charts, and weapon XP that now feeds real weapon-class damage mastery. Existing v12 content and save schema 10 are retained. All v13 data stays local.

![V13 City Hub concept preview](assets/v13-city-hub-preview.svg)

The image above is a UI concept preview. **Actual Chromium captures:** [Desktop City Hub + mobile portrait City Hub screenshots (CI artifact)](https://github.com/KobiTalha/rook-downtown/actions/runs/51928561477/artifacts/17903349623).

**v11.0.0:** Local-only Hall of Fame (Firestore removed), schema-10 migration with ROOK10 save codes (ROOK8/ROOK9 imports retained), JSON save backup/restore from Save Slots (Shift+B export; Shift+I restore), adjustable screen-shake intensity, Shift-click gamepad button remapping in Settings, counterfighter guards, commander squad tempo buffs, escalating boss-arena phase visuals, clearer Photo Mode pan/zoom hints, and HUD spacing improvements. Existing wall bounce, counter-hit, enemy weapon pickup, hero/weapon mastery, boss telegraphs/armor break, Time Attack ghost recording, colorblind indicators and Boss Rush survival systems are retained rather than duplicated.

| Area | Highlights |
|---|---|
| **v9.1.0 Stability & UI Hotfix** | Fixed critical soft-lock/freeze root causes (`drawFessenden` palette lookup crash in Attract Mode & Stage 5 + `shopVan` missing `active`/`items` in Stage 1 + Story Mode Mission 14 `markCleared()` crash + per-frame DPR transform reset), unified **14 STAGES** everywhere, added direct **GARAGE SHOP** menu access from Title (`GARAGE SHOP` CTA / `W`), Fighter Select (`SHOP` pill / `G`), and Story World Map (`SHOP` / `G`), moved combat popups into the open sky corridor & `STAGE 1` banner below storefront signs, edge-guarded storefront neon signs (`DINO BAR`, `ARCADE`, `DINER`, `GARAGE`, `24H MART`, `MOTEL`) so zero labels clip, rendered speaker-accurate villain portraits in Story cutscenes, and fixed Title Attract Mode (`14s` idle timer + 1-click/key clean return to Title) |
| **Headline: Full STORY MODE** | **8-Chapter Campaign** across **28 World Map Nodes** built on the existing 14 stages plus story-only mission variants, skippable chapter intros and pre/post-mission comic scenes, hero-specific dialogue, in-stage barks that do not pause combat, save-safe story choices, **Previous Panel**, and a **Story Scene Archive** of unlocked scenes. World Map progression stays per save slot. v9.1 story saves migrate forward. Free Stage Select remains available outside Story Mode |
| **Zero-Overlap Polish & Portrait Play** | **Strict UI Overlap Fix** (Top-Left HUD backing plate + clean `RAGE`/`GUARD` spacing, sky-band 3-lane popup corridor above storefront signs, cutscene-safe Medal Toasts, compact 3-part Titan HP bars, right-aligned Combo/Style), **Zero Label Truncation (`ptextFit`)**, **Garage Shop `Enter` Fix**, **Playable Mobile Portrait (`390×844`)** with docked 2-row gamepad deck, and **Auto Performance Mode** scaling particle budgets dynamically on FPS drops |
| **Expanded Single-Player Combat** | **Directional Command Normals** (`Fwd+Heavy` Armored Tackle, `Down+Heavy` Sweep Knockdown, `Midair Down+Atk` Divekick), **Single-Player AI Striker Assist (`B` / `STRK`)** summoning an inactive hero on cooldown (100% AI, no co-op), **Wake-Up Tech Roll & Reversal Uppercut**, **Weapon Disarm & Shield Shatter** (broken shields become throwable!), **Elemental Weapon Infusion** (*Fire / Cryo / Volt / Venom* cores at Garage Shop & Shop Van), and **Danger Zone Comeback (`<20%` HP)** with heartbeat audio, red edge glow, `+15%` crit, and faster guard regen |
| **Multi-Part Titan, Mounts & Encounters** | **Screen-Spanning Multi-Part Boss: Omega Dino-Titan** (*Left Claw*, *Right Cannon*, *Core Reactor* with independent HP bars & destruction), **Nemesis Bounty System** (enemies that KO you return promoted in later stages with a gold bounty), **2 New Dino Mounts** (**Armored Stegosaurus** tail-spike tank & **Acid Dilophosaurus** ranged spitter), **Enemy Team-Up Synergy Combos** (*Brute hurls Bomber Dino*, *Medic buffs Shield Phalanx*), and **20-Second Bounty Hunter Assassin Ambush** (beat in 20s for a guaranteed Mythic weapon!) |
| **14 Stages, 12 Modes & Presentation** | **Roguelike Dino Tower** (10 floors of branching *Combat / Elite / Treasure / Trap / Mystery / Rest / Boss* rooms), **Stage 13: Orbital Dino Carrier** (Low-G jump pads, cycling laser grids & new `orbital` BGM), **Bonus Stage: Baby Dino Stampede Rescue** (`+1UP` & gold), **New Game+ Hard Remix**, **Hyper Turbo `1.5×` Mutator**, **Sprite Juice** (motion smear arcs, brass shell casings, ground scorch decals, cloth bandana motion), **Dynamic Camera Micro-Zoom** (toggleable), **Adaptive Multi-Layer WebAudio Music**, and **3 Switchable Shader Presets** (`CPS-2 Crisp`, `CRT`, `Synthwave Neon`) |
| **v10 Combat, Runs & Access** | Weapon swap and mid-air throws, weapon repair, Lasso Trapper, Dojo trials and boss practice, Custom Run Builder, stage contracts, Time Attack splits, Tower best floor, suspend/resume, skill respec, touch taunt, left-handed layout, haptics, wake lock, gamepad Action and menus, 75% speed, text scale, toggle block, sound captions, footsteps, positional audio, and Photo Mode zoom/pan |
| **Mobile Pro Controls & Meta** | **Drag-and-Drop Mobile Touch Layout Editor** saved per profile/slot, **Mobile `ACT`, `STN` & `STRK` Smart Buttons** (`>=44×44px`) so every desktop move works on touch, **Toggleable 1-Line First-Encounter Tactical Tips**, **Run History Log** (last 10 runs: Hero, Mode, Score, Grade, Time), **48 Achievements**, **19/19 Dino Codex**, **3 Save Slots**, and **`ROOK10` Save Code Export/Import (ROOK8/ROOK9 compatible)** |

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
| Title Shortcuts & Menus | `←`/`→` + `Enter` (`STORY` / `ARCADE` / `GARAGE SHOP`) · `C` Custom Run · `F` Continue Run · `W` Garage Shop · `P`/`Esc` Pause · `V` Mode Grid · `R` Run History · `G` Challenges · `K` Skills · `N` Profile · `L` Codex · `E` Saves · `H` Moves / Dojo Hitboxes · `O` Settings | `II` pill / Title buttons | D-Pad / Stick move · `A` confirm · `B` back · `Start` |

Full feature list, combat notes, and the all-stage smoke test are in [docs/CONTROLS.md](docs/CONTROLS.md).

## Smoke Test

The shipped game stays a zero-build static site. The all-stage check is a dev-only script and is not loaded by `index.html`:

```bash
python3 -m http.server 8000
npm install --no-save puppeteer-core
node tools/smoke-test.mjs
```

It verifies the served page identity, v14.0.0 runtime, 12 modes, 28 story nodes, all 14 stages, mobile portrait/landscape layouts, touch input wiring, schema migration and JSON backup round-trip. It fails on uncaught page errors, console errors or stage freezes. Run it on a machine with Chrome and a dev-only Puppeteer install.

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
