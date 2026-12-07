import Link from 'next/link';
import { ChartDescription } from '@/components/ui/chart-description';
import { FigureFrame, FigureStage, StageLegend } from '@/components/motion/figure-frame';
import { motionRoleVar } from '@/lib/motion-tokens';
import type { ResolvedEnd, ResolvedTrajectory } from '@/lib/now';
import {
  endNote,
  figureSourceCount,
  trajectoryDescription,
  trajectoryGroups,
  trajectoryHeadline,
  trajectoryPositions,
  trajectorySources,
  uniqueByUrl,
} from '@/lib/now-page';
import { cx } from '@/lib/utils';
import { SourceLink, SourceTypeMark } from './source-mark';

export const TRAJECTORY_FIGURE_ID = 'now-trajectories';
const DESCRIPTION_ID = 'now-trajectories-description';

const EARLIER_STROKE = motionRoleVar('measurement', 'graphic');
const NOW_FILL = motionRoleVar('highlight', 'graphic');
const COUNT = new Intl.NumberFormat('en-US');

/** The earlier end: a cross, the measurement marker. */
function CrossGlyph() {
  return (
    <svg aria-hidden="true" width="9" height="9" viewBox="0 0 9 9" className="inline-block shrink-0 overflow-visible">
      <path d="M1 1 L8 8 M1 8 L8 1" fill="none" style={{ stroke: EARLIER_STROKE }} strokeWidth={1.5} />
    </svg>
  );
}

/** The value now: a dot in the one accent. */
function DotGlyph() {
  return (
    <svg aria-hidden="true" width="9" height="9" viewBox="0 0 9 9" className="inline-block shrink-0">
      <circle cx="4.5" cy="4.5" r="4.5" style={{ fill: NOW_FILL }} />
    </svg>
  );
}

/**
 * One row's track: its own scale from zero (the tick at the left) to the
 * larger end. Ends sit at percentages of the track, so the drawing needs no
 * viewBox and its strokes stay one CSS width at every size.
 */
function Track({ row }: { row: ResolvedTrajectory }) {
  const { earlier, later } = trajectoryPositions(row);
  const head = row.direction === 'up' ? 'M-14 -4 L-9 0 L-14 4' : 'M14 -4 L9 0 L14 4';
  return (
    <svg aria-hidden="true" width="100%" height="18" className="block overflow-visible">
      <line x1="0%" x2="100%" y1="9" y2="9" className="stroke-border-strong" strokeWidth={1} />
      <line x1="0%" x2="0%" y1="3" y2="15" className="stroke-text-dim" strokeWidth={1} />
      {row.direction === 'flat' ? null : (
        <>
          <line x1={`${earlier}%`} x2={`${later}%`} y1="9" y2="9" className="stroke-ink" strokeWidth={1.5} />
          <svg x={`${later}%`} y="9" overflow="visible">
            <path d={head} fill="none" className="stroke-ink" strokeWidth={1.5} />
          </svg>
        </>
      )}
      <svg x={`${earlier}%`} y="9" overflow="visible">
        <path d="M-4 -4 L4 4 M-4 4 L4 -4" fill="none" style={{ stroke: EARLIER_STROKE }} strokeWidth={1.5} />
      </svg>
      <svg x={`${later}%`} y="9" overflow="visible">
        <circle r="5" style={{ fill: NOW_FILL }} />
      </svg>
    </svg>
  );
}

function EndLabel({
  end,
  which,
  showLabel,
  align,
  series,
}: {
  end: ResolvedEnd;
  which: 'earlier' | 'later';
  showLabel: boolean;
  align: 'start' | 'end';
  series: boolean;
}) {
  return (
    <div
      data-trajectory-end={which}
      className={cx('min-w-0', align === 'end' ? 'text-right' : 'text-left')}
    >
      <time dateTime={end.date} className="block text-sm leading-5 text-text-dim">
        <span className="sr-only">{which === 'earlier' ? 'Earlier' : 'Later'}: </span>
        {end.period}
      </time>
      <div data-end-value="" className="mt-1 font-sans text-base font-semibold tabular-nums leading-5 text-text">
        {series ? <span className="mr-1.5 inline-block align-[1px]">
          {which === 'earlier' ? <CrossGlyph /> : <DotGlyph />}
        </span> : null}
        {end.display}
      </div>
      {end.episodes ? <div className="mt-1 text-sm leading-5 text-text">{COUNT.format(end.episodes.successes)} of {COUNT.format(end.episodes.total)} episodes</div> : null}
      {end.basis === 'computed' ? (
        <div className="mt-1 text-sm leading-5 text-text-dim">
          <SourceTypeMark type={end.basis} />
          {end.label === end.period ? null : <> {end.label}</>}
        </div>
      ) : showLabel ? (
        <div className="mt-1 text-sm leading-5 text-text-dim">{end.label}</div>
      ) : null}
    </div>
  );
}

