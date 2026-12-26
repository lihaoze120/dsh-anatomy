# Anatomy Viewer Starter Kit

A reusable, no-build-framework mechanical anatomy viewer. It packages the interaction quality learned from ESPRESSO LAB so a new project only writes **the actual mechanical drawing** and **the part/teaching data**.

## What is fixed (viewer layer)

- light paper canvas + narrow essential-controls sidebar;
- hover on real tagged SVG parts: one restrained gray leader name, other parts fade;
- click: borderless five-section explanation beside the selected part, collision-checked against the part bbox;
- continuous Assembly ↔ Exploded slider, group-by-system explosion, camera viewBox expansion;
- optional preserved demo controls via configurable child button ids (or hidden entirely);
- escaped single-file `srcdoc` packaging and the debug hook `window.__ANATOMY__`;
- built-in automated viewer checker.

## What a new project writes (specimen layer)

1. `machine.mjs` — builds a child HTML whose SVG uses real `.iso-svg`/`.iso-stage` markup and non-overlapping `[data-ana="partId"]` groups. Use the Anatomy kit; preserve painter's order. Include a self-contained figure page from `pageHtml`.
2. `parts.js` — exports `PARTS`, `SYSTEMS`, `RELATIONS`, `WORKFLOW`.
3. `anatomy.config.mjs` — paths and project strings.
4. `build.mjs` — calls `buildAnatomyViewer(configPath)`.

That is all. Do not copy the viewer CSS/JS into each project.

## Project data contract

```js
// parts.js
export const SYSTEMS = [{ id: "flow", zh: "阀座与阀芯", en: "Seat & Poppet" }];
export const PARTS = [{
  id: "poppet", number: "05", zh: "阀芯", en: "Poppet",
  systems: ["flow", "spring"], explode: [92, 20],
  what: "它是什么？", role: "它有什么作用？", how: "它是如何工作的？",
  connects: ["它连接了什么？"], when: "它在整个工作流程中的位置？"
}];
export const RELATIONS = { poppet: { parts: ["seat", "spring"], pipes: [] } };
export const WORKFLOW = [{ label: "01 …", title: "…", parts: ["poppet"], pipes: [], text: "…" }];
```

- `explode` is an `[dx, dy]` vector in SVG user pixels.
- `viewBox.base/expanded` controls camera expansion. Base defaults to the first `<svg viewBox>` in the child HTML; expanded defaults to a 32% margin. Set them explicitly when artifacts are published so standalone and embedded previews match.
- `language` controls the viewer chrome and whether part names use `en` or `zh`. English is the default for new public projects; set `"zh"` to preserve the original Chinese labels. For localized prose, supply a parts module whose `what`/`role`/`how`/`connects`/`when` and workflow `label`/`title`/`text` are in that language. `examples/espresso-lab/src/parts.en.js` shows the pattern: import the geometry source and override only the copy.
- `ui` can override any chrome string (`what`, `role`, `how`, `connections`, `cycle`, `assembly`, `exploded`, `all`, `demoStart`, ...).
- `systems` drives the system filter; a part may belong to multiple systems.
- `RELATIONS.parts` are dim-but-readable context parts; `RELATIONS.pipes` must match `[data-ana]` pipe ids and stay more legible.
- Every PARTS id must exist as at least one `[data-ana="id"]` in the child SVG. Missing ids are not clickable/hoverable.
- For multi-group parts, the viewer unions their rects.

## `anatomy.config.mjs`

```js
export default {
  pageTitle: "CHECK VALVE · Mechanical Anatomy",
  brand: "CHECK VALVE",
  eyebrow: "INTERACTIVE MECHANICAL ANATOMY",
  subtitle: "弹簧止回阀 · 剖面结构解剖",
  language: "en",                     // "en" (default) or "zh"; controls chrome + part names
  // ui: { what: "What is it?", ... }, // optional label overrides
  machineTitle: "交互式弹簧止回阀剖面结构",
  loadingText: "LOADING VALVE ANATOMY…",
  flowNoteDefault: "悬停查看结构；点击零件，说明会出现在它旁边。",
  machineHtml: "valve-machine.html", // child HTML to embed
  parts: "parts.js",                 // data module
  out: "spring-check-valve.html",
  indexOut: "index.html",            // optional duplicate
  viewBox: { base: {x:0,y:0,w:640,h:720}, expanded: {x:-80,y:-100,w:800,h:930} },
  demo: { enabled: false },           // or {enabled:true,startId:"brew",resetId:"reset",...}
  childCss: "/* optional extra selector-hiding rules for the child iframe */"
};
```

