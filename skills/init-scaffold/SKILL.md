---
name: init-scaffold
description: 'Initialize project operations for new or existing Node/TypeScript/React and Rust repositories: detect the current state, initialise Git when absent, and add only the missing baseline — .gitignore/.editorconfig, commitlint and Git hooks, lint/format/typecheck wiring, and GitHub Actions CI that runs the same local commands. Use alongside create-vite/create-next-app/cargo new, when asked to scaffold or set up a new project or repo, initialise Git for a project, or add standard CI, commitlint, hooks, linting, formatting, or typecheck gates to a Node/TypeScript/React or Rust project — greenfield or retrofit, never generating application code. Do not use for building apps, UI, or skills from scratch, for Godot projects (use operate-godot-projects), or to audit an existing setup you are not asked to build.'
license: MIT
---

# Initialize Project

The operations layer beside project scaffolding: generators (`create-vite`,
`create-next-app`, `cargo new`) create the application; this skill adds the
repository baseline around it — Git init when absent, ignore/editor rules,
commitlint and hooks, lint/format/typecheck wiring, and CI that runs the same
commands verified locally. It generates no application code and chooses no
framework architecture. Stacks supported in v1: Node/TypeScript (React web)
and Rust. Other stacks are roadmap candidates (`references/roadmap-and-expansion.md`),
never improvised by transplanting these rules.

## Precedence (highest first)

1. The user's explicit instruction in this conversation.
2. Project standards already in the repo: `AGENTS.md`/conventions docs, an
   existing `packageManager`/lockfile, toolchain pins, CI, lint/format config.
3. Patterns observable in the repo (existing scripts, layout, deliberately
   chosen alternative tools).
4. Official documentation for the detected stack and versions.
5. Community conventions — labelled as such, never presented as official.

Official facts beat this skill's snapshot: where current primary sources
contradict a ⚠ claim below or in a reference, the primary source wins and
`references/provenance-and-versions.md` is the corrections log.

**Operating rules.** Add only what detection proves missing; merge into
existing config instead of replacing it; preserve a deliberate alternative
tool (e.g. an existing Biome formatter) rather than layering a second one;
show the plan before overwriting anything or retrofitting an existing repo,
while greenfield work proceeds and reports; disclose every package/component
install before running it; stage specific files and show `git status` —
first commit only on explicit opt-in, push never.

## Step 0 — Detect before writing (always)

| Signal                 | File / probe                                                                                                                                 | What it decides                                                              |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Git state              | `git rev-parse --is-inside-work-tree`, current branch, remotes                                                                               | Init needed? Nested-repo risk? CI provider?                                  |
| Existing baseline      | `.gitignore`, `.editorconfig`, PR template, `.github/workflows/`                                                                             | What to merge vs add; duplicate-workflow risk                                |
| Hosting remote         | `git remote -v` host                                                                                                                         | GitHub Actions applies, or stop-and-ask (Workflow B)                         |
| Node manager           | `packageManager`/`devEngines` field, then lockfile (`pnpm-lock.yaml`, `package-lock.json`, `yarn.lock`, `bun.lock*`)                         | Frozen-install and CI-cache form; multiple lockfiles = surface conflict, ask |
| Node version           | `.nvmrc`, `.node-version`, `engines`, `devEngines.runtime`, `volta`                                                                          | The one version source of truth; CI mirrors it                               |
| TypeScript             | `typescript` dep major, `tsconfig*.json` chain                                                                                               | Greenfield/retrofit strictness path; TS 6 default-breaks (⚠)                 |
| React framework        | In precedence order: `next` dep → `react-router` + `@react-router/dev` → `@remix-run/*` → `vite` → `react-scripts`                           | Which reference branch applies; legacy = report-only                         |
| Existing Node gates    | ESLint/Prettier/Biome config, Husky/commitlint/lint-staged, package scripts (`typecheck`, `lint`, `format`, `test`, `build`)                 | Skip configured, keep deliberate alternatives, fill gaps only                |
| Rust shape             | `Cargo.toml`, `cargo metadata --format-version=1 --no-deps` when Cargo exists                                                                | Workspace vs crate, root, resolved target dir, edition, `rust-version`       |
| Rust pin               | `rust-toolchain.toml` / `rust-toolchain`                                                                                                     | Respect untouched; CI installs what it says                                  |
| Hybrid (Tauri-pattern) | `src-tauri/tauri.conf.json` **plus** `tauri`/`tauri-build` in `src-tauri/Cargo.toml` (`@tauri-apps/*` deps corroborate, never suffice alone) | Compose Node + Rust references; framework config deferred                    |
| Domain deferral        | `project.godot` present                                                                                                                      | Stop: Godot → `operate-godot-projects`                                       |
| Platform               | OS/shell of the session                                                                                                                      | Load `references/windows-powershell.md` on win32                             |

