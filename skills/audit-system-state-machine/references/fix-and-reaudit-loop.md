# Fix and re-audit loop reference

Workflow F from `SKILL.md`. Mode C only: after the audit and its document
exist, fix confirmed findings, re-audit, and repeat until the machine is
SOUND within audited scope and evidence — or a stop exit ends the loop
honestly. This file owns: entry conditions and baselines, fix boundaries,
per-round verification, re-audit scope, termination, document loop
updates, and per-cycle commit grouping. Severity, verdicts, and finding
records still follow `reporting-and-handoff.md`; checks still follow
`check-catalogue.md`.

## Entry conditions and baselines (before the first fix)

All of these are recorded before any target code changes:

- **Mode authority.** Mode C (including the C-without-document override)
  was selected by the user in the mandatory start prompt, or reached by a
  same-conversation follow-up upgrade under the Modes rules in `SKILL.md`
  (Stage 1 report in context, scope unchanged, no known intervening code
  changes). A stale or absent report means a fresh Mode C audit first —
  never fix from memory or a pasted summary.
- **Document first.** The Mode C audit document exists (Workflow E),
  created from the initial audit before any fix. In the no-document
  override the same content lives in chat instead; every "document"
  rule below then applies to that chat record.
- **Working-tree status.** If the target is a git repo, record
  `git status` at entry. Pre-existing dirty files are never stashed,
  reverted, reset, or committed. An already-dirty in-scope file is edited
  only as findings require, the overlap is warned in the report, and the
  loop stops-and-asks only when the user's changes and the required fix
  cannot be separated. If there is no git repo, note that and skip all
  commit rules.
- **Verification baseline.** Run the repo-defined test/lint commands that
  Workflow C used (or define them now from repo scripts) **before the
  first fix** and record exact results. Pre-existing failures are baseline
  facts, reported as such; later rounds are judged against this baseline,
  not against perfection.
- **Commit authorization and conventions.** Per-cycle commits (below) are
  executed only when authorized: the request asks for commits, or the
  target repo's established workflow expects agent-made cycle commits
  (documented convention, or a clear recent-history pattern of grouped
  cycle commits). Probe commit conventions from repo config/docs (e.g.
  commitlint, `CONTRIBUTING`, `AGENTS.md`) and recent commit subjects and
  scopes. Without authorization, commit nothing — but still apply the
  grouping rule as a prescription and report each cycle's file set.

## Fix pass rules

- **Queue:** confirmed findings only. The first pass attempts every
  confirmed finding (all severities) where a safe minimal fix exists.
  Later rounds must address remaining critical/high/medium findings; a
  low/info finding may be fixed opportunistically only when the same code
  is already being changed for a required fix and the change is minimal —
  otherwise it is deferred with its reason.
- **Confidence gate:** inferred findings are never fixed silently and
  NOT-VERIFIABLE findings are never fixed at all. Both are deferred with
  the basis stated; if an intent decision is needed, that is a stop exit
  (below), not a guess.
- **Allowed:** minimal code and test changes that restore behaviour the
  truth hierarchy evidences (spec, project docs, tests — in that order),
  written in the repo's existing patterns and test layout. A test that
  encodes the bug is changed only with intent evidence for the change.
- **Never in this loop:** new states, lifecycle semantics, or transitions
  without intent evidence; redesign or replacement of the machine; API
  breaks; data migrations (stop-and-ask if a fix truly requires one);
  unrelated refactoring, dependency upgrades, or formatting churn; changes
  outside the audited boundary; formal/TLA+ verification.
- **Record per fix:** finding slug, files changed, one-line change summary,
  and the post-change evidence pointer. This feeds the document cycle log
  and the cycle commit.

## Verification gate (every round)

A fix pass counts only when both halves pass:

1. **Finding re-check:** each attempted fix is re-checked against its
   finding's evidence — the state/event behaviour that was defective now
   behaves as intended, from current code pointers.
2. **No-regression run:** the baseline commands run again with exact
   results compared to the pre-fix baseline. A new failure versus baseline
   means the round has not progressed: correct it inside the round, or
   revert that specific own change (never a reset over other people's
   work), before the round counts.

If the baseline commands cannot run at all, fixed claims rest on code
evidence alone and the final claim carries an explicit NOT-VERIFIABLE
verification limitation. If a required fix cannot be evidenced by code
either, that is a stop exit — do not spin re-attempting it.

## Re-audit scope

- **Per round (delta):** re-run the catalogue checks that govern the
  attempted findings, the neighbouring transitions and writers inside the
  boundary that the changed code touches, and any layer those changes
  affect. Record each check as usual (finding / pass / NOT-VERIFIABLE).
- **Loop discoveries:** new in-boundary confirmed findings join the queue
  with fresh descriptive slugs appended — existing slugs are never
  renamed or reused, and as-found evidence is never rewritten. A
  discovery that expands the scope beyond the audited machine
  stops-and-asks before any audit or fix expands.
- **SOUND gate (full):** the round that first reaches SOUND is followed by
  a full fresh Workflows A–C re-audit: reconstruction regenerated from
  current code, every applicable catalogue check, fresh layer verdicts and
  rollup. A delta-only re-audit never supports a SOUND claim.

Progress is measured on the count of open critical/high/medium confirmed
findings at round start versus round end. A round whose end count is not
lower than its start count has made zero progress (see stop exits), even
if individual fixes landed.

