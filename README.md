# skills

[![CI](https://github.com/gjpgabayeron/skills/actions/workflows/ci.yml/badge.svg)](https://github.com/gjpgabayeron/skills/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/github/license/gjpgabayeron/skills)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/gjpgabayeron/skills?style=social)](https://github.com/gjpgabayeron/skills)

> **Configure once, correctly — in every project you touch.**
> Portable [Agent Skills](https://agentskills.io/specification) (`SKILL.md`)
> by [@gjpgabayeron](https://github.com/gjpgabayeron): audit-first,
> gate-proven instruction sets that make AI coding agents (OpenCode,
> Claude Code, Codex, Cursor, and 70+ more) behave the same careful way in
> every repo, instead of improvising per project.

**Status:** 8 skills live and installable today. They ship one at a time,
each passing the gates in [AUTHORING.md](AUTHORING.md); this catalogue
grows by one entry per release. (When you add a skill, bump this count and
add its table row — see "Adding a skill" below.)

## Quick start

```bash
# Browse what is available (clones the repo, installs nothing)
npx skills add gjpgabayeron/skills --list

# Install one skill into the current project
npx skills add gjpgabayeron/skills --skill operate-godot-projects

# Same, but globally for your user account (-g)
npx skills add gjpgabayeron/skills --skill init-scaffold -g

# Later: pull the latest version of everything you installed
npx skills update
```

The CLI detects your agents, asks (or takes `-a`/`--agent`) where to link
each skill, and records the source and commit in `skills-lock.json`.
Installed copies never auto-update — `npx skills update` is how they move.

## Catalogue

Grouped by workflow area; the groups mirror `skills.sh.json` exactly, so
catalogue, registry file, and this README always tell the same story.

| Skill                                                         | Area             | Best for                                                                                                       |
| ------------------------------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------- |
| [`operate-godot-projects`](#operate-godot-projects)           | Game development | All-in-one Godot 4.x context: project operations and verified engine patterns                                  |
| [`practice-game-design`](#practice-game-design)               | Game development | Game-design practice and process: prototype, playtest, GDD, tuning, scope, with Godot context                  |
| [`govern-figma-design-systems`](#govern-figma-design-systems) | Design systems   | Governing, auditing, and releasing Figma libraries                                                             |
| [`implement-design-systems`](#implement-design-systems)       | Design systems   | Creating/completing a design system when none or partial exists                                                |
| [`init-scaffold`](#init-scaffold)                             | Project setup    | Baselines for new/existing Node, TypeScript, React, Rust repos                                                 |
| [`standardize-markdown-docs`](#standardize-markdown-docs)     | Documentation    | Uniform ADRs, specs, plans, and RFC/design docs                                                                |
| [`audit-system-state-machine`](#audit-system-state-machine)   | Code audits      | Auditing a named subsystem's state machine — mode chosen at every start: audit-only, document, or fix-to-SOUND |
| [`construct-gpui-ui`](#construct-gpui-ui)                     | Desktop UI       | Building GPUI/GPUI Kit desktop surfaces: shells, tokens, responsive, focus, scrolling                          |

### 🎮 Game development

#### operate-godot-projects

All-in-one Godot 4.x context for coding agents, in two layers. Operations:
detect engine version, layout, language and addons, then audit/fix the repo
plumbing — version control (Git LFS, `.tscn` merge, `.uid`), quality gates
(headless import/check, gdformat/gdlint, headless tests), export/CI and
PCK-encryption security, `CODEOWNERS`, project `AGENTS.md`, and MCP/headless
tool governance. Patterns: write and debug engine code (GDScript/C#, nodes/
signals, 2D/3D/physics, UI, animation, shaders, resources, audio,
multiplayer, tilemaps, headless testing) from version-gated references where
every pattern ends in a runnable headless check — Godot exit codes alone are
never trusted; logs are grepped for `SCRIPT ERROR`/`ERROR:`.

Use it in a repo containing `project.godot`, `.tscn`/`.gd` files or a Godot
`.csproj`, when building, debugging, testing, exporting, auditing, or setting
up a Godot project. Not for pure game-design/balance work with no Godot
implementation (use `practice-game-design`), non-Godot engines, or Godot 3.x.

Example prompts:

- "Audit this Godot repo before we restructure — what shouldn't we commit,
  and are our gates actually running?"
- "Set up `.gitignore`, `.gitattributes` and LFS for our new Godot 4.4
  project."
- "Our export works on my machine but the GitHub Action can't find the
  templates. Fix the workflow."
- "My CharacterBody2D loses floor contact on slopes — fix it and prove it
  with a headless check."
- "Web export is a black screen. Diagnose the preset and server headers."

```bash
npx skills add gjpgabayeron/skills --skill operate-godot-projects
```

#### practice-game-design

Field manual for game-design and process decisions with coding agents: shape
experience pillars and the core loop, run a question-driven prototype, playtest
without coaching, keep a one-page GDD and decision log, and tune the matching
discipline (levels, game feel, UI/UX, accessibility, input, audio, AI, saves,
assets, performance) plus genre starting points. Includes a thin Godot 4.x
design-to-engine mapping and verification ladder (read `config/features` first,
grep logs because Godot can exit 0 after errors, break-test runners, verify on
device), deferring Godot API/operations to `operate-godot-projects` and
document formatting to `standardize-markdown-docs`.

Use it when designing, reviewing, prototyping, playtesting or rescoping a game,
or turning a design decision into Godot scenes, resources, signals, UI or
export work. Not for store-specific publishing steps, non-Godot engines,
Godot 3.x, or document formatting rules.

Example prompts:

- "We have a platformer movement prototype. What should we test first, and
  what would make us kill it?"
- "Playtesters say the jump feels floaty and they miss the second ledge.
  Diagnose it and propose one change to test."
- "Write a one-page GDD for this concept and flag the open questions."
- "Map the torch-light pickup and save slots to Godot scenes, resources and
  signals — then tell me how to verify the behavior headlessly."
- "Triage what we can cut for the last two days before our game jam deadline."

```bash
npx skills add gjpgabayeron/skills --skill practice-game-design
```

### 🎨 Design systems

#### govern-figma-design-systems

Govern Figma design systems end to end: token/variable architecture
(semantic tiers, modes, scoping, code syntax), Auto Layout contracts,
component properties, variants, instance swaps and slots, file/library
roles, publishing and deprecation — gated by an eight-check pre-publish
audit with refusal/deferral rules. Execution mechanics delegate to the
official `figma-use` / `figma-generate-library` skills; this skill is the
governance and release gate.

Use it to govern, audit, or release design-system libraries, chase token
drift, or decide where an asset belongs and whether it may publish. Not for
designing product screens or prototypes from scratch, FigJam/Make/Slides,
or implementing token/component code.

Example prompts:

- "Audit this Figma library before we publish — are the tokens, slots and
  variants actually safe to release?"
- "Where does this new component belong — Foundations, Components, or the app
  file? Set up its variables correctly."
- "Deprecate the old button component without breaking every product screen
  using it."

```bash
npx skills add gjpgabayeron/skills --skill govern-figma-design-systems
```

#### implement-design-systems

Create or complete a design system when none exists: classify the
starting state per locus (Figma library, code tokens/components, legacy),
run a lightweight adopt-check, make applied token/component decisions in
context, and sequence the build and migration to a govern-ready handoff —
Figma contracts, audit, and release stay with
`govern-figma-design-systems`. Platform-agnostic and standalone-capable:
without the govern companion, Figma output is labelled advice-only /
govern-ready-pending, never executed.

Use it when a project has no design system, only scattered styles or
ad-hoc components, an ungoverned legacy library, or a code-only system
that needs a Figma counterpart. Not for governing/auditing/publishing an
existing Figma library (govern alone), designing or polishing product
interfaces, executing Figma builds, or writing token/component code.

Example prompts:

- "Set up a design system for this app from scratch — we only have Figma
  files with raw colours today."
- "Turn our code design system into a governed Figma library."
- "Migrate this legacy ungoverned Figma library to a governed system
  without breaking the product screens using it."

```bash
npx skills add gjpgabayeron/skills --skill implement-design-systems
```

### 🛠️ Project setup

#### init-scaffold

Initialize repository operations for new or existing Node/TypeScript/React
and Rust projects: detect the current state first, initialise Git when
absent, then add only the missing baseline — `.gitignore`/`.editorconfig`,
commitlint and Git hooks, lint/format/typecheck wiring, GitHub Actions CI
that runs the same commands verified locally, `AGENTS.md` agent rules (with
a thin `CLAUDE.md` shim), a documented branching strategy, and VS Code
format-on-save/paste settings; a `LICENSE` only for public projects on an
explicit choice. Greenfield alongside `create-vite`/`create-next-app`/
`cargo new`, or retrofit onto an existing repo without clobbering its
config. A roadmap reference gates future support for other stacks/languages
on genuine repeated personal use — candidates are evaluated, never promised.

Use it when asked to scaffold or set up a new project/repo, initialise Git,
add agent rules, document a branching strategy, set up format-on-save/paste
or `.vscode` settings, or add standard CI, commitlint, hooks, linting,
formatting, or typecheck gates. Not for generating application code or UI,
Godot projects (use `operate-godot-projects`), audit/advice-only
agent-rules or branching questions, or auditing a setup you are not asked
to build.

Example prompts:

- "I just ran create-next-app — set up git init, commitlint, lint/format/
  typecheck and CI, but don't change any app code."
- "This Vite + pnpm repo has no CI, hooks or formatter. Add the standard
  ops baseline without overwriting my eslint config."
- "New Rust binary — wire rustfmt/clippy, a toolchain pin, CI, and make
  sure target/ is gitignored."
- "Just ran create-vite — ops baseline plus AGENTS.md agent rules,
  format-on-save, and a documented branching strategy; no app code changes."

```bash
npx skills add gjpgabayeron/skills --skill init-scaffold
```

### 📚 Documentation

#### standardize-markdown-docs

Standardize the Markdown planning documents AI generates — ADRs, specs,
implementation plans, and RFC/design docs — with one format-only standard:
uniform frontmatter, status lifecycle, naming, and headings, plus
per-type templates in lightweight (default) and full (stakes-triggered)
tiers. Three modes: generate a new document, retrofit an existing one
without changing its facts or decisions, or audit one PASS/FAIL without
editing. The ADR core follows Matt Pocock's ADR Format (MIT), improved
with optional full-tier annexes and a retain-superseded lifecycle.

Use it when drafting an ADR, spec, implementation plan, or RFC/design doc,
when normalizing an existing planning doc's format, or when auditing one
against a standard. Not for implementing code, README/tutorial/changelog
authoring from scratch (universal rules only), Godot `AGENTS.md` ops,
scaffold-time PR templates, Figma component docs, gated spec-driven
workflows, or domain-modeling interviews (the skills that own those keep
them).

Example prompts:

- "Record this hard-to-reverse Postgres decision as a lightweight ADR."
- "Write a lightweight spec for passwordless email login — FRs, acceptance
  scenarios, success criteria."
- "Audit `docs/specs/checkout.md` against your standard. Don't edit it —
  PASS/FAIL per check."

```bash
npx skills add gjpgabayeron/skills --skill standardize-markdown-docs
```

### 🔍 Code audits

#### audit-system-state-machine

Audit of one named machine's state handling within a named
system/subsystem: detects explicit and implicit machines (FSM/statechart
code, status or enum fields, persisted lifecycles, flag clusters),
reconstructs each as a mandatory Mermaid diagram plus transition table,
then audits structural, semantic/safety, and verification layers with
severity-graded, evidence-backed findings. At every audit start the user
chooses the mode in a mandatory prompt before auditing (request wording
only preselects the recommended option): A is read-only with a
comprehensive chat report; B also automatically creates the audit
document; C creates the document first, then fixes confirmed findings in
audit→fix→reaudit cycles until SOUND — when commits are authorized, each
cycle commits together with its fixes; C can also be chosen without the
document. Every new audit start re-asks. Documents use
`standardize-markdown-docs` when available (soft dependency) or a
built-in template otherwise; in Modes B/C the document is authoritative
and chat carries a summary only.

Use it when asked to audit, review, or analyze one named machine's state
handling or lifecycle logic within a subsystem, to find implicit state
machines in a named subsystem, to document such an audit, or to fix its
findings through reaudit cycles until SOUND. Not for designing or
implementing a new state machine, fixing one known transition bug
standalone, formal/TLA+ verification, or reviewing code unrelated to
state behaviour.

Example prompts:

- "Audit the state machine of the order subsystem — is the lifecycle
  sound?"
- "Find the implicit state machines in billing and check their
  transitions."
- "Review state handling in the payment lifecycle for dead ends and
  untested transitions."
- "Audit the order lifecycle state machine and document it."
- "Audit the payment lifecycle, document it, and fix the findings —
  reaudit until sound."

```bash
npx skills add gjpgabayeron/skills --skill audit-system-state-machine
```

### 🖥️ Desktop UI

#### construct-gpui-ui

Construction guidance for native desktop interfaces in GPUI and
GPUI Kit (Rust): place features in capability crates, choose a
stable shell and panel contracts, compose at the smallest correct
unit (`div()` → `RenderOnce` → retained entity view → custom
`Element` last), style from theme tokens on one rem zoom scale,
adapt components with `container_query` (window size only for shell
decisions), and own focus and scrolling per region. Stack-detecting
and layer-labelled — plain GPUI, GPUI Kit, and Zed-internal
reference patterns are never blended — with a stale-pattern register
for pre-2025 GPUI APIs. Sources: official GPUI docs and GPUI Kit
Design/Coding Guides (Longbridge, CC BY 4.0, attributed in-skill).
Defers component catalogue/API mechanics to Longbridge's GPUI Kit
skills.

Use it when building or changing GPUI screens, views, layouts,
sidebars, dialogs, panes, theming, zoom or responsive behaviour in
a repo with `gpui` or `gpui-kit` in `Cargo.toml`. Not for project
scaffolding/ops (`init-scaffold`), abstract design-system
governance (`implement-`/`govern-design-systems`), GPUI Kit
catalogue/API lookup (Longbridge skills), other frameworks
(egui/iced/Slint/Tauri), Zed editor settings, or standalone audits.

Example prompts:

- "Build a GPUI settings screen with sidebar navigation and
  resizable panes, following this app's existing theme tokens."
- "This GPUI app's content won't shrink — restructure it into a
  master–detail shell with proper panel contracts."
- "Make this pane adapt when it gets narrow — window size or
  container size?"
- "Replace the `px()` and colour literals in this view with theme
  tokens, and check zoom at larger base-font sizes."

```bash
npx skills add gjpgabayeron/skills --skill construct-gpui-ui
```

## How publishing works

No build step, no registry submission, no publish button:

- **Push to `main` is publishing.** Skills are plain files, so the moment
  the maintainer pushes, anyone can install them with the commands above.
- **Updates are manual on the user's side.** Installed copies stay put
  until `npx skills update` pulls the newest commit.
- **Tags pin snapshots.** The maintainer cuts semver tags per release and
  milestone; once a tag exists, users can pin to it with
  `npx skills add gjpgabayeron/skills#<tag>@<skill-name>`.
- **skills.sh listing is downstream.** The catalogue at
  [skills.sh](https://skills.sh) indexes a repo only after its first
  installs with telemetry on, and lags by days — listing affects
  discoverability (`npx skills find`), never installability. This
  collection was indexed on 15 Dec 2026 after its first installs; live
  install counts and security-audit status are on
  [skills.sh](https://skills.sh/gjpgabayeron/skills).

## Adding a skill

One skill at a time, following [AUTHORING.md](AUTHORING.md) end to end.
Every addition updates, in the same change:

1. `skills/<skill-name>/` — the skill itself (folder name == frontmatter
   `name`).
2. This README — a summary-table row, a catalogue entry under the matching
   group (create the group here when it is a genuinely new area), and the
   status count above.
3. `skills.sh.json` — the same name under the same group.
4. `CHANGELOG.md` — an Unreleased entry describing the skill.

Contributors: see [CONTRIBUTING.md](CONTRIBUTING.md). Agents working in
this repository must also follow [AGENTS.md](AGENTS.md) — in particular,
agents stage changes for maintainer review and never commit or push.

Repository tooling: Markdown is formatted with Prettier and linted with
markdownlint (`npm run format`, `npm run lint`); CI re-runs both checks
plus commitlint on every push and PR. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

See [SECURITY.md](SECURITY.md) for how skills are reviewed and how to report a
vulnerability.

## License

[MIT](LICENSE)
