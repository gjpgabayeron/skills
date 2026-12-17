# Animation patterns (Godot 4.x)

Loaded for: `AnimationPlayer` won't play, `travel()` does nothing, wrong
clip/state name, tween snaps back or stalls, blend parameter path wrong.
Version gate: detect from `project.godot` `config/features`; preserve the
project's 4.3–4.8 version, never assume 4.8. ⚠ Versioned APIs are marked;
Godot 3.x is out of scope (no `Tween` node, no `yield`).

## Core patterns

One owner per property: `AnimationPlayer` stores clips, an active
`AnimationTree` plays them, `Tween` does short code-driven moves.

- **Direct clip:** `anim.play("attack")` then
  `await anim.animation_finished` (clip must not loop — see Gotchas).
  Simplest correct path when no blending/state graph is needed.
- **State machine:** `playback.travel(&"run" if moving else &"idle")`
  from gameplay state (velocity/floor/contact) each physics tick, not raw
  input. `travel()` follows enabled transitions; repeating the current
  state does not restart it. `playback.start(&"idle")` jumps directly.
- **Blend parameters:** root `parameters/blend_position`; a named child
  inserts its name (`parameters/Move/blend_position`,
  `parameters/conditions/is_dead`). The Inspector lists real paths.
- **One-shot / Call Method / flipbooks:** `AnimationNodeOneShot`
  (`parameters/Shot/request`) fires a hit over a base clip; Call Method
  tracks give frame-exact hits (key a method that emits any signal — no
  signal track exists); `AnimatedSprite2D` + `SpriteFrames` for sheets.

```gdscript
@onready var tree: AnimationTree = $AnimationTree
@onready var playback: AnimationNodeStateMachinePlayback = \
		tree.get("parameters/playback")
```

```gdscript
func pop_in(node: Control) -> void:      # Tween: create_tween()
	node.pivot_offset_ratio = Vector2(0.5, 0.5)   # ⚠ since 4.6
	node.scale = Vector2.ZERO
	node.modulate.a = 0.0                 # tween "modulate:a", not "modulate"
	var tw := create_tween().set_parallel(true)
	tw.tween_property(node, "scale", Vector2.ONE, 0.2) \
		.set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(node, "modulate:a", 1.0, 0.2)
	await tw.finished                     # or tw.kill() to cancel
```

Why: one tween per animation, steps added the same frame, kill the old.
⚠ 4.7+: `tween_await(signal).set_timeout(s)` waits, then continues anyway.

## Gotchas

- Nothing animates, `travel()` does nothing → `AnimationTree.active` false,
  or `anim_player` empty/wrong node → fix both before touching clips.
- Target reached but graph disconnected → `travel()` teleports when no
  enabled route exists → reaching it proves nothing; test the ordered route.
- `Animation not found` / `No such node` in log → clip or `travel()` name
  missing → fix the name; grep the log (Verification).
- `await anim.animation_finished` never returns → clip loops; looping clips
  don't emit it → await a non-looping clip or a Call Method key.
- `play("run")` doesn't restart the running clip → `stop()` first or
  `seek(0.0, true)`. An active tree also overrides `AnimationPlayer.play()`
  on its clips → change state through the tree.
- Wrong parameter path → root is `parameters/playback`; named child inserts
  its name (`parameters/Move/blend_position`).
- `Tween (bound to ...): started with no Tweeners` → no steps added that
  frame (often an early return) → create it just before adding steps.
  Sibling: `Infinite loop detected` → `set_loops()` (0 = forever) on
  zero-time steps → add `tween_interval()`.
- Tween stalls/vanishes, or `"modulate"` resets other channels → bound node
  outside tree/freed (use `get_tree().create_tween()`, `kill()` old), or
  tween `"modulate:a"` instead of `"modulate"`.
- Container-child scale/rotation tween snaps back → containers reset child
  transforms → ⚠ 4.7+: `offset_transform_enabled = true`, tween
  `offset_transform_scale`/`_rotation`/`_position` (visual only).
