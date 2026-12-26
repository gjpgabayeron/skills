# Authoring standards

This document is the rulebook for authoring and publishing skills in this
repository. It is written to be read cold by a fresh authoring session (human or
agent) that has no other context from prior conversations.

**Collection status:** eight skills are published and installable from
GitHub — `operate-godot-projects`, `practice-game-design`,
`govern-figma-design-systems`, `implement-design-systems`, `init-scaffold`,
`standardize-markdown-docs`, `audit-system-state-machine`, and
`construct-gpui-ui`. Skills are published
incrementally, one at a time, each in its own dedicated session. There is
no fixed launch date; a skill ships when it passes the gates below.
skills.sh catalogue indexing began 15 Dec 2026 after this collection's
first installs with telemetry on (§9); live install and security-audit
status is on skills.sh. Keep this status line current whenever a skill
ships.

## 1. Before you write anything

Work on exactly **one skill** per session. Before drafting:

1. Confirm the skill to build with the maintainer. Selection criterion:
   highest genuine personal reuse for the maintainer, judged from their actual
   current work — not predicted popularity.
2. Search skills.sh and GitHub for the exact proposed name and for the closest
   existing skills solving the same problem.
3. Read the closest incumbent skill(s) in full.
4. Record, in your session report to the maintainer (not as a new repo file),
   why this skill is not a duplicate and what its differentiation angle is.
   If you cannot state a credible differentiation, stop and say so.

## 2. Repository layout

```text
skills/
└── <skill-name>/            # directory name MUST equal frontmatter `name`
    ├── SKILL.md             # required
    ├── scripts/             # optional: executable code
    ├── references/          # optional: docs loaded on demand
    └── assets/              # optional: templates, data, images
```

- Never place a `SKILL.md` at the repository root: a shallower skill shadows
  nested skills during discovery.
- One canonical multi-skill repo. Do not create per-skill repositories.
- Keep reference links from `SKILL.md` relative to the skill root and one
  level deep.

## 3. Naming

Skill `name` must satisfy the strict Agent Skills spec:

- 1–64 characters; lowercase letters, digits, and hyphens only
- Must not start or end with a hyphen; no consecutive hyphens
- Must exactly match the parent directory name

Collection convention (on top of the spec):

- **Verb-led and task-descriptive** (e.g. `verify-design-fidelity`), because
  some agents truncate or omit descriptions under context budget and leave the
  name to carry the routing signal.
- **Distinctive.** Registry IDs (`owner/repo/skill`) never collide, but local
  installs into `<skills-dir>/<name>/` do. Avoid generic names already in wide
  use (`tdd`, `code-review`, `pdf`, …). Run the §1 collision check before
  committing to a name.

## 4. Frontmatter

Use the strict portable minimum. Required by the spec:

```yaml
---
name: example-skill
description: <what it does> AND <when to use it, with trigger keywords>
license: MIT
---
```

- `description` is the routing signal agents see at startup: state both what
  the skill does and when to use it, with the keywords a user would actually
  say. 1–1024 characters, non-empty.
- `license: MIT` travels with the skill when installed standalone; the repo
  root `LICENSE` is the canonical text.
- Omit `allowed-tools` and agent-specific extension fields by default (e.g.
  Claude-only fields). `allowed-tools` is experimental, support varies by
  agent, and pre-approving tools — especially shell — is a security smell.
  An exception requires a documented, per-skill justification reported to the
  maintainer before publishing.
- Do not use namespace prefixes in names (e.g. `org/skill`); they are invalid
  under the spec and silently fail to load in some agents.

## 5. Body and progressive disclosure

- Keep the `SKILL.md` body **under 500 lines** (spec guidance: under ~5,000
  tokens on activation). Metadata is always loaded; the body loads on
  activation; `scripts/`/`references/`/`assets/` load only as needed.
- Push detail into `references/` rather than bloating the body. If a section
  is only needed for an edge case, it probably belongs in a reference file
  linked at the relevant step.
- Include example/trigger prompts for the skill inside the skill package
  (a short “Examples” section in `SKILL.md` or a referenced file). There is
  no per-skill `README.md` — the root README catalogue (what/when/install)
  plus in-package examples are the documentation. Avoid duplicating content
  that can drift.
- Write for the target user of the skill: developers using AI coding agents.
  Prefer instructions an agent can execute and verify over background essays.

## 6. Scripts and security

Scripts are allowed only when deterministic logic genuinely beats prose
instructions. Every bundled script must:

- Be cross-platform, **or** declare its required OS/tooling up front in
  `SKILL.md` (and via `compatibility` if used exceptionally)
- Make no network calls, access no secrets/credentials, and perform no
  admin/elevated actions without prominent disclosure in `SKILL.md` before
  the user would run it
- Be auditable at a glance: no downloads-and-execute patterns, no obfuscation

When in doubt, ship instruction-only. See [SECURITY.md](SECURITY.md).

## 7. Mandatory gates before publishing

All gates, in order, for every skill. A skill that fails a gate is not
published, regardless of schedule pressure.

1. **Name/incumbent check** (§1) — exact-name search on skills.sh + GitHub,
   closest incumbent read, differentiation recorded to the maintainer.
2. **Spec validation** — install the current official validator per
   <https://agentskills.io/specification> (`skills-ref`) if unavailable, then
   run `skills-ref validate ./skills/<skill-name>`. It must pass.
