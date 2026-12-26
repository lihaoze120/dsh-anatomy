const clean = (value) => Math.round(value * 100) / 100;

/**
 * Rotation for a member whose axle is parallel to the viewing direction.
 * The pivot MUST be the centre of a pin that belongs to a fixed mount; the
 * rotating body is drawn in its closed, seated rest pose before applying this.
 */
export function revoluteTransform(pivot, angleDegrees) {
  if (!Array.isArray(pivot) || pivot.length !== 2 || !pivot.every(Number.isFinite)) throw new Error("pivot must be [x, y] in screen space.");
  if (!Number.isFinite(angleDegrees)) throw new Error("angleDegrees must be finite.");
  return `rotate(${clean(angleDegrees)} ${clean(pivot[0])} ${clean(pivot[1])})`;
}

/** Translate a moving pin, valve stem or piston along a world-space state offset. */
export function stateTranslation(vector, offset) {
  if (!Array.isArray(vector) || vector.length !== 2 || !vector.every(Number.isFinite) || !Number.isFinite(offset)) throw new Error("vector [dx, dy] and offset must be finite.");
  return `translate(${clean(vector[0] * offset)} ${clean(vector[1] * offset)})`;
}
