import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  INDEXNOW_KEY,
  INDEXNOW_KEY_LOCATION,
  INDEXNOW_KEY_PATH,
  INDEXNOW_LEGACY_KEY,
  indexNowHost,
  indexNowPayload,
  recentPages,
  shouldSubmitIndexNow,
  sitemapLocs,
} from '@/lib/indexnow';
import sitemap from '@/app/sitemap';
import { SITE_URL } from '@/lib/site';

describe('IndexNow', () => {
  it('uses the fleet key already published on the apex origin', () => {
    expect(INDEXNOW_KEY).toBe('66d6e06d84c9e2f4a14f86c5d98e89cb');
    expect(INDEXNOW_KEY_PATH).toBe(`/${INDEXNOW_KEY}.txt`);
    expect(INDEXNOW_KEY_LOCATION).toBe(`${SITE_URL}/${INDEXNOW_KEY}.txt`);
    expect(indexNowHost()).toBe('robot-wiki.com');
    expect(
      readFileSync(join(process.cwd(), 'public', `${INDEXNOW_KEY}.txt`), 'utf8').trim(),
    ).toBe(INDEXNOW_KEY);
    expect(
      readFileSync(join(process.cwd(), 'public', `${INDEXNOW_LEGACY_KEY}.txt`), 'utf8').trim(),
    ).toBe(INDEXNOW_LEGACY_KEY);
  });

  it('reads sitemap loc values in document order', () => {
    const xml = [
      '<urlset>',
      `<url><loc>${SITE_URL}/</loc></url>`,
      `<url><loc> ${SITE_URL}/manipulation/action-chunking/ </loc></url>`,
      '</urlset>',
    ].join('');
    expect(sitemapLocs(xml)).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/manipulation/action-chunking/`,
    ]);
  });

  it('lists the pages changed in the last seven days and the pages without a date', () => {
    const page = (path: string) => `${SITE_URL}${path}`;
    const paths = ['/', '/now/', '/classical/week/', '/classical/older/', '/classical/undated/'];
    const xml = `<urlset>${paths.map((path) => `<url><loc>${page(path)}</loc></url>`).join('')}</urlset>`;
    const dates = {
      articles: {
        'classical/week': { modified: '2026-12-20T12:00:00Z' },
        'classical/older': { modified: '2026-12-20T11:59:59Z' },
      },
      routes: { '/': { modified: '2026-12-27T09:00:00Z' }, '/now/': { modified: '2026-11-02T09:00:00Z' } },
    };
    const now = new Date('2026-12-27T12:00:00Z');
    expect(recentPages(xml, dates, now)).toEqual([
      page('/'), page('/classical/week/'), page('/classical/undated/'),
    ]);
    const known = `<loc>${page('/now/')}</loc><loc>${page('/classical/older/')}</loc>`;
    expect(recentPages(known, dates, now)).toEqual([]);
  });

  it('knows the date of every page in the sitemap, which lists no Markdown copy', () => {
    const dates = JSON.parse(readFileSync(join(process.cwd(), 'data/content-dates.json'), 'utf8'));
    const urls = sitemap().map(({ url }) => url);
    expect(urls.length).toBeGreaterThan(100);
    expect(urls.filter((url) => url.endsWith('.md'))).toEqual([]);
    // Far in the future no date is recent, so only an undated page is left.
    const xml = urls.map((url) => `<loc>${url}</loc>`).join('');
    expect(recentPages(xml, dates, new Date('2999-01-01T00:00:00Z'))).toEqual([]);
  });

  it('builds the IndexNow JSON body from the sitemap URLs', () => {
    const urls = [`${SITE_URL}/`, `${SITE_URL}/manipulation/action-chunking/`];
    expect(indexNowPayload(urls)).toEqual({
      host: 'robot-wiki.com',
      key: INDEXNOW_KEY,
      keyLocation: INDEXNOW_KEY_LOCATION,
      urlList: urls,
    });
  });

  it('submits only in the production environment', () => {
    expect(shouldSubmitIndexNow('production')).toBe(true);
    expect(shouldSubmitIndexNow('preview')).toBe(false);
    expect(shouldSubmitIndexNow('development')).toBe(false);
    expect(shouldSubmitIndexNow(undefined)).toBe(false);
  });

  it('loads on a clean Actions runner without installing npm packages', () => {
    const submitter = readFileSync(join(process.cwd(), 'scripts/submit-indexnow.ts'), 'utf8');
    const workflow = readFileSync(join(process.cwd(), '.github/workflows/indexnow.yml'), 'utf8');
    expect(submitter).not.toMatch(/article-markdown/);
    expect(submitter.match(/from '[^']+'/g)).toEqual([
      "from 'node:fs'",
      "from 'node:path'",
      "from '../lib/indexnow.ts'",
      "from '../lib/site.ts'",
    ]);
    expect(workflow).toContain('node scripts/submit-indexnow.ts');
    expect(workflow).not.toMatch(/^\s+run: npm /m);
  });
});
