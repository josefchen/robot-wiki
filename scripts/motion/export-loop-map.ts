/**
 * Exports the mapping run the loop-map clip draws: a robot drives once
 * around a block of corridors, its map bends as its measured motion goes
 * wrong, and one recognized door pulls the whole map back.
 *
 * 1. The drive. The robot follows the middle of a corridor loop and passes
 *    its start again. Every STEP_M it measures how far it moved and turned.
 *    Each turn comes up short by TURN_SHORT, on top of small random errors.
 * 2. The map. At every scan a ring of lidar rays meets the walls. A map dot
 *    is one ray's end, placed from where the robot believes it stands.
 * 3. The correction. On its second pass the robot measures its place
 *    against the door it already mapped. That adds one constraint between
 *    two poses, and a pose graph over all poses is solved by least squares
 *    (Gauss-Newton), as a SLAM back end does.
 *
 * The correction on screen eases in, so the graph is also solved with the
 * door's constraint partly closed, at SHARES steps from open to closed.
 *
 *   node scripts/motion/export-loop-map.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seededRandom } from './random.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'scripts', 'motion', 'data', 'loop-map.json');

export const SEED = 5;
/** The building: outer size and corridor width, meters. */
export const WIDTH_M = 24;
export const DEPTH_M = 10.6;
export const CORRIDOR_M = 2.4;
/** The door in the block's lower wall: its hinge and its width, meters. */
export const DOOR = { hinge: 4.7, width: 1.2 };
/** Where the drive starts along the lower corridor, and how far it runs past its start. */
const START_X = 3.2;
const OVERLAP_M = 5.2;
const CORNER_RADIUS_M = 1.1;
export const STEP_M = 0.4;
/** The share of every turn the robot's own measurement misses. */
export const TURN_SHORT = 0.05;
/** Random errors: heading per meter, and distance as a share. */
const HEADING_NOISE = 0.0035;
const DISTANCE_NOISE = 0.01;
/** Lidar: one ring of rays at every second pose. */
export const RAYS = 36;
const SCAN_EVERY = 2;
export const RANGE_M = 4.6;
const RANGE_NOISE_M = 0.02;
/** What the back end assumes about one step: noise per radian turned, per meter, and a floor. */
const ASSUMED_TURN = 0.06;
const ASSUMED_DRIFT = 0.004;
const ASSUMED_DISTANCE = 0.02;
const DOOR_NOISE = { place: 0.02, heading: 0.005 };
/** Steps of the partly closed graph, from open (0) to closed (1). */
export const SHARES = 20;

export type Pose = [x: number, y: number, heading: number];
type Point = [number, number];
type Segment = [Point, Point];

const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

/** b seen from a. */
export function between(a: Pose, b: Pose): Pose {
  const c = Math.cos(a[2]);
  const s = Math.sin(a[2]);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return [c * dx + s * dy, -s * dx + c * dy, wrap(b[2] - a[2])];
}

/** The pose reached by moving by `step` from `a`. */
export function compose(a: Pose, step: Pose): Pose {
  const c = Math.cos(a[2]);
  const s = Math.sin(a[2]);
  return [a[0] + c * step[0] - s * step[1], a[1] + s * step[0] + c * step[1], wrap(a[2] + step[2])];
}

/** The true drive: the corridor's middle line with rounded corners, sampled every STEP_M. */
function drive(): Pose[] {
  const left = CORRIDOR_M / 2;
  const low = CORRIDOR_M / 2;
  const right = WIDTH_M - CORRIDOR_M / 2;
  const high = DEPTH_M - CORRIDOR_M / 2;
  const r = CORNER_RADIUS_M;
  const across = right - left - 2 * r;
  const up = high - low - 2 * r;
  const arc = (Math.PI / 2) * r;
  const loop = 2 * (across + up) + 4 * arc;
  const legs: Array<{ length: number; at: (s: number) => Pose }> = [
    { length: across, at: (s) => [left + r + s, low, 0] },
    { length: arc, at: (s) => [right - r + r * Math.sin(s / r), low + r - r * Math.cos(s / r), s / r] },
    { length: up, at: (s) => [right, low + r + s, Math.PI / 2] },
    { length: arc, at: (s) => [right - r + r * Math.cos(s / r), high - r + r * Math.sin(s / r), Math.PI / 2 + s / r] },
    { length: across, at: (s) => [right - r - s, high, Math.PI] },
    { length: arc, at: (s) => [left + r - r * Math.sin(s / r), high - r + r * Math.cos(s / r), Math.PI + s / r] },
    { length: up, at: (s) => [left, high - r - s, -Math.PI / 2] },
    { length: arc, at: (s) => [left + r - r * Math.cos(s / r), low + r - r * Math.sin(s / r), -Math.PI / 2 + s / r] },
  ];
  const at = (distance: number): Pose => {
    let s = ((distance % loop) + loop) % loop;
    for (const leg of legs) {
      if (s <= leg.length) return leg.at(s);
      s -= leg.length;
    }
    return legs[0].at(0);
  };
  const from = START_X - (left + r);
  const count = Math.floor((loop + OVERLAP_M) / STEP_M);
  return Array.from({ length: count + 1 }, (_, i) => at(from + i * STEP_M));
}

