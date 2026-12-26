# ROOK v13 QA Plan

## Automated contracts
- Verify v13 module presence and JavaScript syntax.
- Verify all v13 scripts load after the v12 foundation.
- Verify 14-stage and 28-mission v12 contracts remain unchanged.
- Verify save schema remains 10 and new keys are slot-prefixed/local.
- Verify no PWA metadata, remote asset dependency, Firebase or Google Cloud calls.
- Verify enemy, boss, sanctuary, safehouse, mission, controls, audio, persistence and weapon-upgrade APIs.

## Browser/device checks still required
- Desktop Chromium: title, each mode, all 14 stage loaders, boss encounters, story, hub, controller calibration, saves and console/network errors.
- Mobile portrait and landscape: touch controls, hub layout, scrolling, HUD drag, safe-area and performance.
- Full gameplay checks: escort completion, civilian protection failure/success, barricade interaction, enemy cover/retreat/feint behavior, boss machinery/traps and autosave restore.

## Completed automated browser run

GitHub Actions run [51928561477](https://github.com/KobiTalha/rook-downtown/actions/runs/51928561477) passed on the v13 branch head:
- Desktop Chromium viewport: 1280×720.
- Mobile Chromium emulation: 390×844 portrait and 844×390 landscape.
- All 14 stage loaders started with a player and ran through the smoke window.
- City Hub tabs and local system interactions exercised, including sanctuary trust, NPC conversation, escort setup, barricade placement, autosave snapshot and weapon XP damage progression (melee multiplier rose from 1.00× to 1.24× in the isolated test profile).
- Browser console/page errors: 0; external HTTP(S) requests: 0.
- Screenshots: [CI artifact](https://github.com/KobiTalha/rook-downtown/actions/runs/51928561477/artifacts/17903349623).

Physical Android/iOS hardware, long-session playthroughs, all individual boss patterns, and the full set of 28 story paths remain unverified. A passing stage-loader smoke test does not prove every encounter balance or path is bug-free.
