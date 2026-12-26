const D = window.__ANATOMY_VIEW__;
const BRIDGE_SOURCE = /*__BRIDGE_SOURCE__*/ "";
const PARTS = D.parts || [];
const SYSTEMS = D.systems || [];
const WORKFLOW = D.workflow || [];
const RELATIONS = D.relations || {};
const PART_BY_ID = Object.fromEntries(PARTS.map(part => [part.id, part]));
const LANGUAGE = D.language === "zh" ? "zh" : "en";
const LANGUAGE_UI = LANGUAGE === "zh" ? {
  assembly: "装配", exploded: "爆炸", demoStart: "▶ 演示", demoStop: "■ 停止演示", demoReset: "↺ 复位",
  idleStatus: "就绪 · 悬停查看结构", runningStatus: "DEMO RUNNING · 悬停查看结构", all: "全部",
  closeAria: "关闭零件说明", what: "它是什么？", role: "它有什么作用？", how: "它是如何工作的？", connections: "它连接了什么？", cycle: "它在整个工作流程中的位置？",
} : {
  assembly: "Assembly", exploded: "Exploded", demoStart: "▶ Demo", demoStop: "■ Stop demo", demoReset: "↺ Reset",
  idleStatus: "Ready · hover to inspect a part", runningStatus: "DEMO RUNNING · hover to inspect a part", all: "All",
  closeAria: "Close part explanation", what: "What is it?", role: "What does it do?", how: "How does it work?", connections: "What is it connected to?", cycle: "Where does it sit in the cycle?",
};
const UI = { ...LANGUAGE_UI, ...(D.ui || {}) };
const partName = p => LANGUAGE === "zh" ? (p.zh || p.en || p.id) : (p.en || p.zh || p.id);
const systemName = s => LANGUAGE === "zh" ? (s.zh || s.en || s.label || s.id) : (s.en || s.zh || s.label || s.id);
const DEFAULT_FLOW_NOTE = D.flowNoteDefault || (LANGUAGE === "zh" ? "悬停查看零件；点击部件，说明会出现在结构旁边。" : "Hover to inspect a part; click it to read the explanation beside the structure.");
const DEMO = { enabled: true, startId: "brew", resetId: "reset", startLabel: UI.demoStart, stopLabel: UI.demoStop, resetLabel: UI.demoReset, idleStatus: UI.idleStatus, runningStatus: UI.runningStatus, ...(D.demo || {}) };
function parseViewBox(value) { const n = String(value || "").trim().split(/[\s,]+/).map(Number); return n.length === 4 && n.every(Number.isFinite) ? { x: n[0], y: n[1], w: n[2], h: n[3] } : null; }
const svgMarkup = String(D.machineHtml || "").match(/<svg[^>]*\bviewBox="([^"]+)"/i);
const VB_BASE = (D.viewBox && D.viewBox.base) || parseViewBox(svgMarkup && svgMarkup[1]) || { x: 0, y: 0, w: 860, h: 560 };
const VB_EXPANDED = (D.viewBox && D.viewBox.expanded) || { x: VB_BASE.x - VB_BASE.w * 0.16, y: VB_BASE.y - VB_BASE.h * 0.16, w: VB_BASE.w * 1.32, h: VB_BASE.h * 1.32 };
const VIEWBOX = { base: VB_BASE, expanded: VB_EXPANDED };
const $ = id => document.getElementById(id);
const chamber = $("chamber"), frame = $("machine"), calloutLayer = $("calloutLayer"), infoFloat = $("infoFloat");
let doc = null, svg = null;
let remote = false, remoteReady = false, remoteRects = {}, remoteDemoPhase = null;
const partEls = new Map();
let selected = null, hovered = null, activeWorkflow = null, systemMode = "all";
let explosion = 0, explodeAnim = 0, bypassOriginalClick = false;
const HTML_STYLE = `
html,body{background:#f7f8f6!important;color-scheme:light!important;margin:0!important;width:100%!important;height:100%!important;overflow:hidden!important}
body.iso .iso-page{display:block!important;padding:0!important;margin:0!important;max-width:none!important;min-height:0!important;width:100%!important;height:100%!important}
.iso-figure{display:block!important;margin:0!important;padding:0!important;max-width:none!important;width:100%!important;height:100%!important;border:0!important}
.iso-plate{display:block!important;margin:0!important;padding:0!important;max-width:none!important;width:100%!important;height:100%!important;background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important}
.iso-plate-corners,.iso-legend,.coffee-console{display:none!important}
.iso-stage{display:block!important;margin:0!important;padding:0!important;width:100%!important;height:100%!important;min-height:0!important;outline:none!important}
.iso-svg{display:block!important;width:100%!important;height:100%!important;max-width:none!important;overflow:visible!important}
${D.childCss || ""}
.ana-system-only [data-ana]:not(.ana-system-part){opacity:.15!important;filter:saturate(.3) contrast(.72)!important}
.ana-system-only [data-ana].ana-system-part{opacity:1!important}
.ana-system-only.ana-exploding [data-ana^="pipe-"]:not(.ana-system-part){opacity:.18!important}
.ana-isolating [data-ana]:not(.ana-active):not(.ana-related):not(.ana-link){opacity:.10!important;filter:saturate(.18) contrast(.7) brightness(1.035)!important}
.ana-isolating [data-ana].ana-related{opacity:.28!important;filter:saturate(.38) contrast(.78)!important}
.ana-isolating [data-ana].ana-link{opacity:.88!important;filter:saturate(.95) brightness(1.02)!important}
.ana-isolating [data-ana].ana-active{opacity:1!important;filter:brightness(1.035) contrast(1.03) drop-shadow(0 0 1px rgba(64,76,82,.55))!important}
`;
frame.addEventListener("load", onFrameLoad);
frame.srcdoc = withBridge(D.machineHtml);

