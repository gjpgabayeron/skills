# Roadmap and expansion — supporting another stack/language

Loaded when: detection finds a stack this skill does not support, or the
maintainer is planning to extend support. This file is the expansion
contract. It promises no dates and no version numbers; a candidate listed
here is **not** supported until every gate below has passed and the status
table is updated in the same change.

## Status (Dec 2026)

| Stack                                                                | Status                             | Scope                                                                                                                                                       |
| -------------------------------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node / TypeScript (React web: Vite, Next.js; React Router framework) | **Supported (v1)**                 | Ops baseline per `node-typescript.md`, `react-web.md`, `node-lint-format-hooks.md`, plus the shared agent-rules/editor/branching modules below              |
| Rust                                                                 | **Supported (v1)**                 | Ops baseline only per `rust-operations.md` (no app generation), plus the shared agent-rules/editor/branching modules below                                  |
| Python                                                               | Candidate — evaluate, not promised | Likely shape: `uv`/venv detection, formatter+lint wiring (`ruff`), typecheck, hooks, CI. Tool choices are _not_ settled until the gate procedure below runs |
| Go                                                                   | Candidate — evaluate, not promised | Likely shape: `gofmt`/`go vet` or `golangci-lint` wiring, module-aware CI. Same caveat                                                                      |
| JVM, .NET, PHP, Elixir/Erlang, mobile/native toolchains, others      | Unscheduled                        | Revisit only when the maintainer has repeated real projects in the stack                                                                                    |

## Behaviour today for unsupported stacks

Report the detected stack and its existing ops state, preserve it untouched,
and offer the stack-agnostic Git baseline (init-if-absent, `.gitignore`
merge, `.editorconfig` merge) only as an explicitly scoped partial step —
plus the stack-agnostic slice of the new modules where detection supports
it (branching section, `AGENTS.md` with no invented commands, `.vscode/`
only with a detectable formatter; license creation stays gated on an
explicit pick). Never transplant Node/Rust tooling rules onto another
stack by analogy, and never claim support from this file alone.

## Expansion gates (all must pass, in order)

Driven by the repository's authoring standard (§1 differentiation gate):

1. **Genuine repeated personal reuse.** The maintainer actually starts
   projects in the candidate stack repeatedly — popularity signals or
   hypothetical users do not pass this gate. If the honest answer is "not
   really", stop: an undifferentiated skill is a maintenance liability.
2. **Incumbent search.** Search skills.sh/GitHub for existing skills for
   this stack, read the closest ones **in full** (trigger, body, references)
   — not titles. If an incumbent already owns the narrowed flow below, stop
   or narrow further; never build a near-duplicate.
3. **Differentiation statement.** The new support must fit this skill's
   narrowed scope: detect-first ops baseline (init → hooks → lint/format/
   typecheck/test wiring → CI running the local commands → editor settings
   → agent rules → verify), greenfield + retrofit, **no application
   generation**, explicit deferral of what framework generators own. Write
   the one-paragraph differentiation
   where the maintainer reviews it (session report / PR), not as marketing
   copy inside the skill.
4. **Primary-source research.** Verify every tool claim against official
   docs/registries, date-stamped (⚠ snapshot table in
   `provenance-and-versions.md` gains the new stack's rows in the same
   change). Community conventions labelled as such.
5. **Detection before instructions.** Step-0 probes for the stack must be
   unambiguous files/commands (the way `cargo metadata` and lockfiles are).
   Legacy/deprecated tooling in the stack gets detect-and-report behaviour,
   mirroring the CRA/Remix precedent — designed now, not discovered later.
6. **Ops separable from app generation.** If stack setup can't be separated
   from generating an app (framework choice, scaffolder-owned config), that
   part stays deferred to the stack's own generators; this skill wires only
   the surrounding ops layer. Hybrid composition with existing stacks
   (e.g. a Rust+Python service) must be considered before writing
   single-stack instructions.
7. **Full-repo integration, then gates.** In one change: SKILL.md Step-0
   rows + decision points + reference-load-map entries, the new reference
   file(s) in the established style (title + "Loaded for", provenance,
   assets adapt-never-copy-blind), asset templates, examples with a
   near-miss for the new stack, a status-table flip here, README/CHANGELOG/
   `skills.sh.json` updates — followed by the repo's validation gates
   (validator, listing/discovery, trigger tests on both agents,
   collision re-check) as recorded runs, not assertions.

## Sequencing notes

- Candidates are evaluated in the order real usage appears, not in table
  order. Python before Go only because the maintainer's Node-adjacent
  service work makes it the likelier first candidate — a judgement call,
  revisable when gate 1 evidence says otherwise.
- One stack per change: each addition is reviewable, revertible, and its
  trigger surface never grows by more than one stack at a time.
- If a gate fails mid-evaluation, record _which_ gate and why in the
  session report, and leave this table unchanged. A failed evaluation is a
  successful outcome of the gate, not wasted work.
