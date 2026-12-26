# Mechanical anatomy: presentation and interaction lessons

Distilled from the ESPRESSO LAB redesign (v3 physics art → full SVG part atlas → minimal white anatomical viewer). Read this with `STRUCTURE.md` when a figure's purpose is **understanding a mechanism**, not running an experiment.

## 1. The figure is the product

- Default view must show the complete mechanism large, on a clean white/near-white canvas. Do not put the art inside a small card surrounded by dashboards.
- A narrow left rail may hold **only** essential controls: view switch, continuous explode slider, system-group filter, demo/clear actions, and a compact process list. No KPI cards, experiment parameter grids, A/B charts or fault dashboards unless that is explicitly the product being asked for.
- The explanation panel is not permanent chrome. Put it **beside the selected part**, connected by a thin leader and without a framed card.
- For minimal/drafting-room visual language: black/gray typography, hairline #dfe3e0 boundaries, opacity hierarchy, no neon glow, no amber boxes, no rounded dashboard tiles.

## 2. Mark real SVG parts during generation

Do not draw rectangles over a flattened illustration and call them parts. In the figure generator, wrap the actual geometry in non-overlapping attributes such as `data-ana="boiler"`:

```js
out += `<g data-ana="boiler">…actual solids…</g>`;
out += `<g data-ana="sensor">…probe and lead…</g>`;
```

