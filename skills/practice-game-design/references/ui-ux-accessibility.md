# UI/UX, Input and Accessibility

UI is part of the design, not paint over it. The player must perceive the state
(visibility), parse it quickly (legibility) and operate it with the available
device (operability). Input and accessibility belong in this same pass because a
mechanic nobody can read or reach is broken.

## 1. Screen flow and HUD

- **Information layer:** decide what the player must see during play (state,
  resources, objectives, threats), what belongs in a pause or menu, and what
  should stay hidden. HUD elements need a job; remove any that do not change a
  decision or communicate an outcome.
- **Screen and menu stack:** treat menus as a state stack (main -> settings ->
  audio). Every screen has a clear entry, focus target, back/cancel path and the
  state it restores when closed. Closing settings returns focus to the control
  that opened it, not to the first control. Handle quit-to-desktop/game
  confirmation where accidental exit risks progress.
- **Diegetic classification:** decide whether an element lives in the world
  (diegetic), on the HUD (non-diegetic) or in spatial markers (spatial). Prefer
  the form that reduces friction and suits the fiction; critical state must be
  readable without perfect hearing/vision.
- **Scaling:** choose a base resolution and stretch mode (see
  [godot-context.md](godot-context.md) for the Godot settings), decide how extra
  aspect ratios use space (expand/letterbox) and test extremes: ultrawide, 4:3,
  small handheld, large TV. Keep critical elements inside safe-area insets on
  devices with notches or rounded corners.
- **Flow over decoration:** the first screen should help the player start
  playing, not only look impressive. Count the presses/seconds from launch to
  control.
- **Pause is a promise:** pause on focus loss or system overlay where the
  platform expects it; never lose input when the window regains focus; keep
  pause state visible.

## 2. Menus, focus and navigation

- **Initial focus:** when a menu opens, put focus on the most useful control
  (Continue, Resume, the only button) and show it clearly.
- **Focus order:** tab/arrow/dpad order follows reading order; use explicit
  neighbours only where geometry is ambiguous (for example a grid or cross
  layout).
- **Visible focus:** never hide the focus ring. It must be visible on every
  background and state.
- **Wrap and trap:** keep focus inside a modal dialog (trap) while open,
  restoring it on close; decide whether menus wrap at the edges and keep it
  consistent.
- **Mouse, keyboard and controller coexist:** menu hovers must not fight
  keyboard focus; selecting a control with each device should show the right
  state. Do not require switching device to dismiss something.
- **Labels:** use player language, not internal names. A control says what it
  does or what happens ("Start run", "Reduce camera shake"), not "OK" for every
  action. Destructive actions need clear wording and a safe default focus.

## 3. Input systems

- **Actions over raw keys:** define named actions (move, confirm, cancel,
  attack, jump) and bind keys, buttons, axes or touch to them. Map both keyboard
  layout and physical position as appropriate; handle `ui_*` default actions or
  explicit equivalents consistently.
- **Edge vs held:** separate just-pressed/just-released from held state. Use
  edge triggers for discrete actions (jump, menu confirm) and held checks for
  continuous or charged actions. Do not fire a repeated action on the frame a
  key repeats, unless repeat is intended (menu scrolling).
- **Deadzones:** apply a **radial** deadzone to a 2D stick vector, not
  independent per-axis thresholds; scale the remaining vector so output is
  smooth at the edge. Use a different, larger threshold for aim if needed. Give
  a way to re-centre after a deadzone.
- **Buffering:** a short input buffer (about 100-200 ms game time as a starting
  point) helps actions land near state changes. Consume it on fire and clear
  stale buffered input on death, scene change, cutscene or pause.
- **Rebinding:** let players rebind actions per input device; detect conflicts
  and offer swap/replace; show the current binding in prompts. Persist bindings
  and show defaults/reset. Do not hardcode a key name in UI copy.
- **Device detection and hot-swap:** show prompts for the active device, swap
  when a device sends input, handle controller connect/disconnect during play
  (pause or reassign safely), and show generic position prompts (`A`/`B`/`X`/`Y`
  positions or device glyphs) rather than assuming one layout. If glyphs may be
  missing, fall back to text.
