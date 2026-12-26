# Element construction

Loaded for: shaping a view or component; choosing between `div()`
composition, `RenderOnce`, a retained entity view, and a custom
`Element`; wiring clicks/handlers/`cx.notify()`; composing reusable
components without inventing primitives.

Version gate: detect the stack and versions first. `h_flex()`/
`v_flex()` and Kit component traits below are GPUI Kit surfaces, not
plain GPUI; plain GPUI composes with `div()` flex methods.

## Pick the unit by mutability, not size

| Unit                   | Owns surviving state?         | Construction signature                                             |
| ---------------------- | ----------------------------- | ------------------------------------------------------------------ |
| `div()` element tree   | No                            | Built inline in a parent's render                                  |
| `RenderOnce` component | No — values passed in         | `render(self, window, cx: &mut App)`, derive `IntoElement`         |
| Entity view (`Render`) | Yes                           | `render(&mut self, window, cx: &mut Context<Self>)` on `Entity<T>` |
| Custom `Element`       | Layout/prepaint/paint control | Last resort only (below)                                           |

```rust
// PLAIN GPUI: a retained view (state survives between frames).
impl Render for SearchView {
    fn render(
        &mut self,
        _window: &mut Window,
        cx: &mut Context<Self>,
    ) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .child(self.query.clone())
            .child(SearchResults::new(&self.results))
    }
}
```

```rust
// PLAIN GPUI: a RenderOnce component (built while constructing the
// parent's tree; render consumes self, receives &mut App).
#[derive(IntoElement)]
struct Chip {
    label: SharedString,
}

impl RenderOnce for Chip {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        div()
            .px_2()
            .py_0p5()
            .rounded_md()
            // bg comes from the project's theme/token source.
            .child(self.label)
    }
}
```

If a component needs state that must survive rendering, it is a view
or another entity — pass values in, do not smuggle state into a
`RenderOnce`.

## Styling `div()`

`div()` is the general-purpose container. Chain Tailwind-style
methods (`.flex()`, `.flex_row()`, `.px_2()`, `.gap_2()`);
`.child(...)` for one child, `.children(...)` for several,
`.when(cond, ...)` for conditional styling, `.when_some(opt, ...)`
for optional values:

```rust
div()
    .flex()
    .flex_row()
    .gap_2()
    .when(compact, |el| el.flex_col())
    .child(body)
```

Text is built-ins/`SharedString`: store label/text state as
`SharedString` (cloning it into the tree is cheap and is the norm);
do not scatter owned `String` clones through render.

## Input and notifications

- Attach `.on_click(...)` (and friends) only to an element with an
  `.id(...)`; interactive elements also need stable identity across
  frames — index-based element IDs are a known failure mode.
- Wrap handlers in `cx.listener(...)` to receive `&mut T` and
  `&mut Context<T>`; mutate the view's own state there, then
  `cx.notify()` when the change affects the UI.
- Keep `render` pure: no entity updates, no subscription/task
  creation, no overlay open/close during render. Updates happen in
  handlers and tasks; render only reads.
- A callback belongs to the snapshot that produced it: handlers must
  stay correct across repaints (no captured indices that a re-sort
  invalidates, no stale entity clones captured by value).

```rust
div()
    .id("increment")
    .on_click(cx.listener(|this, _event, _window, cx| {
        this.count += 1;
        cx.notify();
    }))
    .child("Increment")
```

## Custom `Element` — last resort

Start with built-in elements and `RenderOnce` components. Implement
`Element` only when layout, prepaint, or paint must be controlled in
ways those builders cannot express — the canonical case is text
shaping/selection (`TextElement`-style work). Reaching for `Element`
to restyle a button is composition failure: state it as a task
problem (step 1 of the workflow) and compose instead.

## Composition rules

- Compose established components before inventing primitives; a new
  primitive needs genuinely new behaviour, and then it belongs at
  the lowest layer that can own it (see
  `architecture-and-shells.md`).
- Stateless-first: most reusable GPUI components are `RenderOnce`
  value components receiving variant/size/state as fields — the
  GPUI Kit component layer is built this way. Stateful behaviour
  lives in the owning view/entity, passed down as values and
  callbacks.
- Variant/state styling reuses the ordinary style methods on a
  detached node (`StyleRefinement`-style in Kit components); there
  is no second grammar for what a style is — hover/active/disabled
  are the same methods guarded by state.
- Custom clickable `div()`s duplicating a real Button/Link component
  are a failure mode: use the component, or extract one.
