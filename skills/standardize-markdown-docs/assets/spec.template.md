<!-- Spec template — see references/spec.md. Delete this comment.
     Lightweight tier: delete the sections marked FULL. Full tier: keep all,
     delete any that earn nothing. Fill or explicitly mark every placeholder. -->
---
status: draft
date: {YYYY-MM-DD}
owner: {person or team — omit if unknown, never invent}
---

# {Feature name} specification

> The key words MUST, MUST NOT, REQUIRED, SHALL, SHOULD, SHOULD NOT,
> RECOMMENDED, MAY, and OPTIONAL in this document are to be interpreted as
> described in RFC 2119.

## Context and scope

{The problem, the users/actors, and where this feature sits. Link the
governing RFC/ADRs.}

## Out of scope

- {Plausible work deliberately excluded}

<!-- FULL TIER ONLY — delete for lightweight -->
## User stories

### P1: {story title}

As a {actor}, I want {capability}, so that {outcome}.

### P2: {story title}

As a {actor}, I want {capability}, so that {outcome}.

## Acceptance scenarios

### Scenario: {name} (covers FR-001)

- Given {context}
- When {event}
- Then {observable outcome}

### Scenario outline: {parameterized case} (covers FR-00X)

- Given {context}
- When {event with ⟨placeholder⟩}
- Then {outcome}

| ⟨placeholder⟩ | ⟨expected outcome⟩ |
|---|---|
| … | … |

## Functional requirements

- FR-001: The system MUST {single testable obligation}.
- FR-002: When {trigger}, the system MUST {obligation}.
- FR-003: If {undesired condition}, the system MUST {obligation}.

Unresolved: NEEDS CLARIFICATION — {question} (also listed below).

## Edge cases

- {Empty/zero input, duplicates, timeouts, unauthorized actor, dependency
  failure — as applicable}

## Success criteria

- SC-001: {Measurable outcome, population, and how it is measured}

<!-- FULL TIER ONLY — delete for lightweight -->
## Key entities

- {Entity}: {fields/relationships this spec shapes}

<!-- FULL TIER ONLY — delete for lightweight -->
## Assumptions and dependencies

- {Given contract, existing behaviour, or external dependency}

## Unresolved questions

- NEEDS CLARIFICATION: {question — or "None"}

<!-- FULL TIER ONLY — delete for lightweight -->
## Traceability

| Story | Requirements | Scenarios | Success criteria |
|---|---|---|---|
| P1 | FR-001, FR-002 | {Scenario name} | SC-001 |
