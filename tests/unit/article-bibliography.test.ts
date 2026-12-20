import { describe, expect, it } from 'vitest';
import { GET, generateStaticParams } from '@/app/(content)/[domain]/[slug]/references.json/route';
import { articleBibliography, cslRecord } from '@/lib/article-bibliography';
import { publishedModules } from '@/data/modules';

describe('downloadable references', () => {
  it('retains dates, edition URLs, credit and further reading without guessing a publication year', () => {
    const entry = cslRecord({
      furtherReading: true,
      citation: {
        id: 'example', type: 'docs', title: 'A data card', authors: ['Lin Chao', 'Team A'],
        url: 'https://example.org/card/?version=2#terms', year: 'n.d.', accessedOn: '2026-10-17',
      },
    });
    expect(entry).toEqual({
      id: 'example', type: 'webpage', title: 'A data card',
      author: [{ literal: 'Lin Chao' }, { literal: 'Team A' }],
      URL: 'https://example.org/card/?version=2#terms',
      accessed: { 'date-parts': [[2026, 10, 17]] }, note: 'Further reading in Robot Wiki',
    });
  });

  it('exports every published list in printed order, with complete bylines and stable IDs', async () => {
    const paths = generateStaticParams();
    expect(paths).toHaveLength(publishedModules().length);
    for (const params of paths) {
      const response = await GET(new Request('https://robot-wiki.com/'), { params: Promise.resolve(params) });
      const records: ReturnType<typeof cslRecord>[] = await response.json();
      const { references } = articleBibliography(params.domain, params.slug);
      const ids = records.map(r => r.id);
      expect(ids).toEqual(references.map(r => r.citation.id));
      expect(new Set(ids).size).toBe(records.length);
      expect(records.map(r => r.author.map(a => a.literal))).toEqual(references.map(r => r.citation.authors));
      expect(records.map(r => r.URL)).toEqual(references.map(r => r.citation.url));
    }
  });

  it('does not resolve an unregistered path', async () => {
    const params = Promise.resolve({ domain: 'classical', slug: 'missing' });
    const response = await GET(new Request('https://robot-wiki.com/'), { params });
    expect(response.status).toBe(404);
  });
});
