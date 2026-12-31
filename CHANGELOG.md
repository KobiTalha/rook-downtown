## v17.1.0 — 2026-12-31 (small fixes)

- **Mobile smoke test (`tools/smoke-test.mjs`):** Accept Chromium's `translate(0px, 0px)` serialization when checking virtual-stick knob reset.
- **Low Quality persist (`js/v12/runtime.js`):** Auto quality ticks now honor the saved Low Quality preference instead of resetting to high/balanced.
- **Story ending refresh (`js/v12/story.js`):** Victory route ending now follows current story choices after the first recording.
- **Civilian HELP label (`js/v14/props-fx.js`):** Lift the cyan `HELP!` callout above Stage 1 route signs so it no longer overlaps `DN: STREET MARKET`.

---

## v17.1.0 — 2026-12-31 (Limb Anatomy & Stance Overhaul)

### Legs, Feet, Arms, Poses & Dino Limbs (`js/v14/sprites-fighters.js`, `js/v14/sprites-dinos.js`)
- **2-Bone IK Anatomical Legs (`solveTwoBoneIK`, `drawAnatomicalLeg`):** Calibrated hip-to-ankle bone lengths across all 5 heroes (`ROOK`, `JACK`, `HANNA`, `CYBER-ROOK`, `KAI`), every enemy archetype, and every boss (including **Dr. Fessenden**), replacing straight knee-less columns with curved quadriceps/hamstring thighs, sculpted patella kneecaps, popliteal knee creases, gastrocnemius calves, and slim tapered ankles.
- **Curved Multi-Part Sneakers & Boots (`drawArcadeBoot`):** Removed flat boxy shoe wedges and `fillRect` sole bars; added rounded Achilles heel counters, sloped laced insteps, recessed midfoot arches, upturned athletic toe boxes, per-foot ground contact shadows, and dynamic foot pitch / rear heel lift on stance, walk, run, and attack lunges.
- **2-Bone IK Sculpted Arms (`drawAnatomicalArm`):** Added deltoid shoulder caps, bicep/tricep upper arms, rolled sleeve cuffs (and armored elbow caps on armored archetypes), pointed olecranon elbow joints + inner cubital creases, brachioradialis forearms tapering cleanly into slim wrists, and distinct 5-finger gloved fists.
- **Athletic Stances, Gait & Weight Shift:** Replaced mannequin A-frame poses with front-weighted coiled combat guards, 8-frame walk/run leg cycles with swing-phase ground lift and heel-to-toe roll, forward-lunging punches with counter-rotated guard arms, and snapping high kicks with shin-aligned boot pitch.
- **Dino, Mount & Rider Limbs (`js/v14/sprites-dinos.js`):** Rebuilt quadrupedal Stegosaurus, Ankylosaurus, and Mecha-Triceratops legs into articulated 2-segment upper/lower limbs (hind knees forward, front elbows back) with joint fold creases and broad padded elephantine feet; added swing-phase foot lift and curled talons to theropods; upgraded Dr. Fessenden's legs/boots/mutated claw arm and mounted rider's bent saddle leg.
- **Graphics Gate & 60 FPS QA:** Committed `assets/v17.1-qa/` before/after comparison boards (heroes/poses, enemies/bosses/dinos, desktop `1280×720`, mobile portrait `390×844`, mobile landscape `844×390`); verified **60.0 FPS** desktop, **60.0 FPS** portrait, **58.8–60.0 FPS** landscape, `0` console errors, `0` external requests, and schema-10 compatibility.

---

## v17.0.0 — 2026-12-29 (Heroic Anatomy & New Frontiers Edition)

### Graphics, Anatomy & Caching (`#1`, `#2`, `#3`, `#4`, `#16`)
- **CPS-1 Heroic Proportions & Sculpted Anatomy (`js/v14/sprites-fighters.js`):** Rebuilt all 5 playable heroes (`ROOK`, `JACK`, `HANNA`, `CYBER-ROOK`, `KAI`), every enemy archetype, and all bosses with 5.5–6 head arcade proportions, tapered Bezier muscle limbs (`drawMuscleLimb`), connected shoulder/elbow/hip/knee joint caps, sculpted 5-finger fists (`drawArcadeFist`), lace-up sneakers & boots (`drawArcadeBoot`), anatomical necks/traps, sculpted 3/4 cranium/jawline heads (`drawArcadeHead`), and grounded martial arts stances. Fixed enemy shirt/jacket color lookup (`pal.jacket || pal.shirt`).
- **Quadruped Stegosaurus & Articulated Dinos (`js/v14/sprites-dinos.js`):** Rebuilt the Armored Stegosaurus as an authentic 4-legged quadruped (`drawStegoBody` — pillar legs, arched back, dual rows of giant diamond dorsal plates, low beaked head, 4 thagomizer spikes), curved Bezier theropods (`drawTheropodBody`), and sculpted boss/dino renderers (`Ankylo`, `Pterodactyl`, `Mecha-Triceratops`, `Bio-Fessenden`, `Baby Dino`).
- **128×128 Sculpted Bust Portraits (`js/v14/portraits.js`):** Upgraded hero portraits to 128×128 cached busts with traps, collar/lapels, and rim light matching the new in-game heads 1-to-1.
- **Quantized Pose-Frame LRU Cache (`js/v14/runtime.js`, `js/v14/sprites-fighters.js`, `js/v14/sprites-dinos.js`):** Cached quantized animation pose frames (`v17f` / `v17d`, `420/260/140` cache budgets), raising headless HIGH-tier FPS to **58.8 FPS** desktop (`+3.4 FPS` over v16), **60.0 FPS** mobile portrait, and **59.6 FPS** mobile landscape.

### New Stages & Lazy Parallax (`#5`, `#6`, `#7`, `#17`) — Now 17 Stages Total
- **Stage 7 — RUST DOCKYARDS (`js/stages.js`, `js/config.js`, `js/audio.js`, `js/entities.js`, `js/renderer.js`):** Foggy harbor pier, gantry cranes, corrugated shipping containers, subtle barge swell, cargo crane drops, `harbor` BGM, and boss **Captain Ironjaw** (harpoon cannon + Phase-2 *Harpoon Chain Volley*).
- **Stage 8 — AMBER QUARRY:** Daylight fossil canyon, mesas, embedded prehistoric T-Rex ribcage cliff wall, telegraphed boulder landslides, sticky amber slow-pools, `quarry` BGM, and boss **Foreman Crusher** (rotary drill + Phase-2 *Quarry Drill Charge*).
- **Stage 9 — BLACKOUT SUBSTATION:** Stormy high-voltage grid core, transformer banks, crackling overhead Tesla arcs, cycling telegraphed Tesla floor grids, `substation` BGM, and boss **Overload Warden** (Tesla lance + Phase-2 *Volt Surge Cross*).
- **Boss Rush EX & Tower Expansion (`js/entities.js`):** Added `boss_ironjaw`, `boss_crusher`, and `boss_warden` to Boss Rush EX (10 bosses total), added Stages 7–9 to Survival & Dino Tower rotations, and mapped Stage 13 Orbital Carrier cleanly to index `16`.
- **Lazy Stage Parallax Cache (`js/renderer.js`):** Static far/mid stage layers are baked on demand (`getLazyParallaxLayer`) and previous stage canvases are freed immediately on stage transitions (`syncLazyParallaxStage`).

### Story Mode Expansion (`#8`, `#9`) — 8 Chapters · 31 Missions
- **Stages 7–9 Wired into Campaign (`js/story.js`):** Added `ch5_dockyards`, `ch5_quarry`, and `ch6_substation` missions (updating shifted Stage 10–13 indices `12–16`) with full pre/post comic cutscenes, in-stage barks, and backward-compatible schema-10 save migration.
- **Branching Choice (`harbor_fate`) & 5-Hero Boss Banter (`js/story.js`, `js/v12/story.js`, `js/entities.js`):** Added `v17_ch5_harbor_choice` after Stage 7 (*Free the Caged Herd* spawns an allied dino mount in Stages 8 & 9 + Sanctuary rescues vs *Raid & Sink the Barge* spawns a heavy weapon cache + 110 gold), plus unique 5-hero pre-boss dialogue lines for Ironjaw, Crusher, and Warden.

### UX Polish & Cleanup (`#13`, `#15`, `#18`, `#19`, `#20`, `#21`)
- **Title 4-Hub Declutter & Extras Hub (`js/renderer.js`, `js/game.js`):** Replaced the 14-button Title clutter with 4 clean arcade hubs (`PLAY`, `EXTRAS`, `CITY HUB`, `SETTINGS`), a 4×3 `EXTRAS HUB` modal, and a slim quick-bar.
- **17-Stage Preview Cards (`js/renderer.js`, `js/game.js`):** Added a numbered 6×3 Stage Select grid showing all 17 stages with biome swatch, boss badge, best grade, best time, `R-O-O-K` letters, and secret star.
- **Cleanup:** Removed the unused Jukebox screen (`#18`), deleted **~1,100 lines of dead legacy blocky draw code** in `js/sprites.js` (`#19`), removed duplicate `SAVE SLOTS` & `CONTROLS` tabs from City Hub (`js/v13/ui.js`, `#20`), and purged stale pre-v14 SVG mockups and old `v14-qa`/`v15-qa` archive images (`#21`).

---

## v16.0.0 — 2026-12-29 (Arcade Feel & Balance Edition)

