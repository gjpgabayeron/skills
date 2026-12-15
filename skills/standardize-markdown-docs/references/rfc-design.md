# RFC / design doc reference

An RFC proposes a design that is **not yet decided** and structures the
debate that decides it. That is the whole boundary with an ADR: RFC =
proposal open for discussion; ADR = the single choice recorded after it's
made (often emerging from an accepted RFC, which it then links to). A
document arguing for acceptance is an RFC wearing an ADR's clothes — the
audit flags it.

Hybrid basis: Rust RFCs' prescribed sections (the comparability spine)
with Google design-doc anatomy (goals/non-goals, sketch-level design,
cross-cutting concerns). Process machinery — comment periods, voting,
stages — is the project's own; this format prescribes nothing about how a
proposal gets accepted locally.

## Skeleton

| Section                 | Lightweight | Full | Purpose                                                                                                     |
| ----------------------- | ----------- | ---- | ----------------------------------------------------------------------------------------------------------- |
| Summary                 | ✓           | ✓    | The proposal in a paragraph; a reader who stops here knows what is asked                                    |
| Motivation              | ✓           | ✓    | The problem, why now, cost of doing nothing                                                                 |
| Goals / Non-goals       | ✓           | ✓    | Non-goals are plausible goals explicitly excluded — not negated goals ("shouldn't crash" is not a non-goal) |
| Proposal                | ✓           | ✓    | The design itself                                                                                           |
| Alternatives considered | ✓           | ✓    | Genuine alternatives and why they lost; "do nothing" included                                               |
| Drawbacks / risks       | —           | ✓    | Honest costs, including cross-cutting ones (security, privacy, observability)                               |
| Unresolved questions    | ✓           | ✓    | Open issues blocking or not blocking acceptance — labelled each way                                         |
| Future possibilities    | —           | ✓    | Deliberately deferred follow-ups, so they stop haunting the present decision                                |

## The Proposal section

- **Guide-level first** (full tier): what a user/operator experiences,
  explained without implementation detail — the level a reviewer needs to
  judge whether the proposal solves the motivation.
- **Reference-level second** (full tier): the concrete design — components,
  interfaces, data, constraints — at sketch depth. An RFC argues shape and
  contracts; exhaustive API schemas belong in the spec the RFC spawns.
- A system-context diagram earns its place in the full tier when component
  boundaries are the argument. Diagrams use the project's own tooling;
  this format mandates none.
- Lightweight tier merges guide/reference into one Proposal and drops
  Drawbacks/Future — it does not drop Alternatives or Unresolved questions;
  those two are what make an RFC an RFC.

## Normative language

Proposal requirements use the keyword regime from `universal-rules.md`
(uppercase RFC 8174 in the Proposal, plain language elsewhere). Goals are
stated measurably enough that acceptance can be checked later — "make
checkout fast" becomes a goal only with its metric, or it stays motivation
prose.

## Acceptance and freeze

`draft` → `in-review` → `accepted` | `rejected` | `withdrawn`
(author-pulled before decision). On acceptance the RFC freezes: minor
clarifications and status/link fixes only. A substantial design change is
a **new RFC superseding the old** (both retained, cross-linked per
`universal-rules.md`) — never a silent rewrite of an accepted proposal's
record. Decisions that fall out of an accepted RFC and meet the ADR gate
(`adr.md`) get their own lightweight ADR linking back here.
