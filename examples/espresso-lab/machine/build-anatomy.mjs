import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../skill/anatomy/kit/iso-kit.mjs";
import { kitScript } from "../../../skill/anatomy/scripts/inline-kit.mjs";
import { flowPipe, gaugeLabelValues, gaugeScale, pressureAtNeedle } from "../../../skill/anatomy/workshop/primitives/index.mjs";
import { TARGET as MODEL_TARGET } from "./model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WORKSHOP = join(HERE, "..", "..", "..", "skill", "anatomy", "workshop");
const PLANCK_JS = readFileSync(join(WORKSHOP, "vendor", "planck.min.js"), "utf8");
const PHYSICS_JS = readFileSync(join(WORKSHOP, "physics.mjs"), "utf8").replace(/^export /gm, "");
const LIQUID_JS = readFileSync(join(WORKSHOP, "primitives", "liquid.mjs"), "utf8").replace(/^import .*;\s*$/gm, "").replace(/^export /gm, "");
const W = 860;
const H = 560;
const BASE = { x: -84, y: -98, w: 224, d: 192, r: 12 };
const TOP = { x: -80, y: -92, w: 136, d: 180, r: 10 };
const TANK = { x: -76, y: 28, w: 36, d: 42, r: 8 };
const BOILER = [-37, 2];
const OPV = [14, 16];
const P = k.fitProjection(
  [
    ...k.boxCorners(BASE, -9, 18),
    ...k.boxCorners(TOP, 158, 185),
    [53.45, -47, 154],
    [112, 20, 93],
    [59, 9, 178],
  ],
  W,
  H,
  { pad: 24, azimuth: 39, elevation: 28.5 },
);

const S = (paths, style = {}) => k.solidSvg(paths, style);
const L = (d, style = {}) => k.lineSvg(d, style);
const at = (point) => k.iso(point, P);

const BASE_H = 14;
const TOP_Z = 158;
const TOP_H = 14;
const BACK = { x: -68, y: -86, w: 11, d: 160, r: 4 };
const POSTS = [[-58, -80], [42, -80], [-58, 72], [42, 72]];
const TANK_Z = 28;
const TANK_H = 90;
const WATER_H = 66;
const BOILER_R = 23;
const BOILER_Z = 34;
const BOILER_H = 96;
const BOILER_TOP = BOILER_Z + BOILER_H;
const SIGHT = [BOILER[0] + BOILER_R + 1.8, BOILER[1] + 1];
const PUMP = [8, 52];
const PUMP_R = 13;
const PUMP_Z = 24;
const PUMP_H = 24;
const OPV_Z = 64;
const GROUP = [55, 20];
const GROUP_R = 21;
const PANEL = { x: 43, y: -84, w: 10, d: 164, r: 3 };
const PANEL_Z = 112;
const PANEL_H = 46;
const FACE = PANEL.x + PANEL.w;
const CUP = [58, 20];
const CUP_Z = 21;
const DRIP = { x: 32, y: -26, w: 94, d: 88, r: 9 };
const GAUGE = { x: FACE + 0.45, cy: -43, cz: 135.5, r: 15.0 };
const GAUGE_SCALE = gaugeScale({ min: 0, max: 15, majorStep: 3, minorStep: 1, limit: 9 });
const TARGET_YIELD = MODEL_TARGET.yield;
const GLASS_R = 18.2;
const GLASS_BASE_Z = CUP_Z + 3.2;
const GLASS_H = 31;
const CUP_TOP_Z = GLASS_BASE_Z + GLASS_H;

function pipe(points, { tone = "mid", flow = false, kind = "", group = "" } = {}) {
  const svg = flowPipe(points.map(at), { tone, flow, kind, size: 1.1 });
  return group ? `<g data-ana="${group}">${svg}</g>` : svg;
}

function faceCircle(x, cy, cz, radius, steps = 48) {
  return k.pathOf(
    Array.from({ length: steps }, (_, index) => {
      const angle = (index / steps) * Math.PI * 2;
      return at([x, cy + Math.cos(angle) * radius, cz + Math.sin(angle) * radius]);
    }),
    true,
  );
}

function facePoint(angle, radius, x = GAUGE.x) {
  return at([x, GAUGE.cy - Math.sin(angle) * radius, GAUGE.cz + Math.cos(angle) * radius]);
}

function faceRect(x, y0, y1, z0, z1) {
  return k.pathOf([at([x, y0, z0]), at([x, y1, z0]), at([x, y1, z1]), at([x, y0, z1])], true);
}

function ledger() {
  let out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(BASE, -BASE_H - 8, BASE_H, P)}"/>`);
  for (const [x, y] of [...k.corners(BASE, 22)].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P))) {
    out.push(S(k.cylinder(x, y, 7.2, -8, 5.5, P, 28, 1), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.2, -2.5, 3, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(BASE, 0, BASE_H, P, 10, 1.5), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(BASE, 5), BASE_H, P, 10), { tone: "lo" }));
  const screws = k.corners(BASE, 11);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.25, BASE_H, P, 18)).join(""), { tone: "lo" }));
  out.push(k.dotsSvg(screws.map(([x, y]) => at([x, y, BASE_H])), { size: 0.5, tone: "mid" }));
  out.push(L(k.lineOnTop([BASE.x + 16, BASE.y + 14], [BASE.x + 112, BASE.y + 14], BASE_H, P), { tone: "faint" }));
  out.push(L(k.lineOnTop([BASE.x + 16, BASE.y + BASE.d - 14], [BASE.x + 150, BASE.y + BASE.d - 14], BASE_H, P), { tone: "faint" }));
  return out.join("");
}

function posts() {
  let out = "";
  for (const [x, y] of POSTS) {
    out += S(k.cylinder(x, y, 4.2, BASE_H, TOP_Z - BASE_H, P, 24, 0.6), { tone: "mid" });
    out += S(k.cylinder(x, y, 6.6, BASE_H, 4.5, P, 24, 0.8), { tone: "mid" });
    out += S(k.cylinder(x, y, 6.2, TOP_Z - 6, 6, P, 24, 0.8), { tone: "mid" });
  }
  return out;
}

function backWall() {
  let out = "";
  out += S(k.slabOf(BACK, BASE_H, TOP_Z - BASE_H, P, 5, 1), { tone: "mid" });
  out += S(k.slabOf({ x: BACK.x, y: BACK.y, w: BACK.w, d: 5, r: 2 }, BASE_H, TOP_Z - BASE_H, P, 3, 0.5), { tone: "mid" });
  for (const z of [44, 76, 108]) {
    out += L(k.sideSeam({ x: BACK.x, y: BACK.y, w: BACK.w, d: BACK.d, r: 4 }, z, P, 4), { tone: "faint" });
  }
  out += k.dotsSvg([at([-62.5, -78, 150]), at([-62.5, 68, 150]), at([-62.5, -78, 24]), at([-62.5, 68, 24])], { size: 0.55, tone: "mid" });
  return out;
}

function tank() {
  const tc = [TANK.x + TANK.w / 2, TANK.y + TANK.d / 2];
  let out = "";
  out += S(k.slabOf(k.insetPlan(TANK, 2), TANK_Z + 1, WATER_H, P, 8, 0.5), { tone: "blue", className: "water-body", crease: "none" });
  out += S(k.slabOf(TANK, TANK_Z, TANK_H, P, 8, 1.2), { tone: "mid", className: "tank-glass", crease: "lo" });
  out += S(k.slabOf(k.insetPlan(TANK, 3), TANK_Z + TANK_H, 3, P, 6, 0.6), { tone: "mid", className: "tank-glass", crease: "faint" });
  out += S(k.cylinder(tc[0], tc[1], 8, TANK_Z + TANK_H + 3, 6, P, 28, 0.8), { tone: "mid" });
  out += L(k.knurl(tc[0], tc[1], 8, TANK_Z + TANK_H + 4, TANK_Z + TANK_H + 8.5, 28, P, 0.25), { tone: "lo" });
  out += S(k.cylinder(tc[0], tc[1], 2.8, TANK_Z + TANK_H + 9, 2.3, P, 18), { tone: "hi" });
  for (const z of [56, 78, 100]) {
    out += L(k.segment([TANK.x + TANK.w + 0.4, TANK.y + 7, z], [TANK.x + TANK.w + 0.4, TANK.y + 15, z], P), { tone: "lo" });
  }
  return out;
}

