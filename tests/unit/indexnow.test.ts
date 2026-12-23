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
  indexNowUrlList,
  shouldSubmitIndexNow,
  sitemapLocs,
} from '@/lib/indexnow';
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

  it('appends Markdown siblings that the sitemap does not list', () => {
    const xml = `<urlset><url><loc>${SITE_URL}/</loc></url><url><loc>${SITE_URL}/a/</loc></url></urlset>`;
    expect(indexNowUrlList(xml, [`${SITE_URL}/a.md`, `${SITE_URL}/`])).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/a/`,
      `${SITE_URL}/a.md`,
    ]);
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
    expect(submitter).toContain("from '../lib/article-markdown-url.ts'");
    expect(submitter).not.toMatch(/article-markdown\.ts/);
    expect(workflow).toContain('node scripts/submit-indexnow.ts');
    expect(workflow).not.toMatch(/^\s+run: npm /m);
  });
});
