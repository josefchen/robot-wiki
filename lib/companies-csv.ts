import type { AbsentField, Company, StatedField } from '@/data/schemas/company';
import { companyFigure } from '@/lib/company-figures';
import { toCsv } from '@/lib/csv';
import { SITE_URL } from '@/lib/site';

/**
 * The market map's companies as CSV: one row each, with its sources and a
 * link back to its details. The published file and the browser's download of a
 * filtered list are both written here, so their columns cannot differ. It
 * takes the companies as an argument: the caller already holds them.
 */
export const COMPANIES_CSV_PATH = '/market-map/companies.csv';

export const COMPANIES_CSV_COLUMNS = [
  'id', 'name', 'other_names', 'segment', 'sub_segment', 'status', 'headquarters_city', 'country', 'founded',
  'website', 'description', 'total_raised_usd', 'total_raised_stated', 'latest_round', 'latest_round_date',
  'latest_round_usd', 'latest_round_stated', 'latest_valuation_usd', 'latest_valuation_stated', 'lead_investors',
  'latest_round_source', 'caveat', 'deployments', 'open_source', 'permalink', 'sources',
] as const;

/** Between the entries of one cell. */
export const CSV_LIST = '; ';

export function companiesCsv(companies: readonly Company[]): string {
  const records = companies.map((company) => {
    const round = company.latestRound;
    // An empty value says why it is empty, in the words the pages use.
    const value = (field: AbsentField, stated: string | number | null | undefined) => {
      if (stated !== null && stated !== undefined && stated !== '') return String(stated);
      return company.absent[field]?.state === 'not-applicable' ? 'n/a' : 'not disclosed';
    };
    // The dollar column holds only an exact figure; this one says what the source says.
    const stated = (field: StatedField) => value(field, companyFigure(company, field)?.text);
    return [
      company.id,
      company.name,
      value('aka', company.aka.join(CSV_LIST)),
      company.segment,
      company.subSegment ?? 'n/a',
      company.status === 'dead' ? 'shut down' : company.status,
      value('hq.city', company.hq.city),
      // The map prints UK; the rounds and ISO 3166 say GB, and the two files join on this.
      company.hq.country === 'UK' ? 'GB' : company.hq.country,
      value('founded', company.founded),
      value('website', company.website),
      company.description,
      value('totalRaisedUsd', company.totalRaisedUsd),
      stated('totalRaisedUsd'),
      value('round.type', round?.type),
      value('round.date', round?.date),
      value('round.amountUsd', round?.amountUsd),
      stated('round.amountUsd'),
      value('round.valuationUsd', round?.valuationUsd),
      stated('round.valuationUsd'),
      value('round.leadInvestors', round?.leadInvestors.join(CSV_LIST)),
      // Only a recorded pointer: the first listed source is not evidence for the round.
      company.absent['round.type']?.state === 'not-applicable' ? 'n/a' : (round?.sourceUrl ??
            company.stated?.['round.amountUsd']?.sourceUrl ??
            company.stated?.['round.valuationUsd']?.sourceUrl ??
            'see sources'),
      round?.caveat?.text ?? '',
      value('deployments', company.deployments.join(CSV_LIST)),
      value('openSource', company.openSource.join(CSV_LIST)),
      `${SITE_URL}/market-map/#company-${company.id}`,
      company.sources.map((source) => source.url).join(CSV_LIST),
    ];
  });
  return toCsv([COMPANIES_CSV_COLUMNS, ...records]);
}
