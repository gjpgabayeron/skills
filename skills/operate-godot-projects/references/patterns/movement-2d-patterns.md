# 2D movement patterns (Godot 4.x)

Loaded for: `CharacterBody2D` won't move, land or jump; `is_on_floor()`
is always false; platformer, top-down, slope or one-way motion.

Version gate: detect the project version from `project.godot`
`config/features` first and preserve it (4.3–4.8); never assume 4.8.
⚠ Version-gated facts below carry their version. Godot 3.x is out of
scope.

## Core patterns

- Preflight first: root is `CharacterBody2D` with a `CollisionShape2D` /
  `CollisionPolygon2D` child, and every action name used exists under
  `[input]`. Prefer named actions + `Input.get_vector()` over keycodes.

```gdscript
for a in ["jump", "move_left", "move_right", "move_up", "move_down"]:
	if not InputMap.has_action(a):
		push_warning("Missing InputMap action: %s" % a)
```

- Platformer (`MOTION_MODE_GROUNDED`, default): set `velocity`, then call
  `move_and_slide()` once per `_physics_process()`. No `* delta` — the
  call applies the physics step itself and writes velocity back after
  collisions. `* delta` belongs only where you accumulate velocity
  (gravity, acceleration ramps).

```gdscript
extends CharacterBody2D

@export var speed := 200.0
@export var jump_velocity := -400.0

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	if Input.is_action_just_pressed("jump") and is_on_floor():
		velocity.y = jump_velocity
	var dir := Input.get_axis("move_left", "move_right")
	if dir != 0.0:
		velocity.x = dir * speed
	else:
		velocity.x = move_toward(velocity.x, 0.0, speed)
	move_and_slide()
```

- ⚠ `get_gravity()` exists since 4.3. For a tunable fall speed ignoring
  the project setting, use an exported `Vector2(0, gravity)` instead.
- For weight, ramp: `velocity.x = move_toward(velocity.x, dir * speed,`
  `rate * delta)` with accel when input is held, friction when not.
- `is_on_floor()` / `is_on_wall()` / `get_wall_normal()` /
  `get_slide_collision(i)` describe the **last** `move_and_slide()`, not
  the current tick. Read them after the call — or knowingly use the
  previous tick's result, as the jump check above does.
- Top-down: `MOTION_MODE_FLOATING` has no floor/ceiling; every hit is a
  wall and slides keep constant speed.

```gdscript
func _ready() -> void:
	motion_mode = CharacterBody2D.MOTION_MODE_FLOATING

func _physics_process(_delta: float) -> void:
	# get_vector applies action deadzones and caps length at 1.
	var input := Input.get_vector("move_left", "move_right",
			"move_up", "move_down")
	velocity = input * speed
	move_and_slide()
```

- React post-slide: loop `get_slide_collision_count()`, test
  `get_slide_collision(i).get_collider()` (group, class, method).
- Manual response instead of sliding: `move_and_collide(velocity *`
  `delta)` — this one takes per-frame motion; bounce with
  `velocity.bounce(collision.get_normal())`. `move_and_collide(m, true)`
  is test-only, no move.
- Slopes: `floor_snap_length` (default 1 px — raise to stay glued downhill),
  `floor_stop_on_slope` (true; stops idle slide), `floor_max_angle` (45°;
  steeper = wall), `floor_constant_speed` (false), `max_slides` (4),
  `safe_margin` (0.08), `slide_on_ceiling` (true). `up_direction` defaults
  `Vector2.UP` (defines floor/wall/ceiling).
- Moving platforms: `AnimatableBody2D` moved by animation/code with
  `sync_to_physics` on (default). Riders are carried by their own
  `move_and_slide()`; `platform_floor_layers` picks carrying floors,
  `platform_on_leave` (default add velocity) decides exit momentum.
- One-way: `one_way_collision = true` on the shape. ⚠ 4.7+ adds
  `one_way_collision_direction` (default `Vector2(0, 1)`: land on top,
  pass from below); before that, direction was the shape's local down,
  so rotate the node for one-way walls. Raise
  `one_way_collision_margin` (default 1) if fast bodies drop through.
  Drop-through: clear the platform layer from the body mask for a few
  physics frames via `set_collision_mask_value(layer, false)`, restore.

