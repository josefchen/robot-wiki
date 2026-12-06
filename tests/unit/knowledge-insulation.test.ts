import { describe, expect, it } from 'vitest';
import {
  LAYER_COUNT,
  backboneSupervision,
  gradientBarrier,
  layerStates,
} from '@/lib/knowledge-insulation';

describe('layerStates', () => {
  it('returns one state per layer, bottom-up indexing', () => {
    const states = layerStates('forward', true, 0);
    expect(states).toHaveLength(LAYER_COUNT);
    expect(states[0].index).toBe(0);
    expect(states[LAYER_COUNT - 1].index).toBe(LAYER_COUNT - 1);
  });

  it('forward pass reaches layers bottom-up with sideways attention at reached layers', () => {
    const states = layerStates('forward', true, 3);
    for (const s of states) {
      const reached = s.index < 3;
      expect(s.reached).toBe(reached);
      expect(s.backboneActive).toBe(reached);
      expect(s.expertActive).toBe(reached);
      expect(s.sidewaysAttention).toBe(reached);
      expect(s.gradientCrosses).toBe(false);
    }
  });

  it('backward pass reaches layers top-down', () => {
    const states = layerStates('backward', true, 2);
    for (const s of states) {
      const reached = s.index >= LAYER_COUNT - 2;
      expect(s.reached).toBe(reached);
      expect(s.expertActive).toBe(reached);
    }
  });

  it('insulated backward pass keeps gradients out of the backbone', () => {
    const states = layerStates('backward', true, LAYER_COUNT);
    for (const s of states) {
      expect(s.backboneActive).toBe(false);
      expect(s.gradientCrosses).toBe(false);
    }
  });

  it('uninsulated backward pass lets gradients cross into every reached backbone layer', () => {
    const states = layerStates('backward', false, 3);
    for (const s of states) {
      const reached = s.index >= LAYER_COUNT - 3;
      expect(s.gradientCrosses).toBe(reached);
      expect(s.backboneActive).toBe(reached);
    }
  });

  it('clamps the step to the layer count', () => {
    const states = layerStates('forward', true, LAYER_COUNT + 5);
    expect(states.every((s) => s.reached)).toBe(true);
  });
});

describe('gradientBarrier', () => {
  it('is visible only in the insulated backward pass', () => {
    expect(gradientBarrier('backward', true)).toBe(true);
    expect(gradientBarrier('backward', false)).toBe(false);
    expect(gradientBarrier('forward', true)).toBe(false);
    expect(gradientBarrier('forward', false)).toBe(false);
  });
});

describe('backboneSupervision', () => {
  it('is FAST cross-entropy in the insulated backward pass', () => {
    expect(backboneSupervision('backward', true)).toBe('fast-cross-entropy');
  });

  it('keeps FAST supervision and adds the expert loss in the uninsulated backward pass', () => {
    expect(backboneSupervision('backward', false)).toBe('fast-and-expert');
  });

  it('has no gradient supervision during the forward pass', () => {
    expect(backboneSupervision('forward', true)).toBe('none');
  });
});
