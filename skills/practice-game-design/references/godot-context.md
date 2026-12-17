# Godot 4.x Design-to-Engine Context

This is the thin bridge from design decisions to Godot 4.x concepts and a
truthful verification step. It is **not** an API manual. For concrete recipes,
project setup, CI, export presets, security and Godot-specific gotchas, use the
`operate-godot-projects` skill and its matching reference (its intent table
routes movement, UI, audio, physics, animations, scenes, resources, signals and
testing). Use `practice-game-design` for what the game should do and feel like;
use `operate-godot-projects` for the engine work.

## 1. Read the project version before advising

- Open `project.godot` and read `config/features` (for example `4.x`), the main
  scene, `[autoload]`, `[input]`, display/stretch settings, renderer method,
  physics engine and any GDScript warning entries. Do not assume the latest
  release; an older project stays on its own version unless migration is asked
  for.
- Godot **4.x** is the supported context here. Do not mix Godot 3.x advice; if
  the project is 3.x, say the guidance does not apply.
- A warning configured as an error can fail parsing; a setting can change
  behavior (for example physics engine or renderer). The project file wins over
  generic examples. If a setting is absent, check the default for that version
  in the official docs rather than guessing.
- No Godot binary or scene file available? You may still discuss design mapping;
  label engine behavior as unverified and ask the user to run the check.

## 2. Mental model

| Concept                   | What it is                                     | Use it for                                   |
| ------------------------- | ---------------------------------------------- | -------------------------------------------- |
| Scene (`.tscn`)           | Reusable node tree saved as text               | Player, enemy, UI screen, level chunk        |
| Node                      | One object in the tree with a focused job      | Compose small scenes; avoid mega-scenes      |
| Script (`.gd`)            | Behavior attached to a node or resource        | State, rules, presentation                   |
| Resource (`.tres`/`.res`) | Data object shared by path                     | Items, stats, dialogue, lookups              |
| Signal                    | Typed "something happened" event               | Decouple child emitter from parent/listeners |
| Group                     | Named membership for broadcast                 | "Pause all enemies", "save all checkpoints"  |
| Autoload                  | Global singleton registered in `project.godot` | Cross-scene services (game state, audio)     |
| `Input` actions           | Named actions from `[input]` settings          | Bind keys/buttons/touch to intent            |
| `Theme`                   | Shared style for Control nodes                 | One style source for menus and HUD           |

Design principles that map well to Godot:

- **Small reusable scenes, composition over inheritance.** A safe pickup knows
  nothing about the player or HUD; it emits a signal and the parent wires it to
  game state.
- **One authority for state.** Keep the owner of a fact in one
  scene/autoload/resource; do not mirror the same state in several nodes without
  a reason.
- **Data-driven where it pays.** Items, enemy stats, tuning tables and dialogue
  are Resources or external data, editable without touching code. Duplicate a
  shared resource before changing it at runtime, otherwise every reference
  changes too.
- **Events up, calls down.** Children emit upward and the parent connects;
  calling a known child directly is a normal method call. Use an autoload event
  bus only for genuinely cross-scene events.
- **Explicit lifecycle.** Use initialization for data, ready for tree-dependent
  setup, physics process for movement/collision, process for visuals/UI. Put
  input reads and physics in the stable physics step; do not mix frame-dependent
  timers into movement rules.
- **Free safely.** Remove nodes with `queue_free()`; guard deferred access with
  validity checks and avoid stale references after scene changes. A signal
  connected after a free is a common source of "previously freed instance"
  errors.

## 3. Design decision -> Godot mapping

