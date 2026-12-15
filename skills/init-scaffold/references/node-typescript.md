# Node + TypeScript — manager, version pin, strict config

Loaded for: any Node/TypeScript (including React) project — after Step-0
detection shows `package.json`. React framework specifics are in
`react-web.md`; lint/format/hooks wiring in `node-lint-format-hooks.md`.

## Package manager detection (precedence)

1. Explicit pin: `packageManager` field, else `devEngines.packageManager`.
2. A single lockfile: `pnpm-lock.yaml` → pnpm, `package-lock.json` →
   npm (also `npm-shrinkwrap.json`), `yarn.lock` → Yarn, `bun.lock`/`bun.lockb`
   → Bun.
3. None of the above → ask once (greenfield decision point). **Never assume.**

Multiple lockfiles or a pin/lockfile mismatch: surface the conflict and ask —
don't pick by guess. Respect an existing Corepack/`packageManager` pin as
configured. ⚠ Dec 2026 snapshot: Corepack ships with Node up to (not
including) 25 and must be installed manually beyond it, and pnpm's own CI
docs currently say not to route pnpm through Corepack — so for a _new_ pnpm
project do not impose Corepack; install pnpm natively and let
`references/ci-github-actions.md` pick exactly one CI setup path. Re-verify
both facts at scaffold time (`references/provenance-and-versions.md`).

Monorepos (pnpm workspaces, Turborepo, Nx): detect and preserve the existing
arrangement — run gates at the level the repo declares. Creating monorepo
tooling is out of scope.

## Node version — one source of truth

Prefer the project's existing single source (`.nvmrc`, `.node-version`,
mise/Volta config, `engines`/`devEngines.runtime`). Greenfield: write an
`.nvmrc` with the current LTS the user confirms (or the framework's stated
minimum when higher), and mirror a compatible `engines` range in
`package.json` only if absent. CI reads the same file via
`node-version-file` — never duplicate a second, divergent version number.
⚠ `engines` is advisory in npm unless `engine-strict`/`devEngines` enforces
it; don't claim enforcement that the setup doesn't provide.

## TypeScript strictness

`strict: true` is the floor. What greenfield adds beyond it is **community**
practice — the `@tsconfig/bases` "strictest" set (labelled community, never
official), plus one officially-recommended flag:

- From strictest: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noFallthroughCasesInSwitch`, `noImplicitOverride`, `noUnusedLocals`,
  `noUnusedParameters`, `noImplicitReturns`,
  `noPropertyAccessFromIndexSignature`, `allowUnusedLabels: false`,
  `allowUnreachableCode: false`.
- Deliberately added: `verbatimModuleSyntax: true` — TypeScript's own
  compiler-options guide recommends it for bundler and Node apps (it is not
  in strictest, so a skill must add it on purpose).
- `isolatedModules`/`esModuleInterop`/`skipLibCheck` follow the detected
  template's needs — bundler/framework templates usually preset these;
  don't fight the generator's tsconfig shape, merge into it.

**Greenfield:** merge the strict set into the generated/extended tsconfig,
then run `tsc` (Wire a missing `typecheck` script as `tsc --noEmit`, subject
to framework type-generation needs in `react-web.md`). If the generator's own
code fails a strict-extra, report the exact errors — fix only with the user's
knowledge; don't silently weaken the profile, and don't silently keep it red.

**Retrofit:** baseline first — run `tsc` as-is and record pre-existing
errors. Enable `strict` next and re-run. Then offer extras **one flag at a
time**, each with its own `tsc` result in the plan; the user approves fixes
per flag. Known error waves on existing code (per the TSConfig reference):
`exactOptionalPropertyTypes` (assigning `undefined` to `prop?: T`),
`noUncheckedIndexedAccess` ("possibly undefined" everywhere),
`verbatimModuleSyntax` (needs `import type` fixes, incompatible with dual
ESM+CJS emit from one compilation), `noUnusedLocals/Parameters`.

⚠ **TypeScript 6 defaults (Dec 2026):** `strict` defaults true, `types`
defaults to `[]` (previously all `@types` auto-included — expect breakage;
add `"types": ["node"]` etc. explicitly), `rootDir` defaults to the config
dir, and several legacy options (`es5` target, `node`/`classic` resolution,
`--baseUrl` as lookup root) are removed. On a TS ≥6 retrofit, check for
these before blaming the strictness change; `"ignoreDeprecations": "6.0"`
is a temporary bridge, not a fix. Re-verify against the detected version.
