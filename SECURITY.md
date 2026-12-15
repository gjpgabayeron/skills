# Security

Skills in this repository are instructions — and occasionally scripts — that
AI agents execute with your local permissions. Treat every skill like code
you are about to run: read its `SKILL.md` (and any `scripts/`) before use.

## Maintainer standards

- Bundled scripts must be cross-platform or declare their OS/tooling, and must
  disclose network calls, secret/credential access, and admin actions
  prominently in `SKILL.md` before the user would run them.
- No downloads-and-execute patterns, no obfuscated code.
- Skills are installable from `main` as soon as they land; skills.sh
  indexing (and its automated security audits) begins only after the first
  installs with telemetry on. Once a skill is indexed, a flagged skill is a
  release-blocking problem for this repository.

## Reporting a vulnerability

Please do **not** open a public issue with exploit details.

- Prefer GitHub's private vulnerability reporting from the repository's
  **Security** tab, where available.
- If private reporting is unavailable, open a minimal public issue saying you
  have a security report and asking the maintainer to establish a private
  channel — without including the vulnerability details.

Reports are in scope for published skills on `main` and release tags.
