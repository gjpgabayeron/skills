---
name: standardize-markdown-docs
description: 'Standardize Markdown planning docs (ADRs, specs, implementation plans, RFC/design docs) with uniform frontmatter, status, naming, headings, and lightweight/full templates. Use when drafting or creating an ADR/architecture decision record, technical or functional spec, implementation plan, or RFC/design doc; retrofitting or normalizing an existing planning doc without changing its facts or decisions; or auditing one against this standard without editing. Do not use for implementing code or gated spec-driven workflows, README/tutorial/changelog authoring from scratch, Godot AGENTS.md ops, scaffold-time PR templates, Figma component docs, or domain-modeling/glossary interviews.'
license: MIT
---

# Standardize Planning Documents

The format standard for the documents AI produces before code exists:
ADRs, specs, implementation plans, and RFC/design docs. One skill package,
format only — uniform frontmatter, status lifecycle, naming, and headings
across those types, with a lightweight tier by default and a full tier when
the stakes demand it. It prescribes what a document _contains and how it is
structured_; it does not prescribe a gated implementation workflow, a
repository layout, or whether a decision deserves recording — those stay
with the project and with workflow skills (see Refusal and deferral).

This skill complements, and does not replace, workflow suites that own
specify→plan→implement processes (e.g. Spec-Kit-style flows, addyosmani's
`spec-driven-development`, riekelt's `technical-writing` suite) and Matt
Pocock's `domain-modeling`, which owns whether/when an ADR is warranted.
Given a document to create, retrofit, or audit, this skill makes its format
consistent and reviewable.

## Precedence (highest first)

1. The user's explicit instruction in this conversation.
2. Project standards already in the repo: `AGENTS.md`/conventions docs, an
   existing doc template, site system (MkDocs/Docusaurus/Jekyll) frontmatter
   rules, an existing ADR/spec/RFC directory, index, or status vocabulary.
3. Patterns observable in the repo (existing planning docs, naming, links).
4. This skill's defaults (suggested only where 1–3 are silent).
5. Community conventions — labelled as such, never presented as official.

**Operating rules.** Local conventions win: adapt this standard into the
project's existing metadata place, template, and directory — never layer a
competing one. Never invent owners, dates, decision-makers, facts, file
paths, or requirements; ask, or omit the field. Retrofit preserves every
fact, decision, rationale, and link in the source; audit changes nothing.
Superseded documents are retained and linked, never deleted, and numbers
are never reused. Default to the lightweight tier; escalate only on the
stakes triggers in Step 0.

## Step 0 — Detect before writing (always)

| Signal                  | File / probe                                                                                                                                                        | What it decides                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Request shape           | Wording: "record a decision" / "propose a design" / "spec the feature" / "plan the work" / "fix this doc's format"                                                  | Doc type, or audit/retrofit mode                                    |
| Existing doc            | The target file, if any: headings, frontmatter, status line, length                                                                                                 | Retrofit mapping; what to preserve                                  |
| Doc conventions         | `docs/adr/`, `docs/decisions/`, `docs/specs/`, `docs/rfcs/`, templates under `templates/` or `.github/`                                                             | Directory, numbering, index, metadata place                         |
| Site system             | `mkdocs.yml`, `docusaurus.config.*`, `_config.yml`                                                                                                                  | Whether YAML frontmatter already means something locally            |
| Status/index in use     | Existing planning docs' status words; an index/README listing them                                                                                                  | Map the unified vocabulary; update, never compete with, the index   |
| Related docs            | Links between the spec, plan, ADRs, RFC for this work                                                                                                               | Cross-links to add; supersession pairs                              |
| Domain-modeling signals | Root `GLOSSARY.md`, `GLOSSARY-MAP.md`, per-context `docs/adr/`                                                                                                      | Multi-context ADR placement; interview belongs to `domain-modeling` |
| Neighbour deferrals     | `project.godot` (Godot ops); a scaffold-time PR-template ask; Figma system files                                                                                    | Stop and defer per Refusal and deferral                             |
| Tier triggers           | Irreversible/costly to reverse; multi-team, public API, data-model, security/privacy/compliance impact; contested alternatives; long-lived baseline others build on | Lightweight vs. full tier (any one trigger escalates)               |

_Done when:_ the doc type (or ambiguity), mode, tier, and the project's
existing conventions are stated from file evidence, and no decision the
repo already answers gets re-asked. If the doc type is genuinely ambiguous
(e.g. ADR vs. RFC for a still-open proposal), ask one question — RFC is a
proposal still open for debate, ADR records a made decision.

## Decision points — detect or ask, never silently assume

- Doc type or tier genuinely ambiguous → ask once, with the detection
  evidence; never guess a heavyweight template into existence.
- An ADR request that fails the three-test gate (hard to reverse **and**
  surprising without context **and** a real trade-off;
  `references/adr.md`) → say so and offer the lighter home (a note in the
  spec/plan); the user's explicit instruction still wins if they insist.
- Retrofit that would drop, merge, or move sections → show the mapping
  before editing (`references/audit-and-retrofit.md`); content is never
  silently deleted.
- Missing owner/date/decision-makers → omit the field or ask; never invent.
- Research-report or PRD-shaped requests → universal rules only in v1
  (`references/universal-rules.md`); a PRD uses the lightweight Spec tier.

## Workflows

### A. Generate a new document

1. Classify (Step 0) and pick type + tier. Load the type reference:
   ADR `references/adr.md`, Spec `references/spec.md`, Plan
   `references/plan.md`, RFC `references/rfc-design.md`; load
   `references/universal-rules.md` for frontmatter/status/naming.
2. Gather only the facts the template needs that detection cannot supply.
   Unanswered requirements become `NEEDS CLARIFICATION` markers in a spec,
   never invented answers.
3. Adapt the matching `assets/` template (remove guidance comments and
   unused full-tier sections for lightweight). Write the mandatory core
   first; add optional sections only when they earn their place.
4. Place it per local convention or the suggested defaults; cross-link the
   spec ↔ plan ↔ ADR/RFC set and any supersession pair, both ways.
5. Verify with the audit checklist (`references/audit-and-retrofit.md`)
   before reporting: skeleton, status/date, links, keyword discipline.

_Done when:_ the file exists in its conventional place, core sections are
present, every placeholder is filled or explicitly marked, links resolve,
and the audit checklist passes.

### B. Retrofit an existing document

1. Read the document in full. Inventory what must survive: facts,
   decisions, rationale, rejected alternatives, links/anchors, status
   history.
2. Show the old→new section mapping first when restructuring is needed;
   get approval before dropping or merging anything (user already naming
   the exact fix counts as approval for that fix only).
3. Rewrite into the type's skeleton preserving content verbatim in
   substance; flag orphaned content instead of deleting it silently.
4. Re-run the audit checklist, then report a mapping table: kept / moved /
   flagged — never "cleaned up" without saying what moved where.

_Done when:_ every inventoried fact, decision, and link is present in the
output (spot-check by searching key terms), and the report says where each
old section landed.

### C. Audit only (no edits)

1. Load `references/audit-and-retrofit.md`; classify the doc and tier it
   _should_ be, independent of what it currently is.
2. Run every applicable check; report `PASS | FAIL | N/A` per check with
   line evidence, then deviations, then a verdict
   (conformant / conformant-with-deviations / non-conformant).
3. Edit nothing. If asked to fix findings afterwards, that is Workflow B.

_Done when:_ the report covers all applicable dimensions (type/tier,
frontmatter/status, skeleton, testability for specs, naming/links,
keyword discipline, lifecycle) and the file is untouched.

### D. Lifecycle transition

1. Status changes (draft → in-review → accepted, completed, superseded):
   update `status` (and `updated` when material), never the creation
   `date`.
2. Superseding: create the successor, link both ways
   (`supersedes`/`superseded-by`), set the old doc's status, cross-reference
   the old approach in the new doc's alternatives where the type has one.
3. Verify no number/ID was reused and every link still resolves; report
   the pair changed.

_Done when:_ both documents agree on status and links, and the superseded
record remains readable at its original path.

## Reference load map

| Task                                                                                                                             | Load                               |
| -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Classification, universal GFM/style rules, keyword regime, frontmatter core, status vocabulary, lifecycle, naming/index defaults | `references/universal-rules.md`    |
| ADR gate, core paragraph, full-tier improvements, Pocock deviations, placement/numbering, worked example                         | `references/adr.md`                |
| Spec tiers, FR/SC rules, acceptance scenarios, EARS phrasing, traceability                                                       | `references/spec.md`               |
| Plan anatomy, task format, phases, risks, rollout/rollback, completion freeze                                                    | `references/plan.md`               |
| RFC skeleton, guide- vs reference-level, goals/non-goals, RFC↔ADR boundary, freeze rule                                          | `references/rfc-design.md`         |
| Audit checklist and report shape; retrofit preservation procedure; lifecycle transitions                                         | `references/audit-and-retrofit.md` |

## Assets (adapt after detection — never copy blind)

| Asset                            | Use when                                                      |
| -------------------------------- | ------------------------------------------------------------- |
| `assets/adr-minimal.template.md` | Lightweight ADR (the default)                                 |
| `assets/adr-full.template.md`    | ADR with stakes triggers fired                                |
| `assets/spec.template.md`        | Spec; delete full-only sections for the lightweight tier      |
| `assets/plan.template.md`        | Implementation plan (lightweight and full share one skeleton) |
| `assets/rfc.template.md`         | RFC/design doc; guide/reference split is full-tier            |

## Examples

Trigger prompts (this skill should load):

- "Record this: we're standardising on Postgres for the billing service
  because the data model is settled and switching later would mean
  migrating live payment records. Hard to reverse, worth an ADR."
- "Write a spec for passwordless email login: FRs, acceptance scenarios,
  success criteria. Keep it lightweight — one service, reversible."
- "This plan doc is a wall of prose with no tasks. Retrofit it into our
  plan format without losing any decisions, and show me the mapping."
- "Audit docs/specs/checkout.md against your standard. Don't edit it —
  just report PASS/FAIL per check."

Near-miss prompts (this skill should **not** load):

- "Implement the passwordless login flow from this spec." → code
  implementation; this skill stops at the document.
- "Set up a spec-driven workflow with gated specify→plan→tasks steps for
  this repo." → workflow suites (Spec-Kit, `spec-driven-development`);
  this skill standardizes formats only.
- "Add the ops section to this Godot project's `AGENTS.md`." →
  `operate-godot-projects`.
- "Sharpen this ubiquitous term and add it to the glossary." →
  `domain-modeling` (the ADR _format_ here still applies if an ADR
  results).
- "Write a tutorial for the new CLI and a changelog entry." → universal
  rules at most; no template of this skill owns tutorials/changelogs.

## Refusal and deferral

Stop and ask, or defer, when:

- Detection shows a neighbour's surface: Godot project ops →
  `operate-godot-projects`; creating a scaffold-time PR template →
  `init-scaffold`; Figma system/component documentation →
  `govern-figma-design-systems`; an ADR-warranting _interview_ or glossary
  work → `domain-modeling`.
- The request is implementation, a gated spec-driven workflow, or
  brainstorming/research with no durable document → state the boundary,
  offer the document part this skill owns, hand the rest off explicitly.
- Retrofit/audit would require inventing missing facts, owners, or
  requirements → mark them, ask, or report as `NEEDS CLARIFICATION`.
- The ADR gate fails and no stakes trigger fires → recommend skipping the
  ADR (note in spec/plan instead); obey an explicit user override.

**Deferral shape:** state what was detected and what is missing, then the
cheapest next action.

> "Detected: `docs/adr/` exists with MADR-style frontmatter and an index.
> Next: I keep that placement/status mapping and write the ADR into it —
> no new YAML convention layered on top."
