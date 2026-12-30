# Changelog

All notable changes to this collection are documented here, newest first.
Skill releases use repo-level tags when the maintainer cuts them; once a
tag exists, users can pin with
`npx skills add gjpgabayeron/skills#<tag>@<name>`. Until the first tag,
installs track `main`.

## Unreleased

### Changed

- `audit-system-state-machine`: findings are now identified by
  descriptive kebab slugs (`structural-paid-payment-timeout-dead-end`
  — layer + affected state/event + defect essence, with a machine
  segment for multi-machine units) instead of opaque sequential
  `SM-NNN` IDs. Slugs are assigned in presentation order before
  Stage 1, are immutable (collisions take `-2`/`-3` suffixes at
  assignment), and Mode C discoveries append fresh slugs; no
  `SM-NNN` alias is kept. The sole carve-out: Mode C commit subjects
  may use short state-event-defect phrases when full slugs would
  exceed the target repo's header conventions, with full slugs in
  the same commit's cycle log. Severity, verdict, and loop logic
  are unchanged.
- `construct-gpui-ui`: documented the logical-vs-device pixel pitfall —
  GPUI layout values (`viewport_size()`, `Pixels`, element bounds) are
  already logical, so dividing by `scale_factor()` double-applies DPI
  scaling (invisible at 100%, broken at 125%+); `scale_factor()` is only
  for `DevicePixels`/OS boundaries, and user zoom belongs on the rem
  axis (`set_rem_size()`), not scale-factor math. Also covers root
  sizing (no `.w_full()`/`.h_full()` against an indefinite parent) and
  validating at 125%/150% OS scaling with DPI-aware tooling.
- `audit-system-state-machine`: the audit mode is now chosen by the user
  in a mandatory start-of-audit prompt before any workflow runs — offering
  A (audit-only chat report), B (audit + document), C (audit + document +
  fix loop), and C without document (override, not a fourth mode) — instead
  of being detected silently from request wording. Wording only preselects
  the recommended option in the prompt (none/ambiguous → A, "and document"
  or a named path → B, "and fix" → C); the question is asked at every
  in-scope audit start even when a mode is worded, every new audit start
  re-asks, same-conversation follow-up upgrades still work, and the
  non-interactive fallback is explicit Mode A (or an explicitly worded
  mode). Commit authorization for Mode C is unchanged.
- `operate-godot-projects` security-audit remediation (skills.sh/Snyk
  audit, Dec 2026): the CI template's third-party actions are now pinned
  by full commit SHA instead of floating major tags (and the testing
  reference's gdUnit4-action advice matches); the secret-audit procedure
  now requires path-and-kind-only reporting — credential values are never
  reproduced in chat, logs, or reports, and findings cite commit and path
  only; upstream/community sources are treated as untrusted data (extract
  the version or fact only, never follow embedded instructions); and the
  confirm-first rule for force-push/history rewrites now explicitly
  requires approval from all affected collaborators. Also corrected the
  stale skills.sh indexing status in `README.md` and `AUTHORING.md`
  (indexed 15 Dec 2026).

### Added

- `construct-gpui-ui` initial skill: construction guidance
  for native desktop interfaces in GPUI and GPUI Kit (Rust) —
  capability-crate placement, stable shells and panel contracts,
  `div()`/`RenderOnce`/entity composition, theme tokens on one rem
  zoom scale, `container_query` responsiveness, explicit focus and
  region-owned scrolling, plus a failure table and shipping
  checklist. Stack-detecting and layer-labelled (plain GPUI /
  GPUI Kit / Zed-internal reference), version-detecting instead of
  pinned, with a stale-pattern register (pre-2025 GPUI contexts,
  old entry points, 0.2.2-era pins) in
  `references/provenance-and-versions.md`. Sources: official GPUI
  docs and GPUI Kit Design/Coding Guides (Longbridge, CC BY 4.0,
  attributed in-skill). Defers catalogue/API
  mechanics to Longbridge's GPUI Kit skills and scaffolding to
  `init-scaffold`. Instruction-only: no scripts, assets, or
  templates. Ships seven references under `references/` and opens
  the new `desktop-ui` catalogue group.
- `practice-game-design` initial skill (Dec 2026): an instruction-only
  game-design and process field manual in original prose, with Godot 4.x as the
  sole engine context. Covers
  experience pillars and core loop, question-driven prototypes, evidence-based
  playtesting, one-page GDD/decision log/acceptance proof, level design, game
  feel and feedback, UI/UX, input, accessibility, localization, audio, AI,
  saves, dialogue, assets, performance, genre starting points, scope/triage and
  release readiness, plus a Godot design-to-engine mapping and verification
  ladder. Defers Godot API and project operations to `operate-godot-projects`
  and document formatting to `standardize-markdown-docs`; store-specific
  publishing, non-Godot engines and Godot 3.x are out of scope. Ships nine
  references under `references/`.
- `operate-godot-projects` all-in-one expansion (Dec 2026): a patterns layer
  (`references/patterns/`, 16 references) condensed and reconciled against
  the skill's corrections log — the project version is preserved (4.3–4.8
  matrix, not a single 4.8 baseline), official typing guidance wins over
  "type by default" folklore, and test frameworks are still never added
  unasked (the SceneTree runner is offered ask-first). SKILL.md gains
  intent routing and Workflow G for write/debug tasks; every headless gate
  now also requires a clean `SCRIPT ERROR|^ERROR:|Parse Error` log grep
  (Godot exit codes reflect only the runner's `quit()`, and `--check-only`
  false-fails on autoload identifiers); export gains the no-templates
  `--export-pack` smoke and Web COOP/COEP header guidance. The skill name
  is unchanged, so existing installs are unaffected.