function boiler() {
  const [x, y] = BOILER;
  let out = "";
  out += `<g data-ana="boiler">`;
  out += S(k.cylinder(x, y, BOILER_R + 4, 26, 8, P, 48, 1.2), { tone: "mid", className: "steel-dark" });
  out += S(k.cylinder(x, y, BOILER_R, BOILER_Z, BOILER_H, P, 60, 1), { tone: "hi", className: "copper", crease: "lo" });
  out += `</g><g data-ana="heating">`;
  out += S(k.cylinder(x, y, BOILER_R + 1, 43, 8, P, 60, 0.8), { tone: "hi", className: "heater", crease: "none" });
  out += `</g><g data-ana="boiler">`;
  for (const z of [66, 104]) {
    out += S(k.cylinder(x, y, BOILER_R + 0.9, z, 4.2, P, 60, 0.4), { tone: "mid", className: "brass" });
    out += L(k.sideArc(x, y, BOILER_R + 0.9, z + 0.4, P, 40), { tone: "lo" });
  }
  out += S(k.cylinder(x, y, BOILER_R + 2.3, BOILER_Z + BOILER_H, 8, P, 60, 1.2), { tone: "hi", className: "copper", crease: "lo" });
  out += L(k.knurl(x, y, BOILER_R + 2.3, BOILER_Z + BOILER_H + 2.5, BOILER_Z + BOILER_H + 6.5, 64, P, 0.25), { tone: "lo" });
  out += S(k.cylinder(x, y, 6.4, BOILER_Z + BOILER_H + 8, 6, P, 28, 0.8), { tone: "mid", className: "brass" });
  out += L(k.knurl(x, y, 6.4, BOILER_Z + BOILER_H + 9, BOILER_Z + BOILER_H + 13, 24, P, 0.2), { tone: "lo" });
  out += S(k.cylinder(x, y, 3.2, BOILER_Z + BOILER_H + 14, 3, P, 20), { tone: "hi" });
  const bolts = Array.from({ length: 8 }, (_, index) => {
    const a = (index / 8) * Math.PI * 2 + 0.3;
    return at([x + Math.cos(a) * (BOILER_R - 2), y + Math.sin(a) * (BOILER_R - 2), BOILER_Z + BOILER_H + 8.3]);
  });
  out += k.dotsSvg(bolts, { size: 0.75, tone: "mid" });
  const sight = SIGHT;
  out += S(k.cylinder(sight[0], sight[1], 2.25, 58, 57, P, 24, 0.3), { tone: "hi", className: "sight-glass", crease: "none" });
  out += S(k.cylinder(sight[0], sight[1], 4.2, 55, 5, P, 24, 0.7), { tone: "mid", className: "brass" });
  out += S(k.cylinder(sight[0], sight[1], 4.2, 113, 5, P, 24, 0.7), { tone: "mid", className: "brass" });
  for (const z of [72, 86, 100]) {
    out += L(k.segment([sight[0] + 2.3, sight[1], z], [sight[0] + 5.4, sight[1], z], P), { tone: "lo" });
  }
  out += `</g><g data-ana="sensor">`;
  out += S(k.cylinder(x + 8, y + BOILER_R - 1.2, 3.2, 88, 7, P, 24, 0.6), { tone: "mid", className: "brass" });
  out += S(k.cylinder(x + 8, y + BOILER_R - 1.2, 1.8, 95, 3, P, 18), { tone: "hi" });
  out += `</g><g data-ana="boiler">`;
  out += `<g data-part="boiler-bubbles" class="boiler-bubbles">`;
  for (let index = 0; index < 5; index++) {
    const point = at([sight[0], sight[1], 62 + index * 10]);
    out += `<circle data-bubble="${index}" cx="${point[0].toFixed(2)}" cy="${point[1].toFixed(2)}" r="${(0.9 + (index % 3) * 0.3).toFixed(2)}"/>`;
  }
  out += `</g></g>`; // close bubbles, then boiler group
  out += `<g data-ana="sensor">`;
  out += `<circle cx="${at([x + 8, y + BOILER_R - 1.2, 97])[0].toFixed(2)}" cy="${at([x + 8, y + BOILER_R - 1.2, 97])[1].toFixed(2)}" r="4.1" class="sensor-tip"/>`;
  out += `<path class="sensor-wire" d="M${at([x + 8, y + BOILER_R - 1.2, 94])[0].toFixed(2)} ${at([x + 8, y + BOILER_R - 1.2, 94])[1].toFixed(2)} L${at([x + 4, y + 20, 118])[0].toFixed(2)} ${at([x + 4, y + 20, 118])[1].toFixed(2)}"/>`;
  out += `</g>`;
  return out;
}

function pump() {
  const [x, y] = PUMP;
  let out = "";
  out += `<g data-ana="pump">`;
  out += S(k.slabOf({ x: x - 19, y: y - 15, w: 38, d: 30, r: 6 }, BASE_H + 2, 9, P, 6, 0.8), { tone: "mid" });
  out += k.dotsSvg([at([x - 13, y - 9, BASE_H + 11]), at([x + 13, y - 9, BASE_H + 11]), at([x - 13, y + 9, BASE_H + 11]), at([x + 13, y + 9, BASE_H + 11])], { size: 0.55, tone: "mid" });
  out += "<g data-part=\"pump-body\">";
  out += S(k.cylinder(x, y, PUMP_R, PUMP_Z, PUMP_H, P, 44, 1), { tone: "mid", className: "pump-shell" });
  out += S(k.cylinder(x, y, PUMP_R + 0.9, PUMP_Z + 5, 5, P, 44, 0.5), { tone: "lo", className: "steel-dark" });
  out += L(k.knurl(x, y, PUMP_R, PUMP_Z + 12, PUMP_Z + 22, 36, P, 0.25), { tone: "lo" });
  out += S(k.cylinder(x, y, 10.2, PUMP_Z + PUMP_H, 4, P, 36, 0.8), { tone: "hi" });
  out += S(k.cylinder(x, y, 5.8, PUMP_Z + PUMP_H + 3.7, 3.3, P, 28, 0.5), { tone: "lo", className: "steel-dark" });
  out += "</g>";
  out += `<g data-part="pump-plunger">`;
  out += S(k.cylinder(x, y, 2.3, PUMP_Z + PUMP_H + 0.2, 14, P, 24, 0.4), { tone: "hi", className: "chrome" });
  out += S(k.cylinder(x, y, 5.0, PUMP_Z + PUMP_H + 13.8, 4.6, P, 28, 0.8), { tone: "hi", className: "brass" });
  out += L(k.sideArc(x, y, 5.0, PUMP_Z + PUMP_H + 15.2, P, 20), { tone: "lo" });
  out += "</g>";
  return out + `</g>`;
}

function opv() {
  const [x, y] = OPV;
  let out = "";
  out += `<g data-ana="opv">`;
  out += S(k.cylinder(x, y, 8.5, OPV_Z, 18, P, 36, 1.2), { tone: "hi", className: "brass" });
  out += S(k.cylinder(x, y, 6.4, OPV_Z + 17.6, 4.8, P, 30, 0.6), { tone: "mid", className: "steel-dark" });
  out += L(k.sideArc(x, y, 8.5, OPV_Z + 4, P, 26), { tone: "lo" });
  out += k.dotsSvg([at([x + 7.8, y - 3, OPV_Z + 9]), at([x - 7.8, y + 3, OPV_Z + 9])], { size: 0.6, tone: "mid" });
  out += `<g data-part="opv-plunger">`;
  out += S(k.cylinder(x, y, 2.8, OPV_Z + 17.2, 11, P, 24, 0.4), { tone: "hi", className: "chrome" });
  out += S(k.cylinder(x, y, 5.8, OPV_Z + 27.6, 6.2, P, 32, 0.8), { tone: "hi", className: "brass" });
  out += L(k.knurl(x, y, 5.8, OPV_Z + 28.4, OPV_Z + 32.8, 26, P, 0.18), { tone: "lo" });
  out += S(k.cylinder(x, y, 2.4, OPV_Z + 33.8, 2.4, P, 20), { tone: "hi" });
  out += "</g>";
  return out + `</g>`;
}

function plumbing() {
  let out = "";
  out += pipe([[TANK.x + TANK.w - 0.3, 39, 44], [-32, 41, 37], [-17, 47, 34], [PUMP[0] - PUMP_R + 0.5, 48, 33]], { tone: "blue", flow: true, kind: "cold", group: "pipe-cold" });
  out += pipe([[PUMP[0], PUMP[1] - 1, PUMP_Z + PUMP_H + 7.8], [10, 41, 62], [14, 25, 66]], { tone: "mid", flow: true, kind: "pressure", group: "pipe-pressure" });
  out += pipe([[5.5, 16, 72], [-5, 10, 75], [BOILER[0] + BOILER_R - 0.6, BOILER[1] + 2.2, 78]], { tone: "red", flow: true, kind: "hot", group: "pipe-hot" });
  out += pipe([[8, 23, 67], [0, 32, 76], [-24, 36, 92], [TANK.x + TANK.w - 0.4, 42, 98]], { tone: "blue", flow: true, kind: "opv", group: "returnLine" });
  out += pipe([[BOILER[0] + 17.5, BOILER[1] - 13.5, 132], [0, -10, 137], [30, -2, 134], [49, 8, 129]], { tone: "red", flow: true, kind: "brew", group: "pipe-brew" });
  out += pipe([[30, 6, 124], [36, 24, 108], [47, 36, 92], [53, 64, 78]], { tone: "blue", flow: true, kind: "return", group: "returnLine" });
  out += pipe([[PUMP[0] + 9, PUMP[1] + 7, 40], [24, 58, 78], [34, 54, 116], [46, 34, 132]], { tone: "lo", dashed: true, kind: "wire", group: "pipe-wire" });
  return out;
}

function threeWay() {
  const x = 30, y = 6;
  let out = `<g data-ana="threeWay">`;
  out += S(k.cylinder(x, y, 7.2, 122, 15, P, 36, 0.8), { tone: "mid", className: "solenoid-coil" });
  out += S(k.cylinder(x, y, 8.2, 121, 4.2, P, 36, 0.7), { tone: "hi", className: "brass" });
  out += S(k.cylinder(x, y, 3.4, 137, 5.5, P, 24, 0.5), { tone: "hi", className: "brass" });
  out += L(k.knurl(x, y, 7.3, 124.5, 133.5, 32, P, 0.22), { tone: "lo" });
  out += L(k.sideArc(x, y, 7.2, 128.5, P, 26), { tone: "hi", className: "coil-band" });
  return out + `</g>`;
}

function warmCup(cx, cy, z, scale = 1) {
  const r = 9.4 * scale;
  const height = 11.5 * scale;
  let out = "";
  out += S(k.cylinder(cx, cy, r, z, height, P, 34, 0.8), { tone: "hi" });
  out += L(k.ring(cx, cy, r - 1.8, z + height + 0.08, P, 30), { tone: "lo" });
  const handle = Array.from({ length: 10 }, (_, index) => {
    const a = -1.2 + (index / 9) * 2.4;
    return at([cx + r + 0.8 + Math.cos(a) * 5.6, cy, z + height * 0.52 + Math.sin(a) * 6.2]);
  });
  out += L(k.pathOf(handle), { tone: "mid" });
  out += k.dotsSvg([at([cx - 2, cy - 1, z + height + 0.15])], { size: 0.55, tone: "mid" });
  return out;
}

