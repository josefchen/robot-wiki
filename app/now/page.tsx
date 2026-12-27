import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PageHeader } from '@/components/data-page/page-header';
import { ArgumentsTable, GapsTable, OpenQuestionsTable, WhatChangedTable } from '@/components/now/now-tables';
import { TrajectoryFigure } from '@/components/now/trajectory-figure';
import { SourceLink } from '@/components/now/source-mark';
import { Fold } from '@/components/ui/fold';
import { IntentLink } from '@/components/ui/intent-link';
import { DELIVERY_GAPS, NOW_AS_OF } from '@/data/now';
import { POST_REVIEW, REVIEWED_POSTS } from '@/data/now-posts';
import { formatShortDate } from '@/lib/market-map';
import { developmentsNewestFirst, resolvedTrajectories, VISIBLE_DEVELOPMENTS } from '@/lib/now';
import {
  NOW_PATH,
  NOW_SECTIONS,
  NOW_TITLE,
  formatDateSpan,
  nowPageCounts,
  questionsWithArguments,
  standaloneArguments,
} from '@/lib/now-page';
import { routeOpenGraph, routeTwitter } from '@/lib/og-cards';
import { routeSeoProfile } from '@/lib/seo-profiles';
import { materialAttributes } from '@/lib/site-materials';
import { developmentsCsvColumns } from '@/lib/development-exports';
import { datasetJsonLd, webPageJsonLd } from '@/lib/structured-data';

const profile = routeSeoProfile(NOW_PATH);

export const metadata: Metadata = {
  title: profile.title,
  description: profile.description,
  // Full card blocks restated: a route-level object replaces the layout's
  // for the same key. og:title is the rendered h1.
  openGraph: routeOpenGraph(NOW_TITLE),
  twitter: routeTwitter(NOW_TITLE),
};

type SectionId = (typeof NOW_SECTIONS)[number]['id'];

function Section({ id, lead, children }: { id: SectionId; lead?: string; children: ReactNode }) {
  const section = NOW_SECTIONS.find((candidate) => candidate.id === id)!;
  const headingId = `${id}-heading`;
  return (
    <section
      id={id}
      aria-labelledby={id === 'where-it-is-heading' ? headingId : undefined}
      data-now-section={id}
      className="mt-16 scroll-mt-24"
    >
      <h2 id={headingId} className="section-h2">
        {section.title}
      </h2>
      {lead ? <p className="section-lead mt-3">{lead}</p> : null}
      {children}
    </section>
  );
}

function RoboticsPosts() {
  const { from, through, profiles, candidates } = POST_REVIEW;
  return (
    <Fold className="mt-3" label={`${REVIEWED_POSTS.length} robotics posts on X, by views`}>
      {/* A fragment on the contents lets the browser expand the list without JavaScript. */}
      <div id="robotics-on-x" className="scroll-mt-14">
        <p className="max-w-[40rem] text-[15px] leading-relaxed">
          We reviewed {candidates} posts from {profiles} public accounts between {formatDateSpan(from, through)}.
          Counts are rounded as of {formatShortDate(through)}.
        </p>
        <ol className="mt-2 max-w-[48rem]" role="list">
          {REVIEWED_POSTS.map(({ date, views, title, url, note, reference }) => (
            <li key={url} className="grid gap-1 py-4 sm:grid-cols-[7rem_1fr] sm:gap-6">
              <div className="flex items-baseline justify-between text-[14px] tabular-nums sm:flex-col sm:justify-start">
                <span className="font-medium">{views}<span className="sr-only"> views</span></span>
                <time dateTime={date} className="text-text-dim">{formatShortDate(date).replace(/ \d{4}$/, '')}</time>
              </div>
              <div>
                <SourceLink url={url} title={title} label={title} className="text-[16px] font-medium" />
                <p className="mt-2 text-[15px] leading-relaxed">
                  {reference && <><SourceLink {...reference} label={reference.title} />{' '}</>}{note}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Fold>
  );
}

export default function NowPage() {
  const counts = nowPageCounts();
  const trajectories = resolvedTrajectories();
  const developments = developmentsNewestFirst();
  const earlier = developments.slice(VISIBLE_DEVELOPMENTS);
  const heading = (id: SectionId) => `${id}-heading`;
  return (
    <div data-page-frame="frame:map" className="sheet sheet-masthead">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: webPageJsonLd({ path: NOW_PATH, name: NOW_TITLE, description: profile.description }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: datasetJsonLd({
            path: NOW_PATH,
            csvPath: '/now/developments.csv',
            name: 'Robotics findings, dated and sourced',
            description: `${counts.developments} dated robotics developments between ${counts.developmentSpan}: research results, deployments, funding and policy, each with what it shows, what it does not show and its sources.`,
            dateModified: NOW_AS_OF,
            columns: developmentsCsvColumns(),
          }),
        }}
      />
      <div data-pagefind-body {...materialAttributes('paper')} className="material-paper">
        <PageHeader
          title={NOW_TITLE}
          lead="Where robotics stands and which way it is moving"
          asOf={NOW_AS_OF}
          anchors={NOW_SECTIONS.map((section) => ({ id: section.id, label: section.title }))}
        />
      </div>

      <Section id="where-it-is-heading">
        <TrajectoryFigure rows={trajectories} />
      </Section>

      <Section
        id="what-changed"
        lead={`${counts.developments} developments between ${counts.developmentSpan}. Each date links to one finding.`}
      >
        <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
          <IntentLink className="ink-link" href="/weekly/">Robotics by week</IntentLink>
          <a className="ink-link" href="/now/developments.csv" download>Download the data (CSV)</a>
          <a className="ink-link" href="/now/feed.xml">Research feed (RSS)</a>
        </p>
        <RoboticsPosts />
        <WhatChangedTable rows={developments.slice(0, VISIBLE_DEVELOPMENTS)} labelledBy={heading('what-changed')} />
        {earlier.length ? (
          <Fold className="mt-6" summaryId="earlier-developments" label={`${earlier.length} earlier developments`}>
            <WhatChangedTable rows={earlier} labelledBy="earlier-developments" />
          </Fold>
        ) : null}
      </Section>

      <Section
        id="open-questions"
        lead={`${counts.questions} questions the evidence has not settled, with the best published result each way; under ${counts.questionsWithArguments} of them, what named people said on the same point, in their own words.`}
      >
        <OpenQuestionsTable rows={questionsWithArguments()} labelledBy={heading('open-questions')} />
      </Section>

      <Section
        id="what-people-argue-about"
        lead={`${counts.standaloneArguments} further arguments, each in the words of the people making them and linked to where they said it.`}
      >
        <ArgumentsTable rows={standaloneArguments()} labelledBy={heading('what-people-argue-about')} />
      </Section>

      <Section
        id="announced-against-delivered"
        lead={`In each of the ${counts.gaps} rows, the left is what was announced, ordered, registered or produced, and the right is what the cited page shows so far, each number with what it counts; each side carries its own date.`}
      >
        <GapsTable rows={DELIVERY_GAPS} labelledBy={heading('announced-against-delivered')} />
      </Section>
    </div>
  );
}
