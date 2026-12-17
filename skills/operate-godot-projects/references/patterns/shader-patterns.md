# Shader patterns (Godot 4.x)

Loaded for: writing/porting `.gdshader`, `SHADER ERROR`, wiring a
`ShaderMaterial` or setting uniforms from code, washed-out colours,
wrong draw order, effect that jumps once an hour.
Version gate: detect from `project.godot` `config/features`; preserve the
project's 4.3–4.8 version, never assume 4.8. ⚠ Versioned features are
marked; Godot 3.x shader code is out of scope (see Gotchas renames).

## Core patterns

### 1. Pick the type on line 1, write its outputs

```glsl
shader_type canvas_item;   // Sprite2D / TextureRect / Control: write COLOR
uniform vec4 tint : source_color = vec4(1.0);
uniform float scroll_speed : hint_range(0.0, 2.0) = 0.3;

void fragment() {
	vec2 uv = UV + vec2(TIME * scroll_speed, 0.0);
	COLOR = texture(TEXTURE, uv) * tint;   // TEXTURE = node's own texture
}
```

Why: `spatial` writes `ALBEDO`/`EMISSION`/`ROUGHNESS`/`METALLIC` in
`fragment()`, moves geometry in `vertex()`, replaces lighting in `light()`.
`particles` process writes `VELOCITY`/`TRANSFORM`/`COLOR`. `sky`/`fog` and
⚠ 4.7+ `texture_blit` (for `DrawableTexture2D` only) exist too.

### 2. Spatial rim that stays opaque

```glsl
shader_type spatial;
uniform vec4 base_color : source_color = vec4(0.2, 0.5, 1.0, 1.0);
uniform vec3 rim_color : source_color = vec3(0.6, 0.8, 1.0);
uniform float rim_power : hint_range(0.5, 8.0) = 3.0;

void fragment() {
	ALBEDO = base_color.rgb;
	float rim = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), rim_power);
	EMISSION = rim_color * rim;      // no ALPHA write: stays opaque
}
```

Why: never reading/writing `ALPHA` keeps the material in the opaque pass.

### 3. Screen-reading post effect (4.x hint, not `SCREEN_TEXTURE`)

```glsl
shader_type canvas_item;
uniform sampler2D screen_tex : hint_screen_texture, filter_linear_mipmap;
// hint_depth_texture likewise; hint_normal_roughness_texture is Forward+ only.

void fragment() {
	vec4 c = texture(screen_tex, SCREEN_UV);
	COLOR = c;   // sample neighbouring SCREEN_UV offsets for blur etc.
}
```

Why: 3.x's `SCREEN_TEXTURE`/`DEPTH_TEXTURE` are gone; declare the hint and
sample with `SCREEN_UV` / `SCREEN_PIXEL_SIZE`.

### 4. Render modes, varying, uniforms from code

```glsl
shader_type spatial;
render_mode unshaded, cull_disabled;   // comma-separated, after the type
varying vec3 world_pos;
void vertex()   { world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() { ALBEDO = fract(world_pos); }
```

```gdscript
material.set_shader_parameter("scroll_speed", 0.5)  # get_: same name
```

Why: `source_color` hints are colour-managed; bare colour uniforms are raw
linear and look washed out or dark. In a `.tscn`, wiring is plain text:
`shader_parameter/<name> = <value>` on the `ShaderMaterial` sub-resource.

### 5. UVs that wrap

Why: scrolling needs repetition — `texture_repeat` on the `CanvasItem`, or
declare your own `uniform sampler2D tex : repeat_enable;`. Without it,
samples outside [0,1] clamp to the edge.

## Gotchas

- Purple/error screen ≠ compile check passed → `load()` is lazy: a `Shader`
  creates its GPU object on first use, so it can load fine and still fail to
  compile (and render a fallback/error material) → force compilation (see
  Verification) and grep the log; eyeballing is not a compile verdict.
- `SHADER ERROR` / `Shader compilation failed` → syntax error, unknown
  built-in, wrong output variable, or bad hint → read the line after the
  `compiling <path>` print in the log; fix that shader.
- Colour uniforms without `source_color` look washed out/dark → treated as
  raw linear values → add `: source_color`.
- Object draws in wrong order, casts no shadow, skips SSAO → the spatial
  shader reads or writes `ALPHA` (even always `1.0`), moving the whole
  material to the transparent pipeline → for hard cut-outs set
  `ALPHA_SCISSOR_THRESHOLD` instead, which stays in the opaque pass.
