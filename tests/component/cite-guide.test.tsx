import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CiteGuide } from '@/components/article/cite-guide';
import { publishedModules } from '@/data/modules';
import { guideBibtex, guideCitationText } from '@/lib/guide-citation';
import { SITE_URL } from '@/lib/site';

const entry = { domain: 'adjacent', slug: 'home-robots', title: 'Home Robots' } as const;
const updated = '2026-12-25';

describe('Cite this guide', () => {
  it('names the author, the revision and the canonical address', () => {
    expect(guideCitationText({ entry, updated })).toBe(
      `Chen, J. (2026). Home Robots. Robot Wiki. Updated 25 December 2026. ${SITE_URL}/adjacent/home-robots/`,
    );
  });

  it('writes BibTeX that LaTeX can read for every published guide', () => {
    const keys = new Set<string>();
    for (const guide of publishedModules()) {
      const bibtex = guideBibtex({ entry: guide, updated });
      expect(bibtex).toMatch(/^@misc\{robotwiki-[a-z0-9-]+-2026,\n/);
      expect(bibtex.split('{').length).toBe(bibtex.split('}').length);
      // An unescaped &, %, $, # or _ in the title stops a LaTeX run.
      const title = bibtex.match(/title\s+= \{\{(.*)\}\}/)![1];
      expect(title).not.toMatch(/(^|[^\\])[&%$#_]/);
      keys.add(bibtex.split('\n')[0]);
    }
    expect(keys.size).toBe(publishedModules().length);
  });

  it('keeps both forms in one closed disclosure', () => {
    const { container } = render(<CiteGuide entry={entry} updated={updated} />);
    const fold = container.querySelector('details')!;
    expect(fold.open).toBe(false);
    expect(screen.getByText('Cite this guide').closest('summary')).not.toBeNull();
    expect(container.querySelector('pre')!.textContent).toBe(guideBibtex({ entry, updated }));
  });
});
