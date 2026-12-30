---
name: audit-system-state-machine
description: 'Audit the state machines of a named system or subsystem in a codebase: detect explicit and implicit machines (FSM/statechart code, status or enum fields, persisted lifecycles, flag clusters), reconstruct each as a Mermaid stateDiagram-v2 plus transition table, and audit structural, semantic, and verification layers with severity-graded, evidence-backed findings. Use when asked to audit, review, or analyze one named machine state handling or lifecycle logic within a subsystem, or to find implicit state machines in a named subsystem. At every audit start, before auditing, the user chooses the mode: A audit-only read-only chat report (recommended when no mode is implied), B audit + document, or C audit + document + fix confirmed findings in a re-audit loop to SOUND (optionally with the document suppressed). Do not use to design or implement a new state machine, fix one known transition bug standalone, run formal/TLA+ verification, or review code unrelated to state behavior.'
license: MIT
---

# Audit System State Machines

Audit the state machine of one named machine within a named system or
subsystem: discover explicit and implicit state behaviour, reconstruct the
machine from evidence (diagram plus transition table), and audit it in
three layers — structural, semantic/safety, and verification — producing
severity-graded, evidence-backed findings. At every audit start, before
auditing, the user chooses the mode: Mode A only diagnoses in a chat
report and edits no target code, Mode B also writes the audit document,
and Mode C fixes confirmed findings through a re-audit loop to SOUND (see
Modes). It never designs a replacement machine or runs formal proof (see
Refusal and deferral).

It complements whole-codebase state-machine sweeps and formal-verification
skills rather than replacing them: the unit here is one named machine (or
tightly-coupled machines around one aggregate lifecycle) inside a named
system/subsystem, reconstructed mandatorily, with transition-level test
coverage as a first-class layer.

## Precedence (highest first)

1. The user's explicit instruction in this conversation.
2. Project standards already in the repo: `AGENTS.md`/conventions docs,
   subsystem specs or state-machine docs, test/lint commands the repo
   defines, doc placement/status conventions, and target-repo commit
   conventions (Modes B/C only).
3. Patterns observable in the repo (existing status vocabularies, other
   audits, test layout).
4. This skill's defaults in `references/` (suggested only where 1–3 are
   silent).
5. Community conventions — labelled as such, never presented as official.

**Operating rules.** Mode A changes no target code; Modes B/C write only
what the user-selected mode authorizes (audit document, then confirmed
fixes).
Every finding
carries evidence (file:line, spec line, or cited command output); a claim
without evidence is dropped, not softened into a finding. Never invent
intended behaviour, owners, dates, file paths, or boundaries — infer
openly, label it _inferred_, or mark it NOT-VERIFIABLE. Run only
repo-defined test/lint commands as evidence or Mode C verification; never claim
a command passed that was not run, with its exact result. Local project
conventions win over this skill's defaults wherever they exist.

## Step 0 — Detect before auditing (always)

| Signal               | File / probe                                                                                                                                                                                                                               | What it decides                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Request shape        | Wording: "audit/review the state machine of X", "find implicit state machines in Y", "check lifecycle logic"                                                                                                                               | Audit intent and mode vs. design/implement/standalone-fix deferrals                          |
| Mode signals         | Wording sets only the recommended option in the mandatory mode question: none (→ recommend A), "audit and document…" (→ recommend B), "audit and fix…" or "audit, document and fix…" (→ recommend C); same-conversation follow-up upgrades | The user's mode choice (A/B/C, C without document), named document path, authorization scope |
| Named target         | The machine, subsystem, path, or entry point the user named (or its absence)                                                                                                                                                               | Audit unit; whether discovery + a choice question is needed                                  |
| Candidate machines   | FSM/statechart libraries or configs; enums/status fields plus transition branches; persisted lifecycle columns; boolean/flag clusters; spec/diagram files                                                                                  | Machine inventory and form per machine (Workflow A)                                          |
| Boundary evidence    | Writers/readers of status fields, event producers/consumers, routes/handlers, ORM hooks, DB constraints/triggers                                                                                                                           | Provisional boundary, cross-machine links, searched scope                                    |
| Source of truth      | Supplied spec/model/diagram; subsystem docs; test suites; code patterns                                                                                                                                                                    | Hierarchy rung per claim; inferred vs. confirmed intent                                      |
| Verification surface | Repo-defined test/lint scripts, coverage config, logging of transitions                                                                                                                                                                    | Evidence commands available; verification inputs; Mode C pre-fix baseline                    |
| Doc conventions      | `docs/audits/`, `docs/reports/`, existing audit reports, doc status vocabulary; target-repo commit conventions (Mode C)                                                                                                                    | Document placement, filename, frontmatter; per-cycle commit grouping                         |
| Neighbour deferrals  | Greenfield design ask; one known-broken transition; TLA+/formal request; general review                                                                                                                                                    | Stop and defer per Refusal and deferral                                                      |