function top() {
  let out = "";
  out += S(k.slabOf(TOP, TOP_Z, 11, P, 10, 1.3), { tone: "mid" });
  out += S(k.slabOf(k.insetPlan(TOP, 3), TOP_Z + 10.5, 4.5, P, 8, 0.7), { tone: "hi" });
  out += L(k.planOutline(k.insetPlan(TOP, 8), TOP_Z + 15, P, 8), { tone: "lo" });
  const brass = k.corners(TOP, 10);
  out += L(brass.map(([x, y]) => k.ring(x, y, 2.2, TOP_Z + 15.05, P, 18)).join(""), { tone: "lo" });
  out += k.dotsSvg(brass.map(([x, y]) => at([x, y, TOP_Z + 15.1])), { size: 0.55, tone: "mid" });
  out += L(k.lineOnTop([TOP.x + 12, TOP.y + 12], [TOP.x + TOP.w - 12, TOP.y + 12], TOP_Z + 15.04, P), { tone: "faint" });
  out += L(k.lineOnTop([TOP.x + 12, TOP.y + TOP.d - 12], [TOP.x + TOP.w - 12, TOP.y + TOP.d - 12], TOP_Z + 15.04, P), { tone: "faint" });
  const tray = { x: -58, y: -72, w: 101, d: 135, r: 5 };
  out += L(k.planOutline(tray, TOP_Z + 15.08, P, 5), { tone: "faint" });
  return out;
}

function panel() {
  let out = "";
  out += S(k.slabOf(PANEL, PANEL_Z, PANEL_H, P, 4, 0.8), { tone: "hi", crease: "lo" });
  out += k.dotsSvg([at([FACE + 0.15, PANEL.y + 6, PANEL_Z + 6]), at([FACE + 0.15, PANEL.y + PANEL.d - 6, PANEL_Z + 6]), at([FACE + 0.15, PANEL.y + 6, PANEL_Z + 30]), at([FACE + 0.15, PANEL.y + PANEL.d - 6, PANEL_Z + 30])], { size: 0.55, tone: "mid" });
  out += `<path class="face-plate" d="${faceRect(FACE + 0.16, 38, 70, 135, 148)}"/>`;
  for (const z of [140, 142.5, 145]) {
    out += L(k.segment([FACE + 0.18, 42, z], [FACE + 0.18, 64 - (z - 140) * 2.4, z], P), { tone: "lo" });
  }
  out += `<path class="rocker" d="${faceRect(FACE + 0.3, 17, 31, 135, 148)}"/>`;
  out += L(k.segment([FACE + 0.32, 17, 141.5], [FACE + 0.32, 31, 141.5], P), { tone: "lo" });
  out += k.dotsSvg([at([FACE + 0.32, 24, 144.6]), at([FACE + 0.32, 24, 138.4])], { size: 0.7, tone: "mid" });
  out += `<circle class="led-ring" cx="${at([FACE + 0.18, -3, 141])[0].toFixed(2)}" cy="${at([FACE + 0.18, -3, 141])[1].toFixed(2)}" r="3.25"/>`;
  out += `<circle class="led-ring" cx="${at([FACE + 0.18, 6, 141])[0].toFixed(2)}" cy="${at([FACE + 0.18, 6, 141])[1].toFixed(2)}" r="3.25"/>`;
  out += `<circle class="led pump-led" cx="${at([FACE + 0.18, -3, 141])[0].toFixed(2)}" cy="${at([FACE + 0.18, -3, 141])[1].toFixed(2)}" r="2.15"/>`;
  out += `<circle class="led heater-led" cx="${at([FACE + 0.18, 6, 141])[0].toFixed(2)}" cy="${at([FACE + 0.18, 6, 141])[1].toFixed(2)}" r="2.15"/>`;
  return out;
}

function gauge() {
  const { x, cy, cz, r } = GAUGE;
  const center = at([x, cy, cz]);
  let out = `<g data-part="gauge">`;
  out += `<path class="gauge-bezel" d="${faceCircle(x, cy, cz, r + 2.6)}"/>`;
  out += `<path class="gauge-face" d="${faceCircle(x + 0.12, cy, cz, r)}"/>`;
  for (const tick of GAUGE_SCALE.ticks) {
    if (tick.value === GAUGE_SCALE.limit) continue;
    const angle = (tick.angle * Math.PI) / 180;
    const inner = r - (tick.major ? 3.0 : 1.8);
    out += L(k.pathOf([facePoint(angle, inner, x + 0.2), facePoint(angle, r - 0.9, x + 0.2)]), { tone: tick.major ? "hi" : "lo" });
  }
  const limitAngle = (GAUGE_SCALE.limitAngle * Math.PI) / 180;
  out += L(k.pathOf([facePoint(limitAngle, r - 3.0, x + 0.25), facePoint(limitAngle, r + 0.4, x + 0.25)]), { tone: "red", className: "gauge-limit-tick" });
  for (const value of gaugeLabelValues(GAUGE_SCALE, 3)) {
    const angle = (GAUGE_SCALE.angleOf(value) * Math.PI) / 180;
    const point = facePoint(angle, r - 5.0, x + 0.26);
    out += `<text class="gauge-number${value === 9 ? " gauge-number--limit" : ""}" x="${point[0].toFixed(2)}" y="${point[1].toFixed(2)}" text-anchor="middle" dominant-baseline="middle">${value}</text>`;
  }
  const unitY = center[1] + k.screenRise(r + 2.6, P) + 6.4;
  out += `<text class="gauge-unit" x="${center[0].toFixed(2)}" y="${unitY.toFixed(2)}" text-anchor="middle">bar · OPV 9</text>`;
  out += `<circle class="gauge-hub" cx="${center[0].toFixed(2)}" cy="${center[1].toFixed(2)}" r="3.1"/>`;
  out += `</g>`;
  return out;
}

const needlePaths = Array.from({ length: 151 }, (_, index) => {
  const bar = index / 10;
  const angle = (pressureAtNeedle(bar, GAUGE_SCALE) * Math.PI) / 180;
  return k.pathOf([facePoint(angle + Math.PI, 2.5, GAUGE.x + 0.45), facePoint(angle, GAUGE.r - 8.2, GAUGE.x + 0.45)]);
});

function dripAndCup() {
  let out = "";
  out += S(k.slabOf(DRIP, BASE_H, 5, P, 8, 0.9), { tone: "mid" });
  out += S(k.slabOf(k.insetPlan(DRIP, 4), BASE_H + 4.5, 2.2, P, 6, 0.3), { tone: "lo", crease: "faint" });
  const bars = [];
  for (let x = DRIP.x + 8; x < DRIP.x + DRIP.w - 4; x += 8.5) {
    bars.push({ x, y: DRIP.y + 7, w: 2.4, d: DRIP.d - 14, r: 1 });
  }
  for (const bar of bars) {
    out += S(k.slabOf(bar, BASE_H + 6.1, 2.1, P, 3, 0.3), { tone: "hi", crease: "lo" });
  }
  out += k.dotsSvg([at([DRIP.x + 5, DRIP.y + 5, BASE_H + 5.2]), at([DRIP.x + DRIP.w - 5, DRIP.y + 5, BASE_H + 5.2]), at([DRIP.x + 5, DRIP.y + DRIP.d - 5, BASE_H + 5.2]), at([DRIP.x + DRIP.w - 5, DRIP.y + DRIP.d - 5, BASE_H + 5.2])], { size: 0.55, tone: "mid" });
  const [cx, cy] = CUP;
  out += S(k.cylinder(cx, cy, 27, CUP_Z, 3.2, P, 56, 0.8), { tone: "hi" });
  out += L(k.ring(cx, cy, 24.2, CUP_Z + 3.3, P, 52), { tone: "lo" });
  const handle = Array.from({ length: 16 }, (_, index) => {
    const t = index / 15;
    const bulge = Math.sin(Math.PI * t);
    return at([cx + GLASS_R - 0.15 + bulge * 10.8, cy, GLASS_BASE_Z + GLASS_H - 6.5 - t * 17.5 + bulge * 0.8]);
  });
  out += S(k.cylinder(cx, cy, GLASS_R, GLASS_BASE_Z, 2.2, P, 48, 0.7), { tone: "hi", className: "glass-base" });
  out += `<g data-part="cup-liquid"></g>`;
  out += S(k.cylinder(cx, cy, GLASS_R, GLASS_BASE_Z, GLASS_H, P, 56, 1.0), { tone: "hi", className: "glass-shell", crease: "lo" });
  out += L(k.ring(cx, cy, GLASS_R, CUP_TOP_Z + 0.08, P, 56), { tone: "hi", className: "glass-rim" });
  out += L(k.ring(cx, cy, GLASS_R - 1.35, CUP_TOP_Z + 0.1, P, 52), { tone: "lo", className: "glass-rim-inner" });
  out += `<path class="glass-handle-shadow" d="${k.pathOf(handle)}"/><path class="glass-handle" d="${k.pathOf(handle)}"/>`;
  return out;
}

