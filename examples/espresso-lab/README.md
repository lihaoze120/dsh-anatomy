# ESPRESSO LAB

**A working espresso machine you can take apart in the browser.**

[Open the live demo](https://lihaoze120.github.io/dsh-anatomy/demo/) · [Back to the repository](../../README.md)

![ESPRESSO LAB in English](../../docs/assets/demo-selected.png)

ESPRESSO LAB is the reference project for the Mechanical Anatomy Starter Kit. It pairs a real isometric machine drawing with a small physical model, so the viewer's exploded view, system filters, part explanations and preserved brew-cycle demonstration all describe the same machine.

## What is in the machine

- **16 parts** — water tank, vibration pump, boiler, heating element, temperature sensor, over-pressure valve, 3-way solenoid valve, group head, shower screen, coffee puck, filter basket, portafilter, spouts, return line, pressure gauge and brew lever.
- **Five systems** — Water Circuit, Thermal System, Pressure Control, Brew Assembly, Puck & Portafilter.
- **Six workflow stages** — Fill → Pressurize → Heat → Limit & Route → Extract → Stop & Relieve.
- **Real diagram geometry** — each illustrated part is an SVG group carrying `data-ana`; every part has an authored installation direction used by the continuous explosion.
- **Preserved demo controls** — the original machine model still drives the pump, liquid motion, gauge, lever and cup; the viewer clicks those controls and reports state without replacing the model.

## Try it

1. Hover any painted part. A single pale leader label identifies it; unrelated structure fades.
2. Click a part. The explanation appears beside the structure with five sections: identity, role, how it works, connections and place in the cycle.
3. Drag the explosion slider. Parts release along real assembly directions while the camera expands.
4. Choose a system. The machine isolates that functional group and opens the relevant parts.
5. Press **Brew cycle**. Follow the six-stage workflow while the preserved physics demo runs; press **Stop demo** or **Reset**.

## Files

```text
examples/espresso-lab/
├─ anatomy.config.mjs          Title, brand, copy, language and viewer settings
├─ build.mjs                   Thin wrapper around buildAnatomyViewer()
├─ espresso-lab.html           Built self-contained viewer
├─ index.html                  Alias of the built viewer (used by GitHub Pages)
├─ machine/
│  ├─ model.mjs                Small physical teaching model
│  ├─ build-anatomy.mjs        Machine SVG + physics + stylesheet generator
│  └─ espresso-anatomy.html    Built child machine page
└─ src/
   ├─ parts.js                 Bilingual geometry / Chinese atlas / workflow
   └─ parts.en.js              English public copy and workflow wording
```

## Build

Requires Node.js ≥ 20.10. There are no external runtime dependencies.

```powershell
node machine/build-anatomy.mjs       # regenerate the machine child page
node build.mjs                       # rebuild espresso-lab.html and index.html
```

The build imports `buildAnatomyViewer` directly from this repository, so no path environment variables are needed. Run from this directory or replace `node` with `node examples/espresso-lab/...` from the repository root.

## Verify

```powershell
$env:CHROME_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
node ..\..\skill\anatomy\workshop\anatomy-viewer\check.mjs index.html `
  --width 1500 --height 1000 --shots checks --report checks/report.json
```

Expected result: **12/12** checks — isolated single-file load, 16 parts, hover leader, five explanation sections with zero overlap, clear-on-empty, 100% exploded with zero persistent labels, preserved demo start/reset, 390px mobile layout, clean console.

The reusable checker uses real painted hit-testing, not a synthetic bbox. The viewer also passes the opaque `sandbox="allow-scripts"` + CSP path through its `postMessage` bridge; the direct and remote modes are both exercised by the repository verification.

## Design notes

ESPRESSO LAB is deliberately a **teaching model**, not a machine specification:

- Pump pressure is capped by the OPV at a default 9 bar; the pump's 15 bar nameplate is a capability limit, not the puck pressure.
- The boiler is a simplified single vessel. 93°C is below atmospheric boiling point; bubbles in the sight glass are a convection illustration.
- Cup mass is the time integral of inlet flow; the liquid level follows true accumulated yield.
- The brew lever is an operator input. It triggers the model's control state; the 3-way valve performs the post-brew pressure release.
- Hidden upstream experiment controls are not part of the viewer surface. The viewer keeps the physical model behind them and preserves its start/reset IDs.

## License

MIT. The diagram is built for teaching; see the repository [LICENSE](../../LICENSE) and [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md).
