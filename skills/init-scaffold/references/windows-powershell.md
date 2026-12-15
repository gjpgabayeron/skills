# Windows / PowerShell — execution notes for win32 sessions

Loaded when the session OS/shell is Windows (win32 + pwsh/PowerShell).
Everything here exists so cross-platform instructions survive contact with
PowerShell quoting, paths with spaces, and Git-for-Windows hook execution.

## Command forms

- Prefer the cross-platform command itself (`cargo …`, `git …`, package
  scripts via the detected manager) — it usually needs no translation.
  Reserve pwsh-specific syntax for plumbing: quoting, path handling,
  environment checks.
- **Quoting:** always quote path arguments (`"C:\Program Files\…"`,
  `"$root\src-tauri"`). Literal single quotes: double embedded ones
  (`'don''t'`). Avoid bash-isms that pwsh parses differently: `$VAR`
  (use `$env:VAR`), `$(…)` command substitution (use `$(…)` only as
  pwsh subexpression — never shell it as POSIX), here-docs, `export`,
  `sed`/`awk` pipelines. pwsh reserves variables like `$HOME`, `$PWD`,
  `$input` — never assign to them.
- Package scripts are the boundary: `pnpm run lint` etc. execute the same
  on every OS; run them as-is rather than inlining tool commands in pwsh.

## Git hooks on Windows are POSIX sh, not pwsh

- `.husky/pre-commit` and `.husky/commit-msg` execute through Git's bundled
  sh (Git for Windows), so write them in POSIX shell syntax:
  `npx --no-install commitlint --edit "$1"` — `$1` is the commit-message
  file argument, valid sh; the same text in pwsh would be an empty `$1`.
  Never write hook bodies in PowerShell.

## Paths, line endings, ignore checks

- Config values that accept paths (lint-staged globs, editorconfig,
  workflow files) use forward slashes — they are tool config, not shell.
- One EOL mechanism per repo (see `git-baseline.md`): `.gitattributes`
  `* text=auto eol=lf` or `core.autocrlf=input`. Mixed mechanisms are the
  classic Windows churn source; pick one and note it in the handoff.
- Verify ignores with `git check-ignore -v <path>`; quote the path when it
  contains spaces — an unquoted spaced path silently checks nothing.
- Default-branch and init probes (`git config --get init.defaultBranch`)
  are identical everywhere; no OS fork needed.
