# Reporting and handoff reference

Workflows C (verdicts), D (Stage-1 report), and E (audit document) from
`SKILL.md`, plus the Mode B/C document lifecycle. This file owns: the
finding record, severity definitions, layer verdicts and overall rollup,
the fixed report skeleton, the `standardize-markdown-docs` handoff rules,
and a summary of Mode C commit grouping (detail in
`fix-and-reaudit-loop.md`). The skeleton itself lives in
`assets/audit-report.template.md`; this file defines the semantics that
template must not reinvent.

## Finding record

One record per finding. Each finding is identified by a descriptive
slug, never an opaque sequential ID:
`{layer}-{state}-{event}-{defect}` in lowercase kebab built from
machine terms — e.g. `structural-paid-payment-timeout-dead-end`,
`semantic-refund-accepted-after-shipped`,
`verification-paid-shipped-transition-untested`. Slugs are assigned in
presentation order — layer order, then severity descending — before
the Stage-1 report is presented, and are never changed afterwards
(Stage 2 preserves them verbatim; polishing a Title never renames its
slug). Findings discovered by a Mode C re-audit get fresh slugs
appended in discovery order; existing slugs are never renamed or
reused (see `fix-and-reaudit-loop.md`). Presentation order governs
list order only — it is not encoded in the slug.

Slug construction:

- **Tokens:** layer, then primary affected state (the transition's
  from-state where applicable), primary event, and a 2–4-word defect
  essence from the Title, using the machine's own state/event
  vocabulary. For a multi-machine audit unit, insert the machine slug
  (lowercase kebab, as in the document filename) after the layer:
  `{layer}-{machine-slug}-{state}-{event}-{defect}`; single-machine
  slugs omit it. A finding affecting several states names the primary
  state/event only. A finding with no single state/event (a global
  verification or observability gap, an implicit-machine info note)
  uses layer (+ machine slug when applicable) plus the defect
  essence or element name, e.g.
  `verification-transition-observability-missing`.
- **Normalisation:** split camelCase at lower/digit-to-upper
  boundaries (`PaymentTimeout` → `payment-timeout`), lowercase, turn
  every run of characters outside `a-z0-9` into a single hyphen,
  collapse repeated hyphens, and strip hyphens from either end.
  Allowed characters are `a-z0-9-` only, so a slug survives headings,
  tables, and commit subjects.
- **Length:** target at most ~70 characters. Shorten the defect
  phrase first; never drop layer/state/event tokens and never
  truncate mid-token.
- **Collisions:** if a newly assigned slug already exists, append
  `-2`, `-3`, … in assignment order. The suffixed slug is then fixed
  like every other slug.
- **Never in a slug:** severity, verdict, cycle number, or date —
  all can change on re-audit, and a changed slug is no longer an
  identifier.

| Field             | Content                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------- |
| Identifier (slug) | Descriptive kebab slug (construction above), stable across chat report and document                                 |
| Title             | One line naming the defect in machine terms (states/events), not code smells                                        |
| Layer             | structural / semantic / verification                                                                                |
| Severity          | critical / high / medium / low / info (definitions below)                                                           |
| Confidence        | confirmed / inferred (basis from the truth hierarchy)                                                               |
| Evidence          | file:line pointers; spec/doc line for intent; exact command + result where run                                      |
| Affected          | State(s) and event(s), transition-table row(s) where applicable                                                     |
| Impact            | Consequence if unaddressed, in system/user terms                                                                    |
| Recommendation    | Cheapest sufficient remedy; prose in Modes A/B — in Mode C it scopes the Workflow F fix, never a redesign beyond it |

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

## Stage-1 report rules (Mode A full chat; Modes B/C summary)

- **Mode A:** use the fixed skeleton (`assets/audit-report.template.md`)
  adapted to chat. Every section present, or explicitly "none"/N/A with
  reason. The chat report is complete and authoritative on its own.
- **Modes B/C:** assemble the same skeleton as the document content
  (Handoff below) and present only a completion summary in chat —
  overall rollup and counts, document path, and in Mode C also files
  changed, verification results, residual findings, and loop exit reason.
  The document is authoritative; the chat summary never adds facts the
  document lacks. (Explicit no-document Mode C override: chat carries the
  full report and summaries instead.)
- Lead with the overall rollup and finding counts by severity, then
  scope/method (mode, boundary, truth hierarchy, evidence commands run
  with exact results, searched/not-searched), reconstruction (diagram +
  table), layer verdicts, findings grouped by layer (severity descending
  within layer), cross-machine interactions, coverage and limitations
  (unverified items, inferred-intent assumptions, unrun commands).
- Presenting the report changes no code. Recommendations are advice in
  Modes A/B; in Mode C they scope the Workflow F fixes, applied only
  after the document exists.

## Stage-2 / Modes B/C handoff (audit document)

