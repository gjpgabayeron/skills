# Headless testing patterns (Godot 4.x)

Loaded for: running GDScript logic headless from a terminal or CI
with a real exit code, or debugging a headless run that hangs or
exits 0 despite errors.

Version gate: detect from `project.godot` `config/features`, preserve
it (4.3–4.8; never assume 4.8; Godot 3.x out of scope). `--headless` is
in every 4.x editor binary. ⚠ A `.mono` editor needs its .NET host even
for GDScript-only projects (missing runtime = startup hang after
`--version` succeeds); ⚠ 4.8 C# targets `net10.0` — check
`dotnet --list-sdks` and build the solution first. GDScript-only: a
standard editor suffices.

## Core patterns

### Minimal `SceneTree` runner with a real exit code

Godot's exit code reflects only what the runner passes to
`quit()` — script errors, `push_error()` and failed asserts do not
set it. The runner therefore counts failures itself:

```gdscript
# res://tests/test_runner.gd
# godot --headless --path . --script res://tests/test_runner.gd
extends SceneTree

var passed := 0
var failed := 0

func _initialize() -> void:
    for t: String in ["test_add", "test_load"]:
        if call(t) != true:  # runtime error returns false/null
            failed += 1
            push_error("FAIL %s: did not finish" % t)
    print("Results: %d passed, %d failed" % [passed, failed])
    quit(1 if failed > 0 else 0)

func assert_eq(actual, expected, label: String) -> void:
    if actual == expected:
        passed += 1
    else:
        failed += 1
        push_error("FAIL %s: expected %s, got %s"
            % [label, expected, actual])

func test_add() -> bool:
    assert_eq(2 + 2, 4, "add")
    return true  # tests return true on their last line

func test_load() -> bool:
    assert_eq(load("res://icon.svg") != null, true, "icon loads")
    return true
```

Why the `true` sentinel: a runtime error (e.g. a method call on `null`)
aborts only the current function; its caller gets the default (`false`
for `-> bool`, `null` untyped). `call(t) != true` therefore counts a
test that died halfway. For tests that `await`, iterate `await call(t)`.

⚠ **Never use bare `assert()` in `_initialize()`**: in a debug
build a failed assert stops `_initialize()` before `quit()` runs
(`SCRIPT ERROR: Assertion failed`) and the process hangs until
some outer timeout kills it. Count with a helper as above.

### Tests that need a frame, a timer or a signal

`_initialize()` may `await`. Before the first `process_frame`,
`root` is not inside the tree, so a `Timer` started there errors
("not inside the tree") and its `timeout` never fires:

```gdscript
func _initialize() -> void:
    await run_tests()
    print("Results: %d failed" % failed)
    quit(1 if failed > 0 else 0)

func run_tests() -> void:
    await process_frame  # root joins the tree on the first frame
    var timer := Timer.new()
    timer.one_shot = true
    root.add_child(timer)
    timer.start(0.1)
    await timer.timeout
    if not timer.is_stopped():
        failed += 1
        push_error("FAIL timer_fires_once")
    timer.queue_free()
```

Await delays on `create_timer()` (`SceneTreeTimer`, owned by the
tree), not on signals from nodes a test may free: if the emitting
node — or the node running the coroutine — is freed while waiting,
Godot drops the coroutine silently and the `await` never returns,
with no error. Race any long await against a tree timer so a hang
becomes a counted failure.

### Import first, check the binary, load via the runner

- Fresh checkout: `godot --headless --path . --import` before any
  `--script`/plain run — `.godot/` is not committed, so without it
  `class_name` types do not resolve (`Identifier "X" not declared
in the current scope`) and imported assets fail to load.
- Verify the binary once: `godot --headless --version` (plus the
  ⚠ .NET host check above for `.mono` editors).
- ⚠ `--check-only` parses a single script **without registering
  autoloads**: a script referencing an autoload fails with
  `Identifier not found: SomeAutoload`, and parse-clean proves
  nothing about autoload-wired behaviour. Load scripts from the
  runner instead; treat `--check-only` as a parse gate only.
