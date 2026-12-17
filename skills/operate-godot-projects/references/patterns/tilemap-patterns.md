# TileMap patterns (Godot 4.x)

Loaded for: building or editing `TileMapLayer` levels; TileSet
collision, navigation or custom data; terrains/autotiling; runtime
`set_cell`; clicks landing on the wrong cell.

Version gate: detect the project version from `project.godot`
`config/features` first and preserve it (4.3–4.8); never assume 4.8.
⚠ `TileMap` is deprecated since 4.3 in favour of `TileMapLayer`.
Godot 3.x is out of scope.

## Core patterns

- Layout: one `TileMapLayer` per layer (background, walls, foreground)
  under a `Node2D`, all sharing one external `TileSet` `.tres`.
  `collision_enabled` / `navigation_enabled` default true per layer —
  turn them off on decorative layers that must not collide or navigate.
- A tile is fully identified by `set_cell(coords, source_id,`
  `atlas_coords, alternative_tile)`. Atlas sources address tiles by
  `(column, row)`; scene-collection sources always use `Vector2i(0, 0)`
  and select the scene via `alternative_tile`.
- Per-tile data layers live on the TileSet: physics (collision polygons
  - layer/mask bits), navigation, occlusion, and named typed custom
    data (`damage: int`, `is_ladder: bool`). Define layers on the TileSet
    before painting or generating tiles against them.

- Generate a TileSet `.tres` headlessly when no editor is connected.
  Add the source before `create_tile`, or tile data misses the TileSet's
  physics/custom layers. Polygon points are relative to cell centre.

```gdscript
extends SceneTree

func _initialize() -> void:
	var ts := TileSet.new()
	ts.tile_size = Vector2i(16, 16)
	ts.add_physics_layer()
	ts.set_physics_layer_collision_layer(0, 1 << 1)  # layer 2, "walls"
	ts.add_custom_data_layer()
	ts.set_custom_data_layer_name(0, "damage")
	ts.set_custom_data_layer_type(0, TYPE_INT)
	var atlas := TileSetAtlasSource.new()
	atlas.texture = load("res://art/tiles.png")
	atlas.texture_region_size = Vector2i(16, 16)
	ts.add_source(atlas, 0)
	atlas.create_tile(Vector2i(2, 1))
	var wall := atlas.get_tile_data(Vector2i(2, 1), 0)
	wall.add_collision_polygon(0)
	wall.set_collision_polygon_points(0, 0, PackedVector2Array([
			Vector2(-8, -8), Vector2(8, -8),
			Vector2(8, 8), Vector2(-8, 8)]))
	wall.set_custom_data("damage", 0)
	var err := ResourceSaver.save(ts, "res://tiles/world_tileset.tres")
	print("saved tileset: ", error_string(err))
	quit(0 if err == OK else 1)
```

- Runtime generation writes under `res://` only in the editor tool
  context. ⚠ In exports `res://` is read-only — runtime-generated
  resources belong in `user://`.

- Place, erase, autotile at runtime:

```gdscript
set_cell(cell, 0, Vector2i(2, 1))        # source 0, atlas col 2 row 1
erase_cell(cell)                         # == set_cell(cell, -1)
set_cells_terrain_connect(cells, 0, 0)   # terrain set 0, terrain 0
set_cells_terrain_path(path, 0, 0)       # connect only along stroke
```

- Terrains: create a terrain set (Match Corners and Sides / Match
  Corners / Match Sides), add terrains, paint peering bits on every
  tile edge/corner that participates. Every needed bit combination
  must exist, or connect/path places placeholder tiles.
- Coordinates: `local_to_map(local_pos) -> Vector2i`,
  `map_to_local(cell) -> Vector2` (cell centre), `get_neighbor_cell()`,
  `get_surrounding_cells()`. Wrap globals with `to_local()` /
  `to_global()` first.
- Mouse to cell — `event.position` is viewport pixels and ignores
  `Camera2D` scroll/zoom:

```gdscript
if event is InputEventMouseButton and event.pressed:
	var local := make_input_local(event) as InputEventMouseButton
	var cell := local_to_map(local.position)
	var data := get_cell_tile_data(cell)
	if data:
		print(cell, " damage=", data.get_custom_data("damage"))
```

`get_local_mouse_position()` is the polling equivalent.

