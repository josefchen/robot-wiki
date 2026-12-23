import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { citationLabel, getCitation } from '@/data/citations';
import { publishedModules } from '@/data/modules';
import {
  articleMarkdownFile,
  articleMarkdownPath,
  articleMarkdownUrl,
  buildArticleMarkdown,
  writeArticleMarkdownFiles,
} from '@/lib/article-markdown';
import { moduleSource } from '@/lib/module-source';
import { SITE_URL } from '@/lib/site';

const FIXTURE_SOURCE = [
  '---',
  'title: Fixture Article',
  '---',
  '',
  'import { ChunkSizeCurve } from \'@/components/interactive/chunk-size-curve\';',
  '',
  'Action chunking predicts a burst of moves <Cite id="act-aloha-2023" />.',
  '',
  '<ChunkSizeCurve className="my-6" />',
  '',
  'A <Term id="dagger">DAgger</Term> loop asks an expert.',
  '',
  '<Image id="aloha-unleashed-tasks-2024" />',
  '',
  'See [behavior cloning](/manipulation/bc-foundations/).',
  '',
  '<span id="fixture-anchor" />',
  '',
  '```mdx',
  '<Cite id="dagger-2011" />',
  '```',
  '',
].join('\n');

describe('article Markdown paths', () => {
  it('places the Markdown file beside the HTML article, not under it', () => {
    expect(articleMarkdownPath('manipulation', 'action-chunking')).toBe(
      '/manipulation/action-chunking.md',
    );
    expect(articleMarkdownUrl('manipulation', 'action-chunking')).toBe(
      `${SITE_URL}/manipulation/action-chunking.md`,
    );
  });
});

describe('buildArticleMarkdown', () => {
  const markdown = buildArticleMarkdown({
    domain: 'manipulation',
    slug: 'action-chunking',
    title: 'Action Chunking (ACT and ALOHA)',
    summary: 'Why robot policies predict a sequence of future moves at once.',
    source: FIXTURE_SOURCE,
  });

  it('keeps the published title, summary and canonical URL', () => {
    expect(markdown).toContain('title: "Action Chunking (ACT and ALOHA)"');
    expect(markdown).toContain(`canonical: ${SITE_URL}/manipulation/action-chunking/`);
    expect(markdown).toContain('# Action Chunking (ACT and ALOHA)');
    expect(markdown).toContain('Why robot policies predict a sequence of future moves at once.');
  });

  it('turns citations into source links and glossary terms into their visible text', () => {
    const act = getCitation('act-aloha-2023')!;
    expect(markdown).toContain(
      `Action chunking predicts a burst of moves [${citationLabel(act)}](${act.url}).`,
    );
    expect(markdown).toContain('A DAgger loop asks an expert.');
    expect(markdown.split('```')[0]).not.toContain('<Cite');
    expect(markdown).not.toContain('<Term');
  });

  it('keeps chart values, drops the component tag, and absolutizes internal links', () => {
    expect(markdown).not.toContain('ChunkSizeCurve');
    expect(markdown).not.toContain("import { ChunkSizeCurve }");
    expect(markdown).toContain('Moves per chunk');
    expect(markdown).toContain('44%');
    expect(markdown).toContain('ACT was tested at five chunk lengths');
    expect(markdown).toContain('```mdx\n<Cite id="dagger-2011" />\n```');
    expect(markdown).toContain(
      `[behavior cloning](${SITE_URL}/manipulation/bc-foundations/)`,
    );
    expect(markdown).toContain('<span id="fixture-anchor"></span>');
  });

  it('renders registered images as Markdown with their alt text', () => {
    expect(markdown).toMatch(/!\[.+\]\(https:\/\/robot-wiki\.com\/images\//);
    expect(markdown).not.toContain('<Image');
  });

  it('fails when a data-bearing widget would be dropped with no table or values', () => {
    expect(() =>
      buildArticleMarkdown({
        domain: 'manipulation',
        slug: 'fixture',
        title: 'Fixture',
        summary: 'Fixture summary for the dropped-widget test.',
        source: '<UnknownSourceTable />\n',
      }),
    ).toThrow(/UnknownSourceTable/);
  });

  it('refuses a citation the registry does not hold', () => {
    expect(() =>
      buildArticleMarkdown({
        domain: 'classical',
        slug: 'fixture',
        title: 'Fixture',
        summary: 'Fixture summary for the unknown citation test.',
        source: 'A claim <Cite id="no-such-source" />.\n',
      }),
    ).toThrow(/no-such-source/);
  });
});

describe('article Markdown export', () => {
  it('writes one sibling file per article and drops leftover Markdown', () => {
    const root = mkdtempSync(join(tmpdir(), 'article-md-'));
    mkdirSync(join(root, 'manipulation'), { recursive: true });
    writeFileSync(join(root, 'manipulation', '[slug].md'), '');
    writeFileSync(join(root, 'manipulation', 'retired.md'), 'stale');
    const sample = publishedModules().find(
      (entry) => entry.domain === 'manipulation' && entry.slug === 'action-chunking',
    )!;
    const written = writeArticleMarkdownFiles(
      root,
      [
        {
          domain: sample.domain,
          slug: sample.slug,
          title: sample.title,
          summary: sample.summary,
          source: moduleSource(sample.domain, sample.slug),
        },
      ],
      { sweepDomains: ['manipulation'] },
    );
    expect(written).toEqual([
      expect.objectContaining({ file: articleMarkdownFile(sample.domain, sample.slug) }),
    ]);
    const body = readFileSync(join(root, written[0]!.file), 'utf8');
    expect(body).toContain(`canonical: ${SITE_URL}/${sample.domain}/${sample.slug}/`);
    expect(body).toContain(`# ${sample.title}`);
    expect(body).toContain(sample.summary);
    expect(body).toContain('Policy and setup');
    expect(body).toContain('Moves per chunk');
    expect(body).toContain('Left weight');
    expect(existsSync(join(root, 'manipulation', '[slug].md'))).toBe(false);
    expect(existsSync(join(root, 'manipulation', 'retired.md'))).toBe(false);
  });

  it('builds Markdown for every published article from its current source', () => {
    for (const entry of publishedModules()) {
      const markdown = buildArticleMarkdown({
        domain: entry.domain,
        slug: entry.slug,
        title: entry.title,
        summary: entry.summary,
        source: moduleSource(entry.domain, entry.slug),
      });
      expect(markdown, `${entry.domain}/${entry.slug}`).toContain(`# ${entry.title}`);
      expect(markdown, `${entry.domain}/${entry.slug}`).toContain(entry.summary);
      expect(markdown, `${entry.domain}/${entry.slug}`).not.toMatch(/^import\s/m);
    }
  });

  it('runs in postbuild before the SEO check', () => {
    const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts.postbuild).toContain(
      'node scripts/write-article-markdown.ts && node scripts/check-seo.ts',
    );
  });
});
