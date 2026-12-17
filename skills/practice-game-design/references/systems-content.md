# Systems and Content: Audio, AI, Save, Dialogue, Assets

This reference covers the disciplines that support the core loop. Each section
names the design decisions and the smallest thing to verify; engine API recipes
stay in `operate-godot-projects`.

## 1. Audio design

- **Bus layout:** start with Master plus Music, SFX, UI and Voice as needed.
  Route every player to a bus. Keep music and critical cues separate so dialogue
  can duck music without killing it.
- **Volume mapping:** expose linear 0..1 sliders to players but convert to
  decibels for the audio backend; linear amplitude is not perceptually linear.
  Provide mute per bus, persist settings, and avoid sudden jumps between loud
  and quiet cues.
- **Ducking:** lower music/ambience under dialogue or important alerts with a
  smooth attack/release; restore after the cue. Do not leave the duck latched.
- **Repetition:** vary pitch/volume/sample selection for frequently repeated SFX
  (footsteps, hits, pickups) so it does not sound like a machine gun. Limit
  polyphony or add a cooldown for stacked identical cues.
- **Sync:** for rhythm or beat-driven events, read playback position from the
  audio source and quantize/trigger events in a single timing owner; account for
  mix latency and allow offset calibration. Do not infer beat time from frame
  timers.
- **Adaptive music:** map intensity/state (explore, tension, combat, victory) to
  layers or transitions with musically safe crossfades and a short
  lock/hysteresis so states do not flap. Verify transitions in motion and with
  loops enabled on the imported asset.
- **Loops:** looping is an import/asset property, not a setting on the player
  node; verify loop points, gaps at the seam and volume normalization between
  cues.
- **Verify:** check every bus exists and is routed, sliders act on the right
  bus, loop seams are clean, important cues are not masked, and critical audio
  has a visual alternative. Listen during a real run; a file-routing check
  cannot judge mix.

## 2. Game AI

Choose the simplest architecture that answers the behavior question:

| Approach      | Good for                                        | Watch out for                                     |
| ------------- | ----------------------------------------------- | ------------------------------------------------- |
| State machine | Small enemies, UI, simple loops                 | State explosion; tangled transitions              |
| Behavior tree | Composable behaviors, priorities, patrol/combat | Debug visibility; over-generic trees              |
| Utility AI    | Many competing considerations, emergent choices | Tuning curves become opaque; debug readout needed |
| GOAP/planner  | Multi-step goals with preconditions             | Search cost; hard-to-explain failures             |

Design the agent around observable states and perception:

- **Perception:** define what the agent can see/hear/know (range, vision cone,
  line of sight, last-known position, memory decay). Do not let agents react
  through walls or to invisible information; telegraph intent and reaction time.
- **Steering/movement:** keep local avoidance simple and predictable; avoid
  agents jittering against each other or pushing the player through geometry.
  Test crowded cases.
- **Navigation:** use pathfinding for routes, steering for local motion; handle
  unreachable targets, dynamic blockers and partial paths. Check that enemies do
  not stall at corners, doorways or spawning positions.
- **Fairness:** show attack windups, vary behavior in readable patterns, give
  the player a counter or retreat window, and scale intensity by encounter
  context rather than only raising health or damage.
- **Verify:** instrument state/transition and debug paths; test the unhappy
  paths (target dies, path blocked, player leaves range, pause, save/load
  mid-state).

## 3. Save systems

Treat a save as **plain data**, never a dump of live node graphs or engine
object references.

```text
{ version: 3, slot: 1, saved_at: "...", checksum: "...",
  data: { profile: {...}, progress: {...}, world: {...} } }
```

- **Slots and autosave:** decide manual slots vs autosave vs both; make it clear
  when saving happens and which state will load. Autosave must not interrupt
  play with a hitch; quicksave/continue should restore the moment the player
  expects.
- **Atomic writes:** write to a temporary file, flush, then replace the target;
  keep the previous file as a backup where corruption matters. Never truncate
  the live save in place. Handle disk full, permissions and missing directories.
- **Versioning and migration:** include a schema version; on load, validate
  fields, run ordered migrations from old versions, and fill defaults for
  additive fields. Never silently discard unknown future-version data; show a
  clear error or fall back to the backup. Do not load incompatible data as if it
  were current.
- **State coverage:** list what persists (progress, inventory, stats, settings,
  world flags) and what resets (volatile animation, pending input). Save between
  meaningful beats; avoid saving mid-transition or while an object is
  half-initialized.
- **Corruption:** a corrupt, truncated, missing or wrong-slot file must not
  crash the game; recover from backup or offer a clear restart. Do not show
  success after a failed write.
- **Verify:** round-trip test (write -> load -> compare), test an old version
  fixture through migrations, interrupt a write, corrupt the file, fill the disk
  where possible, and reload in a packaged build, not only the editor.

