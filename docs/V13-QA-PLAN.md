# ROOK v13.0.0 — QA Plan and Evidence

## Automated checks

1. node tools/v13-contract-test.mjs parses every v13 runtime module and checks HTML loading, feature integration, save policy, and prohibited service/build references.
2. node tools/smoke-test.mjs starts the static site, launches Chromium, checks runtime identity, all 12 mode entry points, all 28 story nodes, save migration/backup, v13 hub/mastery APIs, all 14 stage loops, mobile portrait/landscape controls, console errors, and cloud endpoint requests.
3. The v13 GitHub Actions workflow uploads desktop-title and mobile portrait/landscape screenshots as a workflow artifact.

## Required device matrix

- Desktop: 1280×720, keyboard and gamepad.
- Mobile portrait: 390×844, touch deck, safe areas and menu navigation.
- Mobile landscape: 844×390, touch deck, arena/build controls and input stability.
- All 14 stage loaders on desktop, mobile portrait, and mobile landscape; all 12 mode startup paths.
- Verify old ROOK8/ROOK9/ROOK10 imports and schema-10 saves remain readable.

## Evidence status

This plan describes automated coverage; it is not a claim that the current PR has already passed it. The final PR report must quote the latest GitHub Actions result and identify any runtime/device checks not exercised. Physical Android hardware, real controller hardware, sustained 60 FPS, and every optional side-objective path require manual validation.

## Known limitation to track

The v13 escort/protection ally is a lightweight mission companion model driven by local stage pressure and objective state; it is not yet a fully animated civilian actor with bespoke navigation and combat reactions. The feature is playable as an objective system, but its presentation is intentionally simpler than the main fighter/enemy actors.
