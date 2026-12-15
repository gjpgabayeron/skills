# Decisions and sequencing

Applied architecture decisions and the project-level build sequence for
Phases 3–4 of `implement-design-systems`. Decisions are made here, in
context; their Figma contract detail is the govern companion's and is
cited by reference name throughout — this file adds no second contract.

## Applied token decisions (Phase 3)

Decide against the project's real surfaces (from the Phase 2 inventory),
then express the decision so govern can judge it:

- **Tiers in use.** Which layers the project needs now (primitive →
  semantic → component) and which stay empty until a consumer exists.
  Tier/mode/scoping/code-syntax rules: govern →
  `references/variables-and-modes.md`. This skill records _which_ tier
  each decided value belongs to and _why this project_ needs it.
- **Naming in context.** Names from product meaning (`surface.raised`,
  `text.danger`), never appearance (`grey.3`) and never vendor names
  copied blindly when the project renames on adoption. Record renames as
  decisions, with the source name kept in the migration map.
- **Modes.** Only modes with a real consumer (light/dark, density, brand)
  are decided; speculative modes are recorded as deferred, not built.
- **Styles.** Typography/effect styles named where text/effects repeat;
  one-offs stay local until the Phase 2 inventory shows repetition.

Record per decision: value/asset, tier or style kind, in-context reason,
govern reference that will judge it, consumer(s) it serves.

## Applied component decisions (Phase 3)

- **First set = inventory-proven.** Components enter the foundation
  because surfaces already need them repeatedly, not because a catalogue
  lists them. Each candidate needs its variability classified:
  bounded single instance → instance swap; finite semantic axis →
  variant; heterogeneous content → slot. Mechanism rules and limits:
  govern → `references/properties-and-slots.md`; layout rules: govern →
  `references/auto-layout.md`.
- **API in code terminology.** Property names decided here must have a
  code counterpart planned (prop names), or the property is recorded as a
  Phase 5 risk, not silently kept.
- **Deferrals are decisions.** "Button now, data-table later" is recorded
  with its trigger (first consumer surface), so later waves are planned,
  not improvised.

## Prioritization

Order foundational assets by, in this priority:

1. **Dependency:** foundations (tokens/styles) before every component
   that binds them; shared primitives before composites.
2. **Consumer evidence:** assets used by the most live surfaces first —
   they migrate first and prove the system earliest.
3. **Risk:** assets whose legacy form blocks migration (name collisions,
   primitive-bound components everywhere) surface early, while the
   sequence can still absorb their fix cost.

A component with no consumer and no dependency is catalogue-filling;
sequence it last or defer it explicitly.

## Project build sequence (Phase 4)

The sequence this skill owns is **project-level**: which assets, which
locus first, which migration wave, which govern stop-gate ends each wave.
Figma-internal order (docs pages, state ledger, per-asset build steps
inside Figma) is `figma-generate-library`'s; Plugin API mechanics are
`figma-use`'s. Hand the sequence over; do not restate their internals.

Wave template:

```text
Wave N — <name>
  Assets:        <tokens/styles/components created or completed>
  Locus order:   <code first | Figma first | paired — and why>
  Depends on:    <Wave N-1 outputs, inventory evidence>
  Stop-gate:     <govern checks that must pass before this wave ships>
  Execution:     <figma-generate-library / figma-use / code skill / blueprint-only>
  Migration:     <legacy assets this wave replaces or maps>
```

## Govern stop-gates

Each wave ends at the govern checks its assets are exposed to (exit
criteria in `migration-and-rollout.md`):

- Foundations wave → checks 1–3 (file role, token binding, Auto Layout).
- Component wave → checks 1–6 (composition, slots, property audit added).
- Any publish/deprecation → checks 7–8 through govern's release gate.

A wave does not start its dependents until its stop-gate passes or its
pending gaps are explicitly accepted and labelled. That is sequencing,
not bureaucracy: later waves bind what earlier waves failed to govern.

## Handoff split (Phase 4 → 5)

| Concern                                  | Owner                            |
| ---------------------------------------- | -------------------------------- |
| Which assets, which locus, which wave    | this skill (Phase 4 output)      |
| Figma-internal build order and tracking  | `figma-generate-library`         |
| Plugin API / MCP execution mechanics     | `figma-use`                      |
| Figma contracts, audit, release, refusal | `govern-figma-design-systems`    |
| Token/component code in a code locus     | the locus's owning skill/tooling |
| Product surfaces consuming the system    | surface skills, after handover   |

When `figma-generate-library` / `figma-use` are unavailable in the host,
Phase 5 collapses to blueprint-only delivery for Figma waves: the
sequence, decisions, and stop-gates are still delivered, labelled
advice-only / govern-ready-pending, with the unavailable skill named as
the owning next step. Never simulate their execution.

_Done when (Phase 3):_ every decided token/style/component is recorded
with tier/mechanism, in-context reason, consumers, and its govern judge.
_Done when (Phase 4):_ waves are dependency-ordered, each ends at a named
govern stop-gate, and each names its Phase 5 execution owner or
blueprint-only label.
