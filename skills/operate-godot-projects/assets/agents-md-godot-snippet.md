<!--
  Godot operations section for a project's AGENTS.md.
  HOW TO USE: insert into the EXISTING AGENTS.md (never replace the whole
  file), replace every <...> placeholder with detected repo reality, delete
  inapplicable lines, then re-read the full file to confirm no existing
  project rule was removed or contradicted.
-->

## Godot operations

- Engine: Godot <4.x.y> (detected from `project.godot` → `config/features`;
  do not upgrade the engine as a side effect of other work).
- Language: <GDScript only | GDScript + C#>. Frameworks/addons pinned:
  <GUT 9.x | gdUnit4 vX | none>; <addon list + versions>.

Gate ladder (run in order; report exact commands, exit codes, test counts):

```bash
godot --headless --path . --import            # fresh clone / after upgrade
godot --headless --path . --check-only        # parse
gdformat --check .                            # format (pinned gdtoolkit==4.*)
gdlint .                                      # lint
# tests: <exact project command — assert test COUNT, not just exit 0>
godot --headless --path . --quit-after 120    # boot smoke
godot --headless --path . --export-release "<PresetName>" <out/path>  # if asked
```

Resolved decisions for this repo (don't re-ask):

- Layout: <feature-split | co-located — follow existing folders>.
- Merge strategy: <.tscn plain text | .uid merge=ours | gdmerge> (+ setup:
  <git config merge.ours.driver true | gdmerge git-install>).
- Input: actions in `project.godot` `[input]`; no raw keycodes in gameplay
  code. Autoloads (order-sensitive): <list>; owner: <name/path>.
- LFS: <patterns or "not used">. Setup before committing large assets.

Do not edit / never commit:

- `.godot/` (cache + export credentials), exported binaries, `godot.gdkey`,
  keystores, `.env*`.
- Vendored addons under `addons/` (update via upstream flow, pinned PR).
- Generated `.import` churn outside an engine-upgrade change.

Ask a human before: installing tooling/addons/MCP servers, engine upgrades,
LFS retrofits (history rewrite), encrypted-export/key changes, deleting
resources or addons, force-pushes.
