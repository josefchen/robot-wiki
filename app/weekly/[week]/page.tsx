import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PageTrail } from '@/components/article/breadcrumbs';
import { DatedList } from '@/components/data-page/dated-list';
import { PageHeader } from '@/components/data-page/page-header';
import { WhatChangedTable } from '@/components/now/now-tables';
import { Fold } from '@/components/ui/fold';
import { IntentLink } from '@/components/ui/intent-link';
import { NOW_AS_OF } from '@/data/now';
import type { ChangeRow } from '@/lib/changes-page';
import { routeDateModified } from '@/lib/content-dates';
import { readingTimes } from '@/lib/measured-reading-times';
import { developmentId } from '@/lib/now';
import { routeOpenGraph, routeTwitter } from '@/lib/og-cards';
import { routeSeoProfile } from '@/lib/seo-profiles';
import { materialAttributes } from '@/lib/site-materials';
import { weeklyEditionJsonLd } from '@/lib/structured-data';
import { weeklyEditions, type ReadNext, type ResolvedEdition } from '@/lib/weekly';
import { WEEKLY_PATH, WEEKLY_TITLE } from '@/lib/weekly-paths';

type Params = Promise<{ week: string }>;

export const dynamicParams = false;

export function generateStaticParams(): Array<{ week: string }> {
  return weeklyEditions().map(({ week }) => ({ week }));
}

function editionAt(week: string): { edition: ResolvedEdition; next?: ResolvedEdition; previous?: ResolvedEdition } {
  const editions = weeklyEditions();
  const index = editions.findIndex((edition) => edition.week === week);
  if (index < 0) throw new Error(`no weekly edition ${week}`);
  return { edition: editions[index], next: editions[index - 1], previous: editions[index + 1] };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { edition } = editionAt((await params).week);
  const seo = routeSeoProfile(edition.href);
  return {
    title: seo.title,
    description: seo.description,
    // Full card blocks restated: a route-level object replaces the layout's
    // for the same key. og:title is the rendered h1.
    openGraph: routeOpenGraph(edition.title),
    twitter: routeTwitter(edition.title),
  };
}

/** Changed guides printed before the rest fold away. */
const VISIBLE_GUIDES = 4;

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-16 scroll-mt-24">
      <h2 id={`${id}-heading`} className="section-h2">
        {title}
      </h2>
      {children}
    </section>
  );
}

const guideRow = ({ id, date, href, title, titleEnd, note }: ChangeRow) => ({
  id,
  date,
  children: (
    <>
      <IntentLink href={href} data-brand-control-id="control:link-focus" className="ink-link font-medium">
        {title}
      </IntentLink>
      {titleEnd} {note}
    </>
  ),
});

function ReadNextItem({ guide }: { guide: ReadNext }) {
  const minutes = readingTimes()[`${guide.domain}/${guide.slug}`]?.minutes;
  return (
    <li data-read-next={guide.href} className="border-b border-border py-3 text-[16px] leading-[1.5]">
      <IntentLink
        href={guide.href}
        data-brand-control-id="control:link-focus"
        className="ink-link inline-block font-medium max-sm:py-2"
      >
        {guide.title}
      </IntentLink>
      {minutes ? <span className="text-[14px] text-text-dim">, {minutes}&nbsp;min</span> : null}
      <p className="max-w-[44rem] sm:mt-1">{guide.why}</p>
    </li>
  );
}

export default async function WeeklyEditionPage({ params }: { params: Params }) {
  const { edition, previous, next } = editionAt((await params).week);
  const { complete, to, href, lead, also, meaning, guides } = edition;
  const folded = guides.slice(VISIBLE_GUIDES);
  const asOf = complete ? to : NOW_AS_OF;
  const neighbours = [
    ...(previous ? [{ href: previous.href, label: 'Previous week' }] : []),
    ...(next ? [{ href: next.href, label: 'Next week' }] : []),
  ];
  return (
    <div className="sheet sheet-masthead">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: weeklyEditionJsonLd({
            path: href,
            title: edition.title,
            description: routeSeoProfile(href).description,
            dateModified: routeDateModified(href),
          }),
        }}
      />
      <PageTrail
        items={[
          { label: 'Home', href: '/' },
          { label: WEEKLY_TITLE, href: WEEKLY_PATH },
          { label: edition.title, href },
        ]}
      />
      {/* Search indexes the header only: Robotics now holds each finding. */}
      <div data-pagefind-body {...materialAttributes('paper')} className="material-paper">
        <PageHeader
          title={edition.title}
          lead={
            complete
              ? 'What changed in robotics, what it means and what to read next'
              : 'Week in progress: what has changed so far, what it means and what to read next'
          }
          asOf={asOf}
        />
        {neighbours.length ? (
          <nav aria-label="Weekly editions" data-pagefind-ignore className="mt-4 flex flex-wrap gap-x-4 text-[14px]">
            {neighbours.map((link) => (
              <IntentLink key={link.href} href={link.href} className="ink-link inline-flex min-h-11 items-center">
                {link.label}
              </IntentLink>
            ))}
          </nav>
        ) : null}
      </div>

      <Section id="what-changed" title="What changed">
        <WhatChangedTable rows={lead} labelledBy="what-changed-heading" />
        {also.length ? (
          <Fold
            className="mt-4"
            label={`${also.length} more ${also.length === 1 ? 'finding' : 'findings'} from the week`}
          >
            <ul data-weekly-also className="mt-2 list-none border-t border-border">
              {also.map((row) => (
                <li key={row.id} className="border-b border-border text-[16px] leading-[1.5]">
                  <a className="ink-link inline-block py-3" href={`/now/#${developmentId(row)}`}>
                    {row.what}
                  </a>
                </li>
              ))}
            </ul>
          </Fold>
        ) : null}
      </Section>

      {meaning.length ? (
        <Section id="what-it-means" title="What it means">
          {meaning.map((parts, index) => (
            <p key={index} className="mt-4 max-w-[44rem] font-sans text-[16px] leading-[1.6] text-text">
              {parts.map((part, position) =>
                part.href ? (
                  <a key={position} className="ink-link" href={part.href}>
                    {part.text}
                  </a>
                ) : (
                  part.text
                ),
              )}
            </p>
          ))}
        </Section>
      ) : null}

      {edition.readNext.length ? (
        <Section id="what-to-read" title="What to read">
          <ul className="mt-4 list-none border-t border-text">
            {edition.readNext.map((guide) => (
              <ReadNextItem key={guide.href} guide={guide} />
            ))}
          </ul>
        </Section>
      ) : null}

      {guides.length ? (
        <Section id="changed-guides" title="Changed in the wiki">
          <DatedList className="mt-4" rows={guides.slice(0, VISIBLE_GUIDES).map(guideRow)} />
          {folded.length ? (
            <Fold
              className="mt-4"
              label={`${folded.length} more changed ${folded.length === 1 ? 'guide' : 'guides'}`}
            >
              <DatedList className="mt-2" rows={folded.map(guideRow)} />
            </Fold>
          ) : null}
        </Section>
      ) : null}
    </div>
  );
}
