# Verification

This page summarizes the public evidence for the current release. The complete Chinese engineering log, including earlier design iterations, is archived in [VERIFICATION.zh-CN.md](VERIFICATION.zh-CN.md).

## Current release — v0.8.0

### Automated tests

- `npm test`: **38 tests, 37 passing, 1 skipped** on Windows. The skipped test refuses symlink creation when the platform does not permit it; it is expected on this host.
- The suite covers the local library, self-contained HTML validation, authenticated read routes, host activation, client slot registration, sandbox document helpers, mechanism contract, physics helpers, mechanism geometry and the reusable Anatomy Viewer kit.
- CI mirrors the same suite on Ubuntu with Node 20 and Node 22.

### DSH 0.4 compatibility

- The package targets `engines.dsh ^0.4.0-rc.2`; its 38-test suite passes, and the client contract is checked against the installed DSH 0.4.0-rc.2 APIs.
- The `anatomy_publish` tool view uses the current `tool.call.toolview` owner contract: `phase` (`preparing` / `start` / `result`) plus the stage-specific `block`. Result metadata, errors and legacy fallback are covered by `tests/client.test.mjs`.
- Live inspection of the 0.4.0-rc.2 Desktop profile shows the `anatomy` sidebar-panel occupant, `main` panel occupant and `anatomy_publish` tool-view occupant active; the `anatomy` skill and `anatomy_publish` Host tool are mounted.

### Browser checks

The reusable [Anatomy Viewer checker](../skill/anatomy/workshop/anatomy-viewer/check.mjs) copies a single HTML artifact into an empty temp directory, launches a real headless browser, and interacts with painted SVG geometry rather than synthetic boxes.

- **ESPRESSO LAB (English demo): 12/12** — isolated load, 16 parts, zero initial labels, real painted part hit-testing, hover leader, five explanation sections without overlap, click-empty clearing, 100% exploded with zero persistent labels, preserved demo start, demo reset, 390 px mobile overflow and clean console.
- **Spring check valve example: 10/10** — different seven-part structure, no demo, same reusable viewer and checker.
- Reports and screenshots live under `examples/espresso-lab/` and `skill/anatomy/workshop/anatomy-viewer/examples/spring-check-valve/checks/`.

### Opaque sandbox

The DSH gallery and inline tool card mount artifacts in `iframe sandbox="allow-scripts"` under a strict preview CSP. Because opaque sandbox frames cannot read the nested child `contentDocument`:

- Hovering boiler and clicking it were tested in a real `sandbox="allow-scripts"` + CSP outer page; the grey leader label and five-section explanation appeared beside the structure.
- The bridge path was also forced without an outer sandbox to read detailed child state: hover produced one label and one leader line; clicking produced five sections; explosion reached `iso ana-exploding`, tank offset `-178px, 8px`, expanded camera `-150 -100 1160 800`, and zero persistent labels; brew-cycle start/reset changed phase and button text correctly.
- The inline tool card's scaled `srcdoc` layout was simulated at `scale(0.55)` with CSP and sandbox; hover/click still hit the selected part and rendered the explanation.

### DSH integration

- Live client Slot inspection showed the `tool.call.toolview` occupant for key `anatomy_publish` active.
- A real session tool result contained persisted `meta` with kind `anatomy-published`, title, ID, variants and theme.
- `anatomy_publish` was repeatedly called against the built ESPRESSO LAB artifact; the library copy matched the final build byte-for-byte.
- The new visual-only card is documented honestly: the agent did not screenshot the DSH chat window itself. Slot state, persisted metadata and an equivalent sandboxed/scaled preview were verified.

### GitHub repository

- `main` was pushed to `lihaoze120/dsh-anatomy`.
- The v0.6.0 annotated tag and public Release were created through the GitHub API; the uploaded tarball and checksum sizes matched and the downloaded checksum matched the local value.
- v0.8.0 is the current release target: DSH 0.4 compatibility on top of the bundled ESPRESSO LAB example, English documentation, GitHub Pages demo, CI workflow and refreshed installable package.

## Known boundaries

- Inline preview is a **finished-artifact layer**. It does not stream a figure that is still being constructed; that second layer remains future work.
- The starter kit is a reusable minimal viewer, not an automatic 3D model generator. A project still must author real SVG geometry, installation directions and truthful explanatory prose.
- Physics and espresso numbers are a teaching model. The README and example notes call out where the model is simplified.
- Human visual review is still required for a new figure; automated checks verify behavior and geometry constraints, not educational truth or aesthetic quality.
- The built-in gallery's upstream artwork is retained as supplied; the rest of the public documentation and the Espresso Lab demo are English.

## Releases

- v0.8.0 — DSH 0.4 compatibility release: targets `^0.4.0-rc.2`, updates the inline tool-view lifecycle contract and refreshes verification notes.
- [v0.7.1](https://github.com/lihaoze120/dsh-anatomy/releases/tag/v0.7.1) — DSH 0.4 compatibility patch on 0.4.0-rc.1.
- [v0.7.0](https://github.com/lihaoze120/dsh-anatomy/releases/tag/v0.7.0) — English public release, bundled ESPRESSO LAB, live Pages demo and CI.
- [v0.6.0](https://github.com/lihaoze120/dsh-anatomy/releases/tag/v0.6.0) — inline preview, Starter Kit bridge, initial public repository.
