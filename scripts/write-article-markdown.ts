/**
 * Post-build article Markdown: one {domain}/{slug}.md sibling per published
 * HTML article. Next.js cannot emit `/{domain}/{slug}.md` from a route
 * folder named `[slug].md` (that name is a literal segment, not a dynamic
 * slug), so this writes the files into the export after `next build`.
 *
 *   node scripts/write-article-markdown.ts
 *
 * Mirrors into public/ because Vercel's Next.js preset collects public/
 * after postbuild, as for Pagefind and /agents/.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DOMAINS, publishedModules } from '../data/modules.ts';
import { writeArticleMarkdownFiles } from '../lib/article-markdown.ts';
import { moduleSource } from '../lib/module-source.ts';

const root = join(import.meta.dirname, '..');
const outDir = join(root, 'out');
const publicDir = join(root, 'public');

if (!existsSync(outDir)) {
  console.error('write-article-markdown: FAILED (out/ does not exist; run next build first)');
  process.exit(1);
}

const articles = publishedModules().map((entry) => ({
  domain: entry.domain,
  slug: entry.slug,
  title: entry.title,
  summary: entry.summary,
  source: moduleSource(entry.domain, entry.slug),
}));

const options = { sweepDomains: DOMAINS };
const written = writeArticleMarkdownFiles(outDir, articles, options);
writeArticleMarkdownFiles(publicDir, articles, options);

const bytes = written.reduce((sum, file) => sum + file.bytes, 0);
console.log(
  `write-article-markdown: OK (${written.length} files, ${bytes} bytes; mirrored to public/)`,
);
