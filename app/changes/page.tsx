import type { Metadata } from 'next';
import { PageHeader } from '@/components/data-page/page-header';
import { DatedList } from '@/components/data-page/dated-list';
import { IntentLink } from '@/components/ui/intent-link';
import { CHANGES_PATH, CHANGES_TITLE, changeRows, changesAreIndexable } from '@/lib/changes-page';
import { routeOpenGraph, routeTwitter } from '@/lib/og-cards';
import { routeSeoProfile } from '@/lib/seo-profiles';
import { materialAttributes } from '@/lib/site-materials';
import { webPageJsonLd } from '@/lib/structured-data';

const profile = routeSeoProfile(CHANGES_PATH);

const indexable = changesAreIndexable();

export const metadata: Metadata = {
  title: profile.title,
  description: profile.description,
  robots: {
    index: indexable,
    follow: true,
    googleBot: { index: indexable, follow: true },
  },
  // Full card blocks restated: a route-level object replaces the layout's
  // for the same key. og:title is the rendered h1.
  openGraph: routeOpenGraph(CHANGES_TITLE),
  twitter: routeTwitter(CHANGES_TITLE),
};

/**
 * Every editor's note on what changed in an article, newest first: the day,
 * the article as a link, the note.
 */
export default function ChangesPage() {
  const rows = changeRows();
  return (
    <div className="sheet sheet-masthead">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: webPageJsonLd({ path: CHANGES_PATH, name: CHANGES_TITLE, description: profile.description }),
        }}
      />
      {/* Search indexes the header only: a query for an article's title
          should return the article, not this list. */}
      <div data-pagefind-body {...materialAttributes('paper')} className="material-paper">
        <PageHeader
          title={CHANGES_TITLE}
          lead="What changed in the wiki, newest first, with a link to each page"
        />
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
          <IntentLink className="ink-link" href="/weekly/">Robotics by week</IntentLink>
          <a className="ink-link" href="/changes/feed.xml">Article updates (RSS)</a>
          <a className="ink-link" href="/feed.xml">New articles only (RSS)</a>
        </p>
      </div>

      <DatedList
        data-changes
        className="mt-12"
        rows={rows.map((row) => ({
          id: row.id,
          date: row.date,
          children: (
            <>
              <IntentLink
                href={row.href}
                data-brand-control-id="control:link-focus"
                className="ink-link font-medium"
              >
                {row.title}
              </IntentLink>
              {row.titleEnd} {row.note}
            </>
          ),
        }))}
      />
    </div>
  );
}
