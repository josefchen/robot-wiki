import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { SearchInterface } from '@/components/search/search-interface';
import { formatShortDate } from '@/lib/market-map';
import { developmentId, developmentsNewestFirst } from '@/lib/now';
import { materialAttributes } from '@/lib/site-materials';
import { ENABLE_ANALYTICS } from '@/lib/site';
import { routeOpenGraph, routeTwitter } from '@/lib/og-cards';
import { webPageJsonLd } from '@/lib/structured-data';
import {
  STANDALONE_SEO_DESCRIPTIONS,
} from '@/lib/seo';

const title = 'Search';

export const metadata: Metadata = {
  title,
  description: STANDALONE_SEO_DESCRIPTIONS.search,
  // Internal search results are useful to readers but are not standalone
  // landing pages. Keep the route crawlable so noindex can be observed and
  // links can still be followed, while excluding it from search results.
  robots: {
    index: false,
    follow: true,
    googleBot: { index: false, follow: true },
  },
  // Full card blocks restated: a route-level object replaces the
  // layout's for the same key (no deep merge). og:title is the plain
  // page title so the card matches the rendered h1
  // instead of the templated '| Robot Wiki' document title.
  openGraph: routeOpenGraph(title),
  twitter: routeTwitter(title),
};

/**
 * /search. One input over two build-time indexes: Pagefind for prose and
 * MiniSearch for structured entities (methods, companies, datasets).
 * data-pagefind-ignore keeps this page out of its own index. Suspense is
 * required because SearchInterface reads ?q= from the URL.
 */
export default function SearchPage() {
  // Only this page needs the small lookup of headlines and source titles.
  const findings = developmentsNewestFirst().map(row => ({
    url: `/now/#${developmentId(row)}`,
    title: row.what,
    date: formatShortDate(row.date),
    source: row.sourceTitle,
    limitation: row.doesNotMean + '.',
  }));
  return (
    // The search sheet is the route's representative surface and declares
    // its material.
    <div
      data-pagefind-ignore
      {...materialAttributes('paper')}
      className="sheet sheet-masthead pb-8 material-paper"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: webPageJsonLd({
            path: '/search/',
            name: title,
            description: STANDALONE_SEO_DESCRIPTIONS.search,
            type: 'SearchResultsPage',
          }),
        }}
      />
      {/* No aria-current: the shell reaches /search through a form, not a
          nav link, and a route with no corresponding navigation item exposes
          none rather than moving the state onto a heading to keep a count. */}
      <h1 data-tektur-role="page-h1" className="display-h1">
        Search
      </h1>
      <p className="page-lead mt-[30px]">
        Search articles, news, companies, methods and datasets. Queries run in your browser.
      </p>
      <noscript>
        <p className="mt-4"><Link className="ink-link" href="/a-z/#article-questions">Browse article questions in the A–Z index</Link></p>
      </noscript>
      <Suspense fallback={null}>
        <SearchInterface analyticsEnabled={ENABLE_ANALYTICS} findings={findings} />
      </Suspense>
    </div>
  );
}