## Gotchas

- Character crawls → `velocity` was multiplied by `delta`. Fix:
  `move_and_slide()` takes no arguments and no delta; only
  `move_and_collide()` takes per-frame motion.
- `is_on_floor()` always false → floating mode, `up_direction` not
  `Vector2.UP`, no collision shape, floor layer outside the body mask,
  or `move_and_slide()` hasn't run yet this tick (reports last call).
- Falls through floor / teleports → code sets `position +=` /
  `global_position =`, bypassing collision. Move via `velocity` only;
  direct position sets are for respawns.
- Jitter / frame-rate-dependent motion → movement in `_process()`.
  Use `_physics_process()`; for smooth visuals at high refresh, enable
  `physics/common/physics_interpolation` instead of moving there.
- Slides downhill while idle → snap too short or stop-on-slope off.
  Raise `floor_snap_length`; keep `floor_stop_on_slope` on (default).
- 3.x code won't parse → `move_and_slide(velocity, Vector2.UP)` is
  gone in 4.x. Set `velocity` / `up_direction` properties; call
  `move_and_slide()` with no arguments.
- Log: `The InputMap action "jump" doesn't exist` and input ignored →
  action missing from `project.godot` `[input]`. ⚠ A test harness that
  auto-adds blank actions can pass while the game fails — read its
  `note:` lines and fix the Input Map itself.
- ⚠ 4.8 new projects: gamepad input ignored when unfocused by default
  (`input_devices/joypads/ignore_joypad_on_unfocused_application`).
  Focus the window and retry before changing controller code.

## Verification

Lightweight `SceneTree` check only — never add a test framework unasked
(see Boundaries). Run `--import` first on a fresh clone; ⚠ `--check-only`
fails on autoload identifiers before import builds the class cache.

```bash
godot --headless --path . --import
godot --headless --path . --script res://tests/test_controller.gd \
	-- res://player.tscn > run.log 2>&1; echo exit=$?
grep -E 'SCRIPT ERROR|^ERROR:' run.log && echo LOG-FAIL
```

Minimal runner logic (adapt action names to the project; grounded
branch shown, floating branch asserts both-axis motion + no drift):

```gdscript
extends SceneTree

var failed := 0

func _initialize() -> void:
	await process_frame
	var player := (load("res://player.tscn") as PackedScene
			).instantiate() as CharacterBody2D
	check(player != null, "player root is CharacterBody2D")
	if player == null:
		quit(1)
		return
	var floor := StaticBody2D.new()
	floor.collision_layer = player.collision_mask
	var fs := CollisionShape2D.new()
	fs.shape = WorldBoundaryShape2D.new()
	floor.add_child(fs)
	floor.position = Vector2(0, 64)
	root.add_child(floor)
	root.add_child(player)
	for i in 120:
		await physics_frame
		if player.is_on_floor():
			break
	check(player.is_on_floor(), "lands within 120 physics frames")
	Input.action_press("jump")
	await physics_frame
	await physics_frame
	Input.action_release("jump")
	check(player.velocity.y < 0.0, "jump gives upward velocity")
	print("controller checks failed: %d" % failed)
	quit(1 if failed > 0 else 0)

func check(ok: bool, label: String) -> void:
	print(("ok   " if ok else "FAIL ") + label)
	failed += 0 if ok else 1
```

Pass criterion: exit code 0, no `SCRIPT ERROR|^ERROR:` hits in the log,
and `failed: 0` printed. ⚠ Exit-code doctrine: Godot's exit code
reflects only the runner's `quit()` call; script errors and assert
failures can leave exit 0, so grep the log and fail on hits regardless
of exit code. Commit `*.import` files and `.uid` sidecars (4.4+) with
their sources; never commit `.godot/`.

## Boundaries

Gate wiring and test-framework detection stay in `testing.md` and
`gates-and-antipatterns.md`; style gates and the Input Map audit stay
in `scripting-and-input.md`; scene, autoload and `.uid`/`.import`
hygiene stay in `structure-scenes-autoloads.md`. This file covers
controller patterns only — those refs win on conflict.
