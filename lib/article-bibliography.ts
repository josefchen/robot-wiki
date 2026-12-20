import matter from 'gray-matter';
import { getCitation } from '../data/citations.ts';
import { moduleSource } from './module-source.ts';
import { referencesInPrintOrder } from './reference-order.ts';
import { inlineCitationIds, resolveReferences, type ResolvedReference } from './references.ts';

/** Use the same resolution and numbering for the page and its download. */
export function articleBibliography(domain: string, slug: string) {
  const { data, content: body } = matter(moduleSource(domain, slug));
  const entries = resolveReferences(data.citations ?? [], inlineCitationIds(body), getCitation);
  return { body, references: referencesInPrintOrder(entries) };
}

const types = { paper: 'article', docs: 'webpage', blog: 'post-weblog', press: 'webpage' } as const;

/**
 * Preserve the registry's indivisible bylines. A space does not reliably
 * distinguish a personal name from an organization or a research team.
 */
export function cslRecord({ citation, furtherReading }: ResolvedReference) {
  const { id, type, authors, title, year, accessedOn, venue, arxiv, url } = citation;
  const doi = url.match(/^https:\/\/(?:dx\.)?doi\.org\/(10\.[^?#\s]+)/i)?.[1];
  return {
    id,
    type: types[type],
    title,
    author: authors.map(literal => ({ literal })),
    URL: url,
    ...(year !== 'n.d.' && { issued: { 'date-parts': [[year]] } }),
    ...(accessedOn && { accessed: { 'date-parts': [accessedOn.split('-').map(Number)] } }),
    ...(venue && { 'container-title': venue }),
    ...(arxiv && { archive: 'arXiv', archive_location: arxiv }),
    ...(doi && { DOI: doi }),
    ...(furtherReading && { note: 'Further reading in Robot Wiki' }),
  };
}
