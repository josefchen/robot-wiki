import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { questionsForArticles } from '../data/article-questions.ts';
import { getCitation } from '../data/citations.ts';
import { publishedModules } from '../data/modules.ts';
import { extractSections, type GuideLibrary } from '../lib/guide-sections.ts';
import { moduleLastReviewed } from '../lib/module-source.ts';
import { SITE_URL } from '../lib/site.ts';

const root = join(import.meta.dirname, '..');
const output = join(root, 'out', 'agents');
const mirror = join(root, 'public', 'agents');
const library: GuideLibrary = {
  version: 1,
  license: 'https://creativecommons.org/licenses/by/4.0/',
  guides: [],
};

rmSync(output, { recursive: true, force: true });
for (const article of publishedModules()) {
  const { domain, slug, title } = article;
  const url = SITE_URL + '/' + domain + '/' + slug + '/';
  const reviewed = moduleLastReviewed(domain, slug);
  const html = readFileSync(join(root, 'out', domain, slug, 'index.html'), 'utf8');
  const dom = new JSDOM(html);
  try {
    const doc = dom.window.document;
    const body = doc.querySelector('[data-article-body]');
    if (!body || !reviewed || doc.querySelector('link[rel="canonical"]')?.getAttribute('href') !== url) {
      throw new Error('Missing body, review date or canonical URL for ' + url);
    }
    const sections = extractSections(body, url, getCitation);
    if (!sections.length || !sections.some(s => s.sources.length)) throw new Error('No cited passages on ' + url);
    for (const question of questionsForArticles([article])) {
      const section = sections.find(s => s.url === SITE_URL + question.href);
      if (!section || !question.source) continue;
      const { label, url: sourceUrl } = question.source;
      if (!section.sources.some(s => s.url === sourceUrl)) section.sources.push({ title: label, url: sourceUrl });
    }
    const guide = { title, url, reviewed, sections };
    library.guides.push(guide);
    mkdirSync(join(output, domain), { recursive: true });
    writeFileSync(join(output, domain, slug + '.json'), JSON.stringify(guide) + '\n');
  } finally {
    dom.window.close();
  }
}
writeFileSync(join(output, 'guides.json'), JSON.stringify(library) + '\n');
// The Next.js preset collects public/ after postbuild, as for Pagefind.
rmSync(mirror, { recursive: true, force: true });
cpSync(output, mirror, { recursive: true });
console.log('Guide export:', library.guides.length, 'guides,', library.guides.flatMap(g => g.sections).length, 'sections');
