# Migration and rollout

Legacy mapping, coexistence, deprecation sequencing, rollout, and the
govern-ready exit criteria for Phases 6–7 of `implement-design-systems`.
Deprecation, publishing, and audit mechanics are govern's — cited by
reference name from `govern-figma-design-systems`
(`references/governance-and-release.md` for the lifecycle and release
gate); this file owns the project-level mapping, waves, and handover.

## Legacy mapping (Phase 6)

Every legacy asset gets one row, decided in Phase 2 and executed here:

| Legacy asset | Replacement  | Mapping kind                                                    | Consumers to move     |
| ------------ | ------------ | --------------------------------------------------------------- | --------------------- |
| `<name>`     | `<new name>` | direct rename / value remap / structural change / split / merge | `<surfaces using it>` |

- **Direct rename:** same value/mechanism, governed name. Cheapest; do
  these in the first migration wave.
- **Value remap:** legacy raw or primitive-bound values re-expressed as
  semantic/component tokens. List each value that has no token home yet —
  it is a Phase 3 decision debt, not a Phase 6 improvisation.
- **Structural change:** composition mechanism changes (e.g. nested
  frames → slot). Consumers migrate by hand; sequence after the
  replacement's stop-gate passes.
- **Split / merge:** one legacy asset becomes several (or the reverse).
  Name collisions found in the inventory are resolved here, explicitly:
  which meaning keeps the name, which is renamed, who owns the breakage.

## Coexistence

Legacy and replacement live side by side during migration:

- New work uses replacements only, from the wave that ships them.
- Legacy assets stay published and consumable until their deprecation
  phase completes; nothing is deleted mid-migration.
- Drift between legacy and replacement is reported, not silently
  reconciled — the mapping table is the only source of equivalence.

## Deprecation sequencing (through govern's gate, always)

Order is fixed by govern and never shortened by project pressure:

1. Replacement published and passing its stop-gate.
2. Legacy asset marked deprecated with a replacement link (govern's
   `[DEPRECATED]` convention).
3. Deprecation phase runs — consumers migrate across at least the
   publish cadence govern requires.
4. Removal only after the second publish behind the deprecation, via the
   release gate.

This skill sequences _which assets enter deprecation in which wave_; the
mechanics, cadence, and refusal conditions are govern's
(`references/governance-and-release.md`). A migration plan that deletes
first and links later is refused and re-sequenced, not executed.

## Rollout and handover (Phase 7)

- **Incremental by wave:** foundations ship before components, components
  before product-surface migration. Each wave hands over at its stop-gate.
- **Owners per wave:** who consumes the wave's assets, who maintains
  them, who can authorize the next wave's publish (publish authority is
  govern's release-gate concern, recorded here as a named role).
- **Documentation plan only:** this skill plans the Patterns/documentation
  pages (what exists, where it lives, what each page must show) — the
  documentation itself is govern's Patterns-documentation role for Figma
  loci. No `DESIGN.md` is authored here in any locus; documenting an
  existing visual design belongs to surface/documentation skills.
- **Rollback shape:** state, per wave, what reverting means (unpublish
  new cause, restore legacy binding) before the wave ships.

## Govern-ready exit criteria

The handoff checklist maps 1:1 to govern's eight pre-publish checks. For
each: **pass** (govern loaded, check run, evidence named),
**pending** (check not yet runnable — say what unblocks it), or
**accepted-gap** (owner-documented deviation, per govern's rules — never
this skill's waiver).

| #   | Govern check         | Exit criterion for handoff                                 |
| --- | -------------------- | ---------------------------------------------------------- |
| 1   | File role            | Every asset's file role named; writes only where permitted |
| 2   | Token binding        | No raw values / bound primitives; semantic/component only  |
| 3   | Auto Layout          | Library frames use Auto Layout, spacing token-bound        |
| 4   | Composition contract | Every flexible region declares mechanism, intent, limits   |
| 5   | Slot limits          | `limitViolations` empty, or exceptions documented          |
| 6   | Property audit       | Axes orthogonal, code-mapped names, property keys captured |
| 7   | Deprecation          | Retired assets marked with replacement links, phased       |
| 8   | Release gate         | Merged source, described version, breaking changes flagged |

## Terminal labels (state exactly one)

- **governed** — govern was loaded and its audit passed; evidence named
  per check. Only reachable with govern in the run.
- **govern-ready-pending** — blueprint complete; pending checks listed
  with owners and unblocking actions. The normal standalone outcome.
- **advice-only** — govern unavailable for Figma decisions; nothing was
  executed, and no output may be called governed.
- **adoption** — an existing system was recommended; the deliverable is
  the gap-completion and integration sequence against it, ending at the
  same eight checks for the gaps.

_Done when (Phase 6):_ every legacy asset has a replacement link or a
stated keep decision, coexistence rules are live, and no retirement
bypasses govern's deprecation sequence.
_Done when (Phase 7):_ the eight-check table is filled (pass / pending /
accepted-gap per check), the terminal label is stated with evidence, and
each pending item names its owner and next action.
