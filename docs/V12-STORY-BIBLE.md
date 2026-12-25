# ROOK v12 Story Bible — The Uncollared Future

## Creative direction
The campaign remains an eight-chapter, 28-mission single-player story. The central question changes from “can the crew stop Fessenden?” to “what do they owe a city after they save it?” Every hero has a different answer:

- **Rook:** learns that protecting a block means trusting its people, not carrying every burden alone.
- **Jack:** confronts the fear that the garage and Cadillac are the only family he can keep safe.
- **Hanna:** moves from rescuing individual animals to building a lasting sanctuary.
- **Cyber-Rook:** stops treating identity as a prediction problem and makes a choice without a model.
- **Kai:** learns that a pack can be chosen, rebuilt and allowed to grow beyond its keeper.

## Villain escalation
- **Vice** is not the mastermind: he is a neighborhood enforcer who knows exactly which families the Syndicate displaced.
- **Iron Conductor** is a logistics zealot who treats living cargo as inventory.
- **King Rex** is a political operator who sells fear as protection.
- **Dr. Fessenden** is revealed as a failed caretaker who turned grief into a justification for control.
- **Omega Dino-Titan** is a prison built around a living creature, not a monster that deserves execution.
- **The Archive** is the final twist: an automated system preserving Fessenden’s ideology after its creator is gone.

## Four new persistent choices
1. **Garage fate:** evacuate neighbors or secure the engine core.
2. **Ghost line:** rescue the eggs or steal the transport manifest.
3. **Floodgate:** save the lower block or the hatchery tunnel.
4. **Future of the collar network:** destroy it or release the research for healing.

The choices are saved through the existing story progress store; v12 stores its ending summary in a separate local key so old v9/v10/v11 saves remain readable.

## Three route endings
- **SANCTUARY:** humane choices dominate; the city and dinosaurs rebuild together.
- **IRON DAWN:** pragmatic choices dominate; the network is destroyed and the city rebuilds behind hard boundaries.
- **SCARRED PEACE:** the crew chooses a mixed path; peace is real but fragile, and the final scene acknowledges what was lost.

## Chapter cliffhangers
Each chapter closes with a reveal that recontextualizes the next mission: the collar signal traces back to the garage; the egg convoy manifest names a hidden buyer; Rex has been bargaining with the lab; the rain carries a second signal; the museum mirror is a memory printer; the floodgate was sabotaged from above; the carrier is already awake; and the Archive begins broadcasting after the Titan falls.

## Presentation
All character portraits, panel motion, parallax, lighting, weather, particles and transitions are generated at runtime with Canvas 2D. No external images, fonts, audio files, cloud calls or build tooling are introduced.