_Done when:_ the detected state is stated from file evidence, absent and
contradictory signals are listed, and no decision the repo already answers
gets re-asked. Ask one consequential question at a time only for genuinely
absent decisions (greenfield package manager, non-GitHub CI, overwrites,
retrofit strict-flag opt-ins, Rust-only Cocogitto install).

## Decision points — detect or ask, never silently assume

- Package manager (greenfield with no lockfile/`packageManager`): ask; never
  assume npm/pnpm/yarn/bun.
- CI provider when the remote is absent or not GitHub: GitHub Actions is the
  default assumption — confirm rather than write a dead workflow.
- Any overwrite of existing config, or applying stricter TS flags to existing
  code: plan first (Workflow B), per-flag opt-in.
- Rust-only commit convention: offer Cocogitto; install only on confirmation.
- Anything in the deferred list (test frameworks, monorepo creation,
  Dependabot, Docker, licence/README/`AGENTS.md` stubs): out of scope — say
  so instead of asking the user to design it inside this skill.

## Workflows

### A. Greenfield baseline (empty dir, or a generator just ran)

1. If application code is also requested, the official generator runs first
   (or separately) — this skill then layers operations onto its output.
2. `git init` if absent (respect configured `init.defaultBranch`, else
   `main`); install/merge baseline files. Detail:
   `references/git-baseline.md`; templates in `assets/`.
3. Apply each detected ecosystem's reference: Node/TS
   (`references/node-typescript.md`, `references/react-web.md`,
   `references/node-lint-format-hooks.md`) and/or Rust
   (`references/rust-operations.md`). Hybrids compose both.
4. Add per-ecosystem CI invoking the locally verified commands
   (`references/ci-github-actions.md`).
5. Verify via Workflow D.

_Done when:_ baseline files exist, gates ran (or their absence is reported),
and `git status` shows the staged additions.

### B. Retrofit an existing project

1. Report Step-0 findings **before edits**, unless the user named the exact
   fix. Propose the merge plan; overwrites wait for approval.
2. Fill only missing gates; keep deliberate alternatives; enable TS extras
   per-flag after a `tsc` run. Detail: ecosystem references above.
3. Unsupported stack/framework detected → report it as unsupported in v1,
   offer the explicitly-scoped Git baseline only, and point at
   `references/roadmap-and-expansion.md`. Never transplant another stack's
   tooling rules by analogy.

_Done when:_ every pre-existing file is either untouched or shown in the
approved plan, and pre-existing failures are reported as findings — never
hidden by weakening a profile to pass.

### C. Hybrid TS + Rust (Tauri-pattern and similar)

1. Confirm both ecosystems from probes (Step 0), including the real workspace
   root via `cargo metadata` — `src-tauri` may be the workspace or a member.
2. Apply the Node and Rust references independently; keep separate CI
   workflows so each ecosystem's gates stay readable.
3. Verify in dependency order (frontend checks/build before any Rust bundling
   step the framework itself defines); defer all framework behaviour config
   to the framework's own tooling and docs.

_Done when:_ both ecosystems' local gates ran and each workflow mirrors its
local commands.

### D. Verify and hand off

1. Run what now exists, in order: format check → lint → typecheck → tests
   (only if a test script exists) → build; Rust:
   `cargo fmt --all --check`, Clippy with warnings denied, `cargo test`.
   Verify config discovery actually resolves (the tool reads the new config,
   not a fallback).
2. Report a table: **added / already present (kept) / gaps / deferred**, with
   exact commands and results. A gate not run is reported as not run.
3. Offer the first commit as an explicit opt-in (conventional message, e.g.
   `chore: initial project setup`); stage only the agreed files. Never push.

