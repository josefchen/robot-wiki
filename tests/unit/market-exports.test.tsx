import { render } from '@testing-library/react';
import { csvParse } from 'd3-dsv';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GET as companiesCsv } from '@/app/market-map/companies.csv/route';
import { GET as roundsCsv } from '@/app/market-map/rounds/rounds.csv/route';
import RecentRoundsPage from '@/app/market-map/rounds/page';
import { COMPANIES } from '@/data/companies';
import NowPage from '@/app/now/page';
import MarketMapPage from '@/app/market-map/page';
import { buildDevelopmentsCsv } from '@/lib/development-exports';
import { COMPANIES_CSV_COLUMNS, COMPANIES_CSV_PATH, EXPORTED_ROUNDS, ROUNDS_CSV_COLUMNS, ROUNDS_CSV_PATH } from '@/lib/market-exports';
import { EUROPE_COUNTRIES, closedRoundsInWindow } from '@/lib/rounds';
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
      if (company.absent['round.type']?.state === 'not-applicable') {
        expect(row.latest_round_source, company.id).toBe('n/a');
      }
      for (const column of COMPANIES_CSV_COLUMNS) {
        if (column !== 'caveat') expect(row[column], `${company.id} ${column}`).not.toBe('');
      }
    });
  });

  it('gives every round one row, in the announced currency, that links to its row on the page', async () => {
    const rows = await table(roundsCsv());
    expect(rows.columns).toEqual([...ROUNDS_CSV_COLUMNS]);
    expect(rows.map((row) => row.id)).toEqual(EXPORTED_ROUNDS.map((round) => round.key));
    // The filter the Dataset description gives has to reproduce the page's count.
    expect(rows.filter((row) => row.status === 'closed' && row.in_window === 'yes'))
      .toHaveLength(closedRoundsInWindow().length);
    const { container } = render(<RecentRoundsPage />);
    rows.forEach((row, index) => {
      const round = EXPORTED_ROUNDS[index];
      if (typeof round.amount === 'number') {
        expect(Number(row.amount)).toBe(round.amount);
        expect(row.currency).toBe(round.currency);
      }
      // The page's own cell says how the source hedged the amount.
      const cell = container.querySelector(`[data-round-row="${round.key}"]`)!.textContent!;
      const hedge = { 'up to': /up to \$/i, 'at least': /(over|at least|more than|\+)/i, about: /about/i, nearly: /nearly/i }[row.amount_precision];
      if (hedge) expect(cell, round.key).toMatch(hedge);
      else expect(cell, round.key).not.toMatch(/(up to|nearly|about) \$/i);
      expect(row.includes_debt).toBe(round.includesDebt ? 'yes' : 'not stated');
      expect(row.source_url).toBe(round.sourceUrl);
      const anchor = new URL(row.permalink).hash.slice(1);
      expect(container.querySelector(`[id="${anchor}"]`), anchor).not.toBeNull();
    });
  });

  it('lists the columns each file really has, and the days its rows cover', async () => {
    const dataset = (page: React.ReactElement) => {
      const { container } = render(page);
      const nodes = [...container.querySelectorAll('script[type="application/ld+json"]')].map((script) => JSON.parse(script.textContent!));
      return nodes.find((node) => node['@type'] === 'Dataset');
    };
    const now = csvParse(buildDevelopmentsCsv().replace(/^\uFEFF/, ''));
    expect(dataset(<NowPage />).variableMeasured).toEqual(now.columns);
    expect(dataset(<MarketMapPage />).variableMeasured).toEqual((await table(companiesCsv())).columns);
    const rounds = dataset(<RecentRoundsPage />);
    const rows = await table(roundsCsv());
    expect(rounds.variableMeasured).toEqual(rows.columns);
    const [first, last] = rounds.temporalCoverage.split('/');
    for (const row of rows) {
      expect(row.date.slice(0, 7) >= first.slice(0, 7) && row.date.slice(0, 7) <= last.slice(0, 7), row.id).toBe(true);
    }
    // The description says the first half of the year is UK and Europe only.
    const early = EXPORTED_ROUNDS.filter((round) => round.date < '2026-07');
    expect(early.every((round) => EUROPE_COUNTRIES.has(round.country))).toBe(true);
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
