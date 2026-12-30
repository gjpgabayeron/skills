# Check catalogue reference

Workflow C from `SKILL.md`. Run every applicable check over the
reconstructed machine (`reconstruction.md`), in layer order. Each check
ends as: a finding (with evidence), a pass (evidence inspected), or
NOT-VERIFIABLE (evidence unavailable, with the reason). "No evidence of
a problem" after not looking is not a pass. Layer verdicts and severities
follow `reporting-and-handoff.md`; this file defines what to check. In
Mode C re-audits, delta rounds re-run only the affected checks and the
closing SOUND gate re-runs this catalogue in full (see
`fix-and-reaudit-loop.md`).

Intent basis matters throughout: a check judged against inferred intent
produces a finding at inferred confidence. False-positive guardrails are
stated per check — several "defects" below are legitimate designs when
the evidence says so deliberately.

## Layer 1 — Structural (graph properties)

Work from the transition table as a directed graph.

1. **State inventory completeness.** Every declared state, DB-permitted
   value, and observed runtime value appears in the reconstruction;
   undeclared values reaching the status field (APIs, imports, old rows)
   are findings. False-positive guard: a value that cannot reach this
   machine (validated at a boundary the audit can point at) is excluded
   with that evidence pointer.
2. **Initial state.** Exactly the intended start state(s); creation paths
   (API, import, migration, seed) all land in declared initial states.
   Multiple entry states need intent evidence, else a finding.
3. **Reachability.** Every state and every transition row is reachable
   from an initial state via some event sequence. Unreachable states and
   transitions are findings (severity by consequence — an unreachable
   recovery/refund path outranks an unreachable legacy label).
4. **State×event completeness.** For every (state, event) pair, classify
   from evidence: transition / deliberate rejection / deliberate no-op /
   impossible-by-invariant. Unclassified pairs and silently-swallowed
   events (handler exists, does nothing, logs nothing) are findings.
   "Impossible" requires the enforcing evidence (guard, constraint,
   upstream validation), not the auditor's assumption.
5. **Determinism.** No (state, event) pair resolves ambiguously:
   overlapping guards admitting two next states/actions, or two writers
   racing to define the outcome. Guard overlap must be decidable from
   the recorded guards.
6. **Dead ends and terminality.** States with no outgoing transitions:
   terminal only with intent evidence; otherwise findings (stuck
   non-terminal state), severity by what the user/operator can still do.
7. **Traps and cycles.** Strongly-connected sets with no exit toward the
   machine's purpose (retry loops without backoff bound, approval cycles
   with no rejection exit) — flag the missing exit event, not the cycle
   itself; legitimate loops (iterate-until-done) pass with their exit
   evidence.
8. **Self-transitions and duplicate states.** Self-loops that fire side
   effects on every no-change event; near-duplicate states kept distinct
   by a flag instead of by state (representation smell — usually `info`
   unless it enables illegal combinations, which Layer 2 owns).

## Layer 2 — Semantic / safety (behaviour properties)

Judged against intent (hierarchy in `detection-and-boundaries.md`) and
against safety invariants the machine must preserve.

1. **Guard correctness.** Each guard matches intent (spec line or
   inferred basis stated); guards check authorization and preconditions
   _before_ side effects; a guard that can be bypassed by another entry
   path (second writer without the guard) is a finding on the unguarded
   path, with both pointers.
2. **Invalid-event handling.** Events with no transition in the current
   state are rejected observably (error to caller, logged refusal) or
   deliberately ignored _with evidence of deliberateness_ (comment,
   spec, test). Silent acceptance (falls through to a default
   transition) and silent drops are findings; compare against spec
   rejection semantics where a spec exists.
3. **Side-effect integrity.** Actions fire exactly once per accepted
   transition under duplicates, retries, and redelivery (idempotency
   keys, deduplication, transactional outbox — whatever the repo's
   mechanism is); ordering of effects vs. the state write is recorded
   (effect-before-write and write-before-effect have opposite failure
   windows — name which one the code has).
4. **Atomicity and concurrency.** A transition (guard check + state
   change + effects) cannot interleave into a torn or forked state:
   compare-and-swap/version checks, locking, DB transactions, or
   single-writer components — judged by evidence of the mechanism, not
   by hope. Concurrent duplicate events and stale-event overwrites
   (out-of-order async completion landing on a newer state) are checked
   explicitly.
