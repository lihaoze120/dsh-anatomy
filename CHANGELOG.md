# Changelog

## v0.8.0 — DSH 0.4.0-rc.2 compatibility

- `engines.dsh` now targets the current DSH 0.4 line from `^0.4.0-rc.2`.
- The `anatomy_publish` tool view follows the current `tool.call.toolview` `phase` / `block` owner contract: preparing and running calls show the running state, while results, errors and missing metadata render only from the `result` phase. Legacy calls without `phase` still fall back to `block.kind`.
- Updated the client contract tests, README and verification notes for DeepSeek Harness `0.4.0-rc.2`; 38 tests, 37 passing, 1 expected Windows symlink skip.

## v0.7.1 — DSH 0.4 compatibility

- Updated `engines.dsh` from `^0.3.0-rc.5` to `^0.4.0-rc.1` so the local bundle activates on DeepSeek Harness Desktop 0.4.0-rc.1.
- Re-verified the Host and unit suite on the DSH 0.4.0-rc.1 profile: 37 tests, 36 passing, 1 expected Windows symlink skip.
- Refreshed release/download references to `dsh-anatomy-0.7.1.tgz`; no product behavior changed.

## Unreleased — Interactive website

- New bilingual (English / 中文) landing page at the GitHub Pages root, built around lines, dot-matrix drawing and interactive motion.
- Hero espresso-machine illustration is generated from real isometric geometry, with a working exploded-view slider and hover isolation.
- Live `anatomy_publish` tool-card showcase embeds the real ESPRESSO LAB artifact in a scaled sandbox, with reset and fullscreen dialog.
- Demo moved to [`docs/demo/`](docs/demo/) so the landing page and interactive machine keep separate, permanent URLs.
- Added a 3D artifact preview showcase, line-art gallery, security model, architecture/starter-kit section and install flow.

## v0.7.0 — The Espresso Lab release

- **Bundled ESPRESSO LAB reference project** under `examples/espresso-lab/`: 16-part espresso machine, five systems, six-stage workflow, preserved brew-cycle model and English public copy.
- **Live GitHub Pages demo** at <https://lihaoze120.github.io/dsh-anatomy/demo/>.
- **English-first public documentation**: rewritten README with hero animation, feature tour, gallery, architecture, installation, security model and verification summary; English Espresso Lab notes.
- **Reusable viewer localization**: `language: "en" | "zh"`, customizable `ui` labels, localized hover names, system filters and explanation chrome.
- **Demo polish**: English-looking reference screenshots, 12/12 browser checks, responsive mobile layout and opaque-sandbox bridge coverage.
- **Repository polish**: GitHub Actions test matrix, changelog, extra repository topics and a GitHub Release with a downloadable installable package.

## v0.6.0 — Inline preview

- `anatomy_publish` emits `presentationMeta`.
- DSH client registers a `tool.call.toolview` for `anatomy_publish`: scaled compact preview, Reset, Fullscreen, Esc/close, loading/error and legacy fallback.
- Starter Kit `postMessage` bridge makes nested anatomy iframe fully interactive inside an opaque `sandbox="allow-scripts"` + CSP.
- Static validator allows src-less self-contained iframe slots while continuing to reject external `src` frames, objects/embeds and network dependencies.
- 37 Node tests, 22 browser checks across ESPRESSO LAB and the spring check valve.

## v0.5.0 — Mechanical Anatomy Starter Kit

- Reusable minimal mechanical-anatomy viewer: real SVG part groups, continuous explosion, system grouping, hover isolation, proximity-aware explanations and optional preserved demo.
- ESPRESSO LAB and the spring check valve migrated to the kit.
- Browser checker for isolated single-file artifacts.

## v0.4.0 — Mechanical anatomy presentation layer

- `ANATOMY-UI.md`, `anatomy-view` geometry helpers and the mechanical-anatomy presentation gate.
- Upstream Anatomy skill and six-piece built-in gallery integrated with DSH.

## v0.1.0 — Initial internal build

- First DSH bundle: skill, publish tool, authenticated local library and native client panel.
