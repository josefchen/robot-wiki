import type { ReactNode } from 'react';
import { TableScroll } from '@/components/ui/table-scroll';
import type { DeliveryGap, Development } from '@/data/now';
import type { NowArgument, OpenQuestion, Position } from '@/data/now-debates';
import type { SourcedEvidence } from '@/data/schemas/now-debate';
import { formatShortDate } from '@/lib/market-map';
import { developmentId, formatGapValue } from '@/lib/now';
import { isSourced, positionsBySide } from '@/lib/now-debates';
import {
  developmentReported,
  formatStatedDate,
  gapReported,
  gapSources,
  questionReported,
  sourceHost,
  stated,
} from '@/lib/now-page';
import { cx } from '@/lib/utils';
import { SourceLink, SourceTypeMark } from './source-mark';

const ROW = 'border-b border-border last:border-b-0';
const DIM = 'text-[13px] leading-[1.45] text-text-dim';
const HEAD = 'text-left text-[13px] font-semibold';
/**
 * On a phone a row's subject leaves its column for a line of its own above
 * the two sides, so both sides read without sideways scrolling. The side
 * that comes first on a phone keeps the table's edge padding and sits close
 * under the subject line.
 */
const SUBJECT_LINE = 'sm:hidden';
const SUBJECT_COLUMN = 'hidden sm:table-cell';
const PHONE_FIRST = 'max-sm:pl-1!';
const UNDER_SUBJECT = 'max-sm:pt-1!';

function DateText({ iso, className }: { iso: string; className?: string }) {
  return (
    <time dateTime={iso} className={cx('whitespace-nowrap text-[13px] tabular-nums text-text', className)}>
      {formatShortDate(iso)}
    </time>
  );
}

function Reported({ when }: { when: boolean }) {
  return when ? (
    <>
      {' '}
      <SourceTypeMark type="reported" />
    </>
  ) : null;
}

/**
 * One table in its own scroll region, named by the section heading, with
 * the note on the reported mark when a row carries it.
 */
function NowTable({ labelledBy, note, children }: { labelledBy: string; note: boolean; children: ReactNode }) {
  return (
    <>
      {/* relative: the visually hidden source titles are absolutely
          positioned, and without a containing block inside the scroll box
          they would widen the page on a phone. */}
      <TableScroll labelledBy={labelledBy} className="relative mt-4">
        <table className="booktabs min-w-full">{children}</table>
      </TableScroll>
      {note ? (
        <p data-reported-note="" className={cx(DIM, 'mt-3')}>
          <SourceTypeMark type="reported" /> marks a row whose figure or quote comes from a report of the
          source, not from the measurer&apos;s or speaker&apos;s own page.
        </p>
      ) : null}
    </>
  );
}

/** "What changed": newest first, what happened, what it means and does not mean, the source. */
export function WhatChangedTable({ rows, labelledBy }: { rows: readonly Development[]; labelledBy: string }) {
  const sources = (row: Development) => {
    const reports = [row, ...(row.alsoCited ?? [])];
    const hosts = reports.map(report => sourceHost(report.sourceUrl));
    return reports.map((report, index) => {
      const sharedHost = hosts.indexOf(hosts[index]) !== hosts.lastIndexOf(hosts[index]);
      const label = report.sourceLabel ?? (sharedHost ? report.sourceTitle : undefined);
      return (
        <span key={report.sourceUrl}>
          {index > 0 ? ', ' : null}
          <SourceLink url={report.sourceUrl} title={report.sourceTitle} label={label} />
        </span>
      );
    });
  };
  return (
    <NowTable labelledBy={labelledBy} note={rows.some(developmentReported)}>
      <thead className="max-sm:sr-only">
        <tr>
          <th scope="col" className={cx(HEAD, 'w-[7.5rem]')}>Date</th>
          <th scope="col" className={HEAD}>What happened</th>
          <th scope="col" className={HEAD}>What it means</th>
          <th scope="col" className={cx(HEAD, 'hidden w-[10rem] sm:table-cell')}>Source</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr
            key={row.id}
            id={developmentId(row)}
            data-now-row={row.id}
            className={cx(ROW, 'target:border-ink target:[&_time]:font-semibold max-sm:grid max-sm:grid-cols-1 max-sm:gap-2 max-sm:py-4')}
          >
            <td className="max-sm:p-0!">
              <a
                href={`#${developmentId(row)}`}
                className="ink-link inline-block whitespace-nowrap text-sm tabular-nums"
                aria-label={`${formatShortDate(row.date)}. Link to this finding. ${row.what}`}
              >
                <time dateTime={row.date}>{formatShortDate(row.date)}</time>
              </a>
            </td>
            <td className="text-base font-medium max-sm:p-0!">
              {row.what}
              <Reported when={developmentReported(row)} />
            </td>
            <td className="text-base leading-[1.5] text-text max-sm:p-0!">
              <span className="block">{row.means}.</span>
              <span className="mt-1 block text-text-dim">{row.doesNotMean}.</span>
              {row.reading ? (
                <a className="ink-link mt-2 inline-flex items-center max-sm:mt-0 max-sm:min-h-11" href={row.reading.href}>{row.reading.label}</a>
              ) : null}
              <span className="block sm:hidden [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">{sources(row)}</span>
            </td>
            <td className="hidden sm:table-cell">{sources(row)}</td>
          </tr>
        ))}
      </tbody>
    </NowTable>
  );
}

