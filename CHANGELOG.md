# Changelog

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