function withBridge(html) {
  let out = String(html);
  const beforeLast = (source, token, insertion) => {
    const at = source.toLowerCase().lastIndexOf(token);
    return at >= 0 ? source.slice(0, at) + insertion + source.slice(at) : insertion + source;
  };
  const style = `<style>${HTML_STYLE.replace(/<\/style/gi, "<\\/style")}</style>`;
  out = /<\/head>/i.test(out) ? out.replace(/<\/head>/i, style + "</head>") : style + out;
  const script = `<script>${BRIDGE_SOURCE.replace(/<\/script/gi, "<\\/script")}</script>`;
  return beforeLast(out, "</body>", script);
}
function onFrameLoad() {
  if (window.__ANATOMY_FORCE_REMOTE__) { remote = true; doc = null; initRemote(); return; }
  let direct = null;
  try { direct = frame.contentDocument; } catch (_) {}
  if (direct && direct.body) { initMachine(direct); return; }
  remote = true; doc = null; initRemote();
}
function sendToChild(message) {
  try { frame.contentWindow.postMessage(message, "*"); } catch (_) {}
}
function sendBridgeState() {
  if (!remote || !remoteReady) return;
  sendToChild({ source: "anatomy-host", type: "anatomy:state", explosion, systemMode, focus: effectiveFocus() });
}
function initRemote() {
  sendToChild({
    source: "anatomy-host", type: "anatomy:init", explosion, systemMode, focus: effectiveFocus(),
    config: { parts: PARTS, viewBox: VIEWBOX, demo: DEMO },
  });
  window.setTimeout(() => {
    if (remote && !remoteReady) $("loading").textContent = "PREVIEW SANDBOX DID NOT ANSWER";
  }, 3500);
}
window.addEventListener("message", event => {
  if (!remote || event.source !== frame.contentWindow) return;
  const message = event.data;
  if (!message || message.source !== "anatomy-embed") return;
  if (message.type === "anatomy:ready") {
    remoteReady = true; $("loading").hidden = true; sendBridgeState(); scheduleAnnotations(); updateDemoHint();
  } else if (message.type === "anatomy:hover") setHovered(message.id, { clientX: message.clientX, clientY: message.clientY });
  else if (message.type === "anatomy:select" && message.id) selectPart(message.id);
  else if (message.type === "anatomy:clear") clearSelection();
  else if (message.type === "anatomy:layout") { remoteRects = message.rects || {}; scheduleAnnotations(); }
  else if (message.type === "anatomy:demo") { remoteDemoPhase = message.phase; syncDemoButton(); }
});