- Y-sorting (top-down overlap): `CanvasItem.y_sort_enabled` on the
  layer + per-tile/layer `y_sort_origin`. Bypasses the rendering
  quadrant optimisation — tiles group by Y instead.
- Runtime tile-data overrides only on a `TileMapLayer` subclass
  (`_use_tile_data_runtime_update` / `_tile_data_runtime_update`):
  duplicate shared sub-resources before editing TileData, restrict to
  few tiles (expensive), call `notify_runtime_tile_data_update()` when
  the predicate outcome changes.
- Migration: N-layer deprecated `TileMap` → N `TileMapLayer` nodes
  (TileMap panel toolbox: extract layers), then drop the leading
  `layer` argument from cell calls and target the specific layer node.

## Gotchas

- ⚠ 4.3+: `TileMap` deprecated. Old `set_cell(layer, ...)` calls do not
  apply to `TileMapLayer` — one node per layer, no `layer` argument.
- Click hits the wrong cell → `local_to_map` fed viewport pixels or a
  global position. Convert: `make_input_local(event)` /
  `get_local_mouse_position()`, or `local_to_map(to_local(global))`.
- `get_cell_tile_data()` returns `null` → empty cell or non-atlas
  source. Null-check before `get_custom_data()`.
- Custom-data read errors → layer name not defined on the TileSet, or
  value type mismatches the declared layer type. Define name + type on
  the TileSet first; names are exact strings.
- Log: `Cannot create tile. The tile is outside the texture...` →
  atlas has no texture yet, coords outside the texture, or a tile
  already covers that space. Set `texture` + `texture_region_size`
  before `create_tile`; add the source to the TileSet first.
- Autotiling places odd/placeholder tiles → terrain peering bits or
  bit combinations incomplete. Define every combination the mode needs.
- Reads stale right after runtime edits → edits batch to end of frame.
  Call `update_internals()` only when immediate reads are required —
  expensive in loops.
- Tiles don't collide → check in order: layer `collision_enabled`,
  polygon on a physics layer, TileSet physics-layer bits vs the moving
  body's mask (see physics patterns), shape actually painted.
- Fresh clone, missing/broken tiles → texture never imported. Run
  `--import` first; commit the texture's `*.import` with its source
  and any `.uid` sidecar (4.4+) with the file it belongs to.

## Verification

Lightweight `SceneTree` check only — never add a test framework
unasked (see Boundaries). `--import` first on a fresh clone (so the
tile texture imports); ⚠ `--check-only` fails on autoload identifiers
before import builds the class cache.

```bash
godot --headless --path . --import
godot --headless --path . --script res://tests/test_tiles.gd \
	> run.log 2>&1; echo exit=$?
grep -E 'SCRIPT ERROR|^ERROR:' run.log && echo LOG-FAIL
```

```gdscript
extends SceneTree

func _initialize() -> void:
	var layer := TileMapLayer.new()
	layer.tile_set = load("res://tiles/world_tileset.tres")
	root.add_child(layer)
	layer.set_cell(Vector2i(0, 0), 0, Vector2i(2, 1))
	var data := layer.get_cell_tile_data(Vector2i(0, 0))
	var failed := 0
	if data == null:
		failed += 1
		push_error("wall tile missing: source id / atlas coords?")
	elif data.get_collision_polygons_count(0) == 0:
		failed += 1
		push_error("wall tile has no collision polygon on layer 0")
	print("Results: %d failed" % failed)
	quit(1 if failed > 0 else 0)
```

Pass criterion: exit code 0, no `SCRIPT ERROR|^ERROR:` hits, and
`Results: 0 failed`. ⚠ Exit-code doctrine: Godot's exit code reflects
only the runner's `quit()` call; script errors and assert failures can
leave exit 0, so grep the log and fail on hits regardless of exit code.
Visual seams/shapes still need eyes: `godot --path . --debug-collisions`
on a machine with a display. Never commit `.godot/`.

## Boundaries

Gate wiring and test-framework detection stay in `testing.md` and
`gates-and-antipatterns.md`; GDScript style and input audit stay in
`scripting-and-input.md`; scene, autoload and `.uid`/`.import` hygiene
stay in `structure-scenes-autoloads.md`. This file covers tilemap
patterns only — those refs win on conflict.
