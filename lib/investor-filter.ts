/**
 * The filter on the investors page (/market-map/investors/): its text field
 * and sector choice, kept in the page's address so that Back returns to the
 * same list. Safe for the browser: it imports no data.
 *
 * Tested in tests/unit/investors-page.test.ts.
 */
export interface InvestorFilter {
  /** As typed; empty when the field is. */
  query: string;
  /** A sector id, or empty for all of them. */
  sector: string;
}

export interface FilterableInvestor {
  /** Folded names of the investor and its companies, one to a line (foldName). */
  names: string;
  sectors: readonly string[];
}

/** Lower case without accents, so "indico" finds "Índico". */
export function foldName(text: string): string {
  return text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

export function matchesFilter(investor: FilterableInvestor, { query, sector }: InvestorFilter): boolean {
  return investor.names.includes(foldName(query)) && (sector === '' || investor.sectors.includes(sector));
}

/** The filter an address asks for. A sector the page does not offer is ignored. */
export function parseInvestorFilter(search: string, sectors: readonly string[]): InvestorFilter {
  const params = new URLSearchParams(search);
  const sector = params.get('sector') ?? '';
  return { query: params.get('q') ?? '', sector: sectors.includes(sector) ? sector : '' };
}

/** The filter as a query string with its question mark, or nothing when no filter is set. */
export function serializeInvestorFilter({ query, sector }: InvestorFilter): string {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (sector) params.set('sector', sector);
  const text = params.toString();
  return text ? `?${text}` : '';
}
