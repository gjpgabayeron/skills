# Spec reference

A spec is the verifiable contract for a piece of work: what the system must
do, stated so a reviewer can test whether it does it. Shape follows GitHub
Spec-Kit's feature spec, disciplined by ISO/IEC/IEEE 29148 requirement
attributes (uniquely identifiable, unambiguous, verifiable, traceable) —
without adopting either's mandated directory layout or workflow gates.

## Tiers

| Section                                   | Lightweight (~1 page) | Full                  |
| ----------------------------------------- | --------------------- | --------------------- |
| Context and scope                         | ✓                     | ✓                     |
| Out of scope                              | ✓ (one line suffices) | ✓                     |
| User stories (prioritized P1/P2/P3)       | —                     | ✓                     |
| Acceptance scenarios (`Given/When/Then`)  | ✓                     | ✓                     |
| Functional requirements (`FR-###`)        | ✓                     | ✓                     |
| Edge cases                                | ✓                     | ✓                     |
| Success criteria (`SC-###`)               | ✓                     | ✓                     |
| Key entities / data                       | —                     | ✓ when data is shaped |
| Assumptions and dependencies              | —                     | ✓                     |
| Traceability (story → FR → scenario → SC) | —                     | ✓                     |

Lightweight is for bugfixes and small, reversible changes. Escalate on the
`SKILL.md` Step 0 triggers, not on document length.

## Requirements (`FR-###`)

- Numbered per document: `FR-001`, `FR-002`, … IDs are stable within the
  doc; renumbering an accepted spec's FRs breaks traceability — supersede
  or amend visibly instead.
- Normative `MUST` per the keyword regime in `universal-rules.md`; each
  FR is one testable obligation. If a sentence cannot be tested, it is not
  yet a requirement — rewrite or move it to prose context.
- EARS phrasing guide (adapted to `MUST`, never `shall`):

  | Pattern            | Form                                              |
  | ------------------ | ------------------------------------------------- |
  | Ubiquitous         | "The system MUST …"                               |
  | Event-driven       | "When ⟨trigger⟩, the system MUST …"               |
  | State-driven       | "While ⟨state⟩, the system MUST …"                |
  | Optional feature   | "Where ⟨feature flag/context⟩, the system MUST …" |
  | Unwanted behaviour | "If ⟨undesired condition⟩, the system MUST …"     |

  EARS fits behavioural requirements. Constraints and measurable quality
  levels are stated as `MUST` with the metric ("MUST respond within
  200 ms at p95 under ⟨load⟩") or as `SC-###` criteria — not forced into
  clause patterns.

- Ambiguity is marked, never papered over: inline
  `NEEDS CLARIFICATION: <question>` plus an entry under Unresolved
  questions. Never invent the answer to make the template look complete.

## Acceptance scenarios

`Given` (context) / `When` (event) / `Then` (observable outcome), ~3–5
steps each, concrete enough to become a test. Parameterized cases use a
`Scenario Outline` with an `Examples` table. Every `FR-###` should be
exercised by at least one scenario; every scenario should name the FR it
covers (full tier: the traceability table makes this auditable).

Edge cases are first-class: empty/zero inputs, duplicates, timeouts,
unauthorized actors, and the failure mode of each external dependency the
spec introduces.

## Success criteria (`SC-###`)

Measurable, technology-agnostic where the spec allows ("a user can
complete checkout in under 2 minutes"), technology-bound only where a
constraint genuinely binds ("records retain the partner API's 200 ms
contract"). Vague criteria ("fast", "secure", "user-friendly") are audit
failures — attach the metric, the population, and the measurement method,
or move the claim to context prose where it carries no normative weight.

## Stories, entities, assumptions (full tier)

User stories are prioritized (`P1` must-have for the release, `P2`,
`P3`), independently testable, and sized to acceptance scenarios — a story
spanning three FR groups is three stories. Key entities name the data the
spec shapes (fields and relationships at the level the requirements touch,
not a full schema). Assumptions state what the spec takes as given —
external contracts, existing behaviour — so a violated assumption is a
visible spec change, not a silent one.

## Status

`draft` → `in-review` → `accepted` (baseline; material change is recorded,
see `universal-rules.md`) → `implemented` when delivered, or
`superseded`/`deprecated` when replaced. An `implemented` spec is a
historical record: do not edit it to match later behaviour — supersede it.
