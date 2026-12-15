---
name: audit-system-state-machine
description: 'Audit the state machines of a named system or subsystem in a codebase: detect explicit and implicit machines (FSM/statechart code, status or enum fields, persisted lifecycles, flag clusters), reconstruct each as a Mermaid stateDiagram-v2 plus transition table, and audit structural, semantic, and verification layers with severity-graded, evidence-backed findings. Use when asked to audit, review, or analyze one named machine state handling or lifecycle logic within a subsystem, or to find implicit state machines in a named subsystem. Read-only: findings only, no code changes. Do not use to design or implement a new state machine, fix one known transition bug, run formal/TLA+ verification, or review code unrelated to state behavior.'
license: MIT
---

# Audit System State Machines

Audit the state machine of one named machine within a named system or
subsystem: discover explicit and implicit state behaviour, reconstruct the
machine from evidence (diagram plus transition table), and audit it in
three layers — structural, semantic/safety, and verification — producing
severity-graded, evidence-backed findings. This skill diagnoses; it never
edits target code, designs a replacement machine, or runs formal proof
(see Refusal and deferral).

It complements whole-codebase state-machine sweeps and formal-verification
skills rather than replacing them: the unit here is one named machine (or
tightly-coupled machines around one aggregate lifecycle) inside a named
system/subsystem, reconstructed mandatorily, with transition-level test
coverage as a first-class layer.

## Precedence (highest first)

1. The user's explicit instruction in this conversation.
2. Project standards already in the repo: `AGENTS.md`/conventions docs,
   subsystem specs or state-machine docs, test/lint commands the repo
   defines, doc placement/status conventions (Stage 2 only).
3. Patterns observable in the repo (existing status vocabularies, other
   audits, test layout).
4. This skill's defaults in `references/` (suggested only where 1–3 are
   silent).
5. Community conventions — labelled as such, never presented as official.

**Operating rules.** The audit changes no target code. Every finding
carries evidence (file:line, spec line, or cited command output); a claim
without evidence is dropped, not softened into a finding. Never invent
intended behaviour, owners, dates, file paths, or boundaries — infer
openly, label it _inferred_, or mark it NOT-VERIFIABLE. Run only
repo-defined read-only commands as evidence (tests, linters); never claim
a command passed that was not run, with its exact result. Local project
conventions win over this skill's defaults wherever they exist.

## Step 0 — Detect before auditing (always)

| Signal               | File / probe                                                                                                                                              | What it decides                                             |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Request shape        | Wording: "audit/review the state machine of X", "find implicit state machines in Y", "check lifecycle logic"                                              | Audit intent vs. design/implement/fix deferrals             |
| Named target         | The machine, subsystem, path, or entry point the user named (or its absence)                                                                              | Audit unit; whether discovery + a choice question is needed |
| Candidate machines   | FSM/statechart libraries or configs; enums/status fields plus transition branches; persisted lifecycle columns; boolean/flag clusters; spec/diagram files | Machine inventory and form per machine (Workflow A)         |
| Boundary evidence    | Writers/readers of status fields, event producers/consumers, routes/handlers, ORM hooks, DB constraints/triggers                                          | Provisional boundary, cross-machine links, searched scope   |
| Source of truth      | Supplied spec/model/diagram; subsystem docs; test suites; code patterns                                                                                   | Hierarchy rung per claim; inferred vs. confirmed intent     |
| Verification surface | Repo-defined test/lint scripts, coverage config, logging of transitions                                                                                   | Evidence commands available; verification-layer inputs      |
| Doc conventions      | `docs/audits/`, `docs/reports/`, existing audit reports, doc status vocabulary (Stage 2 only)                                                             | Stage-2 placement, filename, frontmatter                    |
| Neighbour deferrals  | Greenfield design ask; one known-broken transition; TLA+/formal request; general review                                                                   | Stop and defer per Refusal and deferral                     |

_Done when:_ the named target (or its absence), candidate machines with
forms, a provisional boundary, the source-of-truth hierarchy, and the
evidence commands already decided by repo files are stated from file
evidence, with open ambiguities listed for the decision points below. No
decision the repo already answers gets re-asked.

## Decision points — detect or ask, never silently assume

- No machine found in scope → report the searched scope and stop-and-ask
  for a named entry point or broader scope; never invent a machine.
