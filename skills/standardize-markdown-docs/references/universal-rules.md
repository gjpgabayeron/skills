# Universal rules

The shared standard every document under this skill obeys, whatever its
type. Project conventions (precedence 2–3 in `SKILL.md`) override any rule
here — adapt the _values_ into the project's existing metadata place,
template, and directory.

## Classification first

Pick the type before picking sections. When two fit, the deciding question
is in the right-hand column.

| Type                  | Use when                                                         | Deciding question                                        |
| --------------------- | ---------------------------------------------------------------- | -------------------------------------------------------- |
| ADR                   | One decision, already made, is being recorded                    | Is the choice settled and costly to reverse?             |
| RFC / design doc      | A design is proposed and still open for debate                   | Does this need discussion _before_ anyone decides?       |
| Spec                  | What must the system do, verifiably?                             | Are there testable requirements / acceptance criteria?   |
| Plan                  | How and in what order will agreed work happen?                   | Are there sequenced tasks with owners/files?             |
| Research report / PRD | Findings, or product outcomes without technical requirements yet | Universal rules only in v1 (PRD → lightweight Spec tier) |
| Any other markdown    | README, runbook, changelog, tutorial…                            | Universal rules only; no template here owns these        |

Wrong-type documents are the most common audit failure: a spec written as
a narrative essay, a plan with no tasks, an ADR arguing a proposal that was
never decided. If classification is ambiguous, ask (Step 0).

## Markdown dialect and mechanics

- **Dialect: GitHub Flavored Markdown**, stated explicitly wherever this
  skill's output relies on tables or task lists (CommonMark core has
  neither). Do not use syntax GFM lacks.
- One `#` H1 per document (the title); heading text in sentence case;
  never skip a heading level.
- Descriptive link text — never "click here" or a bare "this"; relative
  links for in-repo documents; link, don't copy, related specs/plans/ADRs.
- Fenced code blocks carry a language tag when the language is known.
- Tables only for genuinely tabular data (options compared, risks, status,
  traceability) — not prose forced into columns.
- Dates are ISO `YYYY-MM-DD`, unambiguous in every locale.

## Prose style (subset, not an import)

Active voice; second person where the text addresses a reader who acts;
present tense. Headings name the content (noun phrases for concepts,
bare-infinitive forms for task sections in plans). This is a deliberately
small subset of the Google/Microsoft style guides — do not import either
guide wholesale, and a project's own style guide wins over this subset.

## Normative keywords

One regime, stated once per document that needs it:

- In **normative sections** — spec `FR-###` requirements, RFC proposals —
  use RFC 8174 uppercase keywords sparingly, defined by this boilerplate
  near the top of the document:

  > The key words MUST, MUST NOT, REQUIRED, SHALL, SHOULD, SHOULD NOT,
  > RECOMMENDED, MAY, and OPTIONAL in this document are to be interpreted
  > as described in RFC 2119.

  Prefer `MUST` for testable requirements; `SHOULD` only where deviation
  is acceptable, and then the rationale for deviating belongs in the text.

- Everywhere else, plain words: "must" (required), "recommend" (advised),
  "can"/"optional" (allowed).
- `shall` and lowercase normative `should` are banned in requirements —
  ambiguous in both regimes. EARS-style "shall" statements are rewritten
  with `MUST` (see `spec.md`).

## Frontmatter core

YAML between `---` lines where the project uses it; where it does not, the
same values appear as a short metadata block under the H1. There is no
universal frontmatter standard — this is the skill's minimal owned schema,
not a site-system key set (never emit Docusaurus/MkDocs-specific keys
unless the project already uses that system, and then its keys win).

