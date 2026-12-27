/**
 * What a short company profile (/companies/<slug>/, a "brief") derives for
 * display: its sections, its summary split into text and numbered source
 * marks, the numbered source list, and the published articles that name
 * the company or its products, found in the MDX at build time.
 *
 * The brief's own text and the market map's row are data
 * (data/company-briefs/, data/companies.ts); nothing here types a fact.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { COMPANY_BRIEFS } from '../data/company-briefs/index.ts';
import { COMPANY_BRIEF_MATCH_TERMS, type BriefMatchTerms, type CompanyMatchTerms } from '../data/company-briefs/match-terms.ts';
import { getCitation, type Citation } from '../data/citations.ts';
import { publishedModules } from '../data/modules.ts';
import type { CompanyBrief } from '../data/schemas/company-brief.ts';
import { maskNonProse } from './prose-lint.ts';

export { COMPANY_BRIEFS };
export { briefCompany, companyPagePath } from './company-pages.ts';

export function companyBrief(slug: string): CompanyBrief {
  const brief = COMPANY_BRIEFS.find((candidate) => candidate.slug === slug);
  if (!brief) throw new Error(`no company brief ${slug}`);
  return brief;
}

export function isCompanyBriefSlug(slug: string): boolean {
  return COMPANY_BRIEFS.some((brief) => brief.slug === slug);
}

/** The page's sections, in reading order. `label` is the header's anchor text. */
export const BRIEF_SECTIONS = [
  { id: 'summary', label: 'Robots and results' },
  { id: 'record', label: 'Market record' },
  { id: 'articles', label: 'Articles' },
] as const;

export type BriefSectionId = (typeof BRIEF_SECTIONS)[number]['id'];

/** Each section's heading; the articles heading names the company. */
export function briefSectionTitle(id: BriefSectionId, companyName: string): string {
  if (id === 'articles') return `Articles that cover ${companyName}`;
  return BRIEF_SECTIONS.find((section) => section.id === id)!.label;
}

// ── Summary ───────────────────────────────────────────────────────────────

/** One citation token, "[[id]]". */
const TOKEN = /\[\[([^\]\s]+)\]\]/g;
/** A run of tokens cited together, with the space before each. */
const TOKEN_RUN = /(?:\s*\[\[[^\]\s]+\]\])+/g;

export type SummaryPart = { kind: 'text'; text: string } | { kind: 'cite'; ids: string[] };

/** A paragraph as its text and the runs of citation ids between, in order. */
export function summaryParts(paragraph: string): SummaryPart[] {
  const parts: SummaryPart[] = [];
  let at = 0;
  for (const match of paragraph.matchAll(TOKEN_RUN)) {
    const text = paragraph.slice(at, match.index);
    if (text) parts.push({ kind: 'text', text });
    parts.push({ kind: 'cite', ids: [...match[0].matchAll(TOKEN)].map((token) => token[1]) });
    at = match.index + match[0].length;
  }
  const rest = paragraph.slice(at);
  if (rest) parts.push({ kind: 'text', text: rest });
  return parts;
}

/** Every citation id the summary names, in order, with repeats. */
export function summaryCitationIds(brief: Pick<CompanyBrief, 'summary'>): string[] {
  return brief.summary.flatMap((paragraph) => [...paragraph.matchAll(TOKEN)].map((token) => token[1]));
}

export interface BriefSource {
  id: string;
  /** 1-based, by first citation in the summary: one id keeps one number. */
  number: number;
  citation: Citation;
}

/** The numbered source list: each cited id once, numbered by first citation. */
export function briefSources(brief: Pick<CompanyBrief, 'slug' | 'summary'>): BriefSource[] {
  const ids = [...new Set(summaryCitationIds(brief))];
  return ids.map((id, index) => {
    const citation = getCitation(id);
    if (!citation) throw new Error(`${brief.slug}: no citation ${id}`);
    return { id, number: index + 1, citation };
  });
}

/** A paragraph's text without its citation tokens. */
export function summaryPlainText(paragraph: string): string {
  return paragraph.replace(TOKEN_RUN, '').replace(/\s+/g, ' ').trim();
}

/** Words in the summary, citation tokens not counted. */
export function summaryWordCount(brief: Pick<CompanyBrief, 'summary'>): number {
  return brief.summary.flatMap((paragraph) => summaryPlainText(paragraph).split(' ').filter(Boolean)).length;
}

/**
 * A full stop that ends an abbreviation, not a sentence: "U.S.", "Inc.",
 * "No. 1". Checked only where no citation follows, since a citation always
 * closes its sentence.
 */
const ABBREVIATION = /(?:\b(?:[A-Za-z]\.){2,}|\b(?:Inc|Ltd|Co|Corp|No|Nos|Dr|Mr|Mrs|Ms|St|Jr|Sr|vs|approx|Fig)\.)$/;