For an existing interactive child with buttons/state:

```js
demo: {
  enabled: true, startId: "brew", resetId: "reset",
  startLabel: "▶ 水流演示", stopLabel: "■ 停止演示", resetLabel: "↺ 复位",
  idleStatus: "就绪 · 悬停查看结构", runningStatus: "DEMO RUNNING · 悬停查看结构"
}
```

The child HTML must expose the start button with `dataset.phase` (`brewing` while running, then `done`/`idle`). The viewer never drives domain numbers; it only clicks those controls when the user presses the sidebar demo button.

## Build

```powershell
node machine.mjs                                  # optional: generates the child drawing page
node build.mjs                                    # project build.mjs wrapping buildAnatomyViewer()
# or from the Anatomy plugin repository root:
node skill/anatomy/workshop/anatomy-viewer/build.mjs <project>/anatomy.config.mjs
```

The build escapes the child HTML with `embedJsonForHtml` (`<` → `\u003c`), then emits `window.__ANATOMY_VIEW__ = {...}` and the viewer code inline. No server, network, font, image or sibling files are needed.

## Sandbox / postMessage bridge

Anatomy Viewer is often embedded inside another `sandbox="allow-scripts"` iframe (the DSH gallery or a tool card). An opaque outer frame cannot read the viewer's nested child `contentDocument`. `viewer.js` therefore injects `embed-bridge.js` and a style into the child page:

- standalone direct mode: the parent viewer attaches listeners, reads rects and transforms DOM directly (existing path);
- opaque sandbox mode: the parent detects it cannot access `contentDocument`, sends `anatomy:init`, and thereafter exchanges pointer hits, focus classes, explosion/camera state, layout rectangles and demo clicks/status through `postMessage`; child-side work runs in `embed-bridge.js`;
- the style must be inserted before the **first** `</head>` and the bridge before the **last** `</body>`. Shell/kit pages can contain later closing tags inside inline JS template strings — inserting there corrupts the page;
- `window.__ANATOMY_FORCE_REMOTE__ = true` (set by `drive --preload` or a test page) forces the bridge path for debugging without an opaque sandbox.

Expose runtime state through `window.__ANATOMY__` (`ready`, `parts`, `selected`, `hovered`, `explosion`, `select`, `setExplosion`, ...) for direct checks. When embedded in an opaque sandbox that handle lives inside the sandbox; verify with screenshots/bridge messages instead.

## Automated browser check

```powershell
node ../../check.mjs <built.html> --width 1400 --height 950 --shots checks --report checks/report.json
```

`check.mjs` copies the built HTML **alone** to an empty temp directory, runs it in headless Edge/Chrome, scans for visible painted pixels in every part, then verifies:

1. viewer ready / expected parts;
2. initial persistent labels = 0;
3. real hover → exactly 1 gray index label + 1 leader, no info block;
4. click → exactly 1 explanation, five sections, no bbox overlap, one leader;
5. empty click clears selection and explanation;
6. 100% exploded → zero persistent labels;
7. optional demo start/reset when enabled;
8. 390px viewport no horizontal overflow;
9. browser console clean.

Set `CHROME_PATH` when Edge/Chrome is not auto-detected.

## Reference projects

- `examples/spring-check-valve/` — a **different, valve** project with 7 parts, 3 systems, no demo; built using this kit only. It is the cross-project validation for the starter.
- A separate ESPRESSO LAB project was used as the dogfood migration (its `build.mjs` calls `buildAnatomyViewer` and keeps only its machine generator, `src/parts.js` and config). That larger project is not bundled in this starter repository; the valve example proves the reusable path.

The valve example passes `check.mjs` 10/10; the separate ESPRESSO LAB dogfood passed 12/12 (including optional demo).

## Limits / guidance

- The kit is **not** an automatic mechanism generator. It supplies viewing, placement, exploded transform, packaging and checks. Correct part geometry, installation order, IDs and teaching facts remain the project's job. Hover only hits painted pixels; hidden internals must be revealed by explosion.
- Explode vectors are authored per part; group systems and linked pipes are data-driven. Pipes mostly stay as ghost routes; the kit does not stretch hoses.
- Every requirement in use and tests must be verified: geometry contact, legibility, causal read-through and non-overlap are not replaced by green checks. For anatomy figures also follow `../ANATOMY-UI.md` and `../STRUCTURE.md`.
- If a project needs a completely different layout (e.g. full-screen 3D inspector), build a new viewer rather than config-creeping this one.
