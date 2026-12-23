import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import matter from 'gray-matter';
import { citationLabel, getCitation } from '../data/citations.ts';
import { getImage } from '../data/images.ts';
import { getTerm } from '../data/glossary.ts';
import { SITE_URL } from './site.ts';

export const MARKDOWN_MEDIA_TYPE = 'text/markdown; charset=utf-8';

/** Sibling of an article HTML path: /domain/slug/ → /domain/slug.md */
export function articleMarkdownPath(domain: string, slug: string): string {
  return `/${domain}/${slug}.md`;
}

export function articleMarkdownUrl(domain: string, slug: string, siteUrl: string = SITE_URL): string {
  return `${siteUrl}${articleMarkdownPath(domain, slug)}`;
}

export function articleCanonicalUrl(domain: string, slug: string, siteUrl: string = SITE_URL): string {
  return `${siteUrl}/${domain}/${slug}/`;
}

const FENCE = /\u0000F(\d+)\u0000/g;

function stashFences(source: string): { text: string; fences: string[] } {
  const fences: string[] = [];
  const text = source.replace(/```[\s\S]*?```/g, (block) => {
    fences.push(block);
    return `\u0000F${fences.length - 1}\u0000`;
  });
  return { text, fences };
}

function restoreFences(text: string, fences: readonly string[]): string {
  return text.replace(FENCE, (_, index: string) => fences[Number(index)] ?? '');
}

function absoluteHref(href: string, siteUrl: string): string {
  if (/^https?:\/\//i.test(href) || href.startsWith('#') || href.startsWith('mailto:')) return href;
  if (href.startsWith('/')) return `${siteUrl}${href}`;
  return href;
}

function citeReplacement(id: string): string {
  const citation = getCitation(id);
  if (!citation) throw new Error(`article-markdown: <Cite id="${id}" /> is not in the citation registry`);
  return `[${citationLabel(citation)}](${citation.url})`;
}

function imageBlock(id: string, siteUrl: string): string {
  const image = getImage(id);
  if (!image) throw new Error(`article-markdown: <Image id="${id}" /> is not in the image registry`);
  const src = absoluteHref(image.file, siteUrl);
  const lines = [`![${image.alt}](${src})`];
  if (image.caption.trim()) lines.push('', `*${image.caption}*`);
  return lines.join('\n');
}

function termText(id: string, children: string): string {
  const inner = children.trim();
  if (inner) return inner;
  return getTerm(id)?.term ?? id;
}

/**
 * Article MDX as a standalone Markdown file: existing title, summary and
 * body, citations as source links, images as Markdown, widgets dropped.
 * No new reader-facing sentences.
 */
export function buildArticleMarkdown(input: {
  domain: string;
  slug: string;
  title: string;
  summary: string;
  source: string;
  siteUrl?: string;
}): string {
  const siteUrl = input.siteUrl ?? SITE_URL;
  const canonical = articleCanonicalUrl(input.domain, input.slug, siteUrl);
  const { content } = matter(input.source);
  const { text: stashed, fences } = stashFences(content);

  let body = stashed
    .replace(/^import\s.+$/gm, '')
    .replace(/^export\s.+$/gm, '')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/<Cite\b[^>]*\bid=(["'])([^"']+)\1[^>]*\/>/g, (_, _q: string, id: string) =>
      citeReplacement(id),
    )
    .replace(
      /<Term\b[^>]*\bid=(["'])([^"']+)\1[^>]*>([\s\S]*?)<\/Term>/g,
      (_, _q: string, id: string, children: string) => termText(id, children),
    )
    .replace(/<Term\b[^>]*\bid=(["'])([^"']+)\1[^>]*\/>/g, (_, _q: string, id: string) =>
      termText(id, ''),
    )
    .replace(/<Image\b[^>]*\bid=(["'])([^"']+)\1[^>]*\/>/g, (_, _q: string, id: string) =>
      imageBlock(id, siteUrl),
    )
    .replace(/<span\s+id=(["'])([^"']+)\1\s*\/>/g, '<span id="$2"></span>')
    .replace(/<[A-Z][A-Za-z0-9]*\b[^>]*\/>/g, '')
    .replace(/<[A-Z][A-Za-z0-9]*\b[^>]*>[\s\S]*?<\/[A-Z][A-Za-z0-9]*>/g, '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label: string, href: string) => {
      const [path, hash = ''] = href.split('#');
      const abs = absoluteHref(path, siteUrl);
      return `[${label}](${abs}${hash ? `#${hash}` : ''})`;
    })
    .replace(/[ \t]+$/gm, '')
    .replace(/\s+([.,;:])/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  body = restoreFences(body, fences);

  const header = [
    '---',
    `title: ${JSON.stringify(input.title)}`,
    `canonical: ${canonical}`,
    '---',
    '',
    `# ${input.title}`,
    '',
    input.summary,
    '',
    body,
    '',
  ].join('\n');

  return header;
}

export type ArticleMarkdownRecord = {
  domain: string;
  slug: string;
  title: string;
  summary: string;
  source: string;
};

/** Path under the export root: domain/slug.md */
export function articleMarkdownFile(domain: string, slug: string): string {
  return `${domain}/${slug}.md`;
}

/**
 * Write one Markdown file per article under `exportRoot` (out/ or the
 * public/ mirror Vercel collects after postbuild). Drops leftover `.md`
 * files in swept domain folders so an unpublished article cannot linger.
 */
export function writeArticleMarkdownFiles(
  exportRoot: string,
  articles: readonly ArticleMarkdownRecord[],
  options: { siteUrl?: string; sweepDomains?: readonly string[] } = {},
): { file: string; bytes: number }[] {
  const planned = new Set(articles.map((article) => articleMarkdownFile(article.domain, article.slug)));
  const folders = new Set([
    ...articles.map((article) => article.domain),
    ...(options.sweepDomains ?? []),
  ]);
  for (const domain of folders) {
    const folder = join(exportRoot, domain);
    if (!existsSync(folder)) continue;
    for (const name of readdirSync(folder)) {
      if (!name.endsWith('.md')) continue;
      if (planned.has(`${domain}/${name}`)) continue;
      rmSync(join(folder, name));
    }
  }

  const written: { file: string; bytes: number }[] = [];
  for (const article of articles) {
    const file = articleMarkdownFile(article.domain, article.slug);
    const markdown = buildArticleMarkdown({ ...article, siteUrl: options.siteUrl });
    const path = join(exportRoot, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, markdown);
    written.push({ file, bytes: Buffer.byteLength(markdown) });
  }
  return written;
}
