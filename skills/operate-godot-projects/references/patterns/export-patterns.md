# Export patterns (Godot 4.x)

Loaded for: CLI exports and preset debugging — missing templates,
wrong preset/output, files absent from the build, web blank page,
or Android/macOS signing failures.

Version gate: detect from `project.godot` `config/features` and
preserve the project's version (4.3–4.8 in scope; never assume 4.8;
Godot 3.x out of scope). Templates must match that exact version:
⚠ `4.8.x` also changed the custom Android template layout; ⚠ web
Thread Support has been off by default since 4.3. Re-check every
⚠ claim against the detected version.

## Core patterns

### Read `export_presets.cfg` before exporting

- One `[preset.N]` block per preset: `name` (what the CLI wants),
  `platform`, `export_path`, `custom_features`, `exclude_filter`,
  `include_filter`, plus a `[preset.N.options]` block. Commit this
  file; let the editor create/edit it rather than hand-authoring.
- Preset names are **case- and space-sensitive**; quote them:
  `--export-release "Windows Desktop" build/windows/game.exe`.
- `--import` first on a fresh checkout (exports on 4.3+ import
  internally, but pre-importing is the safest cross-version habit).
  `--check-only` is valid only with `--script`, `--export-release`
  or `--path`, and parses without autoloads — not an export proof.
- Ship `--export-release`; `--export-debug` keeps the remote
  debugger and debug checks.

### Export from the CLI; create the output folder first

Godot will not create the output directory (`mkdir -p` first;
PowerShell: `New-Item -ItemType Directory -Force build\windows`).

```bash
mkdir -p build/windows build/linux build/web
godot --headless --export-release "Windows Desktop" \
    build/windows/game.exe
godot --headless --export-release "Linux" build/linux/game.x86_64
godot --headless --export-release "Web" build/web/index.html
godot --headless --export-pack "Linux" build/game.pck  # data only
godot --headless --export-patch "Linux" build/patch1.pck \
    --patches build/game.pck                            # changed files
```

An extra content pack loads at runtime with
`ProjectSettings.load_resource_pack("user://dlc1.pck")`.

### Branch on the build at runtime; write only to `user://`

```gdscript
const SAVE_PATH := "user://savegame.tres"  # res:// is read-only in a PCK

func _ready() -> void:
    if OS.has_feature("dedicated_server") \
            or DisplayServer.get_name() == "headless":
        start_server_only()  # skip rendering/UI
    if OS.has_feature("web"):
        apply_web_settings()
    if OS.has_feature("demo"):  # custom preset feature tag
        limit_content()
    print(OS.get_user_data_dir())  # where user:// actually lives
```

`OS.has_feature("release")`/`"debug"` separates editor-spawned runs
from exported builds — see `export-ci-security.md` for why feature
tags gate behaviour but strip/protect nothing.

### Carrier files: what actually ships

- Unimported/unrecognised files (e.g. `.txt`) are **not** exported
  unless listed in the preset's `include_filter` (Filters to export
  non-resource files), e.g. `include_filter="*.txt"`. Files matched
  by `exclude_filter` vanish too — check both before debugging code.
- `.json` is imported as a resource and exports by default.
- `.csv` is imported as a translation, so the raw file is absent
  from the build. To read it raw via `FileAccess`, set its import
  to **Keep File (exported as is)** in the Import dock.
- Every `res://` path in code must exist in the pack, case exactly
  as on disk — case-sensitive misses surface only in the build.

## Gotchas

- **`No export template found at the expected path`** → templates
  missing or for another version/flavour. Match exactly: version
  (incl. beta/rc suffixes — a `4.8-beta` editor needs beta
  templates, not `4.8.stable`) **and** standard vs .NET/mono build.
  Install via Editor > Manage Export Templates, or unpack the
  `.tpz` into the folder the error names (per-OS paths and CI
  pinning: `export-ci-security.md`). ⚠ Per-platform template
  downloads exist since 4.7 — having one platform's templates does
  not prove the others.
- **`Invalid export preset name: …`** → name mismatch (case/spaces);
  the error lists the presets it found. Copy the name verbatim
  from `export_presets.cfg`.
- **`Can't open file for writing`** → output folder does not exist
  yet. Create it first (above); Godot does not create it.