- Several uncoupled machines and no user choice → inventory them and ask
  which one (Workflow A unit rule); tightly-coupled machines around one
  aggregate lifecycle may proceed together with the coupling stated.
- Boundary genuinely ambiguous (shared status field mutated by unrelated
  subsystems) → stop and ask; auditing the wrong boundary is worse than
  asking.
- Intent not resolvable from spec/docs/tests/code patterns → proceed with
  the behaviour labelled _inferred_ everywhere it is used; never present
  inferred intent as confirmed.
- Evidence inaccessible (no tests runnable, part of the subsystem
  unreadable, generated/third-party code at the core) → proceed, marking
  affected checks NOT-VERIFIABLE; refusal is only for the wrong-scope
  cases above, not for missing evidence.
- User asks mid-audit for a fix, a redesign, or formal proof → finish or
  pause the audit report, then defer that part explicitly; fixes are a
  separate instruction, never bundled into an audit run.
- Stage-2 path already exists → stop and ask (different date/path);
  never overwrite an earlier audit snapshot.

## Workflows

### A. Detect and bound

1. Load `references/detection-and-boundaries.md`. Inventory candidate
   machines and classify each by form (explicit FSM/statechart,
   enum/status-driven, persisted lifecycle, flag-cluster implicit,
   spec-only).
2. Trace the provisional boundary: state writers/readers, inbound events,
   outbound effects, persistence, external dependencies, excluded
   neighbours. Record cross-machine event links.
3. Apply the unit rule: the user's named machine is the unit; otherwise
   ask, unless candidates are tightly coupled around one aggregate
   lifecycle (coupling stated either way).
4. Fix the source-of-truth hierarchy for this run from Step 0 evidence
   and state it for the report.

_Done when:_ an inventory table (machine, form, evidence pointers,
persistence, tests present?) exists; the boundary lists included,
excluded, and dependency surfaces plus searched/not-searched scope; the
audit unit and its reason are stated; the truth hierarchy is fixed.

### B. Reconstruct the machine(s)

1. Load `references/reconstruction.md`. Build one machine record per
   machine in the unit: states, initial state, terminal states, events,
   guards, actions/side effects, rejection behaviour, persistence
   mapping, evidence pointer and certainty per element.
2. Emit the reconstruction: a Mermaid `stateDiagram-v2` and a long-form
   transition table (one row per transition, plus explicit
   rejection/no-op rows where observed), inferred or uncertain elements
   marked in both.
3. Reconcile the diagram against every writer found in Workflow A —
   branches, hooks, triggers, queues, timers, retries, admin/manual
   paths. Disagreements are reconstruction findings-in-waiting, recorded
   with evidence, not silently resolved.

_Done when:_ every state and event in the inventory appears in the
diagram and table (or is listed as inferred/missing with its evidence
gap); diagram and table agree; uncertainties are enumerated.

### C. Audit the three layers

1. Load `references/check-catalogue.md` and
   `references/reporting-and-handoff.md`. Work the reconstructed graph,
   not the raw code linearly.
2. **Structural:** reachability of every state/transition, state×event
   completeness (each pair transition / deliberate rejection / deliberate
   no-op / evidenced-impossible), determinism, dead ends, terminal-state
   correctness, undeclared states.
3. **Semantic/safety:** guard correctness against intent, invalid-event
   behaviour, exactly-once/idempotent effects under duplicates and
   retries, atomicity/concurrency, persistence and rehydration
   (including crash windows and old-state migrations), per-transition
   invariant preservation, timer/callback behaviour after terminal
   states, compensation on partial failure.
4. **Verification:** map existing tests to states/transitions/guards/
   rejections; run repo-defined read-only test/lint commands when they
   add evidence, citing exact command and result; check transition
   observability (logged old→new state, event, actor).
5. Record findings with stable IDs (`SM-001`…, assigned in presentation
   order), severity, confidence, evidence, affected states/events,
   impact, recommendation. Assign each layer its verdict
   (`PASS | FAIL | NOT-VERIFIABLE`, precedence FAIL >
   NOT-VERIFIABLE > PASS) and the overall rollup per
   `references/reporting-and-handoff.md`.

_Done when:_ every catalogue check is reported for its layer (pass,
finding, or NOT-VERIFIABLE with reason); no finding lacks evidence;
commands actually run are cited exactly and unrun ones are not claimed.

### D. Present the comprehensive report (Stage 1, always)