- A missing `--headless` or wrong `--script` path (paths are
  `res://` against `--path`) shows as "nothing happens / editor
  opens". `The InputMap action "x" doesn't exist` in a test means
  the action is not in `project.godot`: tests may
  `InputMap.add_action()`, but the game still needs the real entry.

## Gotchas

- **Job hangs until the CI timeout** → bare `assert()` stopped
  `_initialize()` before `quit()`, or an `await` waits on a signal
  that never fires (freed emitter/coroutine, or timer started
  before `root` entered the tree). Use the counting helper, await
  `process_frame` first, prefer `create_timer()`, and race long
  awaits against a timer.
- **Exit 0 although checks failed** → the runner never calls
  `quit(1)`, or a test died on a runtime error and was never
  counted (missing `return true` / `call(t) != true` sentinel).
- **Exit 0 although the log shows `SCRIPT ERROR`** → expected:
  engine errors never change the exit code. Scan the log (below);
  exit 0 alone is never a pass.
- **False positive: `ERROR: N resources still in use at exit`** →
  a resource the test created/loaded is still referenced at
  shutdown. Free what the test created, or `queue_free()` and wait
  a frame before `quit()`. Unfreed plain objects print
  `WARNING: … ObjectDB instances were leaked at exit` instead,
  which the error grep does not match. Neither is a test failure —
  filter that exact line deliberately and say so; never widen the
  filter into ignoring `ERROR:` generally.
- **`Identifier "X" not declared` / "No loader found" only in
  CI** → the `--import` step is missing on the fresh checkout.
- **Output missing or out of order in PowerShell / some CI
  shells** → the PowerShell redirect-to-file trap: native-command
  stderr handling interleaves or drops lines. Redirect stdout and
  stderr to files and read them after the process exits (below).

## Verification

Verify the verifier before trusting any green run: break one
assertion on purpose, confirm the exit code becomes 1 and the log
shows the `FAIL`/`Results:` line, then restore it. A runner that
always exits 0 passes CI forever.

CI step (GitHub Actions): `pipefail` keeps Godot's exit code
visible through `tee`, the log scan catches errors Godot logs
while returning 0, the `Results:` grep rejects a run with no
assertions, and the timeout keeps a stalled `await` from blocking
the job:

```yaml
- name: Import and test in Godot
  shell: bash
  timeout-minutes: 5
  run: |
    set -euo pipefail
    godot --headless --path . --import 2>&1 | tee import.log
    godot --headless --path . --script res://tests/test_runner.gd \
        2>&1 | tee test.log
    if grep -E '^[[:space:]]*(SCRIPT ERROR:|ERROR:|Parse Error:)' \
            import.log test.log; then
      exit 1
    fi
    grep -Eq '^Results: [1-9][0-9]* passed, 0 failed' test.log
```

Local/PowerShell equivalent: run import and runner with stdout and
stderr redirected to log files (`*> test.log` or
`Start-Process -RedirectStandardOutput/-RedirectStandardError`),
check `$LASTEXITCODE`, then `Select-String` the files for
`SCRIPT ERROR|ERROR:|Parse Error` and the `^Results:` line. For a
quick smoke without a test file: `godot --headless --path .`
`--quit-after 300 res://main.tscn > run.log 2>&1`, then grep the
log the same way (the exit code stays 0 after runtime errors).

Pass criterion: exit code 0 **and** a `Results:` line with a
non-zero passed count and 0 failed **and** no
`SCRIPT ERROR|ERROR:|Parse Error` lines (except a deliberately
documented `resources still in use at exit` filter). Report
framework/runner, engine version, exact command, exit code and
test count — "tests pass" without a count is not a result.

## Boundaries

This file is the ask-first lightweight `SceneTree` runner option:
offer it only when the user asks for a dependency-free runner or
approves it for the project. The never-add-a-framework-unasked
rule, and the GUT/gdUnit4 recipes, versions and count assertions,
stay in `testing.md`; gate order lives in
`gates-and-antipatterns.md`, and export/CI wiring in
`export-ci-security.md`.