/** Cupboards against the outer wall, and how far they stand into the corridor, meters. */
const CUPBOARD_M = 0.45;
const CUPBOARDS = { low: [13.2, 15.6], right: [4.2, 6], high: [15.8, 12.6], left: [6.6, 4.8] } as const;

/** The building's walls as lines: the outer wall with its cupboards, and the block, open at the door. */
export function wallLines(): Point[][] {
  const c = CORRIDOR_M;
  const d = CUPBOARD_M;
  const { low, right, high, left } = CUPBOARDS;
  const outer: Point[] = [
    [0, 0], [low[0], 0], [low[0], d], [low[1], d], [low[1], 0],
    [WIDTH_M, 0], [WIDTH_M, right[0]], [WIDTH_M - d, right[0]], [WIDTH_M - d, right[1]], [WIDTH_M, right[1]],
    [WIDTH_M, DEPTH_M], [high[0], DEPTH_M], [high[0], DEPTH_M - d], [high[1], DEPTH_M - d], [high[1], DEPTH_M],
    [0, DEPTH_M], [0, left[0]], [d, left[0]], [d, left[1]], [0, left[1]], [0, 0],
  ];
  const block: Point[] = [
    [DOOR.hinge + DOOR.width, c], [WIDTH_M - c, c], [WIDTH_M - c, DEPTH_M - c],
    [c, DEPTH_M - c], [c, c], [DOOR.hinge, c],
  ];
  return [outer, block];
}

/** The door stands open at a right angle, into the block, and its leaf blocks the lidar. */
export const DOOR_LEAF: Segment = [[DOOR.hinge, CORRIDOR_M], [DOOR.hinge, CORRIDOR_M + DOOR.width]];

function walls(): Segment[] {
  return [...wallLines().flatMap((line) => line.slice(1).map((end, i): Segment => [line[i], end])), DOOR_LEAF];
}

/** Distance along a ray to the nearest wall, or null past the lidar's range. */
function cast(from: Point, angle: number, segments: Segment[]): number | null {
  const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
  let nearest = RANGE_M;
  for (const [[ax, ay], [bx, by]] of segments) {
    const [ex, ey] = [bx - ax, by - ay];
    const cross = dx * ey - dy * ex;
    if (Math.abs(cross) < 1e-12) continue;
    const t = ((ax - from[0]) * ey - (ay - from[1]) * ex) / cross;
    const u = ((ax - from[0]) * dy - (ay - from[1]) * dx) / cross;
    if (t > 0 && t < nearest && u >= 0 && u <= 1) nearest = t;
  }
  return nearest < RANGE_M ? nearest : null;
}

interface Edge {
  a: number;
  b: number;
  z: Pose;
  /** One over the variance of x, y and heading. */
  weight: Pose;
}

/** Solve a dense symmetric positive definite system by Cholesky, in place. */
function solve(matrix: Float64Array[], rhs: Float64Array): Float64Array {
  const n = rhs.length;
  for (let j = 0; j < n; j += 1) {
    const row = matrix[j];
    for (let k = 0; k < j; k += 1) {
      const factor = row[k];
      if (factor === 0) continue;
      for (let i = j; i < n; i += 1) matrix[i][j] -= matrix[i][k] * factor;
    }
    const pivot = Math.sqrt(row[j]);
    for (let i = j; i < n; i += 1) matrix[i][j] /= pivot;
  }
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k < i; k += 1) rhs[i] -= matrix[i][k] * rhs[k];
    rhs[i] /= matrix[i][i];
  }
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let k = i + 1; k < n; k += 1) rhs[i] -= matrix[k][i] * rhs[k];
    rhs[i] /= matrix[i][i];
  }
  return rhs;
}

