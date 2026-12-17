# Resource patterns (Godot 4.x)

Loaded for: items/stats/enemy configs as data, custom `Resource` types,
`.tres` files hand-written or not loading, editing one enemy changes every
enemy, threaded loading.
Version gate: detect from `project.godot` `config/features`; preserve the
project's 4.3–4.8 version, never assume 4.8. ⚠ Versioned APIs are marked;
Godot 3.x is out of scope.

## Core patterns

### 1. Custom data resource (GDScript)

```gdscript
# res://items/item.gd
extends Resource
class_name ItemResource
@export var id: StringName = &""
@export var display_name: String = "Item"
@export_multiline var description: String = ""
@export var icon: Texture2D
@export var max_stack: int = 99
@export var value: int = 0
```

Why: `class_name` is what puts the type in "New Resource" and makes it
usable as a typed `@export` (`@export var loot: Array[ItemResource]`).
Resources hold pure data; behaviour lives in nodes/systems that read them.

### 2. Hand-written `.tres`

```ini
[gd_resource type="Resource" script_class="ItemResource" format=3]

[ext_resource type="Script" path="res://items/item.gd" id="1_item"]

[resource]
script = ExtResource("1_item")
id = &"sword"
display_name = "Sword"
max_stack = 1
value = 50
```

Why: text `.tres` diffs well; binary `.res` only for large/generated data.
**Omit `uid=`** in hand-written files — Godot assigns it on next save;
omitted fields keep script defaults. ⚠ Since 4.6 the text format ignores
`load_steps` (older files carrying it still load) — don't add it anew.

### 3. Duplicate before mutating shared data

```gdscript
func give_unique_copy(template: ItemResource) -> ItemResource:
	# duplicate(true): deep for arrays/dicts and *embedded* sub-resources,
	# but a sub-resource saved in its own .tres stays shared.
	# ⚠ 4.5+: duplicate_deep(DEEP_DUPLICATE_ALL) copies those too.
	var copy: ItemResource = template.duplicate(true)
	copy.value += 5
	return copy
```

Why: every `load()` of one path returns the same cached object — mutation
changes every holder (re-saving writes it to the file).
`resource_local_to_scene = true` instead gives each scene instance a copy.
⚠ Pre-4.5: no `duplicate_deep` — copy external sub-resources manually.

### 4. Load deliberately

```gdscript
const Sword := preload("res://items/sword.tres")  # constant path, at parse
var path := "res://items/" + name + ".tres"
if ResourceLoader.exists(path):
	var item := load(path) as ItemResource        # variable path, runtime
```

Why: `preload` fails fast at parse; `load` takes runtime paths. Check
`exists()` first for optional files. ⚠ Paths are case-sensitive in
exports (`res://items/Sword.tres` ≠ `sword.tres` on Linux/PCK).

### 5. Threaded loading for large assets

```gdscript
const PATH := "res://levels/big_level.tscn"

func begin_load() -> void:
	ResourceLoader.load_threaded_request(PATH)
func _process(_delta: float) -> void:
	var progress := []
	match ResourceLoader.load_threaded_get_status(PATH, progress):
		ResourceLoader.THREAD_LOAD_IN_PROGRESS:
			update_bar(progress[0])
		ResourceLoader.THREAD_LOAD_LOADED:
			set_process(false)  # after get(), status turns INVALID_RESOURCE
			_on_loaded(ResourceLoader.load_threaded_get(PATH))
		ResourceLoader.THREAD_LOAD_FAILED, \
				ResourceLoader.THREAD_LOAD_INVALID_RESOURCE:
			set_process(false)
			push_error("Load failed: " + PATH)
```

Why: keeps the frame hitch off the main thread while a large scene loads,
with progress for a loading bar.

## Gotchas

- Editing one enemy changes every enemy → shared cached resource mutated
  in place → `duplicate()` (deep where needed) before per-instance mutation,
  or `resource_local_to_scene = true`.
