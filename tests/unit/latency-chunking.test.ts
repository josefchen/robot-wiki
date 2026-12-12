import { describe, expect, it } from 'vitest';
import { HANDOFF_TICK, MODE_VALUE, TRACE_TICKS, describeMix, mixedPosition, mixedTrace, pathOutcome } from '@/lib/latency-chunking';

describe('mixing the two paths around the post', () => {
  it('returns both original paths and their midpoint', () => {
    expect(mixedPosition(0)).toBe(-0.8);
    expect(mixedPosition(50)).toBe(0);
    expect(mixedPosition(100)).toBe(0.8);
    expect(mixedPosition(75)).toBeCloseTo(0.4);
  });

  it('classifies the two sides independently at the pen clearance', () => {
    expect(pathOutcome(mixedPosition(15))).toBe('passes to the right');
    expect(pathOutcome(mixedPosition(16))).toBe('hits the post');
    expect(pathOutcome(mixedPosition(84))).toBe('hits the post');
    expect(pathOutcome(mixedPosition(85))).toBe('passes to the left');
    expect(describeMix(0)).toContain('−0.80');
    expect(describeMix(50)).toContain('mixed position is 0.00');
  });

  it('starts on the original path and reaches the mixture in three ticks', () => {
    for (let left = 0; left <= 100; left += 1) {
      const trace = mixedTrace(left);
      expect(trace).toHaveLength(TRACE_TICKS);
      expect(trace.slice(0, HANDOFF_TICK).every(point => point.action === MODE_VALUE)).toBe(true);
      for (const point of trace.slice(HANDOFF_TICK + 2)) expect(point.action).toBeCloseTo(mixedPosition(left));
    }
  });
});