### Fix-First Bugs Caught & Fixed
- **Removed remaining native `window.prompt()` dialogs (`js/game.js`, `js/v15/save-safety.js`):** Replaced native browser prompts in `triggerImportSaveCode()` and `triggerImportSaveBackup()` with an in-DOM non-blocking Save Code Export/Import Modal (`#v16-save-modal`); extended `tools/v13-contract-test.mjs` to forbid `alert(`, `prompt(`, and `window.confirm(` across all `js/` files.
- **Lossless Save Slot Round-Trip & `getSlotSummary` fix (`js/meta.js`):** Added `rook_dino_settings` and `rook_v13_*` state keys to `SLOT_KEYS`, cleared stale keys missing from v16 import payloads while preserving legacy `ROOK8`/`ROOK9` compatibility, and fixed `getSlotSummary()` reading `towerBest` after restoring the previous slot.
- **Defensive `input.tapDir` NaN guard & ACT Ground Pickup (`js/entities.js`, `js/renderer.js`):** Guarded `input.tapDir` against `undefined` so double-tap air-dash cannot produce `NaN` velocity, wired `E`/`ACT` (`liftPressed`) to pick up ground weapons/items, ensured tutorial Step 7 spawns a nearby raptor even if a distant stage mount exists, and fixed `touchOn` scope in `drawHUD`.

### 8 Core v16.0.0 Improvements
1. **True 60 FPS Hot-Path Optimization (`js/renderer.js`, `js/v14/lighting-bg.js`, `js/v12/graphics.js`, `js/entities.js`, `js/v12/ai.js`, `js/game.js`, `css/style.css`):** Added cached linear/radial gradients (`cachedGrad`) across all 10 stage backgrounds + fog + lighting + Momentum bars, pre-rendered dual-ellipse shadow & radial glow stamps, 360-entry LRU bitmap text stamp cache (`ptextCache`), offscreen-cached Downtown skyline/storefront parallax strips, 600-object ring-buffered `particlePool`, zero-alloc `compactInPlace()` loops, native `960×540` touch canvas sizing, and removed compositor filters/backdrop-blur from live gameplay controls — preserving full HIGH-tier visual quality (`~2.63ms/frame` JS budget; desktop `44.3 → 54.0 FPS`, mobile portrait `16.5 → 53.2 FPS` `+222%`, mobile landscape `18.7 → 54.4 FPS` `+191%` in headless Chromium).
2. **Enemy AI Attack-Token Coordination (`js/entities.js`):** Implemented `Wd.attackTokens` director capped by difficulty (`Easy: 1`, `Normal/Arcade: 2`, `Hard: 3`; bosses exempt with telegraphs), Z-lane flanking slot spread, circling/taunting behavior for waiting foes, pairwise anti-stacking separation (`minX=48, minZ=24`), and one-time low-HP tactical regroup retreat (`didRetreat`).
3. **4-Tier Difficulty & Balance Pass (`js/config.js`, `js/entities.js`, `js/game.js`, `js/renderer.js`):** Persisted **Easy / Normal / Hard / Arcade** in `Settings` + save codes (migrating legacy `maniac → hard`), scaling enemy HP/damage/aggression/attack tokens/spawn mix, starting lives, hero damage (`1.08×` on Hard), EX/Rage gain (`1.20×` on Hard), and score/gold multipliers consistently across Story/Arcade/Boss/Tower/Endless modes.
4. **Interactive 8-Step Training Tutorial (`js/entities.js`, `js/renderer.js`, `js/game.js`):** First-run, skippable (tappable `SKIP` pill + `Backspace`), and replayable from **Settings → TRAINING TUTORIAL**. Advances strictly on real player actions (Move, Light, Heavy, Dodge/Dash, Block/Parry, EX/Super with auto-60 Rage, Pickup with auto-spawned pipe, Mount with auto-spawned raptor) with auto-detected Keyboard/Touch/Gamepad prompts.
5. **Dynamic Multi-Layer WebAudio (`js/audio.js`, `js/entities.js`):** Added 4 smooth-ramped `GainNode` layers (`explore`, `combat`, `boss`, `tension`) feeding `musicDuckGain` → `musicGain` → `master` → compressor, stage-specific combat motifs (`funk`/`rock`/`orbital`/`zoo`/`tribal`/`train`), transient hit/KO/parry/super/boss-sting ducking (`R.Audio.duckMusic`), and mobile tab-resume crackle guard.
6. **Telegraphed Elite Enemy Variants (`js/config.js`, `js/entities.js`, `js/renderer.js`):** Added **Armored** (`SHLD`), **Swift** (`FAST`), **Vampiric** (`LEECH`), and **Explosive** (`BOMB`) elite modifiers spawning from mid-game (capped at `<= 2` active elites) with distinct geometric ground rings + floating icon badges, fair counterplay mechanics, and guaranteed bonus drops.
7. **Accessibility Deepening (`js/renderer.js`, `js/game.js`, `css/style.css`):** Added color-independent geometric telegraph shapes above attacking enemies (`▲!` melee, `◎` ranged/sniper, `◆!` unblockable/Boss P2), bounded `ptextFit` HUD scaling at `100% / 115% / 130%` with zero overlap across all viewports, persisted **Hold-to-Attack** toggle, and complete **Left-Handed** touch mirroring in both portrait (`390×844`) and landscape (`844×390`).
8. **Local-Only Save Code Export/Import Modal (`js/meta.js`, `js/v15/save-safety.js`, `js/game.js`, `js/v13/ui.js`):** Copyable `ROOK10-...` export + JSON backup download, strict validation (`previewCode`) with Hero/Stage/Coins/Hi-Score/Version/Difficulty preview before enabling overwrite, inline corrupt-code rejection without mutating storage, 100% lossless round-trip, and `ROOK8`/`ROOK9`/`ROOK10` compatibility.

---

## v15.0.0 — 2026-12-28 (Gameplay Depth & Portrait Fix Edition)

### Fix-First HUD, Touch Targets & v14 Sprite Coverage
- **Portrait (`390×844`), Landscape (`844×390`) & Desktop (`1280×720`) HUD fixes (`js/renderer.js`, `js/v12/graphics.js`, `js/v13/world-render.js`, `css/style.css`):** Eliminated Player HUD / Stage Header 4px collision (clean 12px gap), moved R-O-O-K letters clear of Combo/Style, moved active Contracts to the left sub-HUD column clear of the Boss/Escort pill, lifted & narrowed Tutorial/Tip/Momentum/Medal Toast banners clear of the mobile landscape smart-button deck and right-hand buttons, and enforced strict `>= 48×48px` touch targets across all mobile portrait (15/15) and landscape (14/14) buttons with safe-area insets and zero clipping.
- **v14 Sprite & Portrait Audit (`js/sprites.js`, `js/renderer.js`, `js/v13/ui.js`):** Fixed every remaining legacy sprite/portrait fallback across Highway Chase T-Rex (`drawChaseRex`), Kai's Pack Stampede (`drawSuperFX`), AI Striker (`drawStriker`), KO Instant Replay, Ending Gallery (plus unlocked v14 portrait badge), Title Wanted Boss Preview, Story Dialogue Cutscenes (boss `enemyType` + hero v14 bust portraits), Raptor Chase riders, Time Attack Ghost, and City Hub header/NPC portraits.

### Real Gameplay Depth
- **5 Hero-Unique EX Specials & Enhanced Supers (`js/entities.js`, `js/renderer.js`):** Replaced the shared generic EX burst with 5 distinct hero mechanics (**Rook** *EX Hurricane Rush* lunge + pull + burn + ground-bounce; **Jack** *EX Seismic Quake* 100 armor break + 1.4s stun; **Hanna** *EX 6-Kunai Fan* piercing poison; **Cyber-Rook** *EX EMP Dome* 2.0s shock stun + enemy projectile vaporizer; **Kai** *EX Venom Pack* forward whip pull + charging spirit raptor wave). Fixed Kai's Super FX to render the real `'stampede'` raptor wave and upgraded Jack's Cadillac Strike & Cyber-Rook's Orbital Beam. Updated the in-game Move List.
- **Interactive Telegraphed Stage Hazards (`js/entities.js`, `js/renderer.js`, `js/meta.js`):** Upgraded existing `flameBarrel`, `gasPump`, `chainCrate`, `neonSign`, and `parkedCar` props (no duplicate system) with `0.75–0.85s` pulsing floor blast/drop rings, countdown arcs, `!` warning badges, fair damage to both enemies and careless players, staggered `0.38s` chain-reaction fuses, `4.5s` `HONK!` car alarm distraction that lures nearby thugs away from the player, and a first-encounter `'hazard_telegraph'` tactical tip.
- **Mount Depth (`js/entities.js`, `js/v13/gameplay.js`, `js/renderer.js`):** Added live Mount Stamina HUD meter scaled by Sanctuary trust (`100 + trust × 0.6`), stamina drain, low-stamina warning (`<=25%`), safe auto-dismount at `0%`, `0.75s` dismount i-frames on manual (`E`), tired, and KO dismounts, plus unique per-mount special attacks (**Raptor Pounce Spin**, **Stego Thagomizer Quake** armor break + stun, **Dilo Acid Barrage** spawning enemy-damaging player acid pools).
- **Boss Phase-2 Telegraphed Signature Patterns (`js/entities.js`, `js/renderer.js`):** Added fair, telegraphed Phase-2 signature moves with floor warning lanes/rings/sightlines and `0.68–0.75s` punish recovery windows for every main boss (*Cleaver Whirlwind Charge*, *Steam Boiler Vent*, *Bio-Spore Nova* spawning acid puddles, *Jurassic Tremor Roar* jumpable wave, *Shadow Blitz Barrage*).

