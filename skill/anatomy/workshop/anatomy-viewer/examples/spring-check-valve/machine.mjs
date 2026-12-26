import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../../kit/iso-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const W = 640, H = 720;
const P = k.fitProjection(
  [[-46, -46, 0], [52, 20, 0], [52, -44, 122], [-42, 44, 132], [62, 40, 86], [66, -22, 86]],
  W, H, { pad: 70, headroom: 26 },
);
const at = point => k.iso(point, P);
const S = (paths, options) => k.solidSvg(paths, options);
const L = (paths, { tone = "lo", className = "" } = {}) => `<g class="iso-line${className ? " " + className : ""}">${typeof paths === "string" ? paths : k.pathOf(paths)}</g>`;
const ring = (r, z, tone = "lo") => k.ring(0, 0, r, z, P, 46);
const cyl = (r, z, h, bevel = 0.6, steps = 48) => k.cylinder(0, 0, r, z, h, P, steps, bevel);

// A cutaway cartridge check valve: lower body + upper bonnet are separated by a
// teaching cutaway window so the poppet and spring can be read without a section plane.
const bodyLower = S(cyl(26, 16, 32, 0.9), { tone: "mid", className: "v-brass", crease: "lo" });
const bodyUpper = S(cyl(26, 70, 32, 0.9), { tone: "mid", className: "v-brass", crease: "lo" });
const bodyCore = `<g data-ana="body">${bodyLower}${bodyUpper}
  ${S(k.cylinder(0, 0, 36, 9, 8, P, 56, 0.9), { tone: "mid", className: "v-iron" })}
  ${L(ring(36, 17.2), { tone: "lo" })}
  ${S(k.cylinder(0, 0, 30, 102, 7, P, 52, 0.8), { tone: "hi", className: "v-steel" })}
  ${L(k.knurl(0, 0, 30, 103.5, 106.5, 32, P, 0.25), { tone: "lo" })}
  ${S(k.cylinder(0, 0, 12, 109, 9, P, 32, 0.7), { tone: "hi", className: "v-brass" })}
  ${L(k.knurl(0, 0, 12, 110.2, 116, 24, P, 0.2), { tone: "lo" })}
  ${k.dotsSvg([at([-22, 0, 104]), at([22, 0, 104]), at([0, -22, 104]), at([0, 22, 104])], { size: 0.6, tone: "mid" })}
</g>`;
const inlet = `<g data-ana="inlet">
  ${S(k.cylinder(0, 0, 10, 0, 11, P, 32, 0.8), { tone: "hi", className: "v-steel" })}
  ${L(ring(10, 1.1), { tone: "lo" })}
  ${L(k.knurl(0, 0, 10, 4.2, 8.8, 24, P, 0.22), { tone: "mid" })}
</g>`;
const outlet = `<g data-ana="outlet">
  ${S(k.cylinder(40, 0, 9, 77, 14, P, 28, 0.7), { tone: "hi", className: "v-steel" })}
  ${L(ring(9, 78, "lo").replace(/^/, ""), { tone: "lo" })}
  ${L(k.knurl(40, 0, 9, 81, 88, 22, P, 0.2), { tone: "mid" })}
</g>`;
const seat = `<g data-ana="seat">
  ${S(cyl(20, 48, 4.5, 0.7), { tone: "hi", className: "v-copper" })}
  ${L(ring(11.2, 52.65, "mid"), { tone: "hi" })}
  ${L(ring(15.5, 52.55, "lo"), { tone: "lo" })}
</g>`;
const poppet = `<g data-ana="poppet">
  ${S(cyl(15.5, 55, 5.2, 1.4, 44), { tone: "hi", className: "v-steel" })}
  ${L(ring(15.5, 60.3, "mid"), { tone: "lo" })}
  ${S(k.cylinder(0, 0, 4.2, 60, 29, P, 26, 0.45), { tone: "hi", className: "v-steel-dark" })}
  ${S(k.cylinder(0, 0, 8.4, 87, 4.2, P, 30, 0.55), { tone: "hi", className: "v-brass" })}
  ${L(ring(8.4, 91.3, "mid"), { tone: "lo" })}
</g>`;
const helix = Array.from({ length: 7 * 26 + 1 }, (_, i) => {
  const t = i / (7 * 26), angle = t * Math.PI * 2 * 7, z = 62 + t * 26;
  return at([Math.cos(angle) * 11.2, Math.sin(angle) * 11.2, z]);
}).map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" L");
const spring = `<g data-ana="spring"><path class="v-spring-wire" d="M${helix}"/><path class="v-spring-shadow" d="M${helix}"/></g>`;
const bonnet = `<g data-ana="bonnet">
  ${S(k.cylinder(0, 0, 22, 93, 9, P, 44, 0.8), { tone: "hi", className: "v-brass" })}
  ${L(k.sideArc(0, 0, 22, 96, P, 34), { tone: "lo" })}
  ${S(k.cylinder(0, 0, 17, 99, 4.5, P, 36, 0.6), { tone: "mid", className: "v-steel" })}
  ${L(k.knurl(0, 0, 17, 100.2, 102.5, 30, P, 0.2), { tone: "lo" })}
</g>`;
const arrows = `<g data-ana="env" class="valve-flow" aria-hidden="true">
  <path d="M${at([0, 0, -5])[0].toFixed(2)} ${at([0, 0, -5])[1].toFixed(2)} L${at([0, 0, -22])[0].toFixed(2)} ${at([0, 0, -22])[1].toFixed(2)}"/>
  <path d="M${at([66, 0, 84])[0].toFixed(2)} ${at([66, 0, 84])[1].toFixed(2)} L${at([88, 0, 84])[0].toFixed(2)} ${at([88, 0, 84])[1].toFixed(2)}"/>
</g>`;
const edges = `<g data-ana="env" class="valve-guides"><path d="M${at([34, 0, 48])[0].toFixed(2)} ${at([34, 0, 48])[1].toFixed(2)} L${at([34, 0, 70])[0].toFixed(2)} ${at([34, 0, 70])[1].toFixed(2)}M${at([-34, 0, 48])[0].toFixed(2)} ${at([-34, 0, 48])[1].toFixed(2)} L${at([-34, 0, 70])[0].toFixed(2)} ${at([-34, 0, 70])[1].toFixed(2)}"/></g>`;

