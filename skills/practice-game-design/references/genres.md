# Genre Starting Points

Genre entries are short field notes, not templates. Use the mechanic and feel of
the specific game first; these numbers are hypotheses with units to tune in
playtests. They are distilled from commonly used industry rules of thumb, so
verify them with your own controller, economy and audience before treating them
as targets.

## Platformer

**Core questions:** Is the jump readable and reliable? Does the level ask
questions with the movement vocabulary? What does failure cost?

- Feel: full jump about 3.5 tiles, apex about 0.35 s, airtime 0.6-0.7 s, tap
  jump about 30%, fall gravity roughly 1.8x rise, terminal fall 18-25 tiles/s,
  coyote about 0.1 s, jump buffer 0.1-0.15 s, acceleration 0.05-0.1 s, air
  control about 0.65x, ceiling correction about 0.5 tile, wall-jump lock about
  0.15 s. Derive from your measured controller and re-test (see
  [level-design.md](level-design.md)).
- Level: keep the next landing visible above or ahead; teach each hazard with a
  safe example; place checkpoints before mastery tests, not after.
- Pitfalls: precision without readability, one-hit kills from off-screen, camera
  lag hiding landings, collectibles blocking the critical path, difficulty
  spikes caused by new mechanics combined too soon.
- Probe: where players hesitate before a jump; whether they trust stopping and
  corners; repeated deaths in one segment; camera framing at full speed.

## Puzzle

**Core questions:** Can the player state the rule? Is there one elegant "aha" or
a chain of them? Can they recover from a dead end?

- Board/rules: keep the rule set small and learnable; introduce each new element
  in an isolated, safe puzzle, then combine. A puzzle is solved by insight, not
  by exhaustive clicking; if a brute-force or random search wins, the decision
  space is shallow or the feedback is unclear.
- Pacing: short tutorial puzzles, one "show me" puzzle, a harder synthesis, then
  an optional challenge. Offer undo/reset cheaply; a reset that is slow punishes
  experimentation.
- Pitfalls: hidden rules, unintended alternate solutions, puzzles that require
  pixel-perfect timing, long unskippable animations per attempt, dead ends the
  player cannot see.
- Probe: can players explain the rule before solving; do they reset immediately
  or stare; which solutions did they find that you did not intend; time per
  attempt.

## 3D exploration / adventure

**Core questions:** Can the player build a mental map? Does the world reward
curiosity? Are landmarks findable and distinguishable?

- Orientation: give distinct silhouettes/colors/lighting per area; place
  landmarks visible from multiple routes; use look-ahead and camera framing;
  support returning from a wrong turn without confusion.
- Guidance: lead with light, sight lines, sound and geometry; reserve waypoints
  for when the world cannot communicate. A map or compass is a tool, not a
  replacement for readable space.
- Pitfalls: same-looking corridors, critical items blending into clutter, dead
  ends that look like exits, backtracking with no new information, forced slow
  walk-and-talk overlays on every pickup.
- Probe: ask players to draw or describe the route after playing; time to locate
  the next objective; where they get lost; whether they notice optional areas.

## Builder / simulation

**Core questions:** Is the first meaningful build clear and fast? Do
consequences appear at a readable time? Does the player know why a plan failed?

- Onboarding: start with a tiny goal that teaches one placement rule, with
  visible resource/consequence feedback. Prefer constraints and example layouts
  over a manual.
- Systems: make states visible (supply, flow, satisfaction, alerts) with a short
  delay and a clear cause chain; avoid cascading failure the player cannot
  diagnose. Give a quick undo, pause or blueprint where iteration is cheap.
- Pitfalls: a first build that requires optimal planning, hidden UI state,
  runaway growth, punishment without explanation, tiny fonts on dense overview
  screens.
- Probe: time to first successful build, whether players predict the outcome,
  first point of frustration, whether they use pause/blueprint tools.

## Endless / score attack

**Core questions:** Why does the player press retry? Is the score meaningful?
Does the run have a readable arc?

- Loop: fast restart, clear personal best, readable score sources (why did I
  lose?), escalating pressure with occasional breathers/choices. Mix fixed
  patterns and variation so runs are learnable but not memorized.
- Pacing: introduce one hazard per band, show new threats before they can kill,
  cap run length by escalating risk rather than a hard timer only. Make the
  end-of-run summary show the next goal.
- Pitfalls: runs that feel identical, difficulty tied only to speed, unreadable
  early game, progression that only raises health/speed, score hidden in the
  corner.
- Probe: runs per session, time to retry, whether players can name the cause of
  death, whether they set a goal before retrying.

## Roguelike

**Core questions:** Is each run a fresh decision? Does meta-progression open new
options or merely inflate numbers?

- Core rules: turn-based action costs often use 100 as the base cost; common
  starting speeds are around 50/100/200 (slow/standard/fast), with energy per
  turn and an action queue. Treat these as engine-neutral conventions; tune to
  the game.
- Procedural: field of view commonly reveals 6-9 tiles around the player;
  out-of-depth spawns around 5% above the expected band can create tension
  without routine unfairness. Seed runs visibly and support daily/shared seeds
  using a UTC date where applicable. Validate connectivity and difficulty bands
  across many seeds.
