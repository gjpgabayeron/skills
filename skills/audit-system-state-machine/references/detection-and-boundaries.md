# Detection and boundaries reference

Workflow A (and Step 0) from `SKILL.md`. Use it to detect mode signals
(which only set the recommended option in the mandatory mode question),
find candidate state machines, classify their form, fix the audit boundary
and unit, and declare the source-of-truth hierarchy — all from file
evidence, before any reconstruction or judgement.

## Mode suggestion and selection (Step 0)

The mode is chosen by the user in the mandatory start prompt at the end of
Step 0 (four choices: A, B, C, C without document) — never inferred from
finding severity, report length, or an assumption that the user "probably
wants" edits. Request wording only preselects the recommended option. The
binding rules live in the Modes section of `SKILL.md`; this is the probe
table behind the recommendation:

| Signal in request / conversation                                              | Recommended option in the start prompt                                                                    |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| No mode wording, or ambiguous verbs ("handle the findings", "deal with it")   | **A — Audit-only** (read-only chat report); never preselect above A                                       |
| "audit and document", "…create/write/generate/save the audit report/document" | **B — Audit + Document** (automatic document)                                                             |
| A named document path anywhere in the request                                 | **B** (or C when fix is also requested) — naming a path recommends document mode                          |
| "audit and fix", "audit, document and fix"                                    | **C — Audit + Document + Fix** (document included as the loop record, created before any fix)             |
| Mode C wording plus explicit "no document" / "chat only"                      | **C without document** (chat authoritative; not a fourth mode)                                            |
| After a Mode A report in this conversation: "now create the document"         | Follow-up upgrade: document materialized from that report, without re-auditing (conditions in `SKILL.md`) |
| After a Mode A report in this conversation: "now fix them"                    | Follow-up upgrade to Mode C: document materialized first, then Workflow F (conditions in `SKILL.md`)      |

The user's answer fixes the mode for that audit run and is recorded in
Step 0; a new audit start re-asks. Non-interactive fallback (no answer
possible, declined, or "you pick"): Mode A stated explicitly, unless the
user's own wording explicitly requested B or C — see `SKILL.md`.

Commit signals (relevant in Mode C only, executed per
`fix-and-reaudit-loop.md`): record whether the request explicitly asks
for commits, whether repo docs/config prescribe a commit workflow, and
whether recent history shows a clear grouped-cycle pattern. Authorization
to execute per-cycle commits comes only from the request or that
established workflow — never from severity or convenience.

## Candidate forms

A state machine is any place where behaviour depends on a discrete set of
states and events move it between them, however it is represented:

| Form                      | Typical evidence                                                                     | Detection probes                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Explicit FSM / statechart | State-machine library calls, statechart configs, generated transition tables         | Library imports, machine config objects, `state`/`send`/`transition` call sites              |
| Enum/status-driven        | Status enum or string literals plus `switch`/`if` chains over current status         | Enum/type definitions, every assignment to the status field, branch bodies                   |
| Persisted lifecycle       | DB column (`status`, `phase`, …) with constraints, ORM lifecycle hooks               | Column definitions, CHECK/ENUM constraints, hook callbacks, migration-seeded values          |
| Flag-cluster implicit     | Combinations of booleans/nullables encoding phases (e.g. `paid && !shipped`)         | Boolean fields written together, compound conditions guarding transitions                    |
| Event-sourced / derived   | Current state computed by replaying an event log; status projected by a reducer      | Event stores, projection/reducer functions, replay code                                      |
| Spec/diagram only         | Design doc, UML/statechart diagram, or issue describing states with no matching code | Doc artefacts with no code counterpart — audit internal consistency only, labelled spec-only |

Record the form per candidate; mixed forms are common (enum in code,
lifecycle column in the DB, flags in the UI) and the seams between them
are prime audit territory. Also note timers, queues, cron jobs, webhooks,
and human/admin actions that can fire events — they are transition
sources even when no code path names them as such.

## Inventory record

One record per candidate machine, built from evidence only:

- **Name** as used in the codebase (or the closest artefact name).
- **Form** (table above) and where the definition lives.
- **States** with the evidence pointer for each (definition, DB
  constraint, spec line).
- **Events/inputs** that can reach it, including external and timed ones.
- **Writers** — every assignment/transition site, with file:line. Missing
  a writer is the most common detection failure; search by state names,
  by the status field, and by event names.
- **Readers** — gates that branch on the current state.
- **Persistence** — where state lives between requests/processes, and
  what happens on restart mid-lifecycle.
- **Tests present** — files that exercise states or transitions, if any.
- **Certainty** — confirmed from code, or inferred from docs/names only.
- **Mode and commit signals** — user-selected mode and any override, named
  document path, and (Mode C) git-repo presence, commit-wording in the
  request, repo commit-convention evidence, and any recent grouped-cycle
  commit pattern observed.

List searched scope explicitly (directories, modules, artefact types) and
not-searched scope (skipped generated code, third-party internals,
unreadable areas) — the report's limitations section consumes both.

## Boundary tracing

The boundary is the set of files/modules whose behaviour the audit's
claims cover. Trace it from the audit unit outward:

1. **In:** every producer of events into the machine (handlers, jobs,
   webhooks, timers, operators) and every writer of its state.
2. **State:** the definition, its persistence, and any mirror of state in
   another store, cache, or client.
3. **Out:** every consumer of emitted events/side effects and every
   reader branching on state.
4. **Out of scope:** neighbouring machines and modules that merely
   reference the unit's states read-only, unless an interaction finding
   (Workflow C) needs them in cross-machine interactions.

State the boundary in the report as included / excluded / dependency
surfaces. A status field written by two unrelated subsystems is a
boundary problem to surface in a decision point, not to absorb silently.

## Unit rule

- The user named a machine or subsystem → that is the unit. If the name
  resolves to several machines, apply the coupling test below.
- No name given → inventory candidates, then ask the user to choose,
  presenting the inventory with forms. Do not default to a whole-repo
  sweep.
- **Tightly coupled** (audit together, coupling stated): machines around
  one aggregate lifecycle sharing a persistence invariant, or chained by
  events where one machine's transition is another's trigger and ordering
  between them is load-bearing. Everything else is separate runs.

Cross-machine links (emitted/consumed events, ordering assumptions,
shared fields) are recorded during tracing and reported in their own
section whichever unit was chosen.

## Source-of-truth hierarchy

Fix this hierarchy at detection time and state it in the report; every
claim's confidence derives from it:

1. **User-supplied spec/model/diagram** for this run — treated as intent;
   code deviating from it is a finding class of its own.
2. **Project docs** — subsystem specs, ADRs, runbooks, state diagrams in
   the repo that describe intended behaviour.
3. **Tests** — assertions about transitions encode intent, but a test can
   also encode a bug; treat test-vs-code agreement as weak intent
   evidence, test-vs-spec conflict in favour of the spec.
4. **Code patterns** — naming, redundancy across writers, DB constraints.
   Weakest rung: behaviour inferred from code alone is always labelled
   _inferred_.

Rules:

- A higher rung beats a lower one; report the conflict and which rung
  lost — never silently pick the convenient interpretation.
- Spec-only machines (rung 1–2, no code) get an internal-consistency
  audit (reachability, completeness) labelled spec-only, with no
  code-conformance claims.
- Intent that no rung supplies is _inferred_ at best: mark the element,
  its basis, and every finding that depends on it.

## Done checklist

- [ ] Mode chosen by the user in the mandatory start prompt (A/B/C, or C
      without document), or the recorded non-interactive fallback; any
      named path stated, and, in Mode C, commit signals stated from
      request/repo evidence.
- [ ] Inventory table complete (machine, form, evidence, writers,
      persistence, tests, certainty).
- [ ] Boundary stated: included, excluded, dependency surfaces;
      searched/not-searched lists written down for the report.
- [ ] Audit unit chosen by the unit rule, with its reason.
- [ ] Cross-machine links recorded.
- [ ] Truth hierarchy fixed and reproducible from the report header.
