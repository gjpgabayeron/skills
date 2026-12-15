# Changelog

All notable changes to this collection are documented here, newest first.
Skill releases use repo-level tags (first skill: `v0.1.0`); users can pin
with `npx skills add gjpgabayeron/skills@<tag> --skill <name>`.

## Unreleased

### Added

- Repository maintenance tooling: Prettier formatting (`npm run format` /
  `format:check`, exact-pinned, `proseWrap: preserve`), markdownlint-cli2
  (`npm run lint`, config in `.markdownlint-cli2.yaml`; standalone documents
  only, `skills/*/assets/` template fragments excluded), Husky +
  lint-staged pre-commit hook formatting/linting staged files, root
  `.editorconfig`, `.nvmrc`, VS Code format-on-save/paste settings
  (`.vscode/`), and GitHub Actions CI (`.github/workflows/ci.yml`) running
  format check, Markdown lint, and commitlint on push/PR. Existing Markdown
  was formatted once (tables aligned, emphasis normalised); the
  `standardize-markdown-docs` templates keep their hand-authored frontmatter
  layout via `.prettierignore`. CI validates only — pushing to `main` makes
  skills installable from GitHub, while tags stay manual and skills.sh
  indexing still begins with first telemetry-on installs (see
  `AUTHORING.md` §9).
- Fourth skill: `standardize-markdown-docs` — format-only standard for
  AI-generated Markdown planning documents (ADRs, specs, implementation
  plans, RFC/design docs): uniform frontmatter/status/naming/headings,
  lightweight-by-default tiers escalating on stakes triggers, and
  generate / retrofit-preserving-facts / audit-only modes. ADR core
  adapted from Matt Pocock's ADR Format (MIT) with full-tier annexes and
  a retain-superseded deviation from upstream; local project conventions
  always win, and workflow skills keep ownership of gated spec-driven
  processes and domain-modeling interviews.
- Third skill: `init-scaffold` — detect-first operations baseline for
  new or existing Node/TypeScript/React and Rust projects (Git init-if-absent,
  ignore/editor rules, commitlint + hooks, lint/format/typecheck wiring,
  per-ecosystem GitHub Actions CI running the locally verified commands;
  greenfield alongside official generators, retrofit without clobbering).
  Generates no application code; a roadmap reference gates future
  stack/language support on genuine repeated personal reuse and incumbent
  differentiation (Python/Go candidates, unscheduled others, no dates).
  Facts verified against primary sources (Dec 2026) with snapshot/corrections
  log; action majors/templates verified at scaffold time.
- Second skill: `govern-figma-design-systems` — governance and release gate
  for Figma design systems (token/variable architecture with tiers, modes,
  scoping and code syntax; Auto Layout contracts incl. the July 2026 layout
  version; component property/variant/slot contracts with `limitViolations`
  detection; file/library roles; publish/deprecation mechanics; eight-check
  pre-publish audit with refusal/deferral rules). Execution mechanics
  delegate to official `figma-use` / `figma-generate-library`; Figma facts
  verified against primary sources (Dec 2026) with a provenance/corrections
  log.
- First skill: `operate-godot-projects` — audit-first repo operations for
  existing Godot 4.x projects (version/layout/language detection, VCS/LFS/
  `.tscn`-merge setup, headless quality gates, export/CI and PCK-encryption
  security, `CODEOWNERS`, project `AGENTS.md`, tool governance), shipped as
  a slim core with on-demand references and adapt-after-detection templates.
- Initial repository scaffold: `README.md`, `LICENSE` (MIT), authoring
  standards (`AUTHORING.md`), contribution and security policies, and this
  changelog. No skills published yet.
- Agent Git handoff rule (`AGENTS.md`, `AUTHORING.md` §8): agents stage
  changes only and suggest one scoped one-line commit title; the maintainer
  reviews, commits, pushes, and tags. Commitlint + Husky enforcement added
  (`commitlint.config.cjs`, `.husky/commit-msg`).