function group() {
  const [x, y] = GROUP;
  let out = "";
  out += `<g data-ana="spouts">`;
  out += S(k.cylinder(x + 0.6, y, 4.2, 72.2, 13, P, 28, 0.6), { tone: "hi", className: "chrome" });
  out += S(k.cylinder(x + 0.6, y, 2.4, 70, 4, P, 24, 0.5), { tone: "hi", className: "chrome" });
  out += `</g><g data-ana="basket">`;
  out += S(k.cylinder(x, y, 15.3, 76.0, 8.0, P, 44, 0.7), { tone: "hi", className: "basket-steel", crease: "lo" });
  out += L(k.ring(x, y, 15.35, 84.15, P, 44), { tone: "hi", className: "basket-rim" });
  out += `</g><g data-ana="puck">`;
  out += S(k.cylinder(x, y, 13.65, 77.2, 6.3, P, 40, 0.55), { tone: "mid", className: "coffee-puck", crease: "lo" });
  out += L(k.ring(x, y, 13.7, 83.55, P, 40), { tone: "lo" });
  out += `</g><g data-ana="shower">`;
  out += L(k.ring(x, y, 15.05, 84.9, P, 40), { tone: "hi", className: "shower-screen" });
  out += L(k.ring(x, y, 13.1, 84.94, P, 36), { tone: "lo", className: "shower-screen-inner" });
  const holes = Array.from({ length: 10 }, (_, index) => {
    const a = index / 10 * Math.PI * 2;
    return at([x + Math.cos(a) * 9.4, y + Math.sin(a) * 9.4, 84.98]);
  });
  out += k.dotsSvg(holes, { size: 0.42, tone: "lo" });
  out += `</g><g data-ana="group">`;
  out += S(k.cylinder(x, y, 19, 84.5, 14, P, 48, 1.1), { tone: "mid", className: "steel" });
  out += L(k.sideArc(x, y, 19, 90, P, 42), { tone: "lo" });
  out += L(k.knurl(x, y, 19, 86.5, 89.5, 48, P, 0.18), { tone: "faint" });
  out += `</g><g data-ana="portafilter">`;
  out += S(k.cylinder(x, y, 16.6, 90.2, 6.2, P, 42, 0.7), { tone: "hi", className: "chrome" });
  out += L(k.sideArc(x, y, 16.6, 94.1, P, 36), { tone: "lo" });
  const handleStart = at([x + 17.5, y, 93]);
  const handleEnd = at([x + 61, y, 93]);
  out += `<path class="porta-handle" d="M${handleStart[0].toFixed(2)} ${handleStart[1].toFixed(2)} L${handleEnd[0].toFixed(2)} ${handleEnd[1].toFixed(2)}"/>`;
  out += `<path class="porta-shine" d="M${(handleStart[0] + 4).toFixed(2)} ${(handleStart[1] - 1.8).toFixed(2)} L${(handleEnd[0] - 6).toFixed(2)} ${(handleEnd[1] - 1.8).toFixed(2)}"/>`;
  out += `<circle class="porta-cap" cx="${handleEnd[0].toFixed(2)}" cy="${handleEnd[1].toFixed(2)}" r="4.9"/>`;
  out += `<circle class="porta-cap-shine" cx="${(handleEnd[0] - 1.2).toFixed(2)}" cy="${(handleEnd[1] - 1.5).toFixed(2)}" r="1.2"/>`;
  out += `</g><g data-ana="group">`;
  out += S(k.cylinder(x, y, 21, 97.3, 7, P, 48, 0.8), { tone: "hi", className: "chrome" });
  out += L(k.knurl(x, y, 21, 99, 103, 52, P, 0.18), { tone: "lo" });
  out += S(k.cylinder(x, y, 20.4, 103, 19, P, 52, 1.4), { tone: "hi", className: "chrome" });
  out += L(k.sideArc(x, y, 20.4, 108, P, 44), { tone: "lo" });
  out += S(k.cylinder(x, y, 20.4, 114, 7, P, 52, 1.1), { tone: "mid", className: "chrome" });
  out += L(k.knurl(x, y, 20.4, 115.2, 119.4, 58, P, 0.22), { tone: "lo" });
  out += S(k.cylinder(x, y, 14.2, 120.8, 17, P, 40, 1.2), { tone: "hi", className: "chrome" });
  out += S(k.cylinder(x, y, 15.6, 137, 4.5, P, 40, 0.8), { tone: "mid", className: "chrome" });
  out += k.dotsSvg([at([x - 6, y - 5, 142]), at([x + 6, y - 5, 142]), at([x - 6, y + 5, 142]), at([x + 6, y + 5, 142])], { size: 0.6, tone: "mid" });
  out += S(k.cylinder(55, 8, 7.0, 141.5, 4.8, P, 30, 0.9), { tone: "hi", className: "brass" });
  out += L(k.sideArc(55, 8, 7.0, 143.1, P, 24), { tone: "lo" });
  out += L(k.sideArc(x, y, 20.4, 112.5, P, 30), { tone: "faint" });
  out += L(k.sideArc(x, y, 14.2, 130, P, 26), { tone: "faint" });
  out += `</g>`;
  return out;
}

const LEVER_PIVOT = at([55, 8, 146.3]);

function lever() {
  const [px, py] = LEVER_PIVOT;
  const ex = px + 56;
  const ey = py - 50;
  const d = `M${px.toFixed(2)} ${py.toFixed(2)} L${ex.toFixed(2)} ${ey.toFixed(2)}`;
  const seat = `<g class="lever-bracket" aria-hidden="true">
    <circle class="lever-seat" cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="11.6"/>
    <circle class="lever-seat-inner" cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="8.1"/>
  </g>`;
  return `${seat}<g data-part="brew-lever" class="brew-lever" transform="rotate(0 ${px.toFixed(2)} ${py.toFixed(2)})">
    <path class="lever-hit" d="${d}"/>
    <path class="lever-body-edge" d="${d}"/>
    <path class="lever-body" d="${d}"/>
    <path class="lever-shine" d="M${(px + 8).toFixed(2)} ${(py - 7.2).toFixed(2)} L${(ex - 10).toFixed(2)} ${(ey + 8.9).toFixed(2)}"/>
    <circle class="lever-grip" cx="${ex.toFixed(2)}" cy="${ey.toFixed(2)}" r="8.6"/>
    <circle class="lever-grip-ring" cx="${ex.toFixed(2)}" cy="${ey.toFixed(2)}" r="5.5"/>
    <circle class="lever-grip-shine" cx="${(ex - 2.2).toFixed(2)}" cy="${(ey - 2.6).toFixed(2)}" r="1.6"/>
    <circle class="lever-boss" cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="8.3"/>
    <circle class="lever-boss-ring" cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="5.6"/>
    <circle class="lever-axle" cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="2.75"/>
    <circle class="lever-axle-dot" cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="1.05"/>
  </g>`;
}

function steam() {
  const knob = [17, 68];
  let out = "";
  out += S(k.cylinder(knob[0], knob[1], 6.4, 111, 10, P, 32, 0.8), { tone: "mid", className: "brass" });
  out += L(k.knurl(knob[0], knob[1], 6.4, 112.5, 119.5, 28, P, 0.2), { tone: "lo" });
  out += S(k.cylinder(knob[0], knob[1], 3.2, 121, 3, P, 22), { tone: "hi" });
  out += L(k.lineOnTop([knob[0], knob[1]], [knob[0] + 6, knob[1]], 124.1, P), { tone: "hi" });
  const wand = [[20, 72, 114], [30, 82, 107], [43, 87, 86], [47, 86, 66], [50, 82, 58], [52, 78, 55]];
  const path = k.pathOf(wand.map(at));
  out += `<path class="steam-wand-shadow" d="${path}"/><path class="steam-wand" d="${path}"/>`;
  const tip = at([52, 78, 55]);
  out += `<circle class="steam-tip" cx="${tip[0].toFixed(2)}" cy="${tip[1].toFixed(2)}" r="3.1"/>`;
  return out;
}

const [cupX, cupY] = CUP;
const streamTop = [GROUP[0] + 0.6, GROUP[1], 70];
const LIQUID_CONFIG = {
  cx: cupX,
  cy: cupY,
  radius: GLASS_R - 2.2,
  baseZ: GLASS_BASE_Z + 1.25,
  maxHeight: GLASS_H - 2.4,
  maxMass: TARGET_YIELD,
  className: "coffee-liquid",
};
const LEVER_REST_ANGLE = Math.atan2(-50, 56);
const PUMP_BODY_POS = at([PUMP[0], PUMP[1], PUMP_Z + PUMP_H + 10]);
const OPV_BODY_POS = at([OPV[0], OPV[1], OPV_Z + 24]);
const PHYSICS_CONFIG = {
  gravity: { x: 0, y: 981 },
  hz: 120,
  pxPerMeter: 100,
  lever: { position: LEVER_PIVOT, restAngle: LEVER_REST_ANGLE, restAngleDeg: LEVER_REST_ANGLE * 180 / Math.PI, lowerLimit: 0, upperLimit: 36 * Math.PI / 180, bodyWidth: 75, bodyHeight: 10, bodyOffset: 37.5 },
  pump: { position: PUMP_BODY_POS, travel: 4.5, bodyWidth: 10, bodyHeight: 30 },
  opv: { position: OPV_BODY_POS, travel: 5.0, bodyWidth: 10, bodyHeight: 30 },
};
const BUBBLE_TOP = at([SIGHT[0], SIGHT[1], 112])[1];
const BUBBLE_BOTTOM = at([SIGHT[0], SIGHT[1], 61])[1];

const SVG = k.figureSvg({
  width: W,
  height: H,
  label:
    "一台半自动意式浓缩咖啡机的等轴测剖面图。透明水箱经蓝色冷水管接到带往复柱塞的振动泵；泵把水送过黄铜限压阀和铜色锅炉，视水玻璃里可见受热上升的气泡。热水沿暖色管进入冲煮头，压下滑铜冲煮杆后，9 bar 的热水穿过手柄粉碗里的18克咖啡粉饼，从双嘴流出，真正进入透明玻璃杯并让咖啡液面上升。前方面板有可读的0到15 bar压力表，红色OPV刻线标出9 bar限压点。",
  body: [
    `<g data-ana="env">${ledger()}${backWall()}${posts()}</g>`,
    `<g data-ana="tank">${tank()}</g>`,
    boiler(),
    pump(),
    opv(),
    threeWay(),
    plumbing(),
    `<g data-ana="env">${dripAndCup()}${panel()}${top()}</g>`,
    group(),
    `<g data-ana="gauge">${gauge()}<path data-part="needle" class="gauge-needle" d="${needlePaths[0]}"/></g>`,
    `<g data-ana="brewLever">${lever()}</g>`,
    `<g data-ana="env"><path data-part="coffee-stream" class="coffee-stream" d="" style="opacity:0"/></g>`,
  ].join(""),
});

