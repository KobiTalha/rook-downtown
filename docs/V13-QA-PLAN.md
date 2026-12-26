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

A static contract pass is not a substitute for these runtime checks.
