/**
 * Runs the SEO check over the static export: titles, descriptions and HTML
 * size on every sitemap URL; alt text and JSON-LD on every exported page; a
 * lastmod on every sitemap URL; every indexable page in the sitemap; every
 * published article in llms.txt with its Markdown sibling; a Markdown
 * sibling for every article that keeps data-bearing components; and named
 * AI answer crawlers in robots.txt.
 *
 *   node scripts/check-seo.ts [--root out]
 *
 * Exits 1 on any violation, naming the page and the rule.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { JSDOM } from 'jsdom';
import { publishedModules } from '../data/modules.ts';
import { AI_ANSWER_CRAWLERS } from '../lib/ai-crawlers.ts';
import { moduleSource } from '../lib/module-source.ts';
import {
  formatSeoViolation,
  inspectArticleMarkdown,
  inspectArticleMarkdownData,
  inspectLlmsTxt,
  inspectPageMarkup,
  inspectPageSize,
  inspectRobotsTxt,
  inspectSearchSnippet,
  inspectSitemap,
  isNoindex,
  sitemapEntries,
  type SeoViolation,
} from '../lib/seo-check.ts';
import { SITE_URL } from '../lib/site.ts';

const args = process.argv.slice(2);
const at = args.indexOf('--root');
const root = at >= 0 && args[at + 1] ? args[at + 1] : 'out';

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === '_next' ? [] : htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
}

function pageRoute(file: string): string {
  const path = `/${relative(root, file).split(sep).join('/')}`;
  return path.endsWith('/index.html') ? path.slice(0, -'index.html'.length) : path;
}

const sitemapPath = join(root, 'sitemap.xml');
if (!existsSync(sitemapPath)) {
  console.error(`seo: no sitemap at ${sitemapPath}; build the export first`);
  process.exit(1);
}
const sitemap = readFileSync(sitemapPath, 'utf8');
const listed = new Set(sitemapEntries(sitemap).map((entry) => entry.route));
const violations: SeoViolation[] = [...inspectSitemap(sitemap)];

const pages = new Map(htmlFiles(root).map((file) => [pageRoute(file), file]));
for (const route of listed) {
  if (!pages.has(route)) {
    violations.push({ route, rule: 'sitemap-coverage', detail: 'the sitemap lists a page the export does not have' });
  }
}
for (const [route, file] of [...pages].sort(([a], [b]) => a.localeCompare(b))) {
  const html = readFileSync(file);
  const document = new JSDOM(html.toString('utf8')).window.document;
  violations.push(...inspectPageMarkup(document, route));
  if (listed.has(route)) violations.push(...inspectSearchSnippet(document, route), ...inspectPageSize(html.length, route));
  else if (!isNoindex(document)) {
    violations.push({ route, rule: 'sitemap-coverage', detail: 'an indexable page is missing from the sitemap' });
  }
}

const articlePaths = publishedModules().map((entry) => `/${entry.domain}/${entry.slug}/`);
const llmsPath = join(root, 'llms.txt');
violations.push(
  ...inspectLlmsTxt(
    existsSync(llmsPath) ? readFileSync(llmsPath, 'utf8') : null,
    SITE_URL,
    articlePaths,
  ),
);
const markdownExists = (markdownPath: string) => existsSync(join(root, markdownPath.slice(1)));
violations.push(...inspectArticleMarkdown(articlePaths, markdownExists));
violations.push(
  ...inspectArticleMarkdownData(
    publishedModules()
      .filter((entry) => markdownExists(`/${entry.domain}/${entry.slug}.md`))
      .map((entry) => ({
        route: `/${entry.domain}/${entry.slug}/`,
        source: moduleSource(entry.domain, entry.slug),
        markdown: readFileSync(join(root, entry.domain, `${entry.slug}.md`), 'utf8'),
      })),
  ),
);
const robotsPath = join(root, 'robots.txt');
violations.push(
  ...inspectRobotsTxt(
    existsSync(robotsPath) ? readFileSync(robotsPath, 'utf8') : null,
    AI_ANSWER_CRAWLERS,
  ),
);

for (const violation of violations) console.error(`seo: ${formatSeoViolation(violation)}`);
console.log(
  `seo: ${violations.length ? 'FAIL' : 'ok'}; ${violations.length} violation(s) over ${pages.size} pages, ` +
    `${listed.size} sitemap URLs, ${publishedModules().length} published articles`,
);
process.exit(violations.length ? 1 : 0);
