# Agent rules — AGENTS.md creation/merge and the CLAUDE.md shim

Loaded for: creating or merging `AGENTS.md` agent rules, and the thin
`CLAUDE.md` shim. This is default-on baseline work: greenfield creates the
file, retrofit proposes it through Workflow B. The branching rules this
file points at live in `references/git-baseline.md`; editor settings it
points at live in `references/editor-settings.md`.

## Principles

- **`AGENTS.md` is the single canonical rules file.** No other agent file
  carries a copy of the rules. Other tools' files (`.cursor/rules/`,
  `.github/muse-instructions.md`, `GEMINI.md`, …) are detected and
  preserved untouched, and reported as already-present — never generated
  by this skill.
- **Never overwrite an existing `AGENTS.md`.** Absent → create it filled
  from `assets/agents-md.template`. Present → validate it against detected
  reality and merge in only the missing sections (below).
- **No unresolved TODOs at handoff.** Placeholders are filled from
  detection or the line is dropped. A section conditional on a tool or
  script that does not exist is omitted, not stubbed.
- **Write agent rules after the gates are wired.** Commands are documented
  only once the scripts exist and have run (Workflow A step order; the
  commands section must name only what detection proves).

## Detection additions

Probe at Step 0: root `AGENTS.md`, nested `AGENTS.md` files (subdirectory
rules that legitimately scope part of a repo — preserve them, never flatten
them into the root file), `CLAUDE.md`, and other agent-rule files. Nested
files are out of scope for rewriting: validate the root file only, and
report nested files as already-present.

## The seven sections (template contract)

`assets/agents-md.template` carries exactly these sections, in order:

1. **Project & stack** — detected stacks/frameworks, package manager,
   the files that pin versions (`.nvmrc`, `packageManager`,
   `rust-toolchain.toml`, `rust-version`). Name the source file rather
   than restating a version literal that will drift.
2. **Commands** — the canonical spelling per gate: frozen install, dev/run,
   `format`, `format:check`, lint, typecheck, test, build (Rust: the
   `cargo` equivalents). Every command named must exist after wiring:
   Node script keys read from `package.json`, never assumed. Omit dev/test
   lines when no such script exists.
3. **Working rules** — preserve existing patterns and deliberate tool
   choices; smallest change that meets the request; no new dependencies
   without disclosure and approval; never weaken a gate to make it pass;
   report pre-existing failures as findings.
4. **Code style & formatting** — follow `.editorconfig` and the detected
   formatter's own config; format-on-save/paste comes from `.vscode/`
   (see `editor-settings.md`); never hand-adjust style against formatter
   output.
5. **Git & branching** — the project's branching variant (trunk-based by
   default; GitFlow only when explicitly chosen), naming prefixes,
   PR/squash discipline, the solo direct-to-`main` exception for small
   low-risk changes, and commitlint as the title authority. Canonical
   text: the branching section of `git-baseline.md`.
6. **Agent behaviour & ask-before** — run the relevant gates before
   claiming done and report any gate not run; stage specific files only;
   commit only on the user's explicit instruction in the conversation;
   push never without explicit instruction; never bypass hooks
   (`--no-verify`). Ask before: installs, overwrites or tool-config
   changes, anything touching secrets or `.env*`, manual lockfile edits
   (lockfiles change only through the package manager), toolchain-pin or
   CI changes, and destructive git operations (amend, force-push,
   branch deletion, reset).
7. **Verification & handoff** — gates run in Workflow D order; a gate not
   run is reported as not run; when handing off uncommitted work, suggest
   one commit title matching the repo's commitlint config.

A user instruction in the conversation overrides this file (Precedence
rule #1) — the template says so, so "commit this" needs no file edit.

## Retrofit merge (existing AGENTS.md)

1. Read the whole file first. Validate section by section against
   detection: every command exists, stack/version/toolchain claims match
   the detected files, formatter claims match the detected formatter,
   git claims (default branch name, remote host) match `git` state.
2. Insert only missing sections, adapted from the template; keep the
   project's own headings, ordering, and bespoke sections where they fit.
3. A claim that contradicts detected reality is reported in the
   Workflow B plan as a finding — never silently rewritten. Authored
   behaviour intent wins over template defaults; the plan proposes, the
   user disposes.

## CLAUDE.md shim

Greenfield also creates `CLAUDE.md` from `assets/claude-md.template`: a
thin shim whose only job is to pull `AGENTS.md` into context — never a
second copy of the rules. The shim is not redundant: current Claude Code
reads `AGENTS.md` directly only when no `CLAUDE.md` exists, and reads
only `CLAUDE.md` when both do (⚠ snapshot, `provenance-and-versions.md`)
— so the import is what guarantees `AGENTS.md` loads. Retrofit: an
existing `CLAUDE.md` is preserved untouched; a missing one is created
only through the approved Workflow B plan.

## Unsupported stacks

The stack-agnostic slice only (sections 3, 5, 6, 7 with no invented
commands): the commands section states tooling is not wired by this
skill, reported as a gap. Never transplant Node/Rust commands, script
names, or formatter claims onto an unsupported stack.

## Verification probes (Workflow D)

- Every command named in `AGENTS.md` exists (package.json script keys /
  valid cargo invocations).
- No `<placeholder>` text survives in the created file.
- The `CLAUDE.md` shim contains no rule text beyond the import/pointer.
- Only the chosen branching variant is present (GitFlow text absent on a
  trunk-based project).
- Nested `AGENTS.md` files untouched.
