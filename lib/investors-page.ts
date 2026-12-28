/**
 * The investors page (/market-map/investors/): every investor that a cited
 * source names as lead or co-lead of a robotics round this site records.
 * Computed from data/rounds.ts and data/companies.ts; no fact is typed here.
 *
 * What counts:
 *   - a closed round on the rounds page whose lead is not in doubt;
 *   - the latest round of a market-map company, when it is an investment,
 *     has closed and is not already on the rounds page.
 * An announced row of the rounds page is listed and marked, and never counted.
 * A market-map deal that has not closed is left out: the map does not tell a
 * signed deal from one that was only approved.
 *
 * Server-side only. Tested in tests/unit/investors-page.test.ts.
 */
import { COMPANIES } from '@/data/companies';
import { ROUNDS, ROUNDS_AS_OF, UK_EUROPE_2026_EARLIER, type FundingEvent, type RoundSector } from '@/data/rounds';
import type { Company } from '@/data/schemas/company';
import { companyFigure } from '@/lib/company-figures';
import { foldName } from '@/lib/investor-filter';
import type { MarketMapSegment } from '@/lib/market-map';
import {
  INVESTOR_ALIASES,
  SECTOR_LABELS,
  SECTOR_ORDER,
  canonicalInvestor,
  dateSpan,
  plotDate,
} from '@/lib/rounds';
import { ROUNDS_PAGE_PATH, amountText, eventDateText, roundAnchor } from '@/lib/rounds-page';

export const INVESTORS_PAGE_PATH = '/market-map/investors/';
export const INVESTORS_PAGE_TITLE = 'Robotics investors';

const NOT_DISCLOSED = 'not disclosed';

/** Every row of the rounds page, whatever its status. */
const ROUND_ROWS: readonly FundingEvent[] = [...ROUNDS, ...UK_EUROPE_2026_EARLIER];

/**
 * The market map's round types in which an investor puts money into a
 * company. The map records the last deal of any kind and its "lead investor"
 * can be the buyer, so a type this pattern does not know is left out:
 * acquisitions, a divestiture, a SPAC merger, listings, share sales, a
 * licensing deal.
 */
const INVESTMENT_TYPE =
  /^(?:(?:pre-?)?seed|angel|(?:pre-)?series [a-z]\b.*|pre-[a-z]|pre-ipo|growth|strategic|(?:strategic|equity) investment)$/i;

/**
 * True for an investment round. A deal of no stated type with a named lead is
 * one too: the map names a purchase, a listing or a merger as such.
 */
export function isInvestmentType(type: string | null): boolean {
  return type === null || INVESTMENT_TYPE.test(type);
}

/** Letters and digits only, so "Pre-Series A" and "pre series a" agree. */
const plain = (text: string) => foldName(text).replace(/[^\p{L}\p{N}]+/gu, '');

const WITH_PARENTHESES = /^(.*?)\s*\((.+)\)$/;

/** The names a company goes by on the map: its own, that name without its product line, and its others. */
function mapNames(company: Pick<Company, 'name' | 'aka'>): string[] {
  return [company.name, company.name.replace(WITH_PARENTHESES, '$1'), ...company.aka];
}

/** The names a rounds row carries: "AgiBot (Zhiyuan Robotics)" holds two. */
function rowNames(row: Pick<FundingEvent, 'company'>): string[] {
  return [row.company, ...(WITH_PARENTHESES.exec(row.company)?.slice(1) ?? [])];
}

/** Two dates this far apart can still be one round: announced, reported and closed on different days. */
export const SAME_ROUND_DAYS = 45;

function daysApart(a: { first: string; last: string }, b: { first: string; last: string }): number {
  const gap = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;
  return Math.max(0, gap(a.last, b.first), gap(b.last, a.first));
}

/** Whether a rounds row records the company's latest round on the market map: one company, and one type or date. */
export function isSameRound(
  company: Pick<Company, 'name' | 'aka' | 'latestRound'>,
  row: Pick<FundingEvent, 'company' | 'round' | 'date' | 'datePrecision'>,
): boolean {
  const names = new Set(mapNames(company).map(plain));
  if (!rowNames(row).some((name) => names.has(plain(name)))) return false;
  const { type, date } = company.latestRound ?? {};
  if (type && plain(type) === plain(row.round)) return true;
  return Boolean(date) && daysApart(dateSpan({ date: date!, datePrecision: 'day' }), dateSpan(row)) <= SAME_ROUND_DAYS;
}

