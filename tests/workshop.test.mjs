import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as k from "../skill/anatomy/kit/iso-kit.mjs";
import { validateMechanismContract } from "../skill/anatomy/workshop/contract.mjs";
import { frameForMass, gaugeLabelValues, gaugeScale, liquidCylinder, liquidFrames, liquidHeight, pressureAtNeedle, revoluteTransform, stateTranslation } from "../skill/anatomy/workshop/primitives/index.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const temporary = [];
after(async () => { for (const dir of temporary) await rm(dir, { recursive: true, force: true }); });

const validContract = {
  schemaVersion: 1,
  title: "Test pump",
  principle: "A push moves a piston which lifts water.",
  parameters: [{ id: "pressure", name: "Pressure", value: 9, unit: "bar", kind: "target", source: "test" }],
  parts: [
    { id: "guide", kind: "structure", role: "fixed cylinder guide", anchor: [0, 0, 0] },
    { id: "piston", kind: "mechanical", role: "moving piston", parent: "guide", joint: "sliding", anchor: [0, 0, 2], motion: "mass -> z" },
  ],
  links: [{ id: "rod", from: "piston.top", to: "guide.rod", kind: "sliding" }],
  states: [{ id: "mass", unit: "g", initial: 0, range: [0, 36] }],
  controls: [{ id: "push", label: "Push", input: "button", affects: ["mass"] }],
  bindings: [{ id: "level", state: "mass", effect: "height", parts: ["piston"], observable: "liquid climbs the glass" }],
  simplifications: ["no friction"],
  gates: ["model-test", "geometry-contact", "visual-closeup", "motion-sequence", "causal-readthrough"].map((kind, index) => ({ id: `g${index}`, kind, description: kind })),
  physics: {
    engine: "planck-viewplane",
    version: "1.5.1",
    hz: 120,
    gravity: [0, 0],
    pxPerMeter: 100,
    bodies: [
      { id: "guide", type: "static", shape: "box", position: [100, 100] },
      { id: "piston", type: "dynamic", shape: "box", position: [100, 100] },
    ],
    joints: [{ id: "piston-slide", kind: "prismatic", between: ["guide", "piston"], anchor: [100, 100], axis: [0, -1], lower: 0, upper: 12, actuator: "push" }],
  },
};

test("mechanism contract accepts a complete structure and rejects dangling or decorative claims", () => {
  const good = validateMechanismContract(validContract);
  assert.equal(good.ok, true);
  assert.deepEqual(good.errors, []);
  assert.equal(good.summary.bindings, 1);
  assert.equal(good.summary.physicsBodies, 2);
  assert.equal(good.summary.physicsJoints, 1);

  const dangling = structuredClone(validContract);
  dangling.bindings[0].state = "ghost";
  dangling.bindings[0].parts = ["missing-part"];
  dangling.links[0].to = "ghost.port";
  const bad = validateMechanismContract(dangling);
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.some(message => message.includes("state ghost")));
  assert.ok(bad.errors.some(message => message.includes("missing part")));
  assert.ok(bad.errors.some(message => message.includes("to refers to missing part")));

  const duplicate = structuredClone(validContract);
  duplicate.parts.push({ ...duplicate.parts[0] });
  assert.ok(validateMechanismContract(duplicate).errors.some(message => message.includes("Duplicate parts id")));

  const noLimits = structuredClone(validContract);
  noLimits.simplifications = [];
  assert.ok(validateMechanismContract(noLimits).errors.some(message => message.includes("simplifications")));

  const noPhysics = structuredClone(validContract);
  delete noPhysics.physics;
  assert.ok(validateMechanismContract(noPhysics).errors.some(message => message.includes("physics is required")));

  const floating = structuredClone(validContract);
  floating.physics.joints[0].between[0] = "ghost";
  floating.physics.joints[0].axis = [0, 0];
  const floatingErrors = validateMechanismContract(floating).errors;
  assert.ok(floatingErrors.some(message => message.includes("missing physics body ghost")));
  assert.ok(floatingErrors.some(message => message.includes("non-zero direction")));
});

