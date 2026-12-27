/**
 * Which market-map companies the public companies page gives a market value
 * for, matched by name. A round's valuation is fixed on the day of the round;
 * for these the reader also needs today's.
 *
 * Server-side only: the pages hand the browser a plain list of ids.
 */
import { COMPANIES } from '@/data/companies';
import { PUBLIC_COMPANIES } from '@/data/public-companies';
import type { Company } from '@/data/schemas/company';
import { companyShortName } from '@/lib/market-map';

const nameKey = (name: string) => companyShortName(name).toLowerCase();

export function listedCompanyIds(companies: readonly Company[] = COMPANIES): string[] {
  const listed = new Set(PUBLIC_COMPANIES.map((company) => nameKey(company.name)));
  return companies
    .filter((company) => company.status === 'public' && [company.name, ...company.aka].some((name) => listed.has(nameKey(name))))
    .map((company) => company.id);
}
