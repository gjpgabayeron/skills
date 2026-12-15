# Version control — Godot repo operations

Loaded for: `.gitignore`/`.gitattributes` setup or audit, Git LFS, `.uid`
sidecars, `.tscn`/`.tres` merge strategy and conflict playbook, branching
and version pinning, first-commit sequence.

## What belongs in the repo

Commit:

- `project.godot` and **all `*.import` files** (the import metadata lives
  next to sources; omitting them breaks fresh clones).
- Text sources: `.gd`, `.tscn`, `.tres`, `.gdshader`, addons you vendor
  (pinned, see team reference), `export_presets.cfg` (4.1+: contains **no
  credentials**).
- ⚠ Since Godot **4.4**: the `.uid` sidecar files (`.gd.uid`, `.cs.uid`,
  `.gdshader.uid`) — commit them, **never gitignore them, move them with
  their source**. They stabilise resource identity across machines.

Never commit:

- `.godot/` — imported/converted cache **and** `export_credentials.cfg`
  (credentials live there since 4.1; committing `.godot/` leaks them).
- Exported binaries/builds, encryption keys (`godot.gdkey`, keystores),
  OS/editor junk. ⚠ Generated `.translation` outputs, if they appear in the
  worktree, are import products — gitignore them (fresh, verify location
  first); the CSV/PO *sources* are committed.

## `.gitignore` / `.gitattributes` — official vs template

- ⚠ What the editor **generates** (4.1+) is minimal: `.gitignore` contains
  only `.godot/` (+ `android/` on Android exports); `.gitattributes`
  contains only `* text=auto eol=lf`. Everything else in the shipped
  templates (`assets/gitignore.template`, `assets/gitattributes-*.template`)
  is a docs-recommended/manual addition — say so when you install them.
- `core.autocrlf input` **or** the `.gitattributes` LF line — pick one
  mechanism per repo and document it; mixing both causes churn.
- Audit check: `git check-ignore` / `git ls-files` on a fresh clone — any
  tracked `.godot/**` or `*.uid` ignored-and-untracked is a finding.

## `.tscn` merge strategy (choose explicitly, per team size)

`.tscn`/`.tres` are text but merge-hostile: editor-generated random IDs and
ordering churn. Options, in increasing investment:

1. **Plain text + editor-first workflow** (solo / tiny teams, or low scene
   overlap): commit text scenes, resolve conflicts in the editor, keep
   scene files small and ownership-split by folder (see team reference).
2. **`.uid` sidecar driver** (4.4+, community recipe —
   `assets/gitattributes-uid-ours.template`): `*.uid merge=ours` plus
   `git config merge.ours.driver true` **per clone** (Git config is local;
   note it in onboarding). ⚠ This recipe is community practice, not an
   official Godot feature — label it as such.
3. **gdmerge** (`hyprtuna/gdmerge`, v0.3.6 Dec 2026 — ⚠ created Aug 2026,
   single-author, pre-1.0, *unproven at scale*): semantic scene merge via
   `cargo install gdmerge` (Rust 1.85+ build or prebuilt binary); its
   installer writes `merge=gdmerge` for `*.tscn`/`*.tres`. The driver is a
   **per-teammate local install**; a missing binary falls back to text
   merge. Recommend only with the maturity caveat stated, and document the
   install step in onboarding.

Conflict playbook (any strategy): never resolve a `.tscn` conflict by
hand-editing IDs blindly — take the scene-owner side, re-apply the other
side's change in the editor, then run the gate ladder. Long-term: split
scenes so two people rarely own the same file.

## Git LFS

- Set up **before the first commit of large assets** (textures, audio,
  video, models). `git lfs install`, then track patterns, e.g.
  `*.png`, `*.jpg`, `*.wav`, `*.ogg`, `*.mp3`, `*.fbx`, `*.glb`, `*.blend`
  (verify against the project's actual asset types — don't track text or
  `.tscn`).
- ⚠ Retrofitting LFS onto committed binaries
  (`git lfs migrate import --include=...`) **rewrites history and requires
  a force-push** — every collaborator must re-clone/reset. Confirm with all
  affected humans before suggesting it; never do it as a side effect.
- Mixed repos (some LFS pointers, some raw) are the common audit finding:
  check with `git lfs ls-files` vs the largest tracked files.

## Branching and engine-version pinning

- Pin the editor version per branch (document in README/`AGENTS.md`):
  upgrading Godot rewrites `.import` metadata and may churn scenes — an
  upgrade is its own PR/branch (run `--import`, review the diff, commit the
  import changes deliberately), never a drive-by.
- `export_presets.cfg` and `project.godot` changes are review-sensitive
  (single-owner paths — see `CODEOWNERS` in team reference).
- Upstream Godot's model (master = dev, versioned stable branches,
  backport PRs) is the engine repo's convention, not a prescription for
  game repos — propose release branches only when the team actually ships
  versions (see team matrix).

## First-commit sequence (new repo)

1. `project.godot` created in the pinned editor version; set Input Map
   action names now (renaming actions later touches code).
2. `assets/gitignore.template` + chosen `.gitattributes` variant; LFS
   patterns **before** importing large assets.
3. `.gdignore` only on folders Godot must not import (see structure ref).
4. Convert/import once (`godot --headless --path . --import`), review the
   generated `.import`/`.uid` files, then first commit.
