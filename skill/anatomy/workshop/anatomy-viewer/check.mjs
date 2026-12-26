#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { mkdtempSync, cpSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DRIVE = resolve(HERE, "../../scripts/drive.mjs");
const args = process.argv.slice(2);
const targetArg = args.find(arg => !arg.startsWith("--"));
if (!targetArg) { console.error("Usage: node check.mjs <built.html> [--width 1400] [--height 950] [--shots <dir>] [--report <file.json>]"); process.exit(1); }
const valueOf = (flag, fallback) => { const i = args.indexOf(flag); return i >= 0 && args[i + 1] ? args[i + 1] : fallback; };
const width = Number(valueOf("--width", "1400")), height = Number(valueOf("--height", "950"));
const target = resolve(targetArg);
if (!existsSync(target)) throw new Error(`viewer html not found: ${target}`);
const reportPath = valueOf("--report", null);
const shotDir = valueOf("--shots", null);
if (shotDir) mkdirSync(resolve(shotDir), { recursive: true });
const temp = mkdtempSync(join(tmpdir(), "anatomy-viewer-check-"));
const copy = join(temp, "index.html");
cpSync(target, copy);
let passed = 0, failed = 0;
const checks = [];
function check(name, condition, details) {
  const ok = Boolean(condition);
  if (ok) passed++; else failed++;
  checks.push({ name, ok, details });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${details === undefined ? "" : ` — ${typeof details === "string" ? details : JSON.stringify(details)}`}`);
}
function drive(actions, opts = {}) {
  const actionFile = join(temp, `actions-${checks.length}-${Date.now()}.json`);
  writeFileSync(actionFile, JSON.stringify(actions, null, 2));
  const out = execFileSync(process.execPath, [DRIVE, opts.file || copy, "--actions", actionFile, "--width", String(opts.width || width), "--height", String(opts.height || height), "--scale", "1"], { encoding: "utf8", maxBuffer: 24 * 1024 * 1024, env: process.env });
  return out;
}
function evalResult(output) {
  const lines = output.split(/\r?\n/);
  for (let i = lines.length - 1; i >= 0; i--) {
    if (!lines[i].startsWith("eval: ")) continue;
    try { return JSON.parse(JSON.parse(lines[i].slice(6))); } catch {}
  }
  throw new Error("no eval result in driver output");
}
const scan = `JSON.stringify({
  ready: !!window.__ANATOMY__ && window.__ANATOMY__.ready(),
  parts: window.__ANATOMY__ ? window.__ANATOMY__.parts.length : 0,
  labels: document.querySelectorAll('.index-label').length,
  infoHidden: document.getElementById('infoFloat').hidden,
  demoEnabled: !document.getElementById('demoBlock').hidden,
  visible: (() => {
    const f = document.getElementById('machine').getBoundingClientRect();
    const d = document.getElementById('machine').contentDocument;
    const out = {};
    for (const part of (window.__ANATOMY__ ? window.__ANATOMY__.parts : [])) {
      const els = window.__ANATOMY__.getPartElements(part.id);
      let box = null;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        box = box ? { l: Math.min(box.l, r.left), t: Math.min(box.t, r.top), r: Math.max(box.r, r.right), b: Math.max(box.b, r.bottom) } : { l: r.left, t: r.top, r: r.right, b: r.bottom };
      }
      if (!box) continue;
      for (let y = box.t + 4; y < box.b - 4 && !out[part.id]; y += 7) {
        for (let x = box.l + 4; x < box.r - 4; x += 7) {
          const el = d.elementFromPoint(x, y), hit = el && el.closest('[data-ana]');
          if (hit && hit.dataset.ana === part.id) { out[part.id] = { rx: x / f.width, ry: y / f.height }; break; }
        }
      }
    }
    return out;
  })()
})`;
const first = drive([["wait", 1000], ["eval", scan]]);
const initial = evalResult(first);
check("isolated single HTML loads with viewer ready", initial.ready && initial.parts > 0, { parts: initial.parts, isolated: true });
check("initial persistent labels are zero and explanation hidden", initial.labels === 0 && initial.infoHidden === true, { labels: initial.labels, infoHidden: initial.infoHidden });
const visibleId = Object.keys(initial.visible || {})[0];
check("at least one real painted part can be hit in the iframe", !!visibleId, { visibleId, visibleParts: Object.keys(initial.visible || {}) });
if (!visibleId) { finish(); }
else {
  const p = initial.visible[visibleId];
  const mainActions = [
    ["wait", 700],
    ["move", "#machine", p.rx, p.ry],
    ["wait", 420],
    ["eval", "JSON.stringify({hovered:window.__ANATOMY__.hovered,labels:document.querySelectorAll('.index-label').length,text:document.querySelector('.index-label')?.textContent||'',lines:document.querySelectorAll('#calloutLayer svg line').length,infoHidden:document.getElementById('infoFloat').hidden})"],
    ["click", "#machine", p.rx, p.ry],
    ["wait", 600],
    ["eval", "JSON.stringify((()=>{const info=document.getElementById('infoFloat'),ir=info.getBoundingClientRect();let pr=null;for(const el of window.__ANATOMY__.getPartElements(window.__ANATOMY__.selected)){const r=el.getBoundingClientRect(),f=document.getElementById('machine').getBoundingClientRect();const rr={l:r.left+f.left,t:r.top+f.top,r:r.right+f.left,b:r.bottom+f.top};pr=pr?{l:Math.min(pr.l,rr.l),t:Math.min(pr.t,rr.t),r:Math.max(pr.r,rr.r),b:Math.max(pr.b,rr.b)}:rr;}const overlap=Math.max(0,Math.min(ir.right,pr.r)-Math.max(ir.left,pr.l))*Math.max(0,Math.min(ir.bottom,pr.b)-Math.max(ir.top,pr.t));return {selected:window.__ANATOMY__.selected,title:document.querySelector('#infoFloat h3')?.textContent||'',sections:document.querySelectorAll('#infoFloat .info-section').length,labels:document.querySelectorAll('.index-label').length,lines:document.querySelectorAll('#calloutLayer svg line').length,infoHidden:info.hidden,overlap}})())"],
    ["click", "#machine", 0.95, 0.08],
    ["wait", 320],
    ["eval", "JSON.stringify({selected:window.__ANATOMY__.selected,infoHidden:document.getElementById('infoFloat').hidden})"],
    ["eval", "document.getElementById('explodedBtn').click(); 'start explode'"],
    ["wait", 1250],
    ["eval", "JSON.stringify({explosion:window.__ANATOMY__.explosion,slider:document.getElementById('explodeSlider').value,labels:document.querySelectorAll('.index-label').length,infoHidden:document.getElementById('infoFloat').hidden})"],
  ];
  if (shotDir) {
    mainActions.splice(3, 0, ["shot", join(resolve(shotDir), "check-hover.png")]);
    mainActions.splice(8, 0, ["shot", join(resolve(shotDir), "check-selected.png")]);
    mainActions.push(["shot", join(resolve(shotDir), "check-exploded.png")]);
  }
  const output = drive(mainActions);
  const evals = output.split(/\r?\n/).filter(line => line.startsWith("eval: ")).map(line => { try { return JSON.parse(JSON.parse(line.slice(6))); } catch { return null; } }).filter(Boolean);
  const hover = evals.find(x => "hovered" in x), selected = evals.find(x => "sections" in x), cleared = evals.find(x => "selected" in x && "infoHidden" in x && !("sections" in x)), exploded = evals.find(x => "explosion" in x);
  check("hover on real SVG shows exactly one leader name, no info block", hover && hover.hovered === visibleId && hover.labels === 1 && hover.lines === 1 && hover.infoHidden === true && hover.text.trim().length > 2, hover);
  check("click opens five explanation sections beside part without overlap", selected && selected.selected === visibleId && selected.sections === 5 && selected.labels === 0 && selected.lines === 1 && selected.infoHidden === false && selected.overlap === 0, selected);
  if (shotDir) check("check screenshots were written", ["check-hover.png", "check-selected.png", "check-exploded.png"].every(name => existsSync(join(resolve(shotDir), name))));
  check("clicking empty canvas clears selection and explanation", cleared && cleared.selected === null && cleared.infoHidden === true, cleared);
  check("100% exploded view keeps zero persistent labels", exploded && exploded.explosion === 1 && exploded.slider === "100" && exploded.labels === 0 && exploded.infoHidden === true, exploded);
  check("main browser console clean", /console: clean/.test(output), output.match(/console: .*/)?.[0] || "missing");
  if (initial.demoEnabled) {
    const demoOutput = drive([
      ["wait", 600],
      ["click", "#demoBtn"],
      ["wait", 1500],
      ["eval", "JSON.stringify({phase:document.getElementById('machine').contentDocument.getElementById(window.__ANATOMY_VIEW__.demo.startId).dataset.phase,label:document.getElementById('demoBtn').textContent,expectedStop:window.__ANATOMY_VIEW__.demo.stopLabel})"],
      ["click", "#resetDemo"],
      ["wait", 350],
      ["eval", "JSON.stringify({phase:document.getElementById('machine').contentDocument.getElementById(window.__ANATOMY_VIEW__.demo.startId).dataset.phase,label:document.getElementById('demoBtn').textContent,expectedStop:window.__ANATOMY_VIEW__.demo.stopLabel})"],
    ]);
    const demoEvals = demoOutput.split(/\r?\n/).filter(line => line.startsWith("eval: ")).map(line => { try { return JSON.parse(JSON.parse(line.slice(6))); } catch { return null; } }).filter(Boolean);
    check("optional preserved demo starts from its button", demoEvals[0] && demoEvals[0].phase === "brewing" && demoEvals[0].label === demoEvals[0].expectedStop, demoEvals[0]);
    check("optional demo reset returns to idle", demoEvals[1] && demoEvals[1].phase === "idle", demoEvals[1]);
  }
}
const mobile = drive([["wait", 600], ["eval", "JSON.stringify({scrollWidth:document.documentElement.scrollWidth,innerWidth:window.innerWidth,overflow:document.documentElement.scrollWidth>window.innerWidth,ready:window.__ANATOMY__.ready()})"]], { width: 390, height: 1000 });
const mobileResult = evalResult(mobile);
check("mobile 390px has no horizontal overflow", mobileResult.ready && mobileResult.overflow === false && mobileResult.scrollWidth <= mobileResult.innerWidth, mobileResult);
finish();
function finish() {
  const report = { target, passed, failed, checks };
  if (reportPath) writeFileSync(resolve(reportPath), JSON.stringify(report, null, 2));
  rmSync(temp, { recursive: true, force: true });
  console.log(JSON.stringify({ passed, failed, target }));
  process.exit(failed ? 1 : 0);
}
