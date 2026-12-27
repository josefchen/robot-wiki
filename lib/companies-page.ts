/**
 * What the company hub (/companies/) prints: one row per company page, from
 * the market map's record of the company. Nothing here types a fact.
 *
 * Server-side only, as lib/company-page-links.ts is.
 */
import { formatReportedUsd } from '@/components/market-map/funding-values';
import { COMPANIES } from '@/data/companies';
import type { AbsentField, Company } from '@/data/schemas/company';
import { companyPageHrefs } from '@/lib/company-page-links';
import {
  SEGMENT_LABELS,
  absentFigure,
  absentState,
  formatShortDate,
} from '@/lib/market-map';
import { countryName } from '@/lib/rounds-page';

export interface CompanyRow {
  id: string;
  name: string;
  href: string;
  segment: string;
  work: string;
  /** Null when only the country is disclosed. */
  city: string | null;
  country: string;
  round: string;
  /** The round's day, or null when the record has none. */
  roundDate: string | null;
  amount: string;
  valuation: string;
}

/**
 * What the company does: the map's description up to its first full stop or
 * semicolon. The company's news follows there, and dates faster than the row.
 */
export function companyWork(description: string): string {
  return description.split(/;|\.(?:\s|$)/, 1)[0];
}

function money(company: Company, field: AbsentField, value: number | null | undefined): string {
  return value == null ? absentFigure(company, field) : formatReportedUsd(value);
}

/** The round's type, or why there is none: a dated round of no stated type still happened. */
function roundText(company: Company): string {
  const round = company.latestRound;
  if (round?.type) return round.type;
  const missing = absentFigure(company, 'round.type');
  return round?.date && absentState(company, 'round.type') === 'not-disclosed' ? `Type ${missing}` : missing;
}

/** Every company with a page of its own, A to Z. */
export function companyRows(): CompanyRow[] {
  const hrefs = companyPageHrefs();
  return COMPANIES.filter((company) => hrefs[company.id])
    .map((company) => ({
      id: company.id,
      name: company.name,
      href: hrefs[company.id],
      segment: SEGMENT_LABELS[company.segment],
      work: companyWork(company.description),
      city: company.hq.city,
      country: countryName(company.hq.country),
      round: roundText(company),
      roundDate: company.latestRound?.date ? formatShortDate(company.latestRound.date) : null,
      amount: money(company, 'round.amountUsd', company.latestRound?.amountUsd),
      valuation: money(company, 'round.valuationUsd', company.latestRound?.valuationUsd),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
}

/** The lead, without its closing stop: the page header ends it on the map's date. */
export function companiesLead(count: number): string {
  return `What ${count} robotics companies build, where they are based and their latest funding round, each linked to a profile with its sources`;
}
