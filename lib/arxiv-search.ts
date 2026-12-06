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

export type PaperCitations = {
  articles: Record<string, { title: string; summary: string }>;
  papers: Record<string, {
    title: string;
    citations: { article: string; ref: string; version?: string }[];
  }>;
};

let index: Promise<PaperCitations> | undefined;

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
export async function findPaperCitations(query: string, by: 'id' | 'title' = 'id') {
  index ??= fetch('/paper-citations.json').then(async (response) => {
    if (!response.ok) throw new Error('Paper citations could not load');
    return await response.json() as PaperCitations;
  }).catch((error: unknown) => {
    index = undefined;
    throw error;
  });

  const { articles, papers } = await index;
  const id = by === 'id' ? query : paperIdForTitle(query, papers);
  const paper = id ? papers[id] : undefined;
  return {
    id: paper ? id : undefined,
    title: paper?.title,
    hits: (paper?.citations ?? []).map(({ article, ref, version }) => {
      const { title, summary } = articles[article];
      const text = version ? `${summary} This article cites ${version}.` : summary;
      return {
        url: `${article}#ref-${ref}`,
        title,
        // The shared result list also accepts Pagefind's HTML highlights.
        excerpt: text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'),
      };
    }),
  };
}
