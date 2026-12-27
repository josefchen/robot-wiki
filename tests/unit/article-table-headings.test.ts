import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const CONTENT = join(process.cwd(), 'content');
const articles = readdirSync(CONTENT, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.mdx'));

/** Header rows with an empty cell: a screen reader announces those columns without a name. */
function unnamedColumns(source: string): string[] {
  const lines = source.split('\n');
  return lines.filter(
    (line, i) =>
      line.startsWith('|') &&
      /^\|(\s*:?-{3,}:?\s*\|)+\s*$/.test(lines[i + 1] ?? '') &&
      line.trim().slice(1, -1).split('|').some((cell) => cell.trim() === ''),
  );
}

describe('article tables', () => {
  it('finds a column without a name', () => {
    expect(unnamedColumns('| | A | B |\n| --- | --- | --- |\n| x | 1 | 2 |')).toHaveLength(1);
    expect(unnamedColumns('| Item | A |\n| --- | ---: |\n| x | |')).toEqual([]);
  });

  it('names every column in every article', () => {
    expect(articles.length).toBeGreaterThan(80);
    const unnamed = articles.flatMap((file) =>
      unnamedColumns(readFileSync(join(CONTENT, file), 'utf8')).map((line) => `${file}: ${line}`),
    );
    expect(unnamed).toEqual([]);
  });
});
