import matter from 'gray-matter';
import { ARTICLE_QUESTIONS_HEADING, questionsForArticles, type TableComparison } from '../data/article-questions.ts';
import { articleMarkdownUrl } from './article-markdown-url.ts';
import { leadParagraph, sentences } from './article-lead.ts';
import { articlePassages } from './llms-passages.ts';
import { inlineCitationIds } from './references.ts';

/**
 * The two plain-text maps of the site that `/llms.txt` and `/llms-full.txt`
 * serve. Both are generated at build time from the registry, so an article
 * added to or removed from `data/modules.ts` appears in or leaves both files
 * on the next build; nothing here is maintained by hand.
 */

export interface LlmsCitation {
  label: string;
  title: string;
  url: string;
}

export interface LlmsArticle {
  domain: string;
  slug: string;
  title: string;
  summary: string;
  /** The article's MDX source, front matter included. */
  source: string;
}

/** A standalone page from the sitemap, with its search title and description. */
export interface LlmsPage {
  path: string;
  title: string;
  description: string;
}

export interface LlmsInput {
  siteUrl: string;
  siteName: string;
  descriptor: string;
  domains: ReadonlyArray<{ id: string; name: string; description: string }>;
  articles: readonly LlmsArticle[];
  /** Every sitemap standalone page, in sitemap order. */
  pages: readonly LlmsPage[];
  citation: (id: string) => LlmsCitation | undefined;
}

/** Pages about the site itself, listed under llms.txt's skippable `## Optional`. */
export const LLMS_OPTIONAL_PATHS: readonly string[] = ['/credits/', '/editorial-policy/', '/about/', '/a-z/'];

/** How many cited, numeric sentences llms-full.txt keeps per article. */
export const KEY_FACTS_PER_ARTICLE = 5;

const CITE = /<Cite\b[^>]*\bid="([^"]+)"[^>]*\/>/g;
const MARKER = /\u0001([^\u0002]+)\u0002/g;
const HAS_MARKER = /\u0001[^\u0002]+\u0002/;

function articleUrl(input: LlmsInput, article: LlmsArticle): string {
  return `${input.siteUrl}/${article.domain}/${article.slug}/`;
}

function paperIndexGuide(siteUrl: string): string {
  return `Find which technical chapters cite a paper in the [arXiv citation index](${siteUrl}/paper-citations.json). Use an arXiv number under \`papers\` or a registered URL under \`sources\`. Append \`#ref-\` and the \`ref\` value to the \`article\` path for the reference, or use \`#cite-\` for its first use in the text.`;
}

function companySourcesGuide(siteUrl: string): string {
  return `Look up a company in the [market map source index](${siteUrl}/company-sources.json). Each entry links to its market map record and lists its sources in the order shown there.`;
}

function guideSections(siteUrl: string): string {
  return [
    `Read [guide sections with sources](${siteUrl}/agents/guides.json) or one guide at \`/agents/{domain}/{slug}.json\`. In each section, [1] means the first item in its own sources. Cite the section URL and check the original work.`,
    `For a specific passage, connect an MCP client to ${siteUrl}/api/mcp/ over Streamable HTTP. Call search(query), then fetch(id). Both tools are read-only and require no key.`,
  ].join('\n\n');
}

