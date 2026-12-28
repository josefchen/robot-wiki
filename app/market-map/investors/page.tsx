import type { Metadata } from 'next';
import { breadcrumbJsonLd } from '@/components/article/breadcrumbs';
import { PageHeader } from '@/components/data-page/page-header';
import { InvestorsTable } from '@/components/investors/investors-table';
import { IntentLink } from '@/components/ui/intent-link';
import { ROUNDS_AS_OF } from '@/data/rounds';
import { INVESTORS_CSV_COLUMNS, INVESTORS_CSV_PATH, investorsSpan } from '@/lib/investors-export';
import {
  INVESTORS_PAGE_PATH,
  INVESTORS_PAGE_TITLE,
  coverageSentence,
  investors,
  investorsPageLead,
  ledRounds,
} from '@/lib/investors-page';
import { routeOpenGraph, routeTwitter } from '@/lib/og-cards';
import { SOLE_INVESTOR_RULE } from '@/lib/rounds';
import { ROUNDS_PAGE_PATH } from '@/lib/rounds-page';
import { CONTENT_LICENSE_URL } from '@/lib/seo';
import { routeSeoProfile } from '@/lib/seo-profiles';
import { MARKET_SECTION } from '@/lib/site-sections';
import { datasetJsonLd, webPageJsonLd } from '@/lib/structured-data';

const profile = routeSeoProfile(INVESTORS_PAGE_PATH);

export const metadata: Metadata = {
  title: profile.title,
  description: profile.description,
  // og:title is the h1: the page name has no entry in the social-title map.
  openGraph: routeOpenGraph(INVESTORS_PAGE_TITLE),
  twitter: routeTwitter(INVESTORS_PAGE_TITLE),
};

/** Every investor named as the lead of a recorded robotics round, with its rounds. */
export default function InvestorsPage() {
  const rounds = ledRounds();
  const list = investors(rounds);
  const jsonLd = [
    webPageJsonLd({ path: INVESTORS_PAGE_PATH, name: INVESTORS_PAGE_TITLE, description: profile.description }),
    breadcrumbJsonLd([
      { label: 'Home', href: '/' },
      { label: MARKET_SECTION.pages[0].label, href: MARKET_SECTION.pages[0].route },
      { label: INVESTORS_PAGE_TITLE, href: INVESTORS_PAGE_PATH },
    ]),
    datasetJsonLd({
      path: INVESTORS_PAGE_PATH,
      csvPath: INVESTORS_CSV_PATH,
      name: 'Robotics investors and the rounds they led',
      description: `${investorsPageLead(list, rounds)}. One line per investor and round, with its source. ${coverageSentence()} ${SOLE_INVESTOR_RULE} Amounts are in the announced currency and are not converted. A round with status "announced" has not closed and is not in closed_rounds_led.`,
      dateModified: ROUNDS_AS_OF,
      columns: INVESTORS_CSV_COLUMNS,
      temporalCoverage: investorsSpan(rounds),
    }),
  ];
  return (
    <div data-page-frame="frame:map" className="sheet sheet-wide sheet-masthead">
      {jsonLd.map((node, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: node }} />
      ))}
      <div data-pagefind-body>
        <PageHeader
          title={INVESTORS_PAGE_TITLE}
          lead={investorsPageLead(list, rounds)}
          asOf={ROUNDS_AS_OF}
          section={{ ...MARKET_SECTION, current: INVESTORS_PAGE_PATH }}
        />
        <p data-coverage className="section-lead mt-3">
          {coverageSentence()} For Europe alone, see the{' '}
          <IntentLink
            className="ink-link"
            data-brand-control-id="control:link-focus"
            href={`${ROUNDS_PAGE_PATH}#uk-europe`}
          >
            UK and Europe rounds
          </IntentLink>
          .
        </p>
      </div>
      <div className="mt-8">
        <InvestorsTable list={list} rounds={rounds} />
      </div>
      <p data-reuse className="section-lead mt-8">
        <a className="ink-link" data-brand-control-id="control:link-focus" href={INVESTORS_CSV_PATH} download>
          Download the investors (CSV)
        </a>
        , one line per investor and round, with the company&apos;s country and the source. The table and the file are free to reuse under{' '}
        <a
          className="ink-link"
          data-brand-control-id="control:link-focus"
          href={CONTENT_LICENSE_URL}
          target="_blank"
          rel="noopener license"
        >
          CC BY 4.0
        </a>
        : credit Robot Wiki with a link.
      </p>
    </div>
  );
}