/** Why a market-map company's latest round is on the page or not. */
export type MapRoundUse = 'counted' | 'no lead named' | 'not an investment' | 'on the rounds page' | 'not closed';

export function mapRoundUse(company: Company, rows: readonly FundingEvent[] = ROUND_ROWS): MapRoundUse {
  const round = company.latestRound;
  if (!round?.leadInvestors.length) return 'no lead named';
  if (!isInvestmentType(round.type)) return 'not an investment';
  // The rounds page has a status for each row, so its row decides: talks and doubtful leads stop here.
  if (rows.some((row) => isSameRound(company, row))) return 'on the rounds page';
  return round.closed === false ? 'not closed' : 'counted';
}

/** The rounds data's sector for each market-map segment that has one. */
const SEGMENT_SECTOR: Record<Exclude<MarketMapSegment, 'vertical-applications'>, RoundSector> = {
  'foundation-models': 'foundation-models',
  humanoids: 'humanoids',
  'industrial-logistics': 'factories-warehouses',
  'simulation-tooling': 'simulation-data',
  'components-hardware': 'parts-chips',
};

/** "Vertical applications" spans several sectors; the company's sub-segment says which. */
const SUB_SEGMENT_SECTOR: Readonly<Record<string, RoundSector>> = {
  agriculture: 'construction-field',
  cleaning: 'service-robots',
  construction: 'construction-field',
  'consumer-home': 'service-robots',
  defense: 'drones-defense',
  delivery: 'service-robots',
  'food-kitchen': 'factories-warehouses',
  healthcare: 'service-robots',
  'industrial-cobots': 'factories-warehouses',
  inspection: 'construction-field',
  'lab-automation': 'lab-automation',
  retail: 'service-robots',
  security: 'service-robots',
  surgical: 'surgical-medical',
};

/** A market-map company's sector in the rounds data's terms, so that one filter covers both. */
export function companySector(company: Pick<Company, 'id' | 'segment' | 'subSegment'>): RoundSector {
  const sector =
    company.segment === 'vertical-applications'
      ? SUB_SEGMENT_SECTOR[company.subSegment ?? '']
      : SEGMENT_SECTOR[company.segment];
  if (!sector) throw new Error(`${company.id}: no sector for sub-segment ${company.subSegment}`);
  return sector;
}

/** One round an investor led or co-led. */
export interface LedRound {
  /** The rounds row's key, or `company-<id>` for a market-map card. */
  key: string;
  company: string;
  /** Other names of the company, for the text filter. */
  aka: readonly string[];
  /** The row or card that holds the source. */
  href: string;
  /** Announced and not closed: listed, not counted. */
  announced: boolean;
  /** "Series A", or "not disclosed". */
  type: string;
  /** As announced, with the source's hedge and its debt: "EUR 27M", "over $27M", "$50M with debt"; or "not disclosed". */
  amount: string;
  /** As recorded, to the day or the month. */
  date: Pick<FundingEvent, 'date' | 'datePrecision'> | null;
  sector: RoundSector;
  /** The leads, each under the one name used for it. */
  leads: readonly string[];
  record: { row: FundingEvent } | { company: Company };
}

const leadsOf = (names: readonly string[]) => [...new Set(names.map(canonicalInvestor))];

function fromRow(row: FundingEvent): LedRound {
  return {
    key: row.key,
    company: row.company,
    aka: [],
    href: `${ROUNDS_PAGE_PATH}#${roundAnchor(row.key)}`,
    announced: row.status === 'announced',
    type: row.round,
    amount: `${amountText(row).own}${row.includesDebt ? ' with debt' : ''}`,
    date: { date: row.date, datePrecision: row.datePrecision },
    sector: row.sector,
    leads: leadsOf(row.leadInvestors),
    record: { row },
  };
}

function fromCompany(company: Company): LedRound {
  const { type, date, leadInvestors } = company.latestRound!;
  return {
    key: `company-${company.id}`,
    company: company.name,
    aka: company.aka,
    href: `/market-map/#company-${company.id}`,
    announced: false,
    type: type ?? NOT_DISCLOSED,
    amount: companyFigure(company, 'round.amountUsd')?.text ?? NOT_DISCLOSED,
    date: date ? { date, datePrecision: 'day' } : null,
    sector: companySector(company),
    leads: leadsOf(leadInvestors),
    record: { company },
  };
}

