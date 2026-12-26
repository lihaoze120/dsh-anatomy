export const TARGET = Object.freeze({ pressure: 9.0, temp: 93.0, dose: 18.0, yield: 36.0, time: 27.0 });
export const RAMP_TAU = 0.32;
export const FLOW_PLATEAU = TARGET.yield / (TARGET.time - RAMP_TAU);

export function resistanceFactor(grind = 0) {
  return 1 + grind * 0.22;
}

export function grindName(value) {
  return ["粗磨", "略粗", "标准", "略细", "细磨"][value + 2] || "标准";
}

export function createState(grind = 0) {
  return { phase: "idle", grind, time: 0, yield: 0, pressure: 0, temp: TARGET.temp, flow: 0, lever: 0, stop: "", resistance: resistanceFactor(grind) };
}

/** Pure deterministic step shared by the live loop and the verification hook. */
export function advanceModel(previous, dt) {
  const state = { ...previous };
  const brewing = state.phase === "brewing";
  const tau = brewing ? RAMP_TAU : 0.18;
  const targetPressure = brewing ? TARGET.pressure : 0;
  state.pressure += (targetPressure - state.pressure) * (1 - Math.exp(-dt / tau));
  if (state.pressure < 0.004) state.pressure = 0;
  state.lever += ((brewing ? 1 : 0) - state.lever) * (1 - Math.exp(-dt / 0.13));
  if (Math.abs(state.lever - (brewing ? 1 : 0)) < 0.002) state.lever = brewing ? 1 : 0;
  if (brewing) {
    state.time += dt;
    state.flow = FLOW_PLATEAU * (state.pressure / TARGET.pressure) / state.resistance;
    state.yield += state.flow * dt;
    const load = state.flow / FLOW_PLATEAU;
    const coolingTarget = TARGET.temp - 0.9 * load;
    state.temp += (coolingTarget - state.temp) * (1 - Math.exp(-dt / 1.25));
    if (state.yield >= TARGET.yield - 1e-9) {
      state.yield = TARGET.yield;
      state.flow = 0;
      state.phase = "done";
      state.stop = "target";
    }
  } else {
    state.flow = 0;
    state.temp += (TARGET.temp - state.temp) * (1 - Math.exp(-dt / 3.8));
    if (Math.abs(TARGET.temp - state.temp) < 0.004) state.temp = TARGET.temp;
  }
  return state;
}

export function isSettled(state) {
  return state.phase !== "brewing" && state.pressure === 0 && Math.abs(state.lever - 0) < 0.001 && Math.abs(state.temp - TARGET.temp) < 0.004;
}

export function verdictFor(state) {
  if (state.phase === "idle") return state.grind === 0 ? "就绪 · 18 g 咖啡粉压成粉饼 · 目标 36 g，约 27 s" : "就绪 · " + grindName(state.grind) + "改变粉饼阻力：阻力的相对值 " + Math.round(state.resistance * 100) + "%";
  if (state.phase === "brewing") return state.yield < 0.6 ? "预浸润 · 振动泵正在给管路建压，限压阀马上介入" : "萃取中 · 水泵建压，粉饼限流；细磨增加阻力，粗磨让流速更快";
  if (state.stop === "manual") return "提前停止 · 杯中 " + state.yield.toFixed(1) + " g / " + state.time.toFixed(1) + " s，未达到 36 g 目标";
  if (state.time < 25) return "偏快 · " + state.time.toFixed(1) + " s 达到 36 g。粉饼阻力偏低，可能萃取不足、偏酸";
  if (state.time > 30) return "偏慢 · " + state.time.toFixed(1) + " s 才达到 36 g。粉饼阻力偏高，可能过萃、偏苦";
  return "命中目标窗 · " + state.time.toFixed(1) + " s 达到 36 g，压力、阻力与流量配合良好";
}