/**
 * A candidate sentence end: terminal punctuation and closing quotes, the
 * citations that follow, then space before the next word.
 */
const SENTENCE_END = /[.!?]["”’)]*(?:\s*\[\[[^\]\s]+\]\])*(?=\s+(?!\[\[)\S)/g;

/** A paragraph's sentences, each with the citation tokens that close it. */
export function summarySentences(paragraph: string): string[] {
  const sentences: string[] = [];
  let start = 0;
  for (const match of paragraph.matchAll(SENTENCE_END)) {
    const cited = match[0].includes('[[');
    const head = paragraph.slice(start, match.index + 1);
    if (!cited && ABBREVIATION.test(head)) continue;
    const end = match.index + match[0].length;
    sentences.push(paragraph.slice(start, end).trim());
    start = end;
  }
  const rest = paragraph.slice(start).trim();
  if (rest) sentences.push(rest);
  return sentences;
}

/** True when the sentence closes on one or more citations, before or after its full stop. */
export function sentenceEndsWithCitation(sentence: string): boolean {
  return /\]\]\s*(?:[.!?]["”’)]*)?$/.test(sentence.trim());
}

// ── Articles that cover the company ───────────────────────────────────────

export function briefMatchTerms(slug: string): CompanyMatchTerms {
  const terms = COMPANY_BRIEF_MATCH_TERMS[slug];
  if (!terms) throw new Error(`${slug}: no match terms in data/company-briefs/match-terms.ts`);
  return terms;
}

const blank = (match: string) => match.replace(/[^\n]/g, ' ');

/** A markdown table's separator row, "| --- | :---: |". */
const TABLE_SEPARATOR = /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)*\|?\s*$/;

/**
 * An MDX body with everything but its prose blanked: import and export
 * statements, code, URLs and JSX tags (lib/prose-lint.ts maskNonProse),
 * and table header rows, whose cells name columns, not subjects.
 */
export function articleProseOnly(body: string): string {
  const lines = maskNonProse(body).split('\n');
  let inStatement = false;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (inStatement || /^(?:import|export)\s/.test(line)) {
      // A statement runs until the line that names its module or closes it.
      inStatement = !/(?:\sfrom\s+['"][^'"]+['"]|;)\s*$/.test(line);
      lines[index] = blank(line);
      continue;
    }
    if (/^\s*\|/.test(line) && TABLE_SEPARATOR.test(lines[index + 1] ?? '')) lines[index] = blank(line);
  }
  return lines.join('\n');
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * A term as a whole word: not inside a longer word or number, a component
 * name ("<Figure"), a path or an anchor.
 */
function termPattern(term: string): RegExp {
  return new RegExp(`(?<![\\p{L}\\p{N}_</#-])${escapeRegExp(term)}(?![\\p{L}\\p{N}_])`, 'gu');
}

/** How many times the prose names the company or its products. */
export function termMentions(prose: string, match: BriefMatchTerms): number {
  let text = prose;
  for (const phrase of match.except ?? []) text = text.replace(termPattern(phrase), blank);
  return match.terms.reduce((count, term) => count + [...text.matchAll(termPattern(term))].length, 0);
}

const PROSE = new Map<string, string>();

/** A published article's prose, read once per build. */
export function articleProse(domain: string, slug: string): string {
  const key = `${domain}/${slug}`;
  let prose = PROSE.get(key);
  if (prose === undefined) {
    const source = readFileSync(join(process.cwd(), 'content', domain, `${slug}.mdx`), 'utf8');
    prose = articleProseOnly(matter(source).content);
    PROSE.set(key, prose);
  }
  return prose;
}

export interface BriefArticle {
  domain: string;
  slug: string;
  title: string;
  /** The registry's one-line summary of the article. */
  summary: string;
  href: `/${string}/${string}/`;
  mentions: number;
}

/**
 * Every published article whose prose names the company or its products,
 * those that name them most first, then in registry order.
 */
export function briefArticles(brief: Pick<CompanyBrief, 'slug'>): BriefArticle[] {
  const match = briefMatchTerms(brief.slug);
  return publishedModules()
    .map((entry) => ({
      domain: entry.domain,
      slug: entry.slug,
      title: entry.title,
      summary: entry.summary,
      href: `/${entry.domain}/${entry.slug}/` as const,
      mentions: termMentions(articleProse(entry.domain, entry.slug), match),
    }))
    .filter((article) => article.mentions > 0)
    .sort((a, b) => b.mentions - a.mentions);
}

/** The articles section's lead: how many articles, in what order. */
export function articlesLead(count: number, companyName: string): string {
  if (count === 0) return `No published article names ${companyName} or its products yet.`;
  if (count === 1) return `One published article names ${companyName} or its products.`;
  return `${count} published articles name ${companyName} or its products, those that name them most often first.`;
}