### Accessibility, Performance Tiers & Save Safety
- **Accessibility (`js/config.js`, `js/entities.js`, `js/renderer.js`, `js/v12/graphics.js`):** Added first-run `prefers-reduced-motion: reduce` auto-detection (auto-enables `reducedFlash`, disables `cameraZoom`, softens `shakeIntensity`) and strict zero-strobe enforcement whenever `reducedFlash` is enabled.
- **Hardware & FPS Performance Tier Engine (`js/v14/runtime.js`, `js/game.js`, `js/renderer.js`, `js/v12/graphics.js`):** Auto-selects `HIGH`/`BALANCED`/`LOW` using `navigator.hardwareConcurrency`, `navigator.deviceMemory`, viewport size, and real FPS hysteresis (`<46 FPS` step down, `>=57 FPS` recover), scales `R.V14.cache` LRU budgets (`260`/`160`/`96`) and particle budgets (`240`/`150`/`80`), and supports manual `AUTO`/`HIGH`/`BALANCED`/`LOW` override in Settings.
- **Save Safety (`js/v15/save-safety.js`, `index.html`):** Added subtle zero-overlap non-blocking autosave indicator (`SAVED · SLOT N`), boot & slot-switch JSON integrity checks, and a non-blocking recovery banner restoring from rolling V13 snapshots (graceful fallback if recovery fails, zero native browser dialogs, 100% `ROOK10`/`ROOK9`/`ROOK8` compatible).

---

## v14.0.0 — 2026-12-28 (Arcade Graphics Edition)

### CPS-1 / 16-Bit Arcade Visual Overhaul
- **Detailed full-body heroes (`js/v14/sprites-fighters.js`):** Redrew all 5 playable heroes (`ROOK`, `JACK`, `HANNA`, `CYBER-ROOK`, `KAI`) with larger arcade proportions, crisp 2px dark outlines, 3-tone directional cel shading, clear expressive faces (sclera/iris/brow/mouth), and genuinely distinct silhouettes & outfits (Mustafa-style cap + open racing jacket + cyan scarf; broad pompadour garage brawler; auburn ponytail + cropped tactical vest + hip sheath; chrome plated exosuit + glowing cyan visor + arc core; wild-haired dino ranger + claw trophy).
- **Distinct enemy archetypes (zero recolor-only clones):** Every enemy archetype (`punk`, `knifer`, `brawler`/`brute`, `gunner`/`sniper`, `grenadier`/`bomber`, `shielder`/`phalanx`, `summoner`, `medic`, `ninja`/`assassin`, `commander`, `counterfighter`, `trapper`) now has a distinct body build, face/headgear, outfit, and weapon silhouette.
- **Armored multi-phase bosses:** Larger detailed bosses (`boss_vice`, `boss_conductor`, `boss_fessenden`, `boss_rex`) with clear weak-point visuals (e.g. Vice's glowing Cleaver Guard, Fessenden's bio-serum cylinder), armor crack lines, and dramatic Phase 2 / Enrage visual shifts (fiery eyes, molten veins, red-hot cleaver edge).
- **Multi-frame articulated animation synced with hit-stop:** Smooth keyframed idle breathing, articulated knee-bend stride, dash sprint lean, 4-hit combo strings (jab, cross, knee/uppercut, high roundhouse), block/parry, hurt recoil, full-body knockdown, push-off-knee get-up, taunt, and victory poses with impact hit-stop vibration.
- **Detailed dinosaurs & saddle-fitted mounts (`js/v14/sprites-dinos.js`):** Curved S-necks, 3-tone scale shading, tiger stripes, Stego dorsal plates & tail spikes, Dilo/Spitter flaring frills, hinged toothy jaws, sickle talons, and leather-and-brass saddles with properly seated riders holding reins.
- **Cached 96×96 arcade bust portraits (`js/v14/portraits.js`):** Offscreen-cached hero bust portraits matching in-game face/hair/outfit 1-to-1 across Character Select cards and reactive in-game HUD (`idle` / `rage` / `hurt`).
- **Detailed props, pickups, civilians & impact FX (`js/v14/props-fx.js`, `js/v13/world-render.js`):** Cached beveled wooden supply crates with iron corner brackets, 3D cylindrical shaded OIL/TNT drums, glazed BBQ roast, shaded weapons, full-body detailed stage/escort/protection civilians, steel-bracketed breakable crate barricades, 2-layer ground shadow ellipses, and multi-layered CPS-1 slash crescents.
- **Stage-matched directional lighting & parallax (`js/v14/lighting-bg.js`):** Per-stage directional light profiles shared between backgrounds and sprite cel-shading, horizon mist depth, streetlamp light cones, curb bevels/storm grates, subtle wet-asphalt reflections, and quality-scaled foreground parallax.
- **Performance guard (`js/v14/runtime.js`):** LRU offscreen bitmap cache (`R.V14.cache`, 97–100% hit rate) + quality scaling keeping ~60 FPS across Desktop (`1280×720`) and Mobile (`390×844` portrait, `844×390` landscape).
- **Bug fix:** Removed stale `R.Leaderboard.isCloudActive()` call in `drawLeaderboardTable` (`js/renderer.js`) that threw on gameover/victory screens.

## v13.1.0 — 2026-12-28 (Polish & Integration)

### Fixes & cleanup
- Removed every native `window.alert()`; Safehouse NPC talk now opens an in-hub comic dialogue card (pixel portrait + name + role) and save/restore/request events show non-blocking toasts.
- Supplemental `#v13-hud` badge is hidden by default (toggle in City Hub `CONTROLS`, inline `DONE` button while editing).
- MOMENTUM bar lifts above tutorial/tip/caption strips; the mission objective pill moved below the stage header (and below boss bars during boss fights).
- One version everywhere: `13.1.0` in runtime, `<title>`, `og:title`, canvas title, Move List, profile card and every CSS/JS cache-buster.

### Real gameplay wiring (no longer menu-only)
- Escort/protection civilians and barricades are procedural pixel-art sprites with walk/cower animation and HP bars; crate barricades block enemies, absorb enemy projectiles and break.
- Sanctuary: mounting a raptor/stego/dilo in a stage auto-rescues that species (+6 trust); saving baby dinos adds raptor trust. Trust gives mounts up to +3 HP and +35% damage.
- Safehouse: Garage = up to −25% shop/van prices, Clinic = +12 starting shield per level (absorbs hits before HP), Market = +8% food healing per level plus a starter food drop, Plaza = starting rage.
- Sanctuary and Safehouse requests now pay real gold (banked on the title screen and added at run start).
- Boss arenas spawn hittable COOLANT VALVE / POWER GRID / BLAST DOOR switches (hit, shoot or press `E`): freeze, shock-stagger or armor-crack the boss. Using all three in one fight and winning clears the **Arena Challenge** (+150 gold, +5000 score). Menu trigger buttons were removed from the BOSSES tab.
- **Momentum Overdrive:** hitting 100% Momentum triggers an 8-second Overdrive state granting a pulsing golden guard-break aura (shatters enemy shields/counter-guard + `+35` armor damage per hit), `+20%` attack speed, and one zero-cost **Free EX Special** (`L` / `SPEC` with 0 Rage and 0 HP cost), smoothly draining the meter back to `0%`.

## v13.0.0 — 2026-12-26 (City & Sanctuary Edition)

### Tactical combat and boss arenas
- Added enemy flanking lanes, cover-seeking around stage props and player barricades, critical-health retreats, feint delays, and ranged repositioning.
- Added boss-arena machinery switches, arena stun traps, summoner-telegraph interrupts, and local per-boss rematch records.

### City, sanctuary and missions
- Added a local dinosaur sanctuary with species rescue, trust-building interactions, habitat presets and rescue requests.
- Added a downtown safehouse with deterministic NPC routines, conversations, a local dialogue journal, district restoration levels and request board.
- Added escort and civilian-protection objectives, temporary barricades, and reusable ordered objective chains.

### Controls, audio and progression
- Added a mobile-friendly City Hub, draggable supplemental HUD, gamepad deadzone/sensitivity controls and dialogue auto-advance pacing.
- Added objective/combat-reactive music tempo, throttled directional threat panning and dialogue music ducking.
- Added four rolling local save snapshots, three-slot comparison, per-hero stats charts and weapon XP integration with real weapon-class damage mastery.

### Compatibility
- Preserved 14 stages, 28 story missions, existing v12 content and save schema 10. All new records are local and slot-scoped. No PWA, cloud, online leaderboard, external assets, build step or native packages.

---

## v12.0.0 — 2026-12-25 (Story & Graphics Upgrade — in progress)

- Added modular zero-build v12 systems for momentum telemetry, adaptive enemy pressure, squad morale, boss phase memory, local challenge contracts, weapon XP/evolution records, local highlight bookmarks, mobile haptic profiles, and runtime diagnostics.
- Expanded the existing eight-chapter/28-mission story with four persistent choices, eight chapter-end cliffhanger reveals, deeper character beats, and three choice-weighted route endings.
- Added procedural Canvas story-panel motion, boss reveal lighting, neon bloom, weather/rain overlays, ambient lighting, cinematic transitions, and victory/defeat particles with adaptive effect quality.
- Kept save schema 10; v12 story endings, weapon records and highlights use separate local keys to avoid rewriting legacy save payloads.
- Added dependency-free v12 contract/syntax tests. Browser desktop/mobile QA is still required before release.