## 4. Dialogue systems

- **Model dialogue as data, not hardcoded branches:** nodes/lines with stable
  IDs, speakers, text keys, choices with conditions and effects. Separate
  structure from presentation and from localization strings.
- **State and conditions:** track variables/flags explicitly (met/missed, quest
  stage, affinity, knowledge). Show why a line or option is available when it
  matters, and prevent contradictory or simultaneous quest states. Do not let a
  condition silently fail into a dead end.
- **Flow:** every conversation has an exit and handles interruption (player
  leaves, combat, load, quit). Show the current speaker and line history where
  useful; do not lose an unread important line on advance.
- **Barks and repetition:** short in-world lines need cooldowns, context and
  variation; do not spam the same line on every trigger. Keep barks non-blocking
  unless they intentionally take control.
- **Localization:** use stable string keys and context notes, support
  right-to-left and text expansion, and keep speaker names/portraits separate
  from text. Avoid concatenating translated sentence fragments.
- **Tools:** a graph editor or Ink/Yarn-style runtime can help authoring, but
  the design must define which side owns variables/state and how dialogue
  triggers gameplay effects. Do not split the same state between script files
  and engine nodes without one authority.
- **Verify:** walk every branch, check dead ends and unreachable lines, test
  save/load mid-quest, missing keys, long text, RTL and rapid advance.

## 5. Assets, art direction and visuals

- **Art brief before bulk production:** capture the look in reference images and
  a short written brief: mood, palette, shape language, silhouette rules, scale,
  lighting direction, material rules and forbidden clichés. Translate mood words
  (cozy, tense, ancient) into concrete lighting, material, color and composition
  choices, then verify in motion in the engine. The editor preview is not the
  runtime look.
- **Style guide and manifest:** define sprite/tile sizes, pixel density, pivot
  and origin conventions, outline/shading rules, palette limits, naming and
  folder structure. Keep an asset manifest with source, license, author and
  intended use.
- **Provenance and licensing:** record where each external asset came from and
  its license/permission; keep receipts for purchased or commissioned work.
  Follow the platform's disclosure rules for generated assets where they apply,
  and do not claim ownership you do not have. This is a checklist, not legal
  advice; escalate unclear licenses.
- **Readability first:** background, gameplay and UI must separate by value and
  silhouette before detail. Check the game at target resolution in motion, with
  particles and effects active; a still render hides clutter. Avoid detail that
  flickers, shimmers or makes collision boundaries unclear.
- **Asset QA:** check transparency edges, compression artifacts, consistent
  scale, animation alignment, pivots and missing frames; preview sprites at
  gameplay size, not zoomed-in. Keep source files (Aseprite, Blender, etc.)
  under version control or in a declared location; export the runtime formats.
- **Generated imagery:** review for artifacts, text/logo leakage, anatomical or
  perspective errors, style consistency and rights; keep prompts/provenance
  where required. Review every asset at runtime size.

## 6. Performance and profiling

- **Measure before optimizing:** decide the target frame rate and platform, then
  break the frame budget into CPU and GPU time and measure with engine profilers
  or timestamps. Do not optimize from intuition; identify the actual busiest
  frame.
- **Find the bottleneck:** CPU game logic (scripts, physics, AI, UI,
  allocations) vs GPU (fill rate, overdraw, shaders, particles, lights,
  post-processing) vs memory/load. Test the busiest scene and the target device
  class, not only a simple test map.
- **Reduce per-frame cost:** pool frequently spawned objects, cut per-frame
  allocations that cause garbage collection spikes, batch/instance repeated
  geometry, reduce draw calls and state changes, avoid rebuilding strings/UI
  every frame, and keep expensive work off the hot path or amortized over
  frames.
- **Scale the right knob:** prefer reducing count/overdraw/light count and
  render resolution before micro-optimizing. Provide quality settings that
  actually reduce cost and default sensibly per platform.
- **Verify:** capture frame-time percentiles (not only average FPS), test on the
  lowest supported device, check load time and memory, and confirm a change
  moves the measurement. Do not ship a performance claim from a headless test.

## 7. Procedural generation and randomness

- Seed every procedural or random system with a visible/reproducible seed, store
  the seed with saves/replays, and separate deterministic generation from
  runtime randomness. Use a documented RNG instance per system so unrelated
  systems do not disturb each other's sequence.
- Validate generated output: run many seeds and assert invariants (connected
  path, reachable exit, generation time bound, no impossible spawn). A generator
  is not done until it passes invariants across a seed sweep and can fail
  gracefully rather than hang.
- Prefer authored constraints and landmarks over pure noise; generation should
  support the level-design pacing and teaching goals, not replace them. Let
  players understand what is random and what is fair.