- Deep copy still changes the original's sub-resource → `duplicate(true)`
  only deep-copies sub-resources _embedded in the same file_; one saved as
  its own `.tres` (e.g. a shared `stats.tres` inside `goblin.tres`) stays
  the same object → ⚠ 4.5+: `duplicate_deep(Resource.DEEP_DUPLICATE_ALL)`.
- Shallow `duplicate()` shares everything → default copies the shell only;
  arrays/dictionaries and sub-resources are still shared.
- Hand-written `.tres` uid trap → copying a `uid=` (or `ext_resource` uid)
  from another file, or inventing one, can point the file at the wrong
  script/resource or collide with a real UID → omit `uid=` entirely in
  hand-written `.tres`; let the editor assign it on save.
- `.uid` sidecar lost on move → ⚠ since 4.4 scripts/shaders get a `<file>.uid`
  sidecar; moving the source without it breaks UID links → move it together,
  commit `*.uid` + `*.import` with sources, re-run `--import` after bulk moves.
- `class_name` "not declared" headless/CI → `.godot/` class cache missing on
  a fresh clone → `--import` first. Never commit `.godot/` or credentials/keys.
- No `class_name` → missing from "New Resource" and unusable as an
  `@export` type → add it to the `Resource` subclass.
- `ResourceSaver.save` to `res://` works only from the project folder →
  exported `res://` is a read-only PCK → write runtime data to `user://`.
- Nodes stored in a `Resource` don't serialize → store `PackedScene`
  references. Cyclic references (A holds B holds A) can fail to save/load
  cleanly → keep the graph acyclic, or link by `StringName` id.
- Exported `.tres` are binary by default but anything in the `.pck` can be
  extracted → never put secrets in resources; record secrets by path/kind
  only, never by value, and never commit credentials or keys.
- ⚠ 4.8: `ClassDB.can_instantiate` ignores global script classes → use
  `ProjectSettings.get_global_class_list()` to discover `class_name` types.

## Verification

Headless load + copy-independence check (save under `res://tests/`):

```gdscript
extends SceneTree

func _initialize() -> void:
	var failed := 0
	var sword := load("res://items/sword.tres") as ItemResource
	if sword == null:
		failed += 1
		push_error("sword.tres did not load as ItemResource")
	else:
		var copy: ItemResource = sword.duplicate(true)
		copy.value += 1
		if copy.value == sword.value:
			failed += 1
			push_error("duplicate(true) shares state with the template")
	# ⚠ 4.5+ only, when a nested sub-resource lives in its own .tres:
	# var deep: ItemResource = sword.duplicate_deep(
	# 		Resource.DEEP_DUPLICATE_ALL)
	# if step.stats == sword.step.stats:  # must be a different object,
	# 	mutate deep.step and assert sword.step is unchanged.
	print("Results: %d failed" % failed)
	quit(1 if failed > 0 else 0)
```

Run it:

```bash
godot --headless --path . --import   # fresh clone: first, so class_name resolves
godot --headless --path . --script res://tests/test_items.gd \
	> resources.log 2>&1
grep -nE "SCRIPT ERROR|^ERROR:" resources.log
```

Pass: `Results: 0 failed`, `quit(0)`, grep empty. Exit-code doctrine: exit
code reflects only `quit()` — Godot exits 0 after `SCRIPT ERROR`/`ERROR:`
lines, so grep and fail on any hit. ⚠ `--check-only` fails on autoload
identifiers; not a substitute. Check copy independence for every nested
shape used (embedded vs own-file) — embedded passing hides the external
trap. No binary? Ask the user to paste output; never claim an unseen pass.

## Boundaries

This file covers data modelling and sharing semantics only. Scene
ownership, autoload registries, and `.uid`/`.import` movement rules live in
`structure-scenes-autoloads.md`; runtime save slots and migration are a
separate topic, not static `.tres` data. Test placement and CI wiring are
in `testing.md`; style gates and antipatterns in `gates-and-antipatterns.md`;
export rules — read-only `res://`, `user://` writes, secrets handling — in
`export-ci-security.md`. Never add a test framework here; `SceneTree` suffices.
