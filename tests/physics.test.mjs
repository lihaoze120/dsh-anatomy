import assert from "node:assert/strict";
import { test } from "node:test";
import * as planck from "../skill/anatomy/workshop/vendor/planck.mjs";
import { createPhysicsLayer } from "../skill/anatomy/workshop/physics.mjs";

test("revolute joint keeps a lever seated on its pin while its motor moves within the limit", () => {
  const layer = createPhysicsLayer(planck, { gravity: { x: 0, y: 0 }, hz: 120 });
  layer.addBody("frame", { type: "static", position: [400, 200], shape: { type: "circle", radius: 10 } });
  layer.addBody("lever", { position: [400, 200], shape: { type: "box", width: 80, height: 10, offset: { x: 30, y: 0 } }, density: 1, angularDamping: 0.2 });
  layer.addRevolute("pin", { a: "frame", b: "lever", anchor: [400, 200], enableLimit: true, lowerAngle: 0, upperAngle: 0.628, enableMotor: true, motorSpeed: 2, maxMotorTorque: 500 });
  for (let i = 0; i < 90; i++) layer.stepFixed();
  const open = layer.getPose("lever");
  const joint = layer.getJointState("pin");
  assert.ok(Math.hypot(open.position.x - 400, open.position.y - 200) < 0.05);
  assert.ok(layer.getAnchorError("pin") < 0.05);
  assert.ok(open.angleDeg >= 33 && open.angleDeg <= 38, `open angle ${open.angleDeg}`);
  assert.ok(joint.reactionMagnitude > 0 || open.angleDeg > 35);
  layer.setMotor("pin", { speed: -2, enabled: true });
  for (let i = 0; i < 120; i++) layer.stepFixed();
  const closed = layer.getPose("lever");
  assert.ok(Math.hypot(closed.position.x - 400, closed.position.y - 200) < 0.05);
  assert.ok(closed.angleDeg >= -1.5 && closed.angleDeg <= 2, `closed angle ${closed.angleDeg}`);
});

test("a missing joint lets gravity move a body; a seated body does not drift", () => {
  const free = createPhysicsLayer(planck, { gravity: { x: 0, y: 981 }, hz: 120 });
  free.addBody("knob", { position: [100, 100], shape: { type: "circle", radius: 6 }, density: 1 });
  for (let i = 0; i < 60; i++) free.stepFixed();
  const fallen = free.getPose("knob").position;
  assert.ok(fallen.y > 125, `unseated knob should fall, y=${fallen.y}`);

  const seated = createPhysicsLayer(planck, { gravity: { x: 0, y: 981 }, hz: 120 });
  seated.addBody("frame", { type: "static", position: [100, 100], shape: { type: "circle", radius: 6 } });
  seated.addBody("knob", { position: [100, 100], shape: { type: "circle", radius: 4 }, density: 1 });
  seated.addRevolute("seat", { a: "frame", b: "knob", anchor: [100, 100], enableLimit: true, lowerAngle: -0.05, upperAngle: 0.05, enableMotor: true, maxMotorTorque: 80 });
  for (let i = 0; i < 600; i++) seated.stepFixed();
  const held = seated.getPose("knob").position;
  assert.ok(Math.hypot(held.x - 100, held.y - 100) < 0.05, `seated drift ${JSON.stringify(held)}`);
  assert.ok(Math.abs(seated.getPose("knob").angleDeg) < 4);
});

test("prismatic joint constrains a piston to its guide axis and stroke limits", () => {
  const layer = createPhysicsLayer(planck, { gravity: { x: 0, y: 0 }, hz: 120 });
  layer.addBody("piston", { position: [300, 300], shape: { type: "box", width: 8, height: 30 }, density: 1 });
  layer.addPrismatic("slide", { a: "world", b: "piston", anchor: [300, 300], axis: [0, -1], enableLimit: true, lowerTranslation: 0, upperTranslation: 12, enableMotor: true, motorSpeed: 30, maxMotorForce: 100 });
  for (let i = 0; i < 60; i++) layer.stepFixed();
  const up = layer.getPose("piston");
  assert.ok(Math.abs(up.position.x - 300) < 0.05);
  assert.ok(up.position.y <= 288.5 && up.position.y >= 287, `piston up y=${up.position.y}`);
  assert.equal(up.angleDeg, 0);
  layer.setMotor("slide", { speed: -30, enabled: true, maxForce: 100 });
  for (let i = 0; i < 90; i++) layer.stepFixed();
  const down = layer.getPose("piston");
  assert.ok(Math.abs(down.position.x - 300) < 0.05);
  assert.ok(down.position.y >= 299.5 && down.position.y <= 300.3, `piston down y=${down.position.y}`);
});

test("fixed-step simulation is deterministic and exposes interpolation", () => {
  const make = () => {
    const layer = createPhysicsLayer(planck, { gravity: { x: 0, y: 981 }, hz: 120 });
    layer.addBody("weight", { position: [200, 100], shape: { type: "circle", radius: 5 }, density: 1 });
    return layer;
  };
  const a = make(), b = make();
  for (let i = 0; i < 100; i++) { a.stepFixed(); b.stepFixed(); }
  assert.deepEqual(a.getPose("weight"), b.getPose("weight"));
  const before = a.getPose("weight", { interpolate: false });
  a.stepFixed();
  const old = a.getPose("weight", { interpolate: true, blend: 0 });
  const mid = a.getPose("weight", { interpolate: true, blend: 0.5 });
  const next = a.getPose("weight", { interpolate: false });
  assert.deepEqual(old, before);
  assert.ok(mid.position.y > old.position.y && mid.position.y < next.position.y);
});
