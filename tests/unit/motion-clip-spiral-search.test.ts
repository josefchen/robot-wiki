import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DEPTH,
  FALL_FPS,
  GAP,
  HOLE,
  MISSES,
  PEG,
  buildSpiralSearchJson,
  fall,
  meanLength,
  search,
  spiral,
} from '../../scripts/motion/export-spiral-search';
import { MOTION_CLIPS } from '../../lib/motion-clips';

/** Every claim the spiral-search clip's words make about its two searches. */
const [short, long] = MISSES.map((miss) => search(miss));

describe('spiral-search clip', () => {
  it('draws the committed export, byte for byte', () => {
    const file = join(__dirname, '../../scripts/motion/data/spiral-search.json');
    expect(readFileSync(file, 'utf8')).toBe(buildSpiralSearchJson());
  });

  it('spaces the turns as far apart as the hole is wider than the peg', () => {
    expect([PEG, HOLE, GAP]).toEqual([1, 1.5, 0.5]);
    const turn = 2 * Math.PI;
    for (const angle of [0, 1, 7, 20]) {
      const [near, far] = [spiral(angle), spiral(angle + turn)].map(([x, y]) => Math.hypot(x, y));
      expect(far - near).toBeCloseTo(GAP, 9);
    }
  });

  it('finds the hole whichever way it lies, without a turn more than it needs', () => {
    for (const miss of MISSES) {
      for (let degrees = 0; degrees < 360; degrees += 3) {
        const { path, hole, turns } = search(miss, (degrees * Math.PI) / 180);
        const [x, y] = path[path.length - 1];
        expect(Math.hypot(x - hole[0], y - hole[1])).toBeLessThanOrEqual(GAP / 2);
        expect(turns).toBeLessThanOrEqual((miss + GAP / 2) / GAP);
      }
    }
  });

  it('drops only at the end of the path', () => {
    for (const { path, hole } of [short, long]) {
      for (const [x, y] of path.slice(0, -1)) {
        expect(Math.hypot(x - hole[0], y - hole[1])).toBeGreaterThan(GAP / 2);
      }
    }
    const depths = fall();
    expect(depths[0]).toBe(0);
    for (let i = 1; i < depths.length; i += 1) expect(depths[i]).toBeGreaterThan(depths[i - 1]);
    expect(depths[depths.length - 1]).toBeGreaterThan(0.99 * DEPTH);
    // The scene plays the drop in 0.9 seconds: about half speed.
    expect((depths.length - 1) / FALL_FPS / 0.9).toBeCloseTo(0.55, 1);
  });

  it('needs about four times the path for twice the error, in the direction shown and on average', () => {
    expect([short.length, long.length].map((length) => length.toFixed(1))).toEqual(['6.2', '25.1']);
    const means = MISSES.map((miss) => meanLength(miss));
    expect(means.map((length) => length.toFixed(1))).toEqual(['6.4', '25.2']);
    for (const ratio of [long.length / short.length, means[1] / means[0]]) {
      expect(ratio).toBeGreaterThan(3.9);
      expect(ratio).toBeLessThan(4.1);
    }
    expect(long.turns).toBeCloseTo(4, 1);
  });

  it('needs twice the path for half the gap', () => {
    for (const miss of MISSES) {
      expect(meanLength(miss, GAP / 2, 60) / meanLength(miss, GAP, 60)).toBeCloseTo(2, 1);
    }
  });

  it('leaves the peg on the board until all of it is over the hole', () => {
    // In the turn before the last, most of the foot is over the hole, but not all of it.
    const { path, hole, turns } = long;
    const before = path[Math.round(((turns - 1) / turns) ** 2 * (path.length - 1))];
    const off = Math.hypot(before[0] - hole[0], before[1] - hole[1]);
    expect(off).toBeGreaterThan((HOLE - PEG) / 2);
    expect(off).toBeLessThan(HOLE / 2);
  });

  it('says the numbers the searches give', () => {
    const clip = MOTION_CLIPS['spiral-search'];
    const words = clip.method.join(' ');
    expect(clip.beats[0].caption).toContain('2 millimeters off');
    expect(clip.beats[3].caption).toContain('twice the error takes about four times the path');
    expect(words).toContain('half the gap doubles the path');
    expect(words).toContain('within a quarter of a millimeter');
    expect(words).toContain('paths of 6.2 and 25.1 millimeters');
    expect(words).toContain('are 6.4 and 25.2 millimeters');
    expect(clip.textAlternative).toContain('after 6 mm of searching, the right one after 25 mm');
  });
});
