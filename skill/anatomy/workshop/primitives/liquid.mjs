import { cylinder, solidSvg } from "../../kit/iso-kit.mjs";

const clampLiquid = (value, low, high) => Math.min(high, Math.max(low, value));

/** Height from mass for a straight-sided vessel. Volume is proportional to height. */
export function liquidHeight(mass, fullMass, fullHeight) {
  if (!(fullMass > 0) || !(fullHeight > 0)) throw new Error("fullMass and fullHeight must be positive.");
  return clampLiquid(mass / fullMass, 0, 1) * fullHeight;
}

/** Continuous geometry for one current height. Use this every animation frame, not a frame table. */
export function liquidCylinder({ cx, cy, radius, baseZ, height, projection, className = "coffee-liquid", stepsAround = 44 }) {
  if (!Number.isFinite(height) || height < 0) throw new Error("Liquid height must be non-negative and finite.");
  if (height < 0.08) return "";
  return solidSvg(cylinder(cx, cy, radius, baseZ, height, projection, stepsAround, Math.min(0.5, height / 8)), {
    tone: "mid",
    crease: "lo",
    className,
  });
}

/**
 * Pre-render real liquid-volume states. The caller swaps the liquid group's
 * innerHTML as mass changes; opacity or colour swaps are not a fill level.
 * This is the fallback/static-preview form. Real-time figures should call
 * liquidCylinder with the continuous height every frame.
 */
export function liquidFrames({ cx, cy, radius, baseZ, maxHeight, maxMass, steps = 72, projection, className = "coffee-liquid", stepsAround = 44 }) {
  if (!(maxHeight > 0) || !(maxMass > 0) || !Number.isInteger(steps) || steps < 1) throw new Error("Invalid liquid frame configuration.");
  return Array.from({ length: steps + 1 }, (_, index) => {
    const mass = (index / steps) * maxMass;
    const height = (index / steps) * maxHeight;
    const svg = liquidCylinder({ cx, cy, radius, baseZ, height, projection, className, stepsAround });
    return { mass, height, svg };
  });
}

export function frameForMass(frames, mass) {
  if (!Array.isArray(frames) || frames.length < 2) throw new Error("At least two liquid frames are required.");
  const fullMass = frames[frames.length - 1].mass;
  const index = Math.round(clampLiquid(mass / fullMass, 0, 1) * (frames.length - 1));
  return frames[index];
}
