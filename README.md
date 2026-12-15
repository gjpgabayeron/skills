# skills

Public collection of portable [Agent Skills](https://agentskills.io/specification)
(`SKILL.md`) by [@gjpgabayeron](https://github.com/gjpgabayeron), for developers
working with AI coding agents such as OpenCode and Claude Code.

> **Status: launching incrementally.** The repository itself is being set up first;
> no skills are published yet. Each skill is authored, tested, and published one at
> a time. Installation commands for each skill will appear in the catalogue below
> when it ships.

## Catalogue

### operate-godot-projects

Audit and set up operations for existing Godot 4.x projects: detect engine
version, layout, language and addons, then configure version control
(Git LFS, `.tscn` merge, `.uid`), quality gates (headless import/check,
gdformat/gdlint, headless tests), export/CI and PCK-encryption security,
`CODEOWNERS`, project `AGENTS.md`, and MCP/headless tool governance.

Use it in a repo containing `project.godot`, `.tscn`/`.gd` files or a Godot
`.csproj` when asked to audit a project or fix its repo/VCS/export/CI/gate
configuration — not for designing game systems or code patterns from scratch.

Example prompts:

- "Audit this Godot repo before we restructure — what shouldn't we commit,
  and are our gates actually running?"
- "Set up `.gitignore`, `.gitattributes` and LFS for our new Godot 4.4
  project."
- "Our export works on my machine but the GitHub Action can't find the
  templates. Fix the workflow."

```bash
npx skills add gjpgabayeron/skills@operate-godot-projects
```

### govern-figma-design-systems

Govern Figma design systems: token/variable architecture (semantic tiers,
modes, scoping, code syntax), Auto Layout, component properties, variants,
instance swaps and slots, file/library roles, publishing and deprecation,
with an eight-check pre-publish audit and refusal/deferral rules. Execution
mechanics delegate to the official `figma-use` / `figma-generate-library`
skills; this skill is the governance and release gate.

Use it for Figma design-system or library work — governing, auditing, or
releasing libraries, components, variables and styles, checking token drift,
or deciding where an asset belongs and whether it may publish. Not for
designing product screens or prototypes from scratch, FigJam/Make/Slides, or
implementing token/component code.

Example prompts:

- "Audit this Figma library before we publish — are the tokens, slots and
  variants actually safe to release?"
- "Where does this new component belong — Foundations, Components, or the app
  file? Set up its variables correctly."
- "Deprecate the old button component without breaking every product screen
  using it."

```bash
npx skills add gjpgabayeron/skills@govern-figma-design-systems
```

## Authoring and publishing standards

Skills in this collection follow the standards in
[AUTHORING.md](AUTHORING.md) — naming, frontmatter, structure, security, testing,
and publishing procedure. Contributors should read it together with
[CONTRIBUTING.md](CONTRIBUTING.md). Agents working in this repository must
also follow [AGENTS.md](AGENTS.md) — in particular, agents stage changes for
maintainer review and never commit or push.

## Security

See [SECURITY.md](SECURITY.md) for how skills are reviewed and how to report a
vulnerability.

## License

[MIT](LICENSE)
