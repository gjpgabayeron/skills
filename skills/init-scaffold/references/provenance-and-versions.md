# Provenance, version snapshot, and corrections log

Loaded when version applicability is in doubt, or when a claim in this skill
needs sourcing. Verified 15 Dec 2026 against primary sources (official docs,
registries, tool repos); ⚠ claims are snapshots and **must be re-verified
against current primary sources at scaffold time** — majors, peer ranges,
and action tags drift monthly.

## Primary sources

- **TypeScript:** docs — <https://www.typescriptlang.org/docs/> (compiler
  options incl. the `verbatimModuleSyntax` guidance; TSConfig reference for
  strict-family flags and 6.0 default changes); `@tsconfig/bases` repo
  (strictest set — **community**, not Microsoft).
- **Node managers:** pnpm docs — <https://pnpm.io/> (Corepack guidance,
  `pnpm/action-setup` CI form); npm docs — <https://docs.npmjs.com/> (`ci`,
  engines); Yarn/Bun docs for frozen-install spellings per detected major.
- **ESLint / typescript-eslint:** <https://eslint.org/docs>, registry peer
  ranges for `typescript-eslint` (snapshot: TS `>=4.8.4 <6.1.0`, TS 7
  unsupported) and for `eslint-plugin-react` (snapshot: latest peer range
  topped out below ESLint 10 — the verified lag that makes the React plugin
  conditional in `react-web.md`); `eslint-plugin-react-hooks` v7.x
  (recommended set now includes React Compiler rules, snapshot Dec 2026).
- **Next.js / React Router / Vite:** framework docs (Next 16 removed
  `next lint`; build no longer lints; React Router framework-mode markers,
  `react-router typegen`, `.react-router/` ignore guidance).
- **Prettier / Biome:** <https://prettier.io/docs/> (pin exactly);
  <https://biomejs.dev/> (not a drop-in ESLint replacement; no JS plugins;
  TS coverage claims).
- **Husky / lint-staged / commitlint:** <https://typicode.github.io/husky/>
  (v9 `prepare` wiring, Yarn PnP caveat); commitlint
  `@commitlint/config-conventional` defaults (header max 100 at snapshot).
- **GitHub Actions:** <https://docs.github.com/actions>; action repos
  (`actions/checkout`, `actions/setup-node` — snapshot latest v7;
  `pnpm/action-setup`; `oven-sh/setup-bun` — no setup-node cache support;
  `actions-rust-lang/setup-rust-toolchain` v2 flags; `Swatinem/rust-cache`
  v2; `dtolnay/rust-toolchain` — third-party, active).
- **Rust:** Cargo book (lockfile policy, `[lints]` table); rustfmt docs
  (style_edition recommendation, nightly-only unstable options, 2027
  edition unstable at snapshot); Clippy
  (`clippy.toml` documented unstable); rustup toolchain-file docs;
  `actions-rs/toolchain` (archived 2023 — never scaffold).
- **Conventional commits tooling:** Cocogitto (`cog check`);
  git-cliff (`require_conventional` since 2.9.0 — embedded check, not a
  dedicated linter); git-conventional (parser library only).

## Date-stamped snapshot (⚠ re-verify before relying)

| Claim                        | Snapshot (Dec 2026)                                                                                 |
| ---------------------------- | --------------------------------------------------------------------------------------------------- |
| TypeScript 6 defaults        | `strict: true`; `types: []` (no auto-`@types`); `rootDir` = config dir; legacy options removed      |
| typescript-eslint support    | TS `>=4.8.4 <6.1.0`; TS 7 unsupported                                                               |
| ESLint                       | v10 is flat-config only                                                                             |
| eslint-plugin-react peers    | Latest compatible with ESLint ≤9.x range; ESLint 10 uncovered                                       |
| react-hooks v7 recommended   | Includes React Compiler rules, not hooks-only                                                       |
| Next.js lint                 | `next lint` removed (16); build does not lint                                                       |
| pnpm × Corepack              | pnpm docs: don't use Corepack to manage pnpm; Corepack absent from Node ≥25 bundles                 |
| setup-node / checkout majors | Examples across official docs cite v4–v7; setup-node latest v7                                      |
| Biome                        | Type-aware set smaller than typescript-eslint; TS support claimed through 5.9                       |
| rustfmt                      | `style_edition = "2027"` requires nightly; unstable options ignored on stable                       |
| Clippy config                | `clippy.toml` unstable / may be deprecated                                                          |
| Toolchain actions            | `actions-rs` archived (2023); setup-rust-toolchain v2 honours pin files; dtolnay active third-party |

## Corrections log (package claims → verified form, Dec 2026)

1. "`scaffold-project` is an obvious free name" → it is a live skills.sh
   plugin (321 installs); taken names rejected during grill
   (`scaffold`, `bootstrap-project` likewise taken). `initialize-project`
   looked free at grill time, but the pre-publish collision re-check found
   eight tiny skills under that exact name (max 9 installs; the largest
   triggers on the same "set up project" phrases). `init-project` itself
   is taken nine times over (max 61 installs, product-management/research
   scopes), so the maintainer asked about `init-scaffold`: search shows no
   exact-name skill under it (fuzzy neighbours only — `kb-init`,
   `frontend-init`, …), and `init-scaffold` was adopted. Caveat: skills.sh
   search is semantic, not an exact registry lookup — re-check at publish
   time. Lesson: "appears free" findings age; re-check before every rename.
2. "React Router is a Vite plugin decision" → framework mode is decided by
   `react-router` + `@react-router/dev` + `reactRouter()` plugin;
   `react-router.config.ts` is optional.
3. "`eslint-plugin-react` always ships with React lint" → peer ranges lag
   ESLint majors; conditional + smoke-test.
4. "Next builds lint for you" → removed in Next 16; separate lint step.
5. "Corepack everywhere" → pnpm guidance against it; Node ≥25 unbundled.
6. "git-cliff lints commit messages" → changelog tool with an embedded
   conventional check; Cocogitto is the Rust-native gate. `git-conventional`
   is a parser only.
7. "actions-rs/toolchain is the Rust CI action" → archived 2023; use
   setup-rust-toolchain (pin-aware) or rustup/dtolnay route, one cache.
8. "typescript-eslint supports the newest TS" → support window lags majors
   (`<6.1.0` at snapshot); verify, don't assume.