function initMachine(directDocument) {
  doc = directDocument || frame.contentDocument;
  if (!doc) return;
  svg = doc.querySelector(".iso-svg");
  doc.querySelectorAll("[data-ana]").forEach(el => {
    const id = el.dataset.ana; if (id === "env" || !PART_BY_ID[id]) return;
    if (!partEls.has(id)) partEls.set(id, []);
    partEls.get(id).push(el);
    el.style.pointerEvents = "auto";
  });
  // Capture-level handlers prevent the original experimental controls from firing while the user inspects parts.
  doc.addEventListener("pointermove", onMachineMove, true);
  doc.addEventListener("pointerleave", () => setHovered(null), true);
  doc.addEventListener("click", event => {
    if (bypassOriginalClick) return;
    const el = event.target.closest && event.target.closest("[data-ana]");
    const id = el && el.dataset.ana;
    if (id && PART_BY_ID[id]) selectPart(id);
    else clearSelection();
    event.preventDefault(); event.stopImmediatePropagation();
  }, true);
  doc.addEventListener("keydown", event => {
    if ([" ", "Enter", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "r", "R"].includes(event.key)) { event.preventDefault(); event.stopImmediatePropagation(); }
  }, true);
  $("loading").hidden = true;
  applyExplosion(false);
  scheduleAnnotations();
  updateDemoHint();
  if (DEMO.enabled) window.setInterval(syncDemoButton, 260);
}
function onMachineMove(event) {
  if (!doc) return;
  const el = event.target.closest && event.target.closest("[data-ana]");
  const id = el && el.dataset.ana;
  setHovered(id, event);
}
function setHovered(id, pointerLike) {
  if (selected) return;
  const next = id && PART_BY_ID[id] ? id : null;
  if (next !== hovered) { hovered = next; applyFocus(); }
  renderAnnotations(next ? pointerLike : null);
}

function partFocus(id) {
  const rel = RELATIONS[id] || { parts: [], pipes: [] };
  return { active: [id], related: rel.parts || [], pipes: rel.pipes || [] };
}
function workflowFocus(stage) {
  return { active: stage.parts || [], related: [], pipes: (stage.pipes || []).filter(id => id !== "ReturnLine") };
}
function effectiveFocus() {
  if (selected) return partFocus(selected);
  if (hovered) return partFocus(hovered);
  if (activeWorkflow) return workflowFocus(activeWorkflow);
  return null;
}
function applyFocus() {
  const focus = effectiveFocus();
  if (remote) {
    sendBridgeState();
    updateFlowUI();
    scheduleAnnotations();
    return;
  }
  if (!doc) return;
  doc.querySelectorAll("[data-ana]").forEach(el => el.classList.remove("ana-active", "ana-related", "ana-system-part"));
  doc.body.classList.toggle("ana-isolating", !!focus);
  if (focus) {
    for (const id of focus.active) for (const el of doc.querySelectorAll(`[data-ana="${id}"]`)) el.classList.add("ana-active");
    for (const id of focus.related) for (const el of doc.querySelectorAll(`[data-ana="${id}"]`)) el.classList.add("ana-related");
    for (const id of focus.pipes) for (const el of doc.querySelectorAll(`[data-ana="${id}"]`)) el.classList.add("ana-link");
  }
  if (systemMode !== "all") {
    for (const part of PARTS) {
      if (!part.systems.includes(systemMode)) continue;
      for (const el of doc.querySelectorAll(`[data-ana="${part.id}"]`)) el.classList.add("ana-system-part");
    }
    for (const part of PARTS) for (const p of part.pipes || []) if (part.systems.includes(systemMode)) for (const el of doc.querySelectorAll(`[data-ana="${p}"]`)) el.classList.add("ana-system-part");
  }
  doc.body.classList.toggle("ana-system-only", systemMode !== "all" && explosion > 0.015);
  updateFlowUI();
  scheduleAnnotations();
}
function selectPart(id) {
  if (!PART_BY_ID[id]) return;
  selected = id; activeWorkflow = null; hovered = null;
  $("flowNote").textContent = DEFAULT_FLOW_NOTE;
  renderInfoFloat(id);
  applyFocus();
  scheduleAnnotations();
}
function clearSelection() {
  selected = null; activeWorkflow = null; hovered = null;
  $("flowNote").textContent = DEFAULT_FLOW_NOTE;
  renderInfoFloat(null); applyFocus();
}
function renderInfoFloat(id) {
  const box = infoFloat;
  if (!id) {
    box.hidden = true; box.innerHTML = "";
    return;
  }
  const p = PART_BY_ID[id];
  const sys = p.systems.map(s => { const item = SYSTEMS.find(entry => entry.id === s); return item ? systemName(item) : s; }).join(" · ");
  const connects = (p.connects || []).map(line => `<li>${line}</li>`).join("");
  box.innerHTML = `<button class="info-close" type="button" aria-label="${UI.closeAria}">×</button>
    <div class="part-meta"><span class="num">${p.number}</span><span>${sys}</span></div>
    <h3>${partName(p)}</h3><div class="en-name">${LANGUAGE === "zh" ? (p.en || "").toUpperCase() : ""}</div>
    <div class="info-section"><h4>${UI.what}</h4><p>${p.what}</p></div>
    <div class="info-section"><h4>${UI.role}</h4><p>${p.role}</p></div>
    <div class="info-section"><h4>${UI.how}</h4><p>${p.how}</p></div>
    <div class="info-section"><h4>${UI.connections}</h4><ul>${connects}</ul></div>
    <div class="info-section"><h4>${UI.cycle}</h4><p>${p.when}</p></div>`;
  box.hidden = false;
}

