---
name: implement-design-systems
description: 'Create or complete a design system that does not exist or is only partial: classify the starting state per locus (Figma library, code tokens/components, legacy), run an adopt-check, make applied token/component decisions, and sequence migration to a govern-ready foundation. Use when a project has no design system, only scattered styles or ad-hoc components, an ungoverned legacy library, or a code-only system that needs a Figma counterpart. Companion to govern-figma-design-systems, which owns Figma contracts, audit, and release once a system exists. Do not use for governing, auditing, or publishing an existing Figma library (govern-figma-design-systems alone), designing or polishing product interfaces, extracting patterns in code during surface work, executing Figma builds, or writing token/component code.'
license: MIT
---

# Implement Design Systems

Creation and completion gate for design systems: build the **foundation
that does not exist yet** — classify the starting state, decide the applied
token/component architecture in context, sequence the build and migration,
and hand over **govern-ready** — or label the output honestly when the
governance companion is unavailable. This skill owns _whether a system must
be created or completed, and in what project-level order_; Figma contracts,
audit, and release belong to the companion `govern-figma-design-systems`,
Figma-internal build order to `figma-generate-library`, and Plugin API
mechanics to `figma-use`. This skill never overrides a govern refusal and
is not a Figma mechanics tutorial. Rules labelled **convention** are this
skill's method, not Figma-enforced behaviour; Figma facts are sourced to
the govern companion's `references/provenance-and-versions.md` (see
Provenance below).

| Phase                               | Answers                                             | Weight  |
| ----------------------------------- | --------------------------------------------------- | ------- |
| **1–2 — Classify & inventory**      | What exists, per locus, and what is missing?        | Gate    |
| **3–4 — Decide & sequence**         | What should the foundation be, built in what order? | Primary |
| **5–7 — Build, migrate, hand over** | How does it get built, migrated, and released?      | Gate    |

## Precedence (highest first)

1. The user's explicit instruction in this conversation.
2. The target library's / codebase's own conventions and owner-documented
   deviations.
3. The govern companion's contracts, for every Figma-specific decision
   (when loaded). A govern refusal is never overridden by this skill's
   method or by user impatience — surface it and stop at the gate.
4. This skill's creation/completion method.
5. General design-system convention — labelled as such, never presented as
   Figma-enforced.

Figma product behaviour is the authority for _facts_; where this skill
states a Figma fact that current primary sources contradict, the primary
source wins via the govern companion's provenance log, which is the single
record this skill cites rather than restating (see Provenance).

## Operating principles

1. **Existence before creation.** "Exists" means evidence of a maintained
   system in the target locus — a published Figma library (variables,
   components, styles under governance) or a bounded code token/component
   system. Scattered colours, one-off components, and unpublished drafts
   are _partial_, not existing, and are the trigger for this skill.
2. **Decisions in context, contracts in govern.** Token tiers, naming, and
   component APIs are decided against the actual product surface here;
   their Figma contract detail (tiers, modes, scoping, code syntax, Auto
   Layout, property/slot discipline) is the govern companion's, cited by
   reference name, never restated as a second authority.
3. **The blueprint is the deliverable.** Classification, adopt
   recommendation, foundation decisions, sequence/milestone plan,
   migration/rollout plan, and a govern-ready checklist with pending gaps.
   No token files, component code, CSS, or `DESIGN.md` is authored here —
   those belong to their owning skills and loci.
4. **Sequence by dependency, in project waves.** Foundations before
   components that consume them, governed assets before product
   migration, legacy deprecation only through the release gate. Figma-
   internal build order is `figma-generate-library`'s; this skill owns
   which assets, which locus first, and which migration wave.
5. **Migrate, don't big-bang.** Legacy assets map to replacements,
   coexist through a deprecation phase, and retire only through govern's
   gate — never by deletion.
6. **Execute by deferral; probe the tool surface.** Use whatever Figma
   tooling the host actually provides. When `figma-generate-library` /
   `figma-use` are unavailable, stop at the blueprint and label it
   advice-only; never invent Plugin API calls.
7. **Hand over govern-ready, labelled honestly.** Terminal states are
   _governed_ (govern loaded and its audit passed), _govern-ready-pending_
   (blueprint complete, checks listed as pending), _advice-only_ (govern
   unavailable), or _adoption_ (recommendation to adopt an existing system
   plus gap-completion plan). Never call advice-only output "governed".

## Existence gate (classify first, always)

Classify the starting state **per locus** in Phase 1 (evidence rules in
`references/discovery-and-inventory.md`). The gate decides this skill, the
govern companion, and execution skills:

| Starting state (per locus)                                  | This skill            | Companion loading                           |
| ----------------------------------------------------------- | --------------------- | ------------------------------------------- |
| Governed system exists; routine use/audit/publish/extension | **OFF**               | `govern-figma-design-systems` alone         |
| No system in the target locus                               | **ON** — creator      | govern loads for every Figma step           |
| Partial: scattered styles, ad-hoc components, drafts        | **ON** — completer    | govern loads for every Figma step           |
| Legacy ungoverned library/system                            | **ON** — migrator     | govern loads; deprecation only via its gate |
| Code system exists, no Figma system                         | **ON** — derive Figma | govern loads for the Figma counterpart      |
| Governed Figma exists, no code system                       | **OFF**               | govern primary; code creation out of scope  |
| Single asset addition to a governed system                  | **OFF**               | govern alone                                |

**Adopt-check (Phase 1, lightweight).** Before creating bespoke, check
whether a suitable internal, vendor, or official system fits the stack and
constraints (`references/discovery-and-inventory.md` suitability factors).
If one fits: recommend adoption, and this skill narrows to gap-completion
plus integration sequencing and the govern-ready handoff. No vendor
catalogue and no install recipes live here. When adopt-vs-create is
genuinely contested, stop and ask (see Refusal).

## Companion load rules

- **`govern-figma-design-systems` loads** whenever a Figma locus is in
  scope, and always before any Figma-specific decision, write, publish, or
  deprecation — even if the run started code-only and later gains a Figma
  counterpart. It stays off for purely code-side planning until that
  point; routine work on an already-governed system never loads this
  skill at all (see the existence gate).
- **`figma-generate-library` loads** only in Phase 5, for Figma-internal
  build order and execution; this skill's Phase 4 sequence is the input
  it executes against. **`figma-use`** governs Plugin API mechanics
  whenever Figma execution happens.
- **Surface skills stay on their side.** Designing, redesigning,
  critiquing, or polishing a product interface, extracting repeated
  patterns in code during surface work, and documenting an existing visual
  design (a `DESIGN.md`) belong to surface-first skills (e.g.
  `impeccable`). Those skills stop where no system exists; this skill is
  the creation/completion path they defer to — hand off, don't absorb.

## Figma safety floor (summary only)

The govern companion is the authority; this floor exists so the core stays
safe when govern is not loaded. Re-check it whenever govern contracts
change (see Provenance):

- Load `govern-figma-design-systems` before any Figma-specific decision
  or write; without govern, Figma output is advice-only /
  govern-ready-pending, never executed.
- Place every asset by file role (Foundations / Components / App) per
  govern's classification; an unclassified file receives no writes.
- Bind only semantic/component tokens or named styles in components —
  never primitives or raw values (contract detail:
  `govern-figma-design-systems` → `references/variables-and-modes.md`).
- Publish or deprecate only through govern's release gate, after its
  eight-check audit; this skill's checklist maps to those checks, it does
  not replace them.

## Workflow

1. **Intake & classify.** Fix the target locus/loci and starting state per
   locus (existence gate), run the adopt-check, and set companion loading.
   Details: `references/discovery-and-inventory.md`.
   _Done when:_ each locus is classified with cited evidence, the target
   (create / complete / derive / migrate / adopt) is stated, and every
   companion that must load is named.
2. **Discovery & inventory audit.** Inventory what actually exists —
   Figma variables/styles/components, code tokens/components, legacy
   assets — and record gaps against govern's contracts (detail deferred to
   govern's references by name).
   _Done when:_ every inventoried asset is accounted for as keep / map /
   retire-gap, and each gap names the govern contract it fails or lacks.
3. **Applied architecture decisions.** Decide tiers, naming, modes, and
   the first component set in the context of the real product surface;
   contract detail defers to govern (`references/variables-and-modes.md`,
   `references/properties-and-slots.md`, `references/auto-layout.md`).
   Details: `references/decisions-and-sequencing.md`.
   _Done when:_ each decision is recorded with its in-context reason, and
   no decision contradicts a govern contract.
4. **Project build sequence & priorities.** Order assets and loci into
   milestone waves by dependency, with govern's checks as stop-gates and
   Phase 5 handoffs named per wave.
   _Done when:_ every foundational asset precedes its dependents, each
   wave ends at a govern stop-gate, and no wave depends on an unordered
   predecessor.
5. **Build execution by deferral.** Execute Figma builds through
   `figma-generate-library` (order) and `figma-use` (mechanics) under
   govern's contracts; code loci execute through their owning skills.
   When either is unavailable, deliver the blueprint only, labelled.
   _Done when:_ each wave is either executed under govern or explicitly
   handed off as blueprint-only with its unavailable execution skill
   named.