_Done when:_ the mode signals from wording are noted (they only preselect
the recommended option), the named target (or its absence), candidate
machines with forms, a provisional boundary, the source-of-truth hierarchy,
and the evidence commands already decided by repo files are stated from
file evidence, with open ambiguities listed for the decision points below.
No decision the repo already answers gets re-asked. The mode question below
then fixes the selected mode before any workflow runs.

## Mandatory mode question — ask at every audit start

At the end of Step 0, once the request is confirmed in scope (not a
near-miss deferral), ask the user to choose the mode **before any Workflow
A–F step**, at every audit start — even when the request wording already
states a mode. Use the environment's interactive question mechanism when
available (choices as selectable options), otherwise a plain numbered
question in chat, and wait for the answer before auditing.

Offer four choices:

| Choice                         | Meaning                                                                                                                                 |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| **A — Audit-only**             | Read-only comprehensive chat report. No document, no edits. Recommended when no mode is implied.                                        |
| **B — Audit + Document**       | Audit plus the audit document created automatically; document authoritative, chat gets a completion summary only.                       |
| **C — Audit + Document + Fix** | Mode B, then fix confirmed findings in audit→fix→reaudit cycles until SOUND or a stop exit.                                             |
| **C without document**         | Mode C loop with the document step suppressed (an override of C, not a fourth mode); chat carries the full report plus cycle summaries. |

Request wording only sets the recommended option: no mode wording or
ambiguous verbs → A; "audit and document" or a named document path → B
(C when fix is also requested); "audit and fix" or "audit, document and
fix" → C; C wording plus "no document"/"chat only" → C without document.
Finding severity and "probably wants edits" never raise the recommendation.

Record the selected mode (and any no-document override or named path) in
Step 0 and state it in the report scope; never silently assume or upgrade
it.

- **Non-interactive fallback.** If no answer is possible (subagent or
  scripted run), the user declines to choose, or says "you pick", use
  Mode A and state it explicitly — unless the user's own wording
  explicitly requested B or C (or C without document), in which case use
  that stated mode. Never block an audit indefinitely on the question.
- **Scope of the question.** Ask for every in-scope audit start. Requests
  that are out-of-scope near-misses (greenfield design, a standalone
  single-transition fix, formal/TLA+ verification) are deferred first and
  never trigger the mode question.
- **New start, new question.** The selection governs that audit run;
  a new audit start (a new target, or a new session) re-asks. Explicit
  same-conversation follow-up upgrades still work (see Modes).

## Modes — chosen by the user at the start prompt, stated in every report

One skill, three modes plus the C-without-document override. The mode is
chosen by the user in the mandatory start prompt in Step 0, stated in the
report scope, and never silently assumed or upgraded.

| Mode                              | Suggested by request wording (only preselects the recommendation)                                       | Behaviour                                                                                                                                              |
| --------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **A — Audit-only**                | No mode wording, or ambiguous verbs                                                                     | Workflows A–D. Read-only comprehensive chat report. No document, no edits.                                                                             |
| **B — Audit + Document**          | "audit and document", "…create/write/generate/save the audit report/document", or a named document path | Mode A + Workflow E automatically, with no confirmation round-trip. Document is authoritative; chat gets a completion summary only.                    |
| **C — Audit + Document + Fix**    | "audit, document and fix", "audit and fix"                                                              | Mode B + Workflow F: fix confirmed findings, then re-audit, repeating until SOUND or a stop exit. Document is created before any fix.                  |
| **C without document (override)** | C wording plus "audit and fix, but create no document" / "chat only"                                    | Mode C loop with the document step suppressed; chat carries the full report plus per-round and final summaries. Recorded in Step 0; not a fourth mode. |