const EXTRA_CSS = `
body.iso {
  --anatomy-blue:#2b7fa2;--anatomy-red:#b6522f;--anatomy-green:#2c9a66;
  --copper-fill:#d39a7b;--copper-0:#8f523c;--copper-1:#b47558;--copper-2:#c98f70;--copper-3:#dca98c;--copper-top:#efcbb1;
  --brass-fill:#c8a05a;--brass-0:#765b2d;--brass-1:#a18142;--brass-2:#b99750;--brass-3:#d3b06b;--brass-top:#f2d796;
  --coffee:#9e4f28;--coffee-light:#cc8a4c;--coffee-dark:#6b321c;--wood:#8a4f32;--wood-dark:#56301f;--wood-highlight:#c78962;
  --steel-0:#332f2b;--steel-1:#504a43;--steel-2:#70695f;--steel-3:#928a7e;--steel-top:#d8d4ca;
}
body.iso .iso-solid.copper .iso-fill{fill:var(--copper-fill)}
body.iso .iso-solid.copper .iso-shade[data-shade="0"]{fill:var(--copper-0)}
body.iso .iso-solid.copper .iso-shade[data-shade="1"]{fill:var(--copper-1)}
body.iso .iso-solid.copper .iso-shade[data-shade="2"]{fill:var(--copper-2)}
body.iso .iso-solid.copper .iso-shade[data-shade="3"]{fill:var(--copper-3)}
body.iso .iso-solid.copper .iso-top{fill:var(--copper-top)}
body.iso .iso-solid.brass .iso-fill{fill:var(--brass-fill)}
body.iso .iso-solid.brass .iso-shade[data-shade="0"]{fill:var(--brass-0)}
body.iso .iso-solid.brass .iso-shade[data-shade="1"]{fill:var(--brass-1)}
body.iso .iso-solid.brass .iso-shade[data-shade="2"]{fill:var(--brass-2)}
body.iso .iso-solid.brass .iso-shade[data-shade="3"]{fill:var(--brass-3)}
body.iso .iso-solid.brass .iso-top{fill:var(--brass-top)}
body.iso .iso-solid.heater .iso-fill{fill:#e7a374}
body.iso .iso-solid.heater .iso-shade{fill:#d86b43}
body.iso .iso-solid.heater .iso-top,body.iso .iso-solid.heater .iso-line{display:none}
body.iso .iso-solid.steel-dark .iso-fill{fill:var(--steel-1)}
body.iso .iso-solid.steel-dark .iso-shade{fill:var(--steel-1)}
body.iso .iso-solid.steel-dark .iso-top{fill:var(--steel-3)}
body.iso .iso-solid.water-body.iso-fill{fill:#c8e1e5}
body.iso .iso-solid.water-body.iso-shade{fill:#9dcbd5}
body.iso .iso-solid.water-body.iso-top{fill:#b4dce3}
body.iso .iso-solid.tank-glass .iso-fill{fill:rgba(192,224,231,.10)}
body.iso .iso-solid.tank-glass .iso-shade{fill:rgba(164,211,221,.14)}
body.iso .iso-solid.tank-glass .iso-top{fill:rgba(219,241,243,.20)}
body.iso .iso-solid.sight-glass .iso-fill{fill:#a8d8e1;fill-opacity:.8}
body.iso .iso-solid.sight-glass .iso-shade{fill:#72b7c8;fill-opacity:.86}
body.iso .iso-solid.sight-glass .iso-top{fill:#d4eef1}
body.iso .iso-solid.pump-shell .iso-fill{fill:#aab4b5}
body.iso .iso-solid.pump-shell .iso-shade[data-shade="0"]{fill:#6f7b7d}
body.iso .iso-solid.pump-shell .iso-shade[data-shade="1"]{fill:#859294}
body.iso .iso-solid.pump-shell .iso-shade[data-shade="2"]{fill:#9aa7a8}
body.iso .iso-solid.pump-shell .iso-shade[data-shade="3"]{fill:#b2bdbe}
body.iso .iso-solid.pump-shell .iso-top{fill:#dce4e2}
body.iso .iso-wire[data-flow-group] .iso-line[data-flow]{animation-play-state:paused;opacity:.46}
body.iso .iso-wire[data-flowing="on"] .iso-line[data-flow]{animation-play-state:running;opacity:1}
body.iso .iso-wire .iso-line{stroke-width:1.65}
body.iso [data-pipe="wire"] .iso-line{stroke-width:.8}
body.iso .gauge-bezel{fill:#564c40;stroke:var(--anatomy-hi);stroke-width:.8}
body.iso .gauge-face{fill:#f7f2e8;stroke:var(--anatomy-mid);stroke-width:.55}
body.iso .gauge-needle{fill:none;stroke:#a74428;stroke-width:1.9;stroke-linecap:round}
body.iso .gauge-hub{fill:#3f3831;stroke:#f7f2e8;stroke-width:.65}
body.iso .gauge-number{fill:#5f5548;font:600 5.4px var(--anatomy-mono);letter-spacing:-.02em;pointer-events:none}
body.iso .gauge-number--limit{fill:#a74428}
body.iso .gauge-unit{fill:#5b5043;font:600 4.8px var(--anatomy-mono);letter-spacing:.05em}
body.iso .gauge-limit-tick{stroke-width:1.7}
body.iso .iso-solid.coffee-liquid .iso-fill{fill:#9f4f28}
body.iso .iso-solid.coffee-liquid .iso-shade[data-shade="0"]{fill:#6d321c}
body.iso .iso-solid.coffee-liquid .iso-shade[data-shade="1"]{fill:#844022}
body.iso .iso-solid.coffee-liquid .iso-shade[data-shade="2"]{fill:#9a4c28}
body.iso .iso-solid.coffee-liquid .iso-shade[data-shade="3"]{fill:#b36036}
body.iso .iso-solid.coffee-liquid .iso-top{fill:#d69a5d;stroke:#9b5a35;stroke-width:.45}
body.iso .iso-solid.glass-shell .iso-fill{fill:rgba(174,217,225,.12)}
body.iso .iso-solid.glass-shell .iso-shade{fill:rgba(146,202,214,.12)}
body.iso .iso-solid.glass-shell .iso-top{fill:rgba(224,242,244,.16)}
body.iso .iso-solid.glass-base .iso-fill{fill:rgba(171,215,223,.24)}
body.iso .iso-solid.glass-base .iso-shade{fill:rgba(135,192,205,.23)}
body.iso .iso-solid.glass-base .iso-top{fill:rgba(205,235,239,.29)}
body.iso .glass-shell .iso-edge,body.iso .glass-base .iso-edge,body.iso .glass-shell .iso-crease{stroke:#79989f;stroke-width:.75}
body.iso .glass-rim{stroke:#6e929b;stroke-width:1.15}
body.iso .glass-rim-inner{stroke:#a7c9ce;stroke-width:.6}
body.iso .glass-handle-shadow{fill:none;stroke:rgba(109,157,168,.38);stroke-width:5.6;stroke-linecap:round}
body.iso .glass-handle{fill:none;stroke:rgba(157,205,213,.92);stroke-width:3.1;stroke-linecap:round}
body.iso .heat-bubble{fill:#e8fbff;stroke:#63a9bc;stroke-width:.39}
body.iso .led-ring{fill:#342e29;stroke:var(--anatomy-mid);stroke-width:.65}
body.iso .led{stroke-width:.7}
body.iso .pump-led{fill:#2c9a66;stroke:#1a6142;opacity:.22}
body.iso .heater-led{fill:#e56b3d;stroke:#963d21;opacity:.25}
body.iso .face-plate{fill:#26211d;stroke:#776b60;stroke-width:.65}
body.iso .rocker{fill:#d9d3c7;stroke:#70675a;stroke-width:.65}
body.iso .brew-lever{cursor:pointer}
body.iso .brew-lever:focus{outline:none}
body.iso .lever-hit{fill:none;stroke:transparent;stroke-width:24;pointer-events:stroke}
body.iso .lever-seat{fill:#3d342d;stroke:#b39257;stroke-width:1.2}
body.iso .lever-seat-inner{fill:#c29a5c;stroke:#493522;stroke-width:.9}
body.iso .lever-body-edge{fill:none;stroke:#4d2e20;stroke-width:11.6;stroke-linecap:round}
body.iso .lever-body{fill:none;stroke:#a8643d;stroke-width:8.4;stroke-linecap:round}
body.iso .lever-shine{fill:none;stroke:#f4d6b5;stroke-width:1.55;stroke-linecap:round;opacity:.92}
body.iso .lever-grip{fill:#4b2d21;stroke:#e7b68a;stroke-width:1.25}
body.iso .lever-grip-ring{fill:none;stroke:#c88a5d;stroke-width:.9}
body.iso .lever-grip-shine{fill:#efc7a1}
body.iso .lever-boss{fill:#c89a55;stroke:#5a4125;stroke-width:1.2}
body.iso .lever-boss-ring{fill:none;stroke:#f6e2b4;stroke-width:.9;opacity:.8}
body.iso .lever-axle{fill:#4d3828;stroke:#f6dba4;stroke-width:.9}
body.iso .lever-axle-dot{fill:#ffe7aa}
body.iso .porta-handle{fill:none;stroke:var(--wood-dark);stroke-width:10.5;stroke-linecap:round}
body.iso .porta-shine{fill:none;stroke:var(--wood-highlight);stroke-width:1.6;stroke-linecap:round;opacity:.8}
body.iso .porta-cap{fill:var(--wood-dark);stroke:var(--wood-highlight);stroke-width:1.1}
body.iso .porta-cap-shine{fill:var(--wood-highlight);opacity:.85}
body.iso .coffee-stream{fill:none;stroke:var(--coffee);stroke-width:2.15;stroke-linecap:round;transition:opacity .12s linear}
body .coffee-console{width:min(880px,100%);margin:24px auto 0;border-top:1px solid var(--anatomy-lo);padding-top:20px}
.coffee-summary{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1px;background:var(--anatomy-faint);border:1px solid var(--anatomy-faint);border-radius:8px;overflow:hidden}
.coffee-reading{background:var(--anatomy-card);padding:12px 13px 11px;min-width:0}
.coffee-reading span{display:block;font-size:10px;letter-spacing:.11em;color:var(--anatomy-muted);text-transform:uppercase;white-space:nowrap}
.coffee-reading strong{display:block;margin-top:5px;color:var(--anatomy-strong);font:600 18px/1.2 var(--anatomy-mono);letter-spacing:-.03em;white-space:nowrap}
.coffee-reading small{display:block;margin-top:4px;color:var(--anatomy-muted);font-size:10px;white-space:nowrap}
.coffee-controls{display:flex;gap:12px;align-items:center;margin-top:14px;flex-wrap:wrap}
.coffee-controls button{appearance:none;border:1px solid var(--anatomy-lo);border-radius:7px;background:var(--anatomy-card);color:var(--anatomy-strong);font:600 13px/1.4 inherit;padding:9px 14px;cursor:pointer;transition:border-color .16s,background .16s,transform .1s}
.coffee-controls button:hover:not(:disabled){border-color:var(--anatomy-hi);background:var(--anatomy-paper)}
.coffee-controls button:active:not(:disabled){transform:translateY(1px)}
.coffee-controls button:focus-visible,.coffee-grind input:focus-visible,.iso-stage:focus-visible{outline:2px solid var(--anatomy-blue);outline-offset:3px}
.coffee-controls button:disabled{opacity:.45;cursor:default}
#brew{min-width:196px;color:#fff7ef;background:#8e4b2b;border-color:#6e3920}
#brew:hover:not(:disabled){background:#7d3f23;border-color:#4c2919}
#brew[data-phase="brewing"],#brew[data-phase="brewing"]:hover:not(:disabled){background:#3f4b56;border-color:#2d363e}
.coffee-grind{display:flex;align-items:center;gap:9px;margin-left:4px;color:var(--anatomy-muted);font-size:12px}
.coffee-grind input{width:150px;accent-color:#a4522d;cursor:pointer}
.coffee-grind input:disabled{opacity:.45;cursor:default}
.coffee-grind output{color:var(--anatomy-strong);min-width:48px;font-weight:600}
.coffee-verdict{display:flex;align-items:flex-start;gap:9px;margin:13px 2px 0;color:var(--anatomy-text);font-size:12.5px;line-height:1.65;min-height:22px}
.coffee-verdict::before{content:"";width:6px;height:6px;border-radius:50%;background:#a4522d;flex:none;margin-top:7px}
.coffee-verdict[data-tone="good"]::before{background:#2c9a66}
.coffee-verdict[data-tone="warn"]::before{background:#c98a22}
.coffee-formula{margin:9px 2px 0;color:var(--anatomy-muted);font:11px/1.65 var(--anatomy-mono);letter-spacing:.01em}
/* Mechanical-anatomy focus: tag groups fade, the hovered assembly and its connected links stay readable. */
[data-ana]{cursor:pointer;transition:opacity .22s ease,filter .22s ease,transform .34s cubic-bezier(.2,.72,.22,1)}
[data-ana="env"]{cursor:default}
.ana-isolating [data-ana]:not(.ana-active):not(.ana-related){opacity:.12!important;filter:saturate(.28) contrast(.68) brightness(1.06)}
.ana-isolating [data-ana].ana-active{opacity:1!important;filter:brightness(1.06) saturate(1.1) drop-shadow(0 0 4px rgba(241,164,69,.72))}
.ana-isolating [data-ana].ana-related{opacity:.88!important;filter:saturate(1.08) brightness(1.02)}
.ana-exploding [data-ana="env"]{opacity:.13!important;filter:saturate(.35) contrast(.75)}
.ana-exploding [data-ana^="pipe-"]{opacity:.28!important}
.ana-exploding [data-ana="returnLine"]{opacity:.78!important}
.sensor-tip{fill:#f4a35d;stroke:#6f3e1e;stroke-width:.9}
.sensor-wire{fill:none;stroke:#9c4d30;stroke-width:1.35;stroke-linecap:round}
body.iso .iso-solid.coffee-puck .iso-fill{fill:#9f5f39}
body.iso .iso-solid.coffee-puck .iso-shade[data-shade="0"]{fill:#6f3b23}
body.iso .iso-solid.coffee-puck .iso-shade[data-shade="1"]{fill:#7e4629}
body.iso .iso-solid.coffee-puck .iso-shade[data-shade="2"]{fill:#925432}
body.iso .iso-solid.coffee-puck .iso-shade[data-shade="3"]{fill:#a6663d}
body.iso .iso-solid.coffee-puck .iso-top{fill:#ba8355}
body.iso .iso-solid.basket-steel .iso-fill{fill:#8796a1}
body.iso .iso-solid.basket-steel .iso-shade{fill:#657480}
body.iso .iso-solid.basket-steel .iso-top{fill:#b1bdc4}
body.iso .iso-solid.solenoid-coil .iso-fill{fill:#3d4b56}
body.iso .iso-solid.solenoid-coil .iso-shade{fill:#2b3741}
body.iso .iso-solid.solenoid-coil .iso-top{fill:#687a87}
.coil-band .iso-line,.shower-screen .iso-line,.basket-rim .iso-line{stroke:#eef3f5;stroke-width:1.25}
.shower-screen-inner .iso-line{stroke:#9aaab5}
@media (max-width:680px){.coffee-summary{grid-template-columns:repeat(3,minmax(0,1fr))}.coffee-reading strong{font-size:16px}.coffee-grind{margin-left:0;flex-basis:100%}.coffee-grind input{flex:1;width:auto}.coffee-formula{font-size:10px}}
@media (max-width:560px){body.iso .iso-plate{padding:48px 8px 70px}.coffee-summary{grid-template-columns:repeat(2,minmax(0,1fr))}.coffee-reading:last-child:nth-child(odd){grid-column:1/-1}}
`;

