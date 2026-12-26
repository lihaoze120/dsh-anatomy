import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildAnatomyViewer } from "../skill/anatomy/workshop/anatomy-viewer/build.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const kit = join(root, "skill", "anatomy", "workshop", "anatomy-viewer");
const example = join(kit, "examples", "spring-check-valve");

test("starter viewer is generic data-driven code, not forked project code", () => {
  for (const name of ["template.html", "viewer.js", "viewer.css", "build.mjs", "check.mjs", "README.md"]) assert.ok(existsSync(join(kit, name)), name);
  const viewer = readFileSync(join(kit, "viewer.js"), "utf8");
  assert.ok(!/^import /m.test(viewer), "viewer must not import project parts");
  assert.ok(viewer.includes("window.__ANATOMY_VIEW__") && viewer.includes("const PARTS = D.parts || []"));
  assert.ok(viewer.includes("DEMO.enabled") && viewer.includes("doc.getElementById(DEMO.startId)"));
  assert.ok(!viewer.includes('id="partIndex"'));
  const build = readFileSync(join(kit, "build.mjs"), "utf8");
  assert.ok(build.includes("buildAnatomyViewer") && build.includes("embedJsonForHtml"));
  const checker = readFileSync(join(kit, "check.mjs"), "utf8");
  for (const phrase of ["persistent labels are zero", "hover on real SVG shows exactly one leader", "without overlap", "100% exploded view keeps zero persistent labels", "optional preserved demo starts", "mobile 390px"]) assert.ok(checker.includes(phrase), phrase);
});

test("second valve example is built by the kit with demo disabled", () => {
  for (const name of ["machine.mjs", "parts.js", "anatomy.config.mjs", "build.mjs", "valve-machine.html", "spring-check-valve.html", "index.html"]) assert.ok(existsSync(join(example, name)), name);
  assert.equal(readFileSync(join(example, "spring-check-valve.html"), "utf8"), readFileSync(join(example, "index.html"), "utf8"));
  const html = readFileSync(join(example, "spring-check-valve.html"), "utf8");
  assert.ok(html.startsWith("<!doctype html>") && html.includes("CHECK VALVE") && html.includes("弹簧止回阀"));
  assert.ok(!/<script[^>]+src=|<link[^>]+href=["']https?:/i.test(html));
  assert.ok(html.includes("window.__ANATOMY_VIEW__ = "));
  const match = html.match(/<script>window\.__ANATOMY_VIEW__ = ([\s\S]*?);<\/script><script>/);
  assert.ok(match, "embedded data island found");
  const data = JSON.parse(match[1]);
  assert.equal(data.parts.length, 7);
  assert.equal(data.systems.length, 3);
  assert.equal(data.workflow.length, 4);
  assert.equal(data.demo.enabled, false);
  assert.ok(data.machineHtml.includes('data-ana="spring"') && data.machineHtml.includes('data-ana="poppet"'));
  const machine = readFileSync(join(example, "valve-machine.html"), "utf8");
  for (const id of ["body", "inlet", "outlet", "seat", "poppet", "spring", "bonnet"]) assert.ok(machine.includes(`data-ana="${id}"`), id);
});

test("builder works for a fresh configured output without duplicating viewer source", async () => {
  const tmp = mkdtempSync(join(tmpdir(), "anatomy-kit-build-"));
  try {
    const config = join(tmp, "config.mjs");
    const configValue = {
      pageTitle: "TEMP VALVE VIEWER",
      brand: "TEMP VALVE",
      subtitle: "test",
      machineHtml: join(example, "valve-machine.html"),
      parts: join(example, "parts.js"),
      out: "out.html",
      demo: { enabled: false },
    };
    writeFileSync(config, `export default ${JSON.stringify(configValue)};`);
    const result = await buildAnatomyViewer(config);
    const built = readFileSync(join(tmp, "out.html"), "utf8");
    assert.equal(result.parts, 7);
    assert.ok(result.bytes > 70_000 && built.includes("TEMP VALVE VIEWER"));
    assert.ok(built.includes("window.__ANATOMY_VIEW__ = ") && built.includes("const PARTS = D.parts || []"));
    assert.ok(!built.includes("/*__VIEWER__*/") && !built.includes("__VIEW_BRAND__"));
    assert.ok(!/<script[^>]+src=|<link[^>]+href=["']https?:/i.test(built));
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});

test("ESPRESSO LAB ships as a self-contained English dogfood example", () => {
  const lab = join(root, "examples", "espresso-lab");
  assert.ok(existsSync(lab));
  const build = readFileSync(join(lab, "build.mjs"), "utf8");
  assert.ok(build.includes("buildAnatomyViewer") && build.includes("anatomy-viewer"));
  assert.ok(existsSync(join(lab, "anatomy.config.mjs")));
  assert.ok(existsSync(join(lab, "src", "parts.en.js")));
  assert.ok(readFileSync(join(lab, "anatomy.config.mjs"), "utf8").includes('language: "en"'));
  assert.ok(readFileSync(join(lab, "anatomy.config.mjs"), "utf8").includes("parts.en.js"));
  for (const removed of ["src/app.js", "src/styles.css", "src/index.template.html"]) assert.ok(!existsSync(join(lab, removed)), `${removed} should not be duplicated`);
  const html = readFileSync(join(lab, "index.html"), "utf8");
  assert.ok(html.includes("window.__ANATOMY_VIEW__") && html.includes("ESPRESSO LAB"));
  assert.ok(html.includes('"language":"en"') && html.includes("What is it?"));
});
