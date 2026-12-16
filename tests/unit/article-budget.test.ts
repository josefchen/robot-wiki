import { describe, expect, it } from 'vitest';
import { LIMITS, budgetFindings, measureArticle, slackCeilings } from '../../lib/article-budget.ts';

const article = (body: string) => `---\ntitle: "Test"\n---\nimport { Figure } from 'x';\n\n${body}\n`;

describe('measureArticle', () => {
  it('counts running prose and skips tables, headings and block components', () => {
    const m = measureArticle(article([
      'A robot arm moves one joint at a time.',
      '',
      '## Heading words do not count',
      '',
      '| a | b |',
      '| --- | --- |',
      '| table | words |',
      '',
      '<Figure',
      '  caption="Figure words do not count"',
      '/>',
      '',
      'Each joint has a motor <Cite id="x-2024" /> and a <Term id="encoder">sensor</Term>.',
    ].join('\n')));
    expect(m.proseWords).toBe(17);
    expect(m.leadWords).toBe(9);
  });

  it('finds outside links and commit-pinned links in prose', () => {
    const m = measureArticle(article(
      'The files are public. [Files](https://github.com/a/b/tree/0123456789abcdef0123456789abcdef01234567) · [Guide](/classical/control/)',
    ));
    expect(m.externalLinks).toBe(1);
    expect(m.pinnedLinks).toBe(1);
  });

  it('counts second-person words but not link targets', () => {
    const m = measureArticle(article('You can see your robot. [Read more](/you/your/)'));
    expect(m.secondPerson).toBe(2);
  });

  it('flags day-precise dates and leaves month-and-year dates alone', () => {
    const m = measureArticle(article('On 5 December the code changed. Released in December 2025, revised December 3rd.'));
    expect(m.dayDates).toBe(2);
  });
});

describe('budgetFindings', () => {
  const clean = { proseWords: 800, leadWords: 40, externalLinks: 0, pinnedLinks: 0, secondPerson: 1, dayDates: 0 };

  it('passes an article inside every limit', () => {
    expect(budgetFindings(clean)).toEqual([]);
  });

  it('fails an article over a limit', () => {
    expect(budgetFindings({ ...clean, proseWords: LIMITS.proseWords + 1 })).toEqual([
      { key: 'proseWords', value: LIMITS.proseWords + 1, allowed: LIMITS.proseWords },
    ]);
  });

  it('lets a ceiling hold an old article at its old size but never above it', () => {
    expect(budgetFindings({ ...clean, proseWords: 1400 }, { proseWords: 1400 })).toEqual([]);
    expect(budgetFindings({ ...clean, proseWords: 1401 }, { proseWords: 1400 })).toHaveLength(1);
  });

  it('reports a ceiling that the article has since cut below', () => {
    expect(slackCeilings({ ...clean, proseWords: 1100 }, { proseWords: 1400 })).toEqual(['proseWords']);
    expect(slackCeilings({ ...clean, proseWords: 1400 }, { proseWords: 1400 })).toEqual([]);
  });
});
