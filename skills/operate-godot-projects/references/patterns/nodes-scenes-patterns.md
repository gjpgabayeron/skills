# Nodes and scenes patterns (Godot 4.x)

Loaded for: `.tscn` structure, runtime instancing (bullets,
enemies, UI), `$`/`get_node()`/`%Name` failures, "previously freed
instance", autoload script shape, moves breaking references.

Version gate: detect from `project.godot` → `config/features`
first (4.3–4.8) and preserve it; never assume 4.8. ⚠ Gated facts:
`.uid` sidecars 4.4+, `SceneTree.scene_changed` 4.5+,
`change_scene_to_node()` 4.6+, `--export-*` auto-import 4.3+.
Godot 3.x is out of scope.

## Core patterns

- **Compose small scenes:** one root per `.tscn`, script on root,
  `@export` config, single-purpose children instanced into larger
  scenes. Call down into owned children; signal up for events.
  Read `project.godot` (main scene, `[autoload]`) and `.tscn`
  text first; follow the existing layout, never impose one.

### 1. Instance a scene at runtime

```gdscript
extends Node2D

const BULLET := preload("res://bullet.tscn") # const path, exact case

func shoot(at: Vector2, dir: Vector2) -> void:
	var bullet := BULLET.instantiate()
	bullet.position = to_local(at) # world -> parent's space
	bullet.direction = dir         # set before _ready()
	add_child(bullet)              # _ready() runs during this
```

Why: state first, `add_child()` last — `_ready()` can fire before
it returns. World input converts via future parent's `to_local()`
(parentless `global_position` acts local). `preload` = constant
path; `load()` = variable. Non-default `instantiate()` edit-state
flags are editor-only.

### 2. Reach nodes safely

```gdscript
@onready var label: Label = $UI/Label             # fixed child
@onready var bar: ProgressBar = %HealthBar        # same-scene unique

func update() -> void:
	var optional := get_node_or_null("Maybe/Missing")
	if optional:
		optional.queue_free()
```

Why: `$Path` is `get_node()` sugar — `@onready` for fixed
children, `%Name` (`unique_name_in_owner = true`) for deep
same-scene nodes, `get_node_or_null()` for optional ones. Quote
spaced paths (`$"Node With Spaces"`). `"../Sibling"` walks up —
fragile; prefer exported `NodePath`/reference or signal.

### 3. Autoload script shape

```ini
[autoload]
GameState="*res://autoload/game_state.gd"
```

```gdscript
# res://autoload/game_state.gd — global name from [autoload]
extends Node
signal score_changed(value: int)
var score := 0

func add_score(points: int) -> void:
	score += points
	score_changed.emit(score) # GameState.score_changed.connect(...)
```

Why: `*` makes the name global; autoloads are root-viewport nodes
in registration order, not true singletons — never
`free()`/`queue_free()` one at runtime. Inventory audit lives in
`structure-scenes-autoloads.md`.

### 4. Change the running scene

```gdscript
func go_to_level_2() -> void:
	get_tree().change_scene_to_file("res://levels/level_2.tscn")
	# preloaded: change_scene_to_packed(LEVEL_2)
	# ⚠ 4.6+: change_scene_to_node(node) — pre-configured node
	# ⚠ 4.5+: await get_tree().scene_changed (from autoload)
```

Why: deferred — old scene leaves the tree at once (`get_tree()`
now null), freed end of frame. Post-call code must not touch the
old scene; act from new scene's `_ready()` or autoload.

### 5. Build-and-save a scene in code (editor/tool only)

```gdscript
func save_built_scene() -> void:
	var root := Node2D.new()
	var child := Sprite2D.new()
	root.add_child(child)
	child.owner = root # else child is NOT saved
	var packed := PackedScene.new()
	packed.pack(root)
	ResourceSaver.save(packed, "res://generated.tscn")
```

Why: serialized nodes need `owner` = scene root. ⚠ `res://`
saves work only in-editor; exported `res://` is read-only —
runtime saves go to `user://`. Editor "New Inherited Scene" is
the variant-sharing equivalent.

## Gotchas

- **`Node not found: "X"` / `$Path` null or errors** → wrong path,
  or node not in tree yet. → Check `.tscn` `parent=` paths; use
  `@onready`/`get_node_or_null()`; `print_tree_pretty()` dumps
  the live tree when file ≠ runtime.
- **`Attempt to call on a previously freed instance`** → stored
  ref outlived node (free, `queue_free()`, scene change). →
  `is_instance_valid(node)` guard; re-fetch after scene changes.
- **Moving a node breaks `$Path`** → paths stored in code/`.tscn`.
  → `%Name` survives hierarchy moves (rename still breaks it);
  re-check stored connections after moves.
- **`free()` mid-frame crashes** → immediate deletion. →
  `queue_free()` (end of frame); `free()` only if timing is yours.
- **Child `_ready()` sees unset state** → `add_child()` ran it
  first; its `@onready` vars untouched pre-tree. → Pattern 1 order.
- **Autoload `_ready()` sees unready later nodes** → all enter
  tree together, `_ready()` in order, but later `@onready` vars
  unassigned (`current_scene` already set). → `call_deferred()`
  or `await get_tree().process_frame`.
- **Move outside editor breaks references** → `.tscn`
  `ext_resource` paths/UIDs/connections are text. ⚠ 4.4+: move
  `.uid` with its file; commit `*.import`; uid-first resolution
  makes stale `path=` a warning — fix anyway.
- **Wrong-case `res://` path: Windows OK, Linux/PCK broken** →
  paths are case-sensitive. → Exact on-disk case in `preload`/
  `load`/`change_scene_to_file`/`.tscn` resources.
- **"Flushing queries" in physics callbacks** → tree mutation
  mid-physics/handler. → `add_child.call_deferred(x)`;
  `queue_free()` already deferred. (`reparent()` keeps global
  transform by default.)
- **`instance()` missing** → renamed `instantiate()` in 4.x.
  On a real 3.x project this file does not apply.

## Verification

Lightweight headless check only — no test framework added here.
Fresh clone: import first (`.godot/` stays untracked, never
commit it), then run the changed/main scene:

```bash
godot --headless --path . --import
godot --headless --path . --fixed-fps 60 --quit-after 300 \
    --scene res://main.tscn > run.log 2>&1
echo "exit=$?"
grep -nE "SCRIPT ERROR|^ERROR:" run.log
```

⚠ `--check-only` is not the gate: single-file parse, fails on
autoload identifiers that are fine in-project. Prefer `--import`

- scene run. After moves/renames, audit `.tscn` text: every
  `ext_resource path=`/`parent=`/autoload path exists with exact
  case; `.uid`/`*.import` sidecars moved along.

**Pass:** expected ready marker printed, exit 0, grep empty,
path audit clean. Import-only ⇒ scene unverified — say so.

Exit-code doctrine: Godot's exit code reflects only the runner's
`quit()` call; script errors/assert failures can leave exit 0 —
grep logs for `SCRIPT ERROR|^ERROR:` and fail on hits. Marker +
grep are the signal, not the exit code alone.

## Boundaries

Layout/autoload/addon inventory, sidecar hygiene:
`structure-scenes-autoloads.md`. Style gates/input:
`scripting-and-input.md`. Ladders/anti-patterns:
`gates-and-antipatterns.md`. Test frameworks: `testing.md`.
Export/CI/secrets: `export-ci-security.md`. Here: composition
and tree-access patterns only.