6. **Migration & coexistence.** Map each legacy asset to its replacement,
   run coexistence, and sequence deprecation through govern's gate.
   Details: `references/migration-and-rollout.md`.
   _Done when:_ every legacy asset has a replacement link or a stated
   keep decision, and no retirement bypasses the deprecation gate.
7. **Validation & rollout.** Pass govern's eight-check audit and release
   gate (or list pending gaps), roll out incrementally by wave, and plan
   documentation — the plan only; pattern documentation itself is the
   govern Patterns-documentation role.
   _Done when:_ the terminal label (governed / govern-ready-pending /
   advice-only / adoption) is stated with its evidence, and each pending
   check names its owner and next action.

## Reference load map

| Task                                                                                                   | Load                                                    |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| Existence evidence per locus, partial signals, inventory audits, adopt-check, classification record    | `references/discovery-and-inventory.md`                 |
| Applied token/component decisions, prioritization, project sequence/waves, stop-gates, handoff split   | `references/decisions-and-sequencing.md`                |
| Legacy mapping, coexistence, deprecation sequencing, rollout/handover, govern-ready exit criteria      | `references/migration-and-rollout.md`                   |
| Figma token/Auto Layout/property contracts, file roles, release gate, eight-check audit, refusal rules | `govern-figma-design-systems` (its references, by name) |
| Figma-internal build order/execution; Plugin API mechanics                                             | `figma-generate-library`; `figma-use`                   |

## Examples

Trigger prompts (this skill should load):

- "Set up a design system for this app from scratch — we only have Figma
  files with raw colours today."
- "We have a partial code token setup and a few components. Complete it
  into a real design-system foundation, Figma counterpart included."
- "Turn our code design system into a governed Figma library."
- "Migrate this legacy ungoverned Figma library to a governed system
  without breaking the product screens using it."
- "Should we adopt Material/Web components or build our own design system
  here, and what's the gap plan if we adopt?"

Near-miss prompts (this skill should **not** load):

- "Audit and publish our governed Figma library." → `govern-figma-
design-systems` alone; this skill stays off when a governed system
  exists.
- "Redesign and polish this settings interface." → surface-first skills
  (e.g. `impeccable`); interface design is not foundation creation.
- "Extract the repeated card styles in this code into shared components
  while you're in there." → surface-work extraction (`impeccable`
  `extract`); in-place refactor is not completion to a foundation.
- "Build the new Figma library now — variables, components, docs pages."
  → `figma-generate-library` execution under govern, once the sequence
  exists; this skill plans and sequences, it does not execute Figma builds.
- "Write the CSS custom properties and token files for this system." →
  code implementation, out of scope here; this skill delivers decisions
  and sequence only.

## Refusal and deferral

Proceed with explicit, labelled assumptions for reversible planning and
discovery (state the assumption, its cheapest check, and what it blocks if
wrong). **Stop and ask** when:

- Adopt-vs-create (or adopt-vs-complete) is genuinely contested after the
  adopt-check — recommend, then let the owner decide.
- Existence evidence or a Figma file role is missing, so a locus cannot be
  classified; never guess a classification to keep moving.
- Any Figma write, publish, or deprecation is proposed — confirm govern is
  loaded and its gate will run before execution, every time.
- Govern is unavailable for a Figma execution contract — deliver
  blueprint-only, labelled advice-only / govern-ready-pending.
- Anyone asks this skill to override, waive, or work around a govern
  refusal — refuse and defer to govern; record the deviation through
  govern's owner-documented path instead.
- The needed Figma tooling is absent or its surface is unverified — probe
  what the host provides; never invent Plugin API calls to fill the gap.

**Deferral shape:** state what you need, then the cheapest next action.

> "Code locus is governed; Figma locus has only unpublished drafts, so
> this is partial, not existing. Confirm the target is a new governed
> Figma library derived from code — otherwise I stop at the code-side
> blueprint."

Never stall silently, and never resolve a missing decision by guessing.

## Provenance and maintenance

- **Figma facts** are sourced solely to the govern companion's
  `references/provenance-and-versions.md`, cited by skill and file name.
  This skill never restates a Figma fact as independently verified; when
  they conflict, current Figma primary sources win through govern's
  corrections log, and this skill follows govern on the next run.
- **Method recommendations** are labelled convention, in govern's
  convention-vs-enforced style; a convention never blocks a govern gate
  and never pretends to be Figma-enforced.
- Any date-stamped warning this skill repeats is claimed as _updated or
  removed_, never silently edited to stay alive.
- **Maintenance:** whenever govern contracts change, re-check the Figma
  safety floor above against them before the next creation run. There is
  deliberately no second provenance file here — one record, in govern.
