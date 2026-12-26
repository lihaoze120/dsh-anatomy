# Mechanism-first figures

Use this alongside the upstream Anatomy workflow for **every** new interactive structure: machines, plumbing, heat, mechanisms, circuits, optics, or physical metaphors for abstract ideas. The figure is done only when its structure and causal motion are legible before its numbers are read.

## 1. Contract before geometry

Write a `mechanism.contract.json` and validate it:

```sh
node workshop/scripts/check-contract.mjs <project>/mechanism.contract.json
```

The contract records:

- `principle`: one sentence of the form "input → physical change → visible result".
- `parameters`: real values with units and provenance; mark each `specification`, `target`, `assumption`, or `derived`. Never present an assumed curve as measured data.
- `parts`: stable ids, kinds, roles, parent/support, joint, world anchor, and a `motion` binding when the part moves.
- `links`: typed relationships between real ports (`part.port` → `part.port`). Every pipe end, axle and contact belongs here.
- `states`: units, initial values and ranges. Inputs, derived states and display states stay separate.
- `controls`: each human input and the states it actually changes.
- `bindings`: **state → visual effect → parts → observable result**. If an animated part is not in a binding it is decoration, not explanation.
- `simplifications`: what is intentionally not modelled. Empty is invalid.
- `gates`: required checks below.

Keep the contract next to `model.mjs` (the pure state/equation module), `build.mjs`, tests and verification frames. The page's readouts, motion, labels and tests all read the same model; no second copy of physics in CSS or in the rendering code.

## 2. Choose the physical carrier honestly

| Structure | What must be modelled first | Visible evidence |
|---|---|---|
| Rotation / linkage | rigid body, fixed pin, axle direction, contact | lever turns about the seated pin; crank and rod keep their contacts |
| Sliding / spring | guide, stop, stroke direction, force/state | carriage, piston rod or spring moves along its real guide |
| Liquid volume | vessel interior, capacity, density/mass-height relation | actual liquid column grows in a transparent or cutaway vessel |
| Pressure / flow | pressure source, resistance, valve opening, flow law | pump motion, valve stem lift, flow marks, gauge needle and time are coupled |
| Heat | heat source, thermal load, setpoint or capacity | glow/steam/heater duty tracks the state without lying about temperature |
| Electricity / logic | switch, source/sink, signal path, discrete states | current/signal travels only on closed paths; indicators follow state |
| Wave / optics / particles | propagation law and projected geometry | WebGL layer shares camera, state and time with the SVG parts |

A pipe is not a wireframe stroke. It starts and ends on fittings; flow marks appear only when the model says that medium moves and in its direction. An opaque cup cannot show an internal level: make the wall transparent or cut it away.

## 3. Geometry rules that prevent "floating" parts

1. **Rest pose is closed and seated.** Draw each moving body at rest attached to its mount. The pin, boss, bushing or hinge is concentric with the pivot point. There is no gap before motion.
2. **Real rotating members use solids or shaded rigid bodies**, not a centre-line with circles added later. If an axle lies along the view axis, `revoluteTransform(pivot, degrees)` is valid only when the body's hub surrounds a fixed pin drawn behind it. Other axes need a projected 3D pose.
3. **Sliding members share a guide.** A piston rod, valve spindle or float is drawn inside its cylinder/guide at minimum and maximum travel; it never becomes a free-floating cap.
4. **Depth is part of contact.** Split a surrounding sleeve, flange or frame into back and front halves when needed; draw the moving part in the slot where it physically sits. Do not hide a wrong connection with a decorative knob.
5. **One clear accent per causal subject.** Colour may distinguish hot/cold/copper/coffee, but colour change alone is never accepted as a geometric level, stroke, opening or movement.
6. **Subtract before adding.** Remove ornaments that do not participate (unrelated cups, wands, plaques) until the main chain is convincing. A solid count is not a quality measure.

## 4. Reusable primitives

Import from `workshop/primitives/index.mjs`; they build on `kit/iso-kit.mjs`.

