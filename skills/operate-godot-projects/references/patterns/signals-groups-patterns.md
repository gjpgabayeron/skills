# Signals and groups patterns (Godot 4.x)

Loaded for: signal decoupling, handlers firing twice/never,
"already connected", `.tscn` `[connection]`, groups, event buses.

Version gate: detect from `project.godot` `config/features` first
(4.3–4.8), preserve it, never assume 4.8. ⚠ Gated: typed dicts
4.4+, `CONNECT_APPEND_SOURCE_OBJECT`/`..._args` 4.5+. 3.x: out.

## Core patterns

- **Direction first:** child emits upward (past-tense: `collected`);
  parent connects. Calling an owned child is a method call, not a
  signal. Typed signals; emit exactly the declared args.
- **Editor wiring is `.tscn` text:** `from`/`to` are root-relative;
  `method` must exist on the `to` script:

```ini
[node name="Goblin" type="CharacterBody2D" parent="Enemies" groups=["enemies"]]

[connection signal="pressed" from="Button" to="." method="_on_pressed"]
```

### 1. Emit upward, connect from parent

```gdscript
# coin.gd — reusable pickup; ignorant of player/HUD
extends Area2D
signal collected(value: int)

func _ready() -> void:
	body_entered.connect(_on_body_entered)

func _on_body_entered(body: Node2D) -> void:
	if body.is_in_group("player"):
		collected.emit(10)
		queue_free()
```

```gdscript
# level.gd — parent wires coins to game state
func _ready() -> void:
	for coin in get_tree().get_nodes_in_group("coins"):
		coin.collected.connect(_on_coin_collected)

func _on_coin_collected(value: int) -> void:
	GameState.add_score(value)
```

Why: coin reusable; level owns consequences. Prefer `.emit(…)`.

### 2. One-shot, deferred, bound/unbound

```gdscript
func _ready() -> void:
	$Door.opened.connect(_on_door_opened, CONNECT_ONE_SHOT)
	$RedButton.pressed.connect(_on_button.bind("red"))
	sig.connect(cb, CONNECT_ONE_SHOT | CONNECT_DEFERRED)
```

Flags: `CONNECT_ONE_SHOT` auto-disconnects; `CONNECT_DEFERRED`
idle-time (avoids "flushing queries"); `CONNECT_PERSIST` saved
with scene; `CONNECT_REFERENCE_COUNTED` counts duplicates.
⚠ 4.5+ `CONNECT_APPEND_SOURCE_OBJECT` appends emitter last.

### 3. Groups: broadcast

```gdscript
func pause_all_enemies() -> void:
	get_tree().call_group("enemies", "set_paused", true)
```

API: `add_to_group(…)` (2nd arg persistent), `remove_from_group`,
`is_in_group`, `get_nodes_in_group`, `get_first_node_in_group`,
`call_group`/`call_group_flags`, `set_group(…)`. ⚠ `call_group`
silently skips missing methods — prefer typed signals there.

### 4. Event bus autoload

```gdscript
# Events.gd (autoload) — declarations only
extends Node
signal player_died
signal level_completed(level_id: int)
# Emit: Events.player_died.emit()
# Listen: Events.player_died.connect(_on_player_died)
```

Why: cross-scene events; audit in `structure-scenes-autoloads.md`.

### 5. Await a signal with timeout ⚠ 4.5+

No built-in timeout: race signal vs timer via one helper signal.
⚠ `..._args` needs 4.5+. One race per node (shared helper).

```gdscript
signal _race_finished(signal_won: bool)

func await_signal_or_timeout(sig: Signal, seconds: float) -> bool:
	var on_signal := func(..._args: Array) -> void: _race_finished.emit(true)
	var on_timeout := func() -> void: _race_finished.emit(false)
	var timer := get_tree().create_timer(seconds)
	var tsig := timer.timeout
	sig.connect(on_signal, CONNECT_ONE_SHOT)
	tsig.connect(on_timeout, CONNECT_ONE_SHOT)
	var won: bool = await _race_finished
	if sig.is_connected(on_signal):
		sig.disconnect(on_signal)
	if tsig.is_connected(on_timeout):
		tsig.disconnect(on_timeout)
	return won
```

## Gotchas

- **`Signal '…' is already connected…`** → same method twice
  (engine keeps one). → Guard `if not sig.is_connected(cb):`.
- **Fires once per connect, silently** → each lambda is a new
  Callable; duplicates stack. → Store it, or connect a method.
- **`Lambda capture at index 0 was freed`** → lambda owned by its
  creating script, not captures. → Disconnect it; prefer methods.
- **`Error calling from signal … Method expected N argument(s)`**
  → arity mismatch; `emit()` doesn't validate. → Emit exactly those.
- **Never fires, no error** → emit-before-connect, one-shot spent,
  receiver freed, pooled node re-entered. → Connect in `_ready()`/
  `_enter_tree()` guarded; trace emit → receiver → effect.
- **`[connection]` to missing method fails silently** → loads,
  emits nothing. → Verify each `method=` exists on `to` script
  (case-sensitive), or assert dead connections (Verification).
- **3.x connect gone** → `connect("died", self, "_on_died")` invalid
  in 4.x. → `died.connect(_on_died)` (`Object.connect`+`Callable` ok).
- **Groups leak across scenes** → SceneTree-global, not per
  scene; shared `"enemies"` = shared membership. → Namespace
  names where isolation matters.
- **Physics handler tree-mutation errors** → immediate add/remove
  in handler. → `CONNECT_DEFERRED` or `call_deferred()`.
- **Moves break connections** → `.tscn` paths are text, case-sensitive
  (Windows hides wrong case; Linux/PCK breaks). ⚠ 4.4+: move `.uid` too.

## Verification

Lightweight `SceneTree` runner — no framework added (`testing.md`).
Import first; counts connections + dead incoming ones:

```gdscript
extends SceneTree
func _initialize() -> void:
	var level: Node = load("res://level.tscn").instantiate()
	root.add_child(level) # parent _ready() connects coins
	await process_frame
	var failed := 0
	var coin: Node = get_first_node_in_group("coins")
	if coin == null or coin.collected.get_connections().size() != 1:
		failed += 1
		push_error("coin.collected should have exactly one connection")
	for n in [level] + level.find_children("*", "", true, false):
		for c in n.get_incoming_connections():
			if not c.callable.is_valid():
				failed += 1
				push_error("dead connection on %s" % n.name)
	print("Results: %d failed" % failed)
	quit(1 if failed > 0 else 0)
```

```bash
godot --headless --path . --import
godot --headless --path . --script res://tests/test_signals.gd > run.log 2>&1
echo "exit=$?"
grep -nE "SCRIPT ERROR|^ERROR:" run.log
```

⚠ `--check-only` fails autoload-naming scripts. `--import` +
runner registers autoloads and proves wiring. To check effect,
emit in the runner and assert resulting state.

**Pass:** `Results: 0 failed`, exit 0, grep empty — second run
still exactly one connection (dupes surface on run two).

Exit-code doctrine: exit reflects only runner `quit()`; errors/
asserts can leave 0 — grep `SCRIPT ERROR|^ERROR:`, fail on hits.

## Boundaries

Autoload/`.tscn` ops: `structure-scenes-autoloads.md`. GDScript
syntax: GDScript patterns file. Gates/input:
`scripting-and-input.md`. Ladders: `gates-and-antipatterns.md`.
Tests: `testing.md`. Export/CI/secrets: `export-ci-security.md`.
