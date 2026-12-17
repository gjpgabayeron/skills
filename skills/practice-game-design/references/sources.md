# Sources, Provenance and Limits

This skill is an original, condensed design field manual written in original
prose for this MIT repository. Its concepts, workflow shapes and numeric
starting points come from public game-development practice, primary platform
and accessibility documentation, and the editor's own Godot work.

## What this reference covers

- Process: the build -> playtest -> decide loop, question-driven prototypes,
  one-page GDD content, and jam-style triage logic.
- Disciplines: level design, game feel, UI/UX, input, accessibility, audio, AI,
  saves, dialogue, assets, performance, procedural generation and supporting
  production practice.
- Genres: platformer, puzzle, exploration, builder/simulation, endless/score,
  roguelike, RPG, survival/crafting, tower defense and visual novel.
- Godot context is limited to Godot 4.x design-to-engine mapping, mental model
  and verification principles. Deeper Godot API and project guidance lives in
  the companion `operate-godot-projects` skill in this repository, which has
  its own references.
- Excluded on purpose: store-specific publishing, multi-engine facts,
  date-sensitive platform rules, bundled scripts and automated tools. Treat
  those as separate, current tasks.

## Verify before making a hard claim

The numeric defaults in these references (jump feel, camera shake, text sizes,
contrast ratios, wave growth, damage formulas and the like) are **starting
points** from common practice, not universal laws or guarantees. Re-measure with
the real controller, economy and target devices, and re-check primary sources:

- **Godot Engine documentation:** use the version-matched official docs for the
  project's `config/features` version, the class reference, the GDScript style
  guide and import/export notes. Confirm any API or config claim there before
  stating it as fact. Godot's own docs are the authority over this skill or any
  community summary.
- **Accessibility:** Xbox Accessibility Guidelines (especially text size,
  contrast, input, motion and flashing guidance) and
  gameaccessibilityguidelines.com for platform-oriented checklists; WCAG 2.3.1
  and WCAG contrast criteria for web or screen-based UI content. Console
  guidelines may be stricter than WCAG; check the current target platform
  requirements.
- **Flash and motion:** seek the current platform guidance for photosensitivity
  and motion options; the common "at most three flashes per second" rule is a
  floor, not a complete assessment for large-area or high-contrast flashes.
- **Design frameworks and craft:** MDA and core-loop thinking, playtest method
  sources, game-feel writing and level-design references from established
  authors; verify a specific claim against the primary text rather than quoting
  it second-hand.
- **Platform, store and legal rules:** current official platform documentation
  and legal advice for the target market. This skill gives no legal or tax
  advice.

## Reporting provenance

When an answer relies on a number or convention from these references, say it is
a starting point and name the basis (for example "common platformer feel
default" or "WCAG floor") rather than presenting it as measured truth. When the
user's game evidence disagrees, the game evidence wins. When a claim cannot be
verified in the available time or tools, label it as unverified and state what
would check it.

## Maintenance note

This skill targets Godot 4.x conceptually and does not hardcode a single point
release. When updating it, check the current Godot stable docs and the companion
`operate-godot-projects` references for version changes, and keep the Godot-only
boundary: do not add another engine or duplicate engine API recipes here.
