# Editor settings — .vscode format-on-save/paste and extensions

Loaded for: creating or merging `.vscode/settings.json` and
`.vscode/extensions.json` in VS Code-family editors (VS Code, Cursor,
Windsurf — all read `.vscode/`). Other editors are deferred: never
generate JetBrains/Neovim/etc. settings in this skill. Formatting
authority stays with the detected formatter's own config (Prettier,
Biome, rustfmt) — these settings only point the editor at it.

## Detection additions

Probe at Step 0: existing `.vscode/settings.json` (JSONC — may carry
comments and trailing commas; preserve both on retrofit) and
`.vscode/extensions.json`; the detected formatter (Prettier configured,
existing Biome, or Rust's rustfmt via rust-analyzer); whether ESLint or
markdownlint is wired in the target project.

## settings.json — minimal, derived, merge-only

Template: `assets/vscode-settings.template` (strict JSON — placeholder
strings are substituted at scaffold time, non-applicable lines removed,
then the result must parse). Keys, and only these keys:

- `editor.formatOnSave: true` and `editor.formatOnPaste: true` —
  globally, matching the proven precedent in this repository's own
  `.vscode/settings.json`.
- `editor.defaultFormatter` — the detected primary formatter's extension
  ID (Node formatter when Node is present, else rust-analyzer).
- Per-language `[lang]` `defaultFormatter` overrides only where a
  language's formatter differs from the global one (e.g. `[rust]` in a
  hybrid project whose global formatter is Prettier).

Explicitly excluded: `codeActionsOnSave` fix-on-save (the lint authority
is the CLI, hooks, and CI — an auto-fix on save fights the formatter
config and surprises; a user who wants it can add it locally),
markdownlint settings blocks (project-specific rule choices are never
transplanted), and EOL/trim/indent keys (`.editorconfig` plus the
EditorConfig extension already own those).

If no formatter mapping exists at all, do not create `settings.json` —
report format-on-save as a gap. Flags with nothing to format with are
worse than an honest gap.

Merge rules on retrofit: edit surgically — add only missing keys,
preserve existing keys, comments, and a deliberate `defaultFormatter`
choice. A value that conflicts with detection (e.g. Prettier named while
Biome is the project's formatter) is a Workflow B plan finding, not a
silent rewrite.

## Formatter → extension mapping

| Detected                                | Global default             | Per-language                         |
| --------------------------------------- | -------------------------- | ------------------------------------ |
| Prettier (wired by this skill)          | `esbenp.prettier-vscode`   | — (global covers its languages)      |
| Existing Biome (deliberate alternative) | `biomejs.biome`            | —                                    |
| Rust present                            | (Node formatter if hybrid) | `[rust]` → `rust-lang.rust-analyzer` |
| Rust only                               | `rust-lang.rust-analyzer`  | —                                    |

Extension IDs are ⚠ snapshot claims: verify each ID against its
publisher listing at scaffold time and record surprises in
`provenance-and-versions.md`. The existing Biome rule applies in full —
never recommend Prettier alongside a Biome project.

## extensions.json — derived recommendations

`assets/vscode-extensions.template`, filled per project:

- the detected formatter extension(s) from the mapping table;
- `EditorConfig.EditorConfig` — always;
- `rust-lang.rust-analyzer` — when Rust is present;
- `dbaeumer.vscode-eslint` — only when ESLint is wired;
- `DavidAnson.vscode-markdownlint` — only when markdownlint is wired.

Never blanket-copy another repo's recommendations list.

## Versioning .vscode/ — the gitignore exception

Shared workspace settings only work if tracked. The node gitignore
template therefore ignores `.vscode/*` but un-ignores
`settings.json` and `extensions.json` (`!.vscode/settings.json`,
`!.vscode/extensions.json`); merge the same three lines for Rust-only
projects when a `.vscode/` is created. Personal/local editor state stays
ignored. Verify with probes in Workflow D (`git check-ignore` must fail
for `settings.json`, succeed for a scratch `.vscode/` path).

## Verification probes (Workflow D)

- The instantiated `settings.json` parses as JSON (strict template;
  a pre-existing JSONC retrofit file is preserved as-is and reported,
  not reformatted to strict JSON).
- Every `defaultFormatter` ID matches a detected formatter and appears
  in `extensions.json` recommendations.
- `git check-ignore .vscode/settings.json` exits non-zero with no output
  (not ignored; with `-v` the deciding line is the `!` negation); a probe
  path like `.vscode/probe.local` is reported ignored.
- No key outside the allowed set was added by this skill.
