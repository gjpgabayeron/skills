---
name: init-scaffold
description: 'Initialize operations for new/existing Node/TypeScript/React and Rust repos: detect state, initialise Git when absent, add only missing baseline — .gitignore/.editorconfig, commitlint and Git hooks, lint/format/typecheck wiring, GitHub Actions CI running the same local commands, AGENTS.md agent rules, a branching strategy, VS Code format-on-save/paste settings, and (public projects, explicitly chosen) a LICENSE. Use alongside create-vite/create-next-app/cargo new, when asked to scaffold/set up a project, initialise Git, add agent rules, document branching, set up format on save/paste or .vscode settings, choose a license, or add CI, commitlint, hooks, linting, formatting or typecheck gates to a Node/TypeScript/React or Rust project — greenfield or retrofit, never generating application code. Do not use for building apps, UI, or skills from scratch, for Godot projects (use operate-godot-projects), for audit/advice-only agent-rules or branching requests, or to audit a setup you are not asked to build.'
license: MIT
---

# Initialize Project

The operations layer beside project scaffolding: generators (`create-vite`,
`create-next-app`, `cargo new`) create the application; this skill adds the
repository baseline around it — Git init when absent, ignore/editor rules,
commitlint and hooks, lint/format/typecheck wiring, CI that runs the same
commands verified locally, `AGENTS.md` agent rules, a documented branching
strategy, VS Code format-on-save/paste settings, and — for public projects,
on an explicit user choice only — a `LICENSE`. It generates no application
code and chooses no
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
| Agent rules            | Root/nested `AGENTS.md`, `CLAUDE.md`, other agent-rule files (`.cursor/rules/`, …)                                                           | Create-filled vs validate-and-merge; shim plan; nested files preserved       |
| Editor settings        | `.vscode/settings.json`, `.vscode/extensions.json`, detected formatter (Prettier/Biome/rustfmt)                                              | Merge/create/skip-if-no-formatter; gitignore exception need                  |
| Branching state        | Current + actual default branch, remote host, branching rules already in `AGENTS.md`/`CONTRIBUTING.md` if present                            | Trunk template vs preserved authored rules; GitFlow only on explicit request |
| License state          | `LICENSE`/`LICENCE`/`COPYING`, `package.json` `license`/`private`, `Cargo.toml` `license`                                                    | Preserve; mismatch/gap finding; greenfield public-intent ask                 |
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
- Branching variant: trunk-based short-lived branches are the default
  (`references/git-baseline.md`); document GitFlow only when the user
  explicitly requests it or names release branches. Branch protection and
  branching-tooling installs are never set up without an explicit opt-in.
- License (greenfield): ask once — choice plus copyright holder — only when
  public/open-source/publishing intent is indicated or a license is
  explicitly requested; create `LICENSE` only on an affirmative pick, else
  report "no LICENSE — all rights reserved" as a gap. Never infer the
  holder. Retrofit with a missing license: plan-time gap finding, create
  only on an explicit pick when approving the plan.
- Anything in the deferred list (test frameworks, monorepo creation,
  Dependabot, Docker, README/`SECURITY.md`/`CONTRIBUTING.md`/`AUTHORING.md`
  creation): out of scope — say so instead of asking the user to design it
  inside this skill.

## Workflows

### A. Greenfield baseline (empty dir, or a generator just ran)

1. If application code is also requested, the official generator runs first
   (or separately) — this skill then layers operations onto its output.
2. `git init` if absent (respect configured `init.defaultBranch`, else
   `main`); install/merge baseline files; record the branching decision
   (trunk-based default, GitFlow only on explicit request) and run the
   license decision point. Detail: `references/git-baseline.md`; templates
   in `assets/`.
3. Apply each detected ecosystem's reference: Node/TS
   (`references/node-typescript.md`, `references/react-web.md`,
   `references/node-lint-format-hooks.md`) and/or Rust
   (`references/rust-operations.md`). Hybrids compose both.
