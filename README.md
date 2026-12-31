<div align="center">

<img src="docs/assets/hero.gif" alt="ESPRESSO LAB interactive mechanical anatomy" width="100%" />

# Anatomy Workshop

**Interactive isometric explainers, built inside DeepSeek Harness.**

Turn an idea into a machine you can take apart by hand.

[![Release](https://img.shields.io/github/v/release/lihaoze120/dsh-anatomy?style=for-the-badge&label=Release&logo=github)](https://github.com/lihaoze120/dsh-anatomy/releases/latest)
[![License](https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge)](LICENSE)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-0.4.0--rc.2-5b5bd6?style=for-the-badge)](https://github.com/deepseek-ai)
[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-ESPRESSO_LAB-111827?style=for-the-badge&logo=netlify&logoColor=white)](https://soft-rugelach-810f9c.netlify.app/demo/)
[![CI](https://github.com/lihaoze120/dsh-anatomy/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/lihaoze120/dsh-anatomy/actions/workflows/ci.yml)

[Live site](https://soft-rugelach-810f9c.netlify.app/) · [Live demo](https://soft-rugelach-810f9c.netlify.app/demo/) · [Install](#installation) · [Espresso Lab](examples/espresso-lab/README.md) · [Latest release](https://github.com/lihaoze120/dsh-anatomy/releases/latest) · [Security](#security-model)

</div>

---

Anatomy Workshop brings the [Anatomy](https://github.com/wheresryan22/anatomy) method for crafted, interactive isometric cutaway figures into DeepSeek Harness. DSH agents can learn the method on demand; you get a native gallery, a local personal library, and a compact interactive preview that appears **inside the conversation**.

This is not a deck of static illustrations. Every precision part is a real SVG group, every exploded view follows the assembly's own geometry, and every explanation is anchored to the part it describes.

## Why it feels different

- **Mechanical first, not dashboard first.** The machine is a real assembly drawn with solid forms and four-tone shading. Controls stay quiet and let the object carry the story.
- **The exploded view is continuous.** Parts travel along their actual installation direction; the camera expands with them, and unrelated structure fades instead of disappearing.
- **One object, many reading depths.** Hover gives a single restrained leader label. Click isolates the selected structure and places its explanation beside it, never on top of it. A six-stage workflow explains the cycle without leaving the machine.
- **Published work can be touched immediately.** `anatomy_publish` renders an interactive preview in its own tool card — no static screenshot, no second app.
- **A serious security boundary.** Artwork runs in a script-only sandbox with a content security policy; it cannot reach the DSH page, cookies, login state, or the network.

## Inside the box

| Piece | What it does |
| --- | --- |
| **`anatomy` agent skill** | Bundled with the upstream construction kit, long-form guides, examples, geometry audits and screenshot checks. DSH loads it on demand. |
| **Anatomy Workshop panel** | A native sidebar panel with a six-piece built-in gallery, light/dark variants, reset, search, export and a personal library. |
| **`anatomy_publish` tool** | Validates a self-contained HTML artifact from the current workspace, copies it into the local library, and returns presentation metadata for the inline card. |
| **Interactive tool card** | Loads the published artifact from the authenticated local route, embeds it in a script-only sandbox, and offers reset, fullscreen and Esc-to-close. |
| **Mechanical Anatomy Starter Kit** | A reusable minimal viewer for mechanical cutaways: real part groups, continuous explode, system grouping, proximity-aware explanations and optional preserved demo controls. |
| **ESPRESSO LAB example** | A 16-part espresso machine with water, thermal, pressure and brew systems, a six-stage workflow and a working brew-cycle demonstration. |

## Try it now

### 1. Open the live demo

**[ESPRESSO LAB — launch the interactive machine →](https://soft-rugelach-810f9c.netlify.app/demo/)**

The demo is a single self-contained HTML page served from `docs/`. Hover a part, click it, drag the explosion slider, switch to the **Thermal System**, or press **Brew cycle**. Everything runs locally in the browser.

![ESPRESSO LAB selected boiler](docs/assets/demo-selected.png)

### 2. Use it from DSH

Open the sidebar item **Anatomy Workshop**, then choose one of the built-in exhibits or a work from **My works**. Published artifacts open in the same native viewer, with theme switching, reset and HTML export.

Ask DSH for a new explainer:

> "Build an interactive isometric diagram that explains how a spring check valve works, using the Anatomy method. When it passes validation, publish it to My works."

The agent loads the `anatomy` skill, constructs and verifies a self-contained HTML artifact, then calls `anatomy_publish`. The publish card in the conversation becomes a small interactive version of the finished work; **Fullscreen** opens the complete experience.

## ESPRESSO LAB

The repository ships the full source and built output of ESPRESSO LAB under [`examples/espresso-lab/`](examples/espresso-lab/).

- **16 individually modelled parts** from water tank to group head, including the OPV, three-way valve, heating band, temperature probe, shower screen, coffee puck and brew lever.
- **Five system groups** — Water Circuit, Thermal System, Pressure Control, Brew Assembly, Puck & Portafilter.
- **Six-stage workflow** — Fill → Pressurize → Heat → Limit & Route → Extract → Stop & Relieve.
- **Preserved physical demonstration** — the original interactive machine model drives liquid, gauge and lever motion while the anatomical viewer simply clicks its controls.
- **Bilingual source data** — `src/parts.js` keeps the original Chinese/English atlas; `src/parts.en.js` supplies the English copy shipped with the public demo.

The example has no external runtime assets. Its `build.mjs` imports the Starter Kit directly from this repository.

```powershell
# Rebuild the machine drawing from its model, then the self-contained viewer
node examples/espresso-lab/machine/build-anatomy.mjs
node examples/espresso-lab/build.mjs

# Verify the built artifact in a real browser
node skill/anatomy/workshop/anatomy-viewer/check.mjs examples/espresso-lab/index.html `
  --width 1500 --height 1000 --shots checks --report checks/report.json
```

The checked demo passes **12/12** browser assertions: isolated load, painted hit-testing, hover leader, five-section explanation with no part overlap, clearing, exploded-state cleanup, preserved demo start/reset, mobile overflow and clean console.

Read more in the [Espresso Lab notes](examples/espresso-lab/README.md).

## Gallery

The built-in gallery is a set of small physics and geometry worlds rather than a set of cards. Each one is a self-contained interactive artifact with light and dark variants.

<table>
<tr>
<td width="33%"><img src="assets/previews/dial-indicator-light.png" alt="Dial indicator" /><br /><strong>Dial Indicator</strong><br />A carriage crosses three gauges of different heights while the probe, needle and readout stay bound to one geometry model.</td>
<td width="33%"><img src="assets/previews/desk-computer-light.png" alt="Desk computer" /><br /><strong>Desk Computer</strong><br />Type on a 1984 desktop; characters appear on the CRT, and shutdown collapses the image to a line and a dot.</td>
<td width="33%"><img src="assets/previews/arcade-cabinet-light.png" alt="Arcade cabinet" /><br /><strong>Arcade Cabinet</strong><br />A coin rolls down the chute, trips a switch and wakes the board and CRT.</td>
</tr>
<tr>
<td><img src="assets/previews/raptor-engine-light.png" alt="Raptor engine test stand" /><br /><strong>Raptor Engine Test Stand</strong><br />Eleven parts open on hover while flame, shocks, spray and steam share the same isometric camera.</td>
<td><img src="assets/previews/ripple-tank-light.png" alt="Ripple tank" /><br /><strong>Ripple Tank</strong><br />Two sources interfere in a school ripple tank while frequency, peaks and caustics change together.</td>
<td><img src="assets/previews/turning-dial-light.png" alt="Turning dial" /><br /><strong>Turning Dial</strong><br />A 3D beta figure: drag the combination dial and watch the hand and fingertip lamps reproject and relight.</td>
</tr>
</table>

## Inline publishing, the first layer

`anatomy_publish` validates a finished single-file artifact and stores it in the local library. Its tool output carries presentation metadata; the DSH client registers a `tool.call.toolview` for `anatomy_publish` and mounts the result directly under the tool call.

```json
{
  "kind": "anatomy-published",
  "id": "espresso-pressure-and-puck",
  "title": "ESPRESSO LAB · Interactive Mechanical Anatomy",
  "summary": "A 16-part espresso machine you can take apart.",
  "variants": ["light"],
  "theme": "light"
}
```

The card fetches the published HTML from the authenticated `/anatomy/api/document/...` route, applies the preview CSP and renders a scaled 1400×920 page in an `iframe sandbox="allow-scripts"`. **Reset** reloads the artifact; **Fullscreen** opens a responsive dialog; **Esc** closes it.

| Parameter | Meaning |
| --- | --- |
| `title` | Gallery title, 1–120 characters. Required. |
| `summary` | Optional one- or two-sentence description, up to 500 characters. |
| `id` | Stable lowercase slug: letters, digits and hyphens, up to 48 characters. Generated when omitted. |
| `lightPath` / `darkPath` | Workspace-relative or contained absolute paths to self-contained HTML files. At least one is required. |
| `replace` | `false` by default. With `true`, the new release replaces the full theme set for the same ID without history. |

Publishing is intentionally **not** a live construction stream. It shows the finished, validated work; the second layer (streaming an in-progress figure) is left for later.

## Architecture

```mermaid
flowchart LR
  A[DSH agent] -->|loads on demand| S[anatomy skill]
  S -->|authors + validates| H[Self-contained HTML]
  A -->|anatomy_publish| P[Host plugin]
  P -->|validates + copies| L[(Local work library)]
  H --> L
  L -->|authenticated read| C[Client UI]
  C --> G[Gallery / My works]
  C --> T[Inline tool card]
  T -->|scaled sandbox| I[Interactive artifact]
  I -->|postMessage bridge| V[Anatomy Viewer]
  V -->|srcdoc| M[Machine SVG + model]
```

The host registers the skill, the publish tool and an authenticated prefix route. The client registers the native sidebar panel and the `anatomy_publish` tool view using public DSH client services only (`slots`, `locale`, `theme`). The Starter Kit's artifact is fully data-driven: one HTML page, escaped data island, no network dependencies.

### Security model

- Preview frames are sandboxed with **`allow-scripts` only** — no same-origin, forms, popups, downloads or top-level navigation.
- The preview CSP forbids network access, external page/object embedding and form submission: `default-src 'none'; connect-src 'none'; ... frame-src 'none'`.
- Scripts, styles, fonts and images must be inline/data/blob; external scripts, stylesheets, images and `src` iframes are rejected before publishing.
- A **src-less iframe slot** is allowed for the Viewer's own nested `srcdoc` page; frames, objects, embeds and iframes with a `src` remain forbidden.
- In the opaque outer sandbox the viewer cannot inspect the child document directly. A `postMessage` bridge carries hover/click hits, focus classes, camera/explosion state, layout rectangles and demo control events. Standalone delivery still uses the direct path.
- The downloaded artifact is the original HTML, not the CSP-wrapped preview.

More detail: [ANATOMY-UI.md](skill/anatomy/workshop/ANATOMY-UI.md) · [DSH integration notes](skill/anatomy/DSH-PATCHES.md) · [Verification](docs/VERIFICATION.md).

## Installation

**Requirements:** DeepSeek Harness Desktop on `engines.dsh ^0.4.0-rc.2`; Node.js ≥ 20.10 for development and tests. The plugin's Host, unit and client-contract tests pass, and live inspection of the DSH 0.4.0-rc.2 desktop profile shows the Anatomy sidebar panel, main panel and inline tool view registered; the older verification notes remain dated records of earlier builds.

1. Download the latest release tarball from [Releases](https://github.com/lihaoze120/dsh-anatomy/releases/latest), or clone this repository.
2. Install/enable the folder as a local bundle in DSH Desktop's plugin manager. The verified desktop-profile wiring is `"@local/dsh-anatomy": "link:<checkout path>"` in `package.json`; the package ships its own `cordis.patch.yml`.
3. Reload the plugin or refresh the DSH page. The sidebar shows **Anatomy Workshop**, the skill catalog includes `anatomy`, and the agent can call `anatomy_publish`.

There are no npm runtime dependencies. The package keeps the local-bundle name `@local/dsh-anatomy` and is `private: true`; GitHub Releases are the distribution channel.

## Development

```powershell
npm test
```

The suite covers the library, host activation and authenticated route, the DSH 0.4 tool-view phase contract, client slots and sandbox helpers, the mechanism contract, deterministic physics, geometry helpers and the Starter Kit. Current result: **38 tests, 37 passing, 1 skipped** (a symlink refusal test skipped on this Windows host). CI runs the same suite on Node 20 and 22.

Run the reusable mechanical-anatomy checker against either bundled example:

```powershell
$env:CHROME_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
node skill/anatomy/workshop/anatomy-viewer/check.mjs examples/espresso-lab/index.html `
  --width 1500 --height 1000 --shots checks --report checks/report.json
node skill/anatomy/workshop/anatomy-viewer/check.mjs `
  skill/anatomy/workshop/anatomy-viewer/examples/spring-check-valve/index.html `
  --width 1400 --height 950 --shots checks --report checks/report.json
```

### Repository map

```text
.
├─ index.js                  Host entry: skill, anatomy_publish, authenticated route
├─ src/client.js             Native sidebar panel + inline toolview
├─ lib/                      Library, catalog, self-contained validation, sandbox
├─ locale/                   zh/en interface dictionaries
├─ skill/anatomy/            Upstream construction skill + DSH-specific workshops
│  └─ workshop/anatomy-viewer/   Reusable mechanical-anatomy Starter Kit
├─ examples/espresso-lab/    ESPRESSO LAB source, built artifact and notes
├─ docs/                     Demo assets, verification, GitHub Pages entry
└─ tests/                    Node test suite
```

## Mechanical Anatomy Starter Kit

The kit is for projects where the goal is **to understand a structure**: a valve, espresso machine, brake caliper, microscope stage or engine assembly. It provides:

- a semantic part atlas (`PARTS`, `SYSTEMS`, `RELATIONS`, `WORKFLOW`);
- a fixed minimal viewer with continuous exploded motion, camera expansion, system filters, hover isolation and proximity-aware explanation placement;
- keyboard/focus handling, mobile layout and clean demo controls;
- a checker that copies the single HTML into an empty temp directory, loads it in a real browser, hovers and clicks real painted geometry, and asserts console cleanliness;
- an opaque-sandbox `postMessage` bridge, verified inside CSP and `sandbox="allow-scripts"`.

A project supplies only its machine drawing and data:

```js
// anatomy.config.mjs
export default {
  pageTitle: "ESPRESSO LAB · Interactive Mechanical Anatomy",
  brand: "ESPRESSO LAB",
  subtitle: "A working espresso machine, taken apart in your browser.",
  language: "en",
  machineHtml: "machine/espresso-anatomy.html",
  parts: "src/parts.en.js",
  out: "espresso-lab.html",
  indexOut: "index.html",
  viewBox: { base: { x: 0, y: 0, w: 860, h: 560 } },
  demo: { enabled: true, startId: "brew", resetId: "reset" }
};
```

See the [Starter Kit README](skill/anatomy/workshop/anatomy-viewer/README.md) for the full data contract, localization fields and check commands.

## Verification

Public evidence includes:

- **22 browser assertions** from the kit checks: ESPRESSO LAB 12/12 and the spring check valve 10/10, repeated across standalone and opaque-sandbox paths.
- **38 Node tests:** 37 passing on Windows and one platform skip.
- Real DSH Slots inspection showing the `anatomy_publish` toolview occupant active.
- Session records confirming the `presentationMeta` payload is persisted.
- Browser checks for hover, click explanation placement, 100% exploded view with zero persistent labels, demo start/reset, 390px mobile overflow and clean console.

See [docs/VERIFICATION.md](docs/VERIFICATION.md) for evidence and known gaps. The Chinese engineering archive remains in [docs/VERIFICATION.zh-CN.md](docs/VERIFICATION.zh-CN.md).

## Credits & license

Created for DeepSeek Harness. Upstream Anatomy by Ryan / [@wheresryan22](https://github.com/wheresryan22/anatomy), MIT. The integration was built from the source archive `H:\项目库\anatomy.zip`, which is an archive of that upstream repository. Provenance, source SHA-256 and upstream notices are retained in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [skill/anatomy/LICENSE](skill/anatomy/LICENSE).

Original DSH integration, UI, mechanical starter, ESPRESSO LAB and documentation are released under the MIT License. See [LICENSE](LICENSE).