function TrajectoryRow({ row }: { row: ResolvedTrajectory }) {
  const series = row.kind === 'series';
  const reversed = series && row.direction === 'down';
  // A stated end's label shows only where it adds to its period and differs between the ends.
  const showLabel = (end: ResolvedEnd) =>
    end.basis === 'stated' &&
    !end.label.includes(end.period) &&
    !end.period.includes(end.label) &&
    row.earlier.label !== row.later.label;
  const reported = trajectorySources(row).some((source) => source.sourceType === 'reported');
  return (
    <li
      data-trajectory={row.id}
      id={row.id}
      data-direction={series ? row.direction : undefined}
      className="min-w-0 border-t border-border py-4 first:border-t-0 first:pt-0 md:[&:nth-child(2)]:border-t-0 md:[&:nth-child(2)]:pt-0"
    >
      <div className="font-sans text-base font-medium leading-6 text-text">
        {row.title}
        {reported ? <> <SourceTypeMark type="reported" /></> : null}
      </div>
      {row.ratio ? <div className="text-sm leading-5 text-text-dim">{row.ratio.text}</div> : null}
      {series ? <div className="mt-3 px-[6px]">
        <Track row={row} />
      </div> : null}
      <div className={cx('mt-2 grid grid-cols-2 items-start gap-4', reversed && '[&>:first-child]:col-start-2 [&>:last-child]:col-start-1 [&>:last-child]:row-start-1')}>
        <EndLabel end={row.earlier} which="earlier" series={series} showLabel={showLabel(row.earlier)} align={reversed ? 'end' : 'start'} />
        <EndLabel end={row.later} which="later" series={series} showLabel={showLabel(row.later)} align={reversed || !series ? 'start' : 'end'} />
      </div>
      <p className="mt-3 text-sm leading-5 text-text">{row.caveat}</p>
      {row.reading ? <Link href={row.reading.href} className="ink-link mt-1 inline-block py-1 text-sm">{row.reading.label}</Link> : null}
    </li>
  );
}

/**
 * An end's period and label for the method note, each said once: where one
 * contains the other only the longer is kept. A label stands as its own
 * sentence, so its capital starts one.
 */
function methodWhen(end: Pick<ResolvedEnd, 'period' | 'label'>): string {
  if (end.label.includes(end.period)) return end.label;
  if (end.period.includes(end.label)) return end.period;
  return `${end.period}. ${end.label}`;
}

function MethodEnd({ row, which, value }: { row: ResolvedTrajectory; which: 'earlier' | 'later'; value: ResolvedEnd }) {
  const note = endNote(row.id, which);
  const sources = uniqueByUrl(value.sources);
  // A note on a page the end already lists keeps its sentence and drops the repeat link.
  const noteLinked = note !== null && !sources.some((source) => source.sourceUrl === note.sourceUrl);
  return (
    <li data-method-end={which}>
      {which === 'earlier' ? 'Earlier' : 'Later'}: <span className="tabular-nums">{value.display}</span>,{' '}
      <span data-method-when="">{methodWhen(value)}</span>.{' '}
      {sources.map((source, index) => (
        <span key={source.sourceUrl}>
          {index > 0 ? '; ' : null}
          <SourceLink url={source.sourceUrl} title={source.sourceTitle} label={source.sourceTitle} />
          {source.sourceType === 'reported' ? <> <SourceTypeMark type={source.sourceType} /></> : null}
        </span>
      ))}
      {note ? (
        <span data-end-note={which} className="block">
          {note.text}
          {noteLinked ? (
            <>
              :{' '}
              <SourceLink url={note.sourceUrl} title={note.sourceTitle} label={note.sourceTitle} />
              {note.sourceType === 'reported' ? <> <SourceTypeMark type={note.sourceType} /></> : null}
            </>
          ) : (
            '.'
          )}
        </span>
      ) : null}
    </li>
  );
}

