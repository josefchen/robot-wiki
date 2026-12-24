import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DOOR,
  DOOR_LEAF,
  SEED,
  SHARES,
  STEP_M,
  TURN_SHORT,
  WIDTH_M,
  between,
  buildLoopMapJson,
  compose,
  doorGap,
  meanError,
  simulate,
  wallLines,
  type Pose,
} from '../../scripts/motion/export-loop-map';
import { MOTION_CLIPS } from '../../lib/motion-clips';

/** Every claim the loop-map clip's words make about its run. */
const run = simulate();
const closed = run.closing[SHARES];

/** How far a point on the map lies from the nearest real wall, meters. */
function offWall([x, y]: [number, number]): number {
  let nearest = Infinity;
  for (const line of [...wallLines(), DOOR_LEAF]) {
    for (let i = 1; i < line.length; i += 1) {
      const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
      const [ex, ey] = [bx - ax, by - ay];
      const along = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)));
      nearest = Math.min(nearest, Math.hypot(x - ax - along * ex, y - ay - along * ey));
    }
  }
  return nearest;
}

/** The mean distance from the map's dots to the real walls. */
function mapError(poses: Pose[]): number {
  const dots = run.scans.flatMap(({ pose, hits }) =>
    hits.map(([x, y]): [number, number] => {
      const [px, py] = compose(poses[pose], [x, y, 0]);
      return [px, py];
    }),
  );
  return dots.reduce((sum, dot) => sum + offWall(dot), 0) / dots.length;
}

describe('loop-map clip', () => {
  it('draws the committed export, byte for byte', () => {
    const file = join(__dirname, '../../scripts/motion/data/loop-map.json');
    expect(readFileSync(file, 'utf8')).toBe(buildLoopMapJson());
  }, 30_000);

  it('drives 63 meters around a 24 meter building, past its start and the door again', () => {
    expect(WIDTH_M).toBe(24);
    expect((run.truth.length - 1) * STEP_M).toBeCloseTo(62.8, 1);
    const [door, again] = [run.truth[run.first], run.truth[run.second]];
    expect(Math.hypot(door[0] - again[0], door[1] - again[1])).toBeLessThan(STEP_M);
    expect(run.second).toBeLessThan(run.truth.length);
    expect(DOOR_LEAF[1][1] - DOOR_LEAF[0][1]).toBeCloseTo(DOOR.width, 9);
  });

  it('measures every turn five percent short, so the map turns away corner by corner', () => {
    expect(TURN_SHORT).toBe(0.05);
    let turned = 0;
    let believed = 0;
    const missing: number[] = [];
    for (let i = 1; i < run.truth.length; i += 1) {
      turned += between(run.truth[i - 1], run.truth[i])[2];
      believed += between(run.odometry[i - 1], run.odometry[i])[2];
      if (i % 38 === 0) missing.push(turned - believed);
    }
    const short = 1 - believed / turned;
    expect(short).toBeGreaterThan(0.045);
    expect(short).toBeLessThan(0.06);
    expect(missing).toHaveLength(4);
    for (let i = 1; i < missing.length; i += 1) expect(missing[i]).toBeGreaterThan(missing[i - 1]);
  });

  it('draws the door 2.4 meters off, then 4 centimeters off, closing a little with every solved graph', () => {
    const gaps = run.closing.map((poses) => doorGap(run, poses));
    expect(gaps[0].toFixed(1)).toBe('2.4');
    expect(gaps[SHARES].toFixed(2)).toBe('0.04');
    for (let i = 1; i <= SHARES; i += 1) expect(gaps[i]).toBeLessThan(gaps[i - 1]);
  });

  it('cuts the average position error from 1.4 meters to 5 centimeters and lays the dots on the walls', () => {
    expect(meanError(run, run.odometry).toFixed(1)).toBe('1.4');
    expect(meanError(run, closed).toFixed(2)).toBe('0.05');
    expect(mapError(closed)).toBeLessThan(0.05);
    expect(mapError(run.odometry)).toBeGreaterThan(0.5);
  });

  it('comes back that closely only because the solver doubts the turns, where the error sits', () => {
    const even = simulate(SEED, true);
    const solved = even.closing[SHARES];
    expect(doorGap(even, solved).toFixed(2)).toBe('0.04');
    const off = solved.map(([x, y], i) => Math.hypot(x - even.truth[i][0], y - even.truth[i][1]));
    expect(meanError(even, solved)).toBeGreaterThan(0.45);
    expect(meanError(even, solved)).toBeLessThan(0.55);
    expect(Math.max(...off)).toBeGreaterThan(0.9);
    expect(Math.max(...off)).toBeLessThan(1.05);
  });

  it('says the numbers the run gives', () => {
    const clip = MOTION_CLIPS['loop-map'];
    const words = clip.method.join(' ');
    expect(clip.beats[2].caption).toContain('more than two meters away');
    expect(clip.textAlternative).toContain('2.4 m apart');
    for (const claim of [
      '5 percent short', '63 meters', '2.4 meters apart', 'about 4 centimeters apart',
      '1.4 meters to 5 centimeters', 'near half a meter', 'as much as a meter off',
    ]) {
      expect(words).toContain(claim);
    }
  });
});