/** Prose with inline markup unwrapped and each citation kept as a marker. */
function proseText(block: string): string {
  return block
    .replace(CITE, (_, id: string) => `\u0001${id}\u0002`)
    .replace(/<Term\b[^>]*>([\s\S]*?)<\/Term>/g, '$1')
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|[^\w*])\*([^*\s][^*]*)\*(?=[^\w*]|$)/g, '$1$2')
    .replace(/(^|[^\w])_([^_\s][^_]*)_(?=[^\w]|$)/g, '$1$2')
    .replace(/\s+([.,;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/** A sentence with its citation markers replaced by Markdown source links. */
function withSources(input: LlmsInput, text: string): { text: string; cited: number } {
  let cited = 0;
  const rendered = text.replace(MARKER, (_, id: string) => {
    const source = input.citation(id);
    if (!source) throw new Error(`llms: <Cite id="${id}" /> is not in the citation registry`);
    cited += 1;
    return ` [${source.label}](${source.url})`;
  });
  return { text: rendered.replace(/\s+([.,;:])/g, '$1').replace(/\s+/g, ' ').trim(), cited };
}

/** Top-level prose paragraphs of the body, in reading order. */
function proseBlocks(source: string): string[] {
  return matter(source)
    .content.replace(/```[\s\S]*?```/g, '')
    .split(/\n\s*\n/)
    .map((block) => block.split('\n').map((line) => line.trim()).join(' ').trim())
    .filter((block) => /^(?:[A-Z0-9"“‘(]|\*\*?[A-Z]|<Term\b)/.test(block))
    .filter((block) => !/^(?:import|export)\s/.test(block));
}

/** The lead paragraph with its sources, as llms-full.txt prints it. */
export function articleLead(input: LlmsInput, article: LlmsArticle): string {
  const lead = leadParagraph(article.source);
  if (!lead) throw new Error(`llms: ${article.domain}/${article.slug} has no lead paragraph`);
  return withSources(input, proseText(lead)).text;
}

/**
 * Key facts: the first body sentences after the lead that state a number
 * and cite a source, each printed with the sources it cites.
 */
export function articleKeyFacts(input: LlmsInput, article: LlmsArticle): string[] {
  const lead = leadParagraph(article.source);
  const facts: string[] = [];
  for (const block of proseBlocks(article.source)) {
    if (block === lead) continue;
    for (const sentence of sentences(proseText(block))) {
      if (!HAS_MARKER.test(sentence) || !/\d/.test(sentence.replace(MARKER, ''))) continue;
      facts.push(withSources(input, sentence).text);
      if (facts.length === KEY_FACTS_PER_ARTICLE) return facts;
    }
  }
  return facts;
}

/**
 * `/llms.txt`: every domain and published article with a one-line summary,
 * then every sitemap standalone page, the pages about the site last.
 */
export function buildLlmsTxt(input: LlmsInput): string {
  const lines = [`# ${input.siteName}`, '', `> ${input.descriptor}`, ''];
  lines.push(
    `Every article cites its primary sources inline. The full digest of leads and key facts is at ${input.siteUrl}/llms-full.txt.`,
    '',
    guideSections(input.siteUrl),
    '',
    paperIndexGuide(input.siteUrl),
    '',
    companySourcesGuide(input.siteUrl),
    '',
  );
  for (const domain of input.domains) {
    lines.push(`## ${domain.name}`, '');
    lines.push(`- [${domain.name}](${input.siteUrl}/${domain.id}/): ${domain.description}`);
    for (const article of input.articles.filter((entry) => entry.domain === domain.id)) {
      const markdown = articleMarkdownUrl(article.domain, article.slug, input.siteUrl);
      lines.push(
        `- [${article.title}](${articleUrl(input, article)}): ${article.summary} ([Markdown](${markdown}))`,
      );
    }
    lines.push('');
  }
  const questions = questionsForArticles(input.articles);
  if (questions.length > 0) {
    lines.push(`## ${ARTICLE_QUESTIONS_HEADING}`, '');
    for (const {label, href, source} of questions) {
      const example = source ? ` · [${source.label}](${source.url})` : '';
      lines.push(`- [${label}](${input.siteUrl}${href})${example}`);
    }
    lines.push('');
  }
  const sections: Array<[string, LlmsPage[]]> = [
    ['Data and tools', input.pages.filter((page) => !LLMS_OPTIONAL_PATHS.includes(page.path))],
    ['Optional', input.pages.filter((page) => LLMS_OPTIONAL_PATHS.includes(page.path))],
  ];
  for (const [heading, pages] of sections) {
    if (pages.length === 0) continue;
    lines.push(`## ${heading}`, '');
    for (const page of pages) lines.push(`- [${page.title}](${input.siteUrl}${page.path}): ${page.description}`);
    lines.push('');
  }
  return `${lines.join('\n').trimEnd()}\n`;
}

/** Read a labelled comparison cell and use the source IDs cited in its own row. */
function comparisonTable(input: LlmsInput, lines: readonly string[], comparison: TableComparison, passageUrl: string): string[] {
  const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/)
    .map(cell => cell.replace(CITE, '').trim());
  const rows: Array<{ value: string; ids: string[] }> = [];
  for (const block of lines.join('\n').split(/\n\s*\n/)) {
    const table = block.trim().split('\n');
    if (table.length < 3 || !cells(table[1]).every(cell => /^:?-+:?$/.test(cell))) continue;
    const column = cells(table[0]).indexOf(comparison.column);
    if (column === -1) continue;
    for (const line of table.slice(2)) {
      const row = cells(line);
      if (row[0] === comparison.row) rows.push({ value: row[column] ?? '', ids: inlineCitationIds(line) });
    }
  }
  if (rows.length !== 1) throw new Error(`llms: expected one ${comparison.row} row with column ${comparison.column}`);
  const values = rows[0].value.split(/,\s+/).map(part => /^([^()[\]]+) \(([^()]+)\)$/.exec(part));
  const sourceRows = comparison.sources.map(({ tag, label, citation }) => {
    const matches = values.filter(match => match?.[2] === tag);
    const source = input.citation(citation);
    const value = matches[0]?.[1];
    if (!value || matches.length !== 1 || !rows[0].ids.includes(citation) || !source) {
      throw new Error(`llms: cannot pair ${comparison.row} ${comparison.column} with source ${tag}`);
    }
    return `| ${label} | ${value} | ${source.url} |`;
  });
  if (values.length !== sourceRows.length) throw new Error(`llms: unpaired value for ${comparison.row} ${comparison.column}`);
  const field = comparison.column.toLowerCase();
  return [
    `${comparison.row} ${field}`, '',
    `| Manufacturer source | Reported ${field} | Original URL |`, '| --- | --- | --- |',
    ...sourceRows, '',
    `Robot Wiki comparison table — ${passageUrl}`, '',
  ];
}

/** Sources for the exact passages linked by the reader question directory. */
function questionSources(input: LlmsInput, article: LlmsArticle): string[] {
  const questions = questionsForArticles([article]);
  if (!questions.length) return [];

  const { content, data } = matter(article.source);
  const { introduction, sections, forFragment } = articlePassages(content);
  const declared = new Set<string>(data.citations ?? []);
  const lines: string[] = [];

  for (const { href, label, answerExcerpt, comparison, citations, source: questionSource } of questions) {
    const fragment = href.split('#')[1];
    let ids: string[];
    let answer: string[] = [];
    if (fragment.startsWith('ref-')) {
      const id = fragment.slice(4);
      const groups = [introduction, ...sections.map((section) => section.lines)];
      ids = groups.some((lines) => inlineCitationIds(lines.join('\n')).includes(id)) ? [id] : [];
    } else {
      const section = forFragment(fragment);
      ids = section ? inlineCitationIds(section.lines.join('\n')) : [];
      if (comparison && section) answer = comparisonTable(input, section.lines, comparison, `${input.siteUrl}${href}`);
    }
    if (citations) {
      for (const id of citations) {
        if (!ids.includes(id)) throw new Error(`llms: question source "${id}" missing from ${href}`);
      }
      ids = [...citations];
    }
    if (!ids.length) throw new Error(`llms: no cited source for ${href}`);
    lines.push(`Sources for [${label}](${input.siteUrl}${href})`);
    if (answerExcerpt) lines.push(answerExcerpt);
    lines.push(...answer);
    for (const id of ids) {
      const source = input.citation(id);
      if (!declared.has(id) || !source) throw new Error(`llms: unresolved citation "${id}" for ${href}`);
      const title = source.title.replace(/([\\[\]])/g, '\\$1');
      lines.push(`- [${source.label}](${articleUrl(input, article)}#ref-${id}). [${title}](${source.url})`);
    }
    if (questionSource) lines.push(`[${questionSource.label}](${questionSource.url})`);
    lines.push('');
  }
  lines.push(`[All references for this article](${articleUrl(input, article)}#references-heading)`, '');
  return lines;
}

/** `/llms-full.txt`: each published article's lead and key facts with sources. */
export function buildLlmsFullTxt(input: LlmsInput): string {
  const sourceGuide = [`# ${input.siteName}: leads and key facts`, '', `> ${input.descriptor}`, ''];
  sourceGuide.push(guideSections(input.siteUrl), '', paperIndexGuide(input.siteUrl), '', companySourcesGuide(input.siteUrl), '');
  const articles: string[] = [];
  for (const domain of input.domains) {
    for (const article of input.articles.filter((entry) => entry.domain === domain.id)) {
      sourceGuide.push(...questionSources(input, article));
      articles.push(`## ${article.title}`, '');
      articles.push(`URL: ${articleUrl(input, article)}`, `Domain: ${domain.name}`, '');
      articles.push(articleLead(input, article), '');
      const facts = articleKeyFacts(input, article);
      if (facts.length > 0) {
        articles.push('Key facts:', ...facts.map((fact) => `- ${fact}`), '');
      }
    }
  }
  return `${[...sourceGuide, ...articles].join('\n').trimEnd()}\n`;
}
