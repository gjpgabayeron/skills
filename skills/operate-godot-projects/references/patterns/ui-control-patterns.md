# UI Control patterns (Godot 4.x)

Loaded for: UI overlapping or drifting on resize; buttons ignoring
keyboard/gamepad; an invisible panel swallowing clicks; anchors,
Containers, Theme or focus wiring for menus and HUDs.

Version gate: detect the project version from `project.godot`
`config/features` first and preserve it (4.3–4.8); never assume 4.8.
⚠ Focus behaviour and its setting name changed across 4.6–4.8 (below);
name the setting for the detected version. Godot 3.x is out of scope.

## Core patterns

- Read stretch settings first — `[display]` in `project.godot`:
  `window/size/viewport_width` / `viewport_height` (base size),
  `window/stretch/mode`, `window/stretch/aspect`. ⚠ Engine defaults:
  base 1152×648; ≤4.6 new projects default to `disabled` stretch /
  `keep` aspect. 1920×1080 + `canvas_items` + `expand` is a docs
  recipe, not a default — audit stored values, never "fix" unasked.
- UI is `Control` nodes, not `Node2D`. HUDs go under a `CanvasLayer`
  so the game camera does not move them; a Full Rect `Control` inside
  it fills the viewport regardless of world scrolling.
- Anchors are fractions (0.0–1.0) of the parent rect; offsets are pixels
  from the anchored point. `(0,0,0,0)` = fixed size tracking top-left;
  `(0,0,1,1)` (Full Rect) resizes with parent. Set both from code —
  assigning `anchor_*` alone keeps old offsets and won't snap:

```gdscript
set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
```

- Inside a Container (`VBox`/`HBox`/`Grid`/`Margin`/`Center`/`Panel`/
  `Scroll`/`Tab`/`AspectRatio`/`Split`/`Flow`), the container owns
  child position and size; steer with size flags, not anchors:
  `SIZE_FILL`, `SIZE_EXPAND` (combine: `SIZE_EXPAND_FILL`),
  `SIZE_SHRINK_BEGIN|CENTER|END`, `size_flags_stretch_ratio`.
  In a `.tscn`, keep whatever `layout_mode` Godot wrote — it records
  whether anchors or a parent container drive the node.
- ⚠ 4.7+: nudge/animate a container child via `offset_transform_*`
  (`offset_transform_enabled = true`, then position/rotation/scale;
  pivot `offset_transform_pivot_ratio`). Containers overwrite plain
  `position`/`rotation`/`scale` on every sort; with
  `offset_transform_visual_only` (default true) input still hits the
  untransformed rect.
- Menu skeleton: connect once, give the first control focus on open
  so keyboard/gamepad navigation works immediately.

```gdscript
extends VBoxContainer

func _ready() -> void:
	for child in get_children():
		if child is Button:
			child.pressed.connect(_on_pressed.bind(child.name))
	if get_child_count() > 0:
		(get_child(0) as Control).grab_focus()
```

- One `Theme` for the project: `gui/theme/custom="res://ui/theme.tres"`
  in `project.godot`, or `theme` on the top Control — children inherit.
  `add_theme_*_override` only for exceptions. Building in code;
  `StyleBoxTexture` (9-patch) / `StyleBoxEmpty` cover other needs:

```gdscript
var theme := Theme.new()
theme.set_color("font_color", "Button", Color.WHITE)
theme.set_font_size("font_size", "Button", 18)
var sb := StyleBoxFlat.new()
sb.bg_color = Color(0.1, 0.1, 0.15)
sb.set_corner_radius_all(8)
sb.set_content_margin_all(12)
theme.set_stylebox("normal", "Button", sb)
control.theme = theme
```

- Focus: `focus_mode = FOCUS_ALL` for anything a gamepad must reach
  (plain `Control` defaults to `FOCUS_NONE`; `FOCUS_CLICK` mouse-only).
  Set `focus_neighbor_*` / `focus_next` only where the geometry guess
  is wrong. Default `ui_*` actions drive focus movement.
- ⚠ 4.6 focus decoupling: mouse/touch focus no longer draws the focus
  outline; it appears on attempted keyboard navigation.
  `grab_focus(true)` hides focus (the `hide_focus` parameter). Debug
  "invisible" focus with `has_focus(ignore_hidden_focus = false)`.
  ⚠ Setting renamed: `gui/common/always_show_focus_state` (4.6) →
  `gui/common/show_focus_state_on_pointer_event` (4.7/4.8; enum
  Never / Text Input Controls (default) / Always).
- Common signals: `Button.pressed` / `toggled`, `LineEdit.text_submitted`
  / `text_changed`, `value_changed` (sliders/spinboxes), `item_selected`
  (lists/options), `Control.gui_input(event)` for custom handling.

## Gotchas

- Manual position inside a Container never sticks → container sorting
  overwrites it. Use size flags, or ⚠ 4.7+ `offset_transform_*`.
