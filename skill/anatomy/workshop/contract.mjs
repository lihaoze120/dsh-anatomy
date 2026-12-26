const ID = /^[a-z][a-zA-Z0-9-]*$/;
const KINDS = ["mechanical", "fluid", "thermal", "electrical", "optical", "signal", "structure", "decoration"];
const LINKS = ["rigid", "revolute", "sliding", "hydraulic", "thermal", "electrical", "optical", "signal"];
const EFFECTS = ["height", "rotation", "translation", "flow", "opening", "needle", "glow", "texture", "text"];
const PARAMETER_KINDS = ["specification", "target", "assumption", "derived"];
const CHECKS = ["model-test", "geometry-contact", "visual-closeup", "motion-sequence", "causal-readthrough", "responsive"];

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isText = (value) => typeof value === "string" && value.trim().length > 0;
const isFiniteNumber = (value) => typeof value === "number" && Number.isFinite(value);

function uniqueIds(items, label, errors) {
  if (!Array.isArray(items)) {
    errors.push(`${label} must be an array.`);
    return new Set();
  }
  const ids = new Set();
  for (const item of items) {
    if (!isObject(item) || !ID.test(item.id || "")) {
      errors.push(`${label} contains an item with an invalid id.`);
      continue;
    }
    if (ids.has(item.id)) errors.push(`Duplicate ${label} id: ${item.id}`);
    ids.add(item.id);
  }
  return ids;
}

/**
 * Validate the structure contract that must exist before a mechanism figure is built.
 * The contract deliberately describes relationships, not appearance: a renderer can
 * change while the same mechanisms, states, bindings and gates are checked again.
 */
