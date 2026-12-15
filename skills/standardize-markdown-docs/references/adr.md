# ADR reference

Basis: Matt Pocock's ADR Format (`mattpocock/skills`, `domain-modeling`),
MIT licensed — core adapted from <https://github.com/mattpocock/skills>
(© 2026 Matt Pocock). This skill keeps his core and improves on it where
noted; every deliberate deviation from upstream is flagged here, never
silent.

## The gate: whether an ADR is warranted

`domain-modeling` owns this workflow (interview, capture timing, glossary,
read-and-flag consumption). What this skill carries is the gate itself, as
a selection checklist. All three tests must hold:

1. **Hard to reverse** — changing your mind later costs meaningfully.
2. **Surprising without context** — a future reader will wonder why on
   earth it was done this way.
3. **A real trade-off** — genuine alternatives existed and specific reasons
   picked one.

Easy to reverse, unsurprising, or no real alternative → skip the ADR;
record the note in the spec/plan instead. Qualifying territory: architectural
shape; integration patterns between contexts; technology choices with
lock-in (the ones that would take a quarter to swap out, not every
library); boundary/scope decisions (the explicit no-s matter);
deliberate deviations from the obvious path; constraints invisible in the
code; non-obvious rejections.

An explicit user instruction to record an ADR overrides a failed gate —
write the lightweight form and note the gate outcome if relevant, rather
than refusing.

## Lightweight ADR (the default)

The whole document:

```md
# {Short title of the decision}

{1–3 sentences: what's the context, what did we decide, and why.}
```

That's it. An ADR can be a single paragraph. The value is recording _that_
a decision was made and _why_, not filling out sections.

Leave-out guidance (upstream format gives none): target ≤ ~150 words of
body. Detail beyond that — option analysis, diagrams, rollout mechanics —
belongs in a linked RFC/spec, or escalates this ADR to the full tier. If
the paragraph needs headings to stay readable, it has outgrown lightweight.

## Full ADR (stakes triggers fired)

MADR-inspired annexes, added only when they earn their place (tier triggers
in `SKILL.md` Step 0). The core paragraph still opens the document; annexes
follow, in this order:

- **Decision Drivers** — the criteria the choice was judged against.
- **Considered Options** — each genuine alternative, including "we did
  this before and dropped it, because…". Pros/Cons per option when the
  trade-off is the point.
- **Consequences** — Good and Bad. In the full tier, known Bad consequences
  are stated, not waited on to become non-obvious.
- **Confirmation** — how compliance will be checked (review, test,
  architecture rule), when checking is realistic.
- **More Information** — links (RFC, spec, discussion) and a revisit
  trigger ("revisit if X changes").

Lightweight keeps upstream's two optionals only: Considered Options when
rejected alternatives are worth remembering; Consequences when
non-obvious downstream effects need calling out.

## Frontmatter and status (improvement over upstream's none)

| Field             | Rule                                                                                                                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `status`          | `proposed` (decision pending; covers draft/in-review) \| `accepted` (made — the usual creation state) \| `rejected` (formally considered, turned down) \| `deprecated` \| `superseded` |
| `date`            | Creation date `YYYY-MM-DD`, immutable                                                                                                                                                  |
| `decision-makers` | Full tier only. People/roles who decided. Never invented.                                                                                                                              |
| `updated`         | Full tier only, material changes only                                                                                                                                                  |
| `superseded-by`   | Link or `ADR-NNNN` of the successor; set with `superseded`                                                                                                                             |

No `owner` field for ADRs — decision-makers replaces it. No
`consulted`/`informed` unless the project already tracks people that way.
Where the project has no frontmatter convention, put `status`/`date` as a
line under the H1 instead (local precedence).

## Placement and numbering

Default when the project has no convention: `docs/adr/NNNN-slug.md`
(`0001-slug.md`, `0002-slug.md`, …), directory created lazily only when
the first ADR is needed. Number by scanning for the highest existing
number and incrementing — then **re-scan before finalizing**: scan-and-
increment collides under parallel branches, and only an unshared new file
may be renumbered. If `GLOSSARY-MAP.md` exists at the root (multi-context
repo), placement follows it: root `docs/adr/` for system-wide decisions,
`<context>/docs/adr/` per context. No index file by default; update one if
the project maintains one.

## Lifecycle — deliberate deviation from upstream

Upstream Pocock: when code moves on, write a new ADR, list the old
approach in its Considered Options, and **delete** the old ADR ("Git
keeps it"). This skill deliberately overrides that: superseded ADRs are
**retained at their path**, marked `superseded` with `superseded-by`
filled, and the successor links back via `supersedes`. Rationale: audit
mode, link stability, and non-git doc sites all need the record present;
"git keeps it" is not an interface. The new ADR still lists the old
approach in Considered Options.

## Worked example (lightweight)

Fills `assets/adr-minimal.template.md`; shown complete:

```md
---
status: accepted
date: 2026-12-15
---

# Use Postgres for billing

The billing service's data model is settled and payment records must be
migrated in place, so we use Postgres rather than MongoDB. Reversing this
later means migrating live payment history, which is why the choice is
recorded here instead of left as tribal knowledge.
```

A decision recorded before acceptance differs only in the first field:
`status: proposed`.
