# Level Design: Metrics, Pacing, Teaching and Guidance

Level design is the arrangement of space, obstacles, decisions and teaching.
Start from what the player can physically do in the actual build, then shape a
path and pacing curve, gate progress deliberately, and teach through play. Block
out with shapes before art; an unreadable blockout cannot be fixed by
decoration.

## 1. Measure the player before drawing the level

Get metrics from the real controller in the real build, not from an assumed unit
size. At minimum record:

- Character width/height and collision shape; jump height, horizontal jump
  distance and airtime; run speed; acceleration and stop distance; fall speed
  and terminal velocity.
- Camera distance, field of view or orthographic size, look-ahead and smoothing.
- For 3D: turning radius, step height, slope limit, crouch/duck clearance.
- Action timings that matter for challenges: attack reach, cooldowns, dash/hook
  distance, interaction range.

Convert those measurements into **tile or grid units** for the chosen tile size
and write them near the blockout. Do not design a gap "just over jump range"
without testing whether a player can reliably make it. Add tolerances for input
latency and human error; the gap that is possible once is not necessarily
readable as possible.

Typical starting points for a 2D platformer (verify and tune against your own
controller): full jump around 3.5 tiles, jump apex around 0.35 s, airtime around
0.6-0.7 s, tap jump about 30% of full height, fall gravity around 1.8x rise
gravity, terminal fall around 18-25 tiles/s, coyote time about 0.1 s, jump
buffer 0.1-0.15 s, acceleration time 0.05-0.1 s, reduced air control around
0.65x, ceiling correction about 0.5 tile, wall-jump lock about 0.15 s. These
belong to controller feel first (see [feel-feedback.md](feel-feedback.md));
re-measure after changing them.

## 2. Paths: critical, golden, branches

- **Critical path:** the minimum sequence required to finish. Verify every level
  of the critical path is reachable with the player's current abilities, and
  that no required gate can be skipped or become impossible to return to.
  Automate or script a traversal check where practical; test the actual build.
- **Golden path:** the designer's intended first-play experience: what the
  player likely does, sees and learns, including optional hints.
- **Branches:** optional routes, secrets, collectibles and rewards. They need a
  reason to exist (risk, expression, resource, worldbuilding) and must not hide
  the only way forward.

A common failure is designing only the map, not the route. Mark the critical
path, branch entrances and return loops on the blockout. Check soft-locks:
one-way drops into a dead end, keys consumed at the wrong door, destructible
bridges, missing returns after a checkpoint, and saves placed after an
unwinnable state.

## 3. Gating and lock design

Gate progress with readable, testable tools:

- **Hard locks and keys:** a door that needs a specific item or flag. Make the
  lock, key and consequence obvious, and show current state (locked/open/used).
- **Ability gates:** use a movement or tool ability the player has already
  learned and can identify on sight. The gate is a question the ability answers.
- **One-way drops:** compress backtracking or create a point of no return; mark
  it visibly and confirm the player cannot strand themselves without a path.
- **Soft gates:** difficulty, time, resource cost or social pressure that
  suggests a route without a wall. Useful for exploration; do not let a soft
  gate read as a bug.
- **Sequence dependencies:** keep a simple dependency list (requires A, opens B)
  and test each gate in both directions. A locked door that later unlocks must
  remain understandable if revisited.

Avoid excessive arbitrary keys: every lock should create a decision, a memory, a
payoff or a teaching beat, not just a delay.

## 4. Pacing and flow

Pacing is a sequence of beats, not a constant difficulty line. Sketch beats on
one line: action, rest/exploration, learning, tension, reward, surprise,
recovery. A useful tension curve rises in a sawtooth with rests before the
climax rather than a flat ramp. Alternate intensity and release; place a quiet
beat after a hard one so the player can breathe and parse what happened. Vary
the verb and the setting, not just enemy count.

Check that the level's pacing matches its position:

- Opening: low risk, teach the core verb and mood, first success quickly.
- Middle: combine and twist learned pieces; introduce one new idea at a time;
  give a meaningful choice and a rest between peaks.
- Climax: test mastery in a fair, readable situation with higher stakes.
- Ending: a short release or payoff, a clear completion state, and a reason to
  continue or retry.

Track time-to-first-death, time-between-deaths, deaths per beat and where
players quit or stop moving. Long empty stretches and repeated identical
challenges usually show up here before players can articulate them.

## 5. Teaching through level design

Use the loop **introduce -> develop -> twist -> test**, one new idea at a time:

1. **Introduce:** show the mechanic in a safe, isolated situation with a clear
   consequence. Safety lets the player experiment; the setup makes the relevant
   feature the most salient thing.
2. **Develop:** let the player use the mechanic in an obvious, slightly harder
   way. Confirm they understand it before layering anything else.
3. **Twist:** change one condition or combine it with an earlier idea so the
   player must re-apply the rule rather than repeat a memorized input.
4. **Test:** ask for the combined mastery under pressure, with a fair failure
   cost.

Prefer teaching without a wall of text: arrange geometry, sight lines, lighting,
sound, an example NPC or a recoverable mistake so the rule is learned by doing.
Use text as a fallback and make it available to revisit. When a player
repeatedly fails at a teaching beat, inspect the cause (can they see it, do they
know the rule, can they execute it) before adding another hint.

## 6. Guidance without walls

Lead the eye and body with:

- **Light and contrast:** put value/brightness contrast on the route or point of
  interest; keep dark noise away from critical paths. In 2D, contrast helps
  foreground assets separate from background.
- **Leading lines and composition:** walls, pipes, ledges, roads and shadows
  point toward the intended direction. Use framing (vistas, doorways, arches) to
  make a destination feel important.
- **Landmarks and silhouettes:** a distinct shape or landmark helps orientation
  and return navigation. Give different areas distinguishable silhouettes, not
  only different textures.
- **Color and material:** use color consistently as a language (safe vs
  dangerous, climbable vs not), with shape and sound as redundant signals. Never
  rely on color alone for a critical distinction.
- **Motion and sound:** moving elements and audio attract attention; use them
  sparingly so they mean something. Avoid constant motion on everything.
- **Framing and spawn orientation:** where the camera starts and what the player
  sees first sets the first question. Test the first 10 seconds from a fresh
  save.

Guide, then let players deviate. Avoid invisible walls and ceilings; if the
space must be bounded, make the boundary visually and physically believable, and
check what happens when players push at it.

## 7. 2D vs 3D

- **2D:** composition and silhouette carry more weight because depth cues are
  limited. Control vertical and horizontal readability, keep the future visible
  above the player where jumps require planning, and test platform spacing in
  tiles against measured jump metrics.
- **3D:** test from the actual camera path, not an editor fly-around. Players
  miss things behind them, below, and above; use sight lines, camera framing,
  sound and landmarks. Check collisions and camera clipping in tight spaces,
  slopes, stairs, ledges and doorways. Block out scale relative to the player
  and reference objects before placing detailed geometry.

## 8. Blockout review checklist

Before art and set dressing:

- [ ] Player metrics measured from the real controller and recorded in
      grid/tiles.
- [ ] Critical path reachable in the real build; every gate tested both ways.
- [ ] No soft-lock or unwinnable state; checkpoints and saves tested.
- [ ] Golden path and branches marked; optional content does not hide the exit.
- [ ] Pacing beats sketched; rests after peaks; a clear climax and payoff.
- [ ] Each new mechanic introduced, developed, twisted and tested before
      combining.
- [ ] Guidance uses at least two redundant cues for critical distinctions.
- [ ] Camera/framing checked at the actual gameplay distance; no invisible
      bounds.
- [ ] Readability holds at the smallest supported resolution and in motion.
- [ ] Scope fits the available blockout time; cut rooms before adding mechanics.
- [ ] Played by someone who has not seen it; observed, not only asked for
      opinion.
