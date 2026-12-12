import { parseCrossrefRecord, type CrossrefWorkRecord } from './crossref-authors.ts';

export type DoiByline = {
  source: 'Crossref' | 'DataCite';
  record: CrossrefWorkRecord | null;
  error?: string;
};

type Creator = { familyName?: string; givenName?: string; nameType?: string; name?: string };
type DataCiteResponse = {
  data?: { id?: string; attributes?: { creators?: Creator[]; titles?: { title?: string; titleType?: string }[]; publicationYear?: number } };
};

function dataCiteRecord(json: DataCiteResponse, doi: string): CrossrefWorkRecord | null {
  const work = json?.data?.attributes;
  const title = work?.titles?.find(entry => !entry.titleType)?.title;
  if (json?.data?.id?.toLowerCase() !== doi.toLowerCase() || !title?.trim() ||
      !Array.isArray(work?.creators) || !work.creators.length || !Number.isInteger(work.publicationYear)) return null;
  const authors = [];
  for (const creator of work.creators) {
    const family = creator.nameType === 'Organizational' ? creator.name : creator.familyName;
    // An undivided personal name cannot be checked reliably as a family name.
    if (!family?.trim()) return null;
    authors.push({ family, given: creator.givenName });
  }
  return { title, authors, years: [work.publicationYear!] };
}

export async function lookupDoiByline(doi: string, mailto: string, read: (url: string) => Promise<Response>): Promise<DoiByline> {
  let source: DoiByline['source'] = 'Crossref';
  try {
    let response = await read(`https://api.crossref.org/works/${encodeURIComponent(doi)}?mailto=${encodeURIComponent(mailto)}`);
    if (response.status === 404) {
      source = 'DataCite';
      response = await read('https://api.datacite.org/dois/' + doi.split('/').map(encodeURIComponent).join('/'));
    }
    if (!response.ok) return { source, record: null, error: `HTTP ${response.status}` };
    const json = await response.json();
    const record = source === 'Crossref' ? parseCrossrefRecord(json) : dataCiteRecord(json, doi);
    return { source, record };
  } catch (error) {
    return { source, record: null, error: error instanceof Error ? error.message : 'network error' };
  }
}
