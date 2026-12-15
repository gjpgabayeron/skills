# Plan reference

An implementation plan turns an accepted spec/design into sequenced,
checkable work. One living document (not a mandated spec/plan/tasks trio):
if the project already splits tasks into their own file, local convention
wins and this template's task section fills that file.

## Skeleton

Lightweight and full share one skeleton; full-tier sections are marked.

1. **Objective** — the outcome, in terms of the linked spec/RFC.
2. **Scope / Non-scope** — explicit boundaries; non-scope names plausible
   work deliberately excluded.
3. **Approach summary** — the technical route in a few lines, linking the
   spec and any governing ADRs. The plan sequences work; it does not
   re-litigate design.
4. **Phases and tasks** — see below.
5. **Dependencies and blockers** — external waits, ordering constraints,
   what unblocks what.
6. **Risks** _(full)_ — table: risk, likelihood, impact, mitigation,
   owner. Owner is a role only if detection found one; never invented.
7. **Rollout and rollback** _(full when release, migration, or data risk
   exists; otherwise one line saying why not)_ — deploy order, migration
   steps, the rollback trigger and procedure.
8. **Verification and definition of done** — the gates that prove each
   phase and the whole plan; done means these ran, not that code was
   written.
9. **Progress** — a dated log appended while the plan is `active`;
   entries state what changed, never a rewritten history.

## Tasks

One task = one checkable unit of work, as a GitHub task-list item:

```md
- [ ] T001 Add `Session` model and migration — `src/auth/session.ts`, `migrations/0042_session.sql`
- [ ] T002 [P] Wire login endpoint to `Session` — `src/auth/login.ts` (depends: T001)
```

Rules:

- IDs `T001…` are stable once the plan is `active`; a completed task is
  never renumbered. `[P]` marks a task genuinely independent and safe to
  run in parallel — not "could theoretically overlap".
- Exact repo-relative paths from detection. A path the agent cannot verify
  is a detection gap to resolve before writing, not a plausible guess.
- Imperative verb first; the deliverable, not the activity ("Add X — `path`",
  not "Work on auth").
- Dependencies ride on the task line or in Dependencies; ordering lives in
  phase structure, so a reader can execute top-to-bottom.

## Phases

Each phase states entry criteria (what must be true to start), its tasks,
and exit criteria (the definition of done for the phase — usually a gate
from Verification). A phase with no exit criterion is a wish list section;
send it back.

## Dates and estimates

Plans are dependency/phase-ordered. Dates appear only for committed
milestones (a release, a partner deadline) and are labelled as committed
vs. target. Estimates are optional and belong to the project that owns
them — this format requires ordering, not durations. A date with no
dependency behind it is decoration; cut it or anchor it.

## Lifecycle

`draft` → `in-review` → `active` → `completed` | `cancelled` (see
`universal-rules.md`). While `active`, checking boxes and appending
Progress entries is the document's job. On completion the plan freezes as
history — follow-up work gets a new plan that links back, not edits to a
finished one.
