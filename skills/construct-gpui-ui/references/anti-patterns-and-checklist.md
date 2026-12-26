# Anti-patterns and shipping checklist

Loaded for: pre-ship verification of a surface just constructed;
diagnosing why a GPUI screen clips, refuses to shrink, ignores the
keyboard, or will not compile at its labelled layer. Run the table
first, then the checklist.

Version gate: "stale API" rows assume the detected project version;
check `provenance-and-versions.md` before declaring any API dead.

## Failure table

| Anti-pattern                                                      | Why it fails                                                   | Correct pattern                                                       |
| ----------------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------- |
| `px(...)` everywhere in layout                                    | Breaks zoom/display scaling; destroys rhythm                   | Rem scale helpers; `px()` only at physical boundaries                 |
| Raw `rgb()`/hex literals in screens                               | Themes cannot respond; surfaces drift apart                    | Theme tokens/roles (project accessor)                                 |
| Shadow on every card                                              | Blurs stacking semantics                                       | Flat base; shadows only on floating layers                            |
| Global/window breakpoints in reusable components                  | Same component lives in sidebar, pane, dialog, page            | `container_query` at the component                                    |
| `flex_1()` without `min_w_0()`/`min_h_0()`                        | Long content refuses to shrink                                 | Min-size zero where overflow must shrink                              |
| Every panel fixed-size                                            | Layout cannot resolve                                          | At least one non-fixed panel per group                                |
| Whole-window scroll                                               | Clips focus rings; shell scrolls away                          | Region-owned scrolling, one owner                                     |
| Zoom by text size only                                            | Fixed buttons, stale lists, clipped panes                      | One relative scale for type/space/controls/icons                      |
| Global `views/`/`models/`/`modals/` folders                       | Features scattered; ownership lost                             | Capability crates/modules, one public boundary                        |
| Reusable component depending on a screen                          | Upward dependency; layer inversion                             | UI layers free of product presentation                                |
| Zed-internal `Button`/`Label`/`cx.theme()` imported in plain GPUI | Does not exist in plain `gpui`; will not compile               | Label layer; use Kit surfaces or project components                   |
| Custom clickable `div()` duplicating Button/Link                  | Wrong semantics, cursor, focus, states                         | Compose the real component                                            |
| Overlay opened/closed during render                               | Non-deterministic focus/lifecycle                              | Event/task-time only, then notify                                     |
| Disabled control still hoverable/clickable                        | Lies about availability                                        | Guard states and handlers on enabled                                  |
| Index-based element IDs                                           | Identity shifts on re-sort/filter                              | Stable IDs per logical element                                        |
| Entity update inside render/handlers of another entity            | Update-while-updating panics/deadlocks                         | Handlers/tasks own updates; render reads                              |
| Stale community snippet (pre-2025 contexts, old entry points)     | `ViewContext`/`new_view` era APIs do not compile               | Detected-version APIs; see provenance register                        |
| Layout value divided by `scale_factor()`                          | Double-applies DPI scaling; invisible at 100%, broken at 125%+ | Logical pixels as returned; convert only `DevicePixels`/OS boundaries |
| User zoom via `scale_factor()` multiplication                     | Conflates OS DPI with app zoom; corrupts layout math           | Rem axis (`set_rem_size(...)`) for user zoom                          |
| `.w_full()`/`.h_full()` on the root element                       | Indefinite parent; falls back to content size                  | Definite logical viewport size on the root                            |

## Shipping checklist

Verify before calling a constructed surface done:

- [ ] Shell chosen (single / sidebar / master–detail / dock) and
      navigation persistent within it.
- [ ] At least one non-fixed panel in every resizable group; primary
      area `flex_1()` with `min_w_0()`/`min_h_0()` where it must
      shrink around long content.
- [ ] No `px(...)` in product layout; no raw colour literals; zoom
      tested at several base-font values, not only the default.
- [ ] No `scale_factor()` division/multiplication in layout (logical
      pixels throughout); OS display scaling tested at 125%/150%,
      distinct from rem zoom — a pass at 100% proves nothing.
- [ ] Reusable components adapt via `container_query`; window-size
      conditions appear only in shell code.
- [ ] Shadows only on floating layers; same-kind surfaces share one
      semantic treatment.
- [ ] Focus ownership explicit: keyboard path walked end-to-end,
      focus ring visible inside clipped/scrolled regions, disabled
      controls guard hover/active/handlers.
- [ ] Scrolling region-owned (one owner per region); shell does not
      scroll away.
- [ ] Placement follows capability boundaries; dependencies point
      downward; no view-to-view dependencies.
- [ ] Render vs RenderOnce chosen by mutability; `render` pure;
      overlay open/close only from events/tasks.
- [ ] Every snippet/example labelled plain-GPUI, GPUI-Kit, or
      Zed-internal-reference — and true at that layer for the
      detected versions.
- [ ] Project's native gates pass when defined (`cargo fmt --check`,
      clippy, tests) — construction is not done on a red gate.
- [ ] Web habits deliberately replaced: persistent panes not page
      navigation, explicit focus/scroll, arrow cursor on buttons.

A failed item is a construction fix, not a waiver: fix it in the
surface just built, or state the trade-off to the user explicitly.
Standalone reporting on surfaces you did not construct is out of
scope for this skill (see SKILL.md Refusal and deferral).
