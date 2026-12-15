# Gate ladder and anti-pattern lookup

Loaded for: wiring or running quality gates, interpreting failures, and
diagnosing ops anti-patterns. Run gates in ladder order; a later gate's
failure often means an earlier gate was skipped.

## The ladder (exact commands, Godot 4.x)

| #   | Gate                       | Command                                                                                                                                                             | Notes                                                                                                                                                                                                |
| --- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Import (fresh clone, once) | `godot --headless --path . --import`                                                                                                                                | Builds `.godot/` + `global_script_class_cache.cfg`. ⚠ Required before `--script`, `--check-only`, plain runs on a fresh clone; exports on 4.3+ auto-import but pre-importing is safest cross-version |
| 2   | Parse/check                | `godot --headless --path . --check-only`                                                                                                                            | ⚠ `--check-only` only with `--script`/`--export-release`/`--path`                                                                                                                                    |
| 3   | Format                     | `gdformat --check .`                                                                                                                                                | Scony gdtoolkit pinned `==4.*`. ⚠ Bare `gdformat` rewrites files — check-mode only in gates                                                                                                          |
| 4   | Lint                       | `gdlint .`                                                                                                                                                          | Exits 0 only when clean. `.gdlintrc` (+ separate `gdformatrc`)                                                                                                                                       |
| 5   | Tests                      | GUT: `-s addons/gut/gut_cmdln.gd -gtest=… -glog=2 -gexit` · gdUnit4: `-s res://addons/gdUnit4/bin/GdUnitCmdTool.gd -a res://tests` (+ `--ignoreHeadlessMode` on v6) | ⚠ Assert test **count** ran — GUT exits 0 with zero tests; gdUnit4 exit 103 = headless misuse. Input-event tests don't run headless                                                                  |
| 6   | Boot smoke                 | `godot --headless --path . --quit-after 120`                                                                                                                        | `--quit-after` counts iterations, not seconds                                                                                                                                                        |
| 7   | Export                     | `godot --headless --path . --export-release "<Preset>" <out>`                                                                                                       | Templates must match version+flavour; per-OS template paths (export ref)                                                                                                                             |
| 8   | VCS/structure              | `git status`, `git check-ignore`, `git lfs ls-files`, `git ls-files .godot` (must be empty)                                                                         | Catches committed cache/credentials, missing `.import`/`.uid`                                                                                                                                        |

Viewport note (export/boot only): 1920×1080 + `canvas_items` stretch +
`expand` aspect is the docs' _desktop recipe_, not a default. Base default
is 1152×648 `disabled`/`keep`; new projects from **4.7** default to
`canvas_items`/`expand`, ≤4.6 to `disabled`/`keep`; existing projects keep
their stored settings. Audit what the project has; don't "fix" it to the
recipe unasked.

## Anti-pattern lookup

| Symptom                                               | Likely cause                                               | Fix                                                                                        |
| ----------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `class_name` unresolved / scripts fail on fresh clone | `--import` never ran; class cache missing                  | Run gate 1; document it in onboarding/`AGENTS.md`                                          |
| CI green but zero tests ran                           | GUT wrong `-gtest`/`-gdir` exits 0                         | Assert count/report in CI (testing ref)                                                    |
| Headless test exits 103                               | gdUnit4 v6 without `--ignoreHeadlessMode`                  | Add flag (v6 only; deprecated no-op in v7)                                                 |
| `.tscn` conflicts every PR                            | Mega-scene, no ownership split, no merge strategy          | Split scenes by owner; choose strategy (VC ref)                                            |
| Random-ID churn in scene diffs                        | Two editors saving same scene                              | Scene-owner workflow; consider `.uid`/gdmerge (VC ref)                                     |
| Credentials in repo history                           | `export_credentials.cfg` (under `.godot/`) committed       | Rotate secret, purge with team consent (export ref)                                        |
| Huge repo, slow clones                                | Binaries committed without LFS                             | LFS before first asset commit; retrofit = history rewrite + confirm first                  |
| "It exports locally, not in CI"                       | Template version/flavour mismatch or Linux-path assumption | Pin exact version+flavour; per-OS template dirs (export ref)                               |
| Nothing encrypted despite setting a key               | Empty include filters = encrypt nothing                    | Set filters deliberately; verify output (export ref)                                       |
| Formatting PR touches everything                      | Bare `gdformat` run repo-wide                              | `--check` gate first; format only touched files (scripting ref)                            |
| Editor upgrade broke imports everywhere               | Upgrade mixed with feature work                            | Isolate upgrade PR; review `.import` diff (VC ref)                                         |
| `get_parent().get_node("../../X")` webs               | Cross-system string paths                                  | Exported references / signals; call down, signal up (structure ref)                        |
| Autoload "singleton" freed at runtime → crash         | Docs warn: never `free()`/`queue_free()` an autoload       | Hide/disable instead; `Engine.register_singleton` is a different mechanism (structure ref) |
| Agent reformatted/refactored unrelated files          | No scope discipline                                        | Smallest change rule; check-mode gates; review diff before handoff                         |
| Focus outline "bug" after 4.6 upgrade                 | Mouse focus decoupled (4.6+); setting renamed in 4.7       | Version-correct setting name + `grab_focus(hide_focus)` (scripting ref)                    |

## Reporting a gate run

Always report: exact command, engine/tool versions (e.g. `godot --version`,
GUT/gdUnit4 pin, gdtoolkit pin), exit code, and test count where applicable.
"Tests pass" without a count is not a result.
