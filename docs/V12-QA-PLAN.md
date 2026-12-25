# ROOK v12 QA Plan

## Desktop
- Chromium at 1280×720 and 1920×1080.
- Load title, character select, Story Map, chapter intro, dialogue, choices, archive, all 14 stages, all modes, victory and defeat.
- Verify no console/page errors and no failed local asset requests.
- Confirm 60 FPS target on desktop; report measured frame rate, not a promise.

## Mobile
- Chromium emulation at 390×844 portrait and 844×390 landscape; then real Android device.
- Verify joystick movement/reset, all touch buttons, safe-area placement, pause/resume, dialogue tap, story-choice tap, and touch layout editor.
- Confirm quality tier drops optional effects before gameplay responsiveness.

## Save compatibility
- Test a clean profile.
- Test v9.1/v10/v11 story progress migration and ROOK8/ROOK9/ROOK10 imports.
- Confirm existing save slots, achievements, skills, mastery, settings and run history survive.
- Confirm v12 ending summary uses a separate local key and never overwrites old fields.

## Honest release gate
Do not merge until desktop and mobile runtime checks, all 28 story nodes, all 14 stage loaders, save migration, no console errors, and performance sampling are actually run. Report unverified items explicitly. Include one known flaw in the PR summary.
