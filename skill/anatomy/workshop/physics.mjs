/**
 * Deterministic view-plane rigid-body layer for Anatomy figures.
 * Coordinates in this API are SVG screen pixels (y down). Planck works in
 * metres, so the layer divides lengths by pxPerMeter and never exposes a
 * second coordinate system to figure authors. Only mechanisms belong here;
 * fluids, heat and readings stay in the figure's domain model.
 */
export function createPhysicsLayer(planck, { gravity = { x: 0, y: 9.81 }, hz = 120, pxPerMeter = 100, velocityIterations = 8, positionIterations = 4 } = {}) {
  if (!planck || !planck.World || !planck.Vec2 || !planck.RevoluteJoint || !planck.PrismaticJoint) throw new Error("A complete planck module is required.");
  if (!(hz >= 30 && hz <= 480) || !(pxPerMeter > 0)) throw new Error("Invalid physics configuration.");
  const world = new planck.World({ gravity: new planck.Vec2(gravity.x / pxPerMeter, gravity.y / pxPerMeter) });
  const fixedDt = 1 / hz;
  const ground = world.createBody({ type: "static", position: new planck.Vec2(0, 0) });
  const bodies = new Map();
  const joints = new Map();
  const previous = new Map();
  let accumulator = 0;
  let alpha = 0;
  let steps = 0;
  let beforeStep = null;

  const metres = (value) => value / pxPerMeter;
  const pixels = (value) => value * pxPerMeter;
  const vector = (value) => new planck.Vec2(metres(value.x), metres(value.y));
  const bodyOf = (id) => {
    if (id === "world" || id === "ground") return ground;
    const body = bodies.get(id);
    if (!body) throw new Error(`Unknown physics body: ${id}`);
    return body;
  };
  const jointOf = (id) => {
    const entry = joints.get(id);
    if (!entry) throw new Error(`Unknown physics joint: ${id}`);
    return entry;
  };
  const snapshot = () => {
    for (const [id, body] of bodies) {
      const p = body.getPosition();
      previous.set(id, { position: { x: pixels(p.x), y: pixels(p.y) }, angle: body.getAngle() });
    }
  };

  function addBody(id, { type = "dynamic", position, angle = 0, shape, density = 1, friction = 0.45, restitution = 0, linearDamping = 0.05, angularDamping = 0.12, fixedRotation = false } = {}) {
    if (bodies.has(id) || id === "world" || id === "ground") throw new Error(`Duplicate or reserved body id: ${id}`);
    if (!Array.isArray(position) || position.length !== 2 || !position.every(Number.isFinite)) throw new Error(`Body ${id}: position must be [x, y] px.`);
    if (!shape || !["circle", "box", "polygon"].includes(shape.type)) throw new Error(`Body ${id}: shape must be circle, box or polygon.`);
    const body = world.createBody({
      type: type === "static" ? "static" : "dynamic",
      position: vector({ x: position[0], y: position[1] }),
      angle,
      fixedRotation,
      linearDamping,
      angularDamping,
      allowSleep: false,
    });
    let fixtureShape;
    if (shape.type === "circle") {
      if (!(shape.radius > 0)) throw new Error(`Body ${id}: circle radius must be positive.`);
      fixtureShape = new planck.Circle(metres(shape.radius));
    } else if (shape.type === "box") {
      if (!(shape.width > 0) || !(shape.height > 0)) throw new Error(`Body ${id}: box width and height must be positive.`);
      const offset = shape.offset || { x: 0, y: 0 };
      fixtureShape = new planck.Box(metres(shape.width) / 2, metres(shape.height) / 2, new planck.Vec2(metres(offset.x), metres(offset.y)), 0);
    } else {
      if (!Array.isArray(shape.vertices) || shape.vertices.length < 3) throw new Error(`Body ${id}: polygon needs at least 3 vertices.`);
      fixtureShape = new planck.Polygon(shape.vertices.map(([x, y]) => new planck.Vec2(metres(x), metres(y))));
    }
    if (type !== "static") body.createFixture({ shape: fixtureShape, density, friction, restitution });
    bodies.set(id, body);
    return body;
  }

  function addRevolute(id, { a, b, anchor, enableLimit = false, lowerAngle = 0, upperAngle = 0, enableMotor = false, motorSpeed = 0, maxMotorTorque = 0 } = {}) {
    if (joints.has(id)) throw new Error(`Duplicate joint id: ${id}`);
    if (!Array.isArray(anchor) || anchor.length !== 2 || !anchor.every(Number.isFinite)) throw new Error(`Joint ${id}: anchor must be [x, y] px.`);
    const joint = world.createJoint(new planck.RevoluteJoint({ enableLimit, lowerAngle, upperAngle, enableMotor, motorSpeed, maxMotorTorque: maxMotorTorque / pxPerMeter }, bodyOf(a), bodyOf(b), vector({ x: anchor[0], y: anchor[1] })));
    joints.set(id, { kind: "revolute", joint });
    return joint;
  }

  function addPrismatic(id, { a, b, anchor, axis, enableLimit = false, lowerTranslation = 0, upperTranslation = 0, enableMotor = false, motorSpeed = 0, maxMotorForce = 0 } = {}) {
    if (joints.has(id)) throw new Error(`Duplicate joint id: ${id}`);
    if (!Array.isArray(anchor) || anchor.length !== 2 || !anchor.every(Number.isFinite)) throw new Error(`Joint ${id}: anchor must be [x, y] px.`);
    if (!Array.isArray(axis) || axis.length !== 2 || !axis.every(Number.isFinite) || Math.hypot(axis[0], axis[1]) < 1e-6) throw new Error(`Joint ${id}: axis must be a finite screen-space direction.`);
    const length = Math.hypot(axis[0], axis[1]);
    const direction = new planck.Vec2(axis[0] / length, axis[1] / length);
    const joint = world.createJoint(new planck.PrismaticJoint({ enableLimit, lowerTranslation: metres(lowerTranslation), upperTranslation: metres(upperTranslation), enableMotor, motorSpeed: metres(motorSpeed), maxMotorForce: maxMotorForce / pxPerMeter }, bodyOf(a), bodyOf(b), vector({ x: anchor[0], y: anchor[1] }), direction));
    joints.set(id, { kind: "prismatic", joint });
    return joint;
  }

  function setMotor(id, { speed, enabled = true, maxForce, maxTorque } = {}) {
    const { joint, kind } = jointOf(id);
    if (speed !== undefined) joint.setMotorSpeed(kind === "prismatic" ? metres(speed) : speed);
    if (enabled !== undefined) joint.enableMotor(enabled);
    if (kind === "prismatic" && maxForce !== undefined) joint.setMaxMotorForce(maxForce / pxPerMeter);
    if (kind === "revolute" && maxTorque !== undefined) joint.setMaxMotorTorque(maxTorque / pxPerMeter);
  }

  function applyForce(id, { x, y }, offset) {
    const body = bodyOf(id);
    if (offset) body.applyForce(vector({ x, y }), body.getWorldPoint(vector(offset)), true);
    else body.applyForceToCenter(vector({ x, y }), true);
  }

  function clearForces() {
    world.clearForces();
  }

  function stepFixed(dt = fixedDt) {
    snapshot();
    if (beforeStep) beforeStep(dt);
    world.step(dt, velocityIterations, positionIterations);
    steps += 1;
    alpha = 0;
  }

  function advance(dt) {
    accumulator += Math.max(0, Math.min(dt, 0.1));
    let count = 0;
    while (accumulator + 1e-12 >= fixedDt) {
      stepFixed(fixedDt);
      accumulator -= fixedDt;
      count += 1;
    }
    alpha = accumulator / fixedDt;
    return count;
  }

  function getPose(id, { interpolate = false, blend = alpha } = {}) {
    const body = bodyOf(id);
    const currentPosition = body.getPosition();
    const current = { position: { x: pixels(currentPosition.x), y: pixels(currentPosition.y) }, angle: body.getAngle() };
    if (!interpolate) return { ...current, angleDeg: current.angle * 180 / Math.PI };
    const old = previous.get(id) || current;
    return {
      position: { x: old.position.x + (current.position.x - old.position.x) * blend, y: old.position.y + (current.position.y - old.position.y) * blend },
      angle: old.angle + (current.angle - old.angle) * blend,
      angleDeg: (old.angle + (current.angle - old.angle) * blend) * 180 / Math.PI,
    };
  }

  function getJointState(id) {
    const { joint, kind } = jointOf(id);
    if (kind === "prismatic") {
      return { kind, translation: pixels(joint.getJointTranslation()), speed: pixels(joint.getJointSpeed()), reactionMagnitude: joint.getReactionForce(1 / fixedDt).length() * pxPerMeter };
    }
    return { kind, angle: joint.getJointAngle(), angleDeg: joint.getJointAngle() * 180 / Math.PI, speed: joint.getJointSpeed(), reactionMagnitude: joint.getReactionForce(1 / fixedDt).length() * pxPerMeter };
  }

  function getAnchorError(jointId) {
    const { joint, kind } = jointOf(jointId);
    const a = joint.getAnchorA();
    const b = joint.getAnchorB();
    return pixels(Math.hypot(a.x - b.x, a.y - b.y));
  }

  function getBodyIds() { return [...bodies.keys()]; }
  function getJointIds() { return [...joints.keys()]; }
  function getStepCount() { return steps; }
  function setBeforeStep(callback) {
    if (callback !== null && typeof callback !== "function") throw new Error("beforeStep must be a function or null.");
    beforeStep = callback;
  }
  return { world, ground, fixedDt, hz, pxPerMeter, get alpha() { return alpha; }, addBody, addRevolute, addPrismatic, setMotor, applyForce, clearForces, setBeforeStep, stepFixed, advance, getPose, getJointState, getAnchorError, getBodyIds, getJointIds, getStepCount };
}