5. **Persistence and rehydration.** State survives restart at every
   point of the lifecycle; representation matches across write/read paths
   (enum vs. string vs. column); crash windows between state write and
   side effects are named; old persisted values still parse after
   renames (migration/backfill evidence); rehydrated instances resume
   timers/subscriptions instead of orphaning or duplicating them.
6. **Invariant preservation.** Per state: the combinations that must hold
   (e.g. `paid_at` set iff past payment; flag clusters excluding illegal
   combos) hold on entry via _every_ writer path, not just the main one.
   Cross-field and cross-machine invariants belong here too.
7. **Timers, callbacks, zombies.** Timeouts and scheduled events fire
   only in states where they are meaningful; cancelling/terminal entry
   disarms pending timers and callbacks; a timer firing after terminal
   state is a finding even if the transition handler currently no-ops.
8. **Partial failure and compensation.** Mid-transition failure (effect
   succeeded, state write failed, or reverse) leaves a recoverable or
   detectable state — compensation, retry semantics, or an operator
   path — not silent divergence between the machine and the world.

## Layer 3 — Verification (evidence properties)

1. **Test mapping.** Inventory tests and map each to the
   state/transition/guard/rejection it exercises, producing a coverage
   table over the reconstruction: which transitions have a test, which
   have only indirect coverage, which have none. Untested transitions
   are findings at severity by consequence (an untested money-moving
   transition is not a `low`).
2. **Negative tests.** Invalid events and guard failures have tests
   asserting rejection (not merely absence of a crash), where Layer 2
   found deliberate-rejection semantics.
3. **Evidence commands.** Run repo-defined read-only commands (test
   suites, linters) when they bear on a check; cite the exact command
   and result per claim. A failing pre-existing test is evidence about
   the suite, reported as such — it becomes a machine finding only if it
   demonstrates a transition defect. Commands not run (missing tooling,
   too slow, not defined) make affected checks NOT-VERIFIABLE, with the
   reason; never claim a pass from an unrun command.
4. **Observability.** Accepted and rejected transitions are logged/
   traced with old state, event, new state, actor/request correlation —
   enough to reconstruct production behaviour after the fact. Silent
   transitions (no record anywhere) are findings at `low` unless they
   also block incident reconstruction for a `critical`/`high` path.
5. **Artefact drift.** Where specs, diagrams, or docs claim to describe
   this machine (hierarchy rungs 1–2), compare them against the
   reconstruction: states/events/transitions present on one side only
   are findings, severity by whether the artefact is load-bearing
   (onboarding, operator runbook) or decorative.

## Re-audit use (Mode C)

- **Delta round:** re-run the checks governing each attempted finding,
  the checks over neighbouring transitions/writers the changed code
  touches, and any layer those changes affect. Each check still ends as
  finding / pass / NOT-VERIFIABLE with evidence; new in-boundary findings
  get fresh descriptive slugs appended (existing slugs never renamed
  or reused — see `reporting-and-handoff.md`).
- **Regression evidence:** Layer 3 check 3 commands are re-run and
  compared against the pre-fix baseline recorded in
  `fix-and-reaudit-loop.md`; the evidence standard here is unchanged.
- **SOUND gate:** the closing re-audit re-runs this entire catalogue
  fresh over a regenerated reconstruction. No SOUND claim rests on a
  delta round alone.

## Recording results

Per check: evidence inspected, result, and — for findings — the record
fields in `reporting-and-handoff.md`. Per layer: the verdict line
(`PASS` / `FAIL — structural-paid-payment-timeout-dead-end` /
`NOT-VERIFIABLE — reason`), citing finding slugs. Loop-discovered
findings get fresh descriptive slugs appended with their cycle
context in the evidence; existing records are never renamed,
reused, or rewritten. Checks
that do not apply (no persistence, spec-only machine) are recorded N/A
with the reason, never omitted: in a spec-only audit, Layers 1 and the
intent half of Layer 2 apply; persistence/concurrency checks are N/A
with evidence (no runtime), not silently skipped.
