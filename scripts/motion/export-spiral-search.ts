/**
 * Exports the two searches the spiral-search clip draws: a robot that feels
 * for a hole with a peg, once with its aim 1 mm off and once 2 mm off.
 *
 * The peg stands on the board and follows an Archimedean spiral outward
 * from the place the robot aimed at. As in the NIST test the guide cites
 * (Van Wyk and colleagues, 2018), neighboring turns are one clearance
 * apart: the hole is GAP wider than the peg, so the peg fits as soon as its
 * center comes within half the gap of the hole's center, and turns one gap
 * apart cannot step over that spot. There the board stops holding the peg
 * up and the arm's light push sends it down, as a damped spring would.
 *
 * How long a search takes depends on which way the hole lies from the
 * spiral's first step. The clip draws a direction whose two paths are close
 * to the mean over every direction, and the test pins that.
 *
 * Geometry decides everything, so there are no random numbers.
 *
 *   node scripts/motion/export-spiral-search.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'scripts', 'motion', 'data', 'spiral-search.json');

/** Millimeters. */
export const PEG = 1;
export const HOLE = 1.5;
export const GAP = HOLE - PEG;
/** How far off the two aims are. */
export const MISSES = [1, 2] as const;
/** The way from the aim to the hole, seen from above: right and a little toward the viewer. */
export const DIRECTION = (-20 * Math.PI) / 180;
/** The spiral's first step points this way: at the hole, though the robot cannot know that. */
export const START = DIRECTION;
/** The board's thickness, and how far the peg sinks once it is in. */
export const BOARD = 1.6;
export const DEPTH = 2;
/** The spiral is written out at this spacing along the path. */
export const STEP = 0.05;
/** The fall: a critically damped spring this stiff, in 1/s, written at this rate. */
const FALL_RATE = 16;
export const FALL_FPS = 30;
const FALL_SECONDS = 0.5;

export type Point = [x: number, y: number];

/** The spiral's place after turning by an angle, starting from the aim. */
export function spiral(angle: number, gap = GAP): Point {
  const radius = (gap * angle) / (2 * Math.PI);
  return [radius * Math.cos(START + angle), radius * Math.sin(START + angle)];
}

export interface Search {
  miss: number;
  hole: Point;
  /** Where the peg's center goes, from the aim to the place it drops, one point per STEP. */
  path: Point[];
  length: number;
  turns: number;
}

/** Follow the spiral until the peg fits in the hole. A tighter gap needs closer turns. */
export function search(miss: number, direction = DIRECTION, gap = GAP): Search {
  const hole: Point = [miss * Math.cos(direction), miss * Math.sin(direction)];
  const fine = 1e-3;
  const path: Point[] = [[0, 0]];
  let at: Point = [0, 0];
  let angle = 0;
  let length = 0;
  let next = STEP;
  while (Math.hypot(at[0] - hole[0], at[1] - hole[1]) > gap / 2) {
    angle += fine;
    const to = spiral(angle, gap);
    length += Math.hypot(to[0] - at[0], to[1] - at[1]);
    at = to;
    if (length >= next) {
      path.push(at);
      next += STEP;
    }
  }
  path.push(at);
  return { miss, hole, path, length, turns: angle / (2 * Math.PI) };
}

/** The mean path over every direction the miss could take. */
export function meanLength(miss: number, gap = GAP, directions = 360): number {
  let sum = 0;
  for (let i = 0; i < directions; i += 1) sum += search(miss, (2 * Math.PI * i) / directions, gap).length;
  return sum / directions;
}

/** How deep the peg is at each frame of its fall. */
export function fall(): number[] {
  return Array.from({ length: Math.round(FALL_SECONDS * FALL_FPS) + 1 }, (_, i) => {
    const t = FALL_RATE * (i / FALL_FPS);
    return DEPTH * (1 - (1 + t) * Math.exp(-t));
  });
}

const round = (value: number, digits = 4) => Number(value.toFixed(digits));
const roundPoint = ([x, y]: Point): Point => [round(x), round(y)];

export function buildSpiralSearchJson(): string {
  const payload = {
    peg: PEG,
    hole: HOLE,
    board: BOARD,
    depth: DEPTH,
    step: STEP,
    fallFps: FALL_FPS,
    fall: fall().map((depth) => round(depth)),
    searches: MISSES.map((miss) => {
      const run = search(miss);
      return {
        miss,
        hole: roundPoint(run.hole),
        length: round(run.length),
        turns: round(run.turns),
        path: run.path.map(roundPoint),
      };
    }),
  };
  return `${JSON.stringify(payload)}\n`;
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, buildSpiralSearchJson());
  console.log(`spiral search: wrote ${OUT}`);
}
