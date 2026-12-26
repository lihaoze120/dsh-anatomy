/** Instrument scales are computed from one range description so ticks, labels and needle agree. */
export function gaugeScale({ min = 0, max = 15, majorStep = 3, minorStep = 1, startDeg = -120, sweepDeg = 240, limit } = {}) {
  if (!(max > min) || !(majorStep > 0) || !(minorStep > 0) || !(sweepDeg > 0)) throw new Error("Invalid gauge range.");
  const angleOf = (value) => startDeg + ((value - min) / (max - min)) * sweepDeg;
  const ticks = [];
  const count = Math.round((max - min) / minorStep);
  for (let index = 0; index <= count; index++) {
    const value = min + index * minorStep;
    const major = Math.abs(value / majorStep - Math.round(value / majorStep)) < 1e-8;
    ticks.push({ value, angle: angleOf(value), major });
  }
  if (limit !== undefined && (limit < min || limit > max)) throw new Error("Gauge limit lies outside its range.");
  return { min, max, startDeg, sweepDeg, angleOf, ticks, limitAngle: limit === undefined ? undefined : angleOf(limit) };
}

export function pressureAtNeedle(value, scale) {
  const clamped = Math.min(scale.max, Math.max(scale.min, value));
  return scale.angleOf(clamped);
}

export function gaugeLabelValues(scale, majorStep) {
  const values = [];
  for (let value = scale.min; value <= scale.max + 1e-9; value += majorStep) values.push(Number(value.toFixed(8)));
  return values;
}