test("contract CLI exits zero for a valid file and one for a rejected file", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "anatomy-contract-"));
  temporary.push(dir);
  const cli = path.join(root, "skill", "anatomy", "workshop", "scripts", "check-contract.mjs");
  const goodFile = path.join(dir, "good.json");
  const badFile = path.join(dir, "bad.json");
  await writeFile(goodFile, JSON.stringify(validContract));
  await writeFile(badFile, JSON.stringify({ ...validContract, principle: "" }));
  const pass = spawnSync(process.execPath, [cli, goodFile], { encoding: "utf8" });
  assert.equal(pass.status, 0, pass.stderr);
  assert.match(pass.stdout, /Contract accepted/);
  const fail = spawnSync(process.execPath, [cli, badFile], { encoding: "utf8" });
  assert.equal(fail.status, 1);
  assert.match(fail.stderr, /principle is required/);
});

test("liquid frames use real volume geometry: mass grows monotonically into a taller column", () => {
  const P = { origin: [200, 200], scale: 1.2, azimuth: 39, elevation: 28.5 };
  assert.equal(liquidHeight(18, 36, 24), 12);
  assert.equal(liquidHeight(0, 36, 24), 0);
  assert.equal(liquidHeight(80, 36, 24), 24);
  const frames = liquidFrames({ cx: 10, cy: 20, radius: 12, baseZ: 3, maxHeight: 24, maxMass: 36, steps: 12, projection: P });
  assert.equal(frames.length, 13);
  assert.equal(frames[0].svg, "");
  assert.equal(frames[6].height, 12);
  assert.ok(frames[12].svg.includes("iso-solid coffee-liquid"));
  for (let index = 1; index < frames.length; index++) {
    assert.ok(frames[index].height > frames[index - 1].height);
    assert.ok(frames[index].svg.length > 0);
  }
  assert.equal(frameForMass(frames, 36).height, 24);
  assert.equal(frameForMass(frames, 18).height, 12);
  assert.notEqual(frameForMass(frames, 0).svg, frameForMass(frames, 36).svg);
  const continuous = liquidCylinder({ cx: 10, cy: 20, radius: 12, baseZ: 3, height: 12.37, projection: P });
  assert.ok(continuous.includes("iso-solid coffee-liquid"));
  assert.notEqual(continuous, liquidCylinder({ cx: 10, cy: 20, radius: 12, baseZ: 3, height: 12.35, projection: P }));
  assert.equal(liquidCylinder({ cx: 10, cy: 20, radius: 12, baseZ: 3, height: 0, projection: P }), "");
  assert.throws(() => liquidCylinder({ cx: 10, cy: 20, radius: 12, baseZ: 3, height: -1, projection: P }));
});

test("gauge ticks, labels and needle share one scale; limit is an angle not a decoration", () => {
  const scale = gaugeScale({ min: 0, max: 15, majorStep: 3, minorStep: 1, limit: 9 });
  assert.equal(scale.ticks.length, 16);
  assert.equal(scale.angleOf(0), -120);
  assert.equal(scale.angleOf(9), 24);
  assert.equal(scale.angleOf(15), 120);
  assert.equal(scale.limitAngle, 24);
  assert.deepEqual(gaugeLabelValues(scale, 3), [0, 3, 6, 9, 12, 15]);
  assert.equal(pressureAtNeedle(9, scale), 24);
  assert.equal(pressureAtNeedle(99, scale), 120);
  assert.equal(pressureAtNeedle(-3, scale), -120);
  assert.ok(scale.ticks.filter(tick => tick.major).every(tick => Math.abs(tick.value % 3) < 1e-9));
  assert.throws(() => gaugeScale({ limit: 20 }));
});

test("revolute pose keeps the pivot fixed and sliding offsets follow the supplied guide vector", () => {
  assert.equal(revoluteTransform([100.123, 50.456], 36), "rotate(36 100.12 50.46)");
  assert.equal(revoluteTransform([100, 50], 0), "rotate(0 100 50)");
  const p = [100, 50];
  for (const angle of [0, 12, 36, 90]) {
    const match = /^rotate\(([-\d.]+) ([-\d.]+) ([-\d.]+)\)$/.exec(revoluteTransform(p, angle));
    assert.ok(match);
    assert.equal(Number(match[2]), 100);
    assert.equal(Number(match[3]), 50);
  }
  assert.equal(stateTranslation([0, -2.5], 2), "translate(0 -5)");
  assert.throws(() => revoluteTransform([1], 0));
});
