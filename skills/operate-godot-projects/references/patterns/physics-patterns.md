# Physics patterns (Godot 4.x)

Loaded for: bodies passing through each other; `body_entered` never
fires; a raycast hitting itself; RigidBody forces/teleports; choosing
a body type; Jolt behaviour differences.

Version gate: detect the project version from `project.godot`
`config/features` first and preserve it (4.3–4.8); never assume 4.8.
⚠ Jolt Physics is the default 3D engine for projects created since
4.6; older projects keep their stored engine. 2D always uses Godot's
own 2D engine. Godot 3.x is out of scope.

## Core patterns

- Pick the body by who moves it. Every body needs a non-empty
  `CollisionShape` / `CollisionPolygon` child.
  - `StaticBody2D/3D` — never moves (walls, floors).
  - `AnimatableBody2D/3D` — script/animation moves it; pushes others
    (platforms, doors). Move via position/animation, not solver.
  - `RigidBody2D/3D` — simulated; move with forces, impulses or
    `linear_velocity`, never `position`.
  - `CharacterBody2D/3D` — script-driven `velocity` + `move_and_slide()`.
  - `Area2D/3D` — detection only; can override gravity/damping.
    ⚠ Overrides (`gravity_space_override` + `gravity`, damp variants)
    do nothing while the override mode is `SPACE_OVERRIDE_DISABLED`
    (the default).
- Layers are what a body _is_; masks are what it _scans_. A detects B
  iff B's layer bit is in A's mask — detection can be one-directional.
  Bit n is `1 << (n - 1)`; code helpers are 1-based like the editor:
  `set_collision_layer_value(bit, on)`, `set_collision_mask_value(...)`.
  Name bits in `project.godot` so `.tscn` integers read sensibly:

```ini
[layer_names]
2d_physics/layer_1="player"
2d_physics/layer_2="walls"
3d_physics/layer_1="player"
```

- RigidBody control edges: `apply_central_impulse(v)` (instant),
  `apply_impulse(v, pos)` (adds spin), `apply_central_force(v)` (each
  `_physics_process`), `apply_torque_impulse(t)`,
  `linear_velocity = v` (sparingly), `freeze` +
  `freeze_mode = FREEZE_MODE_KINEMATIC|STATIC`, `gravity_scale = 0.0`.
  Teleport only inside the solver step:

```gdscript
extends RigidBody3D

var _teleport_to: Variant = null

func teleport(to: Transform3D) -> void:
	_teleport_to = to

func _integrate_forces(state: PhysicsDirectBodyState3D) -> void:
	if _teleport_to != null:
		state.transform = _teleport_to
		state.linear_velocity = Vector3.ZERO
		state.angular_velocity = Vector3.ZERO
		_teleport_to = null
```

2D: same shape with `PhysicsDirectBodyState2D`. Clamping belongs
here too: `state.linear_velocity.limit_length(max_speed)`.

- Overlaps: `Area` signals `body_entered` / `area_entered` need
  `monitoring` on the detector and `monitorable` on the detected one,
  plus overlapping bits.
- One-shot ray that skips the caster (space state is valid only during
  the physics step — call from `_physics_process`):

```gdscript
var space := get_world_2d().direct_space_state
var q := PhysicsRayQueryParameters2D.create(from, from + Vector2(0, 64))
q.collision_mask = 0b10                  # layer 2 only ("walls")
q.exclude = [get_rid()]                  # Array[RID], not nodes
var hit := space.intersect_ray(q)        # {} on miss
```

3D mirrors this (`PhysicsRayQueryParameters3D`, `get_world_3d()`).
Also available: `intersect_shape`, `intersect_point`, `cast_motion`,
`collide_shape` on both space states.

- `RayCast2D/3D` node: `target_position` (local), `enabled = true`;
  read `is_colliding()` / `get_collider()` / `get_collision_point()` /
  `get_collision_normal()`; `collide_with_areas` / `collide_with_bodies`
  scope it; `add_exception(node)` / `add_exception_rid(rid)` skip hits.
- Fast/thin targets: `continuous_cd` on the RigidBody — bool `true` in
  3D; in 2D an enum (`CCD_MODE_CAST_RAY`, or the more precise
  `CCD_MODE_CAST_SHAPE`). Or sweep with a ray/shape cast.
- One-way shapes: `one_way_collision = true`. ⚠ 4.7+ adds
  `one_way_collision_direction` (default `Vector2(0, 1)`); before that
  the blocked direction is the shape's local down. Joints connect two
  bodies via `node_a` / `node_b` paths (see Jolt note below).

## Gotchas

- Pass-through despite touching geometry → layer/mask mismatch first,
  missing/empty collision shape second, tunnelling third (`continuous_cd`).