Rules:

- **Choice, not inference.** Request wording only sets the recommended
  option in the mandatory start prompt. Only the user's selection (or the
  recorded non-interactive fallback above) authorizes the mode. Ambiguous
  verbs ("handle the findings", "deal with it") never preselect above A;
  finding severity never implies consent to edit code or write a file.
- **Authorization.** The user's selected mode authorizes that mode's
  routine in-scope writes (document in B/C, confirmed fixes in C) with no
  mid-run confirmation. Stop-and-ask only for escalation: document-path
  collision, scope expansion beyond the audited machine/findings,
  ambiguous intended behaviour, a fix needing redesign/API change/data
  migration, or failed verification.
- **Conversation scope.** The selected mode governs that audit run until
  its loop completes or the user explicitly changes it (latest explicit
  instruction wins); every new audit start (new target or new session)
  re-asks the mode question. After a Mode A report in the same
  conversation, "now create the document" materializes the document from
  that report without re-auditing, and "now fix them" upgrades to Mode C
  (document materialized first, then Workflow F) — only when the report
  is still in context, the scope is unchanged, and no intervening code
  changes are known. Otherwise run a fresh Mode C audit; never fix from
  memory or a pasted summary. A standalone first-message request to fix
  one known transition bug remains a near-miss, not a mode.
- **Named path.** A user-named document path beats detected convention and
  the default path, is stated in Step 0, and preselects Mode B (or C when
  fix is also requested) as the recommended option in the start prompt.
  A pre-existing file at that path is never overwritten unless the user
  explicitly said overwrite/replace/update that file.
- **Pre-audit aborts.** No machine found, an ambiguous boundary, or several
  uncoupled machines in Modes B/C stop-and-ask with a chat searched-scope
  report and **no document yet**; the selected mode carries over if the
  user picks a target in the same conversation.
- **Mode C commits.** When cycle commits are authorized (Workflow F), each
  audit→fix cycle is one commit containing that cycle's document state plus
  its fixes — never a report-only commit followed by a separate fixes
  commit for the same cycle.

## Decision points — detect or ask, never silently assume

- Mode not yet chosen → ask the mandatory start prompt before auditing;
  never infer the mode from wording, finding severity, or convenience.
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
- User asks mid-audit for a fix, a redesign, or formal proof → redesign
  and formal proof: finish or pause the audit report, then defer that part
  explicitly. A fix request made after the report in the same conversation
  is a follow-up upgrade to Mode C (see Modes), never silently bundled
  into an in-progress Mode A audit.
- Document path already exists (Mode A Stage 2, or Modes B/C) → stop and
  ask (different date/path); never overwrite an earlier audit snapshot or
  another run's document. Updates to the document this Mode C run created
  are normal loop operation, not a collision.
- Mode B/C escalation (scope expansion, a fix needing an intent decision,
  redesign/API change/data migration, failed verification) → stop and
  ask; never expand the activated mode silently.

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
5. Record findings with stable descriptive slugs
   (`structural-paid-payment-timeout-dead-end`…, assigned in
   presentation order; construction, collision, and stability rules
   in `references/reporting-and-handoff.md`), severity, confidence,
   evidence, affected states/events, impact, recommendation. Assign each
   layer its verdict (`PASS | FAIL | NOT-VERIFIABLE`, precedence FAIL >
   NOT-VERIFIABLE > PASS) and the overall rollup per
   `references/reporting-and-handoff.md`.

_Done when:_ every catalogue check is reported for its layer (pass,
finding, or NOT-VERIFIABLE with reason); no finding lacks evidence;
commands actually run are cited exactly and unrun ones are not claimed.

### D. Present the report (Stage 1; full in Mode A, summary in B/C)

1. Mode A: present the full audit in chat using the fixed skeleton
   (`assets/audit-report.template.md` adapted to chat): overall result
   and counts up top, scope and method (mode, boundary, truth hierarchy,
   evidence commands, searched/not-searched), reconstructed machine(s),
   layer verdicts, findings grouped by layer and severity, cross-machine
   interactions, coverage and limitations.
