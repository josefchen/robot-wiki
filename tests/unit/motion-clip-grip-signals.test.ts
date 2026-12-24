import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildGripSignalsJson,
  GRIP,
  simulateGrip,
} from '../../scripts/motion/export-grip-signals';

/** The grip-signals clip's captions and method, held to the run they describe. */
const run = simulateGrip();
const { contactIndex: contact, squeezeIndex: squeezed } = run;
const last = run.time.length - 1;
const gapAt = (i: number) => run.leaderAsked[i] - run.leaderReached[i];
const mean = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;
/** The mean of a recording over the hold, after the squeeze is complete. */
const held = (values: number[]) => mean(values.slice(squeezed + 5));
/** The mean of a recording over the five samples up to first touch. */
const touched = (values: number[]) =>
  mean(values.slice(contact - 5, contact));

describe('grip-signals clip', () => {
  it('re-runs to the committed bytes', () => {
    const committed = readFileSync(
      join(__dirname, '../../scripts/motion/data/grip-signals.json'),
      'utf8',
    );
    expect(buildGripSignalsJson()).toBe(committed);
  });

  it('records one demonstration: every line agrees until first touch', () => {
    for (let i = 0; i < contact; i += 1) {
      expect(run.force[i]).toBe(0);
      expect(Math.abs(gapAt(i))).toBeLessThan(2);
      expect(Math.abs(run.handheld[i] - run.opening[i])).toBeLessThan(1);
      expect(Math.abs(run.headset[i] - run.opening[i])).toBeLessThan(3);
    }
  });

  it('opens a gap at the leader arm in proportion to the force', () => {
    for (let i = contact; i <= last; i += 1) {
      // The jaw's own lag while it moves adds at most a millimeter.
      expect(
        Math.abs(-gapAt(i) - run.force[i] / GRIP.jawStiffness),
      ).toBeLessThan(2);
    }
    expect(-held(run.leaderAsked) + held(run.leaderReached)).toBeCloseTo(20, 0);
    expect(run.force[last]).toBeCloseTo(15, 0);
    for (let i = contact + 1; i <= squeezed; i += 1) {
      expect(run.force[i]).toBeGreaterThanOrEqual(run.force[i - 1] - 0.05);
    }
  });

  it('nearly stops the recorded motion during the squeeze', () => {
    const change = (values: number[]) => touched(values) - held(values);
    // Before touch the fingers close 25 mm; in the squeeze under 1 mm.
    expect(run.opening[0] - run.opening[contact]).toBeCloseTo(25, 0);
    expect(run.opening[contact] - run.opening[last]).toBeLessThan(1);
    // The fingertips move less than the headset's tracking noise.
    expect(run.opening[contact] - run.opening[last]).toBeLessThan(
      GRIP.trackingNoise,
    );
    // The opening the hand asks for keeps closing, far past the cup.
    expect(change(run.leaderAsked)).toBeGreaterThan(20);
    // The soft fingers bend by about 4 to 5 mm, a fifth of the leader arm's gap.
    expect(change(run.handheld)).toBeGreaterThan(4);
    expect(change(run.handheld)).toBeLessThan(5);
  });
});