// Continuous exploded assembly, applied to the real SVG part groups.
function partProgress(part) {
  if (systemMode !== "all" && !part.systems.includes(systemMode)) return 0;
  // The first third of the slider releases constraints; the rest exposes the internal stack.
  return 1 - Math.pow(1 - explosion, 2);
}
function applyExplosion(immediate = false) {
  if (!doc && !remote) return;
  const motion = 1 - Math.pow(1 - explosion, 2);
  if (!remote) {
    const lerp = (a, b) => a + (b - a) * motion;
    const b = VIEWBOX.base, e = VIEWBOX.expanded;
    const viewBox = [lerp(b.x, e.x), lerp(b.y, e.y), lerp(b.w, e.w), lerp(b.h, e.h)];
    if (svg) svg.setAttribute("viewBox", viewBox.map(n => n.toFixed(1)).join(" "));
    for (const part of PARTS) {
      const p = partProgress(part);
      for (const el of partEls.get(part.id) || []) {
        el.style.transform = `translate(${(part.explode[0] * p).toFixed(2)}px, ${(part.explode[1] * p).toFixed(2)}px)`;
        if (immediate) { el.style.transitionDuration = "0ms"; requestAnimationFrame(() => { el.style.transitionDuration = ""; }); }
      }
    }
    if (doc) doc.body.classList.toggle("ana-exploding", explosion > 0.015);
  }
  $("explodeSlider").value = String(Math.round(explosion * 100));
  $("explodeOut").textContent = `${Math.round(explosion * 100)}%`;
  $("assemblyBtn").classList.toggle("active", explosion < 0.5);
  $("explodedBtn").classList.toggle("active", explosion >= 0.5);
  applyFocus(); scheduleAnnotations();
}
function animateExplosion(target, duration = 650) {
  if (!doc) { explosion = target; return; }
  cancelAnimationFrame(explodeAnim);
  const start = explosion, delta = target - start, t0 = performance.now();
  if (Math.abs(delta) < 0.001) { explosion = target; applyExplosion(); return; }
  const step = now => {
    const k = Math.min(1, (now - t0) / duration), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    explosion = start + delta * e; applyExplosion();
    if (k < 1) explodeAnim = requestAnimationFrame(step);
  };
  explodeAnim = requestAnimationFrame(step);
}
$("assemblyBtn").addEventListener("click", () => { setSystem("all", false); animateExplosion(0, 600); });
$("explodedBtn").addEventListener("click", () => { setSystem("all", false); animateExplosion(1, 700); });
$("explodeSlider").addEventListener("input", event => {
  cancelAnimationFrame(explodeAnim); chamber.classList.add("dragging"); explosion = Number(event.target.value) / 100; applyExplosion();
});
$("explodeSlider").addEventListener("change", () => chamber.classList.remove("dragging"));
function setSystem(id, animate = true) {
  systemMode = id;
  document.querySelectorAll(".system-chip").forEach(b => b.classList.toggle("active", b.dataset.system === id));
  if (animate && id !== "all" && explosion < 0.15) animateExplosion(1, 600); else applyExplosion();
}
function buildSystems() {
  const filter = document.querySelector(".system-filter");
  filter.innerHTML = `<button class="system-chip active" data-system="all" type="button">${D.allLabel || UI.all}</button>` + SYSTEMS.map(system => `<button class="system-chip" data-system="${system.id}" type="button">${systemName(system)}</button>`).join("");
  filter.querySelectorAll(".system-chip").forEach(button => button.addEventListener("click", () => setSystem(button.dataset.system, true)));
}
buildSystems();

