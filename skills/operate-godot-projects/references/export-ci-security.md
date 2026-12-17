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
  `global.json`), pinned by **full commit SHA** (release version recorded
  in a trailing comment), never a floating major tag — e.g.
  `chickensoft-games/setup-godot@669df51f7f4c210f0b1d58fde5dd0a1b0f031c63`
  (v2.5.0, verified Dec 2026; `use-dotnet` defaults true — needed for C#
  projects; no Godot 3 support). Apply the same SHA pinning to
  `actions/checkout` and `actions/upload-artifact`; see the template.
  The `abarichello/godot-ci` container image is the Docker alternative —
  pin a concrete version tag (or digest), never `latest`, for
  reproducibility.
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
- ⚠ Create the output directory first (`mkdir -p <out>` on Linux/macOS,
  `New-Item -ItemType Directory -Force <out>` on PowerShell) — export
  failures for a missing folder look like preset errors.

## Export-pack smoke (no templates needed)

Before a full export (and in CI without templates installed), prove the
preset ships what the game loads:

```bash
godot --headless --path . --import
godot --headless --path . --export-pack "<Preset>" build/game.pck
godot --headless --main-pack build/game.pck --quit-after 300
```

Then apply the log grep (`SCRIPT ERROR|^ERROR:`). This catches preset
include-filter omissions (e.g. an unimported `.txt` data file never ships),
import-remapped carriers (a `.csv` imported as a translation is absent as a
raw file unless Keep File is set), and `res://` writes that only fail in
exported builds. Preset-level gotchas — case-sensitive preset names,
template flavour matching including beta/rc builds, Web COOP/COEP headers
when Thread Support is on, Android SDK/keystore and the 4.8 custom
template path, macOS signing/notarization — live in
`patterns/export-patterns.md`; credentials/encryption stay here.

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

Treat any candidate secret's value as sensitive from the first hit:
report only the path and kind (tracked credential file, preset name,
inline-credential reference, key file present) — never copy the value
into chat, logs, tickets, or the audit report, and never quote the
offending line as evidence. Prefer name-only and count-only probes
(`git ls-files`, `git log --oneline --name-only`, `grep -l`) that
return paths without printing contents.

1. `git ls-files` + history scan for: `.godot/export_credentials.cfg`,
   `godot.gdkey`, `*.keystore`, `*.jks`, `.env*`, `*.p12`, preset files with
   passwords. (A tracked file that should be ignored is a finding even if
   currently innocuous.)
2. Check CI config for inline credentials instead of secret-store refs.
3. If a real secret was ever committed: treat as compromised — rotate it,
   then decide on history rewrite with all collaborators (see LFS retrofit
   warning in the version-control reference). Do not quote the secret in
   the finding — cite commit and path only. Deleting the tip file is not
   remediation.

## CI workflow shape

Checkout (with LFS) → setup-godot (pinned) → `--import` → parse/format/lint
gates → tests (assert count) → boot smoke → `--export-release` per preset →
upload artifacts. Full layering and exit-code traps:
`gates-and-antipatterns.md`. Starting template:
`assets/github-actions-export.yml` (adapt version/preset matrix; the
template uses placeholders on purpose).