| Design decision                                     | Godot concept                                                                                                              | Verification                                                      |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Core player movement / jump / dash                  | `CharacterBody2D`/`3D`; set velocity then move once per physics tick                                                       | Headless landing/movement test; measure jump, stop and collisions |
| Physics objects, hurtboxes, triggers, line of sight | Bodies (`Static`, `Animatable`, `Rigid`, `Character`), `Area`, ray/space queries; layers = identity, masks = what you scan | Headless overlap/ray test; check layers/masks and shape children  |
| Input action, buffer, rebinding                     | Named actions in `project.godot`; edge vs held; device prompts                                                             | Scripted action/timing test; listen on each device                |
| Data-driven items, enemies, tuning                  | `Resource` subclass with typed `@export`; `.tres` files; preload/load                                                      | Headless load/copy test; shared reference mutation check          |
| Decoupled events (pickup, death, wave clear)        | Signals emitted upward, connected by parent; groups for broadcast                                                          | Wiring test that handler fires once; smoke run log                |
| Cross-scene state/service                           | Autoload registered in `project.godot`                                                                                     | Check registration and reset behavior between runs                |
| HUD/menu screen and focus flow                      | `Control` under `CanvasLayer`, anchors/Containers, `Theme`, explicit initial focus                                         | Layout/focus test at multiple resolution sizes                    |
| Tile level / grid blockout                          | `TileMapLayer` + shared `TileSet` (2D); `GridMap` (3D)                                                                     | Headless check that placed cell has expected collision/data       |
| Animation state, blends, UI tween                   | `AnimationPlayer` + `AnimationTree`; `Tween` for short code motion                                                         | State-name/travel test; inspect in motion for look/feel           |
| SFX/music bus, ducking, beat sync                   | Audio player node routed to a bus; bus layout resource; linear-to-dB helpers                                               | Check buses exist; playback-position test for sync; listen        |
| 3D render/look                                      | Check `rendering/renderer/rendering_method`; one current `Camera3D`; real lights + `WorldEnvironment`; materials           | Headless scene check; capture a frame from the actual runtime     |
| Pause/save/quit state                               | Explicit state machine + plain data save; pause mode; screen stack                                                         | Round-trip save/migration test; pause/focus loss; packaged build  |
| Export/readiness                                    | Export presets, matching templates, CLI export into an empty folder                                                        | Launch the exported artifact; create and reload a save            |

When the mapping needs real API code, stop duplicating it here and load the
matching `operate-godot-projects` reference. Its `references/patterns/` set
covers GDScript, nodes/scenes, signals/groups, resources, 2D movement, 3D
essentials, physics, animation, audio, tilemaps, UI/Control, shaders, C#,
multiplayer and headless testing. Use C# or multiplayer guidance only when the
project actually uses them; the design-level advice does not change.

## 4. Input and movement reminder

- Prefer named actions over raw key codes. Handle `ui_accept`/`ui_cancel` and
  equivalents consistently in menus; gameplay actions deserve explicit names.
- Put movement, collision and input polling in the physics tick; use the frame
  tick for animation visuals, HUD and visual effects. This separation keeps
  timing stable when rendering frame rate varies.
- A controller loop reads input edge/held state, updates velocity or intent,
  applies it, reads collision results after the move call, and emits state
  changes. Do not read results before the move; do not call movement twice per
  tick.
- Feel timers (coyote, buffer, hit-stop) should be in game time and tested with
  a fixed frame rate or explicit delta, not wall-clock sleeps.

## 5. Verification ladder

Use the shortest step that can support the claim, and name what you did not run:

1. **Read first:** open `project.godot`, the relevant `.tscn`, `.gd` and `.tres`
   files. Check paths, scene composition and configured actions before editing.
2. **Fresh checkout import:** `godot --headless --path <project> --import` once
   when `.godot/` is absent, so `class_name` types and imports resolve.
3. **Static check:** if a project validator/compile checker is available (see
   `operate-godot-projects`), run it and fix every error before runtime testing.
   Broken `preload()` paths and invalid scenes are cheaper to catch here.
4. **Run with bound:** run the scene headless with a fixed frame rate and frame
   limit, redirect the log and scan for errors. Godot can exit 0 after script or
   runtime errors, so grep the log for `SCRIPT ERROR` and `ERROR:` after a
   bounded run:

   ```bash
   godot --headless --path <project> --fixed-fps 60 --quit-after 300 > run.log 2>&1
   ```

5. **Behavior test:** a headless test runner should count its own failures and
   call `quit(1 if failed > 0 else 0)`; a bare failed `assert()` in a debug
   build can stop before quit and hang. Before trusting a passing runner, break
   the assertion once and confirm it returns non-zero. State that the runner
   checks rules/state, not feel.
6. **Visual/device check:** where a GPU/device is available, capture a frame or
   play the build on the target resolution/device; inspect layout, readability,
   motion, audio and latency. A headless pass is not proof of any of these.
7. **Export path:** for release work, verify the exported artifact itself (not
   only the editor run) launches, follows the critical path and reloads a save.
   Preset, template and platform steps belong to `operate-godot-projects`.

## 6. Honest reporting

Report: what design decision you proposed or applied, which Godot concept/file
you mapped it to, which ladder steps ran with their result, and what remains
unverified (scene not run, device not available, visual not captured, test not
written). Never say "tested" when only a script parsed, and never claim a scene
was verified from a static check alone. If the user asks for an engine recipe
outside this skill's thin mapping, point to `operate-godot-projects` and state
the version you read.
