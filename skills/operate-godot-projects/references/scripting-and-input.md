# Scripting style gates and input audit

Loaded for: wiring `gdformat`/`gdlint`, GDScript style-gate config, the C#
branch decisions, and Input Map / focus audits. This file covers _gates and
configuration_; code patterns themselves live in `patterns/gdscript-patterns.md`
and `patterns/csharp-patterns.md`.

## GDScript style — what the official guide actually says

Verified against the official GDScript style guide (Dec 2026). Corrections
to common folklore are marked ⚠.

- **Indentation: tabs.** Line length: stay under 100 columns, aim under 80.
  Two blank lines between functions; blank lines around blocks per guide.
- **Naming:** variables/functions `snake_case`; constants `SCREAMING_SNAKE`;
  class/enum/type names `PascalCase`; signals are **past-tense verbs**
  (`health_changed`, `enemy_spawned`).
- ⚠ **Typing is not "typed-by-default" officially.** The guide prefers
  inferred types with `:=` where the type is obvious (`var x := 5`), explicit
  `: Type = value` where it cannot be inferred or clarity needs it, and
  omits redundant annotations. The `UNTYPED_DECLARATION` lint is **off by
  default**; an untyped variable is a `Variant` — legal, not
  automatically a defect. ⚠ Do not mass-annotate to satisfy a rule the
  official guide does not impose; follow the project's `.gdlintrc` if it
  sets a stricter local policy (precedence rule 2 beats the default).
- ⚠ `-> void` in signatures is an example in the guide, not a mandate for
  every function. Since 4.7, overriding a typed parent return type requires
  the explicit type to match — flagged by the parser, not by style choice.
- ⚠ **Official layout order** (top of file): `@tool` / `@icon` /
  `@static_unload` → (`@abstract`) → `class_name` → `extends` →
  doc comment (`##`) → signals → enums → constants → static variables →
  `@export` variables → regular variables → `@onready` variables →
  `_static_init` / static methods → virtual lifecycle methods
  (`_ready`, `_process`, …) → overridden custom methods → remaining methods
  → inner classes. There is no official terminal `_on_*` section; signal
  handlers live with the remaining methods. Many teams add local
  conventions (e.g. private helpers last) — precedence rule 2/3 applies.

## Style-gate tooling (pin precisely)

- The maintained toolchain is **Scony's `godot-gdscript-toolkit`**
  (PyPI `gdtoolkit`, 4.5.0 as of Oct 2025): `pip install 'gdtoolkit==4.*'`
  for Godot 4 (`==3.*` for Godot 3), or `pipx`. ⚠ There is an unrelated
  Rust crate also called `gdlint` — always pin the Scony package by name,
  never a bare `gdlint`.
- `gdformat --check .` is the format gate (bare `gdformat` _rewrites_ —
  never run it unscoped on a legacy codebase without approval; it exits 1
  when changes would be made).
- `gdlint .` exits 0 only when clean. Config: `.gdlintrc` for gdlint;
  `gdformatrc` is supported separately for the formatter — check which the
  project uses before inventing a config file.
- Prefer adding the gate in check-only mode first; a big-bang reformat PR
  destroys history/blame and is an unrelated-change violation.

## C# branch (only when `*.csproj`/`*.sln` exist)

- ⚠ `partial class` is **mandatory** for Godot C# scripts (analyser GD0001);
  the class name must match the file name. This is engine-enforced, not style.
- Method/property naming is PascalCase by C# convention enforced by tooling.
- ⚠ **Generated `.csproj` facts (verified against engine generators):**
  the generated project targets `net8.0` for Godot 4.4–4.7 (4.7 Android-only
  targets `net9.0`) and **`net10.0` for 4.8-stable** (.NET 10+, VS 2026).
  Do not hand-edit the generated target framework to "upgrade" it.
- ⚠ With `<Nullable>enable</Nullable>` projects, the _generated_ csproj has
  **no** `<Nullable>` element (engine proposal #8475 still open Dec 2026) —
  audit for the setting in `Directory.Build.props`/editor settings instead
  of expecting it in the csproj.
- ⚠ `RootNamespace` appears only when the project name is not a valid C#
  identifier. A single shallow namespace is a known prior-art convention
  (GodotPrompter's `csharp-godot`), **not** an engine default — label it
  convention, and follow the project's existing namespace scheme.
- CI for C# projects: ensure the dotnet-capable editor/template flavour
  (mono/.NET build) and SDK version match the detected Godot version
  (`setup-godot`'s `use-dotnet` defaults true — see export reference).

## Input audit

- Inventory actions from `project.godot` `[input]`; prefer named actions
  everywhere in code (`Input.is_action_pressed("jump")`,
  `Input.get_vector("move_left", "move_right", "move_up", "move_down")`).
  ⚠ Avoiding raw keycodes (`KEY_W`, `InputEventKey`) is docs-_recommended_,
  not a hard ban (physical-vs-keycode and device contexts exist) — flag it
  as a review point, not a build error.
- Dispatch order: `_input` → GUI → `_unhandled_input`; call
  `get_viewport().set_input_as_handled()` when a handler consumes the event
  so lower-priority handlers don't also fire. Polling (`Input.is_action_*`
  in `_process`) is unaffected by handled state.
- Built-in `ui_*` actions are defaults, not project conventions — audit
  whether the project redefines them before relying on their bindings.
- ⚠ **Focus behaviour changed in 4.6** (godotengine/godot#110250):
  mouse/touch focus is decoupled from keyboard/joypad focus. Clicking does
  not draw the focus outline; it appears on attempted keyboard navigation.
  `grab_focus(true)` hides focus (`hide_focus` parameter); inspect
  `has_focus(ignore_hidden_focus = false)` when debugging "invisible"
  focus. ⚠ The project setting was renamed:
  `gui/common/always_show_focus_state` (4.6) →
  `gui/common/show_focus_state_on_pointer_event` (4.7/4.8; enum
  Never / Text Input Controls (default) / Always). Always name the setting
  for the detected version.
- Anti-patterns: hard-coded keycodes in gameplay code, `get_parent()` /
  `get_node("../..")` chains to reach unrelated systems (prefer exported
  `NodePath`/references or signals — call down, signal up), `_input` used
  for polling movement.
