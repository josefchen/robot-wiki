import type { Metadata } from 'next';
import { breadcrumbJsonLd } from '@/components/article/breadcrumbs';
import { CompaniesTable } from '@/components/companies/companies-table';
import { PageHeader } from '@/components/data-page/page-header';
import { companiesLead, companyRows } from '@/lib/companies-page';
import { COMPANIES_LABEL, COMPANIES_PATH, COMPANIES_TITLE } from '@/lib/company-pages';
import { MARKET_MAP_AS_OF } from '@/lib/market-map';
import { routeOpenGraph, routeTwitter } from '@/lib/og-cards';
import { routeSeoProfile } from '@/lib/seo-profiles';
import { materialAttributes } from '@/lib/site-materials';
import { MARKET_SECTION } from '@/lib/site-sections';
import { companyListJsonLd } from '@/lib/structured-data';

const profile = routeSeoProfile(COMPANIES_PATH);

export const metadata: Metadata = {
  title: profile.title,
  description: profile.description,
  // Full card blocks restated: a route-level object replaces the layout's
  // for the same key. og:title is the rendered h1.
  openGraph: routeOpenGraph(COMPANIES_TITLE),
  twitter: routeTwitter(COMPANIES_TITLE),
};

/** Every company that has a page of its own, in one table to pick from. */
export default function CompaniesPage() {
  const rows = companyRows();
  return (
    <div data-page-frame="frame:map" className="sheet sheet-wide sheet-masthead">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: breadcrumbJsonLd([
            { label: 'Home', href: '/' },
            { label: COMPANIES_LABEL, href: COMPANIES_PATH },
          ]),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: companyListJsonLd(rows, profile.description) }}
      />
      {/* Search indexes the header only, as on the market map; the table
          would return this page for every company name. */}
      <div data-pagefind-body {...materialAttributes('paper')} className="material-paper">
        <PageHeader
          title={COMPANIES_TITLE}
          lead={companiesLead(rows.length)}
          asOf={MARKET_MAP_AS_OF}
          section={{ ...MARKET_SECTION, current: COMPANIES_PATH }}
        />
      </div>
      <div className="mt-8">
        <CompaniesTable rows={rows} />
      </div>
    </div>
  );
}
