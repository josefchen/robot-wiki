/**
 * The company hub's route, the short company profiles' routes and the
 * market-map rows they belong to, for the registries that list routes: the sitemap, the search
 * profiles, the content dates, the card matrix and the link validator.
 * Each derives its brief entries from here, so a brief added to
 * data/company-briefs/index.ts joins all of them at once.
 *
 * Runtime imports carry explicit .ts extensions and no @/ alias: scripts
 * load the registries under plain node.
 */
import { COMPANY_BRIEFS } from '../data/company-briefs/index.ts';
import { COMPANIES } from '../data/companies.ts';
import type { CompanyBrief } from '../data/schemas/company-brief.ts';
import type { Company } from '../data/schemas/company.ts';
import { companyShortName } from './market-map.ts';

/** The hub that lists every company on the market map, with a link to each company page. */
export const COMPANIES_PATH = '/companies/';
export const COMPANIES_TITLE = 'Robotics companies';
/** What a link to the hub says: the section row, the footer and the line above a company's name. */
export const COMPANIES_LABEL = 'Companies';

/** A company page's route: /companies/<slug>/. */
export function companyPagePath(slug: string): `/companies/${string}/` {
  return `/companies/${slug}/`;
}

/** Every brief's route, in registry order. */
export const COMPANY_BRIEF_PATHS: readonly `/companies/${string}/`[] = COMPANY_BRIEFS.map((brief) =>
  companyPagePath(brief.slug),
);

/** The market map's row for a brief's company. */
export function briefCompany(brief: Pick<CompanyBrief, 'slug' | 'companyId'>): Company {
  const company = COMPANIES.find((row) => row.id === brief.companyId);
  if (!company) throw new Error(`${brief.slug}: no market-map company ${brief.companyId}`);
  return company;
}

/**
 * The brief's search head term: the company's market-map name without a
 * parenthesis ("Tesla (Optimus)" is searched as "Tesla"), which its search
 * title leads with and its description states.
 */
export function briefHeadTerm(brief: Pick<CompanyBrief, 'slug' | 'companyId'>): string {
  return companyShortName(briefCompany(brief).name);
}
