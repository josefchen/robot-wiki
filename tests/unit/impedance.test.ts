import { describe, expect, it } from 'vitest';
import {
  CRUSH_LIMIT_N,
  DEFAULT_PARAMS,
  SLIDER_SPECS,
  classifyOutcome,
  effectiveStiffness,
  simulateContact,
  steadyStateForce,
  type LabParams,
} from '@/lib/impedance';

const at = (over: Partial<LabParams>): LabParams => ({ ...DEFAULT_PARAMS, ...over });

describe('impedance contact lab physics', () => {
  it('defaults to the torque-controlled hardware option', () => {
    expect(DEFAULT_PARAMS.hardware).toBe('torque');
  });

  it('steady-state force tracks commanded stiffness, not environment stiffness', () => {
    const soft = steadyStateForce(at({ stiffnessKNPerM: 500 }));
    const hard = steadyStateForce(at({ stiffnessKNPerM: 2000 }));
    expect(soft).toBeGreaterThan(0);
    expect(hard).toBeCloseTo(soft * 4, 0);
    // The impedance point: the environment is 400 kN/m stiff, the
    // programmer's spring 800 N/m soft, and the steady force is near
    // K * d, set by the programmer.
    expect(steadyStateForce(DEFAULT_PARAMS)).toBeCloseTo(0.002 * 800, -1);
  });

  it('peak force increases with stiffness at fixed depth (the teaching move)', () => {
    const soft = simulateContact(at({ stiffnessKNPerM: SLIDER_SPECS.stiffness.min }));
    const hard = simulateContact(at({ stiffnessKNPerM: SLIDER_SPECS.stiffness.max }));
    expect(soft.peakForceN).toBeGreaterThan(0);
    expect(hard.peakForceN).toBeGreaterThan(soft.peakForceN);
    // Both numeric, finite, distinct.
    expect(Number.isFinite(soft.peakForceN)).toBe(true);
    expect(Number.isFinite(hard.peakForceN)).toBe(true);
    expect(soft.peakForceN).not.toBe(hard.peakForceN);
  });

  it('damping damps: higher D lowers the peak force', () => {
    const light = simulateContact(at({ dampingNPerM: 10 }));
    const heavy = simulateContact(at({ dampingNPerM: 400 }));
    expect(heavy.peakForceN).toBeLessThan(light.peakForceN);
  });

  it('the series-elastic spring lowers the effective contact stiffness and peak force', () => {
    expect(effectiveStiffness('sea')).toBeLessThan(effectiveStiffness('torque'));
    const sea = simulateContact(at({ hardware: 'sea' }));
    const torque = simulateContact(at({ hardware: 'torque' }));
    expect(sea.peakForceN).toBeLessThan(torque.peakForceN);
  });

  it('simulation is deterministic: identical inputs, identical trajectory', () => {
    const a = simulateContact(at({ stiffnessKNPerM: 1200, depthM: 0.003 }));
    const b = simulateContact(at({ stiffnessKNPerM: 1200, depthM: 0.003 }));
    expect(a.peakForceN).toBe(b.peakForceN);
    expect(a.steps.length).toBe(b.steps.length);
    expect(a.steps.at(-1)?.state.x).toBe(b.steps.at(-1)?.state.x);
  });

  it('the trace carries a visible non-zero force', () => {
    const run = simulateContact(DEFAULT_PARAMS);
    expect(run.steps.some((s) => s.forceN > 0)).toBe(true);
  });

  it('ramps prescribed depth to a finite wall force independent of both disabled gains', () => {
    for (const [depthM, force, outcome] of [
      [SLIDER_SPECS.depth.min, 20, 'success'], [0.0000625, 25, 'crushed'],
      [0.0001, 40, 'crushed'], [0.002, 800, 'crushed'], [SLIDER_SPECS.depth.max, 2400, 'crushed'],
    ] as const) {
      const params = at({ hardware: 'position', depthM });
      const run = simulateContact(params);
      expect(run.steps[0]?.forceN).toBe(0);
      expect(run.steps[100]?.forceN).toBeCloseTo(force / 2);
      expect(run.steps[200]?.forceN).toBeCloseTo(force);
      expect(run.peakForceN).toBeCloseTo(force);
      expect(run.steadyForceN).toBeCloseTo(force);
      expect(classifyOutcome(run)).toBe(outcome);
      expect(simulateContact({ ...params, stiffnessKNPerM: 20000, dampingNPerM: 0 })).toEqual(run);
    }
  });

  it('counts the peak even when the arm rebounds below the crush force', () => {
    const run = simulateContact(at({ stiffnessKNPerM: 1500, dampingNPerM: 0 }));
    expect(run.peakForceN).toBeGreaterThan(CRUSH_LIMIT_N);
    expect(run.steadyForceN).toBeLessThan(CRUSH_LIMIT_N);
    expect(run.steps.at(-1)?.state.t).toBeCloseTo(0.6);
    expect(run.steps.at(-1)?.forceN).not.toBeCloseTo(run.steadyForceN);
    expect(run.steps.at(-1)?.peakForceN).toBe(run.peakForceN);
    expect(classifyOutcome(run)).toBe('crushed');
    expect(classifyOutcome(simulateContact(DEFAULT_PARAMS))).toBe('success');
  });
});