# Changelog

## v11.0.0 — 2026-12-25 (Local Arcade Systems Edition)

### Screenshots

![Title screen](assets/screenshot-title.svg)

![Desktop gameplay](assets/screenshot-stage1.svg)

![Mobile portrait touch controls](assets/screenshot-mobile.svg)

### Audit fixes
- Removed all Firestore/Google Cloud leaderboard code and startup calls; Hall of Fame is local-only.
- Removed duplicate Custom Run state initialization.
- Advanced save schema to 10; new exports use `ROOK10`, while `ROOK8` and `ROOK9` imports remain supported.
- Added validated portable JSON save backup export/restore in Save Slots (`Shift+B` / `Shift+I`).
- Updated Save Slots schema label, page metadata and Photo Mode version branding.
- Kept Custom Run shortcut visible in the title footer even when a local champion exists.
- Added Photo Mode pan/zoom instructions and moved the GO arrow lower to clear the combo HUD.
- Added four-step screen-shake intensity (OFF / 35% / 65% / 100%) with backward-compatible defaults.
- Added persistent gamepad button remapping for combat actions and menu confirm/cancel; Shift+click/tap a Settings action row to cycle controller button `0–15`.
- Added counterfighter enemies that read player attack commitment and guard briefly, plus commander enemies that coordinate nearby syndicate allies.
- Bosses now visibly transform the arena at their enrage and desperation thresholds; transformation state resets cleanly on every stage load.

### Existing curated systems retained
- Wall bounce, counter-hit, hero mastery, weapon mastery, weapon disarm/drop, Time Attack ghost recording, colorblind option, boss stagger/armor break and boss rush already existed in v10; they were retained rather than duplicated.
- This release does not add online services, PWA support, build tooling, co-op, or native packages.

## Post-v10.0.0 fixes — 2026-12-25

- Move List title updated to v10.0; achievement totals unified at 48 everywhere
- Touch controls auto-enable only on coarse-pointer narrow screens (touchscreen laptops stay desktop); manual TOUCH override unchanged
- Combat popups capped at two active; combo counter offsets below the popup corridor; HELP label raised on a backing plate clear of the route signpost
- GO arrow clamped inside the safe margin at large text scales; objective ticker and world-map labels get backing plates; portrait touch deck reserve reduced
- ACTION remap labelled PICKUP-SWAP with an in-game `[E] SWAP` hint over weapons while armed
- Settings rows use plain text rendering so TEXT SCALE visibly enlarges them
- README now carries real title, desktop Stage 1, and mobile portrait screenshots

## v10.0.0 — 2026-12-25 (Uncollared Edition)

### Bug Fixes
- Stage route signs stay fully readable at the camera edge on every branching stage
- Medal-unlocked banners no longer cover the pause menu hint
- Failed save-code imports show the real reason, and save-slot labels say ROOK9 while ROOK8 codes still import
- Gamepad LT is Action; AI Striker is LB+RB

### Combat, Dojo, Runs, Mobile, Accessibility, Audio
- Weapon swap drops the old weapon with remaining uses and infusion, with a short pickup lock
- Held weapons can be thrown in mid-air
- Garage Shop and Shop Van can repair held weapon uses for gold
- New Lasso Trapper enemy roots from range after a visible wind-up
- Dojo combo trials, boss practice for all 11 bosses including Omega Dino-Titan, dummy stand/block/attack, and input display
- Custom Run Builder with local presets, stage contracts, Time Attack splits, Dino Tower best floor, and suspended run resume
- Skill tree respec refunds spent points after confirmation
- Touch taunt, left-handed controls, haptics toggle, and screen wake lock
- Gamepad menus, 75% game speed, UI text scale, toggle block, and sound cue captions
- Surface footsteps, positional combat audio, and Photo Mode zoom/pan
- Dev-only all-stage smoke test in `tools/smoke-test.mjs`

### Suspended Run Rules
- Ironman cannot suspend or continue a run
- Daily, Weekly, and Randomizer resumes keep the original seed and date
- Time Attack records and splits only count at 100% speed with turbo off

### Story Mode expansion
- Expanded Story Mode from 4 chapters / 14 nodes to **8 chapters / 28 nodes**, with new story-only mission variants on existing stages (night holds, retreats, rematches, deck boarding) while Arcade and other modes keep the original 14 stages.
- Added a story bible at `docs/STORY_BIBLE.md` and moved campaign writing, save migration, scene archive data, and mission variants into `js/story.js`.
- Added pre-mission and post-mission scenes, quieter character scenes, chapter intros, hero-specific lines at key beats, and short in-stage barks that do not pause combat.
- Added three save-safe story choices with later visible consequences.
- **Story Scene Archive:** replay unlocked scenes from the World Map. Locked scenes stay hidden.
- **Previous Panel:** step back through comic panels with touch, keyboard (`←` / `Backspace` / `Q`), and gamepad (`B`) on story screens.
- v9.1 story saves and `ROOK8`/`ROOK9` codes migrate forward so current progress carries over when nodes are added.

### Release fixes
- Combat sounds pan from their own source, each with its own stereo panner
- Suspended runs save on tab close and restore story, tower, daily, randomizer, and custom runs without rerolling seeds
- Story choices apply on missions that have no variant, and story remix no longer leaks into later missions or Arcade
- Custom Run can pick individual bosses and load any saved preset, including Easy difficulty

## v9.1.0 — 2026-12-25 (Stability, Soft-Lock, UI Overlap & Story Hotfix)

### Critical Soft-Lock & Crash Fixes
- **Fixed Stage 1 & Title Attract Soft-Lock / Duplicate Skyline Freeze**:
  - **Root Cause 1 (`js/sprites.js`)**: `drawFessenden` passed `e.def.palette` (undefined — `boss_fessenden` defines `colors`) into `drawFighter`, throwing `TypeError` mid-frame inside an open `ctx.save()`/`translate()`/`scale()` stack in Title Attract (`t >= 13s`), Stage 5 Boss, Boss Dialogue, and KO Replay. Accumulated un-restored transforms pushed the HUD offscreen and slid a duplicate skyline over the playfield. Fixed via `e.def.colors || e.def.palette` + defensive default palette in `drawFighter`.
  - **Root Cause 2 (`js/entities.js`)**: Mid-stage `Wd.shopVan` spawned in Stage 1 without `active: true` or an `items` array; pressing `E` near x=1960 froze movement (`shopVanOpen = true`) while `drawShopVanOverlay()` crashed every frame on `sv.items.forEach(...)`. Fixed initialization (`active: true` + cloned `VAN_ITEMS`) and guarded `tryOpenShopVan`, `buyVanItem`, and `drawShopVanOverlay`.
  - **Root Cause 3 (`js/meta.js`)**: `R.StoryProgress.completeNode(13, heroId)` called nonexistent `R.Progress.markGameCleared()` instead of `R.Progress.markCleared()`, which would crash upon finishing Mission 14 before the Hero Ending. Fixed!
  - **Render & Loop Safety (`js/renderer.js`, `js/game.js`)**: Added DPR-aware `ctx.setTransform` + `ctx.globalAlpha = 1` reset at the top of `render()`, safe `try/catch` loop guards (still logging errors), fixed `drawWorldEvents(Wd.time)` argument mismatch, fixed KO instant replay timer advancing under slow-mo, fixed Story Mode Secret Vault exit/dialogue routing, and fixed Stegosaurus/Dilophosaurus mount rendering (`p.mountKind`).
  - **Cache-Busting (`index.html`)**: Appended `?v=9.1.0` to CSS and JS assets so browsers immediately pick up hotfix scripts without stale v9.0 cache.

### UI Overlap, Truncation, Attract Mode & Garage Shop Fixes
- **Zero UI / Popup / HUD Overlap**:
  - Added dark translucent Top-Left HUD backing plate, separated `RAGE`/`GUARD` bars with `66px` clearance before `B:JACK`/`SPD`, and moved target enemy HP bar to `y = 102`.
  - Moved combat/gold/KO popups (`laneYs = [102, 136, 170]` / `[110, 144, 178]` with boss bar) into the open sky corridor strictly below HUD/Boss HP and above storefront signs & branch signposts.
  - Moved `STAGE 1` entry banner to `y = 256..374` (below storefront neon signs) and lowered the mid-stage branch signpost onto the curb below `"MOTEL"`.
  - Repositioned `MEDAL UNLOCKED` toast to top-center during Story cutscenes so it never covers `NEXT PANEL >` / `SKIP [ESC]`, and rendered speaker-accurate villain sprites in Story Dialogue cutscenes.
