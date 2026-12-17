# Game Feel and Feedback

Game feel is how the controls and consequences feel to the player:
responsiveness, weight, impact, clarity and juice. It is a design system, not a
final coat of particles. Tune it in the actual build, at the target frame rate
and input device, and keep feedback honest: every effect should tell the player
something true about what happened.

## 1. Responsiveness comes first

The player must feel that input reaches the game immediately. Check these before
adding effects:

- **Input path:** gameplay actions are read in the right loop tick; movement and
  physics happen at a stable fixed step; visuals and UI update separately (in
  Godot, physics vs process; see [godot-context.md](godot-context.md)).
- **Latency:** aim for minimal delay between press and visible response; measure
  end-to-end on the target device where possible. Display, render queue and
  heavy per-frame work can add invisible lag.
- **Forgiving timing:** add input buffering for actions that must come out near
  a state change (about 100-200 ms in game time as a starting point; consume the
  buffer when the action fires and clear it on death, scene change or cutscene).
- **Coyote time:** allow a short jump grace period after leaving a ledge (about
  0.08-0.15 s is a common starting range), then re-test with the real
  controller.
- **Variable actions:** for jumps and charges, map press duration to the outcome
  smoothly; make the release point readable, not a hidden cutoff.

Only add a buffer or grace window for the transitions players miss most. More
forgiveness can make actions feel disconnected or remove intended challenge.

## 2. Movement and weight

For character control, decide the target feel: tight/arcade (fast accel, instant
stop), weighty (long accel, slide), momentum (low drag, commitment) or floaty
(tuned gravity, slow apex). Encode it in measurable levers: acceleration,
deceleration, top speed, gravity scale, jump height, air control, turn rate.
Give each lever a unit and a test (see [level-design.md](level-design.md) for
platformer starting points). Measure jump apex, airtime, stopping distance and
time-to-top-speed in the real build; do not tune by eye alone.

Visuals sell weight: squash and stretch, anticipation, overshoot and settle,
landing compression, footstep dust, tilt on acceleration. Keep the hitbox and
gameplay timing consistent with the visual; if the art suggests a longer reach
than the hitbox, players will feel cheated. Camera follow should be stable and
legible: use a dead zone or look-ahead where it helps, avoid swimming, and make
sure the camera does not hide what the player must react to.

## 3. Hit feedback and impact

Layer impact from cheapest and most legible to most expensive:

1. **Timing and pose:** brief hit-stop/freeze frames on contact, anticipation
   before attacks, recoil or knockback, follow-through and recovery.
2. **State readability:** flash, color change, squash, particles at the contact
   point, damage number or bar update, sound cue.
3. **Camera response:** small trauma-based shake, short directional kick, zoom
   punch.
4. **World response:** debris, screen space effects, slow motion, controller
   rumble.

Suggested starting values for screen shake (verify visually and scale to camera
units; this is a starting point, not a requirement):

- Use a **trauma** variable in 0..1 instead of random offsets. Add trauma on
  events (light hit 0.15-0.25, strong hit 0.4-0.6, explosion 0.7-0.8); clamp at
  1; decay at about 1.0-1.5 per second.
- Shake amount is trauma squared or cubed so small hits stay subtle. Use smooth
  noise or noise sampled over time rather than raw random jitter per frame.
- Starting ranges: max offset about 8-16 px at 1080p reference for 2D or
  proportional units in 3D, max roll about 0.05-0.12 rad, or an equivalent
  multiplicative scale for your camera. Reduce amplitude for small screens and
  foreground UI.
- Provide a reduce-shake/screen-motion option; a starting point is 60-80%
  reduction with an off option. Keep the UI not shaken, or shake it much less.

Hit-stop: a short freeze (a few frames to roughly 0.05-0.1 s for light hits)
makes contact read; too long or applied to every action makes the game feel
broken or sticky. Scale or skip it for rapid multi-hits and ensure it does not
interrupt buffer timing in a misleading way.

Flash and flashes: keep flashes brief and below the common accessibility ceiling
of three flashes per second (WCAG 2.3.1; some console guidelines are stricter).
Do not put critical telegraphs on a flash that can be disabled.

## 4. Feedback recipe menu

For any player action, choose feedback that answers three questions: what
happened, where, and how much.

- **Confirmation:** sound, particle burst, number/word pop, brief highlight or
  animation. Use when the action succeeded.
- **Failure/blocked:** distinct sound, shake/lean, UI cue and recovery state.
  Make "blocked" different from "missed" so the player can adapt.
- **Progress:** bar fill, counter, level-up, sound pitch rise. Keep the state
  visible even when the player looks away from the HUD.
- **Telegraph:** anticipation wind-up, outline, ground marker, audio cue. Show
  _what_ is coming honestly; timing strictness is a separate dial.
- **Reward:** pick-up animation, streak, rarity flourish. Reserve the largest
  effects for the rarest and most important events so they keep meaning.

Juice tiers: **essential** (state change is readable), **supportive** (timing
and impact clarity), **seasoning** (flourish and personality). Ship essential
and supportive before seasoning. If the game cannot be understood with effects
off, fix the base readability first.

## 5. Easing and motion choices

- Use linear motion for constant mechanical things (conveyors, timers) where
  predictability matters.
- Use ease-out for things that arrive or settle (UI pop, dash stop, pickup
  fly-in); ease-in for things that leave or build anticipation; ease-in-out for
  gentle transitions.
- Avoid simultaneous competing tweens on the same property; have one owner for a
  property at a time (animation clip, tree/blend or tween). Crossfade or
  sequence deliberate handovers.
- Keep gameplay state authoritative: drive animation from the game state
  (velocity, floor contact, cooldowns), not the reverse, unless you
  intentionally commit to animation-driven gameplay.
- Test motion at the target frame rate and with the reduce-motion option. A
  tween that looks fine paused can overshoot or mask state changes in motion.

## 6. Audio as feedback

Sound makes impact and state change legible and carries information when the
screen is busy. Start with a small bus layout (Master plus music, SFX, UI and
voice as needed), then make important cues distinct in pitch, envelope and
timing. Settings for per-bus volume use a linear slider mapped to decibels, with
mute and persistence; avoid abrupt jumps between loud and quiet cues. See
[systems-content.md](systems-content.md) for buses, ducking and adaptive music.

## 7. Verify feel

- Record or capture gameplay at the target frame rate; watch for latency,
  sliding, pops, mismatched hitboxes and camera jitter.
- Test with keyboard/mouse, gamepad and touch as supported; feel differs per
  device.
- Ask a player to perform the core action and report what happened without
  showing them the code. What they describe is the effective feedback.
- Check the reduce-shake/reduce-motion and flash options still leave the game
  readable.
- A headless test can prove state transitions or timers; it cannot prove feel.