## Termination

**Success:** SOUND per the existing rollup — no critical, high, or medium
confirmed findings remain within audited scope and evidence. Low/info
residuals are listed as accepted/deferred with reasons; they do not block
termination and are not looped on. The claim is always the bounded form
("SOUND within audited scope and evidence", plus any NOT-VERIFIABLE
limitations), never "the machine is correct".

**Stop exits** (end the loop, report remaining findings and the cheapest
next action, never claim SOUND):

- A round makes zero progress on the critical/high/medium count.
- A finding recurs unchanged after a fix attempt for it.
- A blocker needs an owner, design, migration, or intent decision.
- A required fix cannot be evidenced (code or verification) at all.
- The user interrupts or changes the instruction (latest instruction
  wins, per precedence).

There is no numeric round cap in this skill; the zero-progress, recurrence,
and blocker exits are the termination guarantee for unsuccessful loops. On
a stop exit, verified partial fixes stay as they are — committed only as
the commit rules below allow, otherwise left uncommitted and reported —
and unverified changes are corrected or reverted (own changes only) before
reporting.

## Document updates per cycle

The initial document's as-found sections (findings, evidence, diagram,
transition table, verdicts) are preserved verbatim for the whole run.
Each cycle appends or updates only labelled loop material:

- **Cycle log:** one row per cycle — findings attempted, files changed,
  verification commands with exact results, delta re-audit result, and the
  cycle commit (hash if executed, prescribed grouping if not, or
  "not committed" with the reason).
- **Final section (at termination):** the full re-audit result, the
  final-state diagram and transition table regenerated and labelled as
  final state (never silently replacing the as-found reconstruction), the
  final rollup, resolved finding slugs, residual low/info deferrals with
  reasons, and the loop exit (SOUND reached, or the stop-exit reason).

Frontmatter status keeps its `reporting-and-handoff.md` semantics; loop
progress and termination are stated in the body, never by flipping status
to something like `accepted`. In the no-document override, the same
material is appended to the chat record instead of a file.

## Per-cycle commits

Grouping unit is the **cycle**, not the phase and not the whole run. One
commit per verified cycle contains exactly:

- that cycle's document state (initial audit document for cycle 1; the
  updated document with its loop log entries for later cycles), and
- the fixes made in response to that cycle's findings.

So history reads `audit + fixes`, `reaudit + fixes`, `reaudit + fixes` —
never a report-only commit followed by a separate fixes commit for the
same findings, and never all cycles squashed into one end-of-run commit.

Rules:

- **Timing:** execute the cycle commit at the end of its cycle, after the
  verification gate passes and before the next re-audit. The closing
  SOUND cycle commits only after the full re-audit gate.
- **No-fix cycles:** a cycle needing no fixes (initial audit already
  SOUND, or a re-audit that reaches SOUND) commits as a single docs-only
  closing commit — the only legitimate report-only commit, because there
  are no fixes to group it with.
- **Blocked cycles never commit.** A cycle that ends at a stop exit, or
  whose fix pass failed verification, stays uncommitted (its verified
  partial fixes are reported for the user's decision).
- **Staging scope:** stage only that cycle's own files and hunks — use
  patch staging when a file mixes cycle changes with pre-existing dirty
  changes. Never sweep pre-existing dirty files into a cycle commit.
- **Message:** follow the target repo's detected conventions. Default
  shape when none are detected: one consistent scope token per run (the
  audited subsystem/machine slug, kebab-case), type `fix` for cycles with
  fixes and `docs` for a no-fix closing cycle, subject naming the cycle
  and the findings it addresses or closes descriptively — full finding
  slugs when they fit the target repo's header conventions, otherwise
  short state-event-defect phrases (no layer prefix), never bare
  sequential numbers. The full canonical slugs always appear in that
  cycle's log entry in the same commit. E.g.
  `fix(order-lifecycle): fix paid payment-timeout dead end, refund guard`,
  then `fix(order-lifecycle): reaudit fixes for callback replay`, then
  `docs(order-lifecycle): record reaudit SOUND, logging gap residual`.
- **Forbidden:** amending, squashing, or rebasing a cycle commit (a new
  cycle is a new commit, never folded into an earlier one); bypassing
  commit hooks; branching, pushing, tagging, or opening a PR unless
  explicitly requested.
- **If not authorized:** commit nothing. The report lists, per cycle, the
  prescribed file set and proposed subject so whoever commits groups the
  cycle exactly as above.
- **Report honestly:** cite each executed cycle commit's hash in the
  cycle log and final summary. A failed commit (hook rejection, conflicts)
  is reported with its exact error and the changes left uncommitted —
  never claimed as committed.

## Done checklist

- [ ] Entry baselines recorded: working-tree status, verification
      baseline results, commit authorization and conventions probed.
- [ ] Document (or chat record) created before the first fix; as-found
      sections preserved verbatim through the loop.
- [ ] Every confirmed finding fixed or deferred with a reason; no
      inferred/NOT-VERIFIABLE finding fixed.
- [ ] Each round passed the finding re-check and no-regression gate, or
      was reported at a stop exit.
- [ ] SOUND claimed only after the full re-audit gate; stop exits reported
      with remaining findings and cheapest next action.
- [ ] Cycle commits executed as authorized (one per verified cycle,
      document + its fixes) or prescribed groupings reported; no blocked
      cycle committed; no history rewritten.
