/**
 * Build gate: every published article stays inside its budget
 * (lib/article-budget.ts): at most 1,000 prose words and a 60-word lead,
 * sources only through <Cite>, no commit-pinned links, encyclopedia voice
 * and no day-precise news dates.
 *
 * Articles that were over a limit when it arrived carry a ceiling in
 * data/article-budget-ceilings.json. A ceiling only ever goes down: an
 * article may shrink toward the limit, never grow past what it measured.
 *
 *   node scripts/check-article-budget.ts            check (prebuild)
 *   node scripts/check-article-budget.ts --report   print every article
 *   node scripts/check-article-budget.ts --tighten  lower ceilings to today's measurements
 *   node scripts/check-article-budget.ts --init     write the first ceilings (only when none exist)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { publishedModules } from '../data/modules.ts';
import {
  BUDGET_LABELS,
  LIMITS,
  budgetFindings,
  measureArticle,
  slackCeilings,
  type ArticleBudget,
  type BudgetKey,
} from '../lib/article-budget.ts';

const root = join(import.meta.dirname, '..');
const at = process.argv.indexOf('--content-dir');
const contentDir = at >= 0 && process.argv[at + 1] ? process.argv[at + 1] : join(root, 'content');
const ceilingsFile = join(root, 'data', 'article-budget-ceilings.json');
const report = process.argv.includes('--report');
const tighten = process.argv.includes('--tighten');
const init = process.argv.includes('--init');

type Ceilings = Record<string, Partial<ArticleBudget>>;
if (init && existsSync(ceilingsFile)) {
  console.error('article-budget: ceilings already exist; use --tighten, which only lowers them');
  process.exit(1);
}
const ceilings: Ceilings = existsSync(ceilingsFile) ? JSON.parse(readFileSync(ceilingsFile, 'utf8')) : {};

const rows = publishedModules().map(({ domain, slug }) => {
  const route = `/${domain}/${slug}/`;
  const measured = measureArticle(readFileSync(join(contentDir, domain, `${slug}.mdx`), 'utf8'));
  return { route, measured, ceiling: ceilings[route] ?? {} };
});

if (report) {
  for (const { route, measured } of [...rows].sort((a, b) => b.measured.proseWords - a.measured.proseWords)) {
    const parts = (Object.keys(LIMITS) as BudgetKey[]).map((key) => `${key} ${measured[key]}`);
    console.log(`  ${route}: ${parts.join(', ')}`);
  }
}

if (tighten || init) {
  const next: Ceilings = {};
  for (const row of rows) {
    const entry: Partial<ArticleBudget> = {};
    for (const key of Object.keys(LIMITS) as BudgetKey[]) {
      const value = init ? row.measured[key] : Math.min(row.ceiling[key] ?? 0, row.measured[key]);
      if (value > LIMITS[key]) entry[key] = value;
    }
    row.ceiling = entry;
    if (Object.keys(entry).length > 0) next[row.route] = entry;
  }
  for (const route of Object.keys(ceilings)) delete ceilings[route];
  Object.assign(ceilings, next);
  writeFileSync(ceilingsFile, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`article-budget: ${Object.keys(next).length} article(s) above a limit; ceilings written`);
}

const known = new Set(rows.map((row) => row.route));
const problems: string[] = [];
for (const route of Object.keys(ceilings)) {
  if (!known.has(route)) problems.push(`${route}: ceiling for an article that is not published; remove it`);
}
for (const { route, measured, ceiling } of rows) {
  for (const finding of budgetFindings(measured, ceiling)) {
    const over = finding.allowed > LIMITS[finding.key] ? `its ceiling of ${finding.allowed}` : `the limit of ${finding.allowed}`;
    problems.push(`${route}: ${finding.value} ${BUDGET_LABELS[finding.key]}, over ${over}`);
  }
}

if (problems.length > 0) {
  console.error(`article-budget: ${problems.length} problem(s)`);
  for (const problem of problems) console.error(`  ${problem}`);
  console.error('Cut the article: claim first, one proof, sources through <Cite>, no process notes.');
  process.exit(1);
}

const slack = rows.filter(({ measured, ceiling }) => slackCeilings(measured, ceiling).length > 0);
const capped = rows.filter(({ ceiling }) => Object.keys(ceiling).length > 0).length;
console.log(
  `article-budget: ${rows.length} articles within budget; ${capped} still on a ceiling` +
    (slack.length > 0 ? `; ${slack.length} can be tightened (--tighten)` : ''),
);
