/**
 * Writes the list of guides into README.md, between its two markers, from the
 * module registry. tests/unit/readme-guides.test.ts fails when the list is out
 * of date.
 *
 *   npm run generate:readme-guides
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DOMAINS, DOMAIN_META, publishedModules } from '../data/modules.ts';

const SITE = 'https://robot-wiki.com';
const START = '<!-- guides:start -->';
const END = '<!-- guides:end -->';

/** One fold per subject, so the README stays short and still links every guide. */
export function guideList(): string {
  const guides = publishedModules();
  return DOMAINS.map((domain) => {
    const own = guides.filter((guide) => guide.domain === domain).sort((a, b) => a.order - b.order);
    return [
      '<details>',
      `<summary>${DOMAIN_META[domain].name.replace(/&/g, '&amp;')} (${own.length})</summary>`,
      '',
      ...own.map((guide) => `- [${guide.title}](${SITE}/${guide.domain}/${guide.slug}/): ${guide.summary}`),
      '',
      '</details>',
    ].join('\n');
  }).join('\n\n');
}

export function withGuideList(readme: string): string {
  const [from, to] = [readme.indexOf(START), readme.indexOf(END)];
  if (from < 0 || to < from) throw new Error(`README.md needs ${START} and ${END}`);
  return `${readme.slice(0, from + START.length)}\n\n${guideList()}\n\n${readme.slice(to)}`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'README.md');
  writeFileSync(file, withGuideList(readFileSync(file, 'utf8')));
}
