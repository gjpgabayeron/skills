# Git baseline — init, ignore/editor rules, PR template, first commit

Loaded for: deciding whether Git exists, initialising it when absent, merging
ignore/editor rules without clobbering, adding a PR template, and the opt-in
first commit. Ecosystem ignore specifics live in the stack references; this
file is the shared Git layer.

## Initialise only when truly absent

- Probe first: `git rev-parse --is-inside-work-tree` plus the branch/remote
  state. Inside an existing repo, the project root is the repo root — never
  `git init` a nested repo into a subdirectory unless the user confirms that
  subdirectory is its own project.
- Absent → `git init`, respecting any configured `init.defaultBranch`
  (check `git config --get init.defaultBranch`); use `main` only when nothing
  is configured. Never rename branches in an existing repo as a side effect.
- A newly initialised repo has no remote: CI setup then assumes GitHub per
  the skill's decision points; confirm before writing workflows for a
  non-GitHub host.

## `.gitignore` — merge, never replace

- Read the existing file (or its absence). Append only the missing patterns
  from `assets/gitignore-node.template` / `assets/gitignore-rust.template`,
  keeping the project's own entries and ordering intact. Say which template
  sections were taken and which skipped (framework-generated dirs belong only
  to the detected framework — see `react-web.md`).
- Lockfiles are committed, not ignored: the detected Node lockfile, and
  `Cargo.lock` per `rust-operations.md`. `node_modules/` and the resolved
  Rust target directory are ignored.
- Environment files: ignore `.env` and `.env.*` with the conventional
  `!.env.example` exception in the template. Creating an `.env.example` is
  deferred scope (v1) — mention it as a gap, don't invent variables.
- EOL mechanism: pick exactly one per repo and document it — `.gitattributes`
  `* text=auto eol=lf`, or `core.autocrlf=input`. Verify with
  `git check-ignore` probes on one ignored path per ecosystem.

## `.editorconfig` — merge, keep the project's choices

- Existing charset/EOL/indent rules win; add only absent sections from
  `assets/editorconfig.template` (universal defaults, plus a Rust section so
  `.rs` files indent by four regardless of the JS default of two).
- A conflicting existing rule is reported in the Workflow B plan, not
  silently rewritten.

## PR template

- Add `assets/pull_request_template.md` only when no template exists in any
  recognised location (`.github/pull_request_template.md`,
  `.github/PULL_REQUEST_TEMPLATE/`, `docs/pull_request_template.md`).
  Adapt its checklist to the gates this skill actually wired — a template
  demanding checks the repo cannot run is worse than none.

## Branching and PR discipline (documentation only)

The branching strategy is written into the project's `AGENTS.md`
("Git & branching" section — see `references/agent-rules.md`) and
reinforced by the PR template checklist when the template comes from
`assets/pull_request_template.md`. This section is the canonical text
the generated section summarises. Naming below uses the repo's _actual_
default branch (detected at Step 0) — never hardcode `main` into a
project whose default branch is named differently.

**Default model — trunk-based.** Short-lived branches off the default
branch, merged back by PR soon after the work is done; no long-lived
branch is kept in parallel as a permanent integration target.

- Naming (lowercase kebab suffix, prefixes mirror commit types):
  `feat/…`, `fix/…`, `chore/…`, `docs/…`, `refactor/…`.
- Merge by PR once the locally wired gates pass and CI is green; update
  the branch with the default branch before merging; squash merge into
  a single commit (its message format is a GitHub repo setting —
  PR-title-based formats are the common default ⚠ verify at scaffold
  time), so PR titles follow the repo's commitlint config (see
  `node-lint-format-hooks.md`).
- Delete the branch after merge.
- Solo exception: a solo maintainer may commit directly to the default
  branch for small, low-risk changes (gates still run locally first).
  The PR rule binds contributor and agent work; the generated
  `AGENTS.md` states the exception explicitly instead of pretending
  every commit is a PR.

**GitFlow variant — explicit opt-in only.** Long-lived `develop` plus
`release/…` and `hotfix/…` branches, `feature/…`/`bugfix/…` working
branches. Document it in the project's `AGENTS.md` only when the user
explicitly asks for GitFlow or names release branches at scaffold time;
otherwise it stays in this reference. Release management for
trunk-based projects is a tag on the default branch, not a branch.

Enforcement stays documentation: no branch-protection rulesets, no
`git-flow`/Cocogitto-style tooling installs, and this skill never
creates feature branches. Any of those is a stop-and-ask opt-in.
On retrofit, an existing branching section in `AGENTS.md` (or rules in a
`CONTRIBUTING.md`) prevails — report divergence from the default in the
Workflow B plan; don't silently rewrite authored rules.

## License — selection-gated, public intent only

A license is a creation-time decision, but only a _public_ project needs
the file: no `LICENSE` on a public repo means all rights reserved by
default, while a private project loses nothing by having none. The
skill therefore asks exactly once, and only when public intent is real:

- **Greenfield:** ask only when the user indicated public/open-source/
  publishing intent, or explicitly asks for a license. Offer the common
  SPDX choices (MIT — the maintainer's own public projects use it —
  Apache-2.0, BSD-3-Clause, GPL-3.0-only; or an SPDX identifier the user
  supplies) plus "none / private". On an affirmative pick, ask for the
  copyright holder name (confirm a candidate from `git config user.name`
  if offered — never silently adopt it as the legal holder), then create
  `LICENSE` at the repo root from the canonical text fetched from the
  SPDX license list (`spdx.org/licenses/…` ⚠ verify the URL and text at
  scaffold time; MIT's placeholders are `<year> <copyright holders>`),
  placeholders substituted, source recorded in the handoff. No license
  texts are bundled as assets — legal text
  must be exact and current, and the SPDX source is the authority.
- **No pick / no public intent:** create nothing, ask nothing further,
  and report the gap at handoff: "no LICENSE — all rights reserved;
  add before public release."
- **Retrofit:** an existing `LICENSE`/`LICENCE`/`COPYING` file, or a
  manifest license field (`package.json` `license`, `Cargo.toml`
  `license`), is preserved untouched and reported as already-present.
  A manifest declaration with no file, or a missing license entirely, is
  a Workflow B plan _gap finding_ — create the file only when the user
  picks a license and holder when approving the plan. `private: true`
  in `package.json` means not-applicable; report it as such.
- A manifest field that contradicts the `LICENSE` file is reported as a
  mismatch finding, never silently "fixed".

`SECURITY.md`, `CONTRIBUTING.md`, and `AUTHORING.md` creation stay out
of scope (pre-publication, pre-collaboration, and repo-type-specific
artifacts respectively) — say so when asked instead of improvising them.

## Staging and the opt-in first commit

- Stage explicit paths, never `git add -A` blindly; show `git status --short`
  so generated junk (build output, `node_modules/`, target dir) is visibly
  excluded before any commit conversation.
- First commit happens only on explicit opt-in at handoff. Message follows
  Conventional Commits (`chore: initial project setup` when commitlint is
  wired; a stricter project policy overrides).
- Push is never automated by this skill — handing over a staged, verified
  tree is the end state.
