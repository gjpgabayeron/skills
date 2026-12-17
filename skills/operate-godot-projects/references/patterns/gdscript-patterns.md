# GDScript patterns (Godot 4.x)

Loaded for: writing/reviewing `.gd`, parse errors, `@export` /
`@onready`, `await` lifetimes. Signals and scene shape have their
own patterns files.

Version gate: detect from `project.godot` → `config/features`
first (4.3–4.8) and preserve it; never assume 4.8. Facts were
4.8-verified — ⚠ marks every version-gated claim. Godot 3.x
is out of scope: if detected, stop, do not apply 4.x syntax.

## Core patterns

- **Tabs** indent `.gd` files; under 100 cols, aim under 80.
  Layout: `@tool`/`@icon`/`@static_unload` → (`@abstract` ⚠ 4.5+)
  → `class_name` → `extends` → doc comment → signals → enums →
  constants → statics → `@export` → plain vars → `@onready` vars →
  lifecycle → other methods → inner classes. No official `_on_*`
  terminal section.

### 1. Node script wired for the Inspector

```gdscript
class_name Spinner
extends Node2D

@export var speed_deg: float = 90.0
@export_range(0.0, 10.0, 0.5) var wobble := 2.0
@onready var sprite: Sprite2D = $Sprite2D

func _ready() -> void:
	sprite.modulate = Color.AQUA

func _process(delta: float) -> void:
	rotation_degrees += speed_deg * delta
```

Why: exported config is Inspector-tunable; `$Sprite2D` resolves
just before `_ready()`. Nothing touches the tree in `_init()`.

### 2. Typing where it pays (project-style choice)

⚠ Official guide does **not** say typed-by-default (correction
no. 2): inferred `:=` where obvious, explicit `: Type` where not
inferable. `UNTYPED_DECLARATION` is **off by default** (untyped =
legal `Variant`). Follow project `.gdlintrc` / `debug/gdscript/
warnings/*` if stricter (value 2 = Error = parse fails). No
mass annotation unasked.

```gdscript
var scores: Dictionary[String, int] = {} # typed dict ⚠ 4.4+

func best(name: String) -> int:
	var s: int = scores.get(name, 0) # get() is Variant: annotate
	return s

func label_text() -> String:
	var label := get_node_or_null("UI/Score") as Label
	return label.text if label else ""
```

Why: `:=` on a Variant return will not parse; `as` types a
`Node` return for the next line.

### 3. `@export` variants, and other annotations

```gdscript
@export_range(0, 100, 1) var percent: int = 50
@export_enum("Idle", "Walk") var state: int
@export_flags("Fire", "Water") var resist: int
@export_file("*.json") var data_path: String
@export_group("Movement")
@export var speed := 200.0
@export var waves: Array[PackedScene] = []
```

Also `@export_multiline`, `@export_color_no_alpha`,
`@export_node_path(…)`, `@export_global_file`/`_dir`, `@export_custom`.
Others: `@tool` (guard `Engine.is_editor_hint()`), `@icon(…)`,
`@warning_ignore(…)`, `@rpc(…)`, `@export_storage` (saved, hidden),
`@export_tool_button` ⚠ 4.4+ (needs `@tool`), `@abstract` ⚠ 4.5+.

### 4. Coroutines that survive a freed node

```gdscript
func flash() -> void:
	modulate = Color.RED
	await get_tree().create_timer(0.2).timeout
	if not is_inside_tree():
		return
	modulate = Color.WHITE
```

Why: post-`await` code may run frames later — or never (Gotchas).
Prefer `SceneTreeTimer` delays, re-check validity on wake, guard
may-be-freed nodes with `is_instance_valid(node)`.

### 5. Idioms

- **Lifecycle:** `_init()` (no tree) → `_enter_tree()` →
  `_ready()` (once; `@onready` just before; `request_ready()`
  re-arms) → `_physics_process()`/`_process()` → `_exit_tree()`.
