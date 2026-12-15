# Variables and modes — the token architecture

Contract-level rules for library tokens. Execution mechanics (creating,
binding, and validating variables through tool calls) defer to the host's
execution skills (`figma-use`, `figma-generate-library`). Figma-enforced facts
below were verified against primary sources in Dec 2026; see
`provenance-and-versions.md` for sources and the corrections log. Rules marked
**convention** are this skill's governance model, not Figma enforcement.

## Value types

The Figma UI presents **four classic variable types**: Color, Number, String,
Boolean. The Plugin API's resolved-type union is wider — six values:
`BOOLEAN | COLOR | EASING | FLOAT | STRING | TIMING`
(`VariableResolvedDataType`; API literals are uppercase, e.g. `FLOAT` is the
"Number" type).

- `EASING` (motion easing values) and `TIMING` (duration/delay in seconds)
  serve animation and prototype settings. They are **not design tokens**:
  document them if a library uses them, but exclude them from check 2's
  token-binding enforcement, which covers design values (colour, spacing,
  radius, typography inputs).
- Boolean variables in **Design mode** bind to **layer visibility** and can map
  to a true/false variant property. They cannot be applied directly to a
  Boolean component property — use a variant property instead.
- Boolean/other variables in **expressions and conditionals** are a
  _prototyping_ feature (Set variable / Conditional prototype actions). That
  is not design-canvas conditional logic and is out of this skill's scope
  (near-miss trigger).

## Three tiers (convention)

| Tier                     | Role                                  | Example                                      | Binding rule                                               |
| ------------------------ | ------------------------------------- | -------------------------------------------- | ---------------------------------------------------------- |
| **Primitives**           | Raw values, no semantic meaning       | `color/blue/600: #006BD9`, `space/4x: 16px`  | Never bound to a layer; scoped out of every picker         |
| **Semantic**             | Purpose-driven alias of a primitive   | `color/action/primary` → `color/blue/600`    | The tier designers and components bind to                  |
| **Component** (optional) | Exact mapping to a component property | `button/background` → `color/action/primary` | Enterprise scale; each tier references only the tier below |

**Alias chain (convention):** semantic aliases primitive, component aliases
semantic. A variable never holds a raw value below the primitive tier; no
layer binds a primitive. This tiering is a governance convention — Figma does
not enforce it.

## Code syntax is mandatory where a token ships to code

```js
variable.setVariableCodeSyntax('WEB', 'var(--color-bg-primary)');
```

Verified API facts:

- Signature: `setVariableCodeSyntax(platform, value)` with
  `platform: 'WEB' | 'ANDROID' | 'iOS'` (note the `iOS` casing). Read back via
  the variable's `codeSyntax` map.
- Dev Mode shows the mapped string verbatim in code snippets (CSS for Web,
  SwiftUI/UIKit for iOS, Compose/XML for Android). Figma inserts the string
  exactly as given; it does not convert between formats.
- **No format is enforced.** `var(--…)` is conventional for WEB, not required —
  search the codebase for the real custom-property/theme reference and use that
  exact string. A guessed name is worse than no mapping.

A token with no code syntax that ships to code is incomplete: flag it in
check 2 rather than letting it ship.

## Collection organization (convention)

- One collection per **concern** (colour, spacing, typography, radius) or per
  **tier**, but not both at once — pick a convention and hold it.
- Name with slash hierarchies that match code (`color/action/primary`, not
  `Action Primary Blue`).
- Keep primitives in their own collection so scoping can hide them wholesale.

## Modes

Modes are named variants of a collection (Light/Dark, Brand A/B,
Compact/Comfortable) that resolve an entire collection with one toggle on a
frame or component. Brands and themes are modes, not duplicate components
(convention).

**Mode limits are plan-dependent (⚠ verify against the current plans table
before relying; snapshot Dec 2026):** Professional up to 10 modes per
collection, Organization up to 20, Enterprise is listed as "Unlimited modes
with extended collections". Confirm the file's plan before assuming a new mode
can be added.

**Extended collections (Enterprise):** an extended collection is a child of a
parent collection, one per brand/theme. It **inherits the parent's modes and
variables and cannot add modes or variables** — it only overrides values.
"Unlimited modes" is plan-table shorthand for scaling brands out of the parent
into many overriding collections, not unlimited mode columns in one collection
(the REST API additionally documents a 40-mode maximum per collection). Edit
structure in the parent; override values in the child.

**Mode resolution (Figma-enforced):** switchable targets include Layers,
Frames, Components/component sets, Sections, Groups, and Pages. An object set
to **Auto** takes its parent container's mode, recursively up the hierarchy;
with no explicit ancestor mode it falls back to the collection default. An
explicit mode overrides ancestors for that subtree.

**Cascade (convention):** page → section → frame → component. Apply at the
highest node that needs the variation and let it inherit; do not re-apply the
same mode at every level.

## Scoping is picker enforcement, not API enforcement (convention to scope)

Scope every variable that supports scopes to the properties it may bind
(`Variable.scopes`). Verified limits:

- Scopes currently apply to `FLOAT`, `STRING`, and `COLOR` variables only —
  Boolean/Easing/Timing variables have no valid scopes, so "scope every
  variable" is overbroad.
- Scoping limits what pickers show in the Figma UI. Per the API reference,
  setting scopes **does not prevent** binding via the Plugin API. Treat
  scoping as guardrail + intent signal, and audit bindings separately
  (check 2).
- Scope literals include `ALL_FILLS`, `FRAME_FILL`, `SHAPE_FILL`, `TEXT_FILL`,
  `STROKE_COLOR`, `EFFECT_COLOR` (colour); `GAP`, `CORNER_RADIUS`,
  `WIDTH_HEIGHT`, `STROKE_FLOAT`, `EFFECT_FLOAT`, `OPACITY` (number — there is
  no `SPACING` literal; the UI groups Auto Layout gap/padding under gap);
  `TEXT_CONTENT`, `FONT_FAMILY`, `FONT_STYLE` (string).

Scoping is how primitives are kept unreachable in component-facing pickers and
how a semantic token is prevented from being offered as a radius.

## Variables in styles — binding is property-specific

- **Text styles:** String variables bind font family and font weight/style
  name. Number variables bind font size, numeric font weight, line height,
  letter spacing, paragraph spacing, and paragraph indent. Text-style
  **colour/fill is not supported inside a text style** — bind fill colour on
  the layer (or via a colour style), not in the text style. Alignment,
  decoration, case, lists, and OpenType are text-style properties with no
  documented variable binding.
- **Effect styles:** colour variables bind the shadow colour in an effect
  style (documented step-by-step). Number variables scoped to Effects cover
  shadow/blur X, Y, blur, and spread on effects/layers; an equally explicit
  numeric-in-effect-style procedure is not documented — verify before relying
  on it.
- **Colour styles** bind colour variables to solid fills and gradient stops.

Typography and effects in library components resolve to **named text and
effect styles** — that part is convention (check 2); which properties accept
bindings is Figma-enforced as above.

> **Enforced (check 2):** every fill, stroke, spacing, and radius in a library
> component resolves to a semantic or component token with code syntax where
> it ships to code; no raw values; no bound primitives. Typography and effects
> resolve to named styles. Flag raw values; refuse to bind a primitive.
> Easing/timing variables are excluded from this check.
