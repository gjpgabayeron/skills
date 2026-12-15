# Auto Layout — the responsiveness contract

Contract-level rules for library frames/components. Execution mechanics
(setting flows, sizing, and measuring results through tool calls) defer to
the host's execution skills (`figma-use` Auto Layout rules). "Auto Layout on
every frame" is this skill's **convention** for library files (strict scope:
see `SKILL.md` Enforcement scope), not a Figma restriction.

## Flow

**Vertical, Horizontal, and Grid** (Figma-enforced). Grid is two-dimensional:
children sit in rows and columns, may span, and do **not** wrap the way Wrap
flow does. **Wrap** is available on horizontal and vertical flows so overflow
spills into new rows or columns.

Gap nuance (Figma-enforced): Grid exposes separate row-gap and column-gap.
Horizontal/vertical flows expose both axes of gap only when Wrap is on;
without Wrap there is effectively the single flow-axis gap.

| Sizing rule        | Behaviour                                                                                           | Use for                                        |
| ------------------ | --------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| **Hug contents**   | Shrinks or grows to fit children; only on auto-layout frames                                        | Buttons, tags, labels — sized by content       |
| **Fill container** | Expands into space left after padding, gaps, fixed siblings; only on children of auto-layout frames | Flexible-width elements in a responsive parent |
| **Fixed**          | Keeps its size regardless of children                                                               | Dimensions that must not change                |

## The July 2026 layout version (Figma-enforced; ⚠ date-stamped)

From July 2026, newly created frames use an updated layout engine that matches
CSS more closely (verified against Figma help, Dec 2026):

- Padding is always honoured — a frame cannot render narrower than its
  combined padding (border-box-like).
- **Inside** strokes are included in layout by default; centre/outside strokes
  still paint but do not count in layout even if marked included.
- `Fill container` children split space by **content area**, so a
  thicker-stroked or more-padded child receives more outer size to equalise
  content area.
- Auto gap never goes below 0 and collapses to the start rather than
  overlapping; a single child in a Between auto-gap stack aligns to start.

Legacy frames keep the old behaviour until updated. Update paths exist per
frame (layout-version dropdown) and in bulk (Actions → Update layout version
for selection/page). Switching between versions is supported until
**January 2027**, after which legacy frames get an Update button rather than a
toggle back (⚠ recheck before relying on the cutoff). The layout version
cannot be overridden on instances.

- Use **Update layout version** deliberately when standardizing an existing
  library — it can change rendered sizes, so review after updating.
- Never mix layout versions inside one component (**convention** — Figma
  applies the setting per frame/component and does not prohibit mixing).

## Constraints and the absolute escape hatch

- Use resizing constraints (Left/Right/Center/Scale) only for children that
  are genuinely pinned, not as a substitute for Auto Layout.
- **Absolute position** is legitimate for overlays (badges, close buttons,
  drag handles). It is not legitimate for content that should flow. Absolute
  children must still be variable-spaced and documented.

## Nested patterns that hold up (convention)

- **Header / body / footer** as three Auto Layout children, body set to Fill.
- **Intrinsic vs. flexible**: Hug for content-sized children, Fill for the one
  child that should absorb space. More than one Fill child is usually a layout
  bug.
- **Grid vs. Wrap**: Grid for a deliberately two-dimensional bento or
  dashboard; Wrap for a card grid that should reflow from three columns to
  one.
- Set **min/max width** on text-bearing containers so labels wrap instead of
  stretching the layout.

## Spacing discipline (convention)

Every padding and gap value in a library component resolves to a spacing
variable (number variables scoped `GAP`). When no spacing step exists for a
needed value, flag the gap; do not invent a magic number.

> **Enforced (check 3):** Auto Layout on library frames/components;
> spacing variable-backed; sizing chosen deliberately; one layout version per
> component; Wrap or Grid for multi-column layout instead of nested manual
> frames.
