'use client';

import { useId, useState, type CSSProperties } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { TableScroll } from '@/components/ui';
import {
  INSTRUMENT_SECONDARY_CONTROL_CLASS,
  InstrumentFigure,
  InstrumentReset,
  PresetGroup,
} from '@/components/ui/instrument';
import { FigureStage, StageReadout } from '@/components/motion/figure-frame';
import {
  BAR_AXIS_HEIGHT,
  BAR_PLOT_WIDTH,
  BarAxis,
  BarCell,
  BarItem,
  BarPlot,
  type BarTick,
} from '@/components/motion/chart';
import { StageStatusChip } from '@/components/ui/stage-status-chip';
import {
  DEPLOYMENT_ROWS,
  filterDeployments,
  type DeploymentFilter,
  type DeploymentRow,
  type DeploymentStatus,
} from '@/lib/deployment-reality';

/**
 * DeploymentDashboard: the humanoid deployment records of the
 * reliability-gap module, drawn as one bar per program on a shared
 * hours-of-work scale and grouped by what backs each record. A record backed
 * by a company document traces to a cited company document at its own date;
 * none is independently audited. A demo-only record is a vendor
 * demonstration without a published deployment metric. The full records,
 * with their notes, sources and dates, sit in the "How this was made" table,
 * which the same filter narrows.
 *
 * The rows are HTML rather than SVG so a long name or note wraps on a phone.
 */

/** What backs each record, in the words the reader sees. */
export const DEPLOYMENT_STATUS_LABEL: Record<DeploymentStatus, string> = {
  verified: 'Backed by a company document',
  claimed: 'Demo only',
};

const FILTERS: Array<{ id: DeploymentFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'verified', label: DEPLOYMENT_STATUS_LABEL.verified },
  { id: 'claimed', label: DEPLOYMENT_STATUS_LABEL.claimed },
];

const STATUS_VARIANT: Record<DeploymentStatus, 'ok' | 'warn'> = {
  verified: 'ok',
  claimed: 'warn',
};

const STATUS_LINE: Record<DeploymentStatus, 'solid' | 'dashed'> = {
  verified: 'solid',
  claimed: 'dashed',
};

const STATUS_ORDER: DeploymentStatus[] = ['verified', 'claimed'];

/** Stage names, shortened or glossed where the program name alone says too little. */
const STAGE_NAME: Record<string, string> = {
  'figure-8hr-shift': 'Figure Helix 02: one task streamed live',
};

/** The stage line for a record with no hours to draw. */
const NO_HOURS_NOTE: Record<string, string> = {
  'tesla-optimus': 'No work hours; production began on Fremont lines, rate not given',
};

/** The note under the biggest drawn record, by record. */
const RECORD_NOTE: Record<string, string> = {
  'agility-digit': "Biggest record: 65,000 working hours, from Agility's September release",
  'figure-bmw': 'Biggest record shown: 1,250+ hours at one BMW factory, from Figure',
  'figure-8hr-shift': 'One livestream, planned as an 8-hour shift',
};

/** Hours on a scale where each step is ten times the last, 1 to 100,000. */
const DECADES = 5;
const hoursPercent = (hours: number) =>
  Number(((Math.log10(Math.max(hours, 1)) / DECADES) * 100).toFixed(2));
/** Labelled ticks every hundredfold; the unlabelled ones between are tens. */
const TICKS: readonly BarTick[] = ['1', undefined, '100', undefined, '10,000', undefined]
  .map((text, exp) => ({ at: exp / DECADES, text }));
/** Room for "65,000 hours" after its bar, in CSS pixels. */
const VALUE_ROOM = 88;

/** A demo is no measured amount, so its bar is drawn as an outline over hatching. */
const DEMO_BAR: CSSProperties = {
  border: '1px dashed var(--role-reference-stage)',
  backgroundColor: 'transparent',
  backgroundImage:
    'repeating-linear-gradient(45deg, var(--role-reference-stage) 0 1.5px, transparent 1.5px 6px)',
};

/** The hours a record reports, or null when it reports none ("Construction"). */
function recordHours(row: DeploymentRow): number | null {
  const hours = Number.parseFloat(row.value.replace(/,/g, ''));
  return Number.isFinite(hours) ? hours : null;
}

function hoursLabel(row: DeploymentRow): string {
  return /hours?$/i.test(row.value) ? row.value : `${row.value} hours`;
}