- `liquidHeight(mass, fullMass, fullHeight)` — constant-area mass → height.
- **`liquidCylinder({..., height})` — preferred real-time continuous liquid geometry.** Call it each animation frame with the evolving continuous height; do not quantize a live vessel to a frame table. `liquidFrames({...})` / `frameForMass` remain only for static previews; draw a translucent or cutaway wall afterwards. Never replace liquid height with opacity.
- `gaugeScale({...})`, `pressureAtNeedle`, `gaugeLabelValues` — one range drives ticks, labels and needle. Put units outside the needle sweep; size the dial for the gallery thumbnail as well as 4× zoom.
- `flowPipe(projectedPoints, {...})` — a port-ended wire with flow marks switched by state.
- `revoluteTransform(pivot, degrees)` and `stateTranslation(vector, offset)` — deterministic pose helpers for verified axles/guides.

### View-plane rigid-body layer (planck.js)

For mechanisms whose visible motion lies in the isometric view plane (screen-plane rotation such as a lever about the camera-normal axle, or sliding along a projected guide), use `physics.mjs` with the vendored planck.js 1.5.1 in `workshop/vendor/`.

- `createPhysicsLayer(planck, {gravity, hz:120, pxPerMeter:100})` owns the world, static/dynamic bodies, real revolute/prismatic joints, motors, limits and fixed-step accumulator. Inputs/outputs are SVG screen pixels; y is down and gravity is in px/s². Node tests import `vendor/planck.mjs`; standalone pages inline `vendor/planck.min.js` (MIT, license retained).
- Every author-facing `motion` on a mechanical lever/piston/valve spindle must name a body and joint under the contract's `physics` section. Dynamic body ids must equal contract part ids. Instruments/readouts (gauge needle, flow marks, liquid) stay domain-driven and are not listed as rigid bodies.
- Real-time render reads poses from `physics.getPose(id)` after `physics.advance(dt)`. Do not separately animate a body's rotation/translation from the domain state once it is engine-owned. `getJointState`/`getAnchorError` feed the physical report.
- Before each fixed step, actuators apply pressure-dependent forces/springs or targeted motor speeds via `setBeforeStep`. Avoid slamming into joint limits; use bounded speed or a P controller so lever/valve travel stays within a declared tolerance.
- **Sabotage tests are mandatory:** a dynamic body with its joint omitted must visibly fall under gravity; a seated body must not drift for 5 simulated seconds; a motor-driven revolute must stay at its pin; a prismatic body must not leave its guide axis or stroke. `tests/physics.test.mjs` shows all four patterns.
- Boundary: planck is 2D view-plane only. Arbitrary 3D-axis rotation, fluids, heat and optics are not solved by it; do not pretend otherwise. A later 3D solver is separate work.

### Mechanical anatomy presentation layer

When the figure's job is to teach **internal structure** (not run experiments), read `ANATOMY-UI.md` before writing the page shell. The core rules:

- tag the real SVG solids during generation with non-overlapping `data-ana` groups; do not cover a flattened picture with fake hotspots;
- keep the drawing large on a clean white canvas with a narrow essential-controls rail; no parameter grids, KPI cards, A/B charts, fault labs or dashboard chrome unless explicitly requested;
- exploded view must transform those real groups continuously (`explodeEase`, per-part vectors, camera `viewBox`, system subsets); no static second exploded image and no persistent labels for every part;
- hover isolates one part (active 1, unrelated ~0.10, related parts ~0.28–0.34, related pipes ~0.9) with ~220ms opacity/filter transitions and no neon;
- hover index is a single light-gray line + dot + name, no box; click explanation is borderless, placed beside the selected part via `placeBesidePart`, never overlapping it;
- use `primitives/anatomy-view.mjs` for rect union, boundary point, overlap scoring, callout placement, JSON-for-HTML escaping and label text. Reuse, do not duplicate these rules in each figure;
- do not rewrite the viewer: start from `anatomy-viewer/` (template, viewer.js, viewer.css, build.mjs, check.mjs). The project writes only geometry, `parts.js` and `anatomy.config.mjs`; `anatomy-viewer/README.md` is the data/config contract. ESPRESSO LAB is the dogfood migration and `anatomy-viewer/examples/spring-check-valve/` is the second, different machine used to validate reuse;
- after building run `node anatomy-viewer/check.mjs <built.html>`; it copies the single HTML into an empty directory and checks real hover/click/explained overlap, exploded label count, optional demo, 390px overflow and console. A check failure is a release blocker. The checker verifies presentation mechanics, not mechanical geometry;
- for single-file delivery embed the child figure HTML as escaped JSON data into `iframe.srcdoc`; verify from an empty directory with only one HTML file and state modern-browser/JS/srcdoc assumptions in README.

