# Architecture and shells

Loaded for: deciding where a feature, view, dialog, or component
lives; choosing or changing an application shell; panel contracts
(fixed vs flexible); feature-to-feature communication; which crate
may depend on which.

Version gate: detect the stack from `Cargo.toml` first (plain `gpui`
vs `gpui-kit`). Layer names below use current GPUI Kit vocabulary;
legacy aliases are mapped in `provenance-and-versions.md`.

## Layers — dependencies point downward

Higher layers own domain meaning and orchestration; lower layers own
reusable presentation or behaviour. A reusable component must never
depend on an application screen.

```text
app shell          compose windows and feature crates; minimal logic
feature crate      one capability: model, services, views, commands,
                   dialogs, workflow
app component      repeated domain-aware pattern, app-owned
gpui_kit::component  GPUI Kit themed general-purpose UI
gpui_kit::base       GPUI Kit reusable behaviour/geometry, unstyled
```

Plain-GPUI projects have no Kit layers: the same rule applies with
the project's own ui/theme modules in the lower rows, and Zed's
internal `crates/ui` + `crates/theme` are read-only reference for
what such a layer can look like — never a dependency to add.

## Organise by capability, not by role

In larger applications, a feature is a crate owning its model,
commands, views, and dialogs — not one more file in a global
`views/`, `models/`, or `modals/` directory. A dialog that edits a
workspace belongs to the workspace feature; only the reusable dialog
primitive belongs to a UI layer.

```text
crates/
├── app/         compose windows and features
├── workspace/   feature: model, commands, view, dialog
├── search/      feature crate
├── settings/    feature crate
└── shared/      stable capability with multiple owners
```

Do not force crate splits onto a small app: inside one crate,
capability modules with one public boundary carry the same rule.
Split when ownership, reuse, or compile-time boundaries demand it,
not by ceremony. When features communicate, prefer an explicit
command, event, data type, or small shared service over a dependency
between their views.

## Choose a stable shell

Most desktop apps use one of these; pick deliberately, then keep
navigation persistent inside it:

| Shell             | Shape                                               | Use when                        |
| ----------------- | --------------------------------------------------- | ------------------------------- |
| Single workspace  | Toolbar/titlebar above one primary view             | One main task surface           |
| Sidebar workspace | Persistent navigation beside a changing detail view | Settings, sections, collections |
| Master–detail     | Resizable collection + detail panes                 | Lists with per-item detail work |
| Dock/workspace    | Tabs, split panes, persisted arrangements           | Editors, multi-document tools   |

GPUI owns layout boundaries — titlebar, panes, tabs, split layout,
resize handles, drag/drop, focus bookkeeping, persistence, OS menus:
compose them (plain GPUI primitives, GPUI Kit Shell/dock surfaces, or
the project's own shell) instead of hand-rolling replacements.

## Panel contracts

- Give the primary work area the remaining space with `flex_1()` and
  `min_w_0()` / `min_h_0()` where overflowing children must shrink. A
  `flex_1()` child may still refuse to shrink around long content —
  the min-size zero is what lets it.
- At least one panel in every resizable group must remain non-fixed
  so the layout can resolve.
- Fixed means a deliberate size (sidebar width, toolbar height), and
  fixed sizes still come from the scale/theme, not layout `px()`.

```rust
// PLAIN GPUI shape: fixed sidebar, flexible shrinking primary area.
h_flex()
    .child(sidebar)
    .child(div().flex_1().min_w_0().child(primary_content))
```

## Scrolling is region-owned (placement half)

Shells decide _which region_ may scroll; the interaction reference
owns the behaviour rules. Scroll only the region whose content
actually overflows — never make the whole window the scroller when a
list or document body is the thing that overflows. A clipped region
also clips outward focus rings, so scrolling placement and focus
placement are one decision, made here, verified there.
