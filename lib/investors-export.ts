import { isoCountry } from '@/lib/country-name';
import { toCsv } from '@/lib/csv';
import {
  INVESTORS_PAGE_PATH,
  investors,
  type Investor,
  type LedRound,
} from '@/lib/investors-page';
import { dateSpan } from '@/lib/rounds';
import { SITE_URL } from '@/lib/site';

/**
 * The investors page as CSV: one line per investor and round, with the
 * round's source and links back to the investor's row and the round's record.
 * `amount` is the source's number, and its hedge ("over", "about", "with
 * debt") is in `amount_as_announced`. An empty value says why it is empty, in
 * the words the page uses; only a note or a caveat that does not exist is blank.
 */
export const INVESTORS_CSV_PATH = '/market-map/investors/investors.csv';

export const INVESTORS_CSV_COLUMNS = [
  'investor_id', 'investor', 'closed_rounds_led', 'company', 'country', 'status', 'round', 'date', 'amount',
  'currency', 'amount_as_announced', 'sector', 'co_leads', 'borderline_reason', 'note',
  'source_url', 'company_sources', 'record', 'permalink',
] as const;

const LIST = '; ';
const NOT_DISCLOSED = 'not disclosed';

/** The columns that read differently on a rounds row and on a market-map card. */
function recordFields({ record }: LedRound) {
  if ('row' in record) {
    const { row } = record;
    return {
      country: row.country,
      amount: row.amountWording ?? String(row.amount),
      currency: row.currency ?? NOT_DISCLOSED,
      borderline: row.borderline ?? '',
      note: row.note ?? '',
      sourceUrl: row.sourceUrl,
      sources: row.sourceUrl,
    };
  }
  const { company } = record;
  const round = company.latestRound!;
  const stated = company.stated?.['round.amountUsd'];
  const amount = round.amountUsd ?? stated?.amount;
  return {
    country: isoCountry(company.hq.country),
    amount: amount === undefined ? NOT_DISCLOSED : String(amount),
    currency: round.amountUsd !== null ? 'USD' : (stated?.currency ?? NOT_DISCLOSED),
    borderline: '',
    note: round.caveat?.text ?? '',
    // Only a recorded pointer: the first listed source is not evidence for the round.
    sourceUrl: round.sourceUrl ?? stated?.sourceUrl ?? 'see company_sources',
    sources: company.sources.map((source) => source.url).join(LIST),
  };
}

export function buildInvestorsCsv(list: readonly Investor[] = investors()): string {
  const records = list.flatMap((investor) =>
    investor.rounds.map((round) => {
      const fields = recordFields(round);
      return [
        investor.id,
        investor.name,
        String(investor.closed),
        round.company,
        fields.country,
        round.announced ? 'announced' : 'closed',
        round.type,
        round.date?.date ?? NOT_DISCLOSED,
        fields.amount,
        fields.currency,
        round.amount,
        round.sector,
        round.leads.filter((name) => name !== investor.name).join(LIST) || 'none named',
        fields.borderline,
        fields.note,
        fields.sourceUrl,
        fields.sources,
        `${SITE_URL}${round.href}`,
        `${SITE_URL}${INVESTORS_PAGE_PATH}#${investor.id}`,
      ];
    }),
  );
  return toCsv([INVESTORS_CSV_COLUMNS, ...records]);
}

/** First and last day the listed rounds can fall on, as an ISO 8601 interval. */
export function investorsSpan(rounds: readonly LedRound[]): string {
  const dates = rounds.flatMap(({ date }) => (date ? [date] : []));
  return `${dates.map((date) => dateSpan(date).first).sort()[0]}/${dates.map(({ date }) => date).sort().at(-1)}`;
}
