# React web — framework detection and lint wiring per framework

Loaded when detection shows React (`react`/`react-dom` deps or a Vite/Next
config). Test frameworks in the precedence order below — several frameworks
run on Vite, so plain-Vite markers are tested **last**.

## Detection precedence

| Framework                                  | Decisive markers                                                                                                                                                                                                            |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js                                    | `next` dep; `next.config.{js,mjs,ts}` (`.cjs`/`.cts` unsupported upstream); `app/` or `pages/`; `next build` scripts                                                                                                        |
| React Router framework (Remix's successor) | `react-router` **and** `@react-router/dev`; `vite.config.*` calling `reactRouter()`; `app/routes.ts`. `react-router.config.ts` is optional — its absence does not rule framework mode out; the Vite plugin + dev dep decide |
| Remix v2 (legacy)                          | `@remix-run/*` deps, Remix Vite plugin                                                                                                                                                                                      |
| Vite SPA (plain)                           | `vite` + usually `@vitejs/plugin-react`; root `index.html` with module entry script                                                                                                                                         |
| CRA (legacy)                               | `react-scripts` dep, `public/index.html`, no vite/next config                                                                                                                                                               |
| React Router as library                    | `react-router` **without** `@react-router/dev`/plugin → treat as Vite SPA, never framework mode                                                                                                                             |

⚠ Dec 2026 snapshot: Create React App is in long-term stasis upstream
("we recommend that you migrate"). Frameworks below the Vite row are
**detect-and-report**: state the finding, preserve their existing tooling,
and stop — never retrofit modern flat configs onto CRA/Remix-legacy blind.

Generated dirs belong in `.gitignore` per detection: `.react-router/`
(React Router framework — its docs explicitly say to ignore it),
`next-env.d.ts` handling per the framework's own ESLint ignores, `.next/`,
`build/` (CRA). See `assets/gitignore-node.template`.

## Lint wiring per framework

The base ESLint + typescript-eslint setup is in
`node-lint-format-hooks.md`; this file adds only the framework layer.

- **Next.js:** use `eslint-config-next` (plus `core-web-vitals` and
  `/typescript` for TS projects) instead of hand-wiring React plugins.
  ⚠ Next 16 removed `next lint` and `next build` no longer lints — wire lint
  as its own script and its own CI step; never claim the build checked it.
- **Vite / React Router framework:** `eslint-plugin-react-hooks` flat config
  is the load-bearing piece. ⚠ Its current recommended set (v7.x snapshot,
  Dec 2026) includes React Compiler rules beyond hooks
  (`purity`, `immutability`, `refs`, `set-state-in-effect`, …) — describe it
  accurately, and expect new-code findings from those rules on retrofit.
  Add `eslint-plugin-react` (`flat.recommended` /
  `flat['jsx-runtime']`) **only when** its peer range covers the ESLint
  major being installed — verify at scaffold time (Dec 2026: its latest
  peer range topped out below ESLint 10). Smoke-test the combination
  (`eslint .` resolving the config) before claiming success.
- **Prettier coexistence:** with Prettier as formatter, extend
  `eslint-config-prettier` so formatting rules don't fight — in flat config
  via its `eslint-config-prettier/flat` entry. Applies to every framework row.

## Typecheck specifics

- Plain Vite/Next TS apps: the `typecheck` script from
  `node-typescript.md` (`tsc --noEmit`), adjusted only where the framework
  generates types first.
- React Router framework: its docs put type generation before `tsc`
  (`react-router typegen` then `tsc`) — mirror the detected project's own
  scripts; don't invent a sequence.
- Whatever the framework, CI runs the same script local verification ran
  (Workflow D); a green build is never reported as a green typecheck.
