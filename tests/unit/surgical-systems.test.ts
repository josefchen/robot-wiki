import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  AUTONOMY_LEVELS,
  SURGICAL_SYSTEM_ROWS,
  systemAtLevel,
} from '@/lib/surgical-systems';

describe('SURGICAL_SYSTEM_ROWS', () => {
  it('matches the five systems readers compare in the surgical article', () => {
    const article = readFileSync('content/adjacent/surgical.mdx', 'utf8');
    const table = article.split('aria-label="Commercial surgical robot systems compared"')[1].split('</table>')[0];
    const names = Array.from(table.matchAll(/<th scope="row">([^<]+)<\/th>/g), match => match[1].replaceAll('&amp;', '&'));
    expect(names).toEqual(SURGICAL_SYSTEM_ROWS.map(row => row.system));
    expect(systemAtLevel(0)).toHaveLength(4);
    expect(systemAtLevel(1)).toEqual(['Moon Surgical Maestro']);
  });
});

describe('AUTONOMY_LEVELS (Yang et al. framework)', () => {
  it('defines six levels numbered 0 through 5', () => {
    expect(AUTONOMY_LEVELS).toHaveLength(6);
    expect(AUTONOMY_LEVELS.map((l) => l.level)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('keeps Level 0 teleoperation and Level 5 full autonomy', () => {
    expect(AUTONOMY_LEVELS[0].name).toMatch(/No autonomy/i);
    expect(AUTONOMY_LEVELS[0].meaning).toMatch(/tele/i);
    expect(AUTONOMY_LEVELS[5].name).toMatch(/Full autonomy/i);
  });

  it('names the example the editorial gives for Level 2 task autonomy', () => {
    expect(AUTONOMY_LEVELS[2].meaning).toMatch(/suturing/i);
  });
});

describe('systemAtLevel', () => {
  it('returns the systems sitting at a given autonomy level', () => {
    expect(systemAtLevel(0)).toContain('Intuitive da Vinci');
    expect(systemAtLevel(0)).toContain('CMR Versius');
    expect(systemAtLevel(1)).toContain('Moon Surgical Maestro');
  });

  it('returns an empty array for levels no shipped system occupies', () => {
    expect(systemAtLevel(4)).toEqual([]);
    expect(systemAtLevel(5)).toEqual([]);
  });
});