/** "Nov 2026": a round's month, however precisely its day is known. */
export function monthText({ date }: Pick<LedRound, 'date'>): string {
  if (!date) return NOT_DISCLOSED;
  return eventDateText(date.datePrecision === 'day' ? { date: date.date.slice(0, 7), datePrecision: 'month' } : date);
}

/** The day a round sorts on; one with no date sorts last. */
const sortDay = ({ date }: LedRound) => (date ? plotDate(date) : '');

const newestFirst = (a: LedRound, b: LedRound) =>
  sortDay(b).localeCompare(sortDay(a)) || a.company.localeCompare(b.company, 'en');

/** Every round on the page once, newest first. */
export function ledRounds(): LedRound[] {
  const rows = ROUND_ROWS.filter(
    (row) => (row.status === 'closed' || row.status === 'announced') && !row.leadUnconfirmed && row.leadInvestors.length > 0,
  );
  const companies = COMPANIES.filter((company) => mapRoundUse(company) === 'counted');
  return [...rows.map(fromRow), ...companies.map(fromCompany)].sort(newestFirst);
}

export interface Investor {
  /** The row's id on the page: "investor-khosla-ventures". */
  id: string;
  name: string;
  /** Closed rounds led or co-led. */
  closed: number;
  /** Newest first. */
  rounds: LedRound[];
}

/** The id of an investor's row; links and citations point at it. */
export function investorAnchor(name: string): string {
  const slug = foldName(name).replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!slug) throw new Error(`${name}: no letters to make a row id from`);
  return `investor-${slug}`;
}

/** Most closed rounds first, then the newest round, then the name. */
export function investors(rounds: readonly LedRound[] = ledRounds()): Investor[] {
  const byName = new Map<string, LedRound[]>();
  for (const round of rounds) {
    for (const name of round.leads) byName.set(name, [...(byName.get(name) ?? []), round]);
  }
  return [...byName]
    .map(([name, led]) => ({
      id: investorAnchor(name),
      name,
      closed: led.filter((round) => !round.announced).length,
      rounds: [...led].sort(newestFirst),
    }))
    .sort(
      (a, b) =>
        b.closed - a.closed ||
        sortDay(b.rounds[0]).localeCompare(sortDay(a.rounds[0])) ||
        a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }),
    );
}

/** What the text filter reads: the investor's name and other spellings, and its companies' names. */
export function filterNames({ name, rounds }: Investor): string {
  const spellings = Object.keys(INVESTOR_ALIASES).filter((spelling) => INVESTOR_ALIASES[spelling] === name);
  const companies = rounds.flatMap((round) => [round.company, ...round.aka]);
  return [...new Set([name, ...spellings, ...companies].map(foldName))].join('\n');
}

/** The sectors with a round on the page, in the site's order. */
export function sectorOptions(rounds: readonly LedRound[] = ledRounds()): { value: RoundSector; label: string }[] {
  const used = new Set(rounds.map((round) => round.sector));
  return SECTOR_ORDER.filter((sector) => used.has(sector)).map((value) => ({ value, label: SECTOR_LABELS[value] }));
}

/** The lead, without its closing stop: the page header ends it on the date. */
export function investorsPageLead(list: readonly Investor[], rounds: readonly LedRound[]): string {
  const announced = rounds.filter((round) => round.announced).length;
  return `${list.length} investors and the robotics funding rounds they led or co-led: ${rounds.length - announced} closed and ${announced} announced`;
}

/** What the list covers and what it does not. */
export function coverageSentence(): string {
  const since = ROUNDS.map((round) => round.date.slice(0, 7)).sort()[0];
  return (
    `These are the lead investors that cited sources name in this site's records: rounds since ${monthYear(since)}, ` +
    `UK and European rounds of ${ROUNDS_AS_OF.slice(0, 4)}, and the latest round of each company on the market map. ` +
    'Firms that joined a round without leading it are left out, and so are rounds whose source names no lead. ' +
    'The count is of these records, not of everything a firm has done.'
  );
}

function monthYear(month: string): string {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}
