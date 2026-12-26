/**
 * Pure helpers distilled from the ESPRESSO LAB mechanical-anatomy redesign.
 * They contain no DOM code, so the geometry and placement decisions can be
 * tested in Node and reused by any single-file interactive figure.
 */
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

/** Eased visual distance for an explosion slider. At 50% parts travel ~75% of their vector. */
export function explodeEase(value) {
  const v = clamp(Number(value) || 0, 0, 1);
  return 1 - Math.pow(1 - v, 2);
}

/** Interpolate an SVG viewBox toward a wider one as parts separate. */
export function viewBoxFor(base, expanded, value) {
  const k = explodeEase(value);
  return { x: base.x + (expanded.x - base.x) * k, y: base.y + (expanded.y - base.y) * k, w: base.w + (expanded.w - base.w) * k, h: base.h + (expanded.h - base.h) * k };
}

export function boxFrom(x, y, w, h) {
  return { x, y, w, h, x2: x + w, y2: y + h };
}

/** Union a list of DOMRect-like rectangles. Returns null for an empty list. */
export function unionRects(rects) {
  let out = null;
  for (const r of rects || []) {
    if (!r || r.width < 0.01 || r.height < 0.01) continue;
    const a = boxFrom(r.left ?? r.x, r.top ?? r.y, r.width ?? r.w, r.height ?? r.h);
    out = out ? boxFrom(Math.min(out.x, a.x), Math.min(out.y, a.y), Math.max(out.x2, a.x2) - Math.min(out.x, a.x), Math.max(out.y2, a.y2) - Math.min(out.y, a.y)) : a;
  }
  return out;
}

export function overlapArea(a, b) {
  const w = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const h = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return w * h;
}

/** Point where a ray from a part's centre exits its bounding box, plus the unit direction. */
export function boundaryPoint(box, toward) {
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  let dx = toward.x - cx, dy = toward.y - cy, len = Math.hypot(dx, dy);
  if (len < 0.01) { dx = 0; dy = -1; len = 1; }
  dx /= len; dy /= len;
  const t = Math.min((box.w / 2) / Math.max(Math.abs(dx), 1e-4), (box.h / 2) / Math.max(Math.abs(dy), 1e-4));
  return { x: cx + dx * t, y: cy + dy * t, dx, dy };
}

/**
 * Place a plain, borderless explanation beside (never on top of) the selected part.
 * Candidate sides are tried, clamped to the canvas, and scored by overlap × 40 + shift × 2 + a small side preference.
 * Returns { x, y, w, h, side, score, overlap }. If the text block is taller than the canvas it is still clamped; the UI should scroll it.
 */
export function placeBesidePart(part, size, canvas, { gap = 40, margin = 16 } = {}) {
  const { w, h } = size;
  const ys = [part.y - 8, part.y + part.h / 2 - h / 2, part.y + part.h - h + 8];
  const xs = [part.x - 8, part.x + part.w / 2 - w / 2, part.x + part.w - w + 8];
  const candidates = [];
  for (const y of ys) { candidates.push({ x: part.x + part.w + gap, y, side: "right" }, { x: part.x - w - gap, y, side: "left" }); }
  for (const x of xs) { candidates.push({ x, y: part.y + part.h + gap, side: "below" }, { x, y: part.y - h - gap, side: "above" }); }
  let best = null;
  for (const candidate of candidates) {
    const x = clamp(candidate.x, margin, Math.max(margin, canvas.w - w - margin));
    const y = clamp(candidate.y, margin, Math.max(margin, canvas.h - h - margin));
    const rect = { x, y, w, h };
    const overlap = overlapArea(rect, part);
    const shift = Math.hypot(x - candidate.x, y - candidate.y);
    const sideCost = candidate.side === "right" ? 0 : candidate.side === "left" ? 6 : candidate.side === "above" ? 10 : 14;
    const score = overlap * 40 + shift * 2 + sideCost;
    if (!best || score < best.score) best = { ...rect, side: candidate.side, score, overlap };
  }
  return best;
}

/** Where a short leader should meet the explanation rectangle; useful for an SVG line endpoint. */
export function leaderEnd(part, explanation) {
  const anchor = boundaryPoint(part, { x: explanation.x + explanation.w / 2, y: explanation.y + explanation.h / 2 });
  return { anchor, end: { x: clamp(anchor.x, explanation.x, explanation.x + explanation.w), y: clamp(anchor.y, explanation.y, explanation.y + explanation.h) } };
}

/** Escape arbitrary HTML for a <script> JSON data island (prevents premature </script>). */
export function embedJsonForHtml(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

/** Minimal light-gray index text for the one hovered part. */
export function indexLabelText(part) {
  return `${part.number} ${part.zh} ${part.en}`.replace(/\s+/g, " ").trim();
}

/** Classify what should remain readable while one mechanical part is focused. */
export function focusClasses(activeId, relations) {
  const rel = (relations && relations[activeId]) || { parts: [], pipes: [] };
  return { active: [activeId], related: [...(rel.parts || [])], links: [...(rel.pipes || [])] };
}

export function partProgress(part, value, systemId = "all") {
  if (systemId !== "all" && !(part.systems || []).includes(systemId)) return 0;
  return explodeEase(value);
}
