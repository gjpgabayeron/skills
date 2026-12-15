# Discovery and inventory

Existence evidence, inventory audits, the adopt-check, and the
classification record for Phases 1–2 of `implement-design-systems`.
Figma contract detail (tiers, modes, file roles, audit checks) belongs to
`govern-figma-design-systems` and is cited here by reference name, never
restated.

## Existence evidence, per locus

"Exists" is a property of a **locus**, evidenced — not of a project,
asserted. Classify Figma and code loci separately; they routinely differ.

### Figma locus — a maintained system exists when most of these hold

- A published library (not a draft branch, not a personal file) with
  variables, styles, and/or components other files consume.
- Files carry declared roles (Foundations / Components / App) and assets
  sit in the file their role permits.
- Tokens are tiered and semantic; components bind tokens/styles rather
  than raw values (checked against govern's
  `references/variables-and-modes.md`).
- A version/publishing history with descriptions exists, or an owner can
  name the publish process.

### Code locus — a bounded system exists when most of these hold

- A named token source (variables, theme, token files) that components
  actually import — not literals copied per component.
- A component set with a shared API surface (props/variants documented in
  code or types), consumed by more than one surface or sanctioned as the
  foundation for new surfaces.
- A single naming scheme tying values to meaning (e.g. `color.surface`),
  not to appearance snapshots (`#3a3a3a` per file).

### Partial signals — system does NOT exist yet

- Values repeated as literals across files/components with no source.
- Components built per-screen, duplicated with drift between copies.
- A Figma file with raw fills and unbound frames, or a library that is
  unpublished, unversioned, or single-author with no consumers.
- A token file nobody imports, or components importing tokens that exist
  only on paper.

Partial is the normal starting state this skill exists to complete: record
the signals you found, not a verdict of "close enough".

## Inventory audits

Account for every asset you find. Nothing is silently dropped, kept, or
retired.

### Figma inventory

- Variables/collections: tiers present, primitives leaking into
  components, modes needed but absent.
- Styles: typography/effects named vs ad-hoc text/effect styling.
- Components: property APIs, variant axes, slot usage, Auto Layout
  presence — each mapped to the govern reference that judges it
  (`references/properties-and-slots.md`, `references/auto-layout.md`).
- Files/pages: role of each file, where assets actually live vs where
  govern permits them (`references/governance-and-release.md` role rules).

### Code inventory

- Token source(s): values, naming scheme, mode/theme support, consumers.
- Components: props/API shape, duplication and drift, styling approach
  (classes, primitives, styled-system) as it constrains token naming.
- Screens/pages: which surfaces consume shared assets vs one-offs — the
  evidence for prioritization in `decisions-and-sequencing.md`.

### Legacy inventory

- Assets in use by product surfaces (cannot retire before replacement).
- Assets orphaned, duplicated, or superseded but still published.
- Naming collisions with the target system (same name, different value or
  meaning) — these block naive migration and must be listed explicitly.

## Gap record

Per asset or asset class, record: **found → govern contract it lacks or
fails → disposition** (`keep`, `map to replacement`, `complete`, `create`).
A gap without a named govern contract is an opinion; name the reference.

## Adopt-check (Phase 1, lightweight)

Before creating bespoke, test suitable existing systems — internal
platform systems, vendor/component-library systems, official platform
guidance — against:

- **Stack fit:** does it run/work natively in the project's framework and
  styling approach, or does adoption mean a wrapper layer forever?
- **Token fit:** can brand/semantic values be expressed, or are values
  hard-coded to the vendor's look?
- **Component coverage:** does it cover the surfaces the project actually
  ships (from the inventory), not a catalogue in the abstract?
- **Governability:** can it be versioned, themed (modes), and published
  under govern's gates — or is it a black box that blocks the release gate?
- **Cost shape:** adoption cost now (integration, gaps) vs bespoke cost
  now plus maintenance forever.

Outcomes:

- **Fits:** recommend adoption; this skill narrows to gap-completion,
  integration sequencing, and the govern-ready handoff. Terminal label
  `adoption` (see `migration-and-rollout.md`).
- **Fits with gaps:** adopt the core, complete the gaps as foundation
  assets; the gap list is a Phase 3 decision input.
- **No fit:** state which factors failed; proceed to create/complete.
- **Contested** (factors genuinely split, owner disagreement): stop and
  ask in Phase 1. Recommend with reasons, then let the owner decide.

This skill keeps no vendor catalogue and no install recipes; suitability
is judged from evidence in the project, not from memory.

## Classification record (Phase 1 output)

```text
Locus:            Figma | Code | Both (classify each)
Starting state:   governed | none | partial | legacy-ungoverned
Evidence:         <what was found, per the signals above — file/library
                   names, token sources, consumer counts>
Target:           create | complete | derive (code->Figma) |
                  migrate | adopt (+ gap-completion)
Adopt-check:      fits | fits-with-gaps | no-fit | contested | skipped-<reason>
Companions:       govern-figma-design-systems (loads when <trigger>) |
                  figma-generate-library (Phase 5 only) | none yet
Assumptions:      <labelled, reversible only, each with cheapest check>
Open questions:   <stop-and-ask items, e.g. contested adopt-vs-create>
```

_Done when (Phase 1):_ every in-scope locus has a starting state with
evidence, a target, an adopt-check outcome, and named companion loading.
_Done when (Phase 2):_ every inventoried asset has a gap record and a
disposition; nothing found is unaccounted for.