- **Zero Label Truncation**: Auto-fitted Title Logo (`ptextFit`, gentler slam scale `1 + slam * 0.14`) and edge-guarded Downtown storefront neon signs (`DINO BAR`, `ARCADE`, `GARAGE`, `DINER`, `24H MART`, `MOTEL`) + lowered streetlamps below signs so zero text clips at viewport edges.
- **Unified Stage Count (`14 STAGES`)**: Aligned Title Screen, HTML metadata, Arcade mode, Story World Map, README, and Controls to **`14 STAGES` / `14 MISSIONS`**.
- **Garage Shop Menu Access**: Added **`GARAGE SHOP`** directly to the Title 3-button CTA row (`←`/`→` + `Enter`, or `W`), **`SHOP`** pill on Fighter Select (`G`), and **`SHOP`** button on Story World Map (`G`), with clean `BACK TO MENU >` / `Esc` return.
- **Title Attract Mode Polish**: Extended idle trigger to `14s` (`14–22s` Top Fighters, `22–30s` Wanted Bosses with all 4 bosses rendering cleanly), kept the panel cleanly above CTA buttons (`y = 38..342`) with a clear return prompt, and ensured the **first click or key press** cleanly resets `titleIdle = 0` and returns to the Title Screen.

## v9.0.0 — 2026-12-24 (Story & Titan Edition — Full Story Mode + 30 Curated Improvements)

### Headline Feature — STORY MODE
- **4-Chapter Main Villain Campaign (`Dr. Fessenden & King Rex Arc`)**: Organizes all 12 core stages + Bonus Baby Dino Rescue + Stage 13 Orbital Dino Carrier into 4 story chapters (`14` mission nodes) selectable directly from the Title Screen (`PLAY STORY MODE`) or Mode Overview Grid while preserving Free Stage Select outside Story Mode
- **Skippable Chapter Intros & Comic-Panel Boss Cutscenes**: Dedicated Chapter Intro splash panels (`chapterIntro`) plus Pre-Boss and Post-Boss comic-panel dialogue cutscenes (`storyDialogue`), skippable at any time via `Enter`/`Esc` or tap
- **Interactive World Map Progression Screen (`storyMap`)**: Clearing a mission unlocks the next connected node along the tactical world map, saved independently per Save Slot (`R.StoryProgress`)
- **Hero-Specific Story Intros & Endings (All 5 Heroes)**: Custom prologue cutscenes (`R.HERO_STORY_INTROS`) and epilogue endings (`R.HERO_EPILOGUES`) for *Rook*, *Jack*, *Hanna*, *Cyber-Rook*, and *Kai*, replayable anytime from the **Hero Ending Gallery**

