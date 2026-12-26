import { wireSvg } from "../../kit/iso-kit.mjs";

/** A pipe segment whose flow marks are switched by the model, never by decoration. */
export function flowPipe(points, { tone = "mid", flow = true, kind = "flow", ends = "both", size = 1.05, dashed = false } = {}) {
  if (!Array.isArray(points) || points.length < 2) throw new Error("A pipe needs at least two projected points.");
  const svg = wireSvg(points[0], points[points.length - 1], { via: points.slice(1, -1), tone, flow, dashed, ends, size });
  return `<g data-pipe="${kind}">${svg}</g>`;
}
