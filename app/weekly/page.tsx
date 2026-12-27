import type { Metadata } from 'next';
import { breadcrumbJsonLd } from '@/components/article/breadcrumbs';
import { DatedList } from '@/components/data-page/dated-list';
import { PageHeader } from '@/components/data-page/page-header';
import { IntentLink } from '@/components/ui/intent-link';
import { NOW_AS_OF } from '@/data/now';
import { routeOpenGraph, routeTwitter } from '@/lib/og-cards';
import { routeSeoProfile } from '@/lib/seo-profiles';
import { materialAttributes } from '@/lib/site-materials';
import { webPageJsonLd } from '@/lib/structured-data';
import { weeklyEditions } from '@/lib/weekly';
import { WEEKLY_PATH, WEEKLY_TITLE } from '@/lib/weekly-paths';

const profile = routeSeoProfile(WEEKLY_PATH);

export const metadata: Metadata = {
  title: profile.title,
  description: profile.description,
  // Full card blocks restated: a route-level object replaces the layout's
  // for the same key. og:title is the rendered h1.
  openGraph: routeOpenGraph(WEEKLY_TITLE),
  twitter: routeTwitter(WEEKLY_TITLE),
};

/** Every weekly edition, newest first: the day it was last checked, its week and the finding it leads with. */
export default function WeeklyIndexPage() {
  return (
    <div className="sheet sheet-masthead">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: webPageJsonLd({ path: WEEKLY_PATH, name: WEEKLY_TITLE, description: profile.description }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: breadcrumbJsonLd([
            { label: 'Home', href: '/' },
            { label: WEEKLY_TITLE, href: WEEKLY_PATH },
          ]),
        }}
      />
      <div data-pagefind-body {...materialAttributes('paper')} className="material-paper">
        <PageHeader
          title={WEEKLY_TITLE}
          lead="What changed in robotics each week, what it means and what to read next"
        />
        <p className="mt-4 flex flex-wrap gap-x-4 text-[14px]">
          <IntentLink className="ink-link inline-flex min-h-11 items-center" href="/now/">
            Every finding, on Robotics now
          </IntentLink>
          <a className="ink-link inline-flex min-h-11 items-center" href="/weekly/feed.xml">
            Weekly editions (RSS)
          </a>
        </p>
      </div>

      <DatedList
        className="mt-8"
        rows={weeklyEditions().map(({ week, href, to, title, complete, lead }) => ({
          id: week,
          date: complete ? to : NOW_AS_OF,
          children: (
            <>
              <IntentLink href={href} data-brand-control-id="control:link-focus" className="ink-link font-medium">
                {title}
              </IntentLink>
              {complete ? null : <span className="text-text-dim">, in progress</span>}. {lead[0].what}
            </>
          ),
        }))}
      />
    </div>
  );
}