- Panel won't snap to a preset → only anchors were set; offsets kept
  the old rect. Use `set_anchors_and_offsets_preset(...)`.
- UI under `Node2D` themes/anchors/focuses wrong → move it into a
  `Control` subtree (`CanvasLayer` for HUDs).
- Gamepad/keyboard does nothing → nothing has focus. `grab_focus()` on
  open; ⚠ `grab_focus()` on a `FOCUS_NONE` control only warns —
  set `FOCUS_ALL` first.
- Invisible full-rect panel swallows clicks → `mouse_filter = STOP`
  (default). Set `MOUSE_FILTER_IGNORE` on decorative panels and HUD roots.
- Cramped/off-screen on ultrawide or 4:3 → stretch `aspect=keep` (bars)
  or a corner anchor where an edge anchor was meant. Test at the
  _stretched_ sizes the UI actually gets (Verification), not window sizes.
- Restyling is painful → many per-node theme overrides. Centralise in
  one `Theme`; overrides only as exceptions.
- ⚠ 4.6+ "focus outline bug" after upgrade → decoupled pointer focus
  (Core patterns), possibly worsened by the 4.7 setting rename. Name
  the version-correct setting before touching navigation code.
- ⚠ 4.8: new projects default to Balloon focus navigation — check
  `gui/common/auto_focus_strategy` before comparing an upgraded menu
  against a new one. Alt+Enter maps to `ui_toggle_fullscreen`; remove
  duplicate handlers or disable `display/window/size/`
  `enable_toggle_fullscreen_shortcut` if a custom one is needed.
- 3.x property names won't parse → `rect_size`/`rect_position`/
  `rect_min_size` are now `size`/`position`/`custom_minimum_size`.
- ⚠ 4.7+ `VirtualJoystick` (touch): set `joystick_mode` + its `action_*`
  names, then read movement via `Input.get_vector()` as usual.

## Verification

Lightweight `SceneTree` layout check only — never add a test framework
unasked (see Boundaries). `--import` first on a fresh clone; ⚠
`--check-only` fails on autoload identifiers before import builds the
class cache. Test at **stretched** sizes — the viewport sizes the UI
really gets after stretch mode/aspect — not at raw window sizes. With
`canvas_items` + `expand`, a 2560×1080 window on a 1152×648 base gives
the UI 1536×648, not 2560×1080; derive sizes from stored settings.

```bash
godot --headless --path . --import
godot --headless --path . --script res://tests/test_ui_layout.gd \
	> run.log 2>&1; echo exit=$?
grep -E 'SCRIPT ERROR|^ERROR:' run.log && echo LOG-FAIL
```

```gdscript
extends SceneTree

const SIZES: Array[Vector2i] = [Vector2i(1152, 648),
		Vector2i(1536, 648), Vector2i(1152, 864)]  # stretched sizes

func _initialize() -> void:
	var failed := 0
	for size in SIZES:
		var vp := SubViewport.new()
		vp.size = size
		root.add_child(vp)
		var ui: Control = load("res://ui/main_menu.tscn").instantiate()
		vp.add_child(ui)
		await process_frame
		await process_frame  # containers re-sort a frame later
		var screen := Rect2(Vector2.ZERO, Vector2(size))
		for node in ui.find_children("*", "Control", true, false):
			var c := node as Control
			if c.is_visible_in_tree() \
					and not screen.encloses(c.get_global_rect()):
				failed += 1
				push_error("%s off-screen at %s" % [c, size])
		if vp.gui_get_focus_owner() == null:
			failed += 1
			push_error("nothing focused at %s" % size)
		vp.free()
	print("Results: %d failed" % failed)
	quit(1 if failed > 0 else 0)
```

Pass criterion: exit code 0, no `SCRIPT ERROR|^ERROR:` hits,
`Results: 0 failed` at every stretched size (skip `ScrollContainer`
children — they are meant to overflow; check the container instead).
⚠ Exit-code doctrine: Godot's exit code reflects only the runner's
`quit()` call; script errors and assert failures can leave exit 0, so
grep the log and fail on hits regardless of exit code. ⚠ Movie Maker
frames use Window Override (`override.cfg`), not `--resolution`. Check
focus by hand: `ui_down` / `ui_accept` in Play mode, then
`gui_get_focus_owner()`.
Runtime writes to `res://` fail in exports — generated themes/files go
to `user://`; commit fonts/themes with their `*.import`, script `.uid`
sidecars (4.4+) with their files, never `.godot/` or credentials.

## Boundaries

Gate wiring and test-framework detection stay in `testing.md` and
`gates-and-antipatterns.md`; GDScript style, Input Map and focus-config
audit stay in `scripting-and-input.md`; scene, autoload and
`.uid`/`.import` hygiene stay in `structure-scenes-autoloads.md`. This
file covers Control patterns only — those refs win on conflict.
