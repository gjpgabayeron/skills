# skills

Public collection of portable [Agent Skills](https://agentskills.io/specification)
(`SKILL.md`) by [@gjpgabayeron](https://github.com/gjpgabayeron), for developers
working with AI coding agents such as OpenCode and Claude Code.

> **Status: launching incrementally.** The repository itself is being set up
> first; no skills are published yet. Each skill is authored, tested, and
> published one at a time. Installation commands for each skill will appear in
> the catalogue below when it ships.

## Catalogue

### operate-godot-projects

Audit and set up operations for existing Godot 4.x projects: detect engine
version, layout, language and addons, then configure version control
(Git LFS, `.tscn` merge, `.uid`), quality gates (headless import/check,
gdformat/gdlint, headless tests), export/CI and PCK-encryption security,
`CODEOWNERS`, project `AGENTS.md`, and MCP/headless tool governance.

Use it in a repo containing `project.godot`, `.tscn`/`.gd` files or a Godot
`.csproj` when asked to audit a project or fix its repo/VCS/export/CI/gate
configuration — not for designing game systems or code patterns from scratch.

Example prompts:

- "Audit this Godot repo before we restructure — what shouldn't we commit,
  and are our gates actually running?"
- "Set up `.gitignore`, `.gitattributes` and LFS for our new Godot 4.4
  project."
- "Our export works on my machine but the GitHub Action can't find the
  templates. Fix the workflow."

```bash
npx skills add gjpgabayeron/skills@operate-godot-projects
```

### govern-figma-design-systems

Govern Figma design systems: token/variable architecture (semantic tiers,
modes, scoping, code syntax), Auto Layout, component properties, variants,
instance swaps and slots, file/library roles, publishing and deprecation,
with an eight-check pre-publish audit and refusal/deferral rules. Execution
mechanics delegate to the official `figma-use` / `figma-generate-library`
skills; this skill is the governance and release gate.

Use it for Figma design-system or library work — governing, auditing, or
releasing libraries, components, variables and styles, checking token drift,
or deciding where an asset belongs and whether it may publish. Not for
designing product screens or prototypes from scratch, FigJam/Make/Slides, or
implementing token/component code.

Example prompts:

- "Audit this Figma library before we publish — are the tokens, slots and
  variants actually safe to release?"
- "Where does this new component belong — Foundations, Components, or the app
  file? Set up its variables correctly."
- "Deprecate the old button component without breaking every product screen
  using it."

```bash
npx skills add gjpgabayeron/skills@govern-figma-design-systems
```

### init-scaffold

Initialize repository operations for new or existing Node/TypeScript/React
and Rust projects: detect the current state first, initialise Git when
absent, then add only the missing baseline — `.gitignore`/`.editorconfig`,
commitlint and Git hooks, lint/format/typecheck wiring, and GitHub Actions
CI that runs the same commands verified locally (greenfield alongside
`create-vite`/`create-next-app`/`cargo new`, or retrofit onto an existing
repo without clobbering its config). A roadmap reference gates future
support for other stacks/languages on genuine repeated personal use and
incumbent differentiation — candidates are evaluated, never promised.

Use it when asked to scaffold or set up a new project/repo, initialise Git,
or add standard CI, commitlint, hooks, linting, formatting, or typecheck
gates to a Node/TypeScript/React or Rust project. Not for generating
application code or UI, Godot projects (use `operate-godot-projects`), or
auditing a setup you are not asked to build.

Example prompts:

- "I just ran create-next-app — set up git init, commitlint, lint/format/
  typecheck and CI, but don't change any app code."
- "This Vite + pnpm repo has no CI, hooks or formatter. Add the standard
  ops baseline without overwriting my eslint config."
- "New Rust binary — wire rustfmt/clippy, a toolchain pin, CI, and make
  sure target/ is gitignored."

```bash
npx skills add gjpgabayeron/skills@init-scaffold
```

### standardize-markdown-docs

Standardize the Markdown planning documents AI generates — ADRs, specs,
implementation plans, and RFC/design docs — with one format-only standard:
uniform frontmatter, status lifecycle, naming, and headings, plus
per-type templates in lightweight (default) and full (stakes-triggered)
tiers. Three modes: generate a new document, retrofit an existing one
without changing its facts or decisions, or audit one PASS/FAIL without
editing. The ADR core follows Matt Pocock's ADR Format (MIT), improved
with optional full-tier annexes and a retain-superseded lifecycle;
workflow (gated spec-driven flows, domain-modeling interviews) stays with
the skills that own it.

Use it when drafting an ADR, spec, implementation plan, or RFC/design doc,
when normalizing an existing planning doc's format, or when auditing one
against a standard. Not for implementing code, README/tutorial/changelog
authoring from scratch (universal rules only), Godot `AGENTS.md` ops,
scaffold-time PR templates, or Figma component docs.

Example prompts:

- "Record this hard-to-reverse Postgres decision as a lightweight ADR."
- "Write a lightweight spec for passwordless email login — FRs, acceptance
  scenarios, success criteria."
- "Audit `docs/specs/checkout.md` against your standard. Don't edit it —
  PASS/FAIL per check."

```bash
npx skills add gjpgabayeron/skills@standardize-markdown-docs
```

## Authoring and publishing standards

Skills in this collection follow the standards in
[AUTHORING.md](AUTHORING.md) — naming, frontmatter, structure, security, testing,
and publishing procedure. Contributors should read it together with
[CONTRIBUTING.md](CONTRIBUTING.md). Agents working in this repository must
also follow [AGENTS.md](AGENTS.md) — in particular, agents stage changes for
maintainer review and never commit or push.

Repository tooling: Markdown is formatted with Prettier and linted with
markdownlint (`npm run format`, `npm run lint`); CI re-runs both checks plus
commitlint on every push and PR. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

See [SECURITY.md](SECURITY.md) for how skills are reviewed and how to report a
vulnerability.

## License

[MIT](LICENSE)
