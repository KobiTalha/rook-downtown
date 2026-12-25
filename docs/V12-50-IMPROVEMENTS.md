# ROOK v12 — 50 Improvement Audit

This ledger separates systems already present in v11 from the v12 completion/upgrade work. “Retained + tuned” means the game already had a working foundation; v12 should improve it rather than duplicate it.

| # | Improvement | v11 foundation | v12 treatment |
|---:|---|---|---|
| 1 | Perfect dodge | Existing slow-mo dodge | Momentum telemetry and presentation |
| 2 | Perfect parry | Existing guard/parry | Better reward feedback and timing readability |
| 3 | Air combos | Existing launcher/juggle | Juggle pressure telemetry |
| 4 | Ground bounce | Existing ground bounce/OTG | Retain and tune combo readability |
| 5 | Wall slam | Existing wall bounce | Retain and strengthen impact presentation |
| 6 | Directional finishers | Existing command normals | Retain and expose route feedback |
| 7 | Environmental combat | Existing destructible props | Add lighting/impact polish |
| 8 | Grab escape | Existing grab/tech systems | Preserve mobile/gamepad parity |
| 9 | Momentum meter | No persistent meter | New local runtime momentum signal |
| 10 | Ultimate finisher animations | Existing hero supers | Add cinematic overlays and finisher window telemetry |
| 11 | Adaptive enemy AI | Fixed archetype logic | New pressure director signal |
| 12 | Enemy team tactics | Existing commander/team-up logic | Squad morale signal |
| 13 | Elite variants | Existing gold/silver elites | Retain |
| 14 | Rival system | Existing Nemesis/mirror boss | Retain and connect to story arc |
| 15 | Morale system | Limited | New squad morale state |
| 16 | Multi-stage bosses | Existing phase/enrage logic | Add v12 phase memory and presentation |
| 17 | Boss weaknesses | Existing armor/stagger/parts | Retain and clarify telegraphs |
| 18 | Boss execution | Existing finishers | Add low-health vulnerability window signal |
| 19 | Boss rematch arena | Existing Dojo boss practice | Retain |
| 20 | Secret final boss | Existing secret boss route | Retain; Archive reveal in story |
| 21 | Destructible environments | Existing props and chain reactions | Retain and add VFX |
| 22 | Dynamic weather | Existing weather variants | Add procedural rain overlays |
| 23 | Day/night | Existing sunset/night palette shifts | Add ambient phase control |
| 24 | Underground areas | Existing sewer/undercity stages | Retain |
| 25 | Stage hazards | Existing traps/lasers/floods | Retain and improve readability |
| 26 | Arcade Classic | Existing Arcade mode | Preserve classic rule set |
| 27 | One-Life mode | Existing Ironman | Retain |
| 28 | Endless survival | Existing Endless mode | Retain |
| 29 | Daily challenge generator | Existing deterministic Daily | Retain local deterministic seed |
| 30 | Boss marathon | Existing Boss Rush / EX | Retain |
| 31 | Skill tree 2.0 | Existing hero skill tree | Retain; weapon evolution data added |
| 32 | Costumes | Existing palette studio | Retain |
| 33 | Weapon evolution | No dedicated evolution ladder | New local weapon XP/level records |
| 34 | Achievement gallery | Existing achievements/gallery | Retain |
| 35 | New Game Plus | Existing NG+ | Retain and regression-test |
| 36 | Improved animations | Existing procedural sprite animation | Add story motion and transition layers |
| 37 | Dynamic camera | Existing camera micro-zoom | Retain |
| 38 | Animated backgrounds | Existing parallax/weather | Add foreground/lighting overlays |
| 39 | Dynamic lighting | Limited | Add procedural light blooms |
| 40 | Cinematic stage intros | Existing story/boss panels | Add panel motion and boss reveal effects |
| 41 | Dynamic music | Existing adaptive WebAudio | Add combat intensity signal |
| 42 | Hero voice lines | Existing synthesized voices | Retain |
| 43 | Improved SFX | Existing synthesized SFX | Retain and tune feedback |
| 44 | Advanced touch controls | Existing full touch deck/editor | Preserve first-class mobile behavior |
| 45 | Vibration profiles | Existing haptics toggle | Add safe profile helper |
| 46 | Practice mode | Existing Dojo and trials | Retain |
| 47 | Local replay/highlights | Existing KO replay | Add local moment bookmarks |
| 48 | Advanced save manager | Existing slots/codes/JSON backups | Keep schema 10; separate v12 story keys |
| 49 | Performance optimization | Existing low-quality mode | Add runtime quality telemetry/scaling |
| 50 | Automated regression suite | Existing smoke test | Add v12 contract checks |

## Hard constraints
Single-player only; no Heaven/Hell; no PWA; no online leaderboard; no Google Cloud/Firebase; no external assets; no build step; no native packages. Existing save data must remain intact.
