import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PageHeader } from '@/components/data-page/page-header';
import { RoundsFigure } from '@/components/rounds/rounds-figure';
import { ContextLines, MonthRow, RoundsHeadline } from '@/components/rounds/rounds-summary';
import {
  CorporateEventsTable,
  EarlierRoundsTable,
  EuropeInvestorsTable,
  InvestorsTable,
  ListingsTable,
  MonthUnconfirmedTable,
  RoundsTable,
  UkEuropeTable,
} from '@/components/rounds/rounds-tables';
import { IntentLink } from '@/components/ui/intent-link';
import { ROUNDS_AS_OF } from '@/data/rounds';
import { INVESTORS_PAGE_PATH, investors } from '@/lib/investors-page';
import { routeOpenGraph, routeTwitter } from '@/lib/og-cards';
import {
  ROUNDS_PAGE_PATH,
  ROUNDS_PAGE_SECTIONS,
  ROUNDS_PAGE_TITLE,
  investorsLead,
  monthUnconfirmedText,
  roundsLeadSentence,
  roundsTableLead,
  ukEuropeLead,
  type RoundsPageSectionId,
} from '@/lib/rounds-page';
import { routeSeoProfile } from '@/lib/seo-profiles';
import { MARKET_SECTION } from '@/lib/site-sections';
import { EXPORTED_ROUNDS, ROUNDS_CSV_COLUMNS, ROUNDS_CSV_PATH, exportedRoundsSpan } from '@/lib/market-exports';
import { datasetJsonLd, webPageJsonLd } from '@/lib/structured-data';

const profile = routeSeoProfile(ROUNDS_PAGE_PATH);

export const metadata: Metadata = {
  title: profile.title,
  description: profile.description,
  // og:title is the h1: the page name has no entry in the social-title map.
  openGraph: routeOpenGraph(ROUNDS_PAGE_TITLE),
  twitter: routeTwitter(ROUNDS_PAGE_TITLE),
};

const LEAD = 'section-lead mt-3';
const SUBHEAD = 'section-h3 mt-12';

function label(id: RoundsPageSectionId): string {
  return ROUNDS_PAGE_SECTIONS.find((s) => s.id === id)!.label;
}

function Section({
  id,
  lead,
  children,
}: {
  id: RoundsPageSectionId;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="mt-16 scroll-mt-20">
      <h2 id={`${id}-heading`} className="section-h2">
        {label(id)}
      </h2>
      {lead ? <p className={LEAD}>{lead}</p> : null}
      {children}
    </section>
  );
}

export default function RecentRoundsPage() {
  const uncertain = monthUnconfirmedText();
  return (
    <div
      data-page-frame="frame:map"
      className="sheet sheet-wide sheet-masthead"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: webPageJsonLd({
            path: ROUNDS_PAGE_PATH,
            name: ROUNDS_PAGE_TITLE,
            description: profile.description,
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: datasetJsonLd({
            path: ROUNDS_PAGE_PATH,
            csvPath: ROUNDS_CSV_PATH,
            name: 'Robotics funding rounds',
            description: `${EXPORTED_ROUNDS.length} robotics funding rounds in 2026: closed, announced, unconfirmed and in talks, each with its source. Amounts are in the announced currency and are not converted. The totals on the page count only rows with status "closed" and in_window "yes". January to June holds United Kingdom and Europe rounds only. For rounds announced through 14 November 2026, coverage is strongest above $100M outside China; smaller and later rounds are selected examples.`,
            dateModified: ROUNDS_AS_OF,
            columns: ROUNDS_CSV_COLUMNS,
            temporalCoverage: exportedRoundsSpan(),
          }),
        }}
      />
      {/* Search indexes the header only, as on the market map; the tables
          would return this page for every company name. */}
      <div data-pagefind-body>
        <PageHeader
          title={ROUNDS_PAGE_TITLE}
          lead={roundsLeadSentence()}
          asOf={ROUNDS_AS_OF}
          section={{ ...MARKET_SECTION, current: ROUNDS_PAGE_PATH }}
          anchors={ROUNDS_PAGE_SECTIONS}
        />
      </div>

      <RoundsHeadline />

      <Section id="timeline">
        <RoundsFigure />
        <p className={LEAD}>
          Two closed rounds illustrate the gaps. <a className="underline" href="#round-olivaw-2026-12-03">Olivaw</a> gave no amount.
          {' '}<a className="underline" href="#round-sunrising-ai-2026-11-30">SunRising AI</a> reported several hundred million yuan.
          Neither supplies a number to plot.
        </p>
      </Section>

      <Section id="by-month" lead="Closed rounds by calendar month, borderline rows left out, as in the total above.">
        <MonthRow />
        <ContextLines />
      </Section>

      <Section id="rounds" lead={roundsTableLead()}>
        <p className="mt-3 text-base">
          <a
            className="ink-link"
            data-brand-control-id="control:link-focus"
            href={ROUNDS_CSV_PATH}
            download
          >
            Download the rounds (CSV)
          </a>
        </p>
        <div className="mt-6">
          <RoundsTable />
        </div>
        {uncertain && (
          <>
            <h3 className={SUBHEAD}>{uncertain.heading}</h3>
            <p className={LEAD}>{uncertain.sentence}</p>
            <div className="mt-6">
              <MonthUnconfirmedTable />
            </div>
          </>
        )}
        <EarlierRoundsTable />
      </Section>

      <Section
        id="listings-and-exits"
        lead="These selected listings, sales and shutdowns from 2026 are recorded separately from venture funding."
      >
        <h3 className={SUBHEAD}>Listings</h3>
        <div className="mt-4">
          <ListingsTable />
        </div>
        <h3 className={SUBHEAD}>Acquisitions and shutdowns</h3>
        <div className="mt-4">
          <CorporateEventsTable />
        </div>
      </Section>

      <Section id="investors" lead={investorsLead()}>
        <p className="mt-3 text-base">
          <IntentLink className="ink-link" data-brand-control-id="control:link-focus" href={INVESTORS_PAGE_PATH}>
            All {investors().length} recorded lead investors
          </IntentLink>
          , with earlier rounds and firms that led one.
        </p>
        <div className="mt-6">
          <InvestorsTable />
        </div>
        <h3 className={SUBHEAD}>European investors</h3>
        <div className="mt-4">
          <EuropeInvestorsTable />
        </div>
      </Section>

      <Section id="uk-europe" lead={ukEuropeLead()}>
        <div className="mt-6">
          <UkEuropeTable />
        </div>
      </Section>
    </div>
  );
}
