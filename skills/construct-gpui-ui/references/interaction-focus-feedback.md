# Interaction, focus, and feedback

Loaded for: keyboard path and tab order, focus rings/handles,
disabled states, hover/active styling, dialogs/menus/popovers,
scrolling regions, cursor and state feedback while constructing a
surface.

Version gate: focus/action APIs are plain GPUI; focus-ring helpers
and overlay components differ per layer (GPUI Kit catalogue vs
project components) — use the detected project's surfaces.

## Explicit focus ownership

GPUI has no browser-style focus fallback: every surface owns its
focus deliberately.

- State the keyboard path before generating (workflow step 1):
  entry point, tab order, escape/close route, and where focus lands
  on open and on close.
- Interactive elements that need focus carry a focus handle and are
  reachable in the stated order (`track_focus`, `tab_index`/
  `tab_stop`-style surfaces per layer).
- A clipped/scrolled region must not clip the focus ring out of
  existence: if the ring is drawn outside the visible region, fix
  the region (see scrolling below), never drop the ring.

## Disabled and state styling

- Disabled controls must not respond: guard hover/active/refinement
  styling and handlers behind the enabled state. A disabled control
  that still highlights or clicks is a construction defect.
- State styles reuse the ordinary style methods on a detached node —
  there is no second grammar for what a style is. Build the base
  style once; hover/active/disabled/focused are refinements of it.
- Cursor communicates role: arrow on buttons, hand only on links.
  Do not copy web affordances (hand cursor everywhere, hover-only
  action reveal) into desktop surfaces.

## Overlays: event-time only

Popovers, menus, dialogs, and notifications may be opened or closed
only while handling an event or a task — never during render.
Render reads state; the handler/task that owns the state change
opens the overlay and notifies. The same rule keeps overlay focus
placement deterministic: focus moves in, and returns to its opener,
from event code.

## Scrolling ownership

- One owner per scrollable region: the region whose content
  overflows scrolls; its scrollbar belongs to it. Nested scrollers
  without an owner (window + pane + list all scrolling) are a
  failure mode — assign exactly one.
- Whole-window scrolling is a shell smell: when only a list or
  document body overflows, that region scrolls and the shell —
  navigation, toolbar, status — stays fixed and reachable.
- Virtualized lists (`uniform_list`-style) own their measurement:
  when row height changes (zoom, theme), measurement must refresh
  or rows clip — construct for re-measurement, per
  `styling-tokens-zoom.md`.

## Feedback is immediate and local

- State visible in the same frame the handler runs: mutate, then
  `cx.notify()`; delayed or global-state-mediated feedback reads as
  lag and breaks the keyboard path's predictability.
- Primary actions look primary exactly once per surface (default
  commit); destructive/danger variants are labelled at component
  level (variant systems belong to the component layer — see
  `elements-construction.md`), never improvised per call site with
  literal colours.
- Loading/empty/error states are constructed, not omitted: a surface
  with no data state is unfinished, however pretty its populated
  state is.
