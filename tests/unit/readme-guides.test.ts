import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { publishedModules } from '@/data/modules';
import { withGuideList } from '@/scripts/generate-readme-guides';

const readme = readFileSync('README.md', 'utf8');

describe('the list of guides in the README', () => {
  it('is up to date (npm run generate:readme-guides)', () => {
    expect(withGuideList(readme)).toBe(readme);
  });

  it('links every published guide once', () => {
    for (const { domain, slug } of publishedModules()) {
      expect(readme.split(`](https://robot-wiki.com/${domain}/${slug}/): `).length - 1, `${domain}/${slug}`).toBe(1);
    }
  });

  it('refuses a README without its markers', () => {
    expect(() => withGuideList('# Robot Wiki')).toThrow('guides:start');
  });
});
