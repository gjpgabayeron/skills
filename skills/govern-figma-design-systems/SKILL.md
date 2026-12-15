---
name: govern-figma-design-systems
description: 'Govern Figma design systems: token/variable architecture (tiers, modes, scoping, code syntax), Auto Layout, component properties, variants, instance swaps and slots, file/library roles, publishing and deprecation, with an eight-check pre-publish audit and refusal/deferral rules. Use for any Figma design-system or library governance work — governing, auditing, or releasing libraries, components, variables and styles, checking token drift, or deciding where an asset belongs and whether it may publish. Do not use for designing product screens or prototypes from scratch, executing Figma build mechanics via use_figma (defer to figma-use / figma-generate-library), FigJam/Make/Slides, or implementing token/component code. For creating or completing a design system where none exists or only a partial or legacy one does, use implement-design-systems; this skill then companions its Figma steps.'
license: MIT
---

# Govern Figma Design Systems

Governance gate for Figma design-system assets: **build, compose, place, and
release** them only where the file role permits, with every visual value bound
to a token or named style, every flexible region under a declared composition
contract, and every publish passing an ordered audit. This skill decides
_whether and where_ — execution mechanics (tool calls, Plugin API sequences)
belong to the host's Figma execution skills (officially `figma-use` and
`figma-generate-library`); this skill never replaces them and is not a
mechanics tutorial. Rules labelled **convention** are this skill's governance
model, not Figma-enforced behaviour; see
`references/provenance-and-versions.md` for what Figma actually enforces.

Structural primitives are the backbone: Variables, Auto Layout, and component
properties are how every design decision becomes a named, governable contract.
Governance is the checkpoint that stops a contract from becoming a permanent
mistake.

| Part                          | Answers                                                  | Weight  |
| ----------------------------- | -------------------------------------------------------- | ------- |
| **1 — Structural primitives** | How are values, layout, and the component API expressed? | Primary |
| **2 — Governance & release**  | Where does this belong, and how does it ship?            | Gate    |
| **3 — Validation & refusal**  | How do we know it's correct, and when do we stop?        | Gate    |

## Precedence (highest first)

1. The user's explicit instruction in this conversation.
2. The target library's own conventions and owner-documented deviations.
3. This skill's governance contracts.
4. General design-system convention — labelled as such, never presented as
   Figma-enforced.

Figma product behaviour (help centre / Plugin API reference) is the authority
for _facts_: where this skill states a Figma fact that current primary sources
contradict, the primary source wins and the provenance log is corrected
(see `references/provenance-and-versions.md`). This skill never overrides a
library owner's documented deviation; it reports it as accepted-with-owner.

## Operating principles

1. **Primitives are contracts, not features.** A value that isn't bound, a
   frame without Auto Layout, or a property with no code counterpart is an
   ungoverned decision.
2. **Every visual value resolves to a variable or a named style.** Components
   bind semantic or component tokens, never primitives (convention).
3. **Auto Layout on frames and components in library files** (convention;
   strict enforcement scope is in "Enforcement scope" below). Spacing resolves
   to a spacing variable.
4. **Composition follows variability type, not convenience.** Bounded single
   instance → instance swap. Finite semantic axis → variant. Heterogeneous
   content → slot.
5. **Publish is a deploy, not an autosave.** Merged branch, version
   description, breaking-change assessment, deprecation review.
6. **Surface deviations; never silently accept them.**
7. **Probe the tool surface; never assume it.** Use whatever Figma tooling the
   host actually provides (Figma MCP, Plugin API execution, or none → advice
   and audit from supplied evidence only). Defer mechanics to the host's
   execution skills.

## Enforcement scope

- **Foundations / Components library files:** the contracts below are strict;
  a failed check blocks publish (see Validation).
- **App / product files and exploration files:** report-don't-refuse. Audit
  instances against library contracts, report drift, but do not block
  exploratory work. A greenfield library may run one documented deviation
  (named owner, stated reason, stated expiry/migration) instead of a refusal.

## Companion: creating what does not exist

