/**
 * arXiv author-metadata projection (citation author integrity, 2026-08-20).
 *
 * The Crossref author sweep (lib/crossref-authors.ts, run by
 * scripts/check-crossref-authors.ts) reaches only the 56 DOI-bearing
 * citations of the registry's 319. Of the 263 without a DOI, 147 cite an
 * arxiv.org URL (every one also carries the schema's bare `arxiv` id field,
 * re-derived from the tree 2026-08-20). The arXiv Atom API
 * (https://export.arxiv.org/api/query?id_list=<id>) publishes a full
 * author list per paper, so this module projects each Atom entry into the
 * same CrossrefWorkRecord shape the shared comparison already consumes:
 * one code path for the rules, one for the plumbing.
 *
 * Differences from Crossref the caller must know (handled in the script,
 * not here): arXiv publishes one `<name>` string per author (no separate
 * given/family fields), which splitArxivName divides at the last token;
 * and arXiv's `<published>` date is the PREPRINT date, which legitimately
 * predates a published version. A citation whose `venue` names a
 * conference or journal (isPublishedVenue) is flagged only on family
 * names and contradicted given names, never on the preprint's year or an
 * author-list shape difference, because a preprint byline and the
 * published version's byline can legitimately differ.
 */
import { decodeHtmlEntities } from './citation-audit.ts';
import type { CrossrefWorkRecord } from './crossref-authors.ts';

/**
 * Extract the arXiv id from an abstract or PDF URL. A caller checking an
 * exact revision can retain its version suffix.
 */
export function extractArxivId(url: string | undefined, includeVersion = false): string | null {
  if (url === undefined) return null;
  const match = /arxiv\.org\/(?:abs|pdf)\/(\d{4}\.\d{4,5})(v\d+)?/i.exec(url);
  return match ? match[1]! + (includeVersion ? match[2] ?? '' : '') : null;
}

/**
 * Atom can drop a final initial or suffix, turning "Hal Daumé III" into
 * "Hal Daumé". The abstract's citation_author tags retain those parts.
 * Use that second record only if every author matches in printed order.
 */
export function abstractConfirmsByline(html: string, id: string, authors: readonly string[]): boolean {
  const tags = [...html.matchAll(/<meta\s+name="citation_(arxiv_id|author)"\s+content="([^"]+)"/g)];
  const source = tags.find(tag => tag[1] === 'arxiv_id')?.[2];
  if (source !== id || authors.length === 0) return false;
  const names = tags.filter(tag => tag[1] === 'author').map(tag =>
    decodeHtmlEntities(tag[2]!).split(', ').reverse().join(' ').trim());
  return names.length === authors.length && names.every((name, index) => name === authors[index]);
}

/** Split one Atom `<name>` into given/family at the last token. */
function splitArxivName(name: string): { family: string; given?: string } {
  const tokens = name.trim().split(/\s+/);
  const family = tokens[tokens.length - 1]!;
  const given = tokens.slice(0, -1).join(' ');
  return given.length > 0 ? { family, given } : { family };
}

/**
 * True when the citation's venue names a conference or journal (so the
 * entry cites the published version, not the preprint): any non-empty
 * venue that is not arXiv itself. The year check against arXiv's
 * `<published>` date is suppressed for these entries.
 */
export function isPublishedVenue(citation: { venue?: string }): boolean {
  const venue = citation.venue?.trim();
  if (venue === undefined || venue.length === 0) return false;
  return !/^arxiv\b/i.test(venue);
}

/**
 * Parse an arXiv Atom feed into work records keyed by id. Use the version
 * in the key for a batch of exact revisions. A requested id with no
 * entry in the feed simply maps to nothing; the sweep reports it as
 * unverified rather than letting it pass vacuously.
 *
 * Hand-rolled XML scanning rather than a parser: the Atom schema for
 * entries is flat, the DOM is not available under plain Node, and every
 * tag we read is a distinct literal (`<entry>`, `<id>`, `<title>`,
 * `<published>`, `<author>`, `<name>`).
 */
export function parseArxivAtom(xml: string, includeVersion = false): Map<string, CrossrefWorkRecord> {
  const records = new Map<string, CrossrefWorkRecord>();
  for (const entryRaw of xml.split(/<entry>/).slice(1)) {
    const entry = entryRaw.split(/<\/entry>/)[0] ?? entryRaw;

    const idMatch = /<id>\s*https?:\/\/arxiv\.org\/abs\/(\d{4}\.\d{4,5})(v\d+)?\s*<\/id>/.exec(entry);
    if (idMatch === null) continue;
    const id = idMatch[1]! + (includeVersion ? idMatch[2] ?? '' : '');

    const titleMatch = /<title>([\s\S]*?)<\/title>/.exec(entry);
    const title = titleMatch
      ? decodeHtmlEntities(titleMatch[1]!.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim()
      : undefined;

    const publishedMatch = /<published>(\d{4})-\d{2}-\d{2}T/.exec(entry);
    const years = publishedMatch ? [Number(publishedMatch[1]!)] : [];

    const authors: { family: string; given?: string }[] = [];
    for (const authorRaw of entry.split(/<author>/).slice(1)) {
      const nameMatch = /<name>([\s\S]*?)<\/name>/.exec(authorRaw.split(/<\/author>/)[0] ?? authorRaw);
      if (nameMatch === null) continue;
      const name = decodeHtmlEntities(nameMatch[1]!.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
      // Some consortium bylines put the colon between the team and its members in a separate name.
      if (name.length > 0 && name !== ':') authors.push(splitArxivName(name));
    }

    records.set(id, {
      ...(title !== undefined && title.length > 0 ? { title } : {}),
      authors,
      years,
    });
  }
  return records;
}
