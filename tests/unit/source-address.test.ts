import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { GET } from '@/app/paper-citations.json/route';
import { findPaperCitations, type PaperCitations } from '@/lib/arxiv-search';
import { firstCitationSections, inlineCitationIds } from '@/lib/references';
import { sourceAddress } from '@/lib/source-address';

describe('source lookup', () => {
  const kalman = 'https://doi.org/10.1115/1.3662552';
  const repo = 'https://github.com/NVIDIA/Isaac-GR00T';
  const request = vi.fn();
  let catalogue: PaperCitations;

  beforeAll(async () => {
    catalogue = await GET().json();
    request.mockImplementation(() => Promise.resolve(Response.json(catalogue)));
    vi.stubGlobal('fetch', request);
  });

  afterAll(() => vi.unstubAllGlobals());

  it('matches the first real mention and ignores headings and examples inside code', () => {
    const body = [
      '<Cite id="early" />',
      '## A **second** use of `x`',
      '<Cite id="early" />',
      '```', '## Hidden heading', '<Cite id="example" />', '```',
      '`<Cite id="sample" />` <Cite id="current" />',
    ].join('\n');
    const sections = firstCitationSections(body);
    expect([...sections.keys()]).toEqual(inlineCitationIds(body));
    expect([...sections]).toEqual([['early', ''], ['current', 'A second use of x']]);
  });

  it('accepts DOI forms and preserves the registered publisher link', async () => {
    for (const query of ['10.1115/1.3662552', 'DOI: 10.1115/1.3662552', kalman, 'http://dx.doi.org/10.1115/1.3662552/#page=4']) {
      expect(sourceAddress(query)).toBe(kalman);
      const result = await findPaperCitations(query);
      expect(result.sourceUrl).toBe(kalman);
      expect(result.hits).toContainEqual(expect.objectContaining({
        url: '/classical/state-estimation/#ref-kalman-1960-filter',
        excerpt: 'The Kalman filter is exact for linear models',
        source: expect.objectContaining({ url: '/classical/state-estimation/#cite-kalman-1960-filter' }),
      }));
    }
    const rss = await findPaperCitations('doi:10.15607/rss.2025.xxi.066');
    expect(rss.sourceUrl).toBe('https://doi.org/10.15607/RSS.2025.XXI.066');
    expect(rss.hits.some(hit => hit.url.endsWith('#ref-asap-2025'))).toBe(true);
  });

  it('matches quoted titles and pasted project links without fetching the input', async () => {
    const original = await findPaperCitations(repo);
    expect(original.hits.length).toBeGreaterThan(1);
    expect(await findPaperCitations(repo + '/?utm_medium=test#readme')).toEqual(original);
    expect(await findPaperCitations('"NVIDIA Isaac GR00T"', 'title')).toEqual(original);
    expect((await findPaperCitations(repo + '/issues')).hits).toEqual([]);
    expect((await findPaperCitations('https://unlisted.example/paper')).sourceUrl).toBeUndefined();
    expect(request.mock.calls).toEqual([['/paper-citations.json']]);
  });

  it('keeps distinct URL parameters, credentials and path case from producing false matches', () => {
    expect(sourceAddress('https://example.org/watch?v=1')).not.toBe(sourceAddress('https://example.org/watch?v=2'));
    expect(sourceAddress(repo)).not.toBe(sourceAddress(repo.toLowerCase()));
    expect(sourceAddress('https://doi.org@elsewhere.example/10.1115/1.3662552')).toBeUndefined();
    for (const text of ['javascript:foo', 'where is https://example.org', 'data:text/plain,hi', '10.1115', 'See DOI:10.1115/1.3662552']) {
      expect(sourceAddress(text)).toBeUndefined();
    }
  });

  it('resolves every indexed web source to exactly the stored chapter references', async () => {
    expect(Object.keys(catalogue.sources).length).toBeGreaterThan(0);
    for (const [url, record] of Object.entries(catalogue.sources)) {
      const result = await findPaperCitations(url);
      expect(result.sourceUrl, url).toBe(url);
      expect(result.hits.map(hit => hit.url), url).toEqual(
        record.citations.map(({article, ref}) => article + '#ref-' + ref),
      );
    }
  });
});