1. Present the full audit in chat using the fixed skeleton
   (`assets/audit-report.template.md` adapted to chat): overall result
   and counts up top, scope and method (boundary, truth hierarchy,
   evidence commands, searched/not-searched), reconstructed machine(s),
   layer verdicts, findings grouped by layer and severity, cross-machine
   interactions, coverage and limitations.
2. Edit no target code in this stage. The chat report is complete and
   authoritative on its own; Stage 2 never changes its facts.

_Done when:_ every skeleton section is present or explicitly marked
none/N/A with reason; finding IDs, severities, diagram, and table are all
in the presented report.

### E. Generate the audit document (Stage 2, on confirmation)

1. Propose the document path (detected convention, else the default in
   `references/reporting-and-handoff.md`) and write only after user
   confirmation — unless the user already requested a document up front.
2. Inventory the Stage-1 report (IDs, severities, diagram, table,
   findings, dates, caveats). If `standardize-markdown-docs` is available,
   follow it as Generate-with-preservation for a research/audit report
   under its universal rules only; otherwise apply
   `assets/audit-report.template.md` by hand under the same mechanics.
   Preserve substance verbatim; map sections before moving anything;
   drop nothing silently.
3. Verify preservation (key-term search over IDs, state/event names,
   severity counts) and, when the companion ran, its document-format
   checklist as a format gate only — never re-grade the machine findings
   with it.

_Done when:_ the file exists at the confirmed path (no overwrite of an
earlier snapshot), every inventoried item is present, placeholders are
filled or honestly marked, and the user is told the path plus which
generation route (companion or fallback) and checks actually ran.

## Reference load map

| Task                                                                                          | Load                                     |
| --------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Candidate forms, inventory, boundary tracing, unit choice, source-of-truth hierarchy          | `references/detection-and-boundaries.md` |
| Machine record, diagram/table encoding, inferred-transition marking, writer reconciliation    | `references/reconstruction.md`           |
| Structural / semantic-safety / verification check catalogue                                   | `references/check-catalogue.md`          |
| Report shape, finding record, severity + rollup, Stage-2 handoff, status/location/frontmatter | `references/reporting-and-handoff.md`    |

## Assets (adapt after detection — never copy blind)

| Asset                             | Use when                                                                                                          |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `assets/audit-report.template.md` | Stage-1 skeleton and Stage-2 document source; delete guidance comments, fill or explicitly mark every placeholder |

## Examples

Trigger prompts (this skill should load):

- "Audit the state machine of the order subsystem — is the lifecycle
  sound?" → named subsystem, audit intent.
- "Find the implicit state machines in billing and check their
  transitions." → discovery within a named subsystem.
- "Review state handling in the payment lifecycle for dead ends and
  untested transitions." → state-handling audit with named layers.

Near-miss prompts (this skill should **not** load):

- "Design a checkout state machine for our new app." → greenfield design;
  this skill audits an existing machine.
- "Fix the bug where orders get stuck in PAID." → single-transition
  debugging; fixes are a separate instruction.
- "Formal-verify this protocol's TLA+ spec and check the invariants." →
  formal verification is a different method and toolset.
- "Add an APPROVED state to the order enum and implement its transitions."
  → implementation, not audit.

## Refusal and deferral

Stop and ask, or defer, when:

- Detection finds no state machine in scope, the boundary is genuinely
  ambiguous, or several uncoupled machines await the user's choice →
  state what was searched/detected, then the cheapest next action (a
  named entry point, a choice, a narrower boundary).
- The request is greenfield design, implementation, a single-transition
  fix, or formal/TLA+ verification → state the boundary, offer the audit
  part this skill owns (if any), and hand the rest off explicitly.
- Intended behaviour would have to be invented to proceed → label it
  _inferred_ with its basis, or mark the affected checks NOT-VERIFIABLE;
  never fabricate a spec, a transition, an owner, or a date.
- Stage 2 would overwrite an existing audit document → stop and ask for
  a different path/date.

Missing evidence alone is not a refusal: proceed with NOT-VERIFIABLE
labels and a limitations section.

**Deferral shape:** state what was detected and what is missing, then the
cheapest next action.

> "Detected: no state behaviour in `src/reporting/` — status fields there
> are read-only projections of `orders.status`. Next: name the owning
> machine (e.g. the order lifecycle in `src/orders/`) or widen the scope,
> and I will audit that boundary."
