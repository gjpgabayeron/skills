# Responsive adaptation

Loaded for: "adapts when narrow/wide", resize behaviour, collapsing
navigation, grid reflow, breakpoint questions, zoomed/narrow pane
construction. This is the section no incumbent GPUI skill covers —
build it from the official GPUI API, labelled by layer.

Version gate: `container_query` and `window.viewport_size()` are
plain-GPUI API; grid reflow helpers are GPUI Kit surfaces — verify
names/signatures against the detected version's docs.rs/catalogue.

## Imperative, constraint-driven

GPUI has no `@media` queries and no global CSS cascade.
Responsiveness is a Rust function of measured constraints, evaluated
where the constraint lives. There are exactly two honest sources of
constraint:

## Shell-level: `window.viewport_size()`

Use the window size for top-level shell decisions only (collapsing a
navigation rail, stacking the whole layout):

```rust
// PLAIN GPUI: shell-level decision from the window size.
let compact = window.viewport_size().width < px(600.);
let layout = if compact { v_flex() } else { h_flex() };
```

`px(600.)` here is a breakpoint threshold — a physical window-size
comparison, the legitimate `px()` use. (In this fragment `v_flex()`/
`h_flex()` are GPUI Kit helpers; the plain-GPUI spelling is
`div().flex().flex_col()` / `.flex_row()`.)

## Component-level: `container_query`

Use `container_query` when a component should change layout to fit
the space its _parent_ gives it — the same component may sit in a
sidebar, a pane, a dialog, and a full page at once, so window
breakpoints cannot decide for it. It measures the element first
(two-pass, like `uniform_list`), then calls the closure with that
size. By default the element fills its parent (`size_full()`
semantics): contents cannot influence the container's own size.

```rust
// PLAIN GPUI: component adapts to its container, not the window.
container_query(|size, _window, _cx| {
    if size.width < px(240.) {
        div().child("Narrow layout")
    } else {
        div().child("Wide layout")
    }
})
```

Decision rule: _who owns the constraint?_ Window → shell decision,
viewport size. Parent allocation → component decision,
`container_query`. Choosing by habit instead of ownership is the
failure this reference exists to prevent.

## Grid reflow

For grids, reflow to fewer columns at narrow containers instead of
shrinking every cell below usability — one-column stack below the
breakpoint, selection/interaction intact during reflow (GPUI Kit
`GridLayout::reflow(...)`; verify the current catalogue name
against the detected GPUI Kit version). For content-aware columns,
prefer
shrink-aware sizing (the `minmax(0, max-content)` intent: size to
content, still able to shrink) so columns track content without
refusing the container's width.

## Breakpoints are explicit conditions

Formal breakpoint enums (`Xs`/`Sm`/`Md`/`Lg`/`Xl`/`Xxl`) exist in
some toolkits, but global window breakpoints are the wrong tool for
reusable components: use them for shell decisions, `container_query`
for components. When a breakpoint threshold is needed, write it as an
explicit Rust condition at the owning layer — no hidden global.

## Construction checks

- Test the narrow case that actually occurs (narrow pane, not just
  a small window) and the zoomed case (see
  `styling-tokens-zoom.md`): adaptation and zoom interact, because
  larger base fonts wrap/scroll sooner inside the same container.
- Reflow/adaptation must not strand focus or clip focus rings — see
  `interaction-focus-feedback.md` before shipping any clipped
  adaptation.
- Defaults are measured, not assumed: if a component's size must
  come from its contents, say so explicitly — `container_query`'s
  fill-parent default will otherwise silently decide for you.