- RigidBody moved by `position` → fights the solver: jitter, tunnelling.
  Use impulses/forces/`linear_velocity`, or `state.transform` inside
  `_integrate_forces` (Core patterns).
- RigidBody `body_entered` never fires → `contact_monitor = false`
  (default) or `max_contacts_reported == 0`. Enable both.
- `Area` doesn't fire → `monitoring` off, other Area `monitorable`
  off, or bits don't overlap. Log: `Function blocked during in/out`
  `signal` when toggling `monitoring` inside an enter/exit handler —
  fix with `set_deferred("monitoring", false)`.
- `get_overlapping_bodies()` empty right after spawn → lists update
  once per physics step. `await physics_frame`, or use the signals.
- RayCast stale/empty data → `enabled` false, read before the physics
  step, or moved this tick. Read in `_physics_process`; call
  `force_raycast_update()` after same-tick moves.
- Log: `Can't change this state while flushing queries` → body/shape
  added or removed inside a physics callback. Fix: `call_deferred` /
  `set_deferred`.
- ⚠ Jolt (3D, default since 4.6 for new projects; check
  `[physics] 3d/physics_engine="Jolt Physics"` — no line means
  GodotPhysics3D) differences:
  - `face_index` is always `-1` in ray results. Need it:
    `physics/jolt_physics_3d/queries/enable_ray_cast_face_index=true`
    (≈25% more memory for `ConcavePolygonShape3D`).
  - Single-body joint limits invert after an engine switch: Jolt
    treats the lone body as `node_b` (world as `node_a`); move it to
    the expected slot, or set
    `physics/jolt_physics_3d/joints/world_node` for old projects.
  - Joint soft-limit props are no-ops under Jolt (`bias`/`damping`/
    `impulse_clamp` on Pin; `bias`/`softness`/`relaxation` on Hinge and
    ConeTwist; `angular_*` + limit softness/restitution/damping on
    Slider; limit softness/restitution/damping/erp on Generic6DOF).
    Godot warns on non-default values.
  - Frozen kinematic `RigidBody3D` reports no contacts even with
    `max_contacts_reported > 0` → `physics/jolt_physics_3d/simulation/`
    `generate_all_kinematic_contacts` if gameplay needs them.
  - Shape `margin` shrinks instead of padding; normals can look odd on
    small shapes. Effective margin:
    `physics/jolt_physics_3d/collisions/collision_margin_fraction`.
  - `Area3D` fires `body_entered` for `SoftBody3D` under Jolt — filter
    with layers/masks if old behaviour is expected.
  - ⚠ 4.7 sign flip: under Jolt, 4.7 reads `WorldBoundaryShape3D`
    `plane.d` with Godot's sign convention, opposite of 4.6 — flip the
    sign of `d` in floors tuned on 4.6, or the floor sits at the wrong
    height. Jolt also caps effective plane size
    (`physics/jolt_physics_3d/limits/world_boundary_shape_size`), so
    far-from-origin bodies can fall off an "infinite" floor.

## Verification

Lightweight `SceneTree` check only — never add a test framework
unasked (see Boundaries). `--import` first on a fresh clone; ⚠
`--check-only` fails on autoload identifiers before import builds the
class cache. Physics runs normally under `--headless`.

```bash
godot --headless --path . --import
godot --headless --path . --script res://tests/test_physics.gd \
	> run.log 2>&1; echo exit=$?
grep -E 'SCRIPT ERROR|^ERROR:' run.log && echo LOG-FAIL
```

```gdscript
extends SceneTree

func _initialize() -> void:
	var level: Node = load("res://levels/test_arena.tscn").instantiate()
	root.add_child(level)
	for i in 3:                       # overlaps update per physics step
		await physics_frame
	var hurtbox: Area2D = level.get_node("Hurtbox")
	var player: Node2D = level.get_node("Player")
	var ok := hurtbox.overlaps_body(player)
	print("hurtbox sees player: ", ok)
	quit(0 if ok else 1)
```

Pass criterion: exit code 0, no `SCRIPT ERROR|^ERROR:` hits, and the
check prints true (for variants: crate rests at expected Y after N
frames; ray hits the wall, not the caster). ⚠ Exit-code doctrine:
Godot's exit code reflects only the runner's `quit()` call; script
errors and assert failures can leave exit 0, so grep the log and fail
on hits regardless of exit code. With a display,
`godot --path . --debug-collisions` shows geometry. Never commit
`.godot/`, credentials or keys; commit `*.import` / `.uid` (4.4+) with
their sources.

## Boundaries

Gate wiring and test-framework detection stay in `testing.md` and
`gates-and-antipatterns.md`; GDScript style and input audit stay in
`scripting-and-input.md`; scene, autoload and `.uid`/`.import` hygiene
stay in `structure-scenes-autoloads.md`. This file covers physics
patterns only — those refs win on conflict.