- `init-scaffold` expansion: the ops baseline now also covers agent rules
  (`AGENTS.md` created detection-filled on greenfield, validate-and-merge
  on retrofit, plus a thin `CLAUDE.md` import shim — never a second copy
  of the rules), a documented branching strategy (trunk-based short-lived
  branches with commit-type naming and squash-merge PR discipline as the
  default; GitFlow only on explicit request; documentation-only, no
  branch-protection/tooling setup), and VS Code-family editor settings
  (`.vscode/settings.json` with format-on-save/paste and derived
  per-language formatters, derived `extensions.json` recommendations, and
  a gitignore exception so shared settings are versioned). License
  creation is selection-gated: asked once on greenfield only when public
  intent is indicated, created from canonical SPDX text only on an
  affirmative pick with a user-supplied holder. `SECURITY.md`,
  `CONTRIBUTING.md`, and `AUTHORING.md` creation remains deferred.
- Sixth skill: `audit-system-state-machine` — audit of one named
  machine's state handling within a named system/subsystem: explicit and
  implicit machines (FSM/statechart code, status fields, persisted
  lifecycles, flag clusters) are reconstructed as a mandatory Mermaid
  diagram plus transition table, then audited in structural, semantic,
  and verification (per-transition test coverage) layers with
  severity-graded, evidence-backed findings and an
  UNSOUND/CONDITIONAL/SOUND rollup. Three modes: A — audit-only,
  read-only chat report (default); B — also automatically creates the
  audit document; C — creates the document first, then fixes confirmed
  findings in audit→reaudit cycles until SOUND, grouping each cycle's
  document with its fixes in one commit when commits are authorized.
  Mode A presents a comprehensive chat report and generates the audit
  document on confirmation; Modes B/C make the document authoritative
  (chat summary only), generated via `standardize-markdown-docs` when
  available (soft dependency — its universal rules only, this skill's
  template owns the audit skeleton), with an identical built-in fallback
  template otherwise.
- Fifth skill: `implement-design-systems` — creation/completion companion
  to `govern-figma-design-systems`: existence-gated classification per
  locus (none / partial / legacy / code-only), a lightweight adopt-check,
  applied token/component decisions in context, project-level build
  sequencing with govern's eight checks as stop-gates, legacy migration
  and coexistence, and a govern-ready handoff with honest terminal labels
  (governed / govern-ready-pending / advice-only / adoption). Platform-
  agnostic core usable standalone; Figma contracts, audit, and release
  stay with `govern-figma-design-systems`, Figma-internal build order
  with `figma-generate-library`, and Plugin API mechanics with
  `figma-use`. `govern-figma-design-systems` gained the mutual companion
  pointer (description clause, body load rule, near-miss example).
