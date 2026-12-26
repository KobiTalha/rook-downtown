# ROOK v13.0.0 — Implementation Notes

## Scope

v13 adds a local-only downtown progression layer and improves existing combat systems without replacing the v10/v11/v12 foundations.

- Tactical enemy AI: distributed flank lanes, destructible-cover seeking, deliberate low-health disengagement, readable feints, and ranged spacing.
- Boss arenas: nearby arena-device activation, environmental damage/stagger, summon interruption, and local boss rematch records.
- Sanctuary: rescued dinosaur trust/care, habitat themes, decoration, rescue requests, and local scrap.
- Safehouse: resident routines/conversations, district restoration, garage and neighborhood progression, and a request board.
- Mission layer: escort/protection objective chains, deployable barricades, and mission rewards.
- Settings/UI: draggable HUD offset, controller deadzone/sensitivity, dialogue pacing, save-slot comparison and snapshot recovery.
- Audio: objective-sensitive tempo, left/right threat panning, and dialogue music ducking.
- Mastery: v12 weapon XP is migrated into v13 local mastery and now contributes up to +25% damage at weapon level 5.

## Save compatibility

- SaveManager.SCHEMA_VER remains **10**; no existing save payload is destructively rewritten.
- New v13 systems use independent local keys: rook_v13_state, rook_v13_sanctuary, rook_v13_safehouse, rook_v13_mission_stats, rook_v13_weapon_mastery, rook_v13_boss_records, rook_v13_hero_stats, rook_v13_rolling_saves, and rook_v13_hud_offset.
- The first weapon-mastery read seeds the v13 mastery key from v12 rook_v12_mastery.weapons; subsequent v13 awards are stored separately.
- Rolling snapshots are capped at 18 previous values and restricted to selected profile keys. Slot comparison reads local browser storage only.

## Controls

- H from Title or the V13 HUB desktop/mobile button opens the local hub.
- M deploys a barricade during gameplay; mobile has BLD.
- N activates a nearby arena device or interrupts a nearby summoner; mobile has ARENA.
- [ / ] adjust story dialogue reveal speed.
- HUD position can be adjusted by dragging the preview or using arrow controls in the hub.

## Architecture and policy

Plain deferred browser scripts; no imports, bundler, external assets, service worker, native package, cloud service, remote leaderboard, or network telemetry. All profile data stays in local browser storage. The game remains single-player and mobile-first.
