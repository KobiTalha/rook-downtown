# ROOK v12 Procedural Graphics Direction

## Target look
A richer 16-bit arcade frame: deeper city silhouettes, layered foreground movement, saturated neon signs, local pools of light, stronger contact shadows, wet-road highlights, readable hit flashes and restrained bloom. Story panels should feel like animated comic pages rather than static cards.

## Canvas-only techniques
- Parallax layers move at distinct camera ratios; foreground elements move faster than skyline layers.
- Radial gradients create street lamps, reactor glows, muzzle flashes and boss-core light.
- Screen-space particles use bounded counts and deterministic positions.
- Rain uses short line segments with quality-tier caps; fog uses low-alpha gradients.
- Cutscene portraits receive small drift, breathing scale and rim-light pulses.
- Boss entrances use a brief reveal flash, silhouette hold and controlled shake.
- Victory/defeat screens use restrained color washes and route-specific end cards.

## Performance policy
- High: up to 42 rain streaks and full glow passes.
- Balanced: 20 streaks, fewer ambient lights and no expensive repeated gradients.
- Low: disable optional ambience while keeping gameplay, HUD and combat feedback intact.
- The quality tier is selected from viewport class and a rolling frame-rate sample; no gameplay timing or collision code is scaled by the renderer.

## Accessibility
Respect reduced-flash settings; never strobe. Keep telegraphs high contrast, avoid relying on hue alone, and retain colorblind indicators. Effects must not cover touch controls or obscure mission prompts.