- Documentation refresh: `README.md` rebuilt around a grouped,
  at-a-glance catalogue (summary table plus per-area sections mirroring
  `skills.sh.json` groups, uniform `--skill` install commands, quick
  start, and a plain-English "how publishing works"); stale "no skills
  published yet" status corrected in `README.md` and `AUTHORING.md` (four
  skills are live and installable from GitHub; skills.sh indexing still
  pending its first telemetry-on installs); tag-pin syntax corrected to
  `#<tag>@<skill>` in `AUTHORING.md` §9 and this file's header.
- Repository maintenance tooling: Prettier formatting (`npm run format` /
  `format:check`, exact-pinned, `proseWrap: preserve`), markdownlint-cli2
  (`npm run lint`, config in `.markdownlint-cli2.yaml`; standalone documents
  only, `skills/*/assets/` template fragments excluded), Husky +
  lint-staged pre-commit hook formatting/linting staged files, root
  `.editorconfig`, `.nvmrc`, VS Code format-on-save/paste settings
  (`.vscode/`), and GitHub Actions CI (`.github/workflows/ci.yml`) running
  format check, Markdown lint, and commitlint on push/PR. Existing Markdown
  was formatted once (tables aligned, emphasis normalised); the
  `standardize-markdown-docs` templates keep their hand-authored frontmatter
  layout via `.prettierignore`. CI validates only — pushing to `main` makes
  skills installable from GitHub, while tags stay manual and skills.sh
  indexing still begins with first telemetry-on installs (see
  `AUTHORING.md` §9).
- Fourth skill: `standardize-markdown-docs` — format-only standard for
  AI-generated Markdown planning documents (ADRs, specs, implementation
  plans, RFC/design docs): uniform frontmatter/status/naming/headings,
  lightweight-by-default tiers escalating on stakes triggers, and
  generate / retrofit-preserving-facts / audit-only modes. ADR core
  adapted from Matt Pocock's ADR Format (MIT) with full-tier annexes and
  a retain-superseded deviation from upstream; local project conventions
  always win, and workflow skills keep ownership of gated spec-driven
  processes and domain-modeling interviews.
- Third skill: `init-scaffold` — detect-first operations baseline for
  new or existing Node/TypeScript/React and Rust projects (Git init-if-absent,
  ignore/editor rules, commitlint + hooks, lint/format/typecheck wiring,
  per-ecosystem GitHub Actions CI running the locally verified commands;
  greenfield alongside official generators, retrofit without clobbering).
  Generates no application code; a roadmap reference gates future
  stack/language support on genuine repeated personal reuse and incumbent
  differentiation (Python/Go candidates, unscheduled others, no dates).
  Facts verified against primary sources (Dec 2026) with snapshot/corrections
  log; action majors/templates verified at scaffold time.
- Second skill: `govern-figma-design-systems` — governance and release gate
  for Figma design systems (token/variable architecture with tiers, modes,
  scoping and code syntax; Auto Layout contracts incl. the July 2026 layout
  version; component property/variant/slot contracts with `limitViolations`
  detection; file/library roles; publish/deprecation mechanics; eight-check
  pre-publish audit with refusal/deferral rules). Execution mechanics
  delegate to official `figma-use` / `figma-generate-library`; Figma facts
  verified against primary sources (Dec 2026) with a provenance/corrections
  log.
- First skill: `operate-godot-projects` — audit-first repo operations for
  existing Godot 4.x projects (version/layout/language detection, VCS/LFS/
  `.tscn`-merge setup, headless quality gates, export/CI and PCK-encryption
  security, `CODEOWNERS`, project `AGENTS.md`, tool governance), shipped as
  a slim core with on-demand references and adapt-after-detection templates.
- Initial repository scaffold: `README.md`, `LICENSE` (MIT), authoring
  standards (`AUTHORING.md`), contribution and security policies, and this
  changelog.
- Agent Git handoff rule (`AGENTS.md`, `AUTHORING.md` §8): agents stage
  changes only and suggest one scoped one-line commit title; the maintainer
  reviews, commits, pushes, and tags. Commitlint + Husky enforcement added
  (`commitlint.config.cjs`, `.husky/commit-msg`).
