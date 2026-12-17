# Provenance, version matrix, and corrections log

Loaded when version applicability is in doubt, or when a claim in this skill
(or in a project's received wisdom) needs sourcing. Verified 15 Dec 2026
against primary sources; re-verify ⚠ items against the detected project
version and current upstream before relying on them.

## Version landscape (Dec 2026)

| Version         | Status (Dec 2026)                | Notes for this skill                                                                       |
| --------------- | -------------------------------- | ------------------------------------------------------------------------------------------ |
| 4.8-stable      | Latest (10 Dec 2026)             | C# targets `net10.0`; stretch default `canvas_items`/`expand`                              |
| 4.7.2           | Supported (18 Aug 2026)          | New-project defaults changed; `show_focus_state_on_pointer_event` renamed in               |
| 4.6             | Supported (partial)              | Focus decoupling landed (godotengine/godot#110250)                                         |
| 4.5 / 4.4 / 4.3 | End-of-life                      | Legacy-annotated only: 4.4 introduced `.uid` sidecars; 4.5 has no `.uid`→4.4 rule below it |
| 4.9 (master)    | In development (est. Q2/Q3 2027) | Treat master claims as unstable                                                            |
| 3.6.3           | Supported, **out of scope**      | Different syntax/APIs — this skill must refuse to apply 4.x advice                         |

Detection: `project.godot` → `config/features` is authoritative; editor
`--version` on the machine may differ — report mismatches as findings.

## Sources (primary first)

- Godot docs — <https://docs.godotengine.org/> (GDScript style guide,
  Input Map/input handling, autoloads/singletons, export, VCS, CLI reference).
- Godot source & issues — <https://github.com/godotengine/godot>
  (focus change godotengine/godot#110250; export import behaviour in
  `main.cpp`; .NET target generation; stretch-default PR #118815;
  scene-ownership position reduz, godotengine/godot#7139).
- GodotPrompter — <https://github.com/jame581/GodotPrompter> (prior-art
  domain-pattern skills; `godot-project-setup`, `godot-testing`,
  `export-pipeline`, `using-godot-prompter` read in full Dec 2026).
- GUT — <https://github.com/bitwes/Gut>; gdUnit4 —
  <https://github.com/godot-gdunit-labs/gdUnit4>.
- gdtoolkit — <https://github.com/Scony/godot-gdscript-toolkit> (PyPI
  `gdtoolkit`); gdmerge — <https://github.com/hyprtuna/gdmerge>.
- Execution incumbents — `haxqer/godot`, `el4cteo/godot-core`,
  `4fuu/godot-cli` (skills.sh/GitHub, read Dec 2026).
- MCP servers — `hybridindie/godot-mcp`, `hi-godot/godot-ai`,
  `aigengame/godot-agent`, `FrancisCuarto/OrbitKit` (VGSkillFrame).

## Corrections log (package claims → verified form, Dec 2026)

1. `.gdignore` is **not mandatory** project boilerplate. Empty file hides a
   folder from the filesystem/importer/export; contents are ignored. Use
   for unwanted imports only; `.blend` is natively importable since 4.0
   (may also be skipped via Import dock / Blender settings).
2. GDScript typing: inferred `:=` preferred; explicit `: Type` when not
   inferable. "Typed-by-default" is not the official default, and
   `UNTYPED_DECLARATION` is off by default. Layout order ends with methods
   then inner classes — no official terminal `_on_*` block (§ scripting ref).
3. Autoloads: never `free()`/`queue_free()` at runtime (crash risk).
   `Engine.register_singleton` is a distinct mechanism; unregistering does
   not free the instance. `PROCESS_MODE_ALWAYS` runs while paused, but
   physics servers stay stopped unless reactivated.
4. Generated `.gitignore` (4.1+) = `.godot/` (+ `android/`); generated
   `.gitattributes` = `* text=auto eol=lf` only. `*.translation` ignoring
   and explicit per-extension LF lines are manual/docs-recommended.
5. Export template paths are per-OS (Linux path commonly misquoted as
   universal). `--import` precedes script/check runs on fresh clones;
   4.3+ `--export-*` auto-imports (earlier versions don't).
6. Viewport 1920×1080/`canvas_items`/`expand` is a docs _recipe_, not a
   default; defaults: ≤4.6 new projects `disabled`/`keep`, ≥4.7
   `canvas_items`/`expand`; existing projects keep stored values.
7. PCK encryption needs custom templates; `godot.gdkey` is a private key;
   default include filters empty = nothing encrypted; key embedded in
   binary = deterrent only. `OS.has_feature("release")` gates ≠ strips.
8. GUT has **no `spy()`**; gdUnit4 v6 needs `--ignoreHeadlessMode`
   headless (exit 103 otherwise, flag deprecated in v7). GUT exits 0 when
   zero tests ran — assert counts.
9. C# 4.8+.NET: generated csproj targets `net10.0` (4.4–4.7: `net8.0`,
   4.7 Android-only `net9.0`); generated csproj carries no `<Nullable>`
   (proposal godotengine/godot#8475 open); shallow-namespace is convention,
   not engine default.
10. Prior-art hygiene: `scaff-godot` not found Dec 2026; bare `godot-kit`
    conflates ≥2 projects (never cite unqualified); OrbitKit hot-reload
    bridge never published; several MCP "tools" are prompts (tooling ref).
11. Typing guidance in some pattern collections says "type by default"
    (annotate members/parameters/returns). Verified form: that is a style
    preference, not the official default — correction #2 above wins; a
    stricter project policy applies only via its own `.gdlintrc`
    (precedence rule 2). (Reconciled 17 Dec 2026 when absorbing the
    upstream patterns layer.)
12. Headless verdicts: Godot exit code reflects the runner's `quit()` only —
    script errors can leave exit 0. Every gate run greps
    `SCRIPT ERROR|^ERROR:|Parse Error`; `--check-only` false-fails on
    autoload identifiers (gates ref). (17 Dec 2026.)
13. Web export headers: COOP (`Cross-Origin-Opener-Policy: same-origin`) +
    COEP (`Cross-Origin-Embedder-Policy: require-corp`) are required **only**
    when Thread Support is enabled — off by default since 4.3. File://
    serving never works for web exports. (17 Dec 2026.)

## Maintenance note

Date-stamp any future correction added here (claim → verified form →
source → date). When a ⚠ row stops being true upstream, update the row and
the referencing file together — a stale version-gated claim is worse than
a missing one.
