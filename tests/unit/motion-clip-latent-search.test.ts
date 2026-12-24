import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  KEPT,
  MOVE_LIMIT,
  ROUNDS,
  SAMPLES,
  TOLERANCE,
  blocked,
  buildLatentSearch,
  buildLatentSearchJson,
  distance,
} from '../../scripts/motion/export-latent-search';

/** Every claim the latent-search clip's words make about its run. */
const run = buildLatentSearch();

describe('latent-search clip', () => {
  it('draws the committed export, byte for byte', () => {
    const file = join(__dirname, '../../scripts/motion/data/latent-search.json');
    expect(readFileSync(file, 'utf8')).toBe(buildLatentSearchJson());
  });

  it('guesses 80 moves a round for ten rounds, all within the limit and clear of the table and cup', () => {
    expect([SAMPLES, KEPT, ROUNDS, MOVE_LIMIT]).toEqual([80, 10, 10, 7.5]);
    for (const search of run.searches) {
      expect(search.rounds).toHaveLength(ROUNDS);
      for (const { guesses } of search.rounds) {
        expect(guesses).toHaveLength(SAMPLES);
        for (const guess of guesses) {
          expect(distance(guess, search.from)).toBeLessThanOrEqual(MOVE_LIMIT + 1e-3);
          expect(blocked(guess)).toBe(false);
        }
      }
    }
  });

  it('keeps the ten best matches of every round', () => {
    for (const { scores, kept } of run.searches.flatMap((s) => s.rounds)) {
      expect(kept).toHaveLength(KEPT);
      const worstKept = Math.max(...kept.map((i) => scores[i]));
      const bestDropped = Math.min(...scores.filter((_, i) => !kept.includes(i)));
      expect(worstKept).toBeLessThanOrEqual(bestDropped);
    }
  });

  it('shrinks the cloud every round, to under a hundredth of its first size', () => {
    for (const { rounds } of run.searches) {
      for (let r = 1; r < rounds.length; r += 1) {
        expect(rounds[r].spread).toBeLessThan(rounds[r - 1].spread);
      }
      expect(rounds[ROUNDS - 1].spread).toBeLessThan(rounds[0].spread / 100);
    }
  });

  it('settles on a move that scores near the best of all its guesses', () => {
    for (const { rounds, moveScore } of run.searches) {
      const scores = rounds.flatMap((r) => r.scores);
      const best = Math.min(...scores);
      const worst = Math.max(...scores);
      expect((moveScore - best) / (worst - best)).toBeLessThan(0.03);
    }
  });

  it('nearly always scores the guess closer to the goal as the better match', () => {
    let agree = 0;
    let pairs = 0;
    for (const { guesses, scores } of run.searches.map((s) => s.rounds[0])) {
      for (let i = 0; i < guesses.length; i += 1) {
        for (let j = 0; j < i; j += 1) {
          const nearer = distance(guesses[i], run.goal) < distance(guesses[j], run.goal);
          agree += Number(nearer === scores[i] < scores[j]);
          pairs += 1;
        }
      }
    }
    expect(agree / pairs).toBeGreaterThan(0.9);
  });

  it('reaches the goal in three moves, each search starting where the last move ended', () => {
    expect(run.searches).toHaveLength(3);
    expect(run.searches[1].from).toEqual(run.searches[0].move);
    expect(run.searches[2].from).toEqual(run.searches[1].move);
    expect(distance(run.searches[1].move, run.goal)).toBeGreaterThan(TOLERANCE);
    expect(distance(run.end, run.goal)).toBeLessThan(0.1);
  });
});
