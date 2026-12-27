import { COMPANIES } from '@/data/companies';
import type { AbsentField, Company } from '@/data/schemas/company';
import { ROUNDS, UK_EUROPE_2026_EARLIER, type FundingEvent } from '@/data/rounds';
import { toCsv } from '@/lib/csv';
import { dateSpan, windowMembership } from '@/lib/rounds';
import { amountIsCeiling } from '@/lib/rounds-figure';
import { ROUNDS_PAGE_PATH, roundAnchor } from '@/lib/rounds-page';
import { SITE_URL } from '@/lib/site';

/**
 * The market map and the funding rounds as CSV: the same records the pages
 * render, one per row, each with its sources and a link back to its row.
 * An empty value says why it is empty, in the words the pages use.
 */
export const EXPORTED_ROUNDS: readonly FundingEvent[] = [...ROUNDS, ...UK_EUROPE_2026_EARLIER];

/** First and last day the exported rounds can fall on, as an ISO 8601 interval. */
export function exportedRoundsSpan(): string {
  const spans = EXPORTED_ROUNDS.map(dateSpan);
  const first = spans.map((span) => span.first).sort()[0];
  const last = EXPORTED_ROUNDS.map((round) => round.date).sort().at(-1)!;
  return `${first}/${last}`;
}

/** The newest day a source on the market map was read. */
export function companiesReadOn(companies: readonly Company[] = COMPANIES): string {
  return companies.flatMap((company) => company.sources.map((source) => source.asOf)).sort().at(-1)!;
}

export const COMPANIES_CSV_PATH = '/market-map/companies.csv';
export const ROUNDS_CSV_PATH = '/market-map/rounds/rounds.csv';

export const COMPANIES_CSV_COLUMNS = [
  'id', 'name', 'segment', 'status', 'headquarters_city', 'country', 'founded', 'website',
  'description', 'total_raised_usd', 'latest_round', 'latest_round_usd', 'latest_round_date',
  'latest_valuation_usd', 'lead_investors', 'latest_round_source', 'caveat', 'confidence',
  'permalink', 'sources',
] as const;

export const ROUNDS_CSV_COLUMNS = [
  'id', 'company', 'status', 'date', 'date_precision', 'in_window', 'round', 'amount', 'currency',
  'amount_precision', 'includes_debt', 'valuation', 'lead_investors', 'lead_unconfirmed', 'city',
  'country', 'sector', 'what_they_build', 'borderline_reason', 'note', 'source_type',
  'source_title', 'source_url', 'permalink',
] as const;

const LIST = '; ';

export function buildCompaniesCsv(companies: readonly Company[] = COMPANIES): string {
  const records = companies.map((company) => {
    const round = company.latestRound;
    const value = (field: AbsentField, stated: string | number | null | undefined) => {
      if (stated !== null && stated !== undefined && stated !== '') return String(stated);
      return company.absent[field]?.state === 'not-applicable' ? 'n/a' : 'not disclosed';
    };
    return [
      company.id,
      company.name,
      company.segment,
      company.status === 'dead' ? 'shut down' : company.status,
      value('hq.city', company.hq.city),
      // The map prints UK; the rounds and ISO 3166 say GB, and the two files join on this.
      company.hq.country === 'UK' ? 'GB' : company.hq.country,
      value('founded', company.founded),
      value('website', company.website),
      company.description,
      value('totalRaisedUsd', company.totalRaisedUsd),
      value('round.type', round?.type),
      value('round.amountUsd', round?.amountUsd),
      value('round.date', round?.date),
      value('round.valuationUsd', round?.valuationUsd),
      value('round.leadInvestors', round?.leadInvestors.join(LIST)),
      // Only a recorded pointer: the first listed source is not evidence for the round.
      company.absent['round.type']?.state === 'not-applicable' ? 'n/a' : (round?.sourceUrl ?? 'see sources'),
      round?.caveat?.text ?? '',
      company.confidence,
      `${SITE_URL}/market-map/#company-${company.id}`,
      company.sources.map((source) => source.url).join(LIST),
    ];
  });
  return toCsv([COMPANIES_CSV_COLUMNS, ...records]);
}

/** How the source states the amount: "up to", "at least", "about" and "nearly" are its own hedges. */
function amountPrecision(round: FundingEvent): string {
  if (typeof round.amount !== 'number') return round.amountWording ? 'in words' : 'not disclosed';
  if (amountIsCeiling(round)) return 'up to';
  if (round.amountIsFloor) return 'at least';
  if (round.amountIsApproximate) return round.amountIsApproximate === 'nearly' ? 'nearly' : 'about';
  return 'as stated';
}

/** Whether a round counts toward the page's window; a month alone may straddle its start. */
const IN_WINDOW = { in: 'yes', out: 'no', unconfirmed: 'month only' } as const;

export function buildRoundsCsv(rounds: readonly FundingEvent[] = EXPORTED_ROUNDS): string {
  const records = rounds.map((round) => [
    round.key,
    round.company,
    round.status,
    round.date,
    round.datePrecision,
    IN_WINDOW[windowMembership(round)],
    round.round,
    round.amountWording ?? String(round.amount),
    round.currency ?? 'not disclosed',
    amountPrecision(round),
    round.includesDebt ? 'yes' : 'not stated',
    round.valuation,
    round.leadInvestors.join(LIST) || 'not disclosed',
    round.leadUnconfirmed ? 'yes' : 'no',
    round.city,
    round.country,
    round.sector,
    round.whatTheyBuild,
    round.borderline ?? '',
    round.note ?? '',
    round.sourceType,
    round.sourceTitle,
    round.sourceUrl,
    `${SITE_URL}${ROUNDS_PAGE_PATH}#${roundAnchor(round.key)}`,
  ]);
  return toCsv([ROUNDS_CSV_COLUMNS, ...records]);
}
