# ROOK — DOWNTOWN

A retro 16-bit side-scrolling action game that runs in a single HTML file.
No build step, no dependencies — open `index.html` in any modern browser and play.

## Features

- 4-layer parallax neon dusk city that grades into night
- Particles, screen shake, hit-stop, and a CRT toggle
- 5 enemy types (drone, crow, ground robot/turret, helicopter) plus a boss gunship every ~5,000 points
- Combo multiplier up to ×8 and adrenaline slow-mo
- Weapon pickups: spread, rapid, shield, +30 HP
- Sector progression with heals
- Keyboard and mobile touch controls, fullscreen, pause
- WebAudio 150 BPM chiptune soundtrack and SFX, with mute
- Local hi-score (persists on hosted origins)

## Controls

- Move / jump / shoot: keyboard (see in-game help) or on-screen touch buttons
- Fullscreen and pause from the HUD controls

## Run it

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```
