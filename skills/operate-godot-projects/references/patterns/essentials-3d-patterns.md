# 3D essentials patterns (Godot 4.x)

Loaded for: 3D scene renders black/washed out or nothing, mesh invisible,
wrong camera renders, child rotates on wrong axis, GridMap places nothing.
Version gate: detect from `project.godot` `config/features` and read
`rendering/renderer/rendering_method` (`forward_plus` / `mobile` /
`gl_compatibility`); preserve the project's 4.3–4.8 version, never assume
4.8. ⚠ Versioned APIs are marked; Godot 3.x is out of scope.

## Core patterns

### 1. Camera, lights, environment must be in the scene

```gdscript
func _ready() -> void:
	var sun := DirectionalLight3D.new()     # convention: -Z fwd, +Y up
	sun.rotation_degrees = Vector3(-50, -30, 0)
	sun.shadow_enabled = true
	add_child(sun)
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = Sky.new()
	env.sky.sky_material = ProceduralSkyMaterial.new()
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_AGX   # ⚠ AgX since 4.4
	var world_env := WorldEnvironment.new()
	world_env.environment = env
	add_child(world_env)
```

Why: editor preview sun/environment don't exist at runtime. Alternative:
`rendering/environment/defaults/default_environment`. One current camera
per viewport; only the first `WorldEnvironment` applies (later = ignored).

### 2. Transform space, materials, GridMap

- `look_at_from_position(pos, target, Vector3.UP)` before `add_child()`;
  `position`/`rotation` local vs `global_position`/`look_at()` world.
- `StandardMaterial3D`: `albedo_*`, `metallic`, `roughness`, normals,
  emission, `transparency` (alpha/scissor — see the shader ALPHA trap),
  `cull_mode`. Apply via `mesh.material_override` (all surfaces) or
  `set_surface_override_material(i, mat)` (per surface).
- `CameraAttributes` (DOF/auto-exposure) goes on `Camera3D.attributes` or
  the `WorldEnvironment` node — not the `Environment` resource.
- GridMap: `grid.set_cell_item(Vector3i(x, 0, z), item_id)` (-1 clears), cells
  from a `MeshLibrary` (Scene → Export As; ⚠ 4.7+ dedicated editor).

### 3. Match the look to the renderer

| Feature                             | Compatibility | Mobile | Forward+ |
| ----------------------------------- | ------------- | ------ | -------- |
| SSAO                                | yes           | no     | yes      |
| SSIL, SSR, SDFGI, volumetric fog    | no            | no     | yes      |
| Fog, glow, tonemapping, adjustments | yes           | yes    | yes      |

Why: Mobile/Compatibility lack SDFGI/SSIL/SSR/volumetric fog; Mobile also
lacks SSAO. ⚠ 4.7+ `AreaLight3D`: Forward+ cost ≈ every object; Compat: no shadows.

## Gotchas

- Fine in editor, dark/flat in game → preview sun/environment → add light +
  `WorldEnvironment` in scene (Pattern 1).
- Meshes black → nothing lights them. No `Environment`: Forward+/Mobile fall
  back to flat ambient from `.../default_clear_color`; Compatibility none.
- Plain grey screen → no current camera (clear colour only), or camera
  inside a mesh (back faces culled). Wrong camera → instanced sub-scene also
  `current = true` → one current, or `make_current()` after load.
- Mesh missing → `layers` vs camera `cull_mask`, past `far`, or flipped
  normals (test `cull_mode = CULL_DISABLED`).
- `look_at()` errors, does nothing → target == position, up vector parallel
  to view (straight down), or node not in tree → `look_at_from_position()` first.
- Second `WorldEnvironment` ignored → only first applies, silently → merge.
- Non-uniform scale distorts collision/lights → scale the mesh resource.
- Washed-out/blown highlights → `Linear` tonemapper (no tonemapping) or hot
  glow → ⚠ AgX (4.4+)/Filmic, lower `glow_intensity`; pick tonemapper first.
- GridMap places nothing → no `MeshLibrary`, or id not in it (empty = -1).
  `BG_SKY` blank → `Environment.sky` is null.
- ⚠ 4.8: multi-bounce AO defaults on in new projects — match before comparing
  screenshots. ⚠ 4.8: `Node3D` drops `_enter_world`/`_exit_world` callbacks.

## Verification

Headless scene check — proves camera/lights/ambient/placement, not colours.
SceneTree runner under `res://tests/` (scene after `--`, default main):

