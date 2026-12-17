# Testing — framework wiring and the lightweight runner

Loaded for: detecting/wiring the project's existing test framework into
pre-commit/CI, headless commands, and result assertions. Framework-gate
wiring lives here; the ask-first SceneTree runner (no framework to install)
lives in `patterns/headless-testing-patterns.md`. Teaching TDD workflow is
out of scope — if GodotPrompter's `godot-testing` skill is installed,
cross-reference it instead of duplicating it.

## Detect first

- Look for `addons/gut/` or `addons/gdUnit4/` (vendored, pinned version —
  check `plugin.cfg` / the addon's own version file), a tests directory,
  and any existing CI test step. Match the framework version to the engine
  (tables below) before running anything.
- ⚠ **Never add a test framework unasked** (Q4: follow existing). If the
  project has no tests, report that as a finding and ask before wiring.
  When the user wants coverage without a framework dependency, offer the
  SceneTree-prototype runner from `patterns/headless-testing-patterns.md`
  (ask-first, manual failure counting, verify-the-verifier step) — it does
  not replace GUT/gdUnit4 where those already exist.

## GUT (bitwes/Gut) — verified headless recipe

Version pins (Dec 2026): **9.4 → Godot 4.3–4.4 · 9.5 → 4.5 · 9.6 → 4.6 ·
9.7 → 4.7** (9.7.1, 10 Jul 2026).

Order of operations (fresh clone):

```bash
godot --headless --path . --import                       # once, fresh clone
godot --headless --path . -s addons/gut/gut_cmdln.gd \
    -gtest=res://tests/test_player.gd -glog=2 -gexit
```

- `-gexit` makes GUT quit after the run (exit 1 = test failure). Keep it in CI.
- ⚠ **Trap:** GUT exits **0 when no tests ran** (wrong `-gtest=`/`-gdir`
  path). CI must assert a non-zero test count / parse the output report —
  "exit 0" alone proves nothing.
- ⚠ **No `spy()` in GUT** (that is a gdUnit4 concept). Test doubles in GUT:
  `double()` / `partial_double()` / `stub()`; verify interaction with
  `assert_called` / `assert_not_called` / `assert_call_count` /
  `get_call_parameters`.
- Lifecycle idioms (`before_each` / `after_each`, `add_child_autofree`,
  `autofree`, `autoqfree`) are the safe node-teardown path headless.

## gdUnit4 (godot-gdunit-labs/gdUnit4) — verified headless recipe

Pins (Dec 2026): **v6.2.3 (1 Nov 2026) → Godot 4.5–4.7.1 · v5 → 4.4 ·
master v7 targets 4.7/4.8**.

```bash
# v6, headless:
godot --headless --path . -s res://addons/gdUnit4/bin/GdUnitCmdTool.gd \
    -a res://tests --ignoreHeadlessMode
```

- ⚠ v6 **refuses headless mode without `--ignoreHeadlessMode`** (exit 103).
  In v7 headless is the default and the flag is a deprecated no-op — check
  the detected addon's version before copying the flag.
- Exit codes: 0 pass · 100/101 failures · 103 invalid headless invocation ·
  104 discovery/usage errors. Treat anything non-zero as a red gate.
- ⚠ **Input-event tests do not work headless** (no real input devices) —
  cover those paths with manual or windowed smoke runs; never fake a pass.
- CI: official `godot-gdunit-labs/gdUnit4-action` exists; pin it by full
  commit SHA (version in a trailing comment) and the Godot version
  together — never float it on `@v1`.

## Wiring rules

- Run the import step before any test command on a fresh clone
  (`global_script_class_cache.cfg` / `class_name` resolution — see gate
  ladder in `gates-and-antipatterns.md`).
- Gate = tests actually ran (count assertion) **and** exit code 0 **and**
  log grep clean (`SCRIPT ERROR|^ERROR:|Parse Error` — see
  `gates-and-antipatterns.md`; Godot exit 0 with errors in the log is a red
  gate, not a pass).
- Pre-commit should run the fast subset only; full suite belongs in CI.
- Report framework + version + test count in every test-gate result.
