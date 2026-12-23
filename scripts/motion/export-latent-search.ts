/**
 * Exports the seeded planning run the "latent-search" clip draws: a
 * gripper finds each move by guessing, scoring and guessing again, as the
 * V-JEPA 2-AC planner does (arXiv:2506.09985v1, Sections 3.2 and 4.1 and
 * the robot planning appendix: cross-entropy method, 800 samples, 10
 * refinement steps, top 10 kept, one-move horizon, L1 feature distance,
 * small action limit, first action executed before planning again).
 *
 * It is a toy. The gripper is a point in the plane of the picture, x along
 * the table and z above it, in centimeters. Its "features" are FEATURES
 * fixed random curves of that point, standing in for a learned encoder's
 * summary of a camera image. The predictor is the same set of curves with
 * slightly wrong weights, so its imagined results carry a small error. Each
 * round draws SAMPLES guesses, not 800. The dump is deterministic, so a
 * re-run writes identical bytes.
 *
 *   node scripts/motion/export-latent-search.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seededRandom, type SeededRandom } from './random.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'scripts', 'motion', 'data', 'latent-search.json');

export const SEED = 1;
export const SAMPLES = 80;
export const KEPT = 10;
export const ROUNDS = 10;
/** The farthest one move may carry the gripper, cm. */
export const MOVE_LIMIT = 7.5;
/** The gripper has arrived when it is this close to the goal, cm. */
export const TOLERANCE = 1;
/** Guesses that would end lower than this above the table are drawn again, cm. */
export const LOWEST = 1;
const START: Point = [0, 8.5];
const GOAL: Point = [19.5, 4.4];
/** The cup under the goal, with room for a dot's width: guesses inside it are drawn again, cm. */
export const CUP = { left: 17.8, right: 22.2, top: 3.5 };
const FIRST_SPREAD = 5;
const FEATURES = 48;
/** The distance over which a feature changes noticeably, cm. */
const FEATURE_LENGTH = 14;
const PREDICTOR_ERROR = 0.02;
const MAX_MOVES = 8;

type Point = [number, number];
type FeatureMap = (point: Point) => number[];

export interface Round {
  /** Where each guessed move would put the gripper, cm. */
  guesses: Point[];
  /** L1 distance from each guess's imagined features to the goal photo's, averaged over the features. */
  scores: number[];
  /** Indices of the kept guesses, best first. */
  kept: number[];
  /** Root mean square distance of the guesses from their center, cm. */
  spread: number;
}

export interface Search {
  from: Point;
  rounds: Round[];
  /** The place the search settled on: the center of the last round's kept guesses. */
  move: Point;
  moveScore: number;
}

export interface LatentSearchExport {
  seed: number;
  samples: number;
  keptPerRound: number;
  moveLimit: number;
  start: Point;
  goal: Point;
  searches: Search[];
  end: Point;
}

const round = (value: number, digits = 4) => Number(value.toFixed(digits));
const roundPoint = ([x, z]: Point): Point => [round(x), round(z)];
export const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const center = (points: Point[]): Point => [mean(points.map((p) => p[0])), mean(points.map((p) => p[1]))];
const l1 = (a: number[], b: number[]) => mean(a.map((value, i) => Math.abs(value - b[i])));

/** The true features of a gripper place, and the predictor's slightly wrong copy of them. */
function buildFeatures(random: SeededRandom): { see: FeatureMap; imagine: FeatureMap } {
  const weights = Array.from({ length: FEATURES }, () => [random.normal(), random.normal(), random.normal()]);
  const wrong = weights.map((row) => row.map((w) => w + PREDICTOR_ERROR * random.normal()));
  const map = (rows: number[][]): FeatureMap => ([x, z]) =>
    rows.map(([a, b, c]) => Math.tanh((a * (x - GOAL[0] / 2) + b * (z - START[1])) / FEATURE_LENGTH + c));
  return { see: map(weights), imagine: map(wrong) };
}

/** Whether a guess would put the fingertips in the table or in the cup. */
export const blocked = ([x, z]: Point) => z < LOWEST || (x > CUP.left && x < CUP.right && z < CUP.top);

/** One search: guess, score, keep the best, guess again around them. */
function search(from: Point, imagine: FeatureMap, goal: number[], random: SeededRandom): Search {
  let middle: Point = [0, 0];
  let widths: Point = [FIRST_SPREAD, FIRST_SPREAD];
  const land = ([dx, dz]: Point): Point => [from[0] + dx, from[1] + dz];
  const rounds: Round[] = [];
  for (let r = 0; r < ROUNDS; r += 1) {
    const moves: Point[] = [];
    while (moves.length < SAMPLES) {
      const move: Point = [middle[0] + widths[0] * random.normal(), middle[1] + widths[1] * random.normal()];
      if (Math.hypot(...move) <= MOVE_LIMIT && !blocked(land(move))) moves.push(move);
    }
    const scores = moves.map((move) => l1(imagine(land(move)), goal));
    const kept = scores.map((_, i) => i).sort((a, b) => scores[a] - scores[b]).slice(0, KEPT);
    const best = kept.map((i) => moves[i]);
    const cloud = center(moves);
    rounds.push({
      guesses: moves.map((move) => roundPoint(land(move))),
      scores: scores.map((score) => round(score, 5)),
      kept,
      spread: round(Math.sqrt(mean(moves.map((move) => distance(move, cloud) ** 2))), 5),
    });
    middle = center(best);
    widths = [0, 1].map((axis) => Math.sqrt(mean(best.map((m) => (m[axis] - middle[axis]) ** 2)))) as Point;
  }
  const move = land(middle);
  return { from: roundPoint(from), rounds, move: roundPoint(move), moveScore: round(l1(imagine(move), goal), 5) };
}

export function buildLatentSearch(): LatentSearchExport {
  const random = seededRandom(SEED);
  const { see, imagine } = buildFeatures(random);
  const goal = see(GOAL);
  const searches: Search[] = [];
  let at = START;
  while (distance(at, GOAL) > TOLERANCE && searches.length < MAX_MOVES) {
    searches.push(search(at, imagine, goal, random));
    at = searches[searches.length - 1].move;
  }
  return {
    seed: SEED,
    samples: SAMPLES,
    keptPerRound: KEPT,
    moveLimit: MOVE_LIMIT,
    start: START,
    goal: GOAL,
    searches,
    end: at,
  };
}

export function buildLatentSearchJson(): string {
  return `${JSON.stringify(buildLatentSearch())}\n`;
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, buildLatentSearchJson());
  console.log(`latent search: wrote ${OUT}`);
}