function MethodRow({ row }: { row: ResolvedTrajectory }) {
  return (
    <li data-method-row={row.id}>
      <div className="text-text">{row.title}</div>
      <div data-method-measured="">{row.measuredBy}.</div>
      <ul className="mt-1 space-y-1">
        <MethodEnd row={row} which="earlier" value={row.earlier} />
        <MethodEnd row={row} which="later" value={row.later} />
        {row.alongside.map((beside) => (
          <li key={beside.label}>
            Beside them: <span className="font-mono tabular-nums">{beside.display}</span>,{' '}
            <span data-method-when="">{methodWhen(beside)}</span>.
          </li>
        ))}
        {row.note ? (
          <li>
            {row.note.text}:{' '}
            <SourceLink url={row.note.sourceUrl} title={row.note.sourceTitle} label={row.note.sourceTitle} />
          </li>
        ) : null}
      </ul>
    </li>
  );
}

/**
 * "Where it is heading": one small row per trajectory, each on its own
 * scale from zero, the earlier end a cross and the value now a blue dot,
 * with an arrow for the direction. Static markup; nothing animates.
 */
export function TrajectoryFigure({ rows }: { rows: readonly ResolvedTrajectory[] }) {
  const reported = rows.some((row) => trajectorySources(row).some((source) => source.sourceType === 'reported'));
  const groups = trajectoryGroups(rows);
  const ordered = groups.flatMap((group) => group.rows);
  return (
    <FigureFrame
      figureId={TRAJECTORY_FIGURE_ID}
      aria-describedby={DESCRIPTION_ID}
      heading={trajectoryHeadline(rows)}
      stage={
        <FigureStage>
          {groups.map((group) => (
            <section key={group.kind} aria-labelledby={`now-${group.kind}-heading`} className="mb-9 last:mb-0">
              <h3 id={`now-${group.kind}-heading`} className="mb-2 font-sans text-lg font-semibold text-text">{group.title}</h3>
              {group.kind === 'series' ? (
                <StageLegend data-trajectory-legend="" className="mb-4">
                  <span className="inline-flex items-center gap-1.5"><CrossGlyph /> Earlier value</span>
                  <span className="inline-flex items-center gap-1.5"><DotGlyph /> Later value</span>
                </StageLegend>
              ) : (
                <p className="mb-4 max-w-prose text-sm leading-5 text-text">Each pair comes from different models, experiments or counting rules. Read what each number includes.</p>
              )}
              <ol className="grid grid-cols-1 gap-x-10 md:grid-cols-2">
                {group.rows.map((row) => <TrajectoryRow key={row.id} row={row} />)}
              </ol>
            </section>
          ))}
        </FigureStage>
      }
      caption="Arrows connect repeated measures on a scale that starts at zero for each row. The other pairs compare what different reports counted."
      method={
        <>
          <div>
            Each arrow uses its own scale from zero to the larger value. A computed end is derived from the stated inputs
            its sources give: a value implied by a stated growth rate, a sum of stated hours, a share of
            stated hours, the days between two dated posts, or GPUs times days times 24 hours.
            {reported ? (
              <>
                {' '}
                <SourceTypeMark type="reported" /> marks a figure taken from a report of the measurer&apos;s
                number rather than the measurer&apos;s own page.
              </>
            ) : null}
          </div>
          <ChartDescription
            id={DESCRIPTION_ID}
            description={trajectoryDescription(rows)}
            form="table"
            open
            rowHeader="Measure"
            columns={[
              { header: 'Earlier' },
              { header: 'Earlier period' },
              { header: 'Later' },
              { header: 'Later period' },
            ]}
            rows={ordered.map((row) => ({
              label: `${row.title} (${row.kind === 'series' ? 'over time' : 'across reports'})`,
              values: [row.earlier.display, row.earlier.period, row.later.display, row.later.period],
            }))}
          />
          <ol className="space-y-3">
            {ordered.map((row) => (
              <MethodRow key={row.id} row={row} />
            ))}
          </ol>
        </>
      }
      source={`Sources: ${figureSourceCount(rows)} pages, each linked under How this was made.`}
    />
  );
}
