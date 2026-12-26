import { render } from '@testing-library/react';
import { csvParse } from 'd3-dsv';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GET as companiesCsv } from '@/app/market-map/companies.csv/route';
import { GET as roundsCsv } from '@/app/market-map/rounds/rounds.csv/route';
import RecentRoundsPage from '@/app/market-map/rounds/page';
import { COMPANIES } from '@/data/companies';
import { ROUNDS } from '@/data/rounds';
import { COMPANIES_CSV_COLUMNS, COMPANIES_CSV_PATH, ROUNDS_CSV_COLUMNS, ROUNDS_CSV_PATH } from '@/lib/market-exports';
import { SITE_URL } from '@/lib/site';
import { datasetJsonLd } from '@/lib/structured-data';

async function table(response: Response) {
  expect(response.headers.get('Content-Type')).toContain('text/csv');
  return csvParse((await response.text()).replace(/^\uFEFF/, ''));
}

describe('Market downloads', () => {
  it('gives every company one row, with its sources and no blank for a missing figure', async () => {
    const rows = await table(companiesCsv());
    expect(rows.columns).toEqual([...COMPANIES_CSV_COLUMNS]);
    expect(rows.map((row) => row.id)).toEqual(COMPANIES.map((company) => company.id));
    rows.forEach((row, index) => {
      const company = COMPANIES[index];
      expect(row.sources.split('; ')).toEqual(company.sources.map((source) => source.url));
      expect(row.total_raised_usd).toBe(
        company.totalRaisedUsd !== null
          ? String(company.totalRaisedUsd)
          : company.absent.totalRaisedUsd!.state === 'not-applicable' ? 'n/a' : 'not disclosed',
      );
      for (const column of COMPANIES_CSV_COLUMNS) {
        if (column !== 'caveat') expect(row[column], `${company.id} ${column}`).not.toBe('');
      }
    });
  });

  it('gives every round one row, in the announced currency, that links to its row on the page', async () => {
    const rows = await table(roundsCsv());
    expect(rows.columns).toEqual([...ROUNDS_CSV_COLUMNS]);
    expect(rows.map((row) => row.id)).toEqual(ROUNDS.map((round) => round.key));
    const { container } = render(<RecentRoundsPage />);
    rows.forEach((row, index) => {
      const round = ROUNDS[index];
      if (typeof round.amount === 'number') {
        expect(Number(row.amount)).toBe(round.amount);
        expect(row.currency).toBe(round.currency);
      }
      if (round.amountIsFloor) expect(row.amount_precision).toBe('at least');
      expect(row.source_url).toBe(round.sourceUrl);
      const anchor = new URL(row.permalink).hash.slice(1);
      expect(container.querySelector(`[id="${anchor}"]`), anchor).not.toBeNull();
    });
  });

  it('describes each download as a Dataset and serves it as an attachment', () => {
    const node = JSON.parse(datasetJsonLd({
      path: '/market-map/', csvPath: COMPANIES_CSV_PATH, name: 'Companies',
      description: 'x'.repeat(60), dateModified: '2026-12-12', columns: COMPANIES_CSV_COLUMNS,
    }));
    expect(node['@type']).toBe('Dataset');
    expect(node.distribution[0].contentUrl).toBe(SITE_URL + COMPANIES_CSV_PATH);
    expect(node.license).toContain('creativecommons.org');
    const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
      headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
    };
    for (const path of [COMPANIES_CSV_PATH, ROUNDS_CSV_PATH]) {
      const rule = headers.find((entry) => entry.source === path);
      expect(rule?.headers.find((header) => header.key === 'Content-Disposition')?.value).toContain('attachment');
    }
  });
});
