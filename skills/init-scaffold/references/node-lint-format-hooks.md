# Node lint, format, and hooks — ESLint flat, Prettier, Husky, commitlint

Loaded for: wiring linting/formatting on a Node/TypeScript project and adding
the Git hook pair (lint-staged pre-commit, commitlint commit-msg). Framework
lint layers (Next/React plugin specifics) are in `react-web.md`.

## ESLint (flat config) + typescript-eslint

- Flat config only for current ESLint majors (⚠ Dec 2026: ESLint 10 is
  flat-only; legacy `.eslintrc` support is gone). Config files:
  `eslint.config.js` (ESM default export) or `.mjs` — match the project's
  module system; `.cjs` when the package is CommonJS. typescript-eslint's
  own docs note CJS projects may need `jiti` to load TS config files —
  avoid TS config files on greenfield unless the project already uses one.
- Install set (disclose before installing): `eslint`, `@eslint/js`,
  `typescript`, `typescript-eslint`. Greenfield base: `tseslint.configs
  .recommendedTypeChecked` with `parserOptions.projectService: true`
  (type-aware). `strictTypeChecked` is the stricter opt-in. Retrofit
  fallback: plain `recommended` (no type-aware rules) when the codebase
  can't yet bear type-aware cost — say which was chosen and why.
- ⚠ Peer/version check at scaffold time: typescript-eslint's Dec 2026
  support window is TS `>=4.8.4 <6.1.0` (TS 7 unsupported); ESLint 10 needs
  a typescript-eslint release whose peer range covers it. Verify from the
  registry/docs, not from memory; stop-and-report unsupported combinations
  instead of forcing installs.
- `npx eslint .` must resolve the new config and run — smoke-test
  (`--print-config` on one file) before reporting success. Prettier runs via
  `eslint-config-prettier` (flat entry) so the two never fight over style.

## Formatting — one formatter, exact-pinned

- Prettier is the default formatter. Pin it **exactly** (no `^`/`~`) in
  devDependencies, scaffold-time version verified; a floating formatter
  rewrites the whole repo on the next major.
- Scripts wired when missing: `format` (write) and `format:check` (verify) —
  CI uses `format:check`. Name-collision with an existing formatter script:
  keep the existing one.
- **Biome rule:** if Biome is already the project's formatter/linter, keep
  it — never layer Prettier on top. Biome's docs are explicit that it is
  not a drop-in ESLint replacement (no JS plugins; a smaller type-aware
  rule set; TS coverage claimed through 5.9 at snapshot). Offer `biome
  migrate` only as an explicit user request, then verify its output
  against `tsc`/tests before reporting.

## Hooks — Husky + lint-staged + commitlint

- Install + init Husky (v9 behaviour): `husky` devDependency and a
  `"prepare": "husky"` script only when missing. ⚠ Yarn Berry/Plug'n'Play
  skips the root `prepare` unless configured — if detection shows Yarn, note
  it and verify `.husky/` is actually populated rather than assuming.
- `.husky/pre-commit`: run `lint-staged` only (staged files, with the
  project's package manager runner). Never a whole-repo lint/typecheck/test
  in the hook — that's CI's job and it blocks commits. lint-staged config
  (in `package.json` or a config file) formats/lints the staged globs:
  e.g. `*.{js,mjs,cjs,ts,tsx}` → eslint + prettier `--write`; `*.{json,md,yml}`
  → prettier. Adapt to detected file types; keep the existing config if any.
- `.husky/commit-msg`: `npx --no-install commitlint --edit "$1"` — the hook
  file is POSIX shell even on Windows (executes through Git's sh, see
  `windows-powershell.md`). `--no-install` means a missing commitlint fails
  loudly instead of downloading at commit time.
- commitlint config: `@commitlint/config-conventional` defaults
  (⚠ its `header-max-length` is 100 — a stricter project policy such as a
  72-char header in repo conventions overrides it via Precedence). Config
  filename matches module system: `.js` ESM `export default`, `.cjs`
  `module.exports`. Types beyond `feat`/`fix`/`chore` etc. come from the
  conventional config; extend only on request.
- CI repeats the commit message check (`commitlint --from … --to …` or the
  workflow equivalent in `ci-github-actions.md`) and sets `HUSKY=0` so
  hooks don't fire during install; the `prepare` script must tolerate
  production-only installs (`husky` guarded) so CI installs don't fail.
