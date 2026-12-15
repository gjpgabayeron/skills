# Reconstruction reference

Workflow B from `SKILL.md`. Turn the Workflow-A inventory into an
evidence-backed machine record, then emit the two reconstruction
artefacts every audit carries: a Mermaid `stateDiagram-v2` and a
long-form transition table. The catalogue (`check-catalogue.md`) audits
this reconstruction; the report presents it. When diagram and table
disagree, the table is authoritative and the disagreement is fixed before
auditing — never audited around.

## Machine record

One record per machine in the audit unit. Every element carries an
evidence pointer (file:line, spec line, or "inferred — basis") and a
certainty (`confirmed` | `inferred` | `uncertain`):

| Field               | Contents                                                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| States              | All declared states, plus any value observed at runtime surface (DB, logs, API) that the declaration omits                               |
| Initial state       | The start state, and how a machine instance is created                                                                                   |
| Terminal states     | States intended to have no outgoing transitions (intent evidence required — a state with no outgoing code is not automatically terminal) |
| Events              | Every input that can cause a transition, including timers, retries, webhooks, operator actions                                           |
| Guards              | Conditions gating a transition, with evidence per guard                                                                                  |
| Actions             | Side effects fired on transition, in order, with idempotency notes                                                                       |
| Transitions         | `(state, event, guard?) → next state` rows; see table encoding below                                                                     |
| Rejection behaviour | What observably happens on an unhandled event per state: explicit rejection, silent ignore, error, crash                                 |
| Persistence         | Representation, constraints, versioning, rehydration path, old-value handling                                                            |
| Certainty log       | Every element not `confirmed`, with its basis                                                                                            |

## Transition table encoding

Long-form: one row per transition, so evidence and certainty attach per
row. Include explicit rows for rejection/no-op behaviour where the code
shows it — completeness in Workflow C is judged over state×event pairs,
and an unlisted pair is an unaudited pair, not an implied rejection.

| #   | State | Event | Guard | Action / side effects | Next state (or rejection) | Evidence    | Certainty |
| --- | ----- | ----- | ----- | --------------------- | ------------------------- | ----------- | --------- |
| 1   | …     | …     | …     | …                     | …                         | `path:line` | confirmed |

Conventions:

- Number rows consecutively per machine; the report's findings cite rows
  by number where useful.
- Multi-target behaviour (same state+event, different next state by
  guard) is one row per guard outcome — overlapping guards are a
  Workflow-C determinism check, recorded here as observed.
- Transitions driven outside the main code path (DB trigger, ORM hook,
  queue consumer, cron, manual admin action) get rows like any other,
  with their evidence pointer; a transition nobody can point at does not
  enter the table as `confirmed`.
- Rows for pairs the code simply does not handle are **not** invented
  here. Workflow C accounts for every state×event pair; the account may
  conclude "unhandled — silently ignored at `path:line`", which is a
  finding input, not a reconstruction row.

## Diagram encoding

Mermaid `stateDiagram-v2`, one diagram per machine:

````md
```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Submitted: submit
    Submitted --> Approved: approve [guard: amount <= limit] / notify
    Submitted --> Rejected: reject / notify
    Approved --> [*]
```
````

- Label transitions `event [guard] / action` in that order; omit absent
  parts rather than writing `none`.
- Mark inferred or uncertain transitions in the label itself, e.g.
  `pay (inferred)` — Mermaid stateDiagram transitions have no dashed
  style, so the label plus the table's Certainty column carry the
  marking. Add a one-line legend under each diagram when any marking is
  used.
- Initial state via `[*] -->`; terminal states via `-->` `[*]` only when
  intent evidence (hierarchy rung 1–3) supports terminality, or when the
  table shows no outgoing rows and the catalogue records the dead-end
  question explicitly.
- Very large machines: the diagram may be dense; keep it complete —
  dropping states to fit the page falsifies the reconstruction. Note in
  the report that the table is authoritative for reading order.

## Writer reconciliation

Before auditing, check the reconstruction against **every** writer from
the Workflow-A inventory:

1. Each writer maps to table rows (or is listed as unmapped with its
   evidence) — a writer with no row means reconstruction missed a
   transition source: branches, hooks, triggers, scheduled jobs,
   consumers of emitted events, retry paths, repair/admin tooling.
2. Each state in the table has a definition source (enum, constraint,
   spec). A state appearing only in writers or only in readers is a
   reconstruction anomaly to carry into Workflow C (undeclared state or
   dead declaration).
3. Reader gates that assume a transition exists (e.g. UI enabled only in
   state X, where no transition reaches X) are recorded as
   reconstruction notes for the reachability check, not resolved here.

## Certainty discipline

- `confirmed`: a code/spec evidence pointer backs the element directly.
- `inferred`: no direct pointer; basis stated (naming, symmetry across
  writers, doc prose), per the hierarchy in `detection-and-boundaries.md`.
- `uncertain`: evidence conflicts or is partial (e.g. two writers
  disagree, generated code unread). Uncertain elements still enter the
  reconstruction — labelled — because Workflow C must account for them;
  findings depending on them inherit the lower confidence.

## Done checklist

- [ ] Machine record complete per machine, certainty per element.
- [ ] Diagram and table emitted, mutually consistent, marking legend
      present where needed.
- [ ] Every Workflow-A writer reconciled to rows or listed unmapped.
- [ ] Uncertainties enumerated for the report's limitations section.
