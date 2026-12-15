# Team collaboration — adaptive ops rules

Loaded for: `CODEOWNERS`, ownership splitting, review ops checklist,
branching proposals, addon vendoring policy, onboarding. Team size is
detected (contributor signals, existing `CODEOWNERS`, branch protection),
never assumed; when unknown, apply the **small-team defaults** (middle
column) — safe for solo, not burdensome for a small team.

## Size matrix

| Practice                   | Solo                                                                       | Small (2–4) — default when unknown                                                              | Larger                                                               |
| -------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Merge strategy for `.tscn` | Plain text; editor-first                                                   | Plain text + split scenes by owner; `.uid` driver if 4.4+; gdmerge only by explicit team choice | Driver (`.uid` or gdmerge) mandatory; scene-owner review required    |
| Ownership                  | `CODEOWNERS` optional (self)                                               | `CODEOWNERS` for `project.godot`, `export_presets.cfg`, CI, autoload bootstrap                  | `CODEOWNERS` per area (features/scenes by folder) + required reviews |
| LFS                        | Optional; still set up _early_ if assets large (retrofit rewrites history) | Set up before first asset commits; document patterns                                            | Mandatory patterns + quota owner                                     |
| Gates                      | Run ladder locally before push                                             | Pre-commit fast subset + CI full ladder                                                         | CI required checks; no direct-to-main                                |
| Engine upgrades            | Own branch/PR to self                                                      | Dedicated upgrade PR; review `.import` diff                                                     | Upgrade branch + freeze window; backport discipline                  |

## `CODEOWNERS` starter (adapt handles/areas)

```text
/project.godot                 @owner
/export_presets.cfg            @owner
/.github/workflows/            @owner
/addons/                       @owner   # vendored: updates via upstream flow only
/scenes/gameplay/              @dev-a
/scenes/ui/                    @dev-b
/scripts/autoload/             @owner   # bootstrap: order-sensitive
```

Rules: one accountable owner per sensitive path; `CODEOWNERS` describes
_review ownership of operations surfaces_, not code authorship. Keep the
file at repo root (or `.github/CODEOWNERS`) so GitHub enforces it.

## Scene ownership (the merge-conflict lever)

- Split scenes along ownership boundaries (feature folders) so parallel
  work touches different `.tscn` files. A single mega-scene edited by
  everyone is the top `.tscn` conflict source — splitting it is an ops
  change worth proposing (with the pattern skill, if installed, for the
  code side).
- Godot scenes are single-owner assets, **not** realtime-collaborative
  (upstream design position since 2016, godotengine/godot#7139, still
  operative) — plan workflow around that fact, don't fight it.

## Review ops checklist (PRs touching ops surfaces)

- [ ] `*.import` and `.uid` sidecars moved/committed with their sources?
- [ ] No `.godot/**`, binaries, keys, or `export_credentials.cfg` added?
- [ ] LFS pointers (not raw binaries) for newly tracked asset types?
- [ ] `export_presets.cfg` diff reviewed (preset names still match CI)?
- [ ] Gate ladder results pasted (exact commands + counts), not asserted?
- [ ] Engine-version or addon-version change isolated in its own PR?

## Addons: vendoring vs submodule

- Detect: `addons/<name>/plugin.cfg` version vs upstream release. Record
  the pinned version somewhere durable (README ops section or `AGENTS.md`).
- Vendored copy: updates are deliberate — diff against upstream, run gates,
  commit as one reviewable change. Submodule: pin the SHA, document the
  `git submodule update --init` onboarding step with LFS.
- Removing an addon: confirm no scene/script references remain
  (`class_name` cache + `.tscn` ext_resource paths), run import + check.

## Onboarding (clone-to-gates in <15 min)

1. Install pinned editor version + export templates (per-OS paths in
   export reference).
2. `git lfs install` (if used) → clone → `git submodule update --init` (if used).
3. `godot --headless --path . --import` → check-only → tests.
4. Read `AGENTS.md` ops section + this repo's `CODEOWNERS`.
