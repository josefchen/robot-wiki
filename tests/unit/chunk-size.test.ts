import { describe, expect, it } from 'vitest';
import { ACT_CHUNK_RUNS, boundedChunkSize, decisionsPerEpisode } from '@/lib/chunk-size';

describe('ACT source measurements', () => {
  it('keeps the five tested lengths and distinguishes graph readings from rates in the paper text', () => {
    expect(ACT_CHUNK_RUNS.map(run => [run.moves, run.percent, run.fromPlot])).toEqual([
      [1, 1, false], [10, 21, true], [100, 44, false], [200, 42, true], [400, 41, true],
    ]);
  });
});

describe('the policy-call calculator', () => {
  it('counts the last partial chunk as a call', () => {
    expect([1, 50, 60, 100, 400].map(moves => decisionsPerEpisode(400, moves))).toEqual([400, 8, 7, 4, 1]);
    expect(decisionsPerEpisode(17, 100)).toBe(1);
  });

  it('normalizes custom initial settings to valid whole moves', () => {
    expect([0, NaN, 9.6, 500].map(boundedChunkSize)).toEqual([1, 1, 10, 400]);
    expect(decisionsPerEpisode(0, 10)).toBe(1);
  });
});
