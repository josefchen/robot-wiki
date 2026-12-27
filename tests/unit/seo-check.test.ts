import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import {
  citationTargetAudit,
  documentSections,
  guideReach,
  inspectPageLinks,
  internalPathname,
  resolveExportPath,
} from '@/lib/internal-link-check';
import {
  inspectArticleMarkdown,
  inspectArticleMarkdownData,
  inspectLlmsTxt,
  inspectPageMarkup,
  inspectPageSize,
  inspectRobotsTxt,
  inspectSearchSnippet,
  inspectSitemap,
  isNoindex,
  PAGE_BYTES_MAX,
  type SeoRule,
} from '@/lib/seo-check';

const SITE = 'https://robot-wiki.com';
const TITLE = 'Kalman Filter for Robot State Estimation | Robot Wiki';
const DESCRIPTION =
  'A Kalman filter fuses a motion model with noisy sensor readings to estimate a robot state, and its covariance says how far to trust it.';
const page = ({
  title = TITLE,
  description = DESCRIPTION as string | null,
  body = '<img src="/a.png" alt="A diagram">',
  jsonLd = '{"@context":"https://schema.org","@type":"Article"}' as string | null,
} = {}) =>
  new JSDOM(
    `<!doctype html><html><head><title>${title}</title>` +
      (description === null ? '' : `<meta name="description" content="${description}">`) +
      (jsonLd === null ? '' : `<script type="application/ld+json">${jsonLd}</script>`) +
      `</head><body><main>${body}</main></body></html>`,
  ).window.document;
const rules = (violations: { rule: SeoRule }[]) => violations.map((v) => v.rule);

it('checks native lesson targets and resolves encoded or relative section links in the reader’s page', () => {
  const dom = new JSDOM(
    '<noscript><span id="rover">Rover</span></noscript><a name="old"></a><a href="#rover">Here</a>' +
    '<a href="../article/#caf%C3%A9:~:text=cup">There</a><a href="#missing">Stale</a>' +
    '<a href="#top">Top</a><a href="#:~:text=reading">Text</a><a href="https://other.test/#remote">External</a>',
    { url: SITE + '/guide/' },
  );
  const { targets, links } = documentSections(dom.window.document);
  expect([...targets].sort()).toEqual(['old', 'rover']);
  expect(links.map(({ route, id }) => [route, id])).toEqual([
    ['/guide/', 'rover'], ['/article/', 'café'], ['/guide/', 'missing'],
  ]);
  expect(targets.has('missing')).toBe(false);
  dom.window.close();
});

it('detects disconnected groups even when every guide has an incoming link', () => {
  const links = new Map([
    ['a', new Set(['b', 'index'])], ['b', new Set(['a', 'b'])],
    ['c', new Set(['d', 'b'])], ['d', new Set(['c'])],
  ]);
  expect(guideReach(links)).toEqual({
    pairs: 8, possible: 12, missed: new Map([['c', 2], ['d', 2]]),
  });
  links.get('a')!.add('c');
  expect(guideReach(links)).toEqual({ pairs: 12, possible: 12, missed: new Map() });
});

it('checks reference and passage targets in the right article, including sources without arXiv IDs', () => {
  const pages = new Map([
    ['/a/', { targets: new Set(['ref-study', 'cite-study']) }],
    ['/b/', { targets: new Set(['ref-study']) }],
  ]);
  const audit = citationTargetAudit({
    papers: { '2401.00001': { title: 'Paper', citations: [
      { article: '/a/', ref: 'study' }, { article: '/b/', ref: 'study' },
    ] } },
    sources: { 'https://example.org/manual': { title: 'Manual', citations: [{ article: '/gone/', ref: 'manual' }] } },
  }, pages);
  expect(audit.checked).toBe(6);
  expect(audit.missing).toEqual(['/b/#cite-study', '/gone/#ref-manual', '/gone/#cite-manual']);
});

