# Contributing

Issues and pull requests are welcome. The maintainer (`@gjpgabayeron`) is the
sole person merging changes.

## Before opening a PR

Read [AUTHORING.md](AUTHORING.md) — it is the binding standard for names,
frontmatter, structure, scripts/security, and the mandatory pre-publish gates.
In short:

- One skill per PR, in `skills/<skill-name>/` (folder name == frontmatter
  `name`); never a `SKILL.md` at the repository root.
- Distinctive, verb-led, spec-valid names; check skills.sh/GitHub for the
  exact name and closest incumbents first, and state your differentiation
  angle in the PR description.
- Strict portable frontmatter (`name`, `description`, `license`); no routine
  `allowed-tools` or agent-specific extensions.
- Scripts only when listed criteria in `AUTHORING.md` §6 are met, with
  disclosure of any network/secret/admin behaviour.
- Include gate evidence in the PR: `skills-ref validate` output, discovery
  check, and trigger tests (positive + near-miss) on OpenCode and Claude Code.
- Update the root `README.md` in the same PR (summary-table row, catalogue
  entry under the matching group — create the group if it is a new area —
  and the status count), plus `skills.sh.json` grouping and a
  `CHANGELOG.md` entry.
- Format and lint before opening the PR: run `npm install` once per clone
  (activates Husky, including the `lint-staged` pre-commit hook), then
  `npm run format` (Prettier) and `npm run lint` (markdownlint-cli2). VS
  Code users get format-on-save/paste automatically from `.vscode/`.
- Commit titles must pass commitlint: run `npm install` once per clone to
  activate the Husky hook, and use a scoped one-line title such as
  `feat(<skill-name>): <lowercase imperative subject>` — no body, no footer
  (see `commitlint.config.cjs`).

Direct commits to `main` are the maintainer's own workflow after gates pass;
contributors please use a branch and a PR.

## Agent-assisted changes

Agents working in this repository never commit or push (see
[AGENTS.md](AGENTS.md)): an agent stages the intended changes, suggests one
scoped conventional-commit title, and stops. The maintainer reviews the
staged diff and performs the commit and push. Human contributors remain
responsible for their own PR branch commits passing commitlint.

## Reporting bugs

Open an issue describing the skill, the agent/version used, what you asked,
and what happened. For anything security-related, follow
[SECURITY.md](SECURITY.md) instead of opening a public issue.