2. Modes B/C: assemble that same full report as the document content
   (Workflow E) and present only a completion summary in chat (overall
   result and counts, document path, and in Mode C also files changed,
   verification results, residual findings, loop exit reason). The chat
   summary never adds facts the document lacks.
3. Edit no target code in this stage. Mode A: the chat report is complete
   and authoritative on its own, and the document never changes its facts.
   Modes B/C: the document is authoritative.

_Done when:_ every skeleton section is present in the chat report (Mode A)
or the document (Modes B/C), or explicitly marked none/N/A with reason;
finding slugs, severities, diagram, and table are all in that report.

### E. Generate the audit document (Stage 2; Modes B/C automatic)

1. Select the document path: a user-named path wins; otherwise the
   detected convention, else the default in
   `references/reporting-and-handoff.md`. Mode A writes only on a later
   explicit request in the same conversation (a "now create the document"
   upgrade, materialized from the Stage 1 report); Modes B/C write
   automatically with no confirmation round-trip. Never overwrite a
   pre-existing file — collision stops and asks (Modes exception: updates
   to this run's own Mode C document).
2. Inventory the full report (slugs, severities, diagram, table, findings,
   dates, caveats). If `standardize-markdown-docs` is available, follow it
   as Generate-with-preservation for a research/audit report under its
   universal rules only; otherwise apply
   `assets/audit-report.template.md` by hand under the same mechanics.
   Preserve substance verbatim; map sections before moving anything;
   drop nothing silently. In Mode C this initial document is created
   **before any fix** and its as-found sections are preserved verbatim
   through the loop (see Workflow F).
3. Verify preservation (key-term search over slugs, state/event names,
   severity counts) and, when the companion ran, its document-format
   checklist as a format gate only — never re-grade the machine findings
   with it.

_Done when:_ the file exists at the selected path (no overwrite of an
earlier snapshot or another run's document), every inventoried item is
present, placeholders are filled or honestly marked, and the user is told
the path plus which generation route (companion or fallback) and checks
actually ran. In Modes B/C the user also receives the Workflow D chat
summary instead of a full chat report.

### F. Fix and re-audit loop (Mode C only)

Load `references/fix-and-reaudit-loop.md`.

1. **Before the first fix:** record the target repo's status (pre-existing
   dirty files are preserved — never stash, revert, reset, or commit
   them; an already-dirty in-scope file is edited only as findings require,
   with the overlap warned in the report, and stop-and-ask only when the
   user's changes and the required fix cannot be separated), the baseline
   test/lint commands and exact pre-fix results, and whether per-cycle
   commits are authorized (explicit request or the repo's established
   workflow) with its conventions.
2. **Document first:** the Mode C document from the initial audit exists
   before any fix (on a follow-up upgrade, materialize it from the Stage 1
   report first). Its as-found sections are preserved verbatim for the
   whole loop; only labelled loop sections are appended or updated.
3. **Fix pass:** attempt every confirmed finding where a safe minimal fix
   exists — code and tests only, restoring evidenced intended behaviour.
   Inferred and NOT-VERIFIABLE findings are deferred with a reason, never
   fixed on a guess. No redesign, new lifecycle semantics, API breaks,
   data migrations, or unrelated refactoring (stop-and-ask instead).
4. **Verify the pass:** re-check each attempted fix against its finding's
   evidence and run the baseline commands. A new failure versus baseline
   must be corrected in the round or that own change reverted before the
   round counts as progress.
5. **Re-audit (delta):** re-check fixed findings, neighbouring
   transitions/writers inside the boundary, and any layer the changed code
   touches. New in-boundary confirmed findings join the queue with
   fresh descriptive slugs appended (existing slugs never renamed or
   reused); scope-expanding discoveries stop-and-ask.
6. **Repeat until SOUND** — no critical/high/medium confirmed findings
   remain (low/info residuals are listed as deferred, not looped on) —
   then a full fresh Workflows A–C re-audit gates any SOUND claim. Stop
   exits (never claim SOUND): a zero-progress round, a recurring finding,
   a blocker needing an owner/design/migration/intent decision, or a
   required fix that cannot be evidenced.
7. **Per-cycle commits:** when authorized, commit at the end of each
   verified cycle — one commit containing that cycle's document state plus
   that cycle's fixes, **before** the next re-audit (a SOUND cycle needing
   no fixes commits as a single docs-only closing commit). Blocked or
   unverified cycles are not committed. When not authorized, commit
   nothing and report each cycle's prescribed file grouping and proposed
   subject. Never amend, squash, or rebase a cycle commit; never branch,
   push, tag, or open a PR unless explicitly requested.

_Done when:_ the loop reached SOUND through the full re-audit gate or
ended at a named stop exit with remaining findings and the cheapest next
action stated; every confirmed finding is fixed or deferred with a reason;
the document's loop sections are complete; verification commands and exact
results are cited; and cycle commits were executed as authorized or their
prescribed grouping was reported.

## Reference load map

| Task                                                                                          | Load                                     |
| --------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Candidate forms, inventory, boundary tracing, unit choice, source-of-truth hierarchy          | `references/detection-and-boundaries.md` |
| Machine record, diagram/table encoding, inferred-transition marking, writer reconciliation    | `references/reconstruction.md`           |
| Structural / semantic-safety / verification check catalogue                                   | `references/check-catalogue.md`          |
| Report shape, finding record, severity + rollup, Stage-2 handoff, status/location/frontmatter | `references/reporting-and-handoff.md`    |
| Mode C fix passes, re-audit loop, SOUND termination, per-cycle commits                        | `references/fix-and-reaudit-loop.md`     |

## Assets (adapt after detection — never copy blind)

| Asset                             | Use when                                                                                                          |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `assets/audit-report.template.md` | Stage-1 skeleton and Stage-2 document source; delete guidance comments, fill or explicitly mark every placeholder |

## Examples

Trigger prompts (this skill should load):

- "Audit the state machine of the order subsystem — is the lifecycle
  sound?" → named subsystem, audit intent; mode question asks first
  (A recommended).
- "Find the implicit state machines in billing and check their
  transitions." → discovery within a named subsystem; mode question asks
  first (A recommended).
- "Review state handling in the payment lifecycle for dead ends and
  untested transitions." → state-handling audit with named layers; mode
  question asks first (A recommended).
- "Audit the order lifecycle state machine and document it." → mode
  question recommends B from the wording; if B is chosen: audit plus
  automatic audit document, chat summary only.
- "Audit the payment lifecycle, document it, and fix the findings —
  reaudit until sound." → mode question recommends C from the wording; if
  C is chosen: document first, then fix→re-audit cycles to SOUND
  (per-cycle commits when authorized).

Near-miss prompts (this skill should **not** load):

- "Design a checkout state machine for our new app." → greenfield design;
  this skill audits an existing machine.
- "Fix the bug where orders get stuck in PAID." → standalone
  single-transition debugging with no preceding audit of a named machine
  in this conversation; a fix request after such an audit is instead a
  Mode C follow-up upgrade (see Modes).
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
- The request is greenfield design, implementation, a standalone
  single-transition fix (no audit of a named machine requested or completed
  in this conversation), or formal/TLA+ verification → state the boundary,
  offer the audit part this skill owns (if any), and hand the rest off
  explicitly.
- Intended behaviour would have to be invented to proceed → label it
  _inferred_ with its basis, or mark the affected checks NOT-VERIFIABLE;
  never fabricate a spec, a transition, an owner, or a date.
- A document would overwrite an existing file not created in this run →
  stop and ask for a different path/date (this run's own Mode C document
  updates are not overwrites).
- The Mode C loop reaches a stop exit before SOUND → report the remaining
  findings, the exit reason, and the cheapest next action; never claim
  SOUND and never commit the blocked cycle.

Missing evidence alone is not a refusal: proceed with NOT-VERIFIABLE
labels and a limitations section.

**Deferral shape:** state what was detected and what is missing, then the
cheapest next action.

> "Detected: no state behaviour in `src/reporting/` — status fields there
> are read-only projections of `orders.status`. Next: name the owning
> machine (e.g. the order lifecycle in `src/orders/`) or widen the scope,
> and I will audit that boundary."
