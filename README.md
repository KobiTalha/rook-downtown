<div align="center">

![ROOK: DINO STREETS](assets/banner.svg)

# ROOK: DINO STREETS — Story & Titan Edition (v9.0.0)

**A 16-bit 2.5D belt-scrolling arcade beat-'em-up inspired by *Cadillacs and Dinosaurs*.**
Single-player only. Zero build step. Zero dependencies. Pure HTML5 Canvas 2D + WebAudio — play directly on desktop or mobile in your browser!

[![Play Live](https://img.shields.io/badge/PLAY%20LIVE-GitHub%20Pages-brightgreen?style=for-the-badge)](https://kobitalha.github.io/rook-downtown/)
![Zero dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![Architecture](https://img.shields.io/badge/engine-2.5D%20Canvas%20%2B%20WebAudio-orange)
![Controls](https://img.shields.io/badge/controls-keyboard%20%2B%20mobile%20touch%20%2B%20gamepad-purple)

</div>

---

## Play

Play online directly at **[https://kobitalha.github.io/rook-downtown/](https://kobitalha.github.io/rook-downtown/)** — or run locally with zero install:

```bash
git clone https://github.com/KobiTalha/rook-downtown.git
cd rook-downtown
python3 -m http.server 8000
# open http://localhost:8000
```

---

## Features (v9.0.0 Story & Titan Edition)

| Area | Highlights |
|---|---|
| **Headline: Full STORY MODE** | **4-Chapter Villain Campaign** (*Dr. Fessenden & King Rex Arc*) across **14 World Map Nodes** (Stages 1–12 + Baby Dino Rescue Bonus + Stage 13 Orbital Carrier), skippable **Chapter Intro** & **Pre/Post-Boss Comic Cutscenes**, **Interactive World Map Progression** persisted per save slot, and **5 Hero-Specific Story Intros + Epilogue Endings** replayable anytime from the **Ending Gallery** — while Free Stage Select remains available outside Story Mode |
| **v9 Fixes & Zero-Overlap Polish** | **Strict UI Overlap Final Fix** (bottom-center Medal Toasts, compact 3-part Titan HP bars, right-aligned Combo/Style, 3 center-corridor popup lanes — verified via live screenshot QA), **Zero Label Truncation (`ptextFit`)**, **Garage Shop `Enter` Fix** (`Enter` purchases items, only leaves on `NEXT STAGE >` or `Esc`), **Playable Mobile Portrait (`390×844`)** with docked 2-row gamepad deck, and **Auto Performance Mode** scaling particle budgets dynamically on FPS drops |
| **Expanded Single-Player Combat** | **Directional Command Normals** (`Fwd+Heavy` Armored Tackle, `Down+Heavy` Sweep Knockdown, `Midair Down+Atk` Divekick), **Single-Player AI Striker Assist (`B` / `STRK`)** summoning an inactive hero on cooldown (100% AI, no co-op), **Wake-Up Tech Roll & Reversal Uppercut**, **Weapon Disarm & Shield Shatter** (broken shields become throwable!), **Elemental Weapon Infusion** (*Fire / Cryo / Volt / Venom* cores at Garage Shop & Shop Van), and **Danger Zone Comeback (`<20%` HP)** with heartbeat audio, red edge glow, `+15%` crit, and faster guard regen |
| **Multi-Part Titan, Mounts & Encounters** | **Screen-Spanning Multi-Part Boss: Omega Dino-Titan** (*Left Claw*, *Right Cannon*, *Core Reactor* with independent HP bars & destruction), **Nemesis Bounty System** (enemies that KO you return promoted in later stages with a gold bounty), **2 New Dino Mounts** (**Armored Stegosaurus** tail-spike tank & **Acid Dilophosaurus** ranged spitter), **Enemy Team-Up Synergy Combos** (*Brute hurls Bomber Dino*, *Medic buffs Shield Phalanx*), and **20-Second Bounty Hunter Assassin Ambush** (beat in 20s for a guaranteed Mythic weapon!) |
| **14 Stages, 12 Modes & Presentation** | **Roguelike Dino Tower** (10 floors of branching *Combat / Elite / Treasure / Trap / Mystery / Rest / Boss* rooms), **Stage 13: Orbital Dino Carrier** (Low-G jump pads, cycling laser grids & new `orbital` BGM), **Bonus Stage: Baby Dino Stampede Rescue** (`+1UP` & gold), **New Game+ Hard Remix**, **Hyper Turbo `1.5×` Mutator**, **Sprite Juice** (motion smear arcs, brass shell casings, ground scorch decals, cloth bandana motion), **Dynamic Camera Micro-Zoom** (toggleable), **Adaptive Multi-Layer WebAudio Music**, and **3 Switchable Shader Presets** (`CPS-2 Crisp`, `CRT`, `Synthwave Neon`) |
| **Mobile Pro Controls & Meta** | **Drag-and-Drop Mobile Touch Layout Editor** saved per profile/slot, **Mobile `ACT`, `STN` & `STRK` Smart Buttons** (`>=44×44px`) so every desktop move works on touch, **Toggleable 1-Line First-Encounter Tactical Tips**, **Run History Log** (last 10 runs: Hero, Mode, Score, Grade, Time), **48 Achievements**, **18/18 Dino Codex**, **3 Save Slots**, and **`ROOK9` Save Code Export/Import** |

---

## Controls

| Action | Keyboard (Remappable in Settings) | Mobile Touch | Gamepad |
|---|---|---|---|
| Move (8-way) / Steer Cadillac / Mounts | `WASD` or Arrow Keys | 8-Way Thumbstick (rim = sprint) | Left Stick / D-Pad |
| Light Attack / Pick Up / Divekick (`Air ↓+J`) | `J`, `Z`, or `X` (hold = auto-combo) | `HIT` button (tap or hold!) | `X` / `B` |
| Heavy / Charge / Tackle (`→+U`) / Sweep (`↓+U`) | `U` (tap Heavy · hold Charge · `→+U` Tackle · `↓+U` Sweep) | `HVY` button (tap or hold!) | `RB` |
| Block / Timed Parry & Projectile Reflect | Hold/Tap `Q` | `BLK` button | `LB` |
| Jump / Hero Double Jump / Tech Roll | `Space` or `K` (tap on knockdown = Tech Roll!) | `JUMP` button | `A` |
| Dash / Air Dash / Dash-Cancel | `Shift` or double-tap `←`/`→` | `DASH` button | `RB` / Stick rim |
| Special / EX Special / Combo Breaker | `L` (`U+L` = EX Special; `L` while hit = Breaker) | `SPEC` button | `Y` |
| Single-Player AI Striker Assist | `B` | `STRK` smart button | `RB + LB` / `Select` |
| Stance Switch (Speed ↔ Power) | `V` | `STN` smart button | `L3` |
| Action: Mount / Pull Sign / Shop Van / Execute | `E` | `ACT` smart button | `LT` |
| Lock-On Target Switch | `Tab` | Auto-locks nearest enemy | `R3` |
| Cinematic Super / Overdrive (100% Rage) | `R` | `SPEC` (at 100% Rage) | `RT` |
| Risky Taunt (+RAGE Boost) | `T` | Desktop `T` | `Select` |
| Title Shortcuts & Menus | `P`/`Esc` Pause · `V` Mode Grid · `R` Run History · `G` Challenges · `K` Skills · `N` Profile · `L` Codex · `E` Saves · `H` Moves / Dojo Hitboxes · `O` Settings | `II` pill / Title buttons | `Start` |

Full Story Mode guide, combat move list, v9 mechanics, Titan Boss breakdown, and mobile layout editor details in [docs/CONTROLS.md](docs/CONTROLS.md).

---

## License

[MIT](LICENSE) — play it, fork it, remix it.