- Progression: prefer meta-progression that unlocks new options (items, routes,
  characters) over flat power boosts; each run should still stand on its own.
  Run-defining choices need opportunity cost; avoid "take everything" builds
  with no trade-off.
- Pitfalls: dominant strategies, unwinnable starts with no information, damage
  sponges, punishing early deaths with no lesson, overly long non-skippable
  animations between turns, too many items with negligible differences.
- Probe: can players explain why a run went well or badly; time per turn; how
  often they pick the same option; whether a loss teaches them something for the
  next run.

## RPG

**Core questions:** Is there a meaningful choice in combat, build and quest
state? Do numbers support the fantasy rather than obscure it?

- Combat numbers (starting reference): damage reduction by defense commonly uses
  `K / (K + defense)`, where K is a level-scaled constant; damage variance
  around ±10%; crit chance around 5% with about 1.5-2x damage; type/element
  multipliers around 0.5/1/2x. Experience curves often rise near-cubically;
  rarity tiers might look like 60/25/10/4/1%
  (common/uncommon/rare/epic/legendary) with item level drawn from the source
  that dropped it. Treat all as tunable starting shapes.
- Design: give every stat a visible consequence; avoid one stat that dominates
  every choice; make builds testable and respec possible where mistakes are
  costly. Quests need tracks for state (accepted, active, ready, completed,
  failed) and no way to enter an impossible state; show consequences for choices
  where meaningful.
- Pitfalls: random encounter grinding, inventory management as a chore, hidden
  formulas, level scaling that erases progression, branching dialogue that locks
  the only path forward.
- Probe: can players explain why a build or attack worked; inventory time per
  minute; do they understand quest state; do they skip dialogue or role-play it.

## Survival / crafting

**Core questions:** Does survival pressure create decisions or only chores? Is
the first craft/goal obvious? Are needs fair?

- Needs: make consumption visible before it becomes critical and give a buffer
  (typically 1-3 in-game days or equivalent for food/water depending on pacing).
  Prefer meaningful choices over ticking meters; allow preparation to reduce
  pressure.
- Crafting: show recipes and missing ingredients early, reduce tedious round
  trips with resource visibility, storage and sensible costs. The first useful
  tool should come quickly; recipes should unlock new verbs, not just more
  numbers.
- Base/tools: let players plan and understand why a structure failed; provide
  storage sorting and clear durability/limits if used. Avoid inventory weight
  systems that turn every trip into inventory management unless that is the
  point.
- Pitfalls: hunger spam, punishing onboarding, opaque recipes, resource scarcity
  that blocks experimentation, raids/destruction while offline if the game is
  single-player-cozy.
- Probe: time to first meaningful tool, minutes spent in menus, whether players
  know what to do next, when they feel safe vs pressured, why they quit a
  session.

## Tower defense

**Core questions:** Is each placement a trade-off? Does the wave curve create
purposeful pressure rather than a wall?

- Curve (starting points): enemy HP growth around 1.12-1.18x per wave; wave-1
  pressure around 0.5-0.7 of the defender's capacity; target late-wave pressure
  around 0.6-0.95 of capacity (not 1.0+, which usually means an unwinnable wave
  unless the player has a specific counter). A sell refund around 50-80% keeps
  repositioning meaningful; check that killing enemies early still costs
  resources.
- Design: every tower needs a clear role and map placement decision (choke
  point, coverage, synergy); telegraph enemy types and wave composition; avoid a
  single dominant tower by making enemies/counters situational. Show range and
  upgrade effects before purchase.
- Pitfalls: easy wave 1 then a cliff, exponential HP with linear income, one
  upgrade path strictly better, hidden wave previews, long unskippable waves.
  Validate the pressure curve with a small simulation or scripted wave table
  across several strategies before tuning by feel.
- Probe: where players lose, whether they can explain the leak, how long a wave
  takes, whether a second strategy from the same player works, time spent idle.

## Visual novel

**Core questions:** Do choices feel authored and consequential? Is reading
comfortable at speed? Can players save and revisit?

- Flow: define a script graph with stable line IDs, flags and route tracking;
  every route has a clear end and no dead ends caused by missing flags. Provide
  auto-advance (with a reasonable hold/delay), skip-read or fast-forward,
  backlog/ history, save/load at any reasoned point, and text speed/display
  settings.
- Presentation: comfortable line length and readable font size at the smallest
  target screen; keep speaker names and backgrounds consistent; captions for
  audio; avoid unskippable long fades between lines. Show a small set of
  meaningful choices rather than many false ones.
- State: track affection/flags/seen branches explicitly; support multiple
  endings and a chapter select or route map where appropriate. Make save state
  include the current script node and variable snapshot, and migrate old saves
  when the script changes IDs.
- Pitfalls: choices with hidden or arbitrary effects, grindy replay without
  skip, lost progress on a wrong branch, text that does not wrap or expand on
  localization, route locks that require checking a guide.
- Probe: reading speed vs auto-advance, whether players can summarize the choice
  they made, load/save mid-scene, route length and replay friction.
