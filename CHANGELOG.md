# Changelog

All notable changes to this collection are documented here, newest first.
Skill releases use repo-level tags (first skill: `v0.1.0`); users can pin
with `npx skills add gjpgabayeron/skills@<tag> --skill <name>`.

## Unreleased

### Added

- Initial repository scaffold: `README.md`, `LICENSE` (MIT), authoring
  standards (`AUTHORING.md`), contribution and security policies, and this
  changelog. No skills published yet.
- Agent Git handoff rule (`AGENTS.md`, `AUTHORING.md` §8): agents stage
  changes only and suggest one scoped one-line commit title; the maintainer
  reviews, commits, pushes, and tags. Commitlint + Husky enforcement added
  (`commitlint.config.cjs`, `.husky/commit-msg`).
