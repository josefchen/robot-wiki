import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CiteGuide } from '@/components/article/cite-guide';
import { publishedModules } from '@/data/modules';
import { inspectFigureDocument } from '@/lib/figure-system-check';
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

  it('does not double the punctuation of a title that is a question', () => {
    const question = { domain: 'world-models', slug: 'taxonomy', title: 'What Is a World Model?' } as const;
    expect(guideCitationText({ entry: question, updated })).toContain('(2026). What Is a World Model? Robot Wiki.');
  });

  it('gives the date the guide header prints', () => {
    // One page must not carry two different "Updated" days.
    const template = readFileSync('app/(content)/[domain]/[slug]/page.tsx', 'utf8');
    expect(template).toContain('lastReviewed={mod.frontmatter?.lastReviewed}');
    expect(template).toContain('updated={mod.frontmatter?.lastReviewed ?? articleDateModified(domain, slug)}');
    for (const guide of publishedModules()) {
      const source = readFileSync(`content/${guide.domain}/${guide.slug}.mdx`, 'utf8');
      expect(source, guide.slug).toMatch(/^lastReviewed: "\d{4}-\d{2}-\d{2}"$/m);
    }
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

  it('is not counted as a figure', () => {
    const html = `<main>${renderToStaticMarkup(<CiteGuide entry={entry} updated={updated} />)}</main>`;
    expect(inspectFigureDocument(html, '/adjacent/home-robots/')).toEqual({ figures: [], violations: [] });
  });
});
