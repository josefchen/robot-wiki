import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildChunkBlendingJson,
  CHUNK,
  EXECUTE,
  largestStep,
  SEED,
  simulate,
  SLIP,
  START,
  stepsToArrive,
} from '../../scripts/motion/export-chunk-blending';

const COMMITTED = readFileSync(
  join(__dirname, '../../scripts/motion/data/chunk-blending.json'),
  'utf8',
);

/** The last step the clip's first three beats show, counted from START. */
const BIG_LAST = 23;

/** The words of the clip rest on these claims about its run. */
describe('chunk-blending clip', () => {
  const run = simulate(SEED);

  it('re-exports the committed run byte for byte', () => {
    expect(buildChunkBlendingJson()).toBe(COMMITTED);
  });

  it('jumps at each of the three new plans beat 2 shows, and nowhere else', () => {
    const steps = Array.from({ length: BIG_LAST }, (_, i) => START + 1 + i);
    const move = (t: number) => Math.abs(run.switched[t] - run.switched[t - 1]);
    const atNewPlan = steps.filter((t) => t % EXECUTE === 0).map(move);
    const between = steps.filter((t) => t % EXECUTE !== 0).map(move);
    expect(atNewPlan).toHaveLength(3);
    expect(largestStep(run.switched)).toBe(Math.max(...atNewPlan));
    expect(Math.min(...atNewPlan)).toBeGreaterThan(1.9 * Math.max(...between));
  });

  it('averaging cuts the largest jump to about a quarter', () => {
    expect(largestStep(run.switched)).toBeCloseTo(2.4, 1);
    expect(largestStep(run.averaged)).toBeCloseTo(0.6, 1);
  });

  it('averages twelve plans at every step, the oldest weighing slightly more', () => {
    const t = START + 14;
    const covering = Array.from({ length: CHUNK }, (_, i) => t - CHUNK + 1 + i);
    const weights = covering.map((_, i) => Math.exp(-0.01 * i));
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    const mean = covering.reduce(
      (sum, made, i) => sum + (weights[i] / total) * run.plans[made][t - made],
      0,
    );
    expect(run.averaged[t]).toBeCloseTo(mean, 10);
    expect(weights[0] / weights[CHUNK - 1]).toBeCloseTo(1.12, 2);
  });

  it('reaches the dropped target after 3 steps switching and 8 averaging', () => {
    expect(stepsToArrive(run.switched, run.target)).toBe(3);
    expect(stepsToArrive(run.averaged, run.target)).toBe(8);
  });

  it('switching never waits longer than averaging, whenever the target drops', () => {
    for (let slip = SLIP - 3; slip < SLIP - 3 + EXECUTE; slip += 1) {
      const { target, switched, averaged } = simulate(SEED, slip);
      expect(stepsToArrive(switched, target, slip)).toBeLessThan(EXECUTE);
      expect(stepsToArrive(averaged, target, slip)).toBeGreaterThanOrEqual(8);
    }
  });

  it('switching catches up later than averaging if it runs whole plans', () => {
    const waits = Array.from({ length: CHUNK }, (_, i) => {
      const slip = 3 * CHUNK + i;
      const { target, switched } = simulate(SEED, slip, CHUNK);
      return stepsToArrive(switched, target, slip);
    });
    expect(Math.max(...waits)).toBe(11);
    const averagedWaits = Array.from({ length: CHUNK }, (_, i) => {
      const slip = 3 * CHUNK + i;
      const { target, averaged } = simulate(SEED, slip);
      return stepsToArrive(averaged, target, slip);
    });
    expect(new Set(averagedWaits)).toEqual(new Set([8, 9]));
  });

  it('averaging starts down first and arrives last', () => {
    const moved = (path: number[]) => {
      let step = SLIP;
      while (path[step] - path[SLIP - 1] > -0.5) step += 1;
      return step;
    };
    expect(moved(run.averaged)).toBeLessThan(moved(run.switched));
    expect(stepsToArrive(run.averaged, run.target)).toBeGreaterThan(
      stepsToArrive(run.switched, run.target),
    );
  });

  it('draws a typical seed', () => {
    const ratios = Array.from({ length: 1000 }, (_, i) => {
      const { switched, averaged } = simulate(i + 1);
      return largestStep(switched) / largestStep(averaged);
    }).sort((a, b) => a - b);
    expect(ratios[500]).toBeCloseTo(
      largestStep(run.switched) / largestStep(run.averaged),
      1,
    );
  });
});