- `match`: values, `[1, var x]`, `_` default. Typed math:
  `maxi`/`maxf`, `clampi`/`clampf`, `absf` (bare forms: Variant).
- `5 / 2 == 2` — use `5 / 2.0`. `"%s scored %d" % [name, score]`.
- `assert(cond, "msg")` debug-only (stripped in release);
  `queue_free()` end-of-frame, not `free()` mid-frame.

## Gotchas

- **`Cannot infer the type of "x"…`** → `:=` on a Variant (untyped
  return, untyped `Dictionary`/`Array` subscript, `.position` on
  base-`Node`). → Annotate (`var p: Vector2 = …`) or cast `as`.
- **`…inferred from a Variant value`** → `max()`/`clamp()`/…,
  error by default. → `maxi`/`clampf`/typed variants above.
- **Post-`await` code never runs, silently** → emitter or awaiting
  node freed first; coroutine dropped, later cleanup/`quit()`
  never happens. → `SceneTreeTimer`; validity check on wake.
- **`@onready` var is null** → wrong `$Path`, or access before
  `_ready()` (from `_init()`/a load-time setter). → Fix path;
  `%UniqueName` for deep same-scene nodes.
- **`Identifier "X" not declared…` fresh clone/CI** → `class_name`
  cache in `.godot/` missing. → `--import` once; never commit `.godot/`.
- ⚠ **`--check-only`: `Identifier not found: SomeAutoload`** →
  single-file parse, no autoloads. Use `--import` + loader run.
- ⚠ **4.7 `Not all code paths return a value`** → overrides now
  inherit parent return type even undeclared. → Return everywhere.
- ⚠ **4.7 setter skipped** → `points[0] = v` on a packed-array
  property no longer calls its setter. → Reassign whole array.
- **`res://` writes fail exported** → read-only PCK. → Runtime
  writes to `user://` only.
- **Wrong-case `res://` path works on Windows, breaks Linux/PCK**
  → paths are case-sensitive. → Match on-disk case in `preload`/
  `load`. Moved script? ⚠ 4.4+ move `.uid` with it; commit
  `*.import`; re-run `--import`.

## Verification

Lightweight only — never add a test framework here (`testing.md`).
Fresh clone: import first, then load every script via a throwaway
`SceneTree` runner (loading runs no `_ready()`; statics run):

```gdscript
extends SceneTree

func _initialize() -> void:
	var broken := 0
	var total := 0
	for path in _gd_files("res://"):
		total += 1
		var script := load(path) as Script
		if script == null or not (
				script.can_instantiate() or script.is_abstract()):
			broken += 1
			printerr("BROKEN ", path)
	print("scripts checked: %d, broken: %d" % [total, broken])
	quit(1 if broken > 0 else 0)

func _gd_files(dir: String) -> PackedStringArray:
	var out := PackedStringArray()
	for file in DirAccess.get_files_at(dir):
		if file.get_extension() == "gd":
			out.append(dir.path_join(file))
	for sub in DirAccess.get_directories_at(dir):
		if not sub.begins_with("."):
			out.append_array(_gd_files(dir.path_join(sub)))
	return out
```

```bash
godot --headless --path . --import
godot --headless --path . --script res://check_scripts.gd > run.log 2>&1
echo "exit=$?"
grep -nE "SCRIPT ERROR|^ERROR:" run.log
```

**Pass:** `broken: 0`, `total > 0`, exit 0, grep empty. Fix a
file's first error first; later ones are usually follow-ons.

Exit-code doctrine: Godot's exit code reflects only the runner's
`quit()` call; script errors/assert failures can leave exit 0 —
so grep logs for `SCRIPT ERROR|^ERROR:` and fail on hits. Also
smoke-run the main scene (`--quit-after 300`), grep likewise.

## Boundaries

Style gates/input: `scripting-and-input.md`. Scene/autoload
inventory, sidecars: `structure-scenes-autoloads.md`. Ladders:
`gates-and-antipatterns.md`. Tests: `testing.md`. Export/CI/
secrets: `export-ci-security.md`. Here: language patterns only.
