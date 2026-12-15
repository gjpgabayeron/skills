# Properties, variants, and slots — the component API contract

Policy-level contract for component APIs. This file states what must be true
and how violations are detected; execution mechanics (tool sequences for
creating properties) defer to the host's execution skills (`figma-use`,
`figma-generate-library`). API facts verified Dec 2026; see
`provenance-and-versions.md`.

## Five property types

| Property type     | Controls                                                                                    | Use when                                                                  | API note                                                              |
| ----------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **Variant**       | Structural or visual alternatives (size, state, hierarchy, emphasis)                        | Only axes that genuinely change layout or colour                          | Finite semantic axes; keep axes orthogonal                            |
| **Boolean**       | Layer visibility — currently the only supported boolean-property behaviour (Figma-enforced) | Toggling an attribute without a variant per state                         | Attach via `visible` reference                                        |
| **Instance swap** | Swapping a nested component                                                                 | Bounded single-instance slots; set `preferredValues` to curate candidates | Curation ≠ restriction: users can still pick non-preferred components |
| **Text**          | Editable copy                                                                               | Labels, headings, anything that varies per instance                       | Linked to child text nodes via `characters`                           |
| **Slot**          | Heterogeneous content drop zone                                                             | Content the component must accept without knowing its shape               | `SLOT`; configured via `slotSettings` (§ Slot configuration contract) |

Boolean **variables** are a different mechanism (layer visibility + variant
mapping + prototyping expressions); boolean **component properties** control
node visibility only. Do not conflate them.

## Capture keys; never guess them

`addComponentProperty(name, type, defaultValue)` returns the property key —
the name with a unique id suffixed (e.g. `"ButtonText#4:2"`). Capture the
returned string and attach it via `componentPropertyReferences` (`visible`,
`characters`, `mainComponent` for instance swap, `slotContentId` for slots).
A node can only carry references if it is a component sublayer or instance
sublayer; otherwise `componentPropertyReferences` is `null`.

```js
const labelKey = comp.addComponentProperty('Label', 'TEXT', 'Default text');
textNode.componentPropertyReferences = { characters: labelKey };
```

Never hardcode a key such as `"label#4:0"` and never construct one by
concatenation. Verified nuances:

- **VARIANT is the exception:** its key carries no `#id` suffix (just the
  axis name).
- **`slotContentId` typings gap:** the slot reference key is absent from the
  published `componentPropertyReferences` type union even though the API guide
  uses it — TypeScript consumers may need a cast. Renaming a property changes
  its id.

## Variant count is a design signal (convention)

Reach for boolean, instance swap, and text properties first.

- Boolean replaces icon / no-icon variants.
- Instance swap replaces "different content" variants; curate with
  `preferredValues` (`{type: 'COMPONENT' | 'COMPONENT_SET', key}` — capture
  real component keys, never guess them).
- Text replaces "different copy" variants.

Variants are reserved for genuine structural or visual axes — state, size,
hierarchy. Three axes of 4 × 3 × 2 is 24 combinations; if that math appears,
the property design has failed, not the flexibility.

## Descriptions and ordering

- **`description` is supported only on `SLOT` properties** (Figma-enforced,
  via `editComponentProperty`). No primary source documents setting
  per-property descriptions for TEXT / BOOLEAN / VARIANT / INSTANCE_SWAP in
  the properties panel — do not instruct it. Document the intent of other
  properties in the component's own description or docs page (convention
  workaround).
- Order properties so the most-changed axis is first (usually Variant → Size →
  State → Icon) (convention).
- Expose nested properties only when the nested component's API is genuinely
  part of the parent's contract; otherwise hide them (convention).

## Naming contract (convention)

Property names mirror code props. `Type=Primary, Size=Medium, State=Default`
maps to `variant="primary" size="md"`. Do not introduce an axis with no
code-side counterpart.

> **Enforced (check 6):** properties before variants; orthogonal axes; code
> terminology; captured keys; SLOT descriptions via API present, other
> property intent documented in the component description; no variant where a
> boolean, text, swap, or slot expresses the variability more precisely.

## Composition — the flexibility spectrum