Trigger: Mode A — a later explicit request in the same conversation to
create the document (materialized from the Stage-1 report without
re-auditing), or an explicit follow-up upgrade. Modes B/C — the user
selected B or C in the mandatory start prompt (the C-without-document
override suppresses the document instead); no confirmation round-trip.
The document is a
**rendition** of the full audit report (the Stage-1 chat report in Mode A;
the assembled report in Modes B/C) — it changes no fact, severity, slug, or
caveat. Mode C exception: after creation the document is the loop record —
as-found sections stay verbatim while labelled loop sections are appended
(see `fix-and-reaudit-loop.md`).

### Path and filename

1. A user-named path wins over everything below; state it in Step 0 and
   preselect Mode B (or Mode C when fix is also requested) as the
   recommended option in the start prompt. Otherwise probe target-repo
   conventions first: existing
   `docs/audits/`, `docs/reports/`, or a local audit-report pattern wins
   over any default here.
2. Default: `docs/audits/<machine-slug>-state-machine-audit-<YYYY-MM-DD>.md`
   (lowercase kebab, date = audit run date). One document per audit run.
3. An existing file at the selected path that this run did not create is
   never overwritten — stop and ask (different date or suffix), unless the
   user explicitly said overwrite/replace/update that file. A separate
   later audit run is a new dated snapshot; link supersession only if the
   target repo has that convention. Re-audit cycles inside one Mode C run
   are **not** new snapshots: they update this run's own document.

### With `standardize-markdown-docs` available

- Classify the output as a **research/audit report**: universal rules
  only, no ADR/spec/RFC/plan skeleton forced onto findings. (Its mode
  "Audit-only" is a _document-format_ checklist — a final verification
  gate for the generated file, never a re-grading of machine findings.)
- Generate the new file under its preservation discipline, treating the
  Stage-1 report as the source: inventory slugs, severities, diagram,
  table, findings, dates, and caveats; map sections before moving
  anything; keep substance verbatim; drop or merge nothing silently.
- This skill's `assets/audit-report.template.md` remains the audit
  skeleton; the companion governs document mechanics (frontmatter,
  headings, fences, placement) and the final format check. In Mode C the
  companion governs initial generation and the closing format check;
  per-cycle loop appends preserve its document mechanics without a full
  regeneration.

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
  field and carry the meaning in the body header instead. In Mode C the
  document is created mid-loop, so status never claims the run is finished
  or `accepted`; progress and termination live in the body's loop
  sections.
- `date` — document creation date (`YYYY-MM-DD`), immutable. The audit
  run date is stated in the body scope header and preserved verbatim
  from Stage 1 even when Stage 2 happens on a later day.
- `owner` — only if known from repo evidence or the user; omit if
  unknown. Never invent.
- `subsystem` — optional domain field, filled only when detection
  evidence names the subsystem exactly; otherwise omit.
- No `title:` key — the H1 carries the title.

### Preservation verification

Before reporting document creation done (Mode A Stage 2, Modes B/C, and
the Mode C initial document): search the generated file for every finding
slug, state/event name set, and severity count from the report inventory,
and confirm the diagram and table are present in full. At Mode C loop
close, verify again: all slugs including appended loop discoveries, loop
sections, and the final-state diagram/table. Report to the user: the
path, which route generated it (companion skill or fallback template),
and which checks actually ran (preservation search; companion format
checklist when applicable) — with exact results, and unrun checks named
as unrun.

### Mode C commit grouping (summary)

Detail lives in `fix-and-reaudit-loop.md`; the grouping rule itself:

- Authorized cycle commits group by audit→fix cycle: each commit contains
  that cycle's document state plus that cycle's fixes (`audit + fixes`,
  `reaudit + fixes`, …), executed at cycle end after the verification
  gate.
- Blocked or unverified cycles never commit; a no-fix SOUND cycle is the
  sole docs-only closing commit.
- Subjects name the cycle and its findings descriptively — full slugs
  when they fit the target repo's conventions, otherwise short
  state-event-defect phrases (full slugs always in the cycle log).
- Without commit authorization, commit nothing and report the prescribed
  per-cycle file sets and proposed subjects.
- Never amend, squash, or rebase a cycle commit, and never bypass hooks.

## Anti-patterns

- Calling a machine "correct" without the scope/evidence qualifier.
- Merging the machine verdict (UNSOUND/CONDITIONAL/SOUND) with any
  document-format verdict, or letting the companion's PASS/FAIL language
  re-grade findings.
- Renaming or reusing finding slugs, re-grading severities, or dropping
  inferred caveats during Stage 2.
- Inventing owners, dates, paths, subsystem names, or intended
  transitions to complete a template field.
- Fixing in Mode A/B, fixing an inferred or NOT-VERIFIABLE finding, or
  bundling a fix into an in-progress audit without Mode C selection (or a
  same-conversation follow-up upgrade).
- Committing Mode C phases separately (a report commit, then a fixes
  commit for the same cycle), amending or squashing cycle commits, or
  committing a blocked/unverified cycle.
- Letting loop updates rewrite as-found evidence or rename/reuse slugs.