const live = `
${PLANCK_JS}
${PHYSICS_JS}
${LIQUID_JS}
${readFileSync(join(HERE, "model.mjs"), "utf8").replace(/^export /gm, "")}
const P = ${JSON.stringify(P)};
const NEEDLE = ${JSON.stringify(needlePaths)};
const PIVOT = ${JSON.stringify(LEVER_PIVOT)};
const LIQUID = ${JSON.stringify(LIQUID_CONFIG)};
const PHYS = ${JSON.stringify(PHYSICS_CONFIG)};
const SPOUT = ${JSON.stringify(streamTop)};
const CUP_CENTER = ${JSON.stringify([cupX, cupY])};
const Z_UNIT = ${k.screenRise(1, P)};
const BUBBLE = { top: ${BUBBLE_TOP}, bottom: ${BUBBLE_BOTTOM} };
const clamp = (value, lo, hi) => Math.min(hi, Math.max(lo, value));
const RAD = Math.PI / 180;
const CAM = { sinA: Math.sin(P.azimuth * RAD), cosA: Math.cos(P.azimuth * RAD), sinE: Math.sin(P.elevation * RAD), cosE: Math.cos(P.elevation * RAD), k: P.scale * Math.sqrt(1.6), ox: P.origin[0], oy: P.origin[1] };
const project = ([x, y, z]) => [CAM.ox + (x * CAM.sinA - y * CAM.cosA) * CAM.k, CAM.oy + ((x * CAM.cosA + y * CAM.sinA) * CAM.sinE - z * CAM.cosE) * CAM.k];
const physics = createPhysicsLayer(globalThis.planck, { gravity: PHYS.gravity, hz: PHYS.hz, pxPerMeter: PHYS.pxPerMeter });
physics.addBody("group-head", { type: "static", position: PHYS.lever.position, shape: { type: "circle", radius: 12 } });
physics.addBody("brew-lever", { position: PHYS.lever.position, angle: PHYS.lever.restAngle, shape: { type: "box", width: PHYS.lever.bodyWidth, height: PHYS.lever.bodyHeight, offset: { x: PHYS.lever.bodyOffset, y: 0 } }, density: 1, angularDamping: 0.25 });
physics.addRevolute("lever-hinge", { a: "group-head", b: "brew-lever", anchor: PHYS.lever.position, enableLimit: true, lowerAngle: PHYS.lever.lowerLimit, upperAngle: PHYS.lever.upperLimit, enableMotor: true, motorSpeed: 0, maxMotorTorque: 500 });
physics.addBody("pump", { type: "static", position: PHYS.pump.position, shape: { type: "circle", radius: 8 } });
physics.addBody("pump-plunger", { position: PHYS.pump.position, shape: { type: "box", width: PHYS.pump.bodyWidth, height: PHYS.pump.bodyHeight }, density: 1, angularDamping: 0.3 });
physics.addPrismatic("pump-guide", { a: "pump", b: "pump-plunger", anchor: PHYS.pump.position, axis: [0, -1], enableLimit: true, lowerTranslation: 0, upperTranslation: PHYS.pump.travel, enableMotor: true, motorSpeed: 0, maxMotorForce: 5000 });
physics.addBody("opv", { type: "static", position: PHYS.opv.position, shape: { type: "circle", radius: 8 } });
physics.addBody("opv-plunger", { position: PHYS.opv.position, shape: { type: "box", width: PHYS.opv.bodyWidth, height: PHYS.opv.bodyHeight }, density: 1, angularDamping: 0.4 });
physics.addPrismatic("opv-guide", { a: "opv", b: "opv-plunger", anchor: PHYS.opv.position, axis: [0, -1], enableLimit: true, lowerTranslation: 0, upperTranslation: PHYS.opv.travel, enableMotor: false });
const stage = document.querySelector(".iso-stage");
const root = document.querySelector(".iso");
const leverGroup = root.querySelector('[data-part="brew-lever"]');
const needle = root.querySelector('[data-part="needle"]');
const stream = root.querySelector('[data-part="coffee-stream"]');
const liquidGroup = root.querySelector('[data-part="cup-liquid"]');
const pumpPlunger = root.querySelector('[data-part="pump-plunger"]');
const opvPlunger = root.querySelector('[data-part="opv-plunger"]');
const bubbles = Array.from(root.querySelectorAll("[data-bubble]"));
const pumpLed = root.querySelector(".pump-led");
const heaterLed = root.querySelector(".heater-led");
const heaterBand = Array.from(root.querySelectorAll(".iso-solid.heater"));
const flowGroups = new Map();
for (const node of root.querySelectorAll(".iso-wire .iso-line[data-flow]")) {
  const group = node.closest(".iso-wire");
  group.setAttribute("data-flowing", "off");
  const holder = node.closest("[data-pipe]");
  const kind = holder ? holder.getAttribute("data-pipe") : "other";
  if (!flowGroups.has(kind)) flowGroups.set(kind, []);
  flowGroups.get(kind).push(group);
}
const el = {
  brew: document.getElementById("brew"),
  reset: document.getElementById("reset"),
  grind: document.getElementById("grind"),
  grindOut: document.getElementById("grindOut"),
  pressure: document.getElementById("pressure"),
  pressureSub: document.getElementById("pressureSub"),
  flow: document.getElementById("flow"),
  yield: document.getElementById("yield"),
  time: document.getElementById("time"),
  temp: document.getElementById("temp"),
  resistance: document.getElementById("resistance"),
  verdict: document.getElementById("verdict"),
  readout: document.querySelector("[data-readout]"),
};
const still = matchMedia("(prefers-reduced-motion: reduce)");
let state = { phase: "idle", grind: 0, time: 0, yield: 0, pressure: 0, temp: TARGET.temp, flow: 0, lever: 0, stop: "", resistance: 1 };
let last = 0, frame = 0, visible = true, clock = 0, motionClock = 0, physicsClock = 0, lastLiquidKey = "";
const setText = (node, text) => { if (node && node.textContent !== text) node.textContent = text; };
const flowGroupsOn = (kind, on) => {
  for (const group of flowGroups.get(kind) || []) group.setAttribute("data-flowing", on ? "on" : "off");
};
physics.setBeforeStep((dt) => {
  const leverJoint = physics.getJointState("lever-hinge");
  const leverTarget = state.phase === "brewing" ? PHYS.lever.upperLimit : PHYS.lever.lowerLimit;
  const leverError = leverTarget - leverJoint.angle;
  const leverSpeed = Math.abs(leverError) < 0.00001 ? 0 : clamp(leverError * 15, -5, 5);
  physics.setMotor("lever-hinge", { speed: leverSpeed, enabled: true, maxTorque: 500 });
  if (state.phase === "brewing" && state.pressure > 0.05) {
    physicsClock += dt;
    const speed = Math.cos(physicsClock * 2 * Math.PI * 6) >= 0 ? 55 : -55;
    physics.setMotor("pump-guide", { speed, enabled: true, maxForce: 5000 });
  } else {
    const pumpClosing = physics.getJointState("pump-guide").translation > 0.16;
    physics.setMotor("pump-guide", { speed: pumpClosing ? -30 : 0, enabled: true, maxForce: 5000 });
  }
  const valve = physics.getJointState("opv-guide");
  const spring = 15 * valve.translation + 1.4 * valve.speed;
  const lift = Math.max(0, state.pressure - 8.2) / 0.8 * 120;
  physics.applyForce("opv-plunger", { x: 0, y: spring - lift });
});
function resetState(keepGrind = true) {
  const grind = keepGrind ? state.grind : 0;
  state = createState(grind);
  last = 0;
  render();
  run();
}
function startBrew() {
  if (state.phase === "brewing") return;
  state.phase = "brewing";
  state.time = 0;
  state.yield = 0;
  state.pressure = 0;
  state.flow = 0;
  state.stop = "";
  state.temp = TARGET.temp;
  state.resistance = resistanceFactor(state.grind);
  el.grind.disabled = true;
  last = 0;
  render();
  run();
}
function stopBrew(reason) {
  if (state.phase !== "brewing") return;
  state.phase = "done";
  state.stop = reason;
  state.flow = 0;
  el.grind.disabled = false;
  render();
  run();
}
function toggleBrew() {
  if (state.phase === "brewing") stopBrew("manual");
  else startBrew();
}
function setGrind(value) {
  if (state.phase === "brewing") return;
  const next = clamp(Math.round(Number(value)), -2, 2);
  state.grind = next;
  state.phase = "idle";
  state.time = 0;
  state.yield = 0;
  state.pressure = 0;
  state.flow = 0;
  state.stop = "";
  state.resistance = resistanceFactor(next);
  el.grind.value = String(next);
  render();
  run();
}
function verdictText() {
  return verdictFor(state);
}
function render() {
  const brewing = state.phase === "brewing";
  const pressure = clamp(state.pressure, 0, 15);
  needle.setAttribute("d", NEEDLE[Math.round(pressure * 10)] || NEEDLE[0]);
  const angle = clamp(physics.getJointState("lever-hinge").angleDeg, 0, PHYS.lever.upperLimit * 180 / Math.PI).toFixed(2);
  leverGroup.setAttribute("transform", "rotate(" + angle + " " + PIVOT[0].toFixed(2) + " " + PIVOT[1].toFixed(2) + ")");
  const fillHeight = liquidHeight(state.yield, TARGET.yield, LIQUID.maxHeight);
  const liquidKey = fillHeight.toFixed(3);
  if (liquidKey !== lastLiquidKey) {
    liquidGroup.innerHTML = liquidCylinder({ ...LIQUID, height: fillHeight, projection: P });
    lastLiquidKey = liquidKey;
  }
  const liquidSurfaceZ = LIQUID.baseZ + fillHeight;
  const streamShare = brewing ? clamp(state.flow / FLOW_PLATEAU, 0, 1.8) : 0;
  stream.style.opacity = brewing && state.flow > 0.02 ? String(clamp(0.25 + streamShare * 0.55, 0, 1)) : "0";
  stream.style.strokeWidth = String(1.4 + Math.min(1.2, streamShare * 0.65));
  if (brewing && state.flow > 0.02) {
    let d = "";
    for (const dy of [-2.6, 2.6]) {
      const top = project([SPOUT[0], SPOUT[1] + dy, SPOUT[2]]);
      const bottom = project([CUP_CENTER[0], CUP_CENTER[1] + dy, liquidSurfaceZ + 0.35]);
      d += "M" + top[0].toFixed(2) + " " + top[1].toFixed(2) + " L" + bottom[0].toFixed(2) + " " + bottom[1].toFixed(2) + " ";
    }
    stream.setAttribute("d", d.trim());
  }
  const pumping = brewing && state.pressure > 0.05;
  const pumpPose = physics.getPose("pump-plunger");
  const pumpDx = clamp(pumpPose.position.x - PHYS.pump.position[0], -0.05, 0.05);
  const pumpDy = clamp(pumpPose.position.y - PHYS.pump.position[1], -PHYS.pump.travel, 0);
  pumpPlunger.setAttribute("transform", "translate(" + pumpDx.toFixed(2) + " " + pumpDy.toFixed(2) + ")");
  const opvPose = physics.getPose("opv-plunger");
  const valveLift = clamp(physics.getJointState("opv-guide").translation, 0, PHYS.opv.travel);
  const opvOpen = clamp(valveLift / PHYS.opv.travel, 0, 1);
  const opvDx = clamp(opvPose.position.x - PHYS.opv.position[0], -0.05, 0.05);
  const opvDy = clamp(opvPose.position.y - PHYS.opv.position[1], -PHYS.opv.travel, 0);
  opvPlunger.setAttribute("transform", "translate(" + opvDx.toFixed(2) + " " + opvDy.toFixed(2) + ")");
  const heatLevel = brewing ? 1 : 0.42;
  for (let index = 0; index < bubbles.length; index++) {
    const phase = (motionClock * (brewing ? 0.62 : 0.28) + index / bubbles.length) % 1;
    const node = bubbles[index];
    node.setAttribute("cy", (BUBBLE.bottom + (BUBBLE.top - BUBBLE.bottom) * phase).toFixed(2));
    node.setAttribute("opacity", (Math.max(0, Math.sin(Math.PI * phase)) * heatLevel).toFixed(2));
    node.setAttribute("r", (0.85 + (index % 3) * 0.28 + phase * 0.55).toFixed(2));
  }
  pumpLed.style.opacity = brewing ? "1" : (state.pressure > 0.15 ? ".5" : ".20");
  const heat = state.phase === "idle" ? 0.16 : clamp(0.34 + (brewing ? 0.52 : 0), 0.25, 1);
  heaterLed.style.opacity = String(heat);
  for (const band of heaterBand) band.style.opacity = String(clamp(0.42 + heat * 0.55, 0.3, 1));
  flowGroupsOn("cold", pumping);
  flowGroupsOn("pressure", pumping);
  flowGroupsOn("hot", pumping && state.pressure > 1);
  flowGroupsOn("opv", brewing && opvOpen > 0.1);
  flowGroupsOn("brew", pumping && state.time > 0.04);
  const avg = state.time > 0 ? state.yield / state.time : 0;
  setText(el.pressure, state.pressure.toFixed(1) + " bar");
  setText(el.pressureSub, opvOpen > 0.1 ? "限压阀开启 · 回水至水箱" : (brewing ? "正在建压 · 限压 9 bar" : "泵标称峰值 15 bar"));
  setText(el.flow, (brewing ? state.flow : 0).toFixed(2) + " g/s");
  setText(el.yield, state.yield.toFixed(1) + " g");
  setText(el.time, state.time.toFixed(1) + " s");
  setText(el.temp, state.temp.toFixed(1) + " °C");
  setText(el.resistance, Math.round(state.resistance * 100) + "%");
  setText(el.grindOut, grindName(state.grind));
  setText(el.brew, brewing ? "抬起冲煮杆 · 停止" : "压下冲煮杆 · 开始萃取");
  el.brew.dataset.phase = state.phase;
  el.grind.disabled = brewing;
  const verdict = verdictText();
  setText(el.verdict, verdict);
  el.verdict.dataset.tone = state.phase === "done" && state.stop === "target" ? (state.time >= 25 && state.time <= 30 ? "good" : "warn") : "";
  const readout = state.phase === "idle"
    ? "就绪 · 9.0 bar 限压 · 93.0 °C"
    : state.phase === "brewing"
      ? "萃取中 · " + state.pressure.toFixed(1) + " bar · " + state.yield.toFixed(1) + " g · " + state.time.toFixed(1) + " s"
      : (state.stop === "target" ? "达到 36 g · " : "提前停止 · ") + state.yield.toFixed(1) + " g · " + state.time.toFixed(1) + " s · 均流 " + avg.toFixed(2) + " g/s";
  setText(el.readout, readout);
  stage.setAttribute("aria-valuetext", readout + "。" + verdict);
  stage.dataset.phase = state.phase;
  stage.dataset.flow = brewing ? "on" : "off";
}
function step(dt) {
  motionClock += dt;
  state = advanceModel(state, dt);
  if (state.phase !== "brewing") el.grind.disabled = false;
  physics.advance(dt);
}
function physicsAtRest() {
  const lever = physics.getJointState("lever-hinge");
  const pump = physics.getJointState("pump-guide");
  const valve = physics.getJointState("opv-guide");
  return Math.abs(lever.angleDeg) < 0.35 && Math.abs(pump.translation) < 0.12 && Math.abs(valve.translation) < 0.12;
}
function settled() {
  return isSettled(state) && physicsAtRest();
}
function tick(now) {
  if (!visible) { frame = 0; last = 0; return; }
  const dt = last ? Math.min((now - last) / 1000, 1 / 4) : 1 / 60;
  last = now;
  clock += dt;
  step(dt);
  render();
  if (!settled()) frame = requestAnimationFrame(tick);
  else { frame = 0; last = 0; }
}
function run() {
  if (!visible || frame) return;
  last = 0;
  frame = requestAnimationFrame(tick);
}
new IntersectionObserver(entries => {
  visible = entries[entries.length - 1].isIntersecting;
  if (visible) run();
  else { if (frame) cancelAnimationFrame(frame); frame = 0; last = 0; }
}, { rootMargin: "120px 0px" }).observe(stage);
el.brew.addEventListener("click", toggleBrew);
el.reset.addEventListener("click", () => resetState(true));
el.grind.addEventListener("input", event => setGrind(event.target.value));
leverGroup.addEventListener("click", event => { event.stopPropagation(); toggleBrew(); });
leverGroup.setAttribute("tabindex", "0");
leverGroup.setAttribute("role", "button");
leverGroup.setAttribute("aria-label", "冲煮杆：按下开始萃取，抬起停止");
leverGroup.addEventListener("keydown", event => {
  if (event.key === " " || event.key === "Enter") { event.preventDefault(); event.stopPropagation(); toggleBrew(); }
});
stage.addEventListener("keydown", event => {
  if (event.target !== stage) return;
  if (event.key === " " || event.key === "Enter") { event.preventDefault(); toggleBrew(); }
  else if (event.key === "ArrowLeft" || event.key === "ArrowDown") { event.preventDefault(); setGrind(state.grind - 1); }
  else if (event.key === "ArrowRight" || event.key === "ArrowUp") { event.preventDefault(); setGrind(state.grind + 1); }
  else if (event.key === "r" || event.key === "R") { event.preventDefault(); resetState(true); }
});
render();
run();
window.__espresso = {
  snapshot: () => ({ ...state, physics: window.__espresso.physicsState() }),
  physicsState() {
    return {
      leverAngleDeg: physics.getJointState("lever-hinge").angleDeg,
      leverAnchorErrorPx: physics.getAnchorError("lever-hinge"),
      pumpLiftPx: physics.getJointState("pump-guide").translation,
      opvLiftPx: physics.getJointState("opv-guide").translation,
      liquidFillHeightPx: liquidHeight(state.yield, TARGET.yield, LIQUID.maxHeight),
    };
  },
  advance(seconds) {
    let left = Math.max(0, Number(seconds) || 0);
    while (left > 1e-9) {
      const dt = Math.min(1 / 120, left);
      step(dt);
      left -= dt;
    }
    last = 0;
    render();
    return window.__espresso.snapshot();
  },
};
`;