- Assigning `COLOR` in a spatial `fragment()` is a compile error → `COLOR`
  is the read-only vertex colour there → write `ALBEDO`.
- Scrolled/warped UVs smear at edges → sampling outside [0,1] clamps
  without `repeat_enable` / `texture_repeat` (Pattern 5).
- Effect jumps once an hour → `TIME` wraps at
  `rendering/limits/time/time_rollover_secs` (3600 s default) → pick periods
  dividing the rollover, or feed your own time uniform.
- 3.x → 4.x renames: `SCREEN_TEXTURE`/`DEPTH_TEXTURE` removed (use hints
  above); `hint_color`/`hint_albedo` → `source_color`; `hint_white`/
  `hint_black` → `hint_default_white`/`hint_default_black`; canvas_item
  `vertex()` `MODELVIEW_MATRIX` → `MODEL_MATRIX` / `CANVAS_MATRIX` /
  `SCREEN_MATRIX`.
- `discard` breaks early depth testing, costs on some GPUs → reserve it
  for true cut-outs; prefer alpha/scissor where the blend mode allows.
- ⚠ 4.7+ `texture_blit` shaders exist only for `DrawableTexture2D` — do not
  wire one to a normal node; ⚠ 4.8 compositor effects after the transparent
  pass need resolved depth (`access_resolved_depth`) before debugging.

## Verification

Compile check — `load()` alone does not compile, so force it with
`get_shader_uniform_list()`. Runnable SceneTree runner (save under
`res://tests/`):

```gdscript
extends SceneTree

func _initialize() -> void:
	var paths := _find("res://", "gdshader")
	for path in paths:
		print("compiling ", path)  # a SHADER ERROR prints right after this
		var shader := load(path) as Shader
		shader.get_shader_uniform_list()  # forces the lazy compile
	print("Compiled %d shaders" % paths.size())
	quit(0)

func _find(dir: String, ext: String) -> PackedStringArray:
	var found := PackedStringArray()
	for file in DirAccess.get_files_at(dir):
		if file.get_extension() == ext:
			found.append(dir.path_join(file))
	for sub in DirAccess.get_directories_at(dir):
		if not sub.begins_with("."):       # skips .godot/ and hidden dirs
			found.append_array(_find(dir.path_join(sub), ext))
	return found
```

Run it, plus the negative control:

```bash
godot --headless --path . --import   # fresh clone: first, so types resolve
godot --headless --path . --script res://tests/compile_shaders.gd \
	> shaders.log 2>&1
grep -nE "SHADER ERROR|Shader compilation failed|SCRIPT ERROR|^ERROR:" \
	shaders.log
# Negative control: temporarily break one shader's syntax, re-run, and
# confirm a SHADER ERROR line appears; restore it and re-run green.
# A harness that cannot see a deliberately broken shader proves nothing.
```

Pass criterion: every `compiling <path>` line is followed by no error, the
negative control produced a greppable `SHADER ERROR`, and the final grep is
empty. Exit-code doctrine: the process exit code reflects only the runner's
`quit()` — Godot exits 0 after shader/script errors, so grep the log and
fail on any hit regardless of exit code. ⚠ `--check-only` also fails on
autoload identifiers; it is not a substitute for this run.

Honesty limit: headless uses a dummy renderer that still runs the engine's
shader compiler (syntax, unknown built-ins, wrong outputs, bad hints all
report) but no GPU driver and no real rendering method. It cannot prove
visual correctness, blending/sorting/shadow appearance, or performance.
Run the project's renderer (Forward+/Mobile/Compatibility) on hardware and
inspect frames; label anything unrun as unproved. Shaders embedded in a
`.tscn` as sub-resources are not files — smoke-run that scene
(`--quit-after 10`) and grep the same way. Paths are case-sensitive in
exports (`res://FX/...` ≠ `res://fx/...` on Linux/PCK).

## Boundaries

This file covers Godot shading-language syntax, pipeline placement, and
compile proof only. Lighting, `StandardMaterial3D`, and environment setup
live in `essentials-3d-patterns.md` (same folder); effect maths (dissolve,
outline, toon ramps) is a separate technique topic. Scene/autoload
structure is in `structure-scenes-autoloads.md`; test/CI placement in
`testing.md`; gates and antipatterns in `gates-and-antipatterns.md`;
export rules, read-only `res://`, and `.uid`/`.import` movement in
`export-ci-security.md`.
