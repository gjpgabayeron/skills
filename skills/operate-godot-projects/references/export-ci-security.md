# Export, CI, and encryption security

Loaded for: export preset/CI setup or debugging, export-template issues,
credentials handling, PCK/script encryption, committed-secret audits.

## Presets and credentials

- Commit `export_presets.cfg`. Since **4.1 it contains no credentials** —
  credentials live in `.godot/export_credentials.cfg`, which is gitignored
  with `.godot/` and must never be committed (or pasted into CI logs/chat).
- In CI, inject credentials from the CI secret store; never commit a
  "CI copy" of `export_credentials.cfg`.

## Export templates — exact match, per-OS paths

- Templates must match the editor **exactly**: version _and_ flavour
  (standard vs .NET/mono build). A 4.7.1 editor with 4.7.2 templates fails.
- ⚠ Install locations are OS-specific (linux path often quoted online):
  - Linux: `~/.local/share/godot/export_templates/<version>/`
  - Windows: `%APPDATA%\Godot\export_templates\<version>\`
  - macOS: `~/Library/Application Support/Godot/export_templates/<version>/`
- CI: use a pinned setup action with the full version (`x.y.z` or
  `global.json`), e.g. `chickensoft-games/setup-godot@v2` (v2.4.3 Dec 2026;
  `use-dotnet` defaults true — needed for C# projects; no Godot 3 support).
  The `abarichello/godot-ci` container image is the Docker alternative —
  pin a concrete version tag, never `latest`, for reproducibility.
  Template: `assets/github-actions-export.yml`.

## CLI facts (verified)

- `--headless` runs without a display (required in CI).
- `--quit-after N` quits after N iterations — use for boot smoke tests
  (`godot --headless --path . --quit-after 120`-style); it is iterations,
  not wall-clock seconds.
- `--check-only` is valid only combined with `--script`, `--export-release`,
  or `--path` (parse/check mode).
- ⚠ On a fresh clone, **run `--import` before `--script`/`--check-only`/
  plain runs** — the global script class cache (`class_name` resolution)
  does not exist yet. `--export-*` on 4.3+ imports internally, but
  importing first is the safest cross-version habit; on 4.0–4.2 exports do
  not auto-import.
- Export: `godot --headless --path . --export-release "<Preset>" <out/path>`.

## Platform/feature gating

- `OS.has_feature("release")` / `"debug"` distinguishes editor-spawned runs
  from exported builds — use it to gate debug tooling. ⚠ Gating is not
  stripping: scripts and resources in the PCK still ship unless excluded by
  export filters. Don't present feature tags as a secrecy mechanism.

## PCK / script encryption (deterrent, not DRM)

- Required: **custom export templates** (official templates cannot decrypt),
  built with a 256-bit key supplied via build-machine env
  `SCRIPT_AES256_ENCRYPTION_KEY` (CLI: `GODOT_SCRIPT_ENCRYPTION_KEY`).
- Key material: `godot.gdkey` (e.g. `openssl rand -hex 32`,
  hex of 32 random bytes → 64 hex chars) is a **private key**. Generate it
  outside the repo, store in a secrets manager / offline backup, never
  commit, never paste into tickets/chat. Losing it = shipped builds can't
  be patched with encrypted content; leaking it = encryption is void and
  rotation means new key + new custom templates + rebuild.
- ⚠ The key is embedded in the exported binary — anyone with the binary can
  in principle extract it. Encryption raises the cost of casual extraction;
  it does not protect secrets, licences, or server keys. Never put real
  secrets in scripts/PCK at any encryption level.
- ⚠ Default include filters are **empty = nothing is encrypted**. Set the
  encryption include filters deliberately per preset and verify the output
  is actually unreadable before claiming protection.
- Feature tags and encryption interact: keep the `release`-only code paths
  out of the encrypted set unless you intend them hidden, and test the
  exported build (not just the editor) after any change.

## Secret audit (existing repos)

1. `git ls-files` + history scan for: `.godot/export_credentials.cfg`,
   `godot.gdkey`, `*.keystore`, `*.jks`, `.env*`, `*.p12`, preset files with
   passwords. (A tracked file that should be ignored is a finding even if
   currently innocuous.)
2. Check CI config for inline credentials instead of secret-store refs.
3. If a real secret was ever committed: treat as compromised — rotate it,
   then decide on history rewrite with all collaborators (see LFS retrofit
   warning in the version-control reference). Deleting the tip file is not
   remediation.

## CI workflow shape

Checkout (with LFS) → setup-godot (pinned) → `--import` → parse/format/lint
gates → tests (assert count) → boot smoke → `--export-release` per preset →
upload artifacts. Full layering and exit-code traps:
`gates-and-antipatterns.md`. Starting template:
`assets/github-actions-export.yml` (adapt version/preset matrix; the
template uses placeholders on purpose).
