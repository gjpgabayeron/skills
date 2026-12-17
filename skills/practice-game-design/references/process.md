# Design Process: Prototype, Playtest, Iterate, Scope

This reference holds the workflow behind the skill: shaping a testable question,
gathering behavioral evidence, deciding what changes next, and cutting scope so
a build can actually ship. Every threshold here is a starting point to tune, not
a rule.

## 1. One-page prototype brief

Write a brief before code. Keep it to one page and force the question to be
specific.

```text
Question:      Does <core verb> feel <target feeling> for <duration>?
Riskiest bet:  The assumption most likely to be wrong.
Build:         The smallest playable form that answers the question.
Keep signal:   Observable behavior that says the bet is worth keeping.
Kill signal:   Observable behavior that says stop or rethink.
Retune signal: Observable behavior that says change one variable and rerun.
Out of scope:  Features, content, menus, art and polish this does not need.
```

Rules:

- One prototype answers one question. A build with five goals returns no answer.
- Greybox first: use the core verb, a blockout, minimal feedback and no final
  art.
- Keep throwaway code in a branch or folder that can be deleted. Do not drag
  prototype hacks into the main project; carry only the proven idea.
- Instrument what you need to observe (time to first success, deaths per
  segment, actions per minute, time lost, completion rate) instead of relying on
  memory.
- Stop at an answer. A prototype is not a vertical slice and should not receive
  production polish.
- A clear "kill" is a successful prototype if it saves months of work. Record
  the reason so the same idea is not silently rebuilt.

What to test before building a full game: the core moment-to-moment loop first,
then the session shape, then progression/meta, then content variety. Do not
build progression to hide a weak core loop.

## 2. Playtest protocol

### Before the session

- Pick the question for this session and the build that answers it. Write down
  what would count as each signal before watching.
- Use a version changed for one reason only when comparing two rounds.
- Recruit a fresh player when possible; returning players are useful for a
  different question (skill progression, retention), not for first-session
  comprehension.
- Prepare a neutral start: no design jargon, no explanation of features the game
  should teach, no hints in the room or chat.

### During the session

- Watch in silence. Let the player get stuck long enough to see what they try.
  Do not point, backseat or explain; note the exact moment and seconds of
  hesitation.
- Record behavior first: what they pressed, where they looked, where they
  stopped, what they retried, when they quit or asked a question.
- Capture exact words and the context around them. "The second ledge is far" is
  more useful than "the jump feels bad".
- Mark each event as one of: comprehension (did not understand), execution
  (tried and failed to control), feedback (did not see or hear the result),
  balance (numbers or difficulty), preference (taste), bug or performance.
- If a player asks "am I supposed to...?", note the question; the build left the
  intent unclear. Answer only to unblock the session, then record that you did.

### After the session

- Ask open probes: "Walk me through what you were thinking when...", "What did
  you expect here?", "What would you try next?". Save "was it fun?" and rating
  scales for later, if you use them at all.
- Separate observed behavior from the player's explanation. Both are data, but
  they answer different questions.
- Write findings as: observation -> likely cause(s) -> smallest change -> next
  test. When one symptom has two plausible causes, list both and the observation
  that separates them.
- Replay the same build with another fresh player if a single result could be
  noise. Small sample sizes support rough signals, not certainty.

### Genre probes

| Genre              | What to probe                                                                |
| ------------------ | ---------------------------------------------------------------------------- |
| Platforming        | Jump height, when players trust stopping, camera look-ahead, repeated deaths |
| Puzzle             | Can they state the rule, do they find the goal, where loops of trial repeat  |
| Exploration/3D     | Orientation and landmarks, lost time, backtracking, camera framing           |
| Builder/simulation | First build clarity, visible consequence, when they predict next             |
| Endless/score      | When a run ends, score understanding, why they press retry                   |
| Rhythm             | Offset/calibration, missed-note explanation, latency, flam                   |
| Combat/action      | Target readability, attack telegraph, dodge/block timing, camera             |

