import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { boxFrom, boundaryPoint, embedJsonForHtml, explodeEase, focusClasses, indexLabelText, leaderEnd, overlapArea, partProgress, placeBesidePart, unionRects, viewBoxFor } from "../skill/anatomy/workshop/primitives/anatomy-view.mjs";

test("exploded progress is continuous, eased and exact at both ends; camera follows", () => {
  assert.equal(explodeEase(0), 0);
  assert.equal(explodeEase(1), 1);
  assert.ok(Math.abs(explodeEase(0.25) - 0.4375) < 1e-12);
  assert.ok(Math.abs(explodeEase(0.5) - 0.75) < 1e-12);
  assert.ok(Math.abs(explodeEase(0.75) - 0.9375) < 1e-12);
  const base = { x: 0, y: 0, w: 860, h: 560 }, wide = { x: -150, y: -100, w: 1160, h: 800 };
  assert.deepEqual(viewBoxFor(base, wide, 0), base);
  assert.deepEqual(viewBoxFor(base, wide, 1), wide);
  const mid = viewBoxFor(base, wide, 0.5);
  assert.ok(mid.x < 0 && mid.w > 860 && mid.h > 560);
  assert.equal(partProgress({ systems: ["water"] }, 0.5, "water"), 0.75);
  assert.equal(partProgress({ systems: ["water"] }, 0.5, "heat"), 0);
});

test("rect union and overlap handle multi-group SVG parts", () => {
  const union = unionRects([{ left: 10, top: 20, width: 30, height: 40 }, { left: 100, top: 5, width: 20, height: 10 }, { left: 0, top: 0, width: 0, height: 0 }]);
  assert.deepEqual({ x: union.x, y: union.y, w: union.w, h: union.h }, { x: 10, y: 5, w: 110, h: 55 });
  assert.equal(unionRects([]), null);
  assert.equal(overlapArea(boxFrom(0, 0, 20, 20), boxFrom(10, 10, 20, 20)), 100);
});

test("boundary anchors and leaders never become NaN", () => {
  const part = boxFrom(100, 100, 80, 120);
  const up = boundaryPoint(part, { x: 140, y: 0 });
  assert.ok(Math.abs(up.x - 140) < 1e-9 && Math.abs(up.y - 100) < 1e-9);
  const right = boundaryPoint(part, { x: 300, y: 160 });
  assert.ok(Math.abs(right.x - 180) < 1e-9 && Math.abs(right.y - 160) < 1e-9);
  const same = boundaryPoint(part, { x: 140, y: 160 });
  assert.ok(Number.isFinite(same.x) && Number.isFinite(same.y));
  const explanation = { x: 240, y: 120, w: 200, h: 180 };
  const link = leaderEnd(part, explanation);
  assert.ok(link.anchor.x <= 180 && link.end.x === 240 && link.end.y >= 120 && link.end.y <= 300);
});

test("borderless explanation placement stays beside, not on top of, the selected part", () => {
  const part = boxFrom(456, 324, 131, 280);
  const result = placeBesidePart(part, { w: 292, h: 492 }, { w: 1258, h: 1000 });
  assert.equal(result.overlap, 0);
  assert.equal(result.side, "right");
  assert.ok(result.x >= part.x + part.w + 40);
  assert.ok(result.x + result.w <= 1258 - 16);
  assert.ok(result.y >= 16 && result.y + result.h <= 1000 - 16);

  const edge = boxFrom(1000, 100, 150, 220);
  const left = placeBesidePart(edge, { w: 292, h: 400 }, { w: 1258, h: 800 });
  assert.equal(left.overlap, 0);
  assert.equal(left.side, "left");
  assert.ok(left.x + left.w <= edge.x - 40);
});

test("single-file data embedding escapes script terminators and round-trips", () => {
  const value = { machineHtml: "<!doctype html><script>let x='</script>';</script>\u2028" };
  const embedded = embedJsonForHtml(value);
  assert.ok(!embedded.includes("</script>"));
  assert.ok(!embedded.includes("<"));
  assert.ok(!embedded.includes("\u2028"));
  assert.deepEqual(JSON.parse(embedded), value);
});

test("hover/minimal presentation helpers keep one label and a restrained hierarchy", () => {
  const part = { number: "03", zh: "锅炉", en: "Boiler" };
  assert.equal(indexLabelText(part), "03 锅炉 Boiler");
  const focus = focusClasses("opv", { opv: { parts: ["pump", "boiler"], pipes: ["pipe-pressure", "returnLine"] } });
  assert.deepEqual(focus, { active: ["opv"], related: ["pump", "boiler"], links: ["pipe-pressure", "returnLine"] });
  const guide = readFileSync(new URL("../skill/anatomy/workshop/ANATOMY-UI.md", import.meta.url), "utf8");
  assert.ok(guide.includes("Never show persistent name cards"));
  assert.ok(guide.includes("Opacity hierarchy"));
  assert.ok(guide.includes("requestAnimationFrame(renderAnnotations)"));
  assert.ok(guide.includes("iframe offset"));
  assert.ok(guide.includes("Single-file packaging"));
  assert.ok(guide.includes("No frame, no background, no badge box"));
});
