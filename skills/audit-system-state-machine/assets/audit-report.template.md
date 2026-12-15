<!-- Audit report template — adapt after detection, never copy blind.
     Delete this comment. Fill every placeholder or explicitly mark it
     (none / N/A with reason). Finding IDs are assigned before Stage 1
     and never renumbered. Frontmatter: delete owner/subsystem lines
     when unknown — never invent them. -->

---

status: completed
date: {YYYY-MM-DD}
owner: {person or team — omit this line if unknown, never invent}
subsystem: {exact subsystem name from detection evidence — omit this line if not evidenced}
---

# {Machine name} state machine audit

> **Overall result: {UNSOUND | CONDITIONAL | SOUND within audited scope and evidence}**
> Findings: {n} critical · {n} high · {n} medium · {n} low · {n} info

## Audit scope and method

- Machine(s) audited: {name(s) and form — explicit FSM / enum-status /
  persisted lifecycle / flag-cluster / spec-only}
- Audit unit: {the named machine, or tightly-coupled pair and why}
- Boundary — included: {paths/modules, writers, persistence}
- Boundary — excluded: {neighbouring machines/modules and why}
- External dependencies: {queues, webhooks, timers, operators, other systems}
- Source-of-truth hierarchy used: {spec/model > docs/tests > code patterns — as applied}
- Evidence commands run: {exact command → result, or "none run — reason"}
- Searched: {directories/modules/artefacts covered}
- Not searched: {skipped areas and why}

## Reconstructed state machine

### {Machine name}

```mermaid
stateDiagram-v2
    [*] --> {Initial}
    {From} --> {To}: {event [guard] / action}
    {To} --> [*]
```

{Legend line, only when inferred/uncertain transitions are marked:
"Labels marked (inferred)/(uncertain) have no direct code/spec evidence —
see table Certainty column." Delete this note otherwise.}

| #   | State | Event | Guard | Action / side effects | Next state (or rejection) | Evidence    | Certainty                        |
| --- | ----- | ----- | ----- | --------------------- | ------------------------- | ----------- | -------------------------------- |
| 1   | …     | …     | …     | …                     | …                         | `path:line` | confirmed / inferred / uncertain |

{Repeat the subsection per machine in the audit unit.}

## Layer verdicts

| Layer             | Verdict                      | Basis                                              |
| ----------------- | ---------------------------- | -------------------------------------------------- |
| Structural        | PASS / FAIL / NOT-VERIFIABLE | {one line: finding IDs or the unverifiable reason} |
| Semantic / safety | PASS / FAIL / NOT-VERIFIABLE | {one line}                                         |
| Verification      | PASS / FAIL / NOT-VERIFIABLE | {one line}                                         |

## Findings

### Structural findings

#### SM-001: {defect title in machine terms}

- Severity: {critical | high | medium | low | info}
- Confidence: {confirmed | inferred — basis}
- Evidence: {`path:line`; spec line for intent, where applicable}
- Affected: {state(s), event(s), transition-table row(s)}
- Impact: {consequence if unaddressed}
- Recommendation: {cheapest sufficient remedy}

{Repeat per finding, severity descending. Write "None." when empty.}

### Semantic / safety findings

{Same finding shape. Write "None." when empty.}

### Verification findings

{Same finding shape. Write "None." when empty.}

## Cross-machine interactions

- {Emitted/consumed events, ordering assumptions, shared fields — or
  "None found within the audited boundary."}

## Coverage and limitations

- Not verifiable: {checks that could not be evidenced, and why}
- Inferred intent: {behaviours assumed, with their basis rung}
- Commands not run: {what was not executed and why}
- Audit date: {YYYY-MM-DD — differs from frontmatter date only when
  Stage 2 was generated on a later day}
