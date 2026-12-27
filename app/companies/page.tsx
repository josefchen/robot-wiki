import type { Metadata } from 'next';
import { breadcrumbJsonLd } from '@/components/article/breadcrumbs';
import { PageHeader } from '@/components/data-page/page-header';
import { MarketDataNote } from '@/components/market-map/data-note';
import { MarketMap } from '@/components/market-map/market-map';
import { COMPANIES } from '@/data/companies';
import { companiesLead, companyListItems } from '@/lib/companies-page';
import { companyPageHrefs } from '@/lib/company-page-links';
import { COMPANIES_LABEL, COMPANIES_PATH, COMPANIES_TITLE } from '@/lib/company-pages';
import { listedCompanyIds } from '@/lib/listed-companies';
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

/** Every company on the market map as one table to sort, filter and download. */
export default function CompaniesPage() {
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
        dangerouslySetInnerHTML={{ __html: companyListJsonLd(companyListItems(), profile.description) }}
      />
      {/* Search indexes the header only, as on the market map; the table
          would return this page for every company name. */}
      <div data-pagefind-body {...materialAttributes('paper')} className="material-paper">
        <PageHeader
          title={COMPANIES_TITLE}
          lead={companiesLead()}
          asOf={MARKET_MAP_AS_OF}
          section={{ ...MARKET_SECTION, current: COMPANIES_PATH }}
        />
      </div>
      <div className="mt-8">
        <MarketMap
          companies={COMPANIES}
          profileHrefs={companyPageHrefs()}
          listed={listedCompanyIds()}
          path={COMPANIES_PATH}
          defaultView="table"
        />
      </div>
      <MarketDataNote />
    </div>
  );
}