4. Add editor settings — merged `.vscode/settings.json` +
   `extensions.json` with format-on-save/paste, formatter derived from
   detection (`references/editor-settings.md`); skip-and-report when no
   formatter mapping exists.
5. Add agent rules last among the writers (`references/agent-rules.md`):
   create detection-filled `AGENTS.md` plus the thin `CLAUDE.md` shim —
   after gate wiring, so every command it names is real.
6. Add per-ecosystem CI invoking the locally verified commands
   (`references/ci-github-actions.md`).
7. Verify via Workflow D.

_Done when:_ baseline files exist, gates ran (or their absence is reported),
editor/agent/license modules are added or reported as gaps, and
`git status` shows the staged additions.

### B. Retrofit an existing project

1. Report Step-0 findings **before edits**, unless the user named the exact
   fix. Propose the merge plan, grouped by module (git/branching/license,
   editor settings, agent rules, gates, CI) — including `AGENTS.md`
   validation findings, `.vscode/` merge conflicts, and any license
   gap/mismatch; overwrites wait for approval.
2. Fill only missing gates; keep deliberate alternatives; enable TS extras
   per-flag after a `tsc` run. Detail: ecosystem references above. Apply
   the editor/agent modules per their references (merge-only; existing
   `CLAUDE.md` preserved, nested `AGENTS.md` files untouched).
3. Unsupported stack/framework detected → report it as unsupported in v1,
   offer the explicitly-scoped Git baseline only — plus the stack-agnostic
   slice of the new modules where detection supports it (branching section,
   `AGENTS.md` with no invented commands, `.vscode/` only with a detectable
   formatter) — and point at `references/roadmap-and-expansion.md`. Never
   transplant another stack's tooling rules by analogy.

_Done when:_ every pre-existing file is either untouched or shown in the
approved plan, and pre-existing failures are reported as findings — never
hidden by weakening a profile to pass.

### C. Hybrid TS + Rust (Tauri-pattern and similar)

1. Confirm both ecosystems from probes (Step 0), including the real workspace
   root via `cargo metadata` — `src-tauri` may be the workspace or a member.
2. Apply the Node and Rust references independently; keep separate CI
   workflows so each ecosystem's gates stay readable. Editor settings and
   agent rules are applied **once**, composed from both ecosystems
   (per-language formatters; commands from both sides), not twice.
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
2. Run the new-module probes: every command named in `AGENTS.md` exists;
   no `<placeholder>` survives; the `CLAUDE.md` shim carries no duplicated
   rules; only the chosen branching variant is present; instantiated
   `settings.json` parses and its formatter IDs match detection;
   `git check-ignore` shows `.vscode/settings.json` not ignored and a
   scratch `.vscode/` path ignored (detail: the two new references).
3. Report a table: **added / already present (kept) / gaps / deferred**, with
   exact commands and results — including separate rows for agent rules,
   branching, editor settings, and license. A gate not run is reported as
   not run.
4. Offer the first commit as an explicit opt-in (conventional message, e.g.
   `chore: initial project setup`); stage only the agreed files. Never push.

_Done when:_ the user can see precisely what exists, what was verified, and
what remains a known gap.

## Reference load map

| Task                                                                                                                                          | Load                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Git init-if-absent, default branch, ignore/editorconfig merging, PR template, branching/PR discipline, license selection, opt-in first commit | `references/git-baseline.md`            |
| AGENTS.md creation/merge, CLAUDE.md shim, agent behaviour section, command-existence validation                                               | `references/agent-rules.md`             |
| .vscode settings/extensions merge, format-on-save/paste, formatter→extension mapping, .vscode gitignore exception                             | `references/editor-settings.md`         |
| Package-manager/Node-version detection, Corepack nuance, tsconfig strict greenfield vs retrofit, TS 6 breaks                                  | `references/node-typescript.md`         |
| Framework detection precedence; Next.js vs Vite vs React Router lint wiring; CRA/Remix legacy handling                                        | `references/react-web.md`               |
| ESLint flat + type-aware linting, Prettier pinning, Biome-alternative rule, Husky/lint-staged/commitlint wiring                               | `references/node-lint-format-hooks.md`  |
| Cargo probe, rustfmt/Clippy baselines, toolchain pin, Cargo.lock/target policy, Rust-only Cocogitto option                                    | `references/rust-operations.md`         |
| Per-ecosystem GitHub Actions assembly, frozen installs, caching rules, matrix principle, verify-majors-at-scaffold-time                       | `references/ci-github-actions.md`       |
| win32 sessions: pwsh quoting, paths with spaces, POSIX-sh hook files on Windows, EOL mechanism                                                | `references/windows-powershell.md`      |
| Unsupported stack encountered, or planning support for another stack/language                                                                 | `references/roadmap-and-expansion.md`   |
| Version applicability, primary sources, ⚠ re-verify list, corrections log                                                                     | `references/provenance-and-versions.md` |

