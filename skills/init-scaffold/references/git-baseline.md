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

## Staging and the opt-in first commit

- Stage explicit paths, never `git add -A` blindly; show `git status --short`
  so generated junk (build output, `node_modules/`, target dir) is visibly
  excluded before any commit conversation.
- First commit happens only on explicit opt-in at handoff. Message follows
  Conventional Commits (`chore: initial project setup` when commitlint is
  wired; a stricter project policy overrides).
- Push is never automated by this skill — handing over a staged, verified
  tree is the end state.