## 3. Iteration and evidence

Keep a small loop log:

```text
Round | Build | Question | Key observation | Decision | Changed | Result
```

Decisions are keep, kill, or retune. Retune means change one variable, state
why, and test again. Avoid polishing what the next playtest may delete. If
observation disagrees with the plan, update the plan; if a change does not move
the observed behavior, revert it rather than piling on more changes.

Use the language of evidence: "3 of 4 new players missed the first jump" beats
"the jump is bad". Do not call a design validated because it is internally
consistent, because the build runs, or because one test passed.

## 4. Vertical slice

A vertical slice is a representative, playable segment made to the intended
final quality, not a feature catalogue. Pick the segment that shows the core
experience in the shortest complete arc: one mechanic, one challenge, one
meaningful choice, one payoff, the intended look and sound. It proves production
cost and quality direction; it does not prove retention or a whole game. Keep
scope small enough to finish and make it easy to delete from the codebase if the
direction changes.

## 5. Scope and triage

### Fixed-deadline triage (game jam or short milestone)

Use one filter in order; stop at the first "cut":

1. Does the core loop need it to function? Keep.
2. Would the player notice it missing during the first session? Keep.
3. Can it be built and verified in under 30 minutes? Keep as stretch only.
4. Otherwise cut it or move it to a later list.

Then budget time by the real deadline. Keep roughly the last 20% as a ship
buffer for export, bugs and clean-path testing; a common 48-hour shape is
one-third scope and core, one-half production, the final stretch
build/verify/submit. Avoid adding a new system after the buffer starts. Test the
whole path from a clean checkout and an exported build, not only from the
editor.

For a jam, write a minimal `JAM.md` with the concept, the core loop, the scope
list, the cut list, and the deadline in the event's time zone. Recheck the
event's rules (team size, asset licensing, AI asset disclosure, submission
cutoff) close to submission; do not rely on memory of another year's rules.

### Longer project

Split wants into essential (delivers the promised experience), useful (improves
it but can move), and later (ideas to park). Protect the essential set. For each
feature ask: which pillar does it serve, which loop level does it feed, what is
its observable acceptance criterion, and what would we cut to afford it? Cut or
defer without requiring the feature to be bad.

Cutting an implemented feature is normal. Update the feature index and decision
log so the docs match the build; prefer removing the code path over keeping dead
toggles.

## 6. Release-readiness checklist

Use only the rows relevant to the target build; mark anything unverified.

- **Start path:** fresh install launches the correct entry point; no editor-only
  dependency; input works on a clean profile.
- **Core loop:** can a new player reach the first meaningful choice and success
  without the developer explaining it.
- **Access floor:** readable text and contrast, controls shown and remappable,
  critical information not carried by color or audio alone, options for motion
  shake/flash and, where relevant, text scale and subtitles.
- **Persistence:** save exists, reloads correctly after quit and across one
  version if relevant; a corrupt or missing save does not crash the game; test
  the packaged build, not only the editor.
- **State changes:** pause, quit, restart, scene/level transitions, focus loss
  and reconnect (if any) do not dead-end or duplicate state.
- **Performance:** target hardware meets the intended frame budget in the
  busiest scene; measure rather than guess; check load times.
- **Content pass:** no placeholder copy or assets in the shipped path, no debug
  shortcuts reachable by a player, all audio and fonts licensed and credited.
- **Clean-path export:** export from a clean checkout into an empty folder,
  launch the artifact, play through the critical path, create and reload a save.
  Note the platforms, devices and signing steps not tested.
- **Release notes:** known issues and control summary are accurate;
  date-sensitive store rules and uploads are a separate, verified task.

Store-specific publishing (store pages, prices, review copies, tax, upload
tooling) is outside this skill. Keep those steps as a named, current checklist
owned by whoever runs the release.
