# Provenance, version snapshot, and corrections log

Loaded when version applicability is in doubt, or when a claim in this skill
needs sourcing. Verified 17 Dec 2026 against primary sources (official docs,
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
- **Agent rules files:** AGENTS.md spec — <https://agents.md/> (plain
  Markdown, no required fields; nested file closest to the edited file
  wins; explicit chat prompts override everything); Claude Code memory
  docs — <https://code.claude.com/docs/en/memory> (`@path` imports,
  import depth 4, `@AGENTS.md` documented share-one-file pattern;
  ⚠ Claude Code ≥2.1.277 at snapshot reads `AGENTS.md` directly only
  when no `CLAUDE.md` exists above — with both present it reads
  `CLAUDE.md` only, which is why the shim imports).
- **Editor settings:** VS Code settings docs —
  <https://code.visualstudio.com/docs/configure/settings> and
  <https://code.visualstudio.com/docs/editing/codebasics>
  (`editor.formatOnSave`/`editor.formatOnPaste` booleans, off by
  default; global + per-language `editor.defaultFormatter`); extensions
  docs — <https://code.visualstudio.com/docs/configure/extensions/extension-marketplace>
  (`extensions.json` `recommendations` array, `publisher.extension` IDs;
  all six IDs this skill recommends verified on the Marketplace Dec
  2026). ⚠ Combined `[lang][lang]` blocks: official docs show them
  generally, but sources conflict for `defaultFormatter` specifically —
  the templates use single-language blocks only.
- **Branching / merges:** GitHub docs —
  <https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges>
  (squash = single commit; message format is a configurable repo
  setting, not invariably PR title+body; branch deletion after merge
  keeps the list tidy). Trunk-based and GitFlow models themselves are
  **community conventions** — no primary source owns them.
- **License texts:** SPDX license list — <https://spdx.org/licenses/MIT.html>
  (canonical text; MIT placeholders `<year> <copyright holders>`),
  Apache-2.0 and BSD-3-Clause pages likewise. Fetch at scaffold time;
  never bundle paraphrased legal text.

## Date-stamped snapshot (⚠ re-verify before relying)

| Claim                        | Snapshot (Dec 2026)                                                                                                                     |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript 6 defaults        | `strict: true`; `types: []` (no auto-`@types`); `rootDir` = config dir; legacy options removed                                          |
| typescript-eslint support    | TS `>=4.8.4 <6.1.0`; TS 7 unsupported                                                                                                   |
| ESLint                       | v10 is flat-config only                                                                                                                 |
| eslint-plugin-react peers    | Latest compatible with ESLint ≤9.x range; ESLint 10 uncovered                                                                           |
| react-hooks v7 recommended   | Includes React Compiler rules, not hooks-only                                                                                           |
| Next.js lint                 | `next lint` removed (16); build does not lint                                                                                           |
| pnpm × Corepack              | pnpm docs: don't use Corepack to manage pnpm; Corepack absent from Node ≥25 bundles                                                     |
| setup-node / checkout majors | Examples across official docs cite v4–v7; setup-node latest v7                                                                          |
| Biome                        | Type-aware set smaller than typescript-eslint; TS support claimed through 5.9                                                           |
| rustfmt                      | `style_edition = "2027"` requires nightly; unstable options ignored on stable                                                           |
| Clippy config                | `clippy.toml` unstable / may be deprecated                                                                                              |
| Toolchain actions            | `actions-rs` archived (2023); setup-rust-toolchain v2 honours pin files; dtolnay active third-party                                     |
| Claude AGENTS.md handling    | ≥2.1.277 (snapshot): direct `AGENTS.md` read only absent `CLAUDE.md`; both present → `CLAUDE.md` only; `@AGENTS.md` import endorsed     |
| VS Code formatter settings   | `formatOnSave`/`formatOnPaste` + global/per-language `defaultFormatter` confirmed; avoid combined `[lang][lang]` for `defaultFormatter` |
| Squash-merge commit message  | Format is a repo setting (PR title / title+details / title+body); not invariably PR title+body                                          |
| SPDX MIT placeholders        | `<year> <copyright holders>` (angle brackets, per SPDX canonical text)                                                                  |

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
9. "`init-scaffold` name is free" → the skills.sh search at adoption
   found no exact-name neighbour, but the Dec 2026 re-check found an
   exact-name `init-scaffold` in `microsoft/devsquad-copilot` (and its
   frontier mirror) on the skills-CLI/agskills registry — a
   community-governance-file skill (SECURITY/CONTRIBUTING/LICENSE/
   CODE_OF_CONDUCT) exclusive to that plugin's agent, unlike this
   skill's Node/Rust ops baseline. Name collision flagged for the
   maintainer's rename decision at publish time; not renamed here.
10. "`AGENTS.md` stubs and license creation stay deferred" → reversed Dec
    2026: `AGENTS.md` is created-filled/merged by default with a thin
    `CLAUDE.md` import shim (Claude Code reads `CLAUDE.md` only when both
    files exist ⚠); license creation is selection-gated (public intent +
    explicit pick + user-supplied holder, canonical SPDX text fetched at
    scaffold time). `SECURITY.md`/`CONTRIBUTING.md`/`AUTHORING.md`
    creation remains deferred.