/** Gauss-Newton on a planar pose graph with the first pose held still. */
export function optimize(start: Pose[], edges: Edge[], iterations = 6): Pose[] {
  let poses = start.map((p) => [...p] as Pose);
  const size = 3 * (poses.length - 1);
  for (let round = 0; round < iterations; round += 1) {
    const matrix = Array.from({ length: size }, () => new Float64Array(size));
    const rhs = new Float64Array(size);
    for (const { a, b, z, weight } of edges) {
      const [xa, xb] = [poses[a], poses[b]];
      const [c, s] = [Math.cos(xa[2]), Math.sin(xa[2])];
      const [dx, dy] = [xb[0] - xa[0], xb[1] - xa[1]];
      const seen = between(xa, xb);
      const error = [seen[0] - z[0], seen[1] - z[1], wrap(seen[2] - z[2])];
      // Rows: the three errors. Columns: x, y, heading of pose a, then of pose b.
      const jacobian = [
        [-c, -s, -s * dx + c * dy, c, s, 0],
        [s, -c, -c * dx - s * dy, -s, c, 0],
        [0, 0, -1, 0, 0, 1],
      ];
      const columns = [0, 1, 2].map((k) => 3 * (a - 1) + k).concat([0, 1, 2].map((k) => 3 * (b - 1) + k));
      for (let i = 0; i < 6; i += 1) {
        if (columns[i] < 0) continue;
        for (let row = 0; row < 3; row += 1) {
          rhs[columns[i]] -= jacobian[row][i] * weight[row] * error[row];
          for (let j = 0; j < 6; j += 1) {
            if (columns[j] < 0) continue;
            matrix[columns[i]][columns[j]] += jacobian[row][i] * weight[row] * jacobian[row][j];
          }
        }
      }
    }
    const step = solve(matrix, rhs);
    poses = poses.map((pose, i) =>
      i === 0 ? pose : [
        pose[0] + step[3 * (i - 1)],
        pose[1] + step[3 * (i - 1) + 1],
        wrap(pose[2] + step[3 * (i - 1) + 2]),
      ],
    );
  }
  return poses;
}

export interface Scan {
  /** The pose the scan was taken from. */
  pose: number;
  /** Ray ends seen from the robot, meters. */
  hits: Point[];
}

export interface Run {
  truth: Pose[];
  odometry: Pose[];
  scans: Scan[];
  /** The poses that see the door on the first and the second pass. */
  first: number;
  second: number;
  /** The graph solved with the door's constraint closed by i / SHARES. */
  closing: Pose[][];
}

/** The pose nearest to the door among poses from..to. */
function nearestToDoor(truth: Pose[], from: number, to: number): number {
  const x = DOOR.hinge + DOOR.width / 2;
  let best = from;
  for (let i = from; i <= to; i += 1) {
    if (Math.hypot(truth[i][0] - x, truth[i][1] - CORRIDOR_M) < Math.hypot(truth[best][0] - x, truth[best][1] - CORRIDOR_M)) {
      best = i;
    }
  }
  return best;
}

/**
 * How far off the back end thinks each measured turn may be. By default it
 * doubts turning most, which is where this robot's error sits. With
 * `evenly` it spreads the same total doubt over every step.
 */
function headingDoubt(measured: Pose[], evenly: boolean): number[] {
  const doubt = measured.map(([, , turn]) => Math.hypot(ASSUMED_TURN * turn, ASSUMED_DRIFT * STEP_M));
  if (!evenly) return doubt;
  const even = Math.sqrt(doubt.reduce((sum, d) => sum + d * d, 0) / doubt.length);
  return doubt.map(() => even);
}

