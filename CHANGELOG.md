# Changelog

All notable changes to this collection are documented here, newest first.
Skill releases use repo-level tags (first skill: `v0.1.0`); users can pin
with `npx skills add gjpgabayeron/skills@<tag> --skill <name>`.

## Unreleased

### Added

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
