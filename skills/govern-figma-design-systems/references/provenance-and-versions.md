# Provenance and versions

Primary sources, date-stamped volatile claims, and the corrections log for
this skill. Verified Dec 2026 against Figma primary sources only (help centre,
developers.figma.com, official plugin typings). Context7 carried no Figma
product documentation at verification time; every verdict below was checked
directly against the sources listed. ⚠ claims must be rechecked before
relying on them — plans, layout behaviour, and APIs drift.

## Primary sources

**Help centre (help.figma.com):**

- Overview of variables, collections, and modes; Apply variables to designs
  (variable types, style binding, scopes)
- Modes for variables (targets, Auto inheritance)
- Extend a variable collection (extended collections)
- Compare Figma plans and features (mode limits per plan)
- Guide to auto layout; Use horizontal/vertical flows; Use grid flow
- Use auto layout with CSS Flexbox in mind (July 2026 layout version FAQ)
- Hide styles, components, and variables when publishing (dot-prefix hiding)
- Publish a library; Guide to branching (publish from main only)
- View a file's version history (Save to Version History title/description)
- Components collection: tips for component management (deprecation guidance)
- Migrate a library to using slots (hidden assets stop updating)
- Use expressions in prototypes; Multiple actions and conditionals
  (expressions are a prototyping feature)
- Create and apply text styles (supported/unsupported text-style properties)
- Component properties help (boolean visibility-only; slot descriptions)

**Plugin API (developers.figma.com + figma/plugin-typings):**

- Variable, VariableResolvedDataType, VariableScope, CodeSyntaxPlatform,
  setVariableCodeSyntax, Variable.scopes
- ComponentNode (`addComponentProperty`, `editComponentProperty`),
  ComponentPropertyDefinitions, ComponentPropertyOptions
- SlotSettings, SlotNode (`limitViolations`), nodes-layoutmode (GRID error)
- Working with component properties guide (keys, references, slotContentId)
- ExtendedVariableCollection; Plugin API updates (extended collections, slot
  descriptions, vertical Wrap)

## Date-stamped claims (⚠ recheck before relying)

| Claim                             | Snapshot (Dec 2026)                                                                                                                                                                                      |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mode limits per collection        | Professional 10, Organization 20, Enterprise "Unlimited modes with extended collections" (plans table). Extended collections add no modes/variables; REST API documents a 40-mode per-collection maximum |
| Extended collections availability | Enterprise (plans table / API update framing); help lists Enterprise/Government/Education with edit access                                                                                               |
| July 2026 layout version          | Default for new frames from July 2026; legacy switch-back supported until Jan 2027, then Update button only                                                                                              |
| Plugin API surface                | Six resolved variable types; `slotContentId` absent from published typings union despite guide usage                                                                                                     |

## Corrections log (source draft → published skill)

| Draft claim                                                                               | Verdict                                                     | Published wording                                                                                                                                                         |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Four value types"                                                                        | Partial — UI taxonomy outdated vs API                       | UI four classic types + API six resolved types; EASING/TIMING documented, excluded from check 2                                                                           |
| Boolean variables cover "conditional logic, expressions"                                  | Partial — prototyping-only                                  | Design mode: visibility + true/false variant mapping; expressions scoped to prototyping, near-miss trigger                                                                |
| `setVariableCodeSyntax('WEB', 'var(--…)')` renders CSS/Compose/SwiftUI                    | Confirmed, format not enforced                              | Signature confirmed; format explicitly not enforced — insert codebase string verbatim                                                                                     |
| "Scope every variable"                                                                    | Partial — overbroad                                         | Scope where supported (FLOAT/STRING/COLOR); picker-only, not API enforcement; `GAP`, no `SPACING` literal                                                                 |
| Mode limits "Professional 10 / Organization 20 / Enterprise unlimited"                    | Confirmed limits, partial mechanism                         | Limits date-stamped; extended-collection nuance + 40-mode REST note added                                                                                                 |
| Mode cascade page→section→frame→component                                                 | Confirmed, broader than stated                              | Auto-inheritance over Layers/Frames/Components/Sections/Groups/Pages; cascade retained as convention                                                                      |
| Grid has "independent row/column gaps"; Wrap on H/V                                       | Confirmed with gap nuance                                   | Row/column gaps in H/V flows exist only with Wrap on                                                                                                                      |
| July 2026 layout version behaviours                                                       | Confirmed                                                   | Kept, plus Jan 2027 cutoff and no-instance-override; "never mix" relabelled convention                                                                                    |
| `addComponentProperty` returns keys like `label#4:0`                                      | Confirmed with flags                                        | Kept; VARIANT unsuffixed exception + `slotContentId` typings gap noted                                                                                                    |
| `editComponentProperty` description "only on SLOT; set others in panel"                   | API restriction confirmed; panel claim unsupported          | Panel instruction deleted; non-SLOT intent documented in component description (check 6 softened)                                                                         |
| SlotSettings shape; `null` = unbounded                                                    | Confirmed; wording differs                                  | `null` = "not set" per docs (semantically no bound)                                                                                                                       |
| `SlotNode.limitViolations` union; violations don't throw                                  | Confirmed verbatim                                          | Kept as written                                                                                                                                                           |
| Slot GRID throws `cannotApplyGridToSlot`; "direct child" required                         | Partial — pathway-specific error; "direct child" overstated | All four error strings listed; constraint reworded to nested sublayer, never top-level, never inside another slot                                                         |
| Boolean properties control visibility only                                                | Confirmed                                                   | Kept                                                                                                                                                                      |
| Publish-twice `[DEPRECATED]` → `.Name`; `_` prefix same                                   | Partial                                                     | Dot-for-components confirmed; underscore documented for collections only; publish-twice + label marked convention; "stop receiving updates" sourced to migration guidance |
| Release gate needs "titled version" from merged branch                                    | Partial                                                     | Merge-first confirmed (publish from main only); publish dialog has description, no title — title lives in version history                                                 |
| Text/effect styles "built from variables" (blanket)                                       | Confirmed in large part                                     | Property-specific binding enumerated; text-style colour unsupported; numeric effect-style binding flagged partially documented                                            |
| Three tiers / never bind primitives / Auto Layout everywhere / file roles / refusal rules | Convention, not Figma enforcement                           | Each labelled convention in its reference file; strict scope limited to library files                                                                                     |

## Convention vs Figma-enforced (summary)

**Figma-enforced:** plan mode caps; Auto mode inheritance; Auto Layout flows,
Wrap availability, Grid non-wrapping, Hug/Fill/Fixed applicability; July 2026
layout behaviours and upgrade paths; publish-from-main only; dot-prefix
hiding; property-specific variable binding (incl. boolean = visibility in
Design mode, expressions = prototyping); API resolved types, code-syntax
platforms, scope types/literals, property-key behaviour, SLOT-only
descriptions, SlotSettings shape, `limitViolations` semantics, slot frame
errors.

**Convention (this skill):** three-tier token architecture and binding rules;
collection organization and naming; mode-application cascade advice;
"Auto Layout everywhere" and spacing-variable discipline for libraries; tier
/ layout-version mixing rules; composition decision usage beyond the API
facts; file-role write model; release-gate evidence beyond Figma's dialog;
publish-twice deprecation sequence and `[DEPRECATED]` label; refusal rules
and deviation-owner process.

## Maintenance

Official execution skills (`figma-use`, `figma-generate-library`) evolve
independently and remain the authority for mechanics. When they or the
primary sources above change behaviour covered here, update the affected
reference and append a row to the corrections log — never silently edit a
date-stamped claim.
