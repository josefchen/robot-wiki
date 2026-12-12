import { describe, expect, it } from 'vitest';
import {
  HANDOFF_TICK,
  JERK_LIMIT,
  MAX_DELAY_MS,
  TICK_MS,
  TRACE_TICKS,
  executedTrace,
  modeShift,
  oldPlanVelocity,
  newPlanVelocity,
  passesJerkLimit,
  pauseTicks,
  replyTick,
  peakDeltaV,
} from '@/lib/execution-modes';

const DELAYS = [0, 50, 100, 150, 200];

describe('executedTrace', () => {
  it('returns one point per controller tick for every mode', () => {
    for (const mode of ['synchronous', 'naive', 'rtc'] as const) {
      const trace = executedTrace(mode, 120);
      expect(trace).toHaveLength(TRACE_TICKS);
      expect(trace[0].tick).toBe(0);
      expect(trace.at(-1)?.tick).toBe(TRACE_TICKS - 1);
    }
  });

  it('follows the old plan until braking starts or the reply is available', () => {
    for (const mode of ['synchronous', 'naive', 'rtc'] as const) {
      const trace = executedTrace(mode, 160);
      for (let t = 0; t < (mode === 'synchronous' ? HANDOFF_TICK - 4 : replyTick(160)); t += 1) {
        expect(trace[t].v).toBeCloseTo(oldPlanVelocity(t), 6);
      }
    }
  });

  it('synchronous mode holds exactly zero velocity for the pause window', () => {
    const trace = executedTrace('synchronous', 100);
    const zeros = trace.filter((p) => p.v === 0).length;
    expect(zeros).toBe(pauseTicks(100));
    expect(pauseTicks(100) * TICK_MS).toBe(100);
  });

  it('at zero delay every mode follows the uninterrupted plan, with no synchronous dip', () => {
    for (const mode of ['synchronous', 'naive', 'rtc'] as const) {
      const trace = executedTrace(mode, 0);
      for (const point of trace) {
        expect(point.v).toBeCloseTo(oldPlanVelocity(point.tick), 9);
      }
    }
  });

  it('both moving strategies wait on the same clock for the first usable reply', () => {
    for (let delay = 10; delay <= 200; delay += 10) {
      const arrival = 8 + Math.ceil(delay / 20);
      expect(replyTick(delay)).toBe(arrival);
      for (const mode of ['rtc','naive'] as const) {
        const trace = executedTrace(mode, delay);
        for (let tick = 0; tick < arrival; tick++) expect(trace[tick].v).toBeCloseTo(oldPlanVelocity(tick));
        expect(trace[arrival].v - oldPlanVelocity(arrival)).toBeCloseTo(modeShift(delay) / (mode === 'rtc' ? 5 : 1));
      }
      for (const mode of ['synchronous', 'naive', 'rtc'] as const) {
        const settled = executedTrace(mode, delay).slice(arrival + 4);
        for (const point of settled) expect(point.v).toBeCloseTo(newPlanVelocity(point.tick, delay));
      }
      const stopped = executedTrace('synchronous', delay).filter(p => p.v === 0);
      expect(stopped.map(p => p.tick)).toEqual(Array.from({length: arrival - 8}, (_, i) => i + 8));
    }
  });

  it('rtc mode never jumps harder than the blend allows', () => {
    const trace = executedTrace('rtc', 200);
    expect(peakDeltaV(trace)).toBeLessThan(JERK_LIMIT);
  });
});

describe('jerk-limit verdicts', () => {
  it('naive switching exceeds the limit at and beyond 100 ms', () => {
    expect(passesJerkLimit('naive', 0)).toBe(true);
    expect(passesJerkLimit('naive', 50)).toBe(true);
    expect(passesJerkLimit('naive', 100)).toBe(false);
    expect(passesJerkLimit('naive', MAX_DELAY_MS)).toBe(false);
  });

  it('rtc stays within the limit across the full 0-200 ms range', () => {
    for (const d of DELAYS) {
      expect(passesJerkLimit('rtc', d)).toBe(true);
    }
  });

  it('synchronous stays within the limit but pays dead time', () => {
    for (const d of DELAYS) {
      expect(passesJerkLimit('synchronous', d)).toBe(true);
    }
    expect(pauseTicks(200) * TICK_MS).toBe(200);
    expect(pauseTicks(0)).toBe(0);
  });
});

describe('peakDeltaV', () => {
  it('is the maximum per-tick velocity step', () => {
    const trace = [
      { tick: 0, v: 0.1 },
      { tick: 1, v: 0.4 },
      { tick: 2, v: 0.2 },
    ];
    expect(peakDeltaV(trace)).toBeCloseTo(0.3, 6);
  });
});
