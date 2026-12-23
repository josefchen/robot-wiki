import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import matter from 'gray-matter';
import {
  isDataBearingWidget,
  renderMarkdownWidget,
} from './article-markdown-widgets.ts';
import { articleCanonicalUrl } from './article-markdown-url.ts';
import { maskMarkdownCode, scanJsxTags, type JsxTag } from './jsx-element-tree.ts';
import { SITE_URL } from './site.ts';

export {
  MARKDOWN_MEDIA_TYPE,
  articleCanonicalUrl,
  articleMarkdownPath,
  articleMarkdownUrl,
} from './article-markdown-url.ts';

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

type MdxElement = {
  name: string;
  attributes: string;
  start: number;
  end: number;
  innerStart: number;
  innerEnd: number;
};

function unclosedError(path: string, stack: readonly JsxTag[]): never {
  throw new Error(
    `${path} leaves <${stack.map(({ name }) => name).join('>, <')}> unclosed, so the Markdown export cannot keep its data`,
  );
}

function mismatchedClose(path: string, tag: JsxTag, open: JsxTag | undefined): never {
  throw new Error(
    `${path} closes </${tag.name}> at ${tag.index} where <${open?.name ?? 'nothing'}> is open, so the Markdown export cannot keep its data`,
  );
}

/** Top-level PascalCase MDX elements in `text`, innermost handled by recursion. */
function topLevelMdxElements(text: string, path: string): MdxElement[] {
  const masked = maskMarkdownCode(text);
  const tags = scanJsxTags(masked).filter((tag) => /^[A-Z]/.test(tag.name));
  const stack: JsxTag[] = [];
  const elements: MdxElement[] = [];
  for (const tag of tags) {
    if (tag.closing) {
      const open = stack.pop();
      if (open?.name !== tag.name) mismatchedClose(path, tag, open);
      if (stack.length > 0) continue;
      elements.push({
        name: open.name,
        attributes: open.attributes,
        start: open.index,
        end: tag.end + 1,
        innerStart: open.end + 1,
        innerEnd: tag.index,
      });
      continue;
    }
    if (tag.selfClosing) {
      if (stack.length === 0) {
        elements.push({
          name: tag.name,
          attributes: tag.attributes,
          start: tag.index,
          end: tag.end + 1,
          innerStart: tag.end + 1,
          innerEnd: tag.end + 1,
        });
      }
      continue;
    }
    stack.push(tag);
  }
  if (stack.length > 0) unclosedError(path, stack);
  return elements;
}

export type MdxComponentMount = {
  name: string;
  attributes: string;
};

/** Every PascalCase MDX mount in article source, nested included, fences excluded. */
export function listMdxComponentMounts(source: string, path = 'article.mdx'): MdxComponentMount[] {
  const { content } = matter(source);
  const { text } = stashFences(content);
  const cleaned = text.replace(/^import\s.+$/gm, '').replace(/^export\s.+$/gm, '');
  const mounts: MdxComponentMount[] = [];
  const walk = (fragment: string) => {
    for (const element of topLevelMdxElements(fragment, path)) {
      mounts.push({ name: element.name, attributes: element.attributes });
      walk(fragment.slice(element.innerStart, element.innerEnd));
    }
  };
  walk(cleaned);
  return mounts;
}

function convertMdxComponents(text: string, siteUrl: string, path: string): string {
  const elements = topLevelMdxElements(text, path);
  if (elements.length === 0) return text;
  let output = '';
  let cursor = 0;
  for (const element of elements) {
    output += text.slice(cursor, element.start);
    const inner = convertMdxComponents(text.slice(element.innerStart, element.innerEnd), siteUrl, path);
    const rendered = renderMarkdownWidget(element.name, element.attributes, inner, siteUrl);
    if (isDataBearingWidget(element.name) && !rendered.markdown.trim()) {
      throw new Error(
        `article-markdown: ${path} silently dropped <${element.name}>, which carries table, figure or stat data`,
      );
    }
    output += rendered.markdown;
    cursor = element.end;
  }
  return output + text.slice(cursor);
}

function markdownFingerprint(markdown: string): string | null {
  const line = markdown
    .split('\n')
    .map((row) => row.trim())
    .find((row) => row.length > 8 && !/^\|[\s-|]+\|$/.test(row));
  return line ?? (markdown.trim() ? markdown.trim().slice(0, 80) : null);
}

/**
 * Fail if a published article's Markdown omitted a data-bearing component
 * (empty render, or the rendered table/caption/values never landed in the file).
 */
export function inspectDroppedDataBearingWidgets(
  source: string,
  markdown: string,
  route: string,
  siteUrl: string = SITE_URL,
): { route: string; component: string; detail: string }[] {
  const path = `${route.replace(/^\//, '').replace(/\/$/, '')}.mdx`;
  const mounts = listMdxComponentMounts(source, path).filter((mount) => isDataBearingWidget(mount.name));
  const violations: { route: string; component: string; detail: string }[] = [];
  for (const mount of mounts) {
    const rendered = renderMarkdownWidget(mount.name, mount.attributes, '', siteUrl);
    if (!rendered.markdown.trim()) {
      violations.push({
        route,
        component: mount.name,
        detail: `<${mount.name}> is data-bearing but the Markdown export has no table, caption or values for it`,
      });
      continue;
    }
    const needle = markdownFingerprint(rendered.markdown)?.replace(/\s+([.,;:])/g, '$1');
    if (needle && !markdown.includes(needle)) {
      violations.push({
        route,
        component: mount.name,
        detail: `<${mount.name}> rendered data that is missing from the Markdown sibling`,
      });
    }
  }
  return violations;
}

/**
 * Article MDX as a standalone Markdown file: existing title, summary and
 * body, citations as source links, images as Markdown, data tables and
 * figure values kept. No new reader-facing sentences.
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
  const path = `${input.domain}/${input.slug}.mdx`;
  const { content } = matter(input.source);
  const { text: stashed, fences } = stashFences(content);

  let body = stashed
    .replace(/^import\s.+$/gm, '')
    .replace(/^export\s.+$/gm, '')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '');

  body = convertMdxComponents(body, siteUrl, path)
    .replace(/<span\s+id=(["'])([^"']+)\1\s*\/>/g, '<span id="$2"></span>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label: string, href: string) => {
      const [pathPart, hash = ''] = href.split('#');
      const abs = absoluteHref(pathPart, siteUrl);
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

  const dropped = inspectDroppedDataBearingWidgets(input.source, header, `/${input.domain}/${input.slug}/`, siteUrl);
  if (dropped.length > 0) {
    throw new Error(`article-markdown: ${dropped[0]!.detail} (${dropped[0]!.route})`);
  }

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