let calloutFrame = 0;
let calloutTimer = 0;
function scheduleAnnotations() {
  cancelAnimationFrame(calloutFrame);
  calloutFrame = requestAnimationFrame(renderAnnotations);
  clearTimeout(calloutTimer);
  calloutTimer = setTimeout(() => { cancelAnimationFrame(calloutFrame); calloutFrame = requestAnimationFrame(renderAnnotations); }, 430);
}
function partBox(id) {
  const cr = chamber.getBoundingClientRect();
  const fr = frame.getBoundingClientRect();
  if (remote) {
    const r = remoteRects[id];
    if (!r) return null;
    const l = fr.left + r.left - cr.left, t = fr.top + r.top - cr.top;
    return { x: l, y: t, x2: l + r.width, y2: t + r.height, w: r.width, h: r.height };
  }
  if (!doc) return null;
  let box = null;
  for (const el of partEls.get(id) || []) {
    const r = el.getBoundingClientRect();
    if (r.width < 0.5 || r.height < 0.5) continue;
    // Child-frame client rects are relative to the iframe viewport; lift them into the chamber.
    const l = fr.left + r.left - cr.left, t = fr.top + r.top - cr.top;
    box = box ? { x: Math.min(box.x, l), y: Math.min(box.y, t), x2: Math.max(box.x2, l + r.width), y2: Math.max(box.y2, t + r.height) } : { x: l, y: t, x2: l + r.width, y2: t + r.height };
  }
  if (!box) return null;
  box.w = box.x2 - box.x; box.h = box.y2 - box.y;
  return box;
}
const clampNumber = (value, low, high) => Math.max(low, Math.min(high, value));
function overlapArea(a, b) {
  const w = Math.max(0, Math.min(a.x + a.w, b.x2) - Math.max(a.x, b.x));
  const h = Math.max(0, Math.min(a.y + a.h, b.y2) - Math.max(a.y, b.y));
  return w * h;
}
function boundaryPoint(box, toward) {
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  let dx = toward.x - cx, dy = toward.y - cy, len = Math.hypot(dx, dy);
  if (len < 0.01) { dx = 0; dy = -1; len = 1; }
  dx /= len; dy /= len;
  const t = Math.min((box.w / 2) / Math.max(Math.abs(dx), 1e-4), (box.h / 2) / Math.max(Math.abs(dy), 1e-4));
  return { x: cx + dx * t, y: cy + dy * t, dx, dy };
}
function positionInfoFloat(box, cr) {
  const w = infoFloat.offsetWidth, h = infoFloat.offsetHeight, gap = 40, margin = 16;
  const ys = [box.y - 8, box.y + box.h / 2 - h / 2, box.y2 - h + 8];
  const xs = [box.x - 8, box.x + box.w / 2 - w / 2, box.x2 - w + 8];
  const candidates = [];
  for (const y of ys) { candidates.push({ x: box.x2 + gap, y, side: "right" }, { x: box.x - w - gap, y, side: "left" }); }
  for (const x of xs) { candidates.push({ x, y: box.y2 + gap, side: "below" }, { x, y: box.y - h - gap, side: "above" }); }
  let best = null;
  for (const candidate of candidates) {
    const cx = clampNumber(candidate.x, margin, Math.max(margin, cr.width - w - margin));
    const cy = clampNumber(candidate.y, margin, Math.max(margin, cr.height - h - margin));
    const rect = { x: cx, y: cy, w, h };
    const overlap = overlapArea(rect, box);
    const shift = Math.hypot(cx - candidate.x, cy - candidate.y);
    const score = overlap * 40 + shift * 2 + (candidate.side === "right" ? 0 : candidate.side === "left" ? 6 : candidate.side === "above" ? 10 : 14);
    if (!best || score < best.score) best = { ...rect, score };
  }
  infoFloat.style.left = `${best.x}px`; infoFloat.style.top = `${best.y}px`;
  const target = { x: best.x + best.w / 2, y: best.y + best.h / 2 };
  const anchor = boundaryPoint(box, target);
  const end = { x: clampNumber(anchor.x, best.x, best.x + best.w), y: clampNumber(anchor.y, best.y, best.y + best.h) };
  return { anchor, end };
}
function renderAnnotations(pointerEvent) {
  if ((!doc && !remote) || !chamber) return;
  if (pointerEvent && typeof pointerEvent.clientX !== "number") pointerEvent = null;
  const ns = "http://www.w3.org/2000/svg";
  const lineSvg = document.createElementNS(ns, "svg"); lineSvg.setAttribute("aria-hidden", "true");
  calloutLayer.innerHTML = ""; calloutLayer.appendChild(lineSvg);
  const cr = chamber.getBoundingClientRect();
  const drawLeader = (x1, y1, x2, y2) => {
    const line = document.createElementNS(ns, "line"); line.setAttribute("x1", x1); line.setAttribute("y1", y1); line.setAttribute("x2", x2); line.setAttribute("y2", y2);
    line.setAttribute("stroke", "#aab4b8"); line.setAttribute("stroke-width", "1"); line.setAttribute("fill", "none"); lineSvg.appendChild(line);
    const dot = document.createElementNS(ns, "circle"); dot.setAttribute("cx", x1); dot.setAttribute("cy", y1); dot.setAttribute("r", 2); dot.setAttribute("fill", "#a2adb1"); lineSvg.appendChild(dot);
  };
  if (selected && !infoFloat.hidden) {
    const box = partBox(selected);
    if (box) {
      const link = positionInfoFloat(box, cr);
      drawLeader(link.anchor.x, link.anchor.y, link.end.x, link.end.y);
    }
    return;
  }
  if (!hovered) return;
  const part = PART_BY_ID[hovered];
  const box = partBox(hovered);
  if (!part || !box) return;
  let mx = box.x + box.w / 2, my = box.y + box.h / 2;
  if (pointerEvent) { mx = pointerEvent.clientX + frame.getBoundingClientRect().left - cr.left; my = pointerEvent.clientY + frame.getBoundingClientRect().top - cr.top; }
  const anchor = boundaryPoint(box, { x: mx, y: my });
  const css = document.createElement("div"); css.className = "index-label"; css.dataset.part = hovered;
  css.innerHTML = LANGUAGE === "zh" ? `<b>${part.number}</b><span>${part.zh}</span><em>${part.en}</em>` : `<b>${part.number}</b><em>${part.en || part.zh}</em>`;
  calloutLayer.appendChild(css);
  const lw = css.offsetWidth, lh = css.offsetHeight, gap = 46;
  let left = anchor.x + anchor.dx * gap, top = anchor.y + anchor.dy * gap - lh / 2;
  if (anchor.dx < 0) left -= lw;
  left = clampNumber(left, 10, Math.max(10, cr.width - lw - 10));
  top = clampNumber(top, 10, Math.max(10, cr.height - lh - 10));
  css.style.left = `${left}px`; css.style.top = `${top}px`;
  drawLeader(anchor.x, anchor.y, anchor.dx >= 0 ? left : left + lw, top + lh / 2);
}