- **File missing only in the build** → filters/import type, per
  "Carrier files" above: `.txt` needs `include_filter`; `.csv`
  raw content needs Keep File; `exclude_filter` drops silently.
- **Saving works in the editor, fails in the build** → the game
  writes under `res://`, which is read-only inside a `.pck`. Use
  `user://` and verify a save round-trip in the packaged build.
- ⚠ **Web build blank / `SharedArrayBuffer` error / "features
  required to run Godot projects on the Web are missing"** → only
  when the preset's _Thread Support_ is on (off by default since
  4.3): the host must send
  `Cross-Origin-Opener-Policy: same-origin` **and**
  `Cross-Origin-Embedder-Policy: require-corp`
  (itch.io has a toggle; GitHub Pages cannot set headers — keep
  threads off, use a capable host, or the PWA option whose service
  worker adds them). With threads off, no headers are needed.
  `file://` never works — serve over HTTP(S). Web always uses the
  Compatibility renderer, so appearance/performance differs from
  Forward+/Mobile editor runs; C#/.NET web export is unsupported
  in Godot 4.
- **Android export refuses / store build unsigned** → set the
  Android SDK + JDK paths (Editor Settings > Export > Android), install
  the Android build template for custom Gradle/plugins, and supply
  a debug keystore (debug builds) plus a release keystore (store
  builds); networked games also need the `INTERNET` permission in
  the preset. Paths/kinds only: never commit `*.keystore`/`*.jks`
  or `.godot/export_credentials.cfg`.
- ⚠ **4.8 custom Android templates silently unused** → in 4.8 the
  custom template uses `res://android/build/dataLib/src/main/` for
  `res/` and `java/com/godot/game/GodotApp.java`. Re-apply local
  changes to a matching-version template; a pre-4.8 custom copy is
  ignored.
- **macOS build blocked by Gatekeeper** → unsigned/unnotarised:
  enable codesign with an Apple Developer ID and notarise the
  `.app`/`.dmg` (iOS exports an Xcode project; build/sign/submit
  there). An unsigned local `.app` "working on this Mac" proves
  nothing for distribution.
- **Secrets in Git / encryption does nothing** → confirm the local
  rules, then stop here: credentials live in
  `.godot/export_credentials.cfg` **since 4.1** (not in
  `export_presets.cfg`); PCK/script encryption needs **custom
  export templates** built with `SCRIPT_AES256_ENCRYPTION_KEY`
  (CLI: `GODOT_SCRIPT_ENCRYPTION_KEY`), and empty include filters
  encrypt nothing. Encryption is a deterrent, not DRM — key
  custody, rotation and CI injection live in
  `export-ci-security.md`; never commit `.godot/`, `godot.gdkey`
  or keystores, and never report secret values.

## Verification

Pack-only smoke test first — **`--export-pack` needs no templates**,
and running only the packed data catches filter omissions and
`res://` writes that an editor run hides:

```bash
mkdir -p build
godot --headless --path . --export-pack "Linux" build/game.pck
godot --headless --main-pack build/game.pck --quit-after 300 \
    > run.log 2>&1
grep -nE "SCRIPT ERROR|^ERROR:" run.log   # no output = clean
```

For a Linux/server build, run the binary the same way
(`./build/linux/game.x86_64 --headless --quit-after 300 > run.log
2>&1`; `--quit-after` counts iterations, not seconds), then launch
on the target device/simulator where possible.

PowerShell: redirect to a file first, then grep the file
(`Select-String -Path run.log -Pattern 'SCRIPT ERROR|^ERROR:'`) —
native stderr handling makes piping engine output unreliable.

Exit-code doctrine: the export command's own non-zero exit is a
hard failure (missing template, unknown preset, unwritable path —
reason in its log). But the **game run's** exit reflects only its
runner's `quit()`; runtime errors do not change it, so the log
grep above is the real gate.

Pass criterion: export exits 0 and the output exists; the packed
run reaches the game's expected boot marker with **no**
`SCRIPT ERROR|^ERROR:` lines; a save created in the packaged build
exits and reloads correctly. Name any platform, signing or device
step you could not test rather than implying a full verification.

## Boundaries

Credentials custody, encryption key handling, per-OS template
paths, CI pinning and secret audits are owned by
`export-ci-security.md`; gate order and exit-code traps by
`gates-and-antipatterns.md`; headless test wiring by `testing.md`.
This file covers preset-level correctness and build debugging only.