### Fix First (1–6)
- **UI Overlap Final Fix (#1)**: Relocated Medal Toasts to bottom-center (`y = H - 62`), compacted Boss HP & 3-part Titan bars cleanly inside `y = 48..102`, right-aligned Combo/Style inside `x = 740..946`, and isolated combat popups to the center corridor (`y = 146, 192, 238`) — verified via live Desktop Stage 13 screenshot QA with zero collisions
- **Label Truncation Final Fix (#2)**: Added `ptextFit()` auto-fit horizontal text scaling across Codex cards, Hero cards, Mode Grid, Boss names, Story Map, Settings, and Shop cards so labels never clip or overflow
- **Garage Shop `Enter` Bug Fix (#3)**: Pressing `Enter` on Garage Shop items (`0..4`) now purchases the selected item and stays in the shop instead of jumping prematurely to the route map; exits only when `NEXT STAGE >` (index `5`) is selected or `Esc` is pressed — verified via live keyboard QA
- **Portrait Mode (`390×844`) Proper Playable Fix (#4)**: Dedicated Portrait handheld layout with compact non-blocking rotate strip above full-width 16:9 canvas and a clean 2-row docked touch gamepad deck below (`overlapsCanvas: []`, all buttons `>=44×44px`) — verified via live `390×844` screenshot QA
- **Popup Lane Final Polish (#5)**: Hard max 3 active popups in 3 separated center-corridor lanes (`ko > combo > status > damage` priority queue) so no popup is ever hidden behind another
- **Auto Performance Mode (#6)**: Live FPS monitor dynamically scales particle/casing/decal budgets (`AUTO-PERF`) whenever frame rate drops

### Combat (7–12)
- **Directional Command Normals (#7)**: `Forward + Heavy` Armored Tackle, `Down + Heavy` Sweep Knockdown, and `Midair Down + Attack` Divekick
- **Single-Player AI Striker Assist (#8)**: Choose any inactive hero pre-run and summon them on cooldown (`B` / mobile `STRK`) for a signature jump-in attack (100% AI-controlled — single-player only, no co-op)
- **Wake-Up Tech Roll & Reversal Uppercut (#9)**: Tap Jump on knockdown to invincibly Tech Roll away, or tap Attack/Heavy on exact knockdown timing for an invincible Reversal Uppercut
- **Weapon Disarm & Shield Shatter (#10)**: Heavy strikes & parries disarm enemy weapons and shatter Shield Phalanx shields into throwable **`broken_shield`** weapons
- **Elemental Weapon Infusion (#11)**: Infuse held weapons with **Fire**, **Cryo**, **Volt**, or **Venom** cores at both the Garage Shop and Mid-Stage Shop Van
- **Danger Zone Comeback (#12)**: Below `20%` HP activates rhythmic heartbeat audio, red screen-edge vignette, `+15%` crit chance, and faster guard regen

### Boss / Enemy / Mount (13–17)
- **Multi-Part Titan Boss (`boss_titan`) (#13)**: Screen-spanning *Omega Dino-Titan* with independent **Left Claw**, **Right Cannon**, and **Core Reactor** HP bars, separate attack patterns, and part-destruction explosions
- **Nemesis Bounty System (#14)**: Elites that KO you return promoted in later stages with a golden crown and claimable Gold Bounty (`R.Nemesis`)
- **Two New Dino Mounts (#15)**: Rideable **Armored Stegosaurus (`stego`)** tail-spike tank and **Acid Dilophosaurus (`dilo`)** ranged spitter alongside the classic Raptor
- **Enemy Team-Up Synergy Combos (#16)**: *Brute Grabbers* hurl *Bomber Dinos* across the arena and *Medics* armor-buff *Shield Phalanx* units
- **20-Second Bounty Hunter Assassin (`bounty_hunter`) (#17)**: Timed ambush encounter — defeat within `20s` for a guaranteed Mythic weapon (*Mythic Blade* / *Mythic Cannon*) before it escapes

### Mode / Stage (18–22)
- **Roguelike Dino Tower (#18)**: 10-floor ascent with branching room choices (*Combat*, *Elite*, *Treasure*, *Trap*, *Mystery*, *Rest*, *Floor 10 Boss*)
- **Stage 13 — Orbital Dino Carrier (#19)**: Low-gravity jump zones, cycling laser grids, dedicated `orbital` BGM, and *Omega Dino-Titan* climax
- **New Game+ Hard Remix (#20)**: Hard-remix campaign with elevated enemy compositions, elites, and upgraded bosses on cleared stages
- **Hyper Turbo `1.5×` Mutator (#21)**: Selectable `1.5×` speed mutator on Character Select
- **Bonus Stage — Baby Dino Stampede Rescue (#22)**: Catch fleeing baby dinos during a stampede for `+1UP` and bonus Gold

### Presentation (23–26)
- **Sprite Juice (#23)**: Attack smear arcs, ejected spinning brass shell casings, persistent ground scorch/scuff decals, and animated bandana/cloth physics
- **Dynamic Camera Micro-Zoom (#24)**: Toggleable smooth micro-zoom on boss intros, finishers, supers, and final KOs
- **Adaptive Multi-Layer WebAudio Music (#25)**: Extra melodic lead layer at high combo (`>=8`), urgent bass heartbeat pulse in Danger Zone, and boss Phase-2 key shift
- **Switchable Shader Presets (#26)**: Toggle between **`CPS-2 CRISP`**, **`CRT`**, and **`SYNTHWAVE NEON`** in Settings

### Mobile / Meta (27–30)
- **Mobile Drag-and-Drop Touch Layout Editor (#27)**: Reposition thumbstick, smart row, and action buttons freely with live drag handles (`#touchEditorBar`), persisted per Save Slot (`R.TouchLayout`)
- **Mobile `ACT`, `STN` & `STRK` Smart Buttons (#28)**: Dedicated `>=44×44px` smart touch row bringing Mount/Execute/Pull (`ACT`), Stance Switch (`STN`), and AI Striker (`STRK`) directly to mobile touch
- **First-Encounter 1-Line Tactical Tips (#29)**: Concise bottom-center tactical tips shown on first encounter with new mechanics/enemies (toggleable in Settings)
- **Run History Log (`R` / `RUN HISTORY`) (#30)**: Dedicated screen displaying the last 10 runs (Hero, Mode, Score, Grade, Time, Result) alongside **`ROOK9`** save schema versioning, **48 Achievements**, and **18/18 Dino Codex**

## v8.0.0 — 2026-12-24 (Hyper CPS-2 Infinity Edition — 50 Improvements)

### Fix & Polish First (1–10)
- **Strict Popup Non-Overlap Fix (#1)**: Enforced hard max 3 active popups on screen in 3 dedicated 48px-spaced pill lanes (`ko` > `combo` > `status` > `damage` priority queue) with dark pill backdrops — verified via busy-fight screenshot QA with zero overlap
- **Raptor Mount Range Ring, `"TOO FAR!"` Feedback & Tail Hitbox Flash (#2)**: Visual green ground mount ring around wild raptors, out-of-range prompt feedback, and crisp tail-whip hitbox flash on mounted `SPEC`
- **Mode Overview Grid Screen (#3)**: Dedicated `ALL MODES` (`V` on Title / `M` on Select) 2×5 visual grid showing all 10 game modes simultaneously
- **Completed Codex (`12/12` Lore + `16/16` Dino) (#4)**: Every entry displays its real name even when locked, paired with an explicit unlock hint and exact counts matching entries shown (with pagination for all 16 Dino Codex entries)
- **Always-Visible Start Prompt (#5)**: Title/Game Over/Victory start prompts smoothly pulse to minimum `0.48` opacity instead of blinking out
- **Verified Portrait (`390×844`) & Landscape (`844×390`) Safe-Area + `>=44px` Touch Targets (#6)**: Enforced `>=44×44px` touch targets on all mobile buttons, rotate button, and utility pills (`VOL`/`FULL`/`II`) with zero overlaps
- **Post-Fight Queued Medal/Achievement Banners (#7)**: Achievement banners queue during active combat and flush only during calm/KO/post-fight/menu moments so they never stack on combat popups
- **Enemy Health/Stagger Readability + Colorblind-Safe Palette (#8)**: High-contrast dark-backed enemy HP/stagger bars plus Settings **Colorblind-Safe** palette toggle (`R.getUiColor()`)
- **Combo Input Buffering & Key-Remap Conflict Detection (#9)**: `140ms` combat input buffer for smoother strings plus live keybind clash highlighting (`[!]`) and warning banner in Settings
- **Versioned Save Data (`SCHEMA_VER = 8`) & Export/Import Save Code (#10)**: Offline copy-paste `ROOK8-<checksum>-<base64>` backup codes with integrity verification

### Combat Depth (11–20)
- **Air Dash & Hero-Variant Double Jump (#11)**: Midair double jump tailored per hero plus horizontal Air Dash (`Shift` midair)
- **3-Tier Charge Attack (#12)**: Hold & release Heavy (`U` / mobile `HVY`) across 3 charge tiers with radial aura rings
- **EX Special (#13)**: Press `U + L` spending 50% Rage for a supercharged Special variant
- **Stance Switch per Hero (#14)**: Press `V` to swap live between Speed Stance (`SPD`) and Power Stance (`PWR`) with visual aura + HUD badge
- **Grab Escape Mash & Combo Breaker (#15)**: Mash out of enemy clinches or press `L` while hit (35 Rage) for an invincible Combo Breaker
- **Pullable Environmental Weapons (#16)**: Rip `STOP` signposts (`env_signpost`) and valve pipes (`env_pipe`) off the street via `E` and swing them
- **Lock-On Indicator & Target Switch (#17)**: Live `[LOCK]` reticle on nearest enemy with `Tab` target cycling
- **Juggle Gravity Scaling & Enemy Air-Tech (#18)**: Progressive juggle gravity scaling with enemy midair Air-Tech recovery
- **Perfect-Block Projectile Reflect (#19)**: Timing a Perfect Parry on enemy shots reflects them right back at the shooter
- **Low-HP Finisher Prompt & Execution (#20)**: Flashing `[E] EXECUTE!` prompt on `<18%` HP elites & bosses with cinematic execution burst

### Enemies & Bosses (21–30)
- **Sniper (`sniper`) (#21)**: Visible red laser lock-on telegraph before firing high-velocity rounds
- **Suicide Bomber Dino (`bomber_dino`) (#22)**: Beeping countdown with visible blast radius ring — grab & throw away before detonation!
- **Burrower Dino (`burrower`) (#23)**: Dives underground with a moving dirt-trail telegraph before ambushing
- **Teleport Ninja (`tele_ninja`) (#24)**: Vanishes in smoke and reappears behind the player
- **Brute Grabber (`brute_grab`) (#25)**: Clinches and hurls the player unless escaped
- **Poison Spitter (`acid_spitter`) (#26)**: Spits corrosive blobs leaving bubbling ground Acid Pools
- **Mimic Crate (`mimic`) (#27)**: Disguised as a normal breakable wooden crate until approached or struck
- **Turret Rig MK-II Mini-Boss (`turret_boss`) (#28)**: Armored war-turret vehicle with a rotating rear weak point
- **Boss Elemental Weakness Chart & Breakable Boss Parts (#29)**: HUD weakness tag per boss plus breakable part HP bar that shatters for bonus loot & score
- **Selectable Boss Rematch Modifiers (#30)**: Toggle *Hyper Speed*, *Heavy Armor*, and *Minion Swarm* in Boss Rush / Boss Rush EX

### Stages & World (31–40)
- **Stage 10 — Dino Museum (#31)**: Night heist with fossil displays, alarm siren waves, dedicated `museum` BGM, and Boss *Fossil Warden*
- **Stage 11 — Sewer Flood (#32)**: Rising toxic water timer sections, drainable valves, dedicated `sewer` BGM, and Boss *Sludge Rex*
- **Stage 12 — Sky Bridge (#33)**: High-altitude suspension bridge with pushing gale wind gusts, dedicated `sky` BGM, and Boss *Sky Commander*
- **Stage Select Preview Cards (#34)**: Live Character Select strip showing Best Grade, Best Time, `R-O-O-K` letters (`x/4`), and Secret status per stage
- **Interactive Stage Switches (#35)**: Strikeable *Crane Drop*, *Gate Trap*, and *Sprinkler Valve* switches across stages
- **Checkpoint + Arcade Continue Countdown (`9..0`) (#36)**: Mid-stage checkpoints and classic animated `9..0` Continue countdown screen
- **Unlockable Stage Remix Variants (#37)**: *Night* and *Mirrored* arena remixes (with auto-mirrored horizontal input!) unlocked after clearing
- **Mid-Stage Random NPC Shop Van (#38)**: Park-side Rare Shop Van (`E`) offering 3 mid-stage rare items (`1`/`2`/`3` or click)
- **Hidden `R-O-O-K` Letters in Every Stage (#39)**: Collect all 4 floating golden letters in a stage for `+1UP` (tracked in HUD & Stage Records)
- **Background World Events (#40)**: Dynamic background *Dino Stampede*, *Police Chase*, and *Fireworks* spectacles during fights

### Heroes, Modes & Meta (41–50)
- **Hero Mastery Ranks (`1–10`) (#41)**: Per-hero XP & Mastery Ranks granting permanent damage/rage perks and Skill Points
- **Weapon Mastery Levels (`1–5`) (#42)**: Per-class mastery (`melee`, `gun`, `heavy`, `env`) boosting damage & durability
- **Profile Card with Titles, Badges & PNG Export (#43)**: Equippable Titles & Badges on a Profile screen (`N`) with one-click shareable PNG export
- **Three Independent Save Slots (#44)**: Isolated `SLOT 1 / 2 / 3` localStorage partitions (`E` on Title or via Settings) with Load/Clear/Code backup
- **Weekly Challenge Seed (#45)**: Serverless deterministic ISO-week challenge mode with weekly modifier & `+3 SP` reward
- **Ironman Mode (#46)**: 1-life, 0-continue full-clear gauntlet awarding the special `IRON S+` grade
- **Interactive First-Run Tutorial (#47)**: 5-step live bottom-HUD tutorial teaching Move → Attack → Dash → Special → Mount (`Backspace` to skip)
- **Dojo Frame-Data & Hitbox Viewer (`H`) (#48)**: Toggle live green hurtboxes, red/orange attack hitboxes, and Startup/Active/Recovery frame readout in Dojo
- **4 Unlockable Announcer Voice Packs (#49)**: Synthesized *Classic CPS-1*, *Hyper Cyber*, *Dino Roar*, and *Retro 8-Bit* announcer calls selectable in Settings
- **Victory Poses, Idle Animations & Ending Gallery (#50)**: Celebratory stage-clear victory poses, living hero idles, and replayable **Hero Ending Gallery** inside Profile

## v7.0.0 — 2026-12-24 (Ultimate CPS-1 Masterpiece Edition — 50 Improvements)

### Combat Depth (1–10)
- **Block, Timed Parry & Guard-Break Meter (`Q` / `BLK`)**: Hold to guard frontal hits; tap within `0.18s` of impact for a `PERFECT PARRY!!` slow-mo stun & `+22` RAGE; guard depletion triggers `GUARD BREAK!`
- **Back Attack**: Attacking when an enemy stands closely behind you automatically fires a turn-around `BACK STRIKE!`
- **Dash-Cancel & Branching Light/Heavy Combos (`U` / `HVY`)**: Mix Light (`J`) and Heavy (`U`) attacks for distinct finishers, and double-tap dash mid-combo to Dash-Cancel with cyan afterimages
- **Hero-Specific Grab Finishers & Bowling Throws**: Unique grab finishers per hero (*Suplex*, *Piledriver*, *Hurricane Flip*, *Plasma Slam*, *Dino Chomp Toss*) that bowl through enemy lines
- **Ground-Bounce & OTG Pickup**: Heavy slams bounce downed foes (`GROUND BOUNCE!`); press `U` or `Down + J` on downed foes for `OTG PICKUP!` extensions
- **Per-Weapon-Class Finishers**: Distinct combo finishers for Melee (*Cleave/Shockwave*), Guns (*Power Burst*), and Heavy weapons (*Mega Blast / Cryo Nova*), plus new **Cryo Bomb** weapon
- **Elemental Status Effects**: *Burn* (DoT), *Freeze* (ice lock), *Shock* (electro-stun), and *Poison* (toxic DoT) with clear sprite overlays & timers
- **Enemy Super-Armor & Visible Stagger Meter**: Heavy foes & bosses carry a visible cyan Stagger bar under HP that breaks into a stun window
- **Counter-Hit Bonus & Micro Slow-Motion**: Punishing enemy attack windups triggers `1.35× COUNTER-HIT!` bonus damage + micro slow-mo
- **Risky Taunt (`T`)**: Taunting rapidly builds RAGE (`+18/s`) but is cancelable on getting hit

### Enemies & Bosses (11–18)
- **Enemy AI Director**: Coordinates flanking/surrounding, wounded retreats, backup calls, and enemies picking up dropped weapons
- **Rare Golden & Silver Elites**: Shimmering aura variants dropping bonus gold & score
- **Rival Mirror Boss (`boss_rival`)**: Dark mirror version of your currently selected hero with matching silhouette & moveset
- **Boss Desperation Phases**: Every boss enters a final `<35%` HP desperation phase with arena-wide hazards
- **Faction Fights**: Dinosaurs and gang thugs dynamically clash with each other mid-wave, letting players exploit the chaos
- **Summoner & Healer Priority Targets**: New `summoner` (spawns drones/raptors) and `medic` (heals injured allies) enemy classes
- **Shield Phalanx Formation (`phalanx`)**: Heavy frontal shield walls broken from behind, from above, or with launchers/explosives
- **Interactive Boss-Intro Clash QTE**: Mash attacks/tap immediately after boss dialogue for a tug-of-war clash granting `-12%` opening boss HP, `+35` RAGE, and `+1500` score

### Stages & World (19–26)
- **Postgame Stage 6 — Neon Dino Zoo (`boss_apex`)**: Unlocked upon clearing the game, featuring neon bio-cages, dedicated 8th `zoo` BGM track, and Boss *Apex Bio-Rex*
- **Mid-Stage Branching Routes**: Upper vs. Lower route signposts offering alternate enemy packs and bonus loot
- **Destructible Prop Chain Reactions**: Exploding **Gas Pumps**, **Falling Neon Signs**, and **Chain Crates** detonate neighboring hazards
- **Vertical Elevator Fight Section**: Moving industrial lift sequence with scrolling shaft beams in Stage 4
- **Dedicated Raptor Chase Stage (`Stage 3B`)**: Mounted high-speed dino race-fight with obstacles and rival riders
- **Rescuable Fleeing Civilians**: Save panicked NPCs mid-fight for `+1000` score and Life Shards (3 shards = `+1UP`)
- **Gameplay-Affecting Weather**: *Rain* (slippery traction), *Fog* (reduced visibility), and *Heat* (faster RAGE gain)
- **Hidden Secret Route & Secret Boss**: Break Stage 1's **Secret Vault** prop to enter the secret portal and fight **Mecha-Triceratops** (`boss_secret`)

### Heroes & Progression (27–34)
- **Unlockable 5th Hero — KAI (Dino-Tamer)**: Distinct speed/tech moveset and *Raptor Stampede* Super Move
- **Permanent Hero Skill Tree (`js/meta.js`, `K`)**: Spend Skill Points earned per clear on *Vitality*, *Strike Power*, *Rage Flow*, and *Crit & Guard* per hero
- **Charm / Loadout System**: Equip 2 of 8 run-shaping perks (*Viper Fang*, *Turbo Kicks*, *Midas Coin*, *Phoenix Seal*, *Frost Core*, *Venom Edge*, *Iron Bulwark*, *Fury Crest*)
- **Custom Costume Palette Studio**: Customize 5 color channels per hero with 12 swatches, saved locally as the `CUSTOM` skin
- **Hero-Specific Endings & Epilogue Cards**: Personalized victory epilogues for all 5 heroes
- **New Game+ (`NG+`)**: Remixed wave placements, extra elites, tougher bosses, and `+35%` score multiplier
- **32 Expanded Achievements**: 4-page paginated Achievements browser granting Skill Points and unlock rewards
- **12 Collectible Lore Cards & 10-Entry Dino Codex**: Interactive Lore Archive & Dinosaur Encyclopedia accessible from the Title Screen

### Modes & Replay (35–40)
- **Time Attack Mode**: Per-stage speedrun timer with local **Best-Time Ghost** silhouette replay
- **Survival Mutator Draft**: Pick 1 of 3 gameplay mutators between Endless Survival waves
- **Boss Rush EX**: All 6 bosses back-to-back with zero healing, live timer, and final grade
- **Seeded Randomizer Mode**: Deterministic `?seed=XXXXXX` runs with shareable serverless links
- **Photo Mode**: Accessible from Pause — hides HUD, cycles 5 color filters + 3 cinematic frames, and exports clean PNG snapshots
- **KO Instant Replay**: Dramatic slow-motion instant replay cam capturing boss KOs (skippable via `Enter` or tap)

### Audio, Visual Polish, Mobile UX & QA (41–50)
- **Hero Voice Formant Synth & Combo-Reactive Crowd Ambience**: Synthesized hero grunts/shouts plus dynamic crowd cheers scaling with combo count
- **Impact Tuning**: Hitstop and screen-shake scaled per attack weight, plus chromatic super flash respecting the *Reduced Flash* setting
- **Foreground Parallax Silhouettes & Wet-Street Reflections**: Depth foreground lampposts/girders and wet pavement reflection sheen
- **Wave Day-Cycle Palette Shifts**: Subtle sky/lighting transitions as waves progress through each stage
- **Animated Title Screen**: Dynamic Logo Slam intro with a live playable Attract-Mode Fight behind the menu
- **Anti-Stacking Spatial Popups**: Width-aware spatial collision allocator + edge clamping prevents overlapping or clipped combat popups
- **Challenges Hub (`G`)**: Unified screen from Title for Daily Run, Randomizer seeds, Friend Challenges, and Achievement milestones
- **Portrait Mode (`390×844`) Verified & Fixed**: Full-width 16:9 canvas with top rotate prompt and cleanly docked zero-overlap Gamepad Deck below
- **Raptor Mount Reliability**: Overhead `[E/ACT] MOUNT RAPTOR` prompt, live mounted control guide in HUD, reliable dismount, and mounted moves listed in the Move List
- **Performance & QA Instrumentation**: Toggleable live **FPS Counter**, automatic **Low-End Quality Mode** fallback, and multi-viewport QA across Desktop (`1280×720`), Mobile Landscape (`844×390`), and Mobile Portrait (`390×844`) with 0 console errors

## v6.0.0 — 2026-12-23 (Hyper CPS-1 Definitive Edition)

- **Air Juggle & Launcher Uppercut**: Hold `Up + Attack` to launch enemies skyward; midair follow-ups extend airtime with guaranteed-crit `AIR COMBO!` hits
- **Weapon Throw & Durability Bar**: Press `E` or `Down + Attack` while holding any weapon to hurl it for heavy piercing damage, tracked by a live HUD Weapon Durability Bar
- **Hero-Specific Cinematic Super Moves**: At 100% Rage, unleash signature screen-wide Supers: Rook *Meteor Dino Breaker*, Jack *Cadillac Strike*, Hanna *Blade Storm*, and Cyber-Rook *Orbital Plasma Beam*
- **Wall Bounce & Enemy Friendly Fire**: Knocking or throwing enemies into locked screen borders bounces them back for combo extensions; enemy explosions/missiles damage nearby foes
- **Combo Style Rank System (`D → SSS`)**: Live dynamic style meter (`D`, `C`, `B`, `A`, `S`, `SSS`) scaling score up to `2.0x` for varied moves
- **Stage 5 — Volcano Core Lab & 2-Phase Final Boss**: New magma bridge & bio-lab finale with erupting Lava Vents, dedicated 7th `volcano` chiptune track, and 2-phase final boss **Dr. Fessenden** mutating into **Mutant T-Rex Fessenden** at `<45%` HP
- **2nd Bonus Stage — Drone Shooting Gallery**: 20-second infinite-UZI target gallery after Stage 3 (15+ drones destroyed earns `+1UP`)
- **3 New Enemies & 3 New Weapons**: Added **Ptero Swooper**, **Grenadier** (kickable grenades!), and **Ankylosaurus Tank** (blocks Jump Kicks), plus **Katana**, **Shock Taser** (2.2s electro-stun), and **Flamethrower** (piercing flame cone)
- **Environmental Traps & Mid-Boss Ambushes**: Stage 3 **Subway Low Tunnel** overhead warning, Stage 4 **Quicksand Mud** slow pools, Stage 5 **Lava Geyser Vents**, and mid-stage mini-boss ambushes
- **Full-Body 16-Bit Pixel-Art Sprites**: Cached offscreen pixel-art torso grids (`TORSO_JACKET`, `TORSO_ARMOR`, `TORSO_LABCOAT`) plus custom sprites for all new enemies, weapons, and cinematic Super VFX
- **Story Intro Cutscene, World Route Map & Boss Enrage**: 3-panel comic Story Intro, 7-node Operation Route Map, offscreen `< ! / ! >` danger indicators, `CRIT!` popups, and Boss Enraged Cut-In banners with dynamic `1.16x` music tempo boost
- **Arcade Jukebox (`U`), Unlockable Skins (`V`), Daily Run & Training Dojo**: 7-track + 12-SFX Sound Test room, unlockable hero palettes (`CLASSIC`, `CYBER NEON`, `GOLD LEGEND`), deterministic UTC Daily Challenge mode, and Training Dojo with infinite HP, live Combo Damage tracker, and `1`/`2`/`3` spawn hotkeys
- **Stage Grade Report (`S/A/B/C`), Career Stats (`I`) & Settings (`O`)**: End-of-stage Grade Seals, persistent Lifetime Career Stats screen, and Settings Menu (Touch Size 80–130%, Touch Opacity 45–100%, Screen Shake, Reduced Flash, Auto-Combo Hold, Desktop Key Remapping)

## v5.0.0 — 2026-12-23 (Legendary Arcade Edition)

- **16-Bit Pixel-Art Sprite & VFX Engine (`js/sprites.js`)**: Dedicated offscreen-cached pixel-art sprite rasterizer for fighters, helmets, caps, mohawks, and dinosaur skulls, plus **Comic Melee Slash Arcs**, **Ground Impact Cracks**, **Boss Shockwaves**, and **Missile Reticles**
- **Interactive Pause Menu, Move List & 8 Arcade Medals**: Full 5-button Pause Menu (`RESUME / RESTART / MOVE LIST / MEDALS / MAIN MENU`), in-game **Combat Move List**, and **8 Unlockable Arcade Medals** persisted locally with live animated unlock toasts
- **Serverless Friend Challenge Links (`?challenge=NAME-SCORE`)**: One-click **COPY CHALLENGE LINK** on Game Over & Victory; challengers see a live target banner on Title & HUD and earn a `+2000` celebration bonus on beating the score
- **Boss K.O. Slow-Mo Finisher & Perfect Dodge Counter**: Dramatic red/gold radial `K.O.!!` slow-motion burst on every boss defeat, plus cyan slow-mo **Perfect Dodge** (`E` or dash) granting `+18` Rage and `+350` score
- **Mountable Friendly Raptor**: Ride saddled friendly raptors across Stages 1, 3, 4, and Endless Wave 3+ for 1.32× speed, wide bites, free 360° Tail Whip specials, and 3-hit damage absorption
- **Riot Shield Enforcer (`AEGIS`) & Unique Boss Patterns**: New frontal-blocking Riot Shield enemy plus signature boss attacks (*Vice*: Shockwave Jump Slam, *Iron Conductor*: Rooftop Leap Flare Ambush, *Rex-Mech Alpha*: Sky Missile Barrage with ground targeting reticles)
- **Stage 2 Jurassic Highway Upgrades**: Added **Highway Jump Ramps**, floating aerial **Golden Nitro Rings (`+1000`)**, and a giant **Chasing Highway T-Rex** stalking behind the 1953 Cadillac

## v4.0.0 — 2026-12-22 (Ultimate Arcade Edition)

- **Game Modes & Difficulties**: Added **EASY / ARCADE / MANIAC** difficulties, **BOSS RUSH** timed 3-boss gauntlet, and **ENDLESS SURVIVAL** wave arena on Character Select
- **4th Secret Unlockable Hero (`CYBER-ROOK`)**: Unlocks automatically upon clearing the game or reaching `15,000` points, with `PLASMA NOVA` special and max stats
- **RAGE / OVERDRIVE Mode**: Combo hits fill the `RAGE` bar; activate at 100% (`E` or `SPEC`) for 8 seconds of fire aura, 1.75× attack damage, 1.25× speed, and zero-HP-cost specials
- **Friendly Triceratops Stampede**: Smash locked **Dino Cages** across stages to summon a charging Triceratops that bowls down every enemy on screen
- **Lift & Throw Props**: Press `E` (or hold `Up + Hit`) beside wooden crates or oil barrels to lift them overhead and hurl them into enemies
- **Between-Stage Gold Garage Mini-Shop**: Spend Gold earned from enemies and treasures on Full BBQ Heal, +18% Attack Power, Bazooka Pack, or +1 Extra Life
- **Dynamic Weather**: Stage 1 smoothly transitions from golden sunset to neon midnight with glowing streetlamp cones; Stage 4 features storm lightning bolts and booming thunder
- **Arcade Attract Mode & Shareable PNG Scorecard**: Idle title screen cycles through Hall of Fame and Wanted Boss Gallery; Game Over & Victory include one-click **Download Scorecard** PNG export + cloud-ready Top-10 leaderboard client

## v3.0.0 — 2026-12-22 (Arcade Deluxe Edition)

- **Visual & Sprite Upgrade**: Dark pixel outlines, jacket/muscle shading, sneaker highlights, battle/hurt facial expressions, and enhanced dinosaur & boss art
- **Boss Intro Dialogues**: Comic-style portrait & punchy quote cutscenes before every boss (*Vice The Butcher*, *War Rig Mk-IV*, *Iron Conductor*, *Rex-Mech Alpha*)
- **New Iconic Weapons**: **UZI SMG** (rapid fire, 18 rounds) and **Bazooka** (smoke-trailing explosive rockets, 4 rounds)
- **Interactive Street Props**: Destructible **Parked Cars**, **Fire Hydrants** (erupt into pressurized water geysers that knock back enemies), and **Flaming TNT Barrels** (AoE blast)
- **Bonus Stage — "SMASH THE CAR!"**: Classic 30-second car-wrecking bonus round with 4 progressive car damage states, time bonus, and **+1 Extra Life** reward
- **New Stage 3 — "SUBWAY EXPRESS"**: High-speed midnight rooftop moving train battle with racing skyline, signal lamps, AC vents, coupler gaps, and Boss **Iron Conductor**
- **Arcade Hall of Fame (`3-Letter Initials`)**: Classic `AAA` initials entry (keyboard + mobile tap) with persistent Top-5 leaderboard
- **6 Rich Stage-Specific Music Tracks + BGM/SFX Volume Controls**: Dedicated *Street*, *Bonus*, *Highway*, *Subway Train*, *Tribal Jungle*, and *Boss* chiptune/FM tracks with separate persistent **BGM & SFX** volume sliders on both desktop and mobile

## v2.1.0 — 2026-12-22

- Full mobile landscape & multi-touch arcade controller upgrade:
  - `100dvh` + `visualViewport` + notch safe-area (`env(safe-area-inset-*)`) layout with pull-to-refresh prevention
  - Portrait **GO LANDSCAPE** launcher (fullscreen + `screen.orientation.lock('landscape')` where supported) and a dedicated docked portrait **Arcade Gamepad Deck** below the 16:9 screen
  - True multi-touch `pointerId` capture on every control with subtle haptic feedback
  - 8-way analog virtual thumbstick with outer-rim sprint glow + 4-button Capcom action cluster (**`HIT`** with hold-to-combo, **`JUMP`**, one-tap **`DASH`** Blitz Kick / Turbo Ram, **`SPEC`**)
  - Menu-aware overlay (auto-hides combat buttons on Title & Character Select screens)
  - Compact top-right mobile utility pills (`SFX`, `FULL`, `II`) stacked in the landscape margin plus a manual `TOUCH: AUTO/ON/OFF` toggle

## v2.0.0 — 2026-12-21

- Rebuilt into **ROOK: DINO STREETS**, a 2.5D belt-scrolling arcade beat-'em-up inspired by *Cadillacs and Dinosaurs*
- Modular zero-build architecture (`css/style.css`, `js/config.js`, `js/audio.js`, `js/stages.js`, `js/entities.js`, `js/renderer.js`, `js/game.js`) compatible with both `file://` and static web hosting
- **3 playable heroes** with distinct stats, palettes, and desperation specials: **ROOK**, **JACK**, and **HANNA**
- Full 2.5D combat system: 8-way depth movement & Z-sorting, 4-hit melee combo, double-tap dash blitz, jump kick, auto-grab with knee bash and bowling throw, HP-cost special move
- **5 pickable weapons** (Steel Pipe, Combat Knife, Magnum .44, Riot Shotgun, Dynamite) plus breakable barrels/crates dropping Roast BBQ, Burger, Cola, and gold treasure
- **3 full arcade stages**:
  - Stage 1: *City in the Sea* (Downtown Neon Streets + Boss *Vice The Butcher*)
  - Stage 2: *Jurassic Highway* (1953 Turbo Cadillac driving & ramming stage + Boss *War Rig Mk-IV*)
  - Stage 3: *Swamp Citadel* (Prehistoric Ruins & Bio-Lab + Final Boss *Rex-Mech Alpha*)
- Starting Stage selector on Character Select screen
- Multi-track WebAudio arcade music (*Street*, *Highway*, *Boss*) and synthesized combat/dino SFX
- Authentic arcade HUD: real 3 Lives + 2 Continues system, live enemy HP bar on hit, combo counter, flashing `GO →` wave indicator
- Keyboard, Gamepad API, and mobile virtual thumbstick controls; auto-pause on tab blur/visibility change; persistent CRT & mute preferences
- Updated `README.md`, `docs/CONTROLS.md`, and `assets/banner.svg` to match all controls and features 1:1

## v1.1.0 — 2026-12-20

- Rich README with banner art, feature table and control reference
- Added `docs/CONTROLS.md`, `CHANGELOG.md` and MIT `LICENSE`

## v1.0.0 — 2026-12-19

- First public release: the complete game in a single `index.html`
- 4-layer parallax dusk-to-night city, particles, screen shake, hit-stop, CRT toggle
- 5 enemy types plus boss gunship, ×8 combo, adrenaline slow-mo
- Pickups (spread / rapid / shield / +30 HP), sector progression
- Keyboard + touch controls, fullscreen, pause
- WebAudio 150 BPM chiptune + SFX, local hi-score
- Mobile hardening: guarded `localStorage`/audio, portrait letterbox,
  loading + error fallback so the game never blank-screens on phones