_Done when:_ the user can see precisely what exists, what was verified, and
what remains a known gap.

## Reference load map

| Task                                                                                                                    | Load                                    |
| ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Git init-if-absent, default branch, ignore/editorconfig merging, PR template, opt-in first commit                       | `references/git-baseline.md`            |
| Package-manager/Node-version detection, Corepack nuance, tsconfig strict greenfield vs retrofit, TS 6 breaks            | `references/node-typescript.md`         |
| Framework detection precedence; Next.js vs Vite vs React Router lint wiring; CRA/Remix legacy handling                  | `references/react-web.md`               |
| ESLint flat + type-aware linting, Prettier pinning, Biome-alternative rule, Husky/lint-staged/commitlint wiring         | `references/node-lint-format-hooks.md`  |
| Cargo probe, rustfmt/Clippy baselines, toolchain pin, Cargo.lock/target policy, Rust-only Cocogitto option              | `references/rust-operations.md`         |
| Per-ecosystem GitHub Actions assembly, frozen installs, caching rules, matrix principle, verify-majors-at-scaffold-time | `references/ci-github-actions.md`       |
| win32 sessions: pwsh quoting, paths with spaces, POSIX-sh hook files on Windows, EOL mechanism                          | `references/windows-powershell.md`      |
| Unsupported stack encountered, or planning support for another stack/language                                           | `references/roadmap-and-expansion.md`   |
| Version applicability, primary sources, ⚠ re-verify list, corrections log                                               | `references/provenance-and-versions.md` |

## Assets (adapt after detection — never copy blind)

| Asset                             | Use when                                                   |
| --------------------------------- | ---------------------------------------------------------- |
| `assets/gitignore-node.template`  | Node/TS/React ignore rules (merge into existing)           |
| `assets/gitignore-rust.template`  | Rust target-dir ignore                                     |
| `assets/editorconfig.template`    | Repo-wide editor rules (merge into existing)               |
| `assets/github-actions-node.yml`  | Starting the Node CI workflow (verify action majors first) |
| `assets/github-actions-rust.yml`  | Starting the Rust CI workflow (pick one toolchain route)   |
| `assets/pull_request_template.md` | PR template when none exists                               |
| `assets/rust-toolchain.toml`      | Greenfield Rust toolchain pin                              |

## Examples

Trigger prompts (this skill should load):

- "I just ran create-next-app in this folder — set up git init, commitlint,
  lint/format/typecheck and CI, but don't change any app code."
- "This existing Vite + pnpm repo has no CI, hooks or formatter. Add the
  standard ops baseline without overwriting my eslint config."
- "cargo new'd a Rust binary — wire rustfmt/clippy, a toolchain pin, CI, and
  make sure target/ is gitignored."
- "Tauri app here: set up the ops baseline for both the TS frontend and the
  Rust backend; leave the Tauri config alone."

Near-miss prompts (this skill should **not** load):

- "Scaffold a settings page with a sidebar and cards." → application/UI
  generation, not repository operations.
- "Create a new agent skill for reviewing PRs." → skill authoring, not
  project operations.
- "Set up this Godot 4 project for export." → `operate-godot-projects`.
- "Audit why our existing CI is slow; don't change anything yet." →
  performance audit, not initialization (load only if asked to build/fix the
  baseline).

## Refusal and deferral

Stop and ask (or defer) when:

- The repo is a Godot project → defer to `operate-godot-projects`, stated.
- The remote is not GitHub and CI was requested → confirm the provider first.
- Detection shows an unsupported stack/framework (CRA, Remix v2, Python, Go,
  …) → report unsupported-in-v1, offer the Git baseline explicitly scoped,
  point at `references/roadmap-and-expansion.md`; never improvise its tooling.
- A step would overwrite existing config, flip strict TS flags on existing
  code, or install a Rust-only commit tool without confirmation.
- Version combinations are unsupported by their vendors (⚠ topic in
  `references/provenance-and-versions.md`) → report, don't force installs.
- The request is actually application generation or framework selection →
  defer to the official generator/docs.

**Deferral shape:** state what was detected and what is missing, then the
cheapest next action.

> "Detected: Vite + pnpm, no git repo, no lockfile conflict. Next: git init +
> baseline, then I ask npm-vs-pnpm once before writing hooks/CI."
