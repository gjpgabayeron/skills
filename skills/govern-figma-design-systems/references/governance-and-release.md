# Governance and release

Where assets belong and how they ship. The file-role model, release-gate
evidence, and publish-twice deprecation below are this skill's **governance
convention**, built on verified Figma mechanics (publish only from main;
dot-prefix hiding). Figma enforces the mechanics; it does not enforce the
roles, the gate, or the lifecycle.

## 2.1 File role (convention)

| File role                    | Permitted writes                                               | Prohibited writes                             |
| ---------------------------- | -------------------------------------------------------------- | --------------------------------------------- |
| **Foundations library**      | Variables, text/effect styles, theme modes                     | Components, product screens                   |
| **Components library**       | Published production components bound to Foundations variables | Explorations, product layouts, one-off frames |
| **Patterns / Documentation** | Composed layouts, usage examples, do/don't specimens           | Main components, variables                    |
| **App / product file**       | Instances of library components, app-specific compositions     | Main components, detached library copies      |

Main components belong in a Components library. Explorations belong outside a
published Components library. When the role is unclear, stop and ask — do not
pick a default.

## 2.2 Library structure (convention)

Start with **one file, separate pages for Tokens and Components**. Split into
separate libraries only on a genuine boundary: multi-brand at enterprise
scale, distinct platform targets, separate owning teams, or dependency
ordering (a token library a component library builds on). Over-splitting adds
maintenance weight that kills adoption. Infer the boundary or request it;
split second.

## 2.3 Release gate

| Check                          | Required evidence                                                                                                                                                                                                                               |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Branch merged**              | Figma-enforced: libraries publish only from the main file — merge the branch first; there is no direct branch publishing                                                                                                                        |
| **Version described**          | The publish dialog requires/asks a description of purpose or changes; it appears in version history and to consumers accepting updates. There is no publish-dialog _title_ field — titles live in Save-to-Version-History (title + description) |
| **Breaking-change assessment** | Removed or renamed variants, properties, or structure flagged for downstream consumers (convention; Figma guidance recommends communication and labels such as `[BREAKING]`)                                                                    |
| **Deprecation links**          | Retired assets carry a replacement reference and stay searchable                                                                                                                                                                                |
| **Publish authority**          | Confirm with the library owner that publish rights are held by the core design-system group before initiating a publish (org convention)                                                                                                        |

## 2.4 Deprecation lifecycle (convention over verified mechanics)

Model: **active → deprecated → removed**, via **publish-twice**.

1. First publish renames the component to `[DEPRECATED] ComponentName`, so
   existing instances receive the label. (Figma guidance: mark deprecated
   components clearly in name and description, point to the replacement, and
   give a migration period before removal.)
2. Second publish applies the dot prefix (`.ComponentName`). Figma-enforced:
   a leading `.` hides the component from publishing / the Assets panel.
   Existing instances stay in place but no longer receive library updates
   once the asset is hidden (a hidden/deprecated placeholder "will no longer
   update") — the replacement link is therefore the only migration path.

Notes on verified wording:

- The **dot prefix for components** is documented. An **underscore prefix is
  documented for variable collections** (`_` or `.`); for components it is
  supported only by best-practices/non-English wording — assert the dot for
  components, treat underscore-for-components as unverified.
- "Publish-twice" and the literal `[DEPRECATED]` label are convention, not a
  Figma-enforced sequence.

Deprecated components stay searchable and carry a replacement link. Removing a
component before a completed deprecation phase requires explicit approval.
Never deprecate without a replacement link.

## 2.5 Governance posture (convention)

Operate as **proposer and validator**. Defer to library-owner conventions,
propose new patterns through lightweight RFC paths instead of unilaterally
creating categories, and flag token drift, redundant variants, and code-parity
gaps rather than working around them.

## Validation report shape

Report every validation run in this shape (so reports are comparable across
audits):

```text
File role: <role> · Publish target: <library / none> · Date: <date>
1 File role        PASS|FAIL  <evidence>
2 Token binding    PASS|FAIL  <raw values / bound primitives / missing code syntax, if any>
3 Auto Layout      PASS|FAIL  <frames without Auto Layout, layout-version mixes, if any>
4 Composition      PASS|FAIL  <flexible regions without declared mechanism/intent, if any>
5 Slot limits      PASS|FAIL|WARN(owner)  <limitViolations kinds per slot, if any>
6 Property audit   PASS|FAIL  <non-orthogonal axes, hardcoded keys, missing SLOT descriptions, if any>
7 Deprecation      PASS|FAIL  <retired assets without label/replacement, if any>
8 Release gate     PASS|FAIL  <branch not merged, version undescribed, breaking changes unflagged, if any>
Deviations: <each accepted deviation + owner + reason, or "none">
Verdict: PUBLISH | REFUSE (library file) | REPORT-ONLY (app/exploration file)
```

## Refusal recap

Refuse to publish (library files) when checks 1, 2, 3, 4, 6, 7, or 8 fail.
Check 5 refuses for conforming instances; warning only with an explicitly
accepted, documented deviation. Check 2 downgrades to a warning only via an
accepted, documented deviation — never silently. Full deferral list lives in
`SKILL.md` § Refusal and deferral.