export function validateMechanismContract(value) {
  const errors = [];
  if (!isObject(value)) return { ok: false, errors: ["Contract root must be an object."], summary: null };
  if (value.schemaVersion !== 1) errors.push("schemaVersion must be 1.");
  if (!isText(value.title)) errors.push("title is required.");
  if (!isText(value.principle)) errors.push("principle is required: state what causes what.");

  const parameterIds = uniqueIds(value.parameters, "parameters", errors);
  for (const parameter of Array.isArray(value.parameters) ? value.parameters : []) {
    if (!isObject(parameter)) continue;
    if (!isText(parameter.name)) errors.push(`Parameter ${parameter.id}: name is required.`);
    if (!isFiniteNumber(parameter.value)) errors.push(`Parameter ${parameter.id}: value must be a finite number.`);
    if (!isText(parameter.unit)) errors.push(`Parameter ${parameter.id}: unit is required.`);
    if (!PARAMETER_KINDS.includes(parameter.kind)) errors.push(`Parameter ${parameter.id}: kind must be one of ${PARAMETER_KINDS.join(", ")}.`);
    if (!isText(parameter.source)) errors.push(`Parameter ${parameter.id}: source is required.`);
  }

  const partIds = uniqueIds(value.parts, "parts", errors);
  for (const part of Array.isArray(value.parts) ? value.parts : []) {
    if (!isObject(part)) continue;
    if (!KINDS.includes(part.kind)) errors.push(`Part ${part.id}: unknown kind.`);
    if (!isText(part.role)) errors.push(`Part ${part.id}: role is required.`);
    if (part.parent !== undefined && !partIds.has(part.parent)) errors.push(`Part ${part.id}: parent ${part.parent} does not exist.`);
    if (part.joint !== undefined && !LINKS.includes(part.joint)) errors.push(`Part ${part.id}: unknown joint.`);
    if (part.anchor !== undefined && (!Array.isArray(part.anchor) || part.anchor.length !== 3 || !part.anchor.every(isFiniteNumber))) {
      errors.push(`Part ${part.id}: anchor must be [x, y, z].`);
    }
    if (part.motion !== undefined && !isText(part.motion)) errors.push(`Part ${part.id}: motion must name its state and transform.`);
  }

  const linkIds = uniqueIds(value.links, "links", errors);
  for (const link of Array.isArray(value.links) ? value.links : []) {
    if (!isObject(link)) continue;
    for (const end of ["from", "to"]) {
      const valueAtEnd = link[end];
      if (!isText(valueAtEnd) || !valueAtEnd.includes(".")) {
        errors.push(`Link ${link.id}: ${end} must be <part-id>.<port>.`);
        continue;
      }
      const [partId] = valueAtEnd.split(".");
      if (!partIds.has(partId)) errors.push(`Link ${link.id}: ${end} refers to missing part ${partId}.`);
    }
    if (!LINKS.includes(link.kind)) errors.push(`Link ${link.id}: unknown kind ${link.kind}.`);
  }

  const stateIds = uniqueIds(value.states, "states", errors);
  for (const state of Array.isArray(value.states) ? value.states : []) {
    if (!isObject(state)) continue;
    if (!isText(state.unit)) errors.push(`State ${state.id}: unit is required (use "1" for dimensionless).`);
    if (!isFiniteNumber(state.initial)) errors.push(`State ${state.id}: initial must be finite.`);
    if (state.range !== undefined) {
      if (!Array.isArray(state.range) || state.range.length !== 2 || !state.range.every(isFiniteNumber) || state.range[0] >= state.range[1]) {
        errors.push(`State ${state.id}: range must be [low, high] with low < high.`);
      } else if (isFiniteNumber(state.initial) && (state.initial < state.range[0] || state.initial > state.range[1])) {
        errors.push(`State ${state.id}: initial lies outside its range.`);
      }
    }
  }

  uniqueIds(value.controls, "controls", errors);
  for (const control of Array.isArray(value.controls) ? value.controls : []) {
    if (!isObject(control)) continue;
    if (!isText(control.label)) errors.push(`Control ${control.id}: label is required.`);
    if (!Array.isArray(control.affects) || control.affects.length === 0) errors.push(`Control ${control.id}: affects must list at least one state.`);
    else for (const target of control.affects) if (!stateIds.has(target)) errors.push(`Control ${control.id}: affects missing state ${target}.`);
    if (!isText(control.input)) errors.push(`Control ${control.id}: input is required.`);
  }

  uniqueIds(value.bindings, "bindings", errors);
  for (const binding of Array.isArray(value.bindings) ? value.bindings : []) {
    if (!isObject(binding)) continue;
    if (!stateIds.has(binding.state)) errors.push(`Binding ${binding.id}: state ${binding.state} does not exist.`);
    if (!EFFECTS.includes(binding.effect)) errors.push(`Binding ${binding.id}: unknown visual effect ${binding.effect}.`);
    if (!Array.isArray(binding.parts) || binding.parts.length === 0) errors.push(`Binding ${binding.id}: parts must list at least one part.`);
    else for (const part of binding.parts) if (!partIds.has(part)) errors.push(`Binding ${binding.id}: missing part ${part}.`);
    if (!isText(binding.observable)) errors.push(`Binding ${binding.id}: describe the visible result an observer can verify.`);
  }

  if (!Array.isArray(value.simplifications) || value.simplifications.length === 0 || !value.simplifications.every(isText)) {
    errors.push("simplifications must list at least one explicit modelling limit.");
  }

  const gateIds = uniqueIds(value.gates, "gates", errors);
  for (const gate of Array.isArray(value.gates) ? value.gates : []) {
    if (!isObject(gate)) continue;
    if (!CHECKS.includes(gate.kind)) errors.push(`Gate ${gate.id}: unknown kind ${gate.kind}.`);
    if (!isText(gate.description)) errors.push(`Gate ${gate.id}: description is required.`);
  }
  for (const required of ["model-test", "geometry-contact", "visual-closeup", "motion-sequence", "causal-readthrough"]) {
    if (!Array.isArray(value.gates) || !value.gates.some((gate) => gate && gate.kind === required)) {
      errors.push(`gates must include a ${required} check.`);
    }
  }

  const mechanicalParts = (Array.isArray(value.parts) ? value.parts : []).filter(part => part && (part.joint === "revolute" || part.joint === "sliding") && part.motion);
  if (mechanicalParts.length > 0 && !isObject(value.physics)) {
    errors.push("physics is required when parts declare revolute or sliding motion: name the engine, bodies, joints and limits.");
  }
  if (value.physics !== undefined) {
    const physics = value.physics;
    if (!isObject(physics)) errors.push("physics must be an object.");
    else {
      if (physics.engine !== "planck-viewplane") errors.push("physics.engine must be planck-viewplane.");
      if (!isText(physics.version)) errors.push("physics.version is required.");
      if (!Number.isInteger(physics.hz) || physics.hz < 30 || physics.hz > 480) errors.push("physics.hz must be an integer between 30 and 480.");
      if (!Array.isArray(physics.gravity) || physics.gravity.length !== 2 || !physics.gravity.every(isFiniteNumber)) errors.push("physics.gravity must be [x, y] in px/s².");
      if (!isFiniteNumber(physics.pxPerMeter) || physics.pxPerMeter <= 0) errors.push("physics.pxPerMeter must be positive.");
      const bodyIds = uniqueIds(physics.bodies, "physics.bodies", errors);
      for (const body of Array.isArray(physics.bodies) ? physics.bodies : []) {
        if (!isObject(body)) continue;
        if (!["dynamic", "static"].includes(body.type)) errors.push(`Physics body ${body.id}: type must be dynamic or static.`);
        if (!["circle", "box", "polygon"].includes(body.shape)) errors.push(`Physics body ${body.id}: shape must be circle, box or polygon.`);
        if (!Array.isArray(body.position) || body.position.length !== 2 || !body.position.every(isFiniteNumber)) errors.push(`Physics body ${body.id}: position [x, y] px is required.`);
        if (body.type === "dynamic" && !partIds.has(body.id)) errors.push(`Physics body ${body.id}: dynamic body must correspond to a named contract part.`);
      }
      uniqueIds(physics.joints, "physics.joints", errors);
      for (const joint of Array.isArray(physics.joints) ? physics.joints : []) {
        if (!isObject(joint)) continue;
        if (!["revolute", "prismatic"].includes(joint.kind)) errors.push(`Physics joint ${joint.id}: kind must be revolute or prismatic.`);
        if (!Array.isArray(joint.between) || joint.between.length !== 2) errors.push(`Physics joint ${joint.id}: between must be [parent, child].`);
        else for (const id of joint.between) if (id !== "world" && id !== "ground" && !bodyIds.has(id)) errors.push(`Physics joint ${joint.id}: missing physics body ${id}.`);
        if (!Array.isArray(joint.anchor) || joint.anchor.length !== 2 || !joint.anchor.every(isFiniteNumber)) errors.push(`Physics joint ${joint.id}: anchor [x, y] px is required.`);
        if (joint.kind === "prismatic" && (!Array.isArray(joint.axis) || joint.axis.length !== 2 || !joint.axis.every(isFiniteNumber) || Math.hypot(joint.axis[0], joint.axis[1]) < 1e-6)) errors.push(`Physics joint ${joint.id}: axis [x, y] must be a non-zero direction.`);
        if (joint.lower !== undefined && !isFiniteNumber(joint.lower)) errors.push(`Physics joint ${joint.id}: lower must be numeric.`);
        if (joint.upper !== undefined && !isFiniteNumber(joint.upper)) errors.push(`Physics joint ${joint.id}: upper must be numeric.`);
        if (!isText(joint.actuator)) errors.push(`Physics joint ${joint.id}: name the state or actuator that drives it.`);
      }
      for (const part of mechanicalParts) {
        if (part.kind === "mechanical" && !bodyIds.has(part.id)) errors.push(`Mechanical part ${part.id}: no physics body registered under the same id.`);
      }
    }
  }

  const summary = errors.length === 0
    ? {
        parameters: parameterIds.size,
        parts: partIds.size,
        links: linkIds.size,
        states: stateIds.size,
        bindings: Array.isArray(value.bindings) ? value.bindings.length : 0,
        gates: gateIds.size,
        physicsBodies: value.physics ? value.physics.bodies.length : 0,
        physicsJoints: value.physics ? value.physics.joints.length : 0,
      }
    : null;
  return { ok: errors.length === 0, errors, summary };
}

export function assertMechanismContract(value) {
  const result = validateMechanismContract(value);
  if (!result.ok) throw new Error(`Mechanism contract is invalid:\n- ${result.errors.join("\n- ")}`);
  return result.summary;
}