| Field                          | Rule                                                                                                                  |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `status`                       | From the vocabulary table below. Required for new docs.                                                               |
| `date`                         | Creation date, `YYYY-MM-DD`. Immutable.                                                                               |
| `owner`                        | Accountable person or team. Never invented — omit or ask. (ADRs use `decision-makers` instead; see `adr.md`.)         |
| `updated`                      | Optional, full tier only. Set only on material change (status, scope, decision) — not typos.                          |
| `supersedes` / `superseded-by` | Relative link or document ID of the predecessor/successor. Required when applicable; both directions kept consistent. |

Title is the H1, never duplicated into a `title:` key unless the local
site system requires it. Per-type extras (ADR decision-makers, RFC
deciders) live in their own references and are never universal.

## Status vocabulary

One core lifecycle, per-type extras. Values are lowercase single words;
successor identity goes in `superseded-by`, never embedded in the status
string.

| Value         | Meaning                                                       | ADR | RFC | Spec | Plan |
| ------------- | ------------------------------------------------------------- | --- | --- | ---- | ---- |
| `draft`       | Being written, not yet reviewed                               | —¹  | ✓   | ✓    | ✓    |
| `in-review`   | Out for comment/decision                                      | —¹  | ✓   | ✓    | ✓    |
| `proposed`    | Awaiting a decision (ADR records: covers draft/in-review)     | ✓   |     |      |      |
| `accepted`    | Decided / baselined; implementation may proceed               | ✓   | ✓   | ✓    |      |
| `implemented` | Spec's requirements are delivered                             |     |     | ✓    |      |
| `active`      | Work is executing against this plan                           |     |     |      | ✓    |
| `completed`   | Plan executed; historical record                              |     |     |      | ✓    |
| `cancelled`   | Plan will not be executed                                     |     |     |      | ✓    |
| `rejected`    | Formally considered and turned down                           | ✓   | ✓   |      |      |
| `withdrawn`   | Author pulled it before a decision (distinct from `rejected`) |     | ✓   |      |      |
| `deprecated`  | No longer current; successors preferred                       | ✓   | ✓   | ✓    | ✓    |
| `superseded`  | Replaced by a linked successor document                       | ✓   | ✓   | ✓    | ✓    |

¹ ADRs created from an already-made decision start at `accepted`; an ADR
recorded while the decision is pending is `proposed` until decided.

Allowed movement is forward along the lifecycle, plus terminal exits. A
document never moves back to `draft` to hide its history — supersede it.

## Lifecycle by type

- **ADR / accepted RFC — frozen records.** After acceptance, substantive
  change means a _new_ document that supersedes the old. Permitted edits
  to the frozen record: status, successor links, typos, broken-link fixes.
- **Spec — living until baselined, then controlled.** While `draft` /
  `in-review` it changes freely. Once `accepted`, material changes are
  recorded visibly (amendment note or change section with date), never
  silently edited; a replaced spec is `superseded`, not rewritten.
- **Plan — living through execution, then frozen.** Checkbox and progress
  updates are expected while `active`. On `completed`/`cancelled` it
  becomes history: stop editing it as if it were live truth; write a new
  plan for follow-up work.

Universally: superseded documents are retained at their original path,
numbers and IDs are never reused, and successor links are maintained in
both directions.

## Naming and indexing defaults

Suggested only — local convention wins, and existing files are never
renamed to match. All filenames lowercase kebab-case.

| Type | Suggested default when the project has none                                                           |
| ---- | ----------------------------------------------------------------------------------------------------- |
| ADR  | `docs/adr/NNNN-slug.md` — see `adr.md` for lazy creation, scan-and-increment, multi-context placement |
| RFC  | `docs/rfcs/NNNN-slug.md`, same numbering discipline                                                   |
| Spec | `docs/specs/<feature-slug>.md`                                                                        |
| Plan | Shares the spec's feature slug: `docs/specs/<feature-slug>-plan.md` beside its spec                   |

Indexes: update an existing index whenever this skill adds or transitions
a document it lists. Do not create a competing index, and do not create an
ADR index by default (Matt Pocock's format prescribes none); suggest one
when a numbered registry becomes hard to browse or the user asks.
