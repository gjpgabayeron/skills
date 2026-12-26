# Styling, tokens, and zoom

Loaded for: colours, radius, spacing, typography, icons, surfaces/
elevation; replacing `px()`/literal values with tokens; zoom or
density behaviour; "it clips at larger text sizes" construction
fixes.

Version gate: token names and accessors are project/Kit facts — read
the project's theme first. In GPUI Kit the theme sets the window's
`rem` from its base `font_size` via `Root`; plain-GPUI projects use
their own theme/`Root` equivalent. Never invent token names.

## One zoom axis, no `px()` in layout

Scale helpers (`text_sm()`, `gap_2()`, `p_4()`, `h_8()`, `size_4()`)
resolve against the base font size that becomes the window `rem`.
Application layout must not call `px(...)` directly, and must not
carry raw hex/`rgb()`/`hsla()` colour literals: colours, radii,
typography, and spacing come from the theme system so every surface
responds to theme and zoom together.

Fixed pixels are allowed only at physical/raster boundaries: a
one-device-pixel hairline, a platform window inset, a bitmap
dimension, a minimum hit-test tolerance. Official GPUI examples use
`px()` inside custom `Element` code — that is the element layer,
not application layout; do not copy it upward into screens.

```rust
// PLAIN GPUI shape: scale helpers, token-driven colour.
// .bg(accent) stands for the project's token accessor/role —
// use the token names the project actually defines.
div()
    .p_4()
    .gap_2()
    .rounded_md()
    .bg(accent)
    .child(label)
```

## Zoom is a system, not a font size

Do not implement zoom by changing text size alone: a larger label in
a fixed-height button, a larger document in fixed pane minima, or
larger rows under a stale virtual-list measurement destroys rhythm
and clips content. One relative scale drives type, spacing,
controls, and icons together. When constructing zoom-affected
surfaces:

- size controls from the scale (`h_8()`-style), never fixed `px()`
  heights that text must fit inside;
- let panes/lists flex and re-measure (min-size rules in
  `architecture-and-shells.md`; virtualized lists re-measure on
  row-height change);
- test at several base-font values, not only the default, and treat
  clipping at any tested value as a construction defect.

User-controlled zoom is the rem axis: set the window rem size
(`set_rem_size(...)` / the theme's base font size), never manual
multiplication or division by `scale_factor()`. OS display scaling
is a different axis again — GPUI already hands layout logical
pixels (see `responsive-adaptation.md`), so rem zoom must not
re-apply the OS scale factor a second time.

## Surfaces and elevation

Elevation explains **stacking, not importance**. The base window
surface is flat; separators and background contrast define regions.
All surfaces of the same kind share one treatment — reuse semantic
surfaces from the theme instead of approximating each card with
unrelated border/shadow literals, and never put a shadow on every
card.

| Surface                                              | Treatment                                    |
| ---------------------------------------------------- | -------------------------------------------- |
| Base window / regions                                | Flat; contrast + separators only             |
| Raised region (sidebar, pane on base)                | One step of tonal contrast, no shadow        |
| Floating layer (popover, menu, dialog, notification) | Shadow allowed — it sits above other content |
| Topmost decision layer (modal over floating)         | Strongest elevation in the system            |

## Typography and icons

- Platform UI font for interface text; monospace only for code,
  identifiers, shortcuts, and aligned numeric data.
- One icon family per product. Icons supplement labels; icon-only
  buttons require a tooltip and an accessible name.
- Filled/coloured icons communicate state; decoration does not get
  the state treatment.
- Button vs Link semantics are construction semantics: a Button
  commits an action (arrow cursor, primary reserved for the default
  commit); a Link navigates (hand cursor). Do not style a clickable
  `div()` into either role — use the project's component.