export function DeploymentDashboard({ className, deploymentRows = DEPLOYMENT_ROWS }: {
  className?: string;
  /** Explicit input permits empty evidence categories without changing the UI. */
  deploymentRows?: DeploymentRow[];
}) {
  const [filter, setFilter] = useState<DeploymentFilter>('all');
  const rows = filterDeployments(deploymentRows, filter);
  const captionId = useId();
  const citationFor = useCitationLookup();

  const biggest = rows.reduce<DeploymentRow | null>((best, row) => {
    const hours = recordHours(row);
    if (hours === null) return best;
    return best === null || hours > recordHours(best)! ? row : best;
  }, null);
  const summary = rows
    .map((row) => `${row.program}: ${recordHours(row) === null ? (NO_HOURS_NOTE[row.id] ?? row.value) : hoursLabel(row)} (${DEPLOYMENT_STATUS_LABEL[row.status].toLowerCase()})`)
    .join('; ');

  return (
    <InstrumentFigure
      figureId="deployment-dashboard"
      data-testid="deployment-dashboard"
      className={className}
      kicker="Deployment records"
      heading="Humanoid work records so far: company numbers, none independently audited"
      controls={
        <PresetGroup<DeploymentFilter>
          label="Show records"
          presets={FILTERS}
          value={filter}
          onChange={setFilter}
          testId="deployment-filter"
        />
      }
      adjust={<InstrumentReset onClick={() => setFilter('all')} />}
      stage={
        <FigureStage
          footer={
            <StageReadout data-testid="deployment-count">
              {rows.length} of {deploymentRows.length} records
            </StageReadout>
          }
        >
          {rows.length === 0 ? (
            <div data-state="empty" className="py-3 font-sans text-sm text-text-dim">
              No records in this group.{' '}
              <button
                type="button"
                data-brand-control-id="control:link-focus"
                onClick={() => setFilter('all')}
                className={INSTRUMENT_SECONDARY_CONTROL_CLASS}
              >
                Show all records
              </button>
            </div>
          ) : (
            <div
              role="img"
              data-chart=""
              aria-label={`Hours of work each company reports for its humanoid robots, none independently audited. ${summary}.`}
              style={{ maxWidth: BAR_PLOT_WIDTH }}
            >
              <div aria-hidden="true" className="grid gap-6">
                {STATUS_ORDER.map((status) => {
                  const group = rows.filter((row) => row.status === status);
                  if (group.length === 0) return null;
                  return (
                    <div key={status} data-testid={`deployment-group-${status}`} className="grid gap-3">
                      <div className="font-sans text-[12px] font-semibold leading-4 text-text">{DEPLOYMENT_STATUS_LABEL[status]}</div>
                      {group.map((row) => {
                        const hours = recordHours(row);
                        const focus = row.id === biggest?.id;
                        const demo = row.status === 'claimed';
                        return (
                          <BarItem
                            key={row.id}
                            data-testid={`deployment-bar-${row.id}`}
                            data-status={row.status}
                            data-series={demo ? 'deployment-demo' : 'deployment-document'}
                            name={STAGE_NAME[row.id] ?? row.program}
                            note={hours === null ? (NO_HOURS_NOTE[row.id] ?? row.value) : focus ? (
                              <span data-figure-annotation="" style={{ color: 'var(--role-highlight-text)' }}>
                                {RECORD_NOTE[row.id] ?? `Biggest record: ${hoursLabel(row)}, from ${row.sourceLabel}`}
                              </span>
                            ) : undefined}
                          >
                            {hours === null ? null : (
                              <BarCell
                                words
                                percent={hoursPercent(hours)}
                                value={hoursLabel(row)}
                                room={VALUE_ROOM}
                                role={demo ? 'reference' : focus ? 'highlight' : 'measurement'}
                                barStyle={demo ? DEMO_BAR : undefined}
                              />
                            )}
                          </BarItem>
                        );
                      })}
                    </div>
                  );
                })}
                <div className="-mt-3" style={{ paddingRight: VALUE_ROOM }}>
                  <BarPlot role={undefined} data-chart={undefined} height={BAR_AXIS_HEIGHT}>
                    <BarAxis y={0} end={1} ticks={TICKS} title="hours of work each company reports" />
                  </BarPlot>
                </div>
              </div>
            </div>
          )}
        </FigureStage>
      }
      caption="Every number is a company's own report; no outside auditor has checked any of them."
      method={
        <>
          <p>
            Each bar is a company&apos;s reported work on a log scale, ten times per tick.
            &quot;{DEPLOYMENT_STATUS_LABEL.verified}&quot; traces to a cited company document at its own
            date; &quot;{DEPLOYMENT_STATUS_LABEL.claimed}&quot; marks a vendor demo with no deployment metric.
          </p>
          <TableScroll labelledBy={captionId} className="pt-1">
            <table className="w-full min-w-[480px] border-collapse text-left font-sans text-sm text-text">
              <caption id={captionId} className="sr-only">
                Deployment programs with their reported value, what backs each record, and the
                source behind it. The filter above the chart narrows these rows too.
              </caption>
              <thead>
                <tr className="border-b border-border-strong">
                  <th scope="col" className="px-3 py-2 text-left font-medium text-text-dim">Program</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium text-text-dim">Value</th>
                  <th scope="col" className="px-3 py-2 text-left font-medium text-text-dim">What backs it</th>
                  <th scope="col" className="px-3 py-2 text-left font-medium text-text-dim">Source</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const citation = citationFor(row.sourceId);
                  return (
                    <tr
                      key={row.id}
                      data-testid={`deployment-row-${row.id}`}
                      className="border-b border-border-strong last:border-b-0"
                    >
                      <th scope="row" className="min-w-[170px] px-3 py-2.5 align-top font-medium text-text">
                        {row.program}
                        <span className="mt-1 block max-w-[34ch] font-normal leading-snug text-text-dim">
                          {row.detail}
                        </span>
                      </th>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right align-top tabular-nums text-text">
                        {row.value}
                        <span className="mt-0.5 block text-text-dim">{row.metric}</span>
                      </td>
                      <td className="px-3 py-2.5 align-top">
                        <StageStatusChip variant={STATUS_VARIANT[row.status]} line={STATUS_LINE[row.status]}>
                          {DEPLOYMENT_STATUS_LABEL[row.status]}
                        </StageStatusChip>
                      </td>
                      <td className="px-3 py-2.5 align-top">
                        {citation ? (
                          <a
                            data-brand-control-id="control:link-focus"
                            href={citation.url}
                            target="_blank"
                            rel="noopener"
                            className="whitespace-nowrap text-link underline underline-offset-2"
                          >
                            {row.sourceLabel}
                          </a>
                        ) : (
                          <span className="text-text-dim">{row.sourceLabel}</span>
                        )}
                        <span className="mt-0.5 block whitespace-nowrap text-text-dim">{row.asOf}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableScroll>
        </>
      }
    />
  );
}
