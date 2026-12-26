# Provenance and versions

Loaded for: "which source says that?", "is this API current?",
maintaining this skill, and any claim whose version matters. Routine
construction loads this only for the stale-pattern check.

## Sources, in precedence order

1. **Official GPUI docs** — [gpui.rs](https://gpui.rs) concepts
   (entities/contexts, views/elements, focus, actions), the example
   gallery, [docs.rs/gpui](https://docs.rs/gpui), and the
   [migration guide](https://gpui.rs/docs/reference/migrations/).
   Source lives in `zed-industries/gpui`; examples are included from
   `crates/gpui/examples/`.
2. **GPUI Kit guides** — Longbridge's
   [Design Guides](https://gpui-kit.com/docs/design-guides) and
   [Coding Guides](https://gpui-kit.com/docs/coding-guides)
   (`longbridge/gpui-kit`, formerly gpui-component), covering the
   four non-negotiables, capability organisation, rem/no-`px()` rule,
   elevation, shells, and checklists. Prose CC BY 4.0, code
   Apache-2.0 per the project's `llms.txt`; attribution: Longbridge.
   Guides are versioned — cite the version a project pins, not
   "latest".
3. **Zed production code as reference** — `zed-industries/zed`
   `crates/ui` + `crates/theme`, the repo `AGENTS.md`, and the
   Settings-UI blog are the verifiable "Zed patterns".
   There is no standalone published Zed patterns guide; internal
   components (`Button`, `Label`, `h_flex`, `cx.theme()`) are
   patterns to learn from, never plain-GPUI APIs.
4. **Community material** — labelled as such wherever used,
   including tutorials and third-party skills. Verify any version
   pins and APIs it teaches against the detected project version
   before copying.

Deferral targets (not duplicated here): Longbridge's GPUI Kit skills
on skills.sh (`gpui-kit`, `gpui-kit-design-guides`, `gpui`, and the
topic sub-skills) for component catalogue + API mechanics; Zed's own
`gpui-test`/`gpui-bench` for testing/benchmarks.

## Version facts

GPUI is pre-1.0; releases can include breaking API changes. Verify
against the _project's_ pins (Step 0 of SKILL.md) — the facts below
are a baseline, not a substitute:

- GPUI lives in its own repo (`zed-industries/gpui`); standalone
  crates.io releases followed (0.3.0 line), including the
  `gpui_platform` split after 0.2.2.
- Current contexts are `App`, `Context<T>`, `Window`, `AsyncApp`,
  `AsyncWindowContext`; entry point `Application::new().run(...)`.
- GPUI Kit is on the `gpui-kit = "1"` line; exact GPUI release
  pairing matters (feature alternatives exist).
- `container_query` is a documented plain-GPUI API (docs.rs); use
  it for pane-local adaptation (see `responsive-adaptation.md`).

## Stale-pattern register

Flag, do not copy. Each entry: what old material teaches, why it is
dead, what replaces it.

| Stale teaching                                                                          | Status                                        | Current form                                              |
| --------------------------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------- |
| `ViewContext`/`WindowContext`/`ModelContext`, `cx.new_view(...)`, `View`/`Model` traits | Eliminated Jan 2025 (Zed PR #22632)           | `Entity<T>`, `Context<T>`, `&mut App`                     |
| `App::new().run`, old spawn closures                                                    | Legacy entry points                           | `Application::new().run(...)`, current spawn forms        |
| `Flex`/`Stack`/`Align`/`Container` element taxonomy (2023)                              | Superseded by `div()`                         | `div()` + flex methods, `RenderOnce`                      |
| `gpui = "0.2.2"` pins in tutorials/skills                                               | Predates standalone repo + platform split     | Detected project pin; re-verify APIs                      |
| `h_flex`/`v_flex`/`Button`/`cx.theme()` presented as plain GPUI                         | Kit/Zed-internal surfaces                     | Label layer; plain GPUI uses `div()`                      |
| `px()`/raw-colour literals as layout teaching                                           | Contradicts Kit guides at app layer           | Rem helpers + theme tokens (element layer exempt)         |
| `viewport_size() / scale_factor()` in layout (older snippets)                           | Double-applies DPI scaling on a logical value | Logical `Pixels` as returned; convert only `DevicePixels` |
| `longbridge/gpui-component` URLs/names                                                  | Redirected/404; renamed GPUI Kit              | gpui-kit.com, `gpui_kit::component`/`::base`              |

## Vocabulary map

| Loose or legacy term                           | Use instead                                                                       |
| ---------------------------------------------- | --------------------------------------------------------------------------------- |
| `gpui-component`                               | GPUI Kit component layer (`gpui_kit::component`)                                  |
| `gpui-base`                                    | GPUI Kit base layer (`gpui_kit::base`)                                            |
| `theme()` (bare)                               | The project's theme accessor/roles (Kit: `cx.theme()`)                            |
| "model", "widget", "command" for GPUI concepts | Entity / view / component / element / context / action (gpui.rs terminology)      |
| "shell" unqualified                            | Say which: application shell pattern, GPUI Kit Shell layer, or Zed workspace/dock |

## Maintenance rule

When GPUI or GPUI Kit ships breaking changes, update this file's
version facts and the register first, then re-check every
snippet label in the other references against them. A rule whose
source cannot be named at precedence level 4–5 does not belong in
this skill.