const readout = "就绪 · 9.0 bar 限压 · 93.0 °C";
const body = k.plateHtml({
  fig: "Fig 1",
  title: "ESPRESSO · PRESSURE & PUCK",
  hint: "点冲煮杆 · 拖动研磨 · 空格 / 方向键",
  readout,
  keys: [
    { mark: "lit", label: "铜色锅炉：把水加热到约 93 °C" },
    { mark: "raised", label: "振动泵、限压阀与冲煮头：建立并限制压力" },
    { mark: "dotted", label: "蓝色冷水 / 回水 · 暖色热水 · 棕色咖啡液" },
    { mark: "red", label: "压力表满量程 15 bar；红色弧线标出 9 bar 限压点" },
  ],
  caption:
    "18 g 咖啡粉在粉碗里压成粉饼。振动泵把水送往锅炉，限压阀把冲煮压力限制在约 9 bar；93 °C 的热水穿过粉饼，咖啡从双嘴流入杯中。粉磨得越细，粉饼阻力越大，在相近压力下流量越小、达到 36 g 的时间越长。目标是 25–30 s；默认参数下约 27 s，平均流量约 1.33 g/s。抬杆即停止，控制器把余压泄掉；数值为按参数计算的演示模型，不是某台机器的实测曲线。",
  body: `<div class="iso-stage" tabindex="0" role="group" aria-label="交互式等轴测意式咖啡机：点击冲煮杆或按空格开始和停止萃取，左右方向键调整研磨粗细，R 复位。按下方向键或拖动下方研磨滑块，再压下冲煮杆。" aria-valuetext="${readout}">${SVG}</div>
<section class="coffee-console" aria-label="咖啡机交互读数">
  <div class="coffee-summary">
    <div class="coffee-reading"><span>泵压 / pressure</span><strong id="pressure">0.0 bar</strong><small id="pressureSub">泵标称峰值 15 bar</small></div>
    <div class="coffee-reading"><span>粉饼流速 / flow</span><strong id="flow">0.00 g/s</strong><small>瞬时；平均目标 1.33 g/s</small></div>
    <div class="coffee-reading"><span>杯中 / yield</span><strong id="yield">0.0 g</strong><small>目标 36 g · 粉量 18 g</small></div>
    <div class="coffee-reading"><span>时间 / time</span><strong id="time">0.0 s</strong><small>目标窗 25–30 s</small></div>
    <div class="coffee-reading"><span>水温 / temp</span><strong id="temp">93.0 °C</strong><small>锅炉目标 93 °C</small></div>
  </div>
  <div class="coffee-controls">
    <button id="brew" type="button" data-phase="idle">压下冲煮杆 · 开始萃取</button>
    <label class="coffee-grind" for="grind">研磨 <span>粗</span><input id="grind" type="range" min="-2" max="2" step="1" value="0"><span>细</span><output id="grindOut" for="grind">标准</output></label>
    <button id="reset" type="button">复位</button>
    <span class="coffee-reading" style="padding:0;background:transparent;border:0;margin-left:auto;min-width:104px"><span style="display:block;font-size:10px;letter-spacing:.11em;color:var(--anatomy-muted)">粉饼阻力 / REL. RESISTANCE</span><strong id="resistance" style="display:block;margin-top:4px;font:600 16px/1.2 var(--anatomy-mono);color:var(--anatomy-strong)">100%</strong></span>
  </div>
  <p class="coffee-verdict" id="verdict" role="status" data-tone="">就绪 · 18 g 咖啡粉压成粉饼 · 目标 36 g，约 27 s</p>
  <p class="coffee-formula">Q ∝ ΔP / R　·　9 bar = 0.9 MPa　·　18 g → 36 g　·　Q̄ ≈ 36 g / 27 s = 1.33 g/s</p>
</section>`,
});

const html = k.pageHtml({ title: "Espresso machine · mechanical anatomy", theme: "light", body, script: kitScript() + live, width: 920 }).replace("</head>", `<style>${EXTRA_CSS}</style></head>`);
writeFileSync(join(HERE, "espresso-anatomy.html"), html);
console.log("wrote espresso-anatomy.html", Buffer.byteLength(html), "bytes");
