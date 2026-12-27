/**
 * What the companies page (/companies/) says around its table: the lead, and
 * the list it gives search engines. The table itself is the market map's
 * (components/market-map/company-table.tsx), so both pages print one record.
 *
 * Server-side only, as lib/company-page-links.ts is.
 */
import { COMPANIES } from '@/data/companies';
import { companyPageHrefs } from '@/lib/company-page-links';
import { COMPANIES_PATH } from '@/lib/company-pages';
import { DEFAULT_TABLE_SORT, sortCompanies } from '@/lib/market-map';

/** The lead, without its closing stop: the page header ends it on the map's date. */
export function companiesLead(count: number = COMPANIES.length): string {
  return `${count} robotics companies to sort, filter and download: what each one does, its latest disclosed round, valuation and lead investors, all with sources`;
}

/** Every company in the table's first order, each at its own page or its row. */
export function companyListItems(): Array<{ name: string; href: string }> {
  const hrefs = companyPageHrefs();
  return sortCompanies(COMPANIES, DEFAULT_TABLE_SORT).map((company) => ({
    name: company.name,
    href: hrefs[company.id] ?? `${COMPANIES_PATH}#company-${company.id}`,
  }));
}