describe('SEO check', () => {
  it('passes a page that meets every rule', () => {
    expect(inspectSearchSnippet(page(), '/x/')).toEqual([]);
    expect(inspectPageMarkup(page(), '/x/')).toEqual([]);
  });

  it('fails a title over 60 characters and a missing title', () => {
    expect(rules(inspectSearchSnippet(page({ title: `${'T'.repeat(48)} | Robot Wiki` }), '/x/'))).toEqual(['title-length']);
    expect(rules(inspectSearchSnippet(page({ title: `${'T'.repeat(47)} | Robot Wiki` }), '/x/'))).toEqual([]);
    expect(rules(inspectSearchSnippet(page({ title: '' }), '/x/'))).toEqual(['title-length']);
  });

  it('fails a description outside 70 to 155 characters, or none', () => {
    for (const size of [69, 156]) {
      expect(rules(inspectSearchSnippet(page({ description: 'd'.repeat(size) }), '/x/')), String(size)).toEqual(['description-length']);
    }
    for (const size of [70, 155]) {
      expect(rules(inspectSearchSnippet(page({ description: 'd'.repeat(size) }), '/x/')), String(size)).toEqual([]);
    }
    expect(rules(inspectSearchSnippet(page({ description: null }), '/x/'))).toEqual(['description-length']);
  });

  it('fails a page before it outgrows the part Googlebot reads', () => {
    expect(PAGE_BYTES_MAX).toBeLessThan(2_000_000);
    expect(inspectPageSize(PAGE_BYTES_MAX, '/x/')).toEqual([]);
    expect(rules(inspectPageSize(PAGE_BYTES_MAX + 1, '/x/'))).toEqual(['page-size']);
  });

  it('fails an image without alt text, empty alt included', () => {
    expect(rules(inspectPageMarkup(page({ body: '<img src="/a.png">' }), '/x/'))).toEqual(['img-alt']);
    expect(rules(inspectPageMarkup(page({ body: '<img src="/a.png" alt=" ">' }), '/x/'))).toEqual(['img-alt']);
  });

  it('fails a page without JSON-LD or with JSON-LD that does not parse', () => {
    expect(rules(inspectPageMarkup(page({ jsonLd: null }), '/x/'))).toEqual(['json-ld']);
    expect(rules(inspectPageMarkup(page({ jsonLd: '{"@type":' }), '/x/'))).toEqual(['json-ld']);
  });

  it('fails a sitemap URL without lastmod', () => {
    const xml = (lastmod: string) =>
      `<urlset><url><loc>${SITE}/</loc><lastmod>2026-10-01</lastmod></url><url><loc>${SITE}/a/</loc>${lastmod}</url></urlset>`;
    expect(inspectSitemap(xml('<lastmod>2026-09-01</lastmod>'))).toEqual([]);
    expect(inspectSitemap(xml(''))).toEqual([expect.objectContaining({ route: '/a/', rule: 'sitemap-lastmod' })]);
  });

  it('fails an llms.txt that misses a published article, or no llms.txt', () => {
    const text = [
      `- [A](${SITE}/classical/a/): A. ([Markdown](${SITE}/classical/a.md))`,
      `- [B](${SITE}/classical/b/): B. ([Markdown](${SITE}/classical/b.md))`,
      '',
    ].join('\n');
    expect(inspectLlmsTxt(text, SITE, ['/classical/a/', '/classical/b/'])).toEqual([]);
    expect(inspectLlmsTxt(text, SITE, ['/classical/a/', '/classical/c/']).map((v) => v.route)).toEqual([
      '/classical/c/',
      '/classical/c.md',
    ]);
    expect(rules(inspectLlmsTxt(null, SITE, ['/classical/a/']))).toEqual(['llms-article']);
    expect(
      inspectLlmsTxt(`- [A](${SITE}/classical/a/): A.\n`, SITE, ['/classical/a/']).map((v) => v.route),
    ).toEqual(['/classical/a.md']);
  });

  it('fails Markdown that silently drops a data-bearing table', () => {
    expect(
      rules(
        inspectArticleMarkdownData([
          {
            route: '/manipulation/action-chunking/',
            source: '<PolicyChunkingTable />\n',
            markdown: '# Action chunking\n\nProse only.\n',
          },
        ]),
      ),
    ).toEqual(['article-markdown-data']);
  });

  it('fails a published article whose Markdown sibling is missing from the export', () => {
    const files = new Set(['/classical/a.md']);
    expect(inspectArticleMarkdown(['/classical/a/', '/classical/b/'], (path) => files.has(path))).toEqual([
      expect.objectContaining({ route: '/classical/b.md', rule: 'article-markdown' }),
    ]);
  });

  it('fails an allowing robots.txt that omits a named answer crawler', () => {
    const allowing = 'User-Agent: *\nAllow: /\n\nUser-Agent: GPTBot\nAllow: /\n';
    expect(inspectRobotsTxt(allowing, ['GPTBot'])).toEqual([]);
    expect(rules(inspectRobotsTxt(allowing, ['GPTBot', 'PerplexityBot']))).toEqual(['robots-ai-crawlers']);
    expect(inspectRobotsTxt('User-Agent: *\nDisallow: /\n', ['GPTBot'])).toEqual([]);
    expect(rules(inspectRobotsTxt(null, ['GPTBot']))).toEqual(['robots-ai-crawlers']);
  });

  it('reads noindex from the robots meta', () => {
    expect(isNoindex(new JSDOM('<meta name="robots" content="noindex, follow">').window.document)).toBe(true);
    expect(isNoindex(page())).toBe(false);
  });
});

describe('internal-link check', () => {
  const files = new Set(['/index.html', '/classical/kinematics/index.html', '/feed.xml', '/images/a.png']);
  const exists = (file: string) => files.has(file);

  it('treats site-relative and canonical-origin links as internal, and nothing else', () => {
    expect(internalPathname('/classical/kinematics/?q=1#x', SITE)).toBe('/classical/kinematics/');
    expect(internalPathname(`${SITE}/feed.xml`, SITE)).toBe('/feed.xml');
    for (const href of ['#top', 'https://arxiv.org/abs/1', 'mailto:a@b.c', '//cdn.example/x']) {
      expect(internalPathname(href, SITE), href).toBeNull();
    }
  });

  it('resolves pages and files the way the trailing-slash host serves them', () => {
    expect(resolveExportPath('/', exists)).toEqual({ status: 200 });
    expect(resolveExportPath('/classical/kinematics/', exists)).toEqual({ status: 200 });
    expect(resolveExportPath('/classical/kinematics', exists)).toEqual({ status: 308, location: '/classical/kinematics/' });
    expect(resolveExportPath('/feed.xml', exists)).toEqual({ status: 200 });
    expect(resolveExportPath('/feed.xml/', exists)).toEqual({ status: 308, location: '/feed.xml' });
    expect(resolveExportPath('/classical/missing/', exists)).toEqual({ status: 404 });
  });

  it('fails a planted link without its trailing slash', () => {
    const hrefs = ['/classical/kinematics/', '/images/a.png', 'https://example.com/x'];
    expect(inspectPageLinks('/p/', hrefs, SITE, exists)).toEqual([]);
    expect(inspectPageLinks('/p/', [...hrefs, '/classical/kinematics'], SITE, exists)).toEqual([
      { page: '/p/', href: '/classical/kinematics', status: 308, location: '/classical/kinematics/' },
    ]);
  });
});