function Evidence({ evidence, label, defaultLabel }: { evidence: OpenQuestion['evidenceFor']; label: string; defaultLabel: string }) {
  if (!isSourced(evidence)) {
    return <span className="text-text-dim">{evidence}</span>;
  }
  const side: SourcedEvidence = evidence;
  const when = stated(side.published);
  return (
    <>
      {label !== defaultLabel ? <span className={cx(DIM, 'block')}>{label}</span> : null}
      {side.text}
      <span className={cx(DIM, 'mt-1 block')}>
        <SourceLink url={side.sourceUrl} title={side.sourceTitle} label={side.publisher} />
        {', '}
        {when ? (
          <time dateTime={when} className="tabular-nums">{formatStatedDate(side.published)}</time>
        ) : (
          `date ${side.published}`
        )}
        <Reported when={side.sourceType === 'reported'} />
      </span>
    </>
  );
}

/** Who said it, where, and when: "@handle" for a post, the publisher for a press quote. */
function PositionSource({ position }: { position: Position }) {
  const label = position.channel === 'x' ? `@${position.handle}` : (position.article?.publisher ?? position.person);
  const title = position.article ? `${position.article.title} (${position.article.publisher})` : `${position.person} on X`;
  return (
    <span className={cx(DIM, 'mt-1 block')}>
      <SourceLink url={position.postUrl} title={title} label={label} />
      {', '}
      <time dateTime={position.postedDate} className="tabular-nums">
        {formatShortDate(position.postedDate)}
      </time>
      <Reported when={position.sourceType === 'reported'} />
    </span>
  );
}

function Speaker({ position }: { position: Position }) {
  return (
    <>
      <span className="block font-medium text-text">{position.person}</span>
      <span className={cx(DIM, 'block')}>{position.role}</span>
    </>
  );
}

function Quote({ position }: { position: Position }) {
  return (
    <>
      <q cite={position.postUrl}>{position.quote}</q>
      {position.context ? <span className={cx(DIM, 'mt-1 block')}>{position.context}</span> : null}
      <PositionSource position={position} />
    </>
  );
}

/** The named people on one argument, side by side group, inside its question's row. */
function Positions({ argument }: { argument: NowArgument }) {
  return (
    <div data-linked-argument={argument.id}>
      <div className={cx(DIM, 'mb-2')}>{argument.title}, in named people&apos;s words</div>
      <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {positionsBySide(argument).flatMap((group) =>
          group.positions.map((position) => (
            <li key={position.id} data-position={position.id} className="min-w-0">
              <span className={cx(DIM, 'block')}>{group.side}</span>
              <Speaker position={position} />
              <span className="mt-1 block">
                <Quote position={position} />
              </span>
            </li>
          )),
        )}
      </ul>
    </div>
  );
}

