/**
 * Where readers meet a company that has a page at /companies/<slug>/, and
 * the link to it: the market map's company sheet (by market-map id), the
 * public companies tables (by the name a table row prints) and the guides
 * (by the words their prose names it with). Both kinds of
 * page count: the filing-based profiles (lib/company-profile-page.ts) and
 * the briefs (data/company-briefs/).
 *
 * Server-side only: the market map page resolves the links here and hands
 * the browser a plain id-to-path record.
 */
import { COMPANIES } from '@/data/companies';
import { COMPANY_BRIEFS } from '@/data/company-briefs';
import type { Company } from '@/data/schemas/company';
import { COMPANY_PROFILES } from '@/lib/company-profile-page';
import { articleProse, briefMatchTerms, termMentions } from '@/lib/company-brief-page';
import { briefCompany, companyPagePath } from '@/lib/company-pages';
import { companyShortName } from '@/lib/market-map';

/** Every slug the company route serves: the filing-based profiles, then the briefs. */
export function companyPageSlugs(): string[] {
  return [...COMPANY_PROFILES, ...COMPANY_BRIEFS].map((page) => page.slug);
}

/** Every company page's path by market-map company id. */
export function companyPageHrefs(): Record<string, string> {
  const hrefs: Record<string, string> = {};
  for (const profile of COMPANY_PROFILES) {
    // A filing-based profile names its company as the market map does.
    const company = COMPANIES.find((row) => row.name === profile.company.name);
    if (!company) throw new Error(`${profile.slug}: no market-map company named ${profile.company.name}`);
    hrefs[company.id] = companyPagePath(profile.slug);
  }
  for (const brief of COMPANY_BRIEFS) hrefs[briefCompany(brief).id] = companyPagePath(brief.slug);
  return hrefs;
}

/** The market map's row for a company page's path. */
export function companyForPage(path: string): Company {
  const hrefs = companyPageHrefs();
  const company = COMPANIES.find((row) => hrefs[row.id] === path);
  if (!company) throw new Error(`no market-map company has its page at ${path}`);
  return company;
}

/** A name compared without case or a parenthesis: "Tesla (Optimus)" is "tesla", "UBTech Robotics" is "ubtech robotics". */
function nameKey(name: string): string {
  return companyShortName(name).toLowerCase();
}

/**
 * The company page for a name a table prints, matched against each page's
 * market-map name without case or a parenthesis, or undefined when none has
 * a page. The market map's other names for a company are search-only
 * (tests/unit/search-aliases.test.ts), so they are not matched here.
 */
export function companyPageHrefForName(name: string): string | undefined {
  const hrefs = companyPageHrefs();
  const key = nameKey(name);
  const company = COMPANIES.find((row) => hrefs[row.id] && nameKey(row.name) === key);
  return company ? hrefs[company.id] : undefined;
}

/** On hold until their own revision ships; that change drops the entry here. */
const GUIDES_ON_HOLD: ReadonlySet<string> = new Set([
  'manipulation/knowledge-insulation',
  'world-models/jepa',
  'data-hardware/actuators-and-motors',
]);

export interface CompanyLink {
  /** The company page's h1. */
  name: string;
  href: string;
}

/**
 * The companies with a page that a guide's prose names, those it mentions most
 * first. The mentions are counted as on a company's page, which lists every
 * guide that has one; here a single mention is too little for a link, and a
 * product without its maker's name is no mention a reader could follow.
 */
export function companiesInProse(prose: string): CompanyLink[] {
  const hrefs = companyPageHrefs();
  const names = new Map(COMPANIES.flatMap((company) => (hrefs[company.id] ? [[hrefs[company.id], company.name]] : [])));
  return companyPageSlugs()
    .map((page) => {
      const match = briefMatchTerms(page);
      return {
        href: companyPagePath(page),
        mentions: termMentions(prose, match),
        named: termMentions(prose, { terms: match.names, except: match.except }) > 0,
      };
    })
    .filter(({ mentions, named }) => named && mentions > 1)
    .sort((a, b) => b.mentions - a.mentions)
    .map(({ href }) => ({ name: names.get(href)!, href }));
}

/** The companies a published guide links under See also. */
export function companiesInGuide(domain: string, slug: string): CompanyLink[] {
  return GUIDES_ON_HOLD.has(`${domain}/${slug}`) ? [] : companiesInProse(articleProse(domain, slug));
}