```gdscript
extends SceneTree
func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	var path: String = args[0] if args.size() > 0 else \
			ProjectSettings.get_setting("application/run/main_scene", "")
	var packed := load(path) as PackedScene if path != "" else null
	if packed == null:
		push_error("cannot load scene '%s'" % path)
		quit(1)
		return
	await process_frame
	var scene := packed.instantiate()
	root.add_child(scene)
	await process_frame              # let a Camera3D claim the viewport
	var problems := PackedStringArray()
	var cam := root.get_camera_3d()
	if cam == null:
		problems.append("no current Camera3D")
	var lights := scene.find_children("*", "Light3D", true, false).filter(
			func(l: Light3D) -> bool:
				return l.is_visible_in_tree() and l.light_energy > 0.0)
	var envs := scene.find_children("*", "WorldEnvironment", true, false)
	var env: Environment = (envs[0] as WorldEnvironment).environment \
			if not envs.is_empty() else null
	if env == null and cam != null:
		env = cam.environment
	if env == null:
		var d: String = ProjectSettings.get_setting(
				"rendering/environment/defaults/default_environment", "")
		env = load(d) as Environment if d != "" else null
	if lights.is_empty() and not _ambient_present(env):
		problems.append("nothing lights the meshes (no light, no ambient)")
	if env != null and env.background_mode == Environment.BG_SKY \
			and env.sky == null:
		problems.append("BG_SKY but no Sky resource set")
	if cam != null:
		for node in scene.find_children("*", "MeshInstance3D", true, false):
			var mesh := node as MeshInstance3D
			if not mesh.is_visible_in_tree() or mesh.mesh == null:
				problems.append("%s: hidden or meshless" % mesh.name)
				continue
			var c := mesh.global_transform * mesh.get_aabb().get_center()
			if mesh.layers & cam.cull_mask == 0:
				problems.append("%s: layers vs cull_mask" % mesh.name)
			elif cam.is_position_behind(c):
				problems.append("%s: behind camera" % mesh.name)
			elif cam.global_position.distance_to(c) > cam.far:
				problems.append("%s: beyond far plane" % mesh.name)
	for p in problems:
		push_error(p)
	print("3D scene problems: %d (camera: %s, lights: %d)" % [
			problems.size(), cam.name if cam else "none", lights.size()])
	quit(1 if problems.size() > 0 else 0)
func _ambient_present(env: Environment) -> bool:
	# No env: Forward+/Mobile ambient = clear colour; Compatibility: none.
	var clear: Color = ProjectSettings.get_setting(
			"rendering/environment/defaults/default_clear_color",
			Color(0.3, 0.3, 0.3))
	if env == null:
		var m: String = ProjectSettings.get_setting(
				"rendering/renderer/rendering_method", "")
		return m != "gl_compatibility" and clear.get_luminance() > 0.0
	if env.ambient_light_source == Environment.AMBIENT_SOURCE_DISABLED:
		return false
	if env.ambient_light_source == Environment.AMBIENT_SOURCE_COLOR:
		return env.ambient_light_color.get_luminance() \
				* env.ambient_light_energy > 0.0
	if env.ambient_light_source == Environment.AMBIENT_SOURCE_SKY:
		return env.sky != null
	match env.background_mode:            # AMBIENT_SOURCE_BG follows bg
		Environment.BG_CLEAR_COLOR:
			return clear.get_luminance() > 0.0
		Environment.BG_COLOR:
			return env.background_color.get_luminance() > 0.0
		Environment.BG_SKY:
			return env.sky != null
	return true
```

Run:

```bash
godot --headless --path . --import   # fresh clone: first, types resolve
godot --headless --path . --script res://tests/check_3d_scene.gd \
	-- res://level.tscn > scene3d.log 2>&1
grep -nE "SCRIPT ERROR|^ERROR:" scene3d.log
xvfb-run -a godot --path . --rendering-driver opengl3 \   # software frame;
	--write-movie shots/f.png --quit-after 3 res://level.tscn  # Compat only
```

Pass: `3D scene problems: 0`, `quit(0)`, grep empty. Exit-code doctrine:
exit code reflects only `quit()` — Godot exits 0 after `SCRIPT ERROR`/
`ERROR:` lines, so grep and fail on any hit. ⚠ `--check-only` fails on
autoload identifiers; not a substitute. Movie Maker = Compatibility only:
never present as Forward+/Mobile proof. Paths case-sensitive in exports.

## Boundaries

Scene assembly only. Spatial shaders: `shader-patterns.md` (same folder).
Physics/camera feel/performance: separate topics. Scene/autoload structure
and `.uid`/`.import` hygiene: `structure-scenes-autoloads.md`. Tests/CI:
`testing.md`. Gates: `gates-and-antipatterns.md`. Exports/read-only `res://`:
`export-ci-security.md`.