/**
 * "Open questions": the best published evidence each way. Where an argument
 * is on the same subject its people sit in a row under the question, so the
 * subject appears once on the page.
 */
export function OpenQuestionsTable({
  rows,
  labelledBy,
}: {
  rows: readonly { question: OpenQuestion; argument: NowArgument | null }[];
  labelledBy: string;
}) {
  return (
    <NowTable
      labelledBy={labelledBy}
      note={rows.some(({ question, argument }) => questionReported(question, argument))}
    >
      <thead>
        <tr>
          <th scope="col" className={cx(HEAD, SUBJECT_COLUMN, 'w-[13rem]')}>Question</th>
          <th scope="col" className={cx(HEAD, PHONE_FIRST)}>Best evidence for</th>
          <th scope="col" className={HEAD}>Best evidence against</th>
        </tr>
      </thead>
      {rows.map(({ question, argument }) => (
        <tbody key={question.id} data-now-row={question.id} className={ROW}>
          <tr className={SUBJECT_LINE}>
            <th scope="rowgroup" colSpan={2} className="pb-0! text-left font-medium">
              {question.question}
            </th>
          </tr>
          <tr>
            <th scope="row" className={cx(SUBJECT_COLUMN, 'text-left font-medium')}>
              {question.question}
            </th>
            <td className={cx(PHONE_FIRST, UNDER_SUBJECT)}>
              <Evidence evidence={question.evidenceFor} label={question.labels.for} defaultLabel="for" />
            </td>
            <td className={UNDER_SUBJECT}>
              <Evidence evidence={question.evidenceAgainst} label={question.labels.against} defaultLabel="against" />
            </td>
          </tr>
          {argument ? (
            <tr>
              <td colSpan={3} className="pt-0!">
                <Positions argument={argument} />
              </td>
            </tr>
          ) : null}
        </tbody>
      ))}
    </NowTable>
  );
}

/** "What people argue about": each named person, their sentence, where they said it. */
export function ArgumentsTable({ rows, labelledBy }: { rows: readonly NowArgument[]; labelledBy: string }) {
  return (
    <NowTable
      labelledBy={labelledBy}
      note={rows.some((argument) => argument.positions.some((position) => position.sourceType === 'reported'))}
    >
      <thead>
        <tr>
          <th scope="col" className={cx(HEAD, 'w-[8.5rem] sm:w-[13rem]')}>Argument</th>
          <th scope="col" className={cx(HEAD, 'hidden w-[12rem] sm:table-cell')}>Who</th>
          <th scope="col" className={HEAD}>What they said</th>
        </tr>
      </thead>
      {rows.map((argument) => {
        const groups = positionsBySide(argument);
        const count = groups.reduce((total, group) => total + group.positions.length, 0);
        return (
          <tbody key={argument.id} data-now-row={argument.id} className={ROW}>
            {groups.flatMap((group, groupIndex) =>
              group.positions.map((position, index) => (
                <tr key={position.id} data-position={position.id}>
                  {groupIndex === 0 && index === 0 ? (
                    <th scope="rowgroup" rowSpan={count} className="text-left font-medium">
                      {argument.title}
                      <span className={cx(DIM, 'mt-1 block font-normal')}>{argument.question}</span>
                    </th>
                  ) : null}
                  {/* pl-3!: in a group's later rows this cell is the row's first
                      child, which booktabs would otherwise pull to the edge. */}
                  <td className="hidden pl-3! sm:table-cell">
                    <Speaker position={position} />
                    <span className={cx(DIM, 'mt-1 block')}>{group.side}</span>
                  </td>
                  <td>
                    <span className="mb-1 block sm:hidden">
                      <span className="font-medium">{position.person}</span>
                      <span className="text-text-dim">, {group.side}</span>
                    </span>
                    <Quote position={position} />
                  </td>
                </tr>
              )),
            )}
          </tbody>
        );
      })}
    </NowTable>
  );
}

/**
 * A gap figure and what it counts, the kind in grey from the data: "1,079
 * sold". A milestone headline has no figure, only its kind. A side with no
 * figure otherwise prints nothing here: its stored `what` says why.
 */
