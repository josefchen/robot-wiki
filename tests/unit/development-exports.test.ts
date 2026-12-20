import { readFileSync } from 'node:fs';
import { csvParse } from 'd3-dsv';
import { describe, expect, it } from 'vitest';
import { GET as changesFeed } from '@/app/changes/feed.xml/route';
import { GET as researchFeed } from '@/app/now/feed.xml/route';
import { GET as researchCsv } from '@/app/now/developments.csv/route';
import { changeRows } from '@/lib/changes-page';
import { buildDevelopmentsCsv } from '@/lib/development-exports';
import { developmentsNewestFirst } from '@/lib/now';
import { SITE_URL } from '@/lib/site';

const rows = developmentsNewestFirst();

async function channel(response: Response, path: string) {
  expect(response.headers.get('Content-Type')).toContain('application/rss+xml');
  const doc = new DOMParser().parseFromString(await response.text(), 'application/xml');
  expect(doc.querySelector('parsererror')).toBeNull();
  expect(doc.querySelector('[rel=self]')?.getAttribute('href')).toBe(SITE_URL + path);
  const ids = [...doc.querySelectorAll('guid')].map(node => node.textContent);
  expect(new Set(ids).size).toEqual(ids.length);
  return [...doc.querySelectorAll('item')];
}

describe('Research exports', () => {
  it('puts the limits and all sources in each item, including archived findings', async () => {
    const items = await channel(researchFeed(), '/now/feed.xml');
    expect(items).toHaveLength(rows.length);
    rows.forEach((row, i) => {
      const item = items[i];
      const uri = SITE_URL + '/now/#news-' + row.id;
      expect(item.querySelector('guid')?.textContent).toBe(uri);
      expect(item.querySelector('link')?.textContent).toBe(uri);
      expect(item.querySelector('title')?.textContent).toBe(row.what);
      expect(item.querySelector('pubDate')?.textContent).toBe(new Date(row.date).toUTCString());
      const body = new DOMParser().parseFromString(item.querySelector('description')!.textContent!, 'text/html');
      expect(body.body.textContent).toContain(row.means);
      expect(body.body.textContent).toContain(row.doesNotMean);
      const links = [...body.links].map(a => a.getAttribute('href'));
      expect(links).toEqual([
        ...[row, ...(row.alsoCited ?? [])].map(source => source.sourceUrl),
        ...(row.reading ? [SITE_URL + row.reading.href] : []),
      ]);
    });
  });

  it('round trips one CSV record per finding without losing any source type, title or URL', async () => {
    const response = researchCsv();
    expect(response.headers.get('Content-Type')).toContain('text/csv');
    const table = csvParse(await response.text());
    expect(table).toHaveLength(rows.length);
    rows.forEach((row, i) => {
      const record = table[i];
      expect(record.finding).toBe(row.what);
      expect(record.limitation).toBe(row.doesNotMean + '.');
      expect(record.permalink).toBe(SITE_URL + '/now/#news-' + row.id);
      expect(record.lesson_url).toBe(row.reading ? SITE_URL + row.reading.href : '');
      [row, ...(row.alsoCited ?? [])].forEach((source, index) => {
        const field = 'source_' + (index + 1);
        expect(record[field + '_type']).toBe(source.sourceType);
        expect(record[field + '_title']).toBe(source.sourceTitle);
        expect(record[field + '_url']).toBe(source.sourceUrl);
      });
    });
  });

  it('quotes embedded punctuation, line breaks and spreadsheet formula prefixes', () => {
    const what = '  =SUM(1,2)\n"quoted"';
    const csv = buildDevelopmentsCsv([{ ...rows[0], what }]);
    expect(csvParse(csv.slice(1))[0].finding).toBe("'" + what);
  });

  it('uses a stable, distinct identifier for each dated article revision', async () => {
    const items = await channel(changesFeed(), '/changes/feed.xml');
    const changes = changeRows();
    expect(items).toHaveLength(changes.length);
    changes.forEach(({ date, href, note }, i) => {
      const item = items[i];
      expect(item.querySelector('link')?.textContent).toBe(SITE_URL + href);
      expect(item.querySelector('guid')?.textContent).toBe(SITE_URL + href + '#update-' + date);
      expect(item.querySelector('guid')?.getAttribute('isPermaLink')).toBe('false');
      expect(item.querySelector('description')?.textContent).toBe(note);
    });
  });
});

it('replays the worked fleet example with the next available operator', () => {
  const log = csvParse(readFileSync('public/examples/operator-queue.csv', 'utf8'));
  expect(log).toHaveLength(12);
  for (const [i, expectedWait] of [0, 12, 4].entries()) {
    const calls = log.slice(4 * i, 4 * (i + 1));
    const free = Array.from({ length: i === 2 ? 2 : 1 }, () => 0);
    let wait = 0;
    for (const row of calls) {
      expect(Number(row.operators)).toBe(free.length);
      const request = Number(row.request_min);
      const start = Math.max(request, Math.min(...free));
      const operator = Number(row.operator) - 1;
      expect(free[operator]).toBeLessThanOrEqual(start);
      expect(Number(row.help_start_min)).toBe(start);
      expect(Number(row.resume_min)).toBe(start + 2);
      expect(Number(row.service_min)).toBe(2);
      expect(Number(row.wait_min)).toBe(start - request);
      expect(Number(row.stopped_min)).toBe(start + 2 - request);
      free[operator] = start + 2;
      wait += start - request;
    }
    expect(wait).toBe(expectedWait);
  }
});
