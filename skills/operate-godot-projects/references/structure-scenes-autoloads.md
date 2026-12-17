# Structure, scenes, and autoloads — operations audit

Loaded for: layout/audit questions, scene organisation ops, autoload
inventory/order, addon inventory, `.gdignore`, `.import`/`.uid` hygiene.
Code patterns (node lifecycle, signals, event buses) live in
`patterns/nodes-scenes-patterns.md` and `patterns/signals-groups-patterns.md`;
deeper domain patterns (state machines, components) may still cross-reference
an installed pattern skill (e.g. GodotPrompter) instead of being duplicated.

## Project layout

- Godot imposes **no filesystem restrictions** beyond `res://` addressing.
  There is no official project-structure prescription. Two layouts are both
  legitimate and widely used — **feature-split** (folders per feature/system,
  scenes and scripts together inside) and **co-located** (a scene with its
  script beside it) — they overlap in practice.
- ⚠ Audit rule: **follow the existing layout**; never impose one.
  Grouping purely by file type (`scripts/`, `scenes/`, `sprites/` silos) is
  a common anti-pattern for _new_ structure (features scatter), but if the
  repo already uses it, don't restructure unasked.
- Detection signals: folder names, where `class_name` scripts live, where
  tests sit relative to code, whether scenes reference scripts in the same
  folder. Naming inside the repo (files/scenes/nodes) is `snake_case`
  per the official style guide; `class_name` types are `PascalCase`.

## Scene operations audit points

The pattern mechanics are taught in `patterns/nodes-scenes-patterns.md`;
these are the ops-relevant facts:

- Scenes are the unit of ownership/versioning: one root node per scene file,
  composition via instanced child scenes (call down, signal up). Deep
  inheritance chains and `get_parent()` / `get_node("../..")` string-path
  webs are audit findings (fragile to renames/moves), not style nits.
- `.tscn` stores `ext_resource` paths/UIDs and signal connections as text:
  renaming/moving a script, node, or signal breaks stored connections —
  after any such move, re-run import + check-only gates.
- ⚠ Scene ownership is **not realtime-collaborative** (upstream design
  position since 2016, godotengine/godot#7139, still operative): plan
  merge workflow around single-owner scenes (see version-control and team
  references), don't promise simultaneous scene editing.
- ⚠ Runtime writes to `res://` fail in exported builds (read-only PCK) —
  audit for `FileAccess` writes under `res://` that belong in `user://`.

## Autoloads — inventory and order audit

- Inventory from `project.godot` → `[autoload]`: name, path, enabled state,
  registration order (order is execution order for `_ready`).
- ⚠ Autoloads are **not true singletons**: they are globally-scoped nodes
  added to the root viewport. They persist across scene changes, which
  makes them powerful and fragile in equal measure.
- ⚠ Official docs warn: **never `free()`/`queue_free()` an autoload at
  runtime** (can crash the engine). Hide, disable processing, or reset
  state instead.
- ⚠ `Engine.register_singleton()` is a _different_ mechanism (engine-level
  singleton registry, used by platform/plugin code). Unregistering does
  not free the instance — unregister **and** free, in that order, and only
  for things you registered yourself.
- Order fragility: if autoload B's `_ready` expects autoload A initialised,
  that coupling is implicit. When _adding_ autoloads to a project whose
  order matters, propose a single bootstrap autoload that initialises
  subsystems explicitly — and ask first (decision point, never silent).
- `PROCESS_MODE_ALWAYS` lets a node run while the tree is paused (menus,
  pause overlays). ⚠ Physics servers stay paused regardless — physics
  bodies will not simulate until the physics server is reactivated, even
  with `PROCESS_MODE_ALWAYS` nodes.

## Addons inventory

- List `addons/*`: name from `plugin.cfg`, version, upstream source if
  identifiable vs engine version compatibility (⚠ addon version pins are
  engine-specific — a mismatched addon is a top fresh-clone failure).
- Record the pinned version somewhere durable; updates are deliberate
  changes (review diff + gates), never drive-bys.
- Removal: confirm no scene/script references remain (ext_resource paths,
  `class_name` cache), then import + check-only.

## `.gdignore`, `.import`, `.uid` hygiene

- ⚠ `.gdignore` (empty file) hides its folder from Godot's filesystem:
  contents are not imported, loaded, or exported. It is a scalpel for
  "raw sources Godot must not touch" — **not mandatory boilerplate**.
  `.blend` files are natively importable since 4.0; alternatives to hiding
  a folder are Import-dock Skip settings or disabling Blender import.
- Commit `*.import` files with their sources (see version-control ref).
- Since 4.4, commit `.uid` sidecars; move/rename them together with their
  source file, and after bulk moves re-run `--import`.
