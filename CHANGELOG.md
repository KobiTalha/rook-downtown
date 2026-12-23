# Changelog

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
