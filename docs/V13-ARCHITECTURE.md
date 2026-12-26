# ROOK v13.0.0 — Architecture

v13 extends the existing zero-build Canvas/WebAudio game with local-only modules in `js/v13/`. All persistent data uses the active ROOK save slot through `R.store`, under a `rook_v13_` namespace. The legacy save schema remains 10; no legacy keys are rewritten.

## Systems
- Enemy tactics: flanking, cover preference, low-health retreat, feint timing, ranged spacing.
- Boss arenas: local machinery switches, arena traps, summoner interruption and rematch records.
- Sanctuary: rescued species, trust actions, habitat decoration and local rescue requests.
- Safehouse: NPC routine schedules, dialogue journal, district restoration and request board.
- Missions: escort, civilian protection, barricades and ordered objective chains.
- Controls: controller deadzone/sensitivity calibration, dialogue pacing preference and movable supplemental HUD.
- Audio: objective/combat-reactive tempo, throttled left/right threat cues and dialogue ducking.
- Persistence: rolling four-snapshot local autosave ring and read-only three-slot comparison.
- Progression: per-weapon XP contributes to existing weapon-class mastery damage bonuses.

## Constraints
Single-player only. No PWA, online leaderboard, Firebase, Google Cloud, external assets, bundler, native packages, APK or EXE. Swimming, crawlspaces, balance beams and screen-reader systems are not part of v13.
