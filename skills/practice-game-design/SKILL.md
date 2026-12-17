---
name: practice-game-design
description: >
  Game-development design and process guidance for developers using AI coding agents:
  shape a concept, experience pillars and core loop; run question-driven prototypes and
  evidence-based playtests; keep a one-page GDD and decision log; tune levels, game feel,
  UI/UX, accessibility, input, systems, audio and content; use genre starting points;
  and triage scope toward a verifiable release. Includes a Godot 4.x design-to-engine
  context and verification ladder (read the project's version first), while deferring
  Godot API/operations detail to operate-godot-projects. Use when designing, reviewing,
  prototyping, playtesting or rescoping a game, or turning a design decision into Godot
  scene, resource, signal, UI or export work. Do not use for store-specific publishing
  steps, non-Godot engines, Godot 3.x, or document formatting rules.
license: MIT
---

# Practice Game Design

A compact, instruction-only field manual for making game-design and process
decisions with an AI coding agent. It covers the loop from an idea to a
playable, verified slice: frame the experience, test the riskiest question,
playtest for evidence, record the decision, tune the relevant discipline, cut
scope, and check readiness. Godot 4.x is the only engine context; the skill maps
design decisions to Godot concepts and points to `operate-godot-projects` for
API and project-operation detail.

The guidance is a starting set of hypotheses and industry conventions, not proof
that a game is fun. The game's own brief, player evidence and the developer's
decisions win.

## Precedence

1. The user's explicit instruction and the game's approved design decisions.
2. Project documents: brief, GDD, decision log, AGENTS.md, playtest notes.
3. Observed game behavior and evidence the developer can show.
4. This skill's references and starter numbers.
5. Genre conventions and general industry advice, labelled as such.

Read the relevant project files and the current stage before proposing changes.
Ask only for a missing fact that blocks useful work; state reversible
assumptions clearly and keep proposals separate from approved canon.

## Use this skill

Use it to:

- Turn a rough idea into an experience statement, 3-5 pillars and a core loop.
- Frame a prototype around one risky question and decide keep, kill or retune.
- Plan and interpret a playtest without coaching the player.
- Write or repair a one-page GDD, feature index, decision log or acceptance
  criteria.
- Balance numbers, pacing, progression, economies, levels and encounters.
- Tune controls, input buffering, feel/juice, UI flow, accessibility and
  localization.
- Get genre-specific starting points and common failure modes.
- Triage scope, run a game-jam-style cut, or check release readiness.
- Map a design decision to Godot 4.x concepts and a verification step.

Defer or refuse engine specifics the skill does not own:

- Godot project setup, VCS/CI, export presets, security and API/pattern recipes
  go to `operate-godot-projects` (read its intent table and matching reference).
  This skill supplies the design intent and the thinnest engine mapping, not
  competing API docs.
- ADR/spec/plan/RFC document formatting and status conventions go to
  `standardize-markdown-docs`. This skill supplies game-design content, not
  markdown templates.
- Store-specific publishing steps (Steam/itch upload, pricing, tax,
  date-sensitive store rules) are out of scope; keep only release-readiness
  principles here.
- Non-Godot engines and Godot 3.x: do not give engine-specific facts. Godot 4.x
  guidance must match the version declared in the project's `project.godot`.
- Never invent market claims, trailer metrics, legal advice or evidence of fun.

## Operating workflow

### 0. Detect the ask, stage and project

Classify the request: **design** (what should the game do and feel like?),
**build** (implement a decided behavior), **review** (find problems in an
existing design or build), **rescue** (diagnose vague player complaints), or
**process** (GDD, scope, playtest plan). Read the relevant project files, code
and evidence first.

Identify the game's current stage: idea, prototype, vertical slice, production
or release candidate. A prototype answers a question; a vertical slice
demonstrates a representative experience. Do not give a full GDD to someone
asking for a mechanic tweak, or an architecture migration to someone asking a
balance question.

Note what is observable: platform, target session length, player count, input
devices, audience, team size/time, and the intended experience. If a fact is
absent and would change the result, ask; otherwise proceed with a labelled
assumption.

### 1. Start from the experience

State what the player should feel and do, not a feature list. Name the player
fantasy or experience, the core verb, the central tension or decision, and the
reward or payoff. Then derive 3-5 design pillars that **settle choices**; each
pillar names what the game rejects or sacrifices, otherwise it is a slogan.
Define the core loop at moment-to-moment, session and progression scales:
`act -> feedback -> reward -> repeat`. The bare moment-to-moment loop must be
worth repeating before progression or meta systems are used to prop it up.

Distinguish an action sequence from an interesting decision. A repeatable loop
needs reasons to choose and continue; for expression, story or contemplative
games, judge the promised experience instead of forcing combat or reward loops
onto it.

### 2. Find and test the riskiest question

Write a one-page prototype brief around one question, for example: "Does aiming
and dodging with one button feel tense for 60 seconds?" Define the riskiest
assumption, the smallest build that answers it, how you will observe the answer,
and the keep/kill/retune signals. Keep throwaway code isolated from the main
project. Greybox using only the core verb and the minimum feedback; skip
narrative, menus, art polish and systems the question does not need. Instrument
or log the exact behavior you need to see. Stop when the question is answered,
not when the prototype feels finished.

A failed prototype that returns a clear answer is a useful result. Record the
answer and what changed because of it.

### 3. Playtest for evidence

Prefer watched behavior to opinions and surveys. Give a newcomer the build, say
only what a real player would know, and resist coaching. Record what they did,
where they hesitated or quit, exact words, and the outcome of the task. Ask open
probes afterwards ("walk me through what you were thinking when...") instead of
"was it fun?".

Separate observations from causes and taste. A player being confused may be
onboarding, feedback, UI, timing or balance; propose the smallest change and the
next observation that would confirm or refute it. Probe by genre: platforming
(jumps, stopping, camera), puzzles (rule discovery, dead ends), exploration/3D
(orientation, landmarks, getting lost), builder/sim (clarity of the first build,
consequences), endless/score (session ending, score comprehension), rhythm
(offset, calibration, flam). Run a second round on a version changed for one
reason only. See [references/process.md](references/process.md).

### 4. Record decisions and keep one home for each fact

Use a one-page GDD only as large as the request needs. The core fields:

- Summary: one-line pitch, experience goal, target platform, audience, scope.
- Pillars: 3-5, each naming what it rejects.
- Loop: moment-to-moment, session, progression; what the player does and gets.
- Feature index: mechanic, system, screen, content set or platform concern;
  owner and status (`idea`, `designed`, `in progress`, `implemented`,
  `changed: code pending`, `cut`).
- Milestones and open questions.
- Decision log: ID, date, choice, alternatives rejected and why, affected
  features. Do not reuse IDs for different decisions.
- Change log.

Use acceptance criteria that are observable and have a proof annotation: what
you can see, at what size/framerate/device, or which test/check demonstrates it.
Never let a test name stand in for proof of the behavior, and verify a check
fails when the behavior is broken. See
[references/design-docs.md](references/design-docs.md) for the full template and
pitfalls.

### 5. Load the matching discipline reference

Read only the references the task needs. Use the table below. Start from the
small defaults there, attach units and a rationale, and treat every number as a
hypothesis to playtest. Do not mix several tuning changes in one round.

| Concern                                     | Read                                                        | First use                  |
| ------------------------------------------- | ----------------------------------------------------------- | -------------------------- |
| Process, prototype, playtest, scope, jam    | [process.md](references/process.md)                         | One question and evidence  |
| GDD, pillars, decisions, acceptance         | [design-docs.md](references/design-docs.md)                 | One-page artifact          |
| Levels, gating, pacing, teaching            | [level-design.md](references/level-design.md)               | Path and teaching loop     |
| Feel, responsiveness, juice, feedback       | [feel-feedback.md](references/feel-feedback.md)             | Honest, legible feedback   |
| UI flow, input, accessibility, localization | [ui-ux-accessibility.md](references/ui-ux-accessibility.md) | Usability and access floor |
| Systems, audio, AI, saves, dialogue, assets | [systems-content.md](references/systems-content.md)         | Data and state choices     |
| Genre starting points and pitfalls          | [genres.md](references/genres.md)                           | Rules and starter numbers  |
| Godot 4.x design-to-engine mapping          | [godot-context.md](references/godot-context.md)             | Version and verification   |
| Sources, limits and provenance              | [sources.md](references/sources.md)                         | Verification pointers      |

### 6. Scope, triage and release readiness

In a fixed deadline, budget time by deadline and cut by the question "does the
core loop need it?" — if not, "would the player notice it missing?" — if not,
"can it be built in under 30 minutes?" — otherwise cut it or move it to a later
list. Keep a shipping buffer in the last ~20% of the schedule, prefer a small
complete game to a large unfinished one, and test a clean-path export before the
deadline. For a longer project, separate essential scope from later
possibilities and protect the smallest version that delivers the experience.

Before calling a build ready, check the access floor (legible text, remappable
controls, no color-only or audio-only critical information, option to reduce
motion and flashing), onboarding, save/continue, controller/keyboard/touch
support as targeted, and that the packaged build launches and reloads a save.
Store-specific publishing and legal checks are outside this skill. See
[references/process.md](references/process.md) and the relevant checklists in
the discipline references.

### 7. Map a design decision to Godot only when needed

When the game is implemented in Godot 4.x, read the project version from
`project.godot` `config/features` and keep an older project on its own version.
Do not hardcode "4.8" facts; verify against the version the project uses. Use
[references/godot-context.md](references/godot-context.md) to choose a concept
(scene, node, resource, signal, UI Control, Theme) and a verification step. For
the actual API recipes, project operations, CI/export setup or security, load
`operate-godot-projects` and its matching reference instead of duplicating them.

Verification ladder, shortest useful step first:

1. Read the project and scene files; do not invent missing resources.
2. Headless import on a fresh checkout:
   `godot --headless --path <project> --import`.
3. Static project check and/or script compile check when available.
4. Run headless with a fixed fps/frame limit and scan the log for `SCRIPT ERROR`
   or `ERROR:`; Godot can exit 0 after script errors.
5. A behavior test that exits non-zero on failure; before trusting it, break the
   assertion once and confirm it fails.
6. Inspect motion/layout on a real frame or device. A headless test does not
   prove it looks, feels or sounds right, and a batch exit code does not prove
   playability.

Only claim what you checked. Name any unverified scene, platform, device or
skill.

## Decision rules

- Evidence beats taste: separate observation, cause hypothesis and proposed
  change.
- Change one variable per iteration; record the result.
- Constraints and subtraction beat feature count; a tight kit that interacts
  deeply is usually stronger than a broad shallow one.
- Design the player's decisions, feedback and opportunity costs, not just
  content.
- Accessibility and readable feedback are part of the design, not post-release
  polish.
- Numbers need units, a baseline and a test; "feels better" is not a number.
- Do not turn an idea into approved canon, or a plan into a claim of
  implementation.
- Do not impose architecture or procedural generation from the design stage;
  choose patterns only for a demonstrated problem.
- Keep the user's terminology and existing look, tone and copy unless asked to
  change.

## Reference map

| File                                                        | Contains                                                                     |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [process.md](references/process.md)                         | Prototype brief, playtest protocol, iteration, jam triage, release checklist |
| [design-docs.md](references/design-docs.md)                 | One-page GDD template, decision log, acceptance and proof rules              |
| [level-design.md](references/level-design.md)               | Metrics, pacing, teaching loop, gating, guidance, blockout checklist         |
| [feel-feedback.md](references/feel-feedback.md)             | Responsiveness, input buffer, hit-stop, trauma shake, juice tiers            |
| [ui-ux-accessibility.md](references/ui-ux-accessibility.md) | Screen flow, contrast/text floors, focus, input, rebind, localization        |
| [systems-content.md](references/systems-content.md)         | Audio, AI, saves, dialogue, assets, visuals, performance                     |
| [genres.md](references/genres.md)                           | Nine genre starting points, numbers and pitfalls                             |
| [godot-context.md](references/godot-context.md)             | Godot 4.x mental model, version gate, design mapping, verify                 |
| [sources.md](references/sources.md)                         | Primary references, provenance and limits                                    |

## Examples

Positive triggers:

- "We have a platformer idea but only a movement prototype. What should we test
  first, and what would make us kill it?"
- "Players say the jump feels floaty and our playtest notes say they miss the
  second ledge. Diagnose it and tell me what to change."
- "Write a one-page GDD for this concept and flag the open questions."
- "Is our tower-defense economy broken? The wave 10 pressure target and sell
  refund are unclear."
- "Our menu works with a mouse but not a gamepad. Review the focus flow and text
  size against accessibility floors."
- "Map the torch-light pickup and save slots to Godot scenes/resources/signals,
  then tell me how to verify the behavior headlessly."

Near-misses and routing:

- "Fix this Godot `.tscn` parse error and set up GitHub Actions export." Use
  `operate-godot-projects`; load this skill only if a design decision is also
  open.
- "Format this ADR and give it a status/date header." Use
  `standardize-markdown-docs`.
- "Publish our build to Steam, set the price and write the store page." Store
  ops are outside this skill; handle readiness principles only.
- "Which Unity Netcode API should I use?" Non-Godot engine: no engine specifics.
- "Just implement this already-approved feature." Follow the decision and
  project code; do not rewrite the design while building.

## Done means

Before finishing, ensure the answer is proportionate to the ask, separates facts
from assumptions, names the intended experience and one or more concrete next
actions, gives any numbers with units and a test, updates or proposes the
decision record, and states exactly what was checked or still unverified. If
evidence is missing, say which observation would resolve it.
