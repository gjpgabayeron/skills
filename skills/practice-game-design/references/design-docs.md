# Design Documents: One Page, Decisions and Proof

The goal is not paperwork. A light design record keeps the team aligned, stops
the same question being reopened, and makes each feature observable enough to
verify. Keep the record proportionate to the task: a mechanic change may need
three lines, not a full suite. Formatting and status headers for ADR/spec/plan
documents belong to `standardize-markdown-docs`; this file covers the
game-design content.

## One-page GDD

Start with one page. Expand only when a section has real decisions or risk. Use
project terminology and keep a single source of truth for each fact.

```text
# <Game> — One-page design

## Summary
Pitch (1-2 sentences) | Experience goal | Platform(s) | Audience | Session length
Scope target (prototype / vertical slice / full) | Current stage

## Pillars (3-5)
- <Name>: <what it means for the player>; rejects <what the game will not do>.

## Core loop
Moment-to-moment: <verb, feedback, reward, repeat>
Session: <why start / stop / return; typical length>
Progression: <what changes across runs or levels>

## Feature index
| ID | Feature / content | Type | Pillar served | Owner | Status |
| --- | --- | --- | --- | --- | --- |

## Milestones
| Milestone | Date / target | Exit condition (observable) |

## Decisions
| ID | Date | Decision | Alternatives rejected and why | Affects |
| --- | --- | --- | --- | --- |

## Open questions
| ID | Question | Blocks | Owner | Needed by |

## Change log
- <date> <what changed and why>
```

Rules:

- **Pitch and experience goal are different.** The pitch tells someone why to
  play; the experience goal says what the player should feel and do during play.
- **Pillars settle choices.** A pillar that cannot reject a plausible feature is
  a mood, not a design pillar. Four sharp pillars beat ten broad values.
- **Core loop has a time scale.** Describe a moment (seconds), a session
  (minutes), and progression (runs/levels/hours). Write what the player does and
  receives.
- **Feature types are limited.** Mechanic, system, screen, content set, platform
  concern. If an item is actually a milestone, dependency or bug, label it so.
- **Status vocabulary is shared.** `idea` -> `designed` -> `in progress` ->
  `implemented`; after any design change use `changed: code pending`; removed
  features use `cut`. Never use "done" when code and design disagree.
- **One fact, one home.** Link to shared definitions or gameplay rules instead
  of maintaining competing copies. Some repetition for standalone readability is
  fine; duplicate rules with different wording are not.
- **Size follows risk.** A one-mechanic prototype needs a brief and a few
  decisions. A vertical slice needs the feature index and acceptance criteria. A
  live game needs versioning and migration notes.

### Feature entry checklist

For each feature or mechanic, be able to answer:

1. Which pillar and which loop layer does it serve?
2. What does the player do, decide, receive and risk?
3. What are the inputs, rules, states and edge cases?
4. What feedback tells the player the result (visual, audio, haptic, UI)?
5. What are the tuning values, units and starting point?
6. What are the dependencies and what can fail?
7. How will we observe that it works, in one or more acceptance criteria?

If a feature has no answer for 1, challenge whether it belongs. If it has no
answer for 7, it is not ready to build.

## Decision log

Keep decisions append-only in meaning, even if the document is edited. Each
entry has a stable ID (for example `D-014`); IDs are never reused for a
different decision. Record the choice, the alternatives considered, why they
were rejected, the affected features or documents, the date, and the owner if
there is more than one.

Record reversible details inline with the feature; log a decision when a
reasonable alternative existed and someone would later ask why. If a decision is
reversed, add a new entry that references the old one. Do not silently rewrite
history.

## Acceptance criteria and proof

An acceptance criterion describes observable behavior, not an implementation
task.

Good forms:

- "A fresh profile on a 1280x720 window sees all menu labels without scrolling;
  the first enabled button has a visible focus ring." (Then capture/check at
  that size and at 1920x1080 or stated targets.)
- "Pressing jump within 100 ms before landing starts a jump on the landing
  frame." (Then test the timing in a frame-controlled run and inspect the log or
  state.)
- "A 3-wave win state survives quitting and reloading in the packaged build."

Weak forms to rewrite: "jump feels good", "add coyote time", "test the
inventory", "responsive UI". Each hints at a mechanism or task but not an
observable outcome.

Separate three evidence classes and state which one supports a claim:

- **Automated check:** headless test, static check or scripted assertion with a
  meaningful failure exit code. Good for rules, data and state; does not prove
  feel or fun.
- **Observed behavior:** frame capture, video, telemetry or manual session
  showing the behavior at the stated resolution/device. Check that the
  screen/behavior is not only a stub or an empty log.
- **Play evidence:** a fresh player's behavior supports the intended experience.
  One session is a signal, not proof.

Proof rules:

- Attach every acceptance criterion to the evidence type that will demonstrate
  it.
- Before trusting a check, break the behavior or assertion on purpose and
  confirm the check fails. Then restore it. A check that always passes proves
  nothing.
- A passing script load or scene launch does not prove the feature works; scan
  the log and exercise the behavior.
- Name any criterion not yet verified and what would verify it.

## Open questions and change log

Keep open questions few and actionable: question, what it blocks, who can answer
it, and when the answer is needed. Close a question by adding a decision, then
move it out of the open list; do not leave answered questions to look active.

The change log explains design shifts in one line each: what changed, why, and
what evidence or decision triggered it. It protects future readers from
wondering whether the current document always said that.

## What not to add

- No lore dump inside the GDD unless narrative choices affect mechanics.
- No final engine architecture or file tree during design exploration; add a
  thin implementation note only when a decision constrains the build.
- No duplicate task tracker. Link tickets/external tools or keep a short index
  if no tracker exists.
- No giant market research section without current, cited sources. Label
  unverified assumptions; do not invent traction, budget, competitor numbers or
  uniqueness.