// Bottom six-stage workflow strip.
function buildWorkflow() {
  $("flowSteps").innerHTML = WORKFLOW.map((stage, index) => `<button type="button" class="flow-step" data-index="${index}"><b>${String(index + 1).padStart(2, "0")}</b>${stage.label.replace(/^\d+\s*/, "")}</button>`).join("");
  $("flowSteps").querySelectorAll("button").forEach(b => b.addEventListener("click", () => chooseWorkflow(Number(b.dataset.index))));
}
function chooseWorkflow(index) {
  activeWorkflow = WORKFLOW[index]; selected = null; hovered = null; renderInfoFloat(null);
  $("flowNote").innerHTML = `<strong>${activeWorkflow.title}</strong>　${activeWorkflow.text}`;
  applyFocus();
}
function updateFlowUI() {
  if (!doc && !remote) return;
  document.querySelectorAll(".flow-step").forEach((b, index) => b.classList.toggle("active", activeWorkflow === WORKFLOW[index] && !selected && !hovered));
}
buildWorkflow();

// Thin controls for the preserved real physics demonstration only.
function demoControlPhase() {
  if (remote) return remoteDemoPhase;
  const control = doc && doc.getElementById(DEMO.startId);
  return control ? control.dataset.phase || null : null;
}
function origClick(id) {
  if (remote) { sendToChild({ source: "anatomy-host", type: "anatomy:click", id }); return; }
  const b = doc && doc.getElementById(id); if (!b) return; bypassOriginalClick = true; b.click(); bypassOriginalClick = false;
}
function toggleDemo() {
  if ((!doc && !remote) || !DEMO.enabled) return;
  const phase = demoControlPhase(); if (phase === null) return;
  if (phase === "brewing") origClick(DEMO.startId);
  else { if (phase === "done") origClick(DEMO.resetId); origClick(DEMO.startId); }
  updateDemoHint();
}
function resetDemoMachine() { if ((!doc && !remote) || !DEMO.enabled) return; if (demoControlPhase() === "brewing") origClick(DEMO.startId); origClick(DEMO.resetId); updateDemoHint(); }
function syncDemoButton() {
  if (!DEMO.enabled) return;
  const phase = demoControlPhase(); if (phase === null) return;
  const brewing = phase === "brewing";
  $("demoBtn").textContent = brewing ? DEMO.stopLabel : DEMO.startLabel;
  updateDemoHint(brewing);
}
function updateDemoHint(brewing) {
  const on = DEMO.enabled && (brewing !== undefined ? brewing : demoControlPhase() === "brewing");
  $("sideStatus").textContent = on ? DEMO.runningStatus : DEMO.idleStatus;
}
$("assemblyBtn").textContent = UI.assembly;
$("explodedBtn").textContent = UI.exploded;
if (DEMO.enabled) {
  $("demoBtn").textContent = DEMO.startLabel;
  $("resetDemo").textContent = DEMO.resetLabel;
  $("demoBtn").addEventListener("click", toggleDemo);
  $("resetDemo").addEventListener("click", resetDemoMachine);
} else { $("demoBlock").hidden = true; $("sideStatus").textContent = UI.idleStatus; }
infoFloat.addEventListener("click", event => { if (event.target.closest(".info-close")) clearSelection(); });
window.addEventListener("resize", scheduleAnnotations);

renderInfoFloat(null);
window.__ANATOMY__ = {
  parts: PARTS, systems: SYSTEMS, workflow: WORKFLOW,
  get selected() { return selected; }, get hovered() { return hovered; }, get systemMode() { return systemMode; }, get explosion() { return explosion; },
  select: selectPart, clear: clearSelection, setExplosion(v, immediate = true) { cancelAnimationFrame(explodeAnim); explosion = Math.max(0, Math.min(1, Number(v) || 0)); applyExplosion(immediate); },
  animateExplosion, setSystem, chooseWorkflow, refreshAnnotations: scheduleAnnotations,
  partProgress, getPartElements: id => partEls.get(id) || [],
  ready: () => remote ? remoteReady : !!doc,
};