- **Touch controls:** use a floating origin for a virtual stick, target sizes
  around 9 mm (roughly 44-48 CSS px) or larger, avoid controls under the palms
  or edges, allow forgiving timing and generous hit areas, and do not require
  simultaneous multi-finger chords unless you also provide an alternative. Fix
  touch controls in relation to the device orientation, not world scale.
- **Accessibility and flexibility:** support full remapping (including keyboard
  and controller), toggle vs hold, avoiding simultaneous inputs where possible,
  sensitivity options, aim assist where relevant, adjustable timing/assist
  modes, inversion, and no artificial input delay. Provide alternatives for
  required rapid tapping or repeated presses.
- **Loop placement:** read input once at a clear point and apply gameplay
  movement in the physics step (in Godot, typically `_physics_process`) so
  timing is stable.

## 4. Accessibility floors

Use established guideline sets (Xbox Accessibility Guidelines and
gameaccessibilityguidelines.com are common starting points; WCAG applies mainly
to web/UI content) and adapt to your platform. These are floors, not a
certification:

- **Text size:** start at about 26 px at 1080p for console/TV viewing distance,
  about 18 px at 1080p for PC, and allow scaling up to about 200% without
  clipping or losing focus. Measure the rendered font size, not the design-tool
  label; check at 720p and handheld sizes.
- **Contrast:** body text and critical UI should meet at least 4.5:1 contrast
  for normal text and 3:1 for large text and key non-text indicators (icons,
  focus rings, key gameplay markers). Do not put text over busy art without a
  backing panel or outline.
- **Never color alone:** pair color with shape, text, icon, pattern or sound.
  Check with color-vision-deficiency simulations and at least one common palette
  (red/ green especially). Provide a colorblind-safe mode when the game depends
  on color.
- **Motion and flashing:** include options to reduce or disable camera shake,
  screen motion, bloom/flash and motion blur. Keep flashes at or below three per
  second (WCAG 2.3.1) and avoid large-area bright flashes. Do not gate critical
  information behind an effect the player can turn off.
- **Audio access:** offer independent volume sliders, subtitles/captions for
  dialogue and critical sound cues where relevant, visual indicators for
  critical audio (off-screen alerts, directional damage) and mono audio or a
  speaker option where feasible. Never make a required cue audio-only.
- **Cognitive access:** clear objectives, pause with a readable current state,
  predictable menus, consistent controls, tutorials that can be replayed, and
  adjustable difficulty or assist options beyond a single "easy" preset where
  the game's challenge is broad.
- **Motor access:** remapping, hold/toggle options, sensitivity, alternative
  inputs and adjustable timing. If an action requires rapid repeated presses or
  simultaneous inputs, provide a setting or alternative for it.
- **Input/output coverage:** test with keyboard only, gamepad only, mouse/touch
  where supported, and screen reader/narrator where the platform provides it. A
  menu that works only with a mouse is not finished on console or handheld.

## 5. Localization-ready layout

- Externalize every player-facing string into a string table/key system; do not
  concatenate sentence fragments (word order differs across languages). Use
  placeholders with context comments for translators.
- Size containers for expansion: leave room for roughly 30% longer German-style
  compounds, and design for right-to-left scripts with mirrored layout and
  flipped directional icons. Avoid text baked into images; keep icons and text
  separate.
- Use content-sized containers and wrapping rather than fixed pixel widths for
  labels; test pseudo-localization (long strings, accented characters, RTL)
  before the translation arrives. Keep fonts licensed and covering required
  scripts.
- Localize numbers, dates, units and currencies where shown; do not hardcode
  number formats.

## 6. UI check

- Capture the main flow at the smallest and largest target sizes in the actual
  build.
- Navigate every menu using only a controller/keyboard, and only a mouse/touch;
  confirm initial focus, focus ring, wrap/trap, back path and return focus.
- Verify text meets the size and contrast floors and survives 200% scaling and
  pseudo-localization.
- Toggle reduce-motion/flash and confirm the game stays readable; test
  color-vision simulations for critical distinctions.
- Confirm rebinding persists, conflicts are handled, prompts swap on device
  change and disconnected controllers do not leave bindings stranded.
- Check safe areas and touch target sizes on a real device where available;
  state what was not tested.
