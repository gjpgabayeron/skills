# Rust operations — fmt, Clippy, toolchain pin, lockfile policy

Loaded for: any Rust workspace/crate detected via `Cargo.toml` (and
`cargo metadata`), including the Rust half of hybrid TS+Rust projects.
Application/framework generation is out of scope — this wires the build/test
hygiene around code the generator or user already created.

## Detection commands

- `cargo metadata --format-version=1 --no-deps` (run from the candidate
  root). Read: `workspace_root` (may differ from cwd — `src-tauri` is often
  a member), workspace `members`, `target_directory`, packages with their
  `edition` and `rust-version` (MSRV).
- A virtual manifest (no `[package]`) means operations attach at the
  workspace root; per-crate `[lints]` attach per package.
- `rust-toolchain.toml` (or legacy `rust-toolchain`) present → that pin is
  the source of truth; respect it untouched on retrofit.

## `.gitignore` and `Cargo.lock`

- Ignore the **resolved** target dir from `cargo metadata`
  (`/target` at the workspace root by default; `cargo new` writes exactly
  that). Use `assets/gitignore-rust.template`, merged per `git-baseline.md`.
- `Cargo.lock` policy (Cargo book: for applications "you would certainly
  want to check it in"; libraries: "when in doubt, check it in too", with
  the tradeoff named): commit it for binaries/applications and Tauri apps
  (Tauri's own docs: commit `src-tauri/Cargo.lock`, never `target/`);
  for libraries, commit-or-not follows the project's existing state — if a
  lockfile exists, keep it tracked; if absent, report the choice in the
  handoff rather than deciding silently. Never gitignore a tracked lockfile
  without an explicit decision.

## Toolchain pin (greenfield)

- `assets/rust-toolchain.toml`: channel `stable`, `components` including
  `rustfmt` and `clippy`, minimal profile. The pin makes local and CI
  toolchains identical; rustup honours the file automatically.
- Retrofit with an existing pin: keep it. Retrofit without one: offer the
  pin as part of the plan (it changes everyone's next `cargo` invocation).

## rustfmt — minimal, stable-only

- `cargo fmt` infers parser/style edition from `Cargo.toml`; rustfmt's own
  docs recommend stating it explicitly when writing a config file, so a
  scaffolded `rustfmt.toml` contains one line:
  `style_edition = "2021"` (matched to the detected Cargo edition).
- ⚠ Unstable rustfmt options require nightly and are silently ignored on
  stable; `style_edition = "2027"` is nightly-only at snapshot. Scaffold
  **zero** unstable options on a stable pin — an ignored option that looks
  enforced is worse than none. Newer-edition manifests don't need the file
  at all; create it only when the project wants the pin explicit.

## Clippy — via Cargo lints table

- Prefer the stable `[lints.clippy]` table in `Cargo.toml` (per-crate or
  workspace-root) for warn/deny levels; it applies to `cargo clippy`,
  `cargo check`, and builds alike. ⚠ `clippy.toml` is documented unstable
  and may be deprecated — only touch it when it already exists or an MSRV
  (`msrv = "1.xx"`) setting is genuinely needed.
- Verification command: `cargo clippy --all-targets --all-features --
  -D warnings` for applications whose features all build; on retrofit,
  `--all-features` can surface pre-existing broken feature combos — report,
  don't paper over. Exactly one warnings-denial mechanism per gate (the
  Cargo-lints level **or** the CLI `-D warnings`, not silent stacks of both).

## Commit messages (Rust-only projects)

- Offer Cocogitto as the optional Rust-native path: `cargo install
  cocogitto` (disclose the install), then `cog check` validates
  Conventional Commits in CI. Only on explicit confirmation.
- `git-cliff` is changelog generation (its `require_conventional` option,
  since 2.9.0, embeds a check — it is not a dedicated message linter);
  `git-conventional` is a parser library. Recommend neither as the
  commit-msg gate.
- Hybrids with Node tooling: commitlint (Node reference) is the gate;
  don't run two commit-message systems on one repo.

## Verification set (Workflow D, Rust side)

`cargo fmt --all --check` → `cargo clippy … -D warnings` → `cargo test`
(only if tests exist; an empty suite is reported as such). CI assembly of
these commands: `references/ci-github-actions.md`.
