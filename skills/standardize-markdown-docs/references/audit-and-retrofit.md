# Audit and retrofit reference

Modes C (audit-only), B (retrofit), and D (lifecycle) from `SKILL.md`.
Audit judges the document against the standard _for its correct type and
tier_ — a lightweight ADR is not failed for lacking a full ADR's annexes.

## Audit checklist

Report each applicable check as `PASS | FAIL | N/A` with line evidence.

| #   | Dimension          | Check                                                                                                                                                                                    |
| --- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Classification     | Type matches intent (ADR decided / RFC open / spec verifiable / plan sequenced); no wrong-type skeleton                                                                                  |
| 2   | Tier               | Lightweight unless a stakes trigger fires; full sections present only where triggered                                                                                                    |
| 3   | Frontmatter        | `status` in vocabulary, `date` ISO and immutable-looking, `owner` present-or-honestly-absent (never invented), title is H1 not duplicated, supersession fields consistent                |
| 4   | Skeleton           | Mandatory core sections for the type present (per its reference); optional sections earn their place                                                                                     |
| 5   | Spec testability   | Every `FR-###` singular and testable; acceptance scenarios cover FRs; `SC-###` measurable; no `shall`/lowercase-normative-`should`; ambiguities marked `NEEDS CLARIFICATION`, not hidden |
| 6   | Taskability (plan) | Tasks are checkable units with exact paths; `[P]` only where truly parallel; phases have entry/exit criteria                                                                             |
| 7   | Naming/links       | Filename follows local convention or suggested default; cross-links to spec/plan/ADR set resolve; descriptive link text; no broken relative links                                        |
| 8   | GFM/style          | One H1, sentence-case headings, no skipped levels, language-tagged fences, tables only for tabular data                                                                                  |
| 9   | Lifecycle          | Status matches reality (a `completed` plan still checked as live truth fails); superseded docs retained and cross-linked; no reused numbers/IDs                                          |
| 10  | Honesty            | No invented owners, dates, paths, metrics, or requirements; unknowns marked, not filled                                                                                                  |

## Report shape

```md
## Audit: <path> (classified: <type>, tier: <lightweight|full>)

| #   | Check            | Result | Evidence                              |
| --- | ---------------- | ------ | ------------------------------------- |
| 1   | Classification   | PASS   | …                                     |
| 5   | Spec testability | FAIL   | L42: FR-003 bundles three obligations |

Deviations:

- … (what, where, which rule)

Verdict: conformant | conformant-with-deviations | non-conformant
```

`N/A` rows say why (e.g. "#5 N/A — document is a plan"). A FAIL without
line evidence is not a finding; find the line or drop the claim.

## Retrofit procedure (preservation-first)

1. **Read in full; inventory.** List every fact, decision, rationale,
   rejected alternative, link/anchor, status, and date that must survive.
   Note anything already superseded or known-stale — preserved as history,
   flagged, not quietly "fixed".
2. **Map before moving.** Old section → new skeleton section, in a table.
   Content with no home is flagged for the user, never deleted silently or
   stuffed into the nearest heading.
3. **Confirm** the mapping when it drops, merges, or relocates substantive
   content (an explicit user-named fix counts as approval for that fix).
4. **Rewrite** into the skeleton (Workflow A steps 3–5 apply), keeping
   substance verbatim where possible; reorganize, don't paraphrase away
   rationale. Links are re-pointed, not dropped; anchors that break are
   reported.
5. **Verify preservation.** Search the output for each inventoried item's
   key terms and links; re-run the audit checklist; fill the report table:
   kept / moved (where) / flagged (why awaiting decision). Only then call
   it retrofitted.

Retrofit never upgrades lifecycle status on the author's own authority:
a doc that behaves like an accepted ADR but says `proposed` gets reported,
fixed only if the decision evidence is in the repo or the user confirms.

## Lifecycle transitions

1. Confirm the trigger (accepted, completed, replaced) from the user's
   instruction or repo evidence — not from vibes.
2. Update `status`; set `updated` only if the type's rules allow and the
   change is material. Creation `date` never changes.
3. Supersession: create the successor from its type template, reference
   the old approach in its alternatives/context, link both ways
   (`supersedes` / `superseded-by`), mark the old document `superseded`
   (or `deprecated` if it fades without a direct successor).
4. Delete nothing: files stay at their paths, numbers stay spent.
5. Verify links resolve both ways and indexes listing the pair still
   agree; report the pair, old status → new status.
