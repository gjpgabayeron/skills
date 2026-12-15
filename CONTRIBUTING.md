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
- Update the root `README.md` catalogue and `CHANGELOG.md` in the same PR.

Direct commits to `main` are the maintainer's own workflow after gates pass;
contributors please use a branch and a PR.

## Reporting bugs

Open an issue describing the skill, the agent/version used, what you asked,
and what happened. For anything security-related, follow
[SECURITY.md](SECURITY.md) instead of opening a public issue.
