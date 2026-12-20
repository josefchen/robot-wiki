import type { SearchHit } from './search';
import { sourceAddress } from './source-address';
import { exactSearchQuestion } from '../data/article-questions';
import { wikiSearchSubject } from './wiki-search-subject';

/** A complete modern arXiv identifier or an arxiv.org paper URL. */
export function arxivPaper(query: string): { id: string; version: string } | undefined {
  const value = wikiSearchSubject(query);
  const url = /^https?:\/\/(?:www\.)?arxiv\.org\/(abs|pdf|html)\/([^/?#\s]+)\/?(?:[?#][^\s]*)?$/i.exec(value);
  let identifier = url ? url[2] : value.replace(/^arxiv:\s*/i, '');
  if (url?.[1].toLowerCase() === 'pdf') identifier = identifier.replace(/\.pdf$/i, '');
  const match = /^(\d{2}(?:0[1-9]|1[0-2])\.\d{4,5})(v[1-9]\d*)?$/i.exec(identifier);
  return match ? { id: match[1], version: match[2]?.toLowerCase() ?? '' } : undefined;
}

type Work = {
  title: string;
  /** An arXiv paper may be cited using a publisher's address. */
  url?: string;
  citations: { article: string; ref: string; section?: string; version?: string }[];
};

export type PaperCitations = {
  articles: Record<string, { title: string; summary: string }>;
  papers: Record<string, Work>;
  /** Cited works without an arXiv ID, keyed by the complete registry URL. */
  sources: Record<string, Work>;
};

function readCatalogue(value: unknown) {
  const record = (entry: unknown): entry is Record<string, unknown> =>
    typeof entry === 'object' && entry !== null && !Array.isArray(entry);
  const invalid = new Error('The citation catalogue is incomplete');
  if (!record(value) || !record(value.articles) || !record(value.papers) || !record(value.sources)) {
    throw invalid;
  }
  const { articles, papers, sources } = value;
  if (!Object.values(articles).every(article =>
    record(article) && typeof article.title === 'string' && typeof article.summary === 'string')) throw invalid;
  const works: Record<string, Work> = {};
  const addresses = new Map<string, string>();
  for (const [key, work] of Object.entries({ ...papers, ...sources })) {
    if (!record(work) || typeof work.title !== 'string' || !Array.isArray(work.citations) ||
        !work.citations.every(citation => record(citation) && typeof citation.article === 'string' &&
          Object.hasOwn(articles, citation.article) && typeof citation.ref === 'string' &&
          (citation.section === undefined || typeof citation.section === 'string') &&
          (citation.version === undefined || typeof citation.version === 'string'))) throw invalid;
    const isPaper = Object.hasOwn(papers, key);
    if (isPaper && arxivPaper(key)?.id !== key) throw invalid;
    const url = isPaper ? work.url : key;
    if (url !== undefined) {
      if (typeof url !== 'string' || !url.startsWith('https://')) throw invalid;
      const address = sourceAddress(url);
      if (!address || addresses.has(address)) throw invalid;
      addresses.set(address, key);
    }
    works[key] = work as Work;
  }
  return { articles: articles as PaperCitations['articles'], works, addresses };
}

let index: Promise<ReturnType<typeof readCatalogue>> | undefined;

function titleWords(value: string): string[] {
  return value.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

/** Short titles can also name a subject, for example "World Models".
 * Quotation marks let the reader ask for that paper explicitly. */
export function isPaperTitleQuery(query: string): boolean {
  const value = wikiSearchSubject(query);
  return /^"[^"]+"$|^“[^”]+”$/u.test(value) || titleWords(value).length >= 4;
}

export function paperIdForTitle(query: string, papers: PaperCitations['papers']): string | undefined {
  const wanted = titleWords(wikiSearchSubject(query)).join(' ');
  if (!wanted) return;
  const matches = Object.entries(papers).filter(([, paper]) => titleWords(paper.title).join(' ') === wanted);
  // Two different papers can share a title. Only an identifier resolves that ambiguity.
  return matches.length === 1 ? matches[0][0] : undefined;
}

/** Share the download across lookups. Release a failed request so readers can retry. */
export async function findPaperCitations(query: string, by: 'id' | 'title' = 'id'): Promise<{
  id?: string;
  title?: string;
  sourceUrl?: string;
  hits: SearchHit[];
}> {
  index ??= fetch('/paper-citations.json').then(async (response) => {
    if (!response.ok) throw new Error('Paper citations could not load');
    return readCatalogue(await response.json());
  }).catch((error: unknown) => {
    index = undefined;
    throw error;
  });

  const { articles, works, addresses } = await index;
  const address = by === 'id' ? sourceAddress(query) : undefined;
  const id = by === 'title' ? paperIdForTitle(query, works)
    : address ? addresses.get(address) : query;
  const paper = id && Object.hasOwn(works, id) ? works[id] : undefined;
  // Keep the reference as the primary destination. A reviewed answer can
  // accompany it only in the chapter that cites this exact paper.
  const question = paper && exactSearchQuestion(paper.title);
  return {
    id: paper ? id : undefined,
    title: paper?.title,
    sourceUrl: id?.startsWith('https://') ? id : address ? paper?.url : undefined,
    hits: (paper?.citations ?? []).map(({ article, ref, section, version }) => {
      const { title, summary } = articles[article];
      const answer = question && question.href.startsWith(article + '#') && question.citations?.includes(ref)
        ? question : undefined;
      const description = answer?.answerExcerpt ?? section ?? summary;
      const text = version ? `${description} This article cites ${version}.` : description;
      return {
        url: `${article}#ref-${ref}`,
        title,
        source: answer ? { label: answer.label, url: answer.href }
          : { label: 'Read the passage', url: `${article}#cite-${ref}` },
        // The shared result list also accepts Pagefind's HTML highlights.
        excerpt: text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'),
      };
    }),
  };
}