function GapValue({ gap, side }: { gap: DeliveryGap; side: 'promised' | 'delivered' }) {
  const { value, countKind } = gap[side];
  if (value === null) {
    return side === 'promised' && countKind === 'milestone' ? (
      <span data-gap-value={side} className="block text-text-dim">
        {countKind}
      </span>
    ) : null;
  }
  return (
    <span data-gap-value={side} className="block">
      <span className="tabular-nums text-text">{formatGapValue(gap, side)}</span>{' '}
      <span className="text-text-dim">{countKind}</span>
    </span>
  );
}

/**
 * The gap's pages; with two, each carries the date of the side it backs on
 * the line below, so two pages on one host read apart. A reported mark
 * always takes the line under its link.
 */
function GapSources({ gap }: { gap: DeliveryGap }) {
  const sources = gapSources(gap);
  const dates = [gap.promised.said, gap.delivered.asOf];
  return sources.map((source, index) => (
    <span key={source.sourceUrl} className={cx('block', index > 0 && 'mt-1')}>
      {index > 0 ? <span className="sr-only">, </span> : null}
      <SourceLink url={source.sourceUrl} title={source.sourceTitle} />
      {source.sourceType === 'reported' ? (
        <>
          <span className="sr-only"> </span>
          <SourceTypeMark type="reported" className="mt-0.5 block" />
        </>
      ) : null}
      {sources.length > 1 ? (
        <DateText iso={dates[index]} className="block text-[13px] text-text-dim" />
      ) : null}
    </span>
  ));
}

function GapSubject({ gap }: { gap: DeliveryGap }) {
  return (
    <>
      {gap.who}
      <span className={cx(DIM, 'mt-1 block font-normal')}>{gap.unit}</span>
    </>
  );
}

/**
 * "Announced against delivered": who, the headline with the date it was
 * given, what the cited page shows so far, as of when, and the sources. On
 * a phone the date and sources sit in the delivered cell.
 */
export function GapsTable({ rows, labelledBy }: { rows: readonly DeliveryGap[]; labelledBy: string }) {
  return (
    <NowTable labelledBy={labelledBy} note={rows.some(gapReported)}>
      <thead>
        <tr>
          <th scope="col" className={cx(HEAD, SUBJECT_COLUMN, 'w-[10rem]')}>Who</th>
          <th scope="col" className={cx(HEAD, PHONE_FIRST)}>Headline number</th>
          <th scope="col" className={HEAD}>Delivered</th>
          <th scope="col" className={cx(HEAD, 'hidden w-[6.5rem] sm:table-cell')}>As of</th>
          <th scope="col" className={cx(HEAD, 'hidden w-[9rem] sm:table-cell')}>Source</th>
        </tr>
      </thead>
      {rows.map((gap) => (
        <tbody key={gap.id} data-now-row={gap.id} className={ROW}>
          <tr className={SUBJECT_LINE}>
            <th scope="rowgroup" colSpan={2} className="pb-0! text-left font-medium">
              <GapSubject gap={gap} />
            </th>
          </tr>
          <tr>
            <th scope="row" className={cx(SUBJECT_COLUMN, 'text-left font-medium')}>
              <GapSubject gap={gap} />
            </th>
            <td className={cx(PHONE_FIRST, UNDER_SUBJECT)}>
              <GapValue gap={gap} side="promised" />
              <span className="mt-1 block">{gap.promised.what}</span>
              <DateText iso={gap.promised.said} className="mt-1 block text-text-dim" />
            </td>
            <td className={UNDER_SUBJECT}>
              <DateText iso={gap.delivered.asOf} className="mb-1 block sm:hidden" />
              <GapValue gap={gap} side="delivered" />
              <span className={cx('block', gap.delivered.value !== null && 'mt-1')}>{gap.delivered.what}</span>
              <span className={cx(DIM, 'mt-1 block sm:hidden')}>
                <GapSources gap={gap} />
              </span>
            </td>
            <td className="hidden sm:table-cell">
              <DateText iso={gap.delivered.asOf} />
            </td>
            <td className="hidden text-[13px] sm:table-cell">
              <GapSources gap={gap} />
            </td>
          </tr>
        </tbody>
      ))}
    </NowTable>
  );
}