- Call Method keys dead in editor preview → suppressed for safety → test
  in the running game. ⚠ 4.8: `AnimationNodeBlendSpace2D.triangles`
  removed → custom-editor code uses access methods instead.

## Verification

Ordered-route check (flat root state machine; missing tree skips tree
checks). Asserts an enabled path between consecutive states _before_
`travel()` — catches the teleport. SceneTree runner under `res://tests/`:

```gdscript
extends SceneTree
const SCENE := "res://player.tscn"
const CLIPS := ["idle", "run", "attack"]  # every play() name in code
const STATES := [&"idle", &"run"]         # one intended ordered route
var failed := 0

func _initialize() -> void:
	await process_frame
	var packed := load(SCENE) as PackedScene
	if packed == null or not packed.can_instantiate():
		push_error("cannot instantiate %s" % SCENE)
		quit(1)
		return
	var scene := packed.instantiate()
	scene.set_process(false)              # stop gameplay picking states
	scene.set_physics_process(false)
	root.add_child(scene)
	var anim := scene.get_node_or_null("AnimationPlayer") as AnimationPlayer
	check(anim != null, "AnimationPlayer exists")
	if anim:
		for clip: String in CLIPS:
			check(anim.has_animation(clip), "clip '%s'" % clip)
	var tree := scene.get_node_or_null("AnimationTree") as AnimationTree
	if tree:
		check(tree.active, "AnimationTree.active")
		var pb := tree.get("parameters/playback") \
				as AnimationNodeStateMachinePlayback
		var graph := tree.tree_root as AnimationNodeStateMachine
		if pb and graph:
			tree.callback_mode_process = \
					AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
			var prev := &""
			for state: StringName in STATES:
				check(graph.has_node(state), "state '%s'" % state)
				if not graph.has_node(state):
					break
				if prev == &"":
					pb.start(state)
				else:
					check(connected(graph, prev, state),
							"path '%s'->'%s'" % [prev, state])
					pb.travel(state)
				for i in 10:
					tree.advance(0.05)
				check(pb.get_current_node() == state, "reaches '%s'" % state)
				prev = state
	print("animation checks failed: %d" % failed)
	quit(1 if failed > 0 else 0)

func connected(g: AnimationNodeStateMachine, src: StringName,
		dst: StringName) -> bool:     # BFS over enabled transitions
	var pending: Array[StringName] = [src]
	var seen := {}
	while not pending.is_empty():
		var s: StringName = pending.pop_back()
		if s == dst:
			return true
		if seen.has(s):
			continue
		seen[s] = true
		for i in g.get_transition_count():
			var e := g.get_transition(i)
			if g.get_transition_from(i) == s and e.advance_mode != \
					AnimationNodeStateMachineTransition.ADVANCE_MODE_DISABLED:
				pending.append(g.get_transition_to(i))
	return false

func check(ok: bool, label: String) -> void:
	print(("ok   " if ok else "FAIL ") + label)
	if not ok:
		failed += 1
		push_error("FAIL " + label)
```

Run:

```bash
godot --headless --path . --import   # fresh clone: first, types resolve
godot --headless --path . --script res://tests/test_animation_states.gd \
	> anim.log 2>&1
grep -nE "SCRIPT ERROR|^ERROR:" anim.log
```

Pass: `animation checks failed: 0`, `quit(0)`, grep empty. Exit-code
doctrine: exit code reflects only the runner's `quit()` — Godot exits 0
after `SCRIPT ERROR`/`ERROR:` lines, so grep and fail on any hit. ⚠
`--check-only` fails on autoload identifiers; not a substitute. Proves
names/`active`/route, not pops or root-motion feel — inspect in play.
Paths are case-sensitive in exports (`Player.tscn` ≠ `player.tscn`).

## Boundaries

Clip/tree/tween usage only. Scene ownership, autoload order, `.uid`/`.import`
hygiene: `structure-scenes-autoloads.md`. Test placement/CI: `testing.md`.
Gates/antipatterns: `gates-and-antipatterns.md`. Export/read-only `res://`:
`export-ci-security.md`. Movement, camera feel, easing: separate topics.