Instance swap, variants, and slots are all component property types. They
differ in **how much freedom** the instance is given.

| Mechanism         | Variability type             | Permits                                                                    | Prevents                               | Correct use                                        |
| ----------------- | ---------------------------- | -------------------------------------------------------------------------- | -------------------------------------- | -------------------------------------------------- |
| **Instance swap** | Bounded single-instance slot | Swapping one nested component from a curated set                           | Layout changes; multiple children      | Icon, avatar, badge, single action slot            |
| **Variant**       | Bounded semantic axis        | Finite states/types (default/hover/disabled, sm/md/lg)                     | Arbitrary content addition             | Action states, sizes, hierarchy levels             |
| **Slot**          | Heterogeneous content        | Adding, editing, resizing, rearranging arbitrary content without detaching | Nothing (boundable via `slotSettings`) | Card body, modal content, repeating lists, sidebar |

**Decision rule:** bounded single instance → instance swap; finite semantic
axis → variant; heterogeneous content → slot. Variants manage state and type;
they are never a workaround for repeating content.

### Slot configuration contract

Every slot must satisfy this contract. A slot without it is incomplete.

| Contract element                                   | API field                                                                                                       |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Stated intent (what belongs inside)                | `description` on the SLOT property                                                                              |
| Preferred instances (curated approved components)  | `preferredValues`                                                                                               |
| Preferred-only enforcement (predictable misuse)    | `allowPreferredValuesOnly: true`                                                                                |
| Child-count bounds (layout breaks outside a range) | `minChildren` / `maxChildren`; `null` = "not set" (docs wording; semantically no bound, equivalent to omitting) |
| Empty-state visibility                             | `displayEmptyByDefault`                                                                                         |
| Stretch behaviour                                  | `stretchChildOnInsert`                                                                                          |

All fields are set through `editComponentProperty()` on the `SLOT` property.
`preferredValues` and `description` are siblings in the options object, not
fields inside `SlotSettings`; the settings shape is
`{ stretchChildOnInsert?, displayEmptyByDefault?, minChildren?, maxChildren?,
allowPreferredValuesOnly? }` with `number | null` bounds (`minChildren` must
be ≤ `maxChildren` when both are set).

**Detect violations by API, not by eye.** Read `SlotNode.limitViolations`,
which returns `Array<'BELOW_MIN' | 'ABOVE_MAX' | 'HAS_NON_PREFERRED'>` and is
empty when within limits (`BELOW_MIN`/`ABOVE_MAX` are mutually exclusive;
kinds may co-occur with `HAS_NON_PREFERRED`). An edit that breaks a bound does
**not** throw or fail — limits guide in the UI rather than restrict.

```js
if (slotNode.limitViolations.length > 0) {
  // report each kind; do not silently accept
}
```

**Structural constraints (Figma-enforced):**

- Setting `layoutMode = 'GRID'` on a slot frame throws
  `cannotApplyGridToSlot`.
- Applying a slot property via `componentPropertyReferences` to an
  unsuitable frame throws `cannotApplySlotPropertyToFrameWithGrid`,
  `cannotApplySlotPropertyToFrame`, or `cannotApplySlotPropertyToNonFrameNode`.
- A slot is a **nested frame inside the main component** (a sublayer carrying
  the property reference) — never the component's top-level frame, and never
  nested inside another slot (properties cannot be applied to layers from
  inside a slot). Help documents "any frame in a main component" can become a
  slot; "direct child only" is stricter than the primary wording and is not
  claimed here.

### Slot or boolean visibility?

If an optional region is a **whole component** with its own contract, use a
slot. If it is a **single layer that toggles**, use a boolean property. Do not
model an optional icon as an empty slot; do not model a card body as a boolean.

### Documentation rule (convention)

A flexible component is not done until the mechanism (swap / variant / slot),
its intent, its limits or curation, and its fallback behaviour are explicit —
in the component description, a documentation page, or a Dev Mode annotation.

> **Enforced (checks 4–5):** every flexible region declares its mechanism and
> intent; every slot is configured through `editComponentProperty()` or its
> omission is justified as deliberately unbounded; violations are read from
> `limitViolations`; slots are never the expression of a finite axis.
