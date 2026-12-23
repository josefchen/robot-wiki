/**
 * What /weekly/ derives from data/now.ts and data/updates.ts: an edition's
 * findings and the guides that changed in its week.
 */
import { DEVELOPMENTS, NOW_AS_OF, type Development } from '../data/now.ts';
import { getModule } from '../data/modules.ts';
import { WEEKLY_EDITIONS, type WeeklyEdition } from '../data/weekly/index.ts';
import { changeRows, type ChangeRow } from './changes-page.ts';
import { articleDatePublished } from './content-dates.ts';
import { formatLongDate } from './dates.ts';
import { developmentId, developmentsNewestFirst } from './now.ts';
import { formatWeek, weekSpan, weeklyEditionPath, type WeekSpan } from './weekly-paths.ts';

export type ReadNext = { href: string; title: string; why: string; domain: string; slug: string };

export type ResolvedEdition = WeekSpan & {
  week: string;
  href: `/weekly/${string}/`;
  /** "14 to 20 December 2026". */
  dates: string;
  /** "Week of 14 December": the page's h1. */
  title: string;
  /** The research check has passed the week's Sunday. */
  complete: boolean;
  lead: Development[];
  /** The week's other findings, newest first. */
  also: Development[];
  /** What the findings say together, as text and links to findings. */
  meaning: MeaningPart[][];
  /** One row per guide with its newest note of the week, new guides first. */
  guides: ChangeRow[];
  readNext: ReadNext[];
};

/** Plain words, or words linked to the finding they rest on. */
export type MeaningPart = { text: string; href?: string };

/** A paragraph's `[words](finding-id)` links, resolved to this page or to Robotics now. */
export function meaningParts(
  paragraph: string,
  lead: readonly Development[],
  also: readonly Development[],
): MeaningPart[] {
  return paragraph.split(/(\[[^\]]+\]\([\w-]+\))/).filter(Boolean).map((piece) => {
    const link = /^\[([^\]]+)\]\(([\w-]+)\)$/.exec(piece);
    if (!link) return { text: piece };
    const [, text, id] = link;
    if (lead.some((row) => row.id === id)) return { text, href: `#${developmentId({ id })}` };
    if (also.some((row) => row.id === id)) return { text, href: `/now/#${developmentId({ id })}` };
    throw new Error(`"${text}" links "${id}", which is not a finding of this week`);
  });
}

/** True when the guide was first published inside the span. */
function isNewGuide(row: ChangeRow, span: WeekSpan): boolean {
  const [, domain, slug] = row.href.split('/');
  return within(span)({ date: articleDatePublished(domain, slug) });
}

const within = ({ from, to }: WeekSpan) => ({ date }: { date: string }) => date >= from && date <= to;

/** An edition's recommended guides with their titles; an unpublished one is an error. */
export function readNext(edition: Pick<WeeklyEdition, 'week' | 'read'>): ReadNext[] {
  return edition.read.map(({ guide, why }) => {
    const [domain, slug] = guide.split('/');
    const article = getModule(domain, slug);
    if (article?.status !== 'published') throw new Error(`${edition.week}: ${guide} is not a published guide`);
    return { domain, slug, why, title: article.title, href: `/${guide}/` };
  });
}

export function resolveEdition(
  edition: WeeklyEdition,
  developments: readonly Development[] = DEVELOPMENTS,
  changes: readonly ChangeRow[] = changeRows(),
  asOf: string = NOW_AS_OF,
): ResolvedEdition {
  const span = weekSpan(edition.week);
  const findings = developmentsNewestFirst(developments).filter(within(span));
  const lead = edition.lead.map((id) => {
    const row = findings.find((finding) => finding.id === id);
    if (!row) throw new Error(`${edition.week}: no finding "${id}" dated ${span.from} to ${span.to}`);
    return row;
  });
  const also = findings.filter((row) => !lead.includes(row));
  const seen = new Set<string>();
  const guides = changes.filter(within(span)).filter(({ href }) => !seen.has(href) && seen.add(href));
  return {
    ...span,
    week: edition.week,
    href: weeklyEditionPath(edition.week),
    dates: formatWeek(span),
    title: `Week of ${formatLongDate(span.from).slice(0, -5)}`,
    complete: asOf >= span.to,
    lead,
    also,
    meaning: edition.meaning.map((paragraph) => meaningParts(paragraph, lead, also)),
    guides: [
      ...guides.filter((row) => isNewGuide(row, span)),
      ...guides.filter((row) => !isNewGuide(row, span)),
    ],
    readNext: readNext(edition),
  };
}

/** Every edition, newest first. */
export function weeklyEditions(): ResolvedEdition[] {
  return WEEKLY_EDITIONS.map((edition) => resolveEdition(edition));
}
