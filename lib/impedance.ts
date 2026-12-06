/**
 * Contact force for a prescribed-position press and two impedance controllers.
 * The torque drive follows m x'' = K(d − x) − D x' − k_eff max(x, 0).
 * The series-elastic illustration combines the wall and drive springs in
 * series. The ideal position drive prescribes x directly. Throughout a run
 * the contact spring stays intact so the force demand can be compared with
 * the vial's assumed threshold. No fracture or actuator saturation is modeled.
 */

export type HardwareMode = 'position' | 'torque' | 'sea';

/** Rigid-environment contact stiffness, N/m. The "rigid surface" the lab
 * presses into; high enough that the programmed impedance, not the
 * environment, dominates the closed loop in torque mode. */
export const ENVIRONMENT_STIFFNESS_N_PER_M = 400000;

/** Series spring stiffness in the sea mode, N/m. Soft relative to the
 * environment, per the SEA design point. */
export const SEA_SPRING_STIFFNESS_N_PER_M = 800;

/** Effective moving mass at the contact, kg. */
export const EFFECTIVE_MASS_KG = 4;

/** The object's crush limit readout line, N. */
export const CRUSH_LIMIT_N = 25;

export interface LabParams {
  /** Commanded penetration depth d, m (the slider). */
  depthM: number;
  /** Desired stiffness K, N/m (the slider). */
  stiffnessKNPerM: number;
  /** Desired damping D, N·s/m (the slider). */
  dampingNPerM: number;
  /** Hardware selection. */
  hardware: HardwareMode;
}

export const DEFAULT_PARAMS: LabParams = {
  depthM: 0.002,
  stiffnessKNPerM: 800,
  dampingNPerM: 40,
  hardware: 'torque',
};

/** Effective contact stiffness for a mode: the environment alone, or the
 * environment series-combined with the SEA spring. */
export function effectiveStiffness(hardware: HardwareMode): number {
  if (hardware !== 'sea') return ENVIRONMENT_STIFFNESS_N_PER_M;
  const ke = ENVIRONMENT_STIFFNESS_N_PER_M;
  const ks = SEA_SPRING_STIFFNESS_N_PER_M;
  return 1 / (1 / ke + 1 / ks);
}

export interface ContactState {
  /** Actual penetration into the surface, m (x > 0 inside). */
  x: number;
  /** Penetration rate, m/s. */
  xDot: number;
  /** Simulated seconds. */
  t: number;
}

export interface ContactStep {
  state: ContactState;
  /** Contact force this instant, N (>= 0; zero off the surface). */
  forceN: number;
  /** Largest force through this sample, including intermediate integration steps. */
  peakForceN: number;
}

/** Force at static balance. An undamped run can continue to oscillate around it. */
export function steadyStateForce(params: LabParams): number {
  if (params.hardware === 'position') return ENVIRONMENT_STIFFNESS_N_PER_M * params.depthM;
  const kEff = effectiveStiffness(params.hardware);
  return (kEff * params.stiffnessKNPerM * params.depthM) / (kEff + params.stiffnessKNPerM);
}

/** Fixed semi-implicit Euler step for the torque and series-elastic drives. */
function step(state: ContactState, params: LabParams, kEff: number, dt: number): ContactState {
  const contact = kEff * Math.max(0, state.x);
  const drive = params.stiffnessKNPerM * (params.depthM - state.x) - params.dampingNPerM * state.xDot;
  const accel = (drive - contact) / EFFECTIVE_MASS_KG;
  const xDot = state.xDot + accel * dt;
  const x = state.x + xDot * dt;
  return { x, xDot, t: state.t + dt };
}

export interface ContactRun {
  steps: ContactStep[];
  /** Peak contact force over the run, N. */
  peakForceN: number;
  /** Steady-state (settled) force, N. */
  steadyForceN: number;
}

/** Simulate the contact from a fresh approach for a fixed horizon.
 * Deterministic: fixed substep count and dt. */
export function simulateContact(params: LabParams): ContactRun {
  const dt = 0.0002;
  const steps = Math.round(0.6 / dt);
  const kEff = effectiveStiffness(params.hardware);
  const position = params.hardware === 'position';
  const rampSeconds = 0.2;
  let state: ContactState = { x: position ? 0 : -0.0005, xDot: 0, t: 0 };
  const trace: ContactStep[] = [];
  let peak = 0;
  for (let i = 0; i <= steps; i++) {
    if (position) {
      const t = i * dt;
      state = {
        x: params.depthM * Math.min(t / rampSeconds, 1),
        xDot: t < rampSeconds ? params.depthM / rampSeconds : 0,
        t,
      };
    }
    const force = kEff * Math.max(0, state.x);
    peak = Math.max(peak, force);
    if (i % 5 === 0) trace.push({ state, forceN: force, peakForceN: peak });
    if (!position && i < steps) state = step(state, params, kEff, dt);
  }
  return {
    steps: trace,
    peakForceN: peak,
    steadyForceN: steadyStateForce(params),
  };
}

export type TaskOutcome = 'success' | 'crushed';

export function classifyOutcome(run: ContactRun): TaskOutcome {
  return run.peakForceN >= CRUSH_LIMIT_N ? 'crushed' : 'success';
}

/** Slider specs, shared by the component and the tests. */
export const SLIDER_SPECS = {
  depth: { min: 0.00005, max: 0.006, step: 0.00005 },
  stiffness: { min: 100, max: 20000, step: 100 },
  damping: { min: 0, max: 400, step: 10 },
} as const;
