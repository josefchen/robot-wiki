/**
 * Crawls every internal href of every exported HTML page and fails on any
 * link that would redirect or not resolve on the static host.
 *
 *   node scripts/check-internal-links.ts [--root out]
 *
 * Exits 1 on any 308 or 404, and on an export with no HTML pages.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { JSDOM } from 'jsdom';
import {
  citationTargetAudit,
  documentHrefs,
  documentSections,
  formatLinkProblem,
  guideReach,
  internalPathname,
  inspectPageLinks,
  type LinkProblem,
} from '../lib/internal-link-check.ts';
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

if (!existsSync(root)) {
  console.error(`internal-links: no export at ${root}; build it first`);
  process.exit(1);
}
const exists = (file: string) => {
  const path = join(root, file);
  return existsSync(path) && statSync(path).isFile();
};

const pages = htmlFiles(root).sort();
const guideLinks = new Map<string, Set<string>>();
const problems: LinkProblem[] = [];
const sections = new Map<string, ReturnType<typeof documentSections>>();
let links = 0;
for (const file of pages) {
  const route = pageRoute(file);
  const dom = new JSDOM(readFileSync(file, 'utf8'), { url: new URL(route, SITE_URL).href });
  const hrefs = documentHrefs(dom.window.document);
  const body = dom.window.document.querySelector('[data-article-body]');
  if (body) {
    const destinations = new Set<string>();
    for (const anchor of body.querySelectorAll('a[href]')) {
      const target = internalPathname(anchor.getAttribute('href')!, SITE_URL);
      if (target && target !== route) destinations.add(target);
    }
    guideLinks.set(route, destinations);
  }
  sections.set(route, documentSections(dom.window.document));
  dom.window.close();
  links += hrefs.length;
  problems.push(...inspectPageLinks(route, hrefs, SITE_URL, exists));
}

for (const problem of problems) console.error(`internal-links: ${formatLinkProblem(problem)}`);
let fragmentLinks = 0;
let missingFragments = 0;
for (const [page, { links: anchors }] of sections) {
  for (const anchor of anchors) {
    const destination = sections.get(anchor.route);
    if (!destination) continue; // Files such as PDFs can define their own fragment syntax.
    fragmentLinks++;
    if (!destination.targets.has(anchor.id)) {
      missingFragments++;
      console.error(`internal-links: ${page} links to ${anchor.href}, missing section in ${anchor.route}`);
    }
  }
}
// Partial exports used by link-check fixtures may have no search catalogue.
const catalogue = join(root, 'paper-citations.json');
if (existsSync(catalogue)) {
  const { checked, missing } = citationTargetAudit(JSON.parse(readFileSync(catalogue, 'utf8')), sections);
  missingFragments += missing.length;
  for (const href of missing) console.error(`internal-links: citation search points to a missing target at ${href}`);
  console.log(`internal-links: checked ${checked} search destinations for references and passages`);
}

// Editorial signal only. A missing route between subjects may be intentional.
if (guideLinks.size) {
  const { pairs, possible, missed } = guideReach(guideLinks);
  console.log(`internal-links: article text connects ${pairs} of ${possible} ordered guide pairs`);
  for (const [route, count] of missed) {
    console.warn(`internal-links: no path through article text to ${route} from ${count} other guides`);
  }
}

const redirects = problems.filter((problem) => problem.status === 308).length;
const failed = problems.length > 0 || missingFragments > 0 || pages.length === 0;
console.log(
  `internal-links: ${failed ? 'FAIL' : 'ok'}; ${pages.length} pages, ${links} hrefs, ` +
    `${redirects} redirecting, ${problems.length - redirects} unresolved, ` +
    `${fragmentLinks} section links, ${missingFragments} missing targets`,
);
process.exit(failed ? 1 : 0);
