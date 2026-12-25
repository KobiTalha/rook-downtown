# ROOK v12 Implementation Notes

- v12 systems are loaded as plain deferred scripts after the existing game bootstrap; no bundler or module loader is required.
- The v12 extension modules wrap the exported update/render functions instead of rewriting the v11 simulation. Each wrapper calls the previous implementation exactly once.
- New story choices are stored through the existing StoryProgress choice API. The ending summary is isolated in `rook_v12_story_ending`, preserving schema 10 and prior save codes.
- Weapon XP, highlight bookmarks and quality telemetry are local-only. No network requests are added.
- Procedural graphics are optional overlays with a high/balanced/low quality tier. Core gameplay rendering remains the source of truth.
- The existing 8 chapters and 28 mission nodes are not removed or reordered.