3. **Discovery check** — confirm the skills CLI discovers the skill (e.g.
   `npx skills add gjpgabayeron/skills --list` once pushed, or the equivalent
   local-path form before that; re-check `npx skills add --help` for current
   flags). Confirm no root `SKILL.md` shadows it.
4. **Trigger tests on two agents** — OpenCode (primary) and Claude Code
   (secondary). For each agent record: a positive trigger prompt (skill loads
   and the task completes), and a near-miss prompt (skill correctly does
   _not_ load). Note agent name/version and date in your session report.
5. **Collision check** — confirm the name is not one already widely installed
   from other publishers in a way that would shadow/confuse users.
6. **Format and lint** — `npm run format` (Prettier) applied and
   `npm run lint` (markdownlint-cli2) passing over the whole repo; CI
   (`.github/workflows/ci.yml`) re-runs both as check-only gates on every
   push and PR. Hand-written prose stays wrapped at ~80 columns
   (`proseWrap: preserve`); see `.markdownlint-cli2.yaml` for the rule set
   and scope (standalone documents only — `skills/*/assets/` fragments are
   excluded).

## 8. Git handoff and commit titles

Agents working in this repository **never commit or push**. An agent must not
run `git commit`, `git push`, amend commits, create or delete tags, or alter
remotes. The maintainer reviews and owns every commit, push, and tag. (See
the binding short form in [AGENTS.md](AGENTS.md).)

An agent may edit files and stage only the intended files with `git add`.
Before handing off, verify with `git status --short` and
`git diff --cached` (stat minimum, full diff when needed) that exactly the
intended changes are staged — never the private `.handoff-context.local.md`,
never `node_modules/`, never unrelated working-tree changes.

When the work is ready, the agent stops and suggests **exactly one commit
title, with no body or footer**:

```text
<type>(<scope>): <lowercase imperative subject>
```

- Type: a conventional-commit type (`feat`, `fix`, `docs`, `chore`, …).
- Scope is **required**, lowercase kebab-case — typically the skill name
  (e.g. `feat(write-safe-powershell): add initial skill`) or an area such as
  `repo`, `authoring`, `docs`, or `ci`.
- Subject: concise lowercase imperative phrase, no trailing period,
  header ≤ 72 characters. No body, no footer — the title is the whole
  message.

Titles are enforced locally by commitlint (Husky `commit-msg` hook;
`commitlint.config.cjs`). Never bypass the hook with `--no-verify`; if a
title fails lint, suggest a corrected title instead. External human
contributors on PR branches are responsible for their own commits passing
the same lint (run `npm install` once per clone to activate Husky).

## 9. Publishing a skill

1. After all gates pass, the authoring session stages the complete change
   set for `main`: the skill folder; the root `README.md` updates — a
   summary-table row, a catalogue entry under the matching group (name,
   what/when, example prompts summary, install command; create the group
   heading here when it is a genuinely new area), the status count, and
   this file's collection-status line; a `CHANGELOG.md` entry; and
   create/update root `skills.sh.json` grouping (thematic groups, e.g. by
   workflow area, rather than a flat dump — same groups as the README
   catalogue). Per §8, the agent then suggests one commit title and stops
   — the maintainer reviews the staged diff and commits.
2. The maintainer pushes `main`.
3. The maintainer tags releases: repo-level semver-style tags — minor bump
   per published skill/milestone, patch for fixes. Until the first tag
   exists, installs track `main` HEAD. Once tagged, pinning uses the
   `#<ref>@<skill>` form (`npx skills add gjpgabayeron/skills#<tag>@<name>`);
   smoke-test that exact command before announcing the tag.
4. Trigger skills.sh indexing: install the skill once with telemetry on
   (do **not** set `DISABLE_TELEMETRY`/`DO_NOT_TRACK` for this install).
   Indexing and security audits are automatic after first installs; expect
   days of lag, then verify the repo/skill on skills.sh.
5. Report back to the maintainer: staged files and suggested title, then —
   once the maintainer has committed/pushed/tagged — the commit, tag, test
   evidence (both agents), and skills.sh status.

What is and is not automatic (no step below publishes on commit):

- **Commit** publishes nothing. It is a local object until the maintainer
  pushes (§8: agents never commit or push).
- **Push to `main`** makes the skill immediately installable from GitHub —
  skills are plain files in this repo, so there is no build or release step
  (`npx skills add gjpgabayeron/skills --skill <skill-name>` clones the
  repo). End users' already-installed copies do _not_ auto-update; they
  pull new versions only when they run `npx skills update`.
- **Tag** is a manual maintainer action (step 3) that pins a stable snapshot
  users can install (`npx skills add gjpgabayeron/skills#<tag>@<skill-name>`;
  note `@<name>` alone is a skill filter, not a ref). Nothing tags itself.
- **skills.sh listing** is not triggered by a push or a tag. Indexing (and
  the automated security audits) begins only after first installs with
  telemetry on (step 4) and lags by days. No CI job performs an install or
  sends telemetry.
- **CI** (`.github/workflows/ci.yml`) validates only: format check,
  Markdown lint, and commitlint over the pushed/PR range. CI failing means
  the change is not merged; CI passing does not publish anything.

## 10. Maintenance

- `main` is the source of truth users install from; tags are stable snapshots.
- Every user-visible skill change gets a `CHANGELOG.md` entry in the same
  commit.
- Issues and PRs are welcome; the maintainer is the sole merger. External PRs
  must pass the same §7 gates, with evidence in the PR description (§1
  differentiation note included).
- If a skill becomes stale, unmaintainable, or superseded, say so in its
  README catalogue entry rather than silently abandoning it.
