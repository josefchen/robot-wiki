/**
 * How a company's money figures read: an exact dollar value as recorded, or
 * what a source states where it gives no exact dollar value ("over $1B",
 * "CNY 15B"). Shared by the market map, the company table and the CSV.
 *
 * Runtime imports carry explicit .ts extensions and no @/ alias: scripts load
 * lib/market-map.ts, which reads this file, under plain node.
 */
import { EUR_REFERENCE_RATES } from '../data/fx-rates.ts';
import type { Company, StatedField, StatedFigure } from '../data/schemas/company.ts';

const MONEY_UNITS = [
  { scale: 1_000_000_000, suffix: 'B' },
  { scale: 1_000_000, suffix: 'M' },
  { scale: 1_000, suffix: 'k' },
];

/** A figure with its currency. A short unit stands only where it preserves the recorded figure. */
export function formatReported(value: number, currency: StatedFigure['currency'] = 'USD'): string {
  const prefix = currency === 'USD' ? '$' : `${currency} `;
  const unit = MONEY_UNITS.find(({ scale }) => value >= scale);
  if (unit && value % (unit.scale / 1_000) === 0) {
    return `${prefix}${value / unit.scale}${unit.suffix}`;
  }
  return `${prefix}${value.toLocaleString('en-US', { maximumFractionDigits: 20 })}`;
}

export function formatReportedUsd(value: number): string {
  return formatReported(value);
}

/** "over $1B", "nearly CNY 800M", "$50M with debt". */
export function statedText(stated: StatedFigure): string {
  const amount = formatReported(stated.amount, stated.currency);
  return `${stated.bound === 'exact' ? '' : `${stated.bound} `}${amount}${stated.withDebt ? ' with debt' : ''}`;
}

/** The same figure for a map tile, which has room for one short word: "$1B+", "≈$200M", "≤$1.4B". */
export function statedShort(stated: StatedFigure): string {
  const amount = formatReported(stated.amount, stated.currency);
  if (stated.bound === 'over') return `${amount}+`;
  if (stated.bound === 'up to') return `≤${amount}`;
  return stated.bound === 'exact' ? amount : `≈${amount}`;
}

/** Dollars at the recorded reference rate: for ordering rows, never printed. */
function toUsd(stated: StatedFigure): number {
  if (stated.currency === 'USD') return stated.amount;
  const rate = stated.currency === 'EUR' ? 1 : EUR_REFERENCE_RATES[stated.currency];
  return (stated.amount / rate) * EUR_REFERENCE_RATES.USD;
}

export interface CompanyFigure {
  text: string;
  /** What the figure is worth in dollars when rows are put in order. */
  usd: number;
}

function exactFigure(company: Company, field: StatedField): number | null {
  if (field === 'totalRaisedUsd') return company.totalRaisedUsd;
  return (field === 'round.amountUsd' ? company.latestRound?.amountUsd : company.latestRound?.valuationUsd) ?? null;
}

/** The figure as a page prints it, or null when no source states one. */
export function companyFigure(company: Company, field: StatedField): CompanyFigure | null {
  const exact = exactFigure(company, field);
  if (exact !== null) return { text: formatReportedUsd(exact), usd: exact };
  const stated = company.stated?.[field];
  return stated ? { text: statedText(stated), usd: toUsd(stated) } : null;
}