- Keep painter's order. A fixed shell must be painted before a removable part only if that is how it occludes in the real assembly; do not silently reorder.
- A part split across several painted layers may use multiple sibling groups with the same `data-ana` id (e.g. a boiler's body and upper cap). The hover/explode layer must query **all** groups and union their rects.
- Never nest a focusable part inside another focusable part unless you deliberately want both to activate together; hovering a child would then also pass through the parent.
- If the original art is missing required internal geometry (e.g. solenoid valve, shower screen, basket, puck), add it with original projection helpers and declared teaching assumptions. Label these as simplified teaching geometry; never claim manufacturer/CAD accuracy.
- Back up the original project and hash-check the copy before surgical source changes. Keep an untouched original artifact in the project so tests can prove it is byte-identical.

## 3. True exploded view

Use the real SVG groups. Do not swap in a second static picture, and do not scale the whole machine and call it exploded.

- Give every detachable part a vector in the part data. Vectors should follow plausible installation/removal directions (tank left, boiler up-left, heater band down the boiler axis, shower→puck→basket→spouts along the group's vertical assembly axis, portafilter along its handle).
- Drive `transform` on each `[data-ana]` group from `progress = ease(slider)`. Use a fixed-step camera `viewBox` interpolation so parts that leave the original tight box stay visible. A good default escaper is `1 − (1 − v)²` (50% slider → ~75% travel, 25% → ~44%).
- Snap to exact 0 and 1, and make button transitions rAF-eased (~600–800ms) while the slider updates immediately; use a short transition (or none while dragging) so drags feel attached to the pointer.
- Group mode: only move parts whose `systems` include the selected system; leave other parts at 0 and add a system-only class that lowers their opacity. Multiple parts may belong to two systems (basket belongs to puck and brew); this is intentional.
- Pipes: most routes should stay in place as faint ghost routes rather than stretch incoherently. A pipe that is itself a listed part may move with its system. Clearly label which lines are OPV return vs 3-way release.
- Never show persistent name cards for every part in the exploded view. Labels appear **only for the hovered/selected part**, otherwise an exploded view becomes a wall of callouts.

## 4. Hover isolation: one focus, readable links

Attach listeners to the embedded SVG's document and use `event.target.closest('[data-ana]')`. Hit testing must be on painted geometry, not a large invisible bbox that steals other parts.

Opacity hierarchy that worked:

| Element | Opacity | Treatment |
|---|---:|---|
| hovered/selected part `.ana-active` | 1 | brightness 1.03, contrast 1.03, ≤1px gray outline/drop-shadow |
| related mechanical parts `.ana-related` | ~0.28–0.34 | lower saturation/contrast; keep visible as context |
| related pipes `.ana-link` | ~0.88–0.96 | slight brightness/saturation so connections stay legible |
| unrelated geometry | ~0.10–0.12 | gray/dim; never fully delete the machine silhouette |

Transition opacity/filter ~220ms; part transform ~340ms. Use separate classes for **part** relations and **link/pipe** relations — making related parts as bright as the focus destroys the isolation.

- Selection locks the state. Ignore further hover focus changes while selected; clicking empty canvas or a small × closes it.
- Mapping example: pump → tank, OPV, boiler and cold/pressure pipes; OPV → pump/boiler/return line and pressure/hot/return pipes; boiler → heating, sensor, three-way, group; group → three-way, shower, portafilter, brew lever; shower/basket/puck form a compact chain.
- Do not use noisy neon glow for the active part. In a minimal white UI, bright outlines become visual clutter.

## 5. Borderless leader labels and explanations beside the part

For the hovered resource show **only one** light-gray index: a thin line, a small dot on the part boundary, and `number + Chinese name + English name`. No frame, no background, no badge box. Place it outward from the part boundary toward the mouse in the direction from part centre to pointer; clamp inside the canvas. The text may use a subtle paper-coloured text-shadow for legibility on white.

On click, render the long explanation as a borderless text column, not a sidebar. Placement must avoid the selected part:

1. Compute the selected part's union bbox in **canvas coordinates**. If the part lives in an iframe, its `getBoundingClientRect()` is relative to the iframe viewport: `frameRect.left + r.left - chamberRect.left` (and same for top). Forgetting the iframe offset puts the callout over the selected part.
2. Create the explanation DOM first and measure its `offsetWidth/offsetHeight`.
3. Try candidate rectangles at `right`, `left`, `above`, `below`, aligned to part top, centre and bottom. Clamp each to the canvas margin.
4. Score `overlap(part, candidate) * 40 + shiftFromDesired * 2 + sidePreference`. Pick minimum. On desktop this keeps the block beside the object without overlapping its bbox.
5. Draw a 1px light-gray line from the part boundary (ray from part centre to block centre) to the nearest point of the explanation rectangle, with a small dot at the part.
6. Let clicking empty canvas or a text × close it. Do not include the long text in hover labels.
7. Recalculate after explosion animation and ~430ms after CSS transitions settle. During active slider drag, update against live bounding boxes; after release, refresh once more.
8. Limit the block's height to the chamber and make it scroll on narrow viewports. A long explanation must not be clipped off-canvas.

`primitives/anatomy-view.mjs` exports pure helpers for the geometry: `explodeEase`, `viewBoxFor`, `unionRects`, `boundaryPoint`, `overlapArea`, `placeBesidePart`, `leaderEnd`, `embedJsonForHtml`, `indexLabelText`, `focusClasses`, `partProgress`.

### Starter kit — do not rebuild the viewer

The packaged viewer lives in `anatomy-viewer/`. For a new mechanical anatomy project, write only the child machine drawing (`machine.mjs`), `parts.js` data (`PARTS`, `SYSTEMS`, `RELATIONS`, `WORKFLOW`), and `anatomy.config.mjs`; call `buildAnatomyViewer(configPath)` from the project `build.mjs`. The fixed layout, hover isolation, sidebar, continuous explode, system groups, explanation placement, keyboard/focus, mobile CSS, escaped single-file embed and demo bridge then come from the kit.

- Dogfood: ESPRESSO LAB's build was migrated to the kit and carries only its `machine/` generator, `src/parts.js`, config and tests.
- Cross-project validation: `anatomy-viewer/examples/spring-check-valve/` is a different 7-part spring check valve, uses the same kit with `demo: {enabled:false}`, and passes the same checker.
- Run `anatomy-viewer/check.mjs <built.html>` after building. It copies the HTML alone into an empty temp directory, scans real painted pixels, and checks hover label count, explanation placement overlap, empty-click clear, exploded persistent-label count, optional demo start/reset, mobile overflow and console clean. Treat a failed check as a blocker, not a warning.
- If a product needs experiment controls or a different layout, that is a different skeleton; do not add those panels back into this minimal viewer.

### Pitfalls observed in this project

- **rAF callback argument:** `requestAnimationFrame(renderAnnotations)` passes a timestamp number as the first argument. If that function expects a `PointerEvent`, check `typeof event.clientX === "number"`; otherwise pointer coords become `undefined` → `NaN` and an absolutely positioned label silently falls to top-left.
- **CSS transition lag:** after a 340ms transform transition, callout geometry may still be mid-flight. Schedule one annotation refresh after the transition, not only on the frame where the target value is assigned.
- **Hidden authors:** `[hidden]{display:none!important}` is needed if another class sets `display:grid/block`; native hidden otherwise loses to author display.
- **Top-left colliding labels:** never render persistent labels for all 16 parts; even a good collision solver makes a mechanical drawing look like a poster of boxes.
- **No-size bboxes:** for multi-group parts, use `max(box.x2, r.x + r.w)` in the merge branch (not `box.x + box.w`); the latter becomes NaN for union boxes that only had x2/y2.
- **Same-origin iframe hit testing:** pointer events inside the embedded `srcdoc` document need listeners attached to the child document, not the parent. Attach a capture-phase click listener and stop propagation so inherited experimental buttons cannot fire while the user is inspecting parts; temporarily bypass it only for the outer demo controls.
- **Stale modules look like features:** remove old experiment modules from the active source and build list, not just hide them with CSS. Keep them in a backup if they might be restored.

## 6. Single-file packaging and standalone verification

Deliver one self-contained HTML when the user wants to send it to someone (see ESPRESSO LAB):

- Embed the complete child figure HTML as JSON data, not a sibling file: `window.__DATA__ = {machineHtml: "<!doctype…>"}`. Use `embedJsonForHtml` (`<` → `\u003c`, U+2028/U+2029 escaped) so a literal `</script>` inside the child cannot terminate the parent script.
- Set `iframe.srcdoc` from that string. Inject only small CSS overrides after load to hide the inherited controls/plate chrome, and make the real SVG fill the white chamber at 100% × 100%; do not fork the original figure.
- Include all fonts/CSS/JS/SVG/third-party library code inline. No `<script src>`, no external stylesheet, no remote image, no API. A literal `http://www.w3.org/2000/svg` namespace is not a request.
- Verify from an empty temporary directory containing only the single HTML: load it with headless Chromium/Edge, check `window.__READY__`, click a real part, open/close explanation, run demo, and confirm console clean. Then test 390px width and no horizontal overflow.
- State the remaining platform assumptions in README: modern JS-capable browser, `srcdoc` iframe, double-click or local static server; in-app mail/chat previews may block scripts.
- The delivered viewer must also survive being itself embedded in DSH's `sandbox="allow-scripts"` preview: in that opaque outer frame, the viewer cannot read its nested child `contentDocument`. The Starter Kit injects `embed-bridge.js` before the real closing `</body>` and a style before the real closing `</head>` (use the FIRST `</head>` and LAST `</body>` — the machine's inline kit script contains template strings with later closing tags). The child and parent exchange pointer hits, focus classes, explosion/camera state, layout rects and demo clicks through `postMessage`; standalone pages still use direct access.
- DSH `tool.call.toolview` can show the published result inline: `anatomy_publish` emits `presentationMeta` with `{kind:'anatomy-published', id, title, variants, theme}`, and the client registers key `anatomy_publish`, fetches `/anatomy/api/document/personal/<id>/<theme>`, wraps with `sandboxDocument`, and mounts a scaled `iframe sandbox="allow-scripts"` (without same-origin). Provide Reset, Expand/fullscreen, Esc/close, loading/error rows, and a fallback note for legacy unbridged viewer artifacts. Validate in opaque sandbox + CSP, not just unsandboxed.

## 7. Acceptance for anatomy figures

Before calling a mechanical anatomy figure done:

- Static tests: every required part has a `data-ana` group; all part metadata fields are non-empty; relation/system/workflow references resolve; the active build contains no old experiment modules; backups hash-check.
- Real browser tests: initial label count is 0; hover produces exactly one label and one leader; click locks selection and produces exactly one explanation with five sections; explanation rectangle does not intersect the selected part bbox; empty click clears; 100% exploded has 0 persistent labels; exploded hover still shows exactly one; grouped teardown moves only the selected system; demo starts/stops/reset; mobile has no horizontal overflow; console clean.
- State honestly what is still 2.5D schematic rather than CAD, which parts were invented as teaching additions, how pipes behave during explode, and that hover index on touch devices is replaced by tap-to-select.