export function simulate(seed = SEED, evenly = false): Run {
  const random = seededRandom(seed);
  const truth = drive();
  const steps = truth.slice(1).map((pose, i) => between(truth[i], pose));
  const measured = steps.map(([dx, dy, turn]): Pose => {
    const stretch = 1 + DISTANCE_NOISE * random.normal();
    return [
      dx * stretch, dy * stretch,
      turn * (1 - TURN_SHORT) + HEADING_NOISE * Math.sqrt(STEP_M) * random.normal(),
    ];
  });
  const odometry: Pose[] = [truth[0]];
  for (const step of measured) odometry.push(compose(odometry[odometry.length - 1], step));

  const segments = walls();
  const scans: Scan[] = [];
  for (let i = 0; i < truth.length; i += SCAN_EVERY) {
    const [x, y, heading] = truth[i];
    const hits: Point[] = [];
    const offset = (2 * Math.PI * random.uniform()) / RAYS;
    for (let ray = 0; ray < RAYS; ray += 1) {
      const angle = offset + (2 * Math.PI * ray) / RAYS;
      const range = cast([x, y], heading + angle, segments);
      if (range === null) continue;
      const seen = range + RANGE_NOISE_M * random.normal();
      hits.push([seen * Math.cos(angle), seen * Math.sin(angle)]);
    }
    scans.push({ pose: i, hits });
  }

  const half = Math.floor(truth.length / 2);
  const first = nearestToDoor(truth, 0, half);
  const second = nearestToDoor(truth, half, truth.length - 1);
  const place = ASSUMED_DISTANCE * STEP_M;
  const chain = headingDoubt(measured, evenly).map((doubt, i): Edge => ({
    a: i, b: i + 1, z: measured[i], weight: [1 / place ** 2, 1 / place ** 2, 1 / doubt ** 2],
  }));
  const exact = between(truth[first], truth[second]);
  const seen: Pose = [
    exact[0] + DOOR_NOISE.place * random.normal(),
    exact[1] + DOOR_NOISE.place * random.normal(),
    exact[2] + DOOR_NOISE.heading * random.normal(),
  ];
  const believed = between(odometry[first], odometry[second]);
  const gap = between(believed, seen);
  const closing: Pose[][] = [odometry];
  for (let i = 1; i <= SHARES; i += 1) {
    const share = i / SHARES;
    const z = compose(believed, [gap[0] * share, gap[1] * share, gap[2] * share]);
    const door: Edge = {
      a: first, b: second, z,
      weight: [1 / DOOR_NOISE.place ** 2, 1 / DOOR_NOISE.place ** 2, 1 / DOOR_NOISE.heading ** 2],
    };
    closing.push(optimize(closing[i - 1], [...chain, door], i === SHARES ? 5 : 2));
  }
  return { truth, odometry, scans, first, second, closing };
}

/** The door's hinge and its far side in the map, as drawn from one pass. */
export function doorOnMap(run: Run, poses: Pose[], pass: number): [Point, Point] {
  const place = (x: number): Point => {
    const local = between(run.truth[pass], [x, CORRIDOR_M, 0]);
    const [px, py] = compose(poses[pass], local);
    return [px, py];
  };
  return [place(DOOR.hinge), place(DOOR.hinge + DOOR.width)];
}

/** How far apart the map draws the two sightings of the door's middle. */
export function doorGap(run: Run, poses: Pose[]): number {
  const middle = ([a, b]: [Point, Point]): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const one = middle(doorOnMap(run, poses, run.first));
  const two = middle(doorOnMap(run, poses, run.second));
  return Math.hypot(one[0] - two[0], one[1] - two[1]);
}

/** Mean distance between the believed and the true places, meters. */
export function meanError(run: Run, poses: Pose[]): number {
  return poses.reduce((sum, p, i) => sum + Math.hypot(p[0] - run.truth[i][0], p[1] - run.truth[i][1]), 0) / poses.length;
}

const round = (value: number, digits = 4) => Number(value.toFixed(digits));

export function buildLoopMapJson(seed = SEED): string {
  const run = simulate(seed);
  const closed = run.closing[SHARES];
  const payload = {
    seed,
    building: { width: WIDTH_M, depth: DEPTH_M, corridor: CORRIDOR_M, door: DOOR, leaf: DOOR_LEAF },
    walls: wallLines(),
    rangeM: RANGE_M,
    first: run.first,
    second: run.second,
    measures: {
      doorGapM: round(doorGap(run, run.odometry), 3),
      doorGapClosedM: round(doorGap(run, closed), 3),
      meanErrorM: round(meanError(run, run.odometry), 3),
      meanErrorClosedM: round(meanError(run, closed), 3),
    },
    truth: run.truth.map((p) => p.map((v) => round(v))),
    closing: run.closing.map((poses) => poses.map((p) => p.map((v) => round(v)))),
    scans: run.scans.map(({ pose, hits }) => ({ pose, hits: hits.map((p) => p.map((v) => round(v, 3))) })),
  };
  return `${JSON.stringify(payload)}\n`;
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, buildLoopMapJson());
  console.log(`loop map: wrote ${OUT}`);
}
