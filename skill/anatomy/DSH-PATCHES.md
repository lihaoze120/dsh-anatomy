# DeepSeek Harness integration notes

This directory vendors the Anatomy repository supplied by the user in `anatomy.zip` (SHA-256 `F69F665FE06A04CA033D70AB9C977CF5756836BC5F6571944E3B77CFAF2C2C5A`). Upstream author: Ryan / @wheresryan22. License: MIT; see `LICENSE`.

Only these upstream files were changed for DSH:

1. `SKILL.md` — the compatibility line now names DSH and Edge; the `## DeepSeek Harness` section explains resource lookup, the workshop project location, `anatomy_publish`, and the Edge/`CHROME_PATH` fallback. The v0.2.0 addition requires the mechanism-first `workshop/STRUCTURE.md` gates for interactive structures. The upstream design method and craft rules are unchanged.
2. `scripts/capture.mjs`, `scripts/drive.mjs`, `scripts/turn-check.mjs` — Windows installation paths for Microsoft Edge were appended as Chromium candidates after Chrome and before the existing Playwright cache search. `CHROME_PATH` still takes priority. Rendering, auditing and checking logic are unchanged.

All other upstream files, including the 8 example projects, kit, references and tests, are as archived. The DSH package separately retains the original `SKILL.md` attribution and English title.

New integration-only material lives under `workshop/` and is not upstream: `STRUCTURE.md`, `ANATOMY-UI.md`, `contract.mjs`, `scripts/check-contract.mjs`, `primitives/*.mjs` for mechanism contracts, continuous liquid/readable gauges/flow pipes/pose helpers and pure anatomy-view placement helpers (`anatomy-view.mjs`), `physics.mjs` for the deterministic view-plane rigid-body wrapper, `vendor/` containing unmodified planck.js 1.5.1 (MIT) plus its license, and `anatomy-viewer/` — the reusable minimal mechanical-anatomy viewer starter (template, viewer JS/CSS, build and browser-check scripts, `embed-bridge.js` postMessage bridge for opaque sandboxes, data contract README, and the `examples/spring-check-valve/` second-machine validation project).

DSH-specific additions outside upstream: `anatomy_publish` now returns `presentationMeta` (`kind: anatomy-published`), and the client registers a `tool.call.toolview` keyed `anatomy_publish` that previews the published work inline in a script-only sandbox (reset/fullscreen). Existing sidebar/main registrations are unchanged. The standalone HTML validator now allows a src-less iframe slot for self-contained `srcdoc` viewers, while still rejecting external `src`, frames, objects, embeds and network dependencies.

Since v0.8.0 the package targets `engines.dsh ^0.4.0-rc.2`. The inline tool view uses the DSH 0.4 `tool.call.toolview` owner contract (`phase` = `preparing` / `start` / `result`, plus the stage-specific `block`), with a `block.kind` fallback only for callers that omit `phase`.
