# Reporting and handoff reference

Workflows C (verdicts), D (Stage-1 chat report), and E (Stage-2 audit
document) from `SKILL.md`. This file owns: the finding record, severity
definitions, layer verdicts and overall rollup, the fixed report
skeleton, and the `standardize-markdown-docs` handoff rules. The skeleton
itself lives in `assets/audit-report.template.md`; this file defines the
semantics that template must not reinvent.

## Finding record

One record per finding. IDs (`SM-001`, `SM-002`, …) are assigned in
presentation order — layer order, then severity descending — before the
Stage-1 report is presented, and are never renumbered afterwards
(Stage 2 preserves them verbatim).

| Field          | Content                                                                        |
| -------------- | ------------------------------------------------------------------------------ |
| ID             | `SM-NNN`, stable across chat report and document                               |
| Title          | One line naming the defect in machine terms (states/events), not code smells   |
| Layer          | structural / semantic / verification                                           |
| Severity       | critical / high / medium / low / info (definitions below)                      |
| Confidence     | confirmed / inferred (basis from the truth hierarchy)                          |
| Evidence       | file:line pointers; spec/doc line for intent; exact command + result where run |
| Affected       | State(s) and event(s), transition-table row(s) where applicable                |
| Impact         | Consequence if unaddressed, in system/user terms                               |
| Recommendation | Cheapest sufficient remedy; prose only — this skill does not design the fix    |

A claim without evidence is not a finding: find the pointer or drop the
claim. Speculation about intent is labelled _inferred_ in Confidence and
the basis named in Evidence.

## Severity definitions

By consequence, assuming the affected path is reachable (reachability is
Layer 1's job; an unreachable critical path is still recorded, at the
severity its reachability warrants, with the reachability evidence
stated).

- **critical** — a reachable path puts the system into a wrong or
  persisted lifecycle state with loss, corruption, or security/financial
  impact, or leaves state diverged from reality with no recovery path.
- **high** — a reachable non-terminal dead end; an invalid event accepted
  in a way that corrupts state or invariants; a non-atomic transition that
  can fork state under concurrency; persistence/recovery that loses or
  duplicates a transition.
- **medium** — incomplete state×event handling that silently drops or
  ignores events; a significant state/transition unreachable; a guard
  flaw whose blast radius is recoverable; a material transition with no
  test coverage.
- **low** — minor unreachable redundancies; documentation, test, or
  observability gaps without correctness impact.
- **info** — maintainability observations (e.g. an implicit machine worth
  making explicit, a representation smell); no defect evidenced.

Test-coverage findings take the severity of the transition they leave
unproven, capped by reachability evidence; observability gaps are `low`
unless they block reconstruction of a critical/high path.

## Layer verdicts and overall rollup

Per layer (structural, semantic, verification), exactly one verdict:

- **FAIL** — at least one critical, high, or medium finding in the layer.
- **NOT-VERIFIABLE** — no FAIL, but at least one material check could not
  be evidenced (missing access, unrun commands, unresolved uncertainty);
  the reason and the affected checks are stated.
- **PASS** — every applicable check evidenced; remaining findings, if
  any, are low/info only.

Overall machine rollup, stated at the top of the report:

- **UNSOUND** — any critical or high finding.
- **CONDITIONAL** — no critical/high, but at least one medium.
- **SOUND within audited scope and evidence** — otherwise. This is a
  bounded claim: it never means "the machine is correct", only that no
  defect was found within the stated boundary, hierarchy, and evidence.

Both verdict systems are the _machine_ result. If Stage 2 runs a document
format checklist, its verdict is reported separately and labelled as a
format result — the two are never merged or substituted (see Handoff).

## Stage-1 report rules

- Use the fixed skeleton (`assets/audit-report.template.md`) adapted to
  chat. Every section present, or explicitly "none"/N/A with reason.
- Lead with the overall rollup and finding counts by severity, then
  scope/method (boundary, truth hierarchy, evidence commands run with
  exact results, searched/not-searched), reconstruction (diagram +
  table), layer verdicts, findings grouped by layer (severity
  descending within layer), cross-machine interactions, coverage and
  limitations (unverified items, inferred-intent assumptions, unrun
  commands).
- Presenting the report changes no code. Recommendations inside findings
  are advice, not applied fixes.

## Stage-2 handoff (audit document)

Trigger: user confirmation after Stage 1, or an upfront request for a
document. The document is a **rendition** of the Stage-1 report — it
changes no fact, severity, ID, or caveat.

### Path and filename

1. Probe target-repo conventions first: existing `docs/audits/`,
   `docs/reports/`, or a local audit-report pattern wins over any
   default here.
2. Default: `docs/audits/<machine-slug>-state-machine-audit-<YYYY-MM-DD>.md`
   (lowercase kebab, date = audit run date). One document per audit run.
3. An existing file at the proposed path is never overwritten — stop and
   ask (different date or suffix). Re-audits are new dated snapshots;
   link supersession only if the target repo has that convention.

### With `standardize-markdown-docs` available

- Classify the output as a **research/audit report**: universal rules
  only, no ADR/spec/RFC/plan skeleton forced onto findings. (Its mode
  "Audit-only" is a _document-format_ checklist — a final verification
  gate for the generated file, never a re-grading of machine findings.)
- Generate the new file under its preservation discipline, treating the
  Stage-1 report as the source: inventory IDs, severities, diagram,
  table, findings, dates, and caveats; map sections before moving
  anything; keep substance verbatim; drop or merge nothing silently.
- This skill's `assets/audit-report.template.md` remains the audit
  skeleton; the companion governs document mechanics (frontmatter,
  headings, fences, placement) and the final format check.

### Without the companion (fallback)

Apply `assets/audit-report.template.md` by hand under the same mechanics:
GitHub-flavoured Markdown, one sentence-case H1, no skipped heading
levels, language-tagged fences (the Mermaid block included), tables only
for tabular data. The template is the skeleton either way — the fallback
is not a degraded format.

### Frontmatter and metadata

- `status` — the target repo's vocabulary if it has one for reports;
  otherwise `completed`, used as a declared local extension meaning
  "audit run finished; findings may still be open" (never `accepted`,
  which implies decisions were taken). If the target repo has no status
  convention and a `status` field would mislead its tooling, omit the
  field and carry the meaning in the body header instead.
- `date` — document creation date (`YYYY-MM-DD`), immutable. The audit
  run date is stated in the body scope header and preserved verbatim
  from Stage 1 even when Stage 2 happens on a later day.
- `owner` — only if known from repo evidence or the user; omit if
  unknown. Never invent.
- `subsystem` — optional domain field, filled only when detection
  evidence names the subsystem exactly; otherwise omit.
- No `title:` key — the H1 carries the title.

### Preservation verification

Before reporting Stage 2 done: search the generated file for every
finding ID, state/event name set, and severity count from the Stage-1
inventory, and confirm the diagram and table are present in full. Report
to the user: the path, which route generated it (companion skill or
fallback template), and which checks actually ran (preservation search;
companion format checklist when applicable) — with exact results, and
unrun checks named as unrun.

## Anti-patterns

- Calling a machine "correct" without the scope/evidence qualifier.
- Merging the machine verdict (UNSOUND/CONDITIONAL/SOUND) with any
  document-format verdict, or letting the companion's PASS/FAIL language
  re-grade findings.
- Renumbering finding IDs, re-grading severities, or dropping inferred
  caveats during Stage 2.
- Inventing owners, dates, paths, subsystem names, or intended
  transitions to complete a template field.
- Applying a fix discovered mid-audit without a separate instruction.