## Assets (adapt after detection — never copy blind)

| Asset                               | Use when                                                     |
| ----------------------------------- | ------------------------------------------------------------ |
| `assets/gitignore-node.template`    | Node/TS/React ignore rules (merge into existing)             |
| `assets/gitignore-rust.template`    | Rust target-dir ignore                                       |
| `assets/editorconfig.template`      | Repo-wide editor rules (merge into existing)                 |
| `assets/agents-md.template`         | `AGENTS.md` skeleton — seven sections, detection-filled      |
| `assets/claude-md.template`         | Thin `CLAUDE.md` shim importing `AGENTS.md` (no rule copies) |
| `assets/vscode-settings.template`   | Strict-JSON `.vscode/settings.json` (format-on-save/paste)   |
| `assets/vscode-extensions.template` | Derived `.vscode/extensions.json` recommendations            |
| `assets/github-actions-node.yml`    | Starting the Node CI workflow (verify action majors first)   |
| `assets/github-actions-rust.yml`    | Starting the Rust CI workflow (pick one toolchain route)     |
| `assets/pull_request_template.md`   | PR template when none exists (incl. branching checklist)     |
| `assets/rust-toolchain.toml`        | Greenfield Rust toolchain pin                                |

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
- "Just ran create-vite — ops baseline plus AGENTS.md agent rules,
  format-on-save, and a documented branching strategy; no app code changes."
- "Add AGENTS.md agent rules and VS Code format-on-save to this existing
  Vite repo; keep my CLAUDE.md as it is."
- "New public Rust utility — MIT license under my name, plus the ops
  baseline with agent rules."

Near-miss prompts (this skill should **not** load):

- "Scaffold a settings page with a sidebar and cards." → application/UI
  generation, not repository operations.
- "Create a new agent skill for reviewing PRs." → skill authoring, not
  project operations.
- "Set up this Godot 4 project for export." → `operate-godot-projects`.
- "Audit why our existing CI is slow; don't change anything yet." →
  performance audit, not initialization (load only if asked to build/fix the
  baseline).
- "Review my AGENTS.md and tell me what's wrong; don't change anything." →
  audit-only, not scaffolding.
- "Should I use GitFlow or trunk-based branching? Just want advice." →
  advice-only, no files to write.
- "Create SECURITY.md and CONTRIBUTING.md for this repo." → deferred policy
  docs, out of scope for this skill — say so.

## Refusal and deferral

Stop and ask (or defer) when:

- The repo is a Godot project → defer to `operate-godot-projects`, stated.
- The remote is not GitHub and CI was requested → confirm the provider first.
- Detection shows an unsupported stack/framework (CRA, Remix v2, Python, Go,
  …) → report unsupported-in-v1, offer the Git baseline explicitly scoped
  (plus the stack-agnostic agent/branching/editor slice where detection
  supports it), point at `references/roadmap-and-expansion.md`; never
  improvise its tooling.
- Branch protection, branching-tooling installs, or creating feature
  branches would be needed → stop and ask; documentation-only is the
  default (`references/git-baseline.md`).
- A license pick exists but the copyright holder is unknown → stop and ask;
  never invent a holder name/year attribution.
- The request is audit-only or advice-only about `AGENTS.md`/branching →
  do not scaffold files; report and defer.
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
