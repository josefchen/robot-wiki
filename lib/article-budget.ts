import matter from 'gray-matter';
import { leadParagraph } from './article-lead.ts';

/**
 * The size and register limits every article is held to.
 *
 * An encyclopedia article states what a thing is, shows it once and stops.
 * These limits are measured on the MDX source so the check runs before the
 * build and gives the same answer on every machine.
 */
export interface ArticleBudget {
  /** Running prose words: no frontmatter, imports, tables, components or headings. */
  proseWords: number;
  /** Words in the opening paragraph. */
  leadWords: number;
  /** Markdown links to outside sites in the prose. Sources belong in <Cite>. */
  externalLinks: number;
  /** Links pinned to a commit hash. A pinned revision belongs in the citation. */
  pinnedLinks: number;
  /** "you", "your" and "yourself". */
  secondPerson: number;
  /** Day-precise dates such as "5 December". Articles give the year. */
  dayDates: number;
}

export type BudgetKey = keyof ArticleBudget;

export const LIMITS: ArticleBudget = {
  proseWords: 1000,
  leadWords: 60,
  externalLinks: 0,
  pinnedLinks: 0,
  secondPerson: 3,
  dayDates: 0,
};

export const BUDGET_LABELS: Record<BudgetKey, string> = {
  proseWords: 'prose words',
  leadWords: 'lead words',
  externalLinks: 'outside links in prose',
  pinnedLinks: 'commit-pinned links',
  secondPerson: '"you" or "your"',
  dayDates: 'day-precise dates',
};

const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December';
const DAY_DATE = new RegExp(`\\b\\d{1,2} (?:${MONTHS})\\b|\\b(?:${MONTHS}) \\d{1,2}(?:st|nd|rd|th)?\\b(?![\\d,]*\\d{3})`, 'g');
const PINNED = /\/(?:tree|blob|commit)\/[0-9a-f]{40}\b/g;
const EXTERNAL_LINK = /\]\(https?:\/\//g;
const SECOND_PERSON = /\b(?:you|your|yours|yourself)\b/gi;

function count(text: string, pattern: RegExp): number {
  return (text.match(pattern) ?? []).length;
}

/**
 * The prose a reader reads, as plain lines: no imports, tables, headings or
 * block components. Inline glossary terms, citations and links stay so the
 * register checks can see them.
 */
export function proseLines(source: string): string {
  const body = matter(source).content;
  const kept: string[] = [];
  let inComponent = false;
  for (const line of body.split('\n')) {
    const s = line.trim();
    if (/^(?:import|export)\s/.test(s)) continue;
    if (/^\|.*\|$/.test(s)) continue;
    if (inComponent) {
      if (s.endsWith('/>') || /^<\/[A-Za-z.]+>/.test(s)) inComponent = false;
      continue;
    }
    if (/^<[A-Za-z]/.test(s) && !/^<(?:Term|Cite)\b/.test(s)) {
      if (!(s.endsWith('/>') || /<\/[A-Za-z.]+>\s*$/.test(s))) inComponent = true;
      continue;
    }
    if (s.startsWith('#')) continue;
    kept.push(line);
  }
  return kept.join('\n');
}

/** Words in running text once tags and link targets are removed. */
export function wordCount(prose: string): number {
  const text = prose
    .replace(/<Cite[^>]*\/>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  return text.split(/\s+/).filter(Boolean).length;
}

export function measureArticle(source: string): ArticleBudget {
  const prose = proseLines(source);
  const lead = leadParagraph(source) ?? '';
  return {
    proseWords: wordCount(prose),
    leadWords: wordCount(lead),
    externalLinks: count(prose, EXTERNAL_LINK),
    pinnedLinks: count(matter(source).content, PINNED),
    secondPerson: count(wordlessMarkup(prose), SECOND_PERSON),
    dayDates: count(wordlessMarkup(prose), DAY_DATE),
  };
}

// Link targets and tag attributes are not read, so they cannot trip a
// register check.
function wordlessMarkup(prose: string): string {
  return prose
    .replace(/<Cite[^>]*\/>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
}

export interface BudgetFinding {
  key: BudgetKey;
  value: number;
  allowed: number;
}

/**
 * Over-limit measurements. A ceiling from the ratchet file raises the limit
 * for one article to what it measured when the limit arrived; it can only be
 * lowered, never raised, so an article can only get shorter.
 */
export function budgetFindings(
  measured: ArticleBudget,
  ceiling: Partial<ArticleBudget> = {},
): BudgetFinding[] {
  const findings: BudgetFinding[] = [];
  for (const key of Object.keys(LIMITS) as BudgetKey[]) {
    const allowed = Math.max(LIMITS[key], ceiling[key] ?? 0);
    if (measured[key] > allowed) findings.push({ key, value: measured[key], allowed });
  }
  return findings;
}

/** Ceilings that sit above the measurement and can be lowered now. */
export function slackCeilings(
  measured: ArticleBudget,
  ceiling: Partial<ArticleBudget> = {},
): BudgetKey[] {
  return (Object.keys(ceiling) as BudgetKey[]).filter(
    (key) => (ceiling[key] ?? 0) > Math.max(LIMITS[key], measured[key]),
  );
}