const svg = k.figureSvg({ width: W, height: H, label: "弹簧止回阀剖面：底部入口、阀座、可升降阀芯、复位弹簧、上盖与侧向出口。正向压力顶起阀芯，弹簧压缩后流体通过；压力消失或反向时弹簧把阀芯压回阀座。", body: `${arrows}${bodyCore}${inlet}${outlet}${seat}${poppet}${spring}${bonnet}${edges}` });
const extraCss = `
body{background:#f7f8f6}
.iso-solid.v-brass .iso-fill{fill:#c7a15e}.iso-solid.v-brass .iso-shade[data-shade="0"]{fill:#775d32}.iso-solid.v-brass .iso-shade[data-shade="1"]{fill:#a18244}.iso-solid.v-brass .iso-shade[data-shade="2"]{fill:#b89654}.iso-solid.v-brass .iso-shade[data-shade="3"]{fill:#d1b26d}.iso-solid.v-brass .iso-top{fill:#ecd79b}
.iso-solid.v-copper .iso-fill{fill:#cb9071}.iso-solid.v-copper .iso-shade[data-shade="0"]{fill:#86503a}.iso-solid.v-copper .iso-shade[data-shade="1"]{fill:#ae7258}.iso-solid.v-copper .iso-shade[data-shade="2"]{fill:#c38868}.iso-solid.v-copper .iso-shade[data-shade="3"]{fill:#dca88a}.iso-solid.v-copper .iso-top{fill:#f0cdb5}
.iso-solid.v-steel .iso-fill{fill:#b9c2c8}.iso-solid.v-steel .iso-shade[data-shade="0"]{fill:#626d75}.iso-solid.v-steel .iso-shade[data-shade="1"]{fill:#8d99a1}.iso-solid.v-steel .iso-shade[data-shade="2"]{fill:#a5b0b7}.iso-solid.v-steel .iso-shade[data-shade="3"]{fill:#c7d0d5}.iso-solid.v-steel .iso-top{fill:#e8edf0}
.iso-solid.v-steel-dark .iso-fill{fill:#7e8a93}.iso-solid.v-steel-dark .iso-shade[data-shade="0"]{fill:#3d4850}.iso-solid.v-steel-dark .iso-shade[data-shade="1"]{fill:#58646d}.iso-solid.v-steel-dark .iso-shade[data-shade="2"]{fill:#6e7b84}.iso-solid.v-steel-dark .iso-shade[data-shade="3"]{fill:#919da5}.iso-solid.v-steel-dark .iso-top{fill:#b8c3c9}
.iso-solid.v-iron .iso-fill{fill:#77838b}.iso-solid.v-iron .iso-shade[data-shade="0"]{fill:#3a444b}.iso-solid.v-iron .iso-shade[data-shade="1"]{fill:#535f67}.iso-solid.v-iron .iso-shade[data-shade="2"]{fill:#68747c}.iso-solid.v-iron .iso-shade[data-shade="3"]{fill:#8a969d}.iso-solid.v-iron .iso-top{fill:#b3bdc3}
.v-spring-wire{fill:none;stroke:#8898a1;stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}.v-spring-shadow{fill:none;stroke:#44535d;stroke-width:4;opacity:.16;transform:translate(1.5px,2px)}
.valve-flow path{fill:none;stroke:#6ca7b5;stroke-width:2;stroke-dasharray:3 5;stroke-linecap:round}
.valve-guides path{fill:none;stroke:#b0bcc3;stroke-width:1;stroke-dasharray:2 4}
[data-ana]{cursor:pointer;transition:opacity .22s ease,filter .22s ease,transform .34s cubic-bezier(.2,.72,.22,1)}
`;
const html = k.pageHtml({ title: "Spring check valve · mechanical anatomy", theme: "light", body: svg, script: "", width: 680 }).replace("</head>", `<style>${extraCss}</style></head>`);
writeFileSync(join(HERE, "valve-machine.html"), html);
console.log(JSON.stringify({ file: "valve-machine.html", bytes: Buffer.byteLength(html) }));
