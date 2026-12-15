<!-- Implementation plan template — see references/plan.md. Delete this comment.
     Task paths must come from detection, never guesses. Dates only for
     committed milestones. -->
---
status: draft
date: {YYYY-MM-DD}
owner: {person or team — omit if unknown, never invent}
---

# {Feature name} implementation plan

## Objective

{The outcome, in terms of the linked spec/RFC: link it here.}

## Scope and non-scope

- In scope: {…}
- Non-scope: {plausible work deliberately excluded, and where it lives instead}

## Approach summary

{A few lines on the technical route. Sequence work here; do not
re-litigate design — link the spec/ADRs that decided it.}

## Phases and tasks

### Phase 1: {name}

Entry criteria: {what must be true to start}
Exit criteria: {the gate that proves the phase done}

- [ ] T001 {Imperative deliverable} — `{exact/repo-relative/path}`
- [ ] T002 [P] {Independent deliverable} — `{path}` (depends: T001)

### Phase 2: {name}

Entry criteria: {…}
Exit criteria: {…}

- [ ] T003 {Imperative deliverable} — `{path}`

## Dependencies and blockers

- {External wait or ordering constraint — what unblocks it}

## Risks

<!-- Full tier when release/data risk exists; otherwise replace with one
     line stating why risks/rollout do not apply. -->

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| {…} | {…} | {…} | {…} | {role, if known} |

## Rollout and rollback

{Rollout order and migration steps; the rollback trigger and procedure.
Write "Not applicable: {reason}" if there is no release/data risk.}

## Verification and definition of done

- {Gate per phase and for the whole plan — done means these ran}

## Progress

<!-- Append dated entries while status is active; never rewrite history. -->

- {YYYY-MM-DD}: {what changed}
