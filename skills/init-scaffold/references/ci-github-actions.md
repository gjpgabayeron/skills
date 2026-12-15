# GitHub Actions CI — per-ecosystem workflows mirroring local gates

Loaded when the remote is GitHub (or absent-and-assumed per decision points)
and CI is in scope. One workflow per ecosystem: `ci.yml` (Node), `rust.yml`
(Rust). A mega-workflow that mixes ecosystems makes failures unreadable.

## Universal rules

- **Verify action majors at scaffold time.** Official examples drift
  (`actions/checkout` quoted from `@v4` to `@v7` across pages in Dec 2026;
  `actions/setup-node` latest was v7 at snapshot). The assets carry
  `<VERIFY-MAJOR>` placeholders — replace from current primary sources
  (action repos' release pages) and write the verified major in; never ship
  a placeholder silently.
- Minimal `permissions: contents: read` unless a step demonstrably needs more.
- Triggers: push + pull_request. No secrets in any baseline workflow.
- Existing workflows are preserved: extend by plan (Workflow B) or add a
  sibling file — never duplicate a job that already exists elsewhere.
- Name steps after the local command they run, so a red CI step maps 1:1 to
  a local reproduction.

## Node workflow (`assets/github-actions-node.yml`)

Order mirrors Workflow D: checkout → toolchain → frozen install → format
check → lint → typecheck → tests (if script exists) → build.

- **Manager forms (frozen installs):** npm `npm ci`, pnpm
  `pnpm install --frozen-lockfile`, Yarn `--immutable`/frozen per detected
  major, Bun `bun install --frozen-lockfile`. No lockfile → no frozen form:
  report that gap (the lockfile should be committed) instead of silently
  installing floating.
- **Node version:** `actions/setup-node` with `node-version-file` pointing
  at the project's one version source (`.nvmrc`/`.node-version`). ⚠ setup-node's
  `cache:` option requires the lockfile it keys on (`cache-dependency-path`
  when non-default) — no lockfile, no cache option.
- **pnpm setup — pick exactly one path:** `pnpm/action-setup` **before**
  setup-node, *or* setup-node's built-in `cache: pnpm` (which installs pnpm
  via Corepack under the hood). Running both is a known conflict; choose one
  and say which. ⚠ Dec 2026 snapshot: Corepack is not bundled with Node ≥25 —
  another reason the explicit action is usually the safer pick. Re-verify.
- Bun has no setup-node cache support (upstream issue open at snapshot):
  `oven-sh/setup-bun` only, no `cache:` claim.
- Trees with Husky: `HUSKY=0` env on install steps; commitlint re-run in CI
  over the pushed range.
- Next.js projects: lint is its own step (`npm run lint` equivalent) —
  `next build` does not lint (see `react-web.md`).

## Rust workflow (`assets/github-actions-rust.yml`)

Order: checkout → toolchain (one route) → fmt check → Clippy → test → build.

- **Toolchain — exactly one route:**
  1. Pin file exists → `actions-rust-lang/setup-rust-toolchain` (snapshot
     v2: installs per the toolchain file, cache on by default, warnings
     denied by default — ⚠ verify its current flags at scaffold time).
  2. No pin → plain rustup channel install, or the third-party
     `dtolnay/rust-toolchain@stable` (active and widely used, but
     third-party — never label it official).
  3. Never `actions-rs/toolchain` — archived since 2023.
- **Caching — exactly one mechanism:** setup-rust-toolchain's built-in
  cache *or* `Swatinem/rust-cache@v2` after the toolchain step. Stacking
  both doubles restore time for nothing.
- Local commands mirrored: `cargo fmt --all --check`,
  `cargo clippy --all-targets --all-features -- -D warnings` (adapt flags
  per `rust-operations.md` findings), `cargo test`, `cargo build --release`
  only when the project ships a binary.
- Default runner `ubuntu-latest`. An OS matrix (`windows-latest`,
  `macos-latest`) is added only when detection shows a genuinely
  multiplatform Rust project or the user asks — multi-OS CI for a
  Linux-only crate is cost without signal. Note runner ≠ target: a
  `*-linux-gnu` build on `ubuntu-latest` is not a musl/alpine guarantee.

## Verify the workflow before handoff

Parse-check the YAML locally when a linter is available (e.g. `actionlint`
if present — don't install tooling just to check, report unchecked
honestly); confirm every `run:` command exists in `package.json`/Cargo as
verified locally in Workflow D. A CI step naming a script that doesn't
exist is a scaffold-time bug, not a CI discovery.