Primitives are geometry/measurement helpers, not a physics engine. Each figure owns its small domain model and tests. Promote a new helper into this folder only after it is used and verified in at least two figures.

## 5. Evidence gates (all required)

1. **model-test** — pure Node tests of units, conservation/limits, steady state and at least two contrasting inputs; expected values are stated before running.
2. **geometry-contact** — 4× close-ups at rest, active and released states of every pin, bracket, sliding stem, pipe port, vessel rim and liquid surface. Check flush contact, no interpenetration, correct occlusion. Use kit recording/audit where solids permit; unrecorded screen-space details get explicit close-up evidence.
3. **motion-sequence** — deterministic time steps and a contact sheet across build-up, steady action, stop and recovery. No teleporting, popping, disappearing or sudden color-only substitution; intermediate frames keep connections.
4. **causal-readthrough** — hide the numeric panel. A reviewer must be able to say where the medium goes, what pushes or limits it, and why the output changes. If the explanation depends only on numbers or text, the figure fails.
5. **responsive** — desktop and 390 px layouts, keyboard controls, reduced-motion state still readable, no console errors or horizontal overflow. Keep the final HTML self-contained.
6. **physics-report** (when `physics` is declared) — fixed-step planck verification plus browser pose readback: seated lever anchor error, revolute/prismatic bounds within solver tolerance, pump cycle changes pose with state, pressure force lifts the spring valve, stop returns it, and continuous liquid heights strictly increase across adjacent 60 fps render updates. Sabotage tests must show a disconnected body is caught.
7. **anatomy-presentation** (when presented as a mechanical anatomy viewer) — part groups tag the real geometry; initial persistent labels = 0; hover shows exactly one light-gray index and one leader; click shows exactly one five-section explanation whose rect does not overlap the selected part bbox; clicking empty clears it; 100% exploded still has 0 persistent labels; system grouping moves only the chosen system; the canvas is the dominant visual area; no experiment dashboard remains in active source. Record screenshot/coordinates and browser console clean. See `ANATOMY-UI.md`.

For browser runs in headless Chromium, requestAnimationFrame can be throttled. Expose a small deterministic test hook that advances the same `step(dt)` used by the live loop, and record results from that hook; do not confuse throttling with a stopped mechanism.

## 6. Publication gate

Before `anatomy_publish`: contract validates, model tests pass, contact close-ups and motion sequence were actually read, all bindings are visible, unresolved mismatches are disclosed to the user, and the standalone HTML passes the publish self-containment check. A failed gate keeps the work in the project; it is not replaced into the gallery as finished.

## 7. Anti-patterns seen in the rejected espresso v1

- a meaningless small cylinder added on top of the coffee surface;
- cup "filling" by changing the fixed top ellipse's opacity;
- a lever drawn as a line and two circles, with its axle merely sitting on the lid;
- an unreadably small gauge with its unit under the needle;
- dozens of static decorative solids and a numeric dashboard standing in for a working mechanism;
- green numeric tests and pretty full-page screenshots obscuring broken close-up geometry.
- turning a mechanical anatomy figure into a dashboard of parameter sliders, KPI cards, A/B charts, fault labs and a right-hand inspector that squeezes the actual machine drawing into a small card;
- labeling every part in exploded view, or placing framed tooltip boxes over the drawing, instead of one restrained gray leader name for the hovered part;
- using wrong iframe frame offsets for SVG part rects, so explanations silently land over the selected structure;
- delivering a single HTML that still depends on sibling files, CDN assets, fonts or a server.
