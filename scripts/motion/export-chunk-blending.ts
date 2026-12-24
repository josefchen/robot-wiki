/**
 * Exports the seeded toy run the chunk-blending clip renders: one stream
 * of overlapping plans, executed in two ways.
 *
 * At every step a policy looks at the target and plans the next CHUNK
 * heights. Its view is off by a random amount and a random tilt, so two
 * plans never quite agree. "Switching" runs the newest plan for EXECUTE
 * moves, then takes a fresh one. "Averaging" is ACT's temporal
 * ensembling: it plans at every step and averages every plan that covers
 * the current step, with weight exp(-DECAY * i), where i = 0 is the
 * oldest plan. At SLIP the target drops, and only plans made from that
 * step on know about it.
 *
 *   node scripts/motion/export-chunk-blending.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seededRandom } from './random.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'scripts', 'motion', 'data', 'chunk-blending.json');

/** A clear, typical draw: its jump ratio is the median of 1,000 seeds. */
export const SEED = 7;
/** Moves in one plan. */
export const CHUNK = 12;
/** Moves the switching robot runs before it takes a fresh plan. */
export const EXECUTE = 6;
/** ACT's published decay. */
export const DECAY = 0.01;
/** The clip starts here, once every step is covered by CHUNK plans. */
export const START = CHUNK;
export const STEPS = 66;
/** The step at which the target drops, midway between two fresh plans. */
export const SLIP = START + 27;
export const DROP_CM = 8;
/** Standard deviations of a plan's height error and its tilt per move. */
export const OFFSET_CM = 1.1;
export const TILT_CM = 0.07;
/** A path has arrived once it is this close to the target after the drop. */
export const ARRIVED_CM = 2;

export interface Run {
  target: number[];
  /** plans[t][j] is the height planned at step t for step t + j. */
  plans: number[][];
  switched: number[];
  averaged: number[];
}

/** The target's height at a step, as it stands when seen at step `seen`. */
function targetHeight(step: number, seen: number, slip: number): number {
  const path = 1.5 * Math.sin((2 * Math.PI * (step - START)) / 36);
  return seen >= slip ? path - DROP_CM : path;
}

export function simulate(seed: number, slip = SLIP, execute = EXECUTE): Run {
  const random = seededRandom(seed);
  const steps = Array.from({ length: STEPS }, (_, t) => t);
  const plans = steps.map((t) => {
    const offset = OFFSET_CM * random.normal();
    const tilt = TILT_CM * random.normal();
    return Array.from(
      { length: CHUNK },
      (_, j) => targetHeight(t + j, t, slip) + offset + tilt * j,
    );
  });
  return {
    target: steps.map((t) => targetHeight(t, t, slip)),
    plans,
    switched: steps.map((t) => plans[t - (t % execute)][t % execute]),
    averaged: steps.map((t) => {
      const oldest = Math.max(0, t - CHUNK + 1);
      let sum = 0;
      let total = 0;
      for (let made = oldest; made <= t; made += 1) {
        const weight = Math.exp(-DECAY * (made - oldest));
        sum += weight * plans[made][t - made];
        total += weight;
      }
      return sum / total;
    }),
  };
}

/** The largest move up or down between neighboring steps before the drop. */
export function largestStep(path: number[], slip = SLIP): number {
  let largest = 0;
  for (let t = START + 1; t < slip; t += 1) {
    largest = Math.max(largest, Math.abs(path[t] - path[t - 1]));
  }
  return largest;
}

/** Steps after the drop until the path first comes close to the target. */
export function stepsToArrive(
  path: number[],
  target: number[],
  slip = SLIP,
): number {
  let step = slip;
  while (Math.abs(path[step] - target[step]) > ARRIVED_CM) step += 1;
  return step - slip;
}

const round = (value: number) => Number(value.toFixed(4));

export function buildChunkBlendingJson(): string {
  const run = simulate(SEED);
  const measure = (path: number[]) => ({
    largestStepCm: round(largestStep(path)),
    stepsToArrive: stepsToArrive(path, run.target),
  });
  const payload = {
    seed: SEED,
    chunk: CHUNK,
    execute: EXECUTE,
    decay: DECAY,
    start: START,
    slip: SLIP,
    dropCm: DROP_CM,
    arrivedCm: ARRIVED_CM,
    measures: {
      switched: measure(run.switched),
      averaged: measure(run.averaged),
    },
    target: run.target.map(round),
    switched: run.switched.map(round),
    averaged: run.averaged.map(round),
    plans: run.plans.map((plan) => plan.map(round)),
  };
  return `${JSON.stringify(payload)}\n`;
}

const isDirectRun =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, buildChunkBlendingJson());
  console.log(`chunk blending: wrote ${OUT}`);
}