This skill governs systems that exist. When a task reveals **no
governable design system** — none in the target locus, or only a partial,
scattered, or legacy-ungoverned one — and the work is a multi-asset
create, complete, or migrate project, load `implement-design-systems`
first: it classifies the starting state, runs the adopt-check, and
sequences the build. This skill then companions every Figma step (its
contracts, eight-check audit, and release gate still rule, and its refusal
is never overridden by the companion's sequence). Routine use, audit,
publish, or single-asset extension of an existing governed system stays
govern-only — the companion does not load.

## Workflow

1. **Classify.** Name the file role (`references/governance-and-release.md`
   §2.1) and confirm a permitted page.
   _Done when:_ the role is stated and the target page is permitted for it.
2. **Build (under contract).** Bind values (`references/variables-and-modes.md`);
   lay out with Auto Layout (`references/auto-layout.md`); design the property
   API and composition mechanism (`references/properties-and-slots.md`).
   Execution mechanics defer to the host's execution skills.
   _Done when:_ no raw value remains in library assets, no library frame lacks
   Auto Layout, and every flexible region has a declared mechanism with stated
   intent.
3. **Validate.** Run the eight checks below, in order.
   _Done when:_ every check passes, or each exception is reported with its
   accepted-deviation owner.
4. **Release.** Publish only through the release gate
   (`references/governance-and-release.md` §2.3).
   _Done when:_ the merged branch, described version, and documented breaking
   changes exist — and any deprecation has both publishes behind it.

## Pre-publish validation (eight checks, in order)

| #   | Check                    | Question                                                                                                                                                                                                                                                                             |
| --- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | **File role**            | Is the asset in a file role that permits this write?                                                                                                                                                                                                                                 |
| 2   | **Token binding**        | Does every fill, stroke, spacing, and radius resolve to a semantic or component variable, with code syntax where it ships to code, and no raw values or bound primitives? Do typography and effects resolve to named styles?                                                         |
| 3   | **Auto Layout**          | Does every frame and component use Auto Layout with variable-backed spacing, deliberate sizing, and one layout version?                                                                                                                                                              |
| 4   | **Composition contract** | Does every flexible region declare its mechanism (swap / variant / slot), intent, and limits?                                                                                                                                                                                        |
| 5   | **Slot limits**          | Does `limitViolations` return an empty array, with any intentional exception documented?                                                                                                                                                                                             |
| 6   | **Property audit**       | Are variant axes orthogonal, better-expressed variability in boolean/swap/text/slot properties, names in code terminology, SLOT descriptions present via API (other property intent documented in the component description), and every property key captured rather than hardcoded? |
| 7   | **Deprecation**          | Do retired assets carry `[DEPRECATED]` and a replacement link, with no active asset removed before a deprecation phase?                                                                                                                                                              |
| 8   | **Release gate**         | Does the change come from the main file or a merged branch, with a described version and flagged breaking changes?                                                                                                                                                                   |

**Refuse to publish** when 1, 2, 3, 4, 6, 7, or 8 fail in a library file.
Check 5 is a refusal condition for instances that must conform; report it as a
warning only when the library owner has explicitly accepted a documented
deviation. Check 2 is a refusal condition by default — an accepted, documented
deviation is the only path to a warning.

## Reference load map

| Task                                                                                             | Load                                    |
| ------------------------------------------------------------------------------------------------ | --------------------------------------- |
| Token tiers, code syntax, scoping, modes, extended collections, styles binding                   | `references/variables-and-modes.md`     |
| Auto Layout flows, sizing, July 2026 layout version, spacing discipline                          | `references/auto-layout.md`             |
| Property types/keys, variant discipline, composition spectrum, slot contract + `limitViolations` | `references/properties-and-slots.md`    |
| File roles, library structure, release gate, deprecation lifecycle, validation-report shape      | `references/governance-and-release.md`  |
| Sources, plan-limit/version date-stamps, corrections log, convention-vs-enforced list            | `references/provenance-and-versions.md` |

## Examples

Trigger prompts (this skill should load):

- "Audit this Figma library before we publish — are the tokens, slots and
  variants actually safe to release?"
- "Where does this new component belong — Foundations, Components, or the app
  file? Set up its variables correctly."
- "Review this component's slot limits and property API before the release;
  it keeps breaking downstream."
- "Deprecate the old button component without breaking every product screen
  using it."

Near-miss prompts (this skill should **not** load):

- "Design a settings screen using our published components." → execution
  (`figma-generate-design`), not governance.
- "Add a conditional in a prototype that changes colour when a variable
  changes." → prototyping expressions, out of scope.
- "Write the CSS custom properties for these tokens." → code implementation.
- "Mock up a brainstorm board in FigJam." → FigJam, out of scope.
- "Create a design system from scratch — none exists yet." →
  `implement-design-systems` (creation/completion); this skill companions
  its Figma steps.

## Refusal and deferral

Stop and ask when:

- The file role is ambiguous or the target file has never been classified.
- A primitive would be bound directly in a library, or a component needs a
  raw value with no token counterpart.
- A proposed component would introduce a category or composition pattern with
  no precedent in the library — **unless the library is greenfield or the
  owner has pre-authorized new categories**.
- A slot has no stated intent or limits and the omission is not a deliberate
  unbounded-content decision.
- A property axis has no code-side counterpart, or a variant would express
  variability that a boolean, text, swap, or slot expresses better.
- A publish would proceed without a merged branch, a version description, or
  confirmed publish authority.
- A deprecation would remove a component without a replacement link or a
  deprecation phase.

**Deferral shape:** state what you need, then the cheapest next action.

> "File role unclassified. Confirm this is the Components library; otherwise I
> treat it as an App file and place instances only."

Never stall silently, and never resolve a missing decision by guessing.
