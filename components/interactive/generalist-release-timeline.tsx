'use client';

import Link from 'next/link';
import { useId, useRef, useState } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { TableScroll } from '@/components/ui';
import { ChartDescription } from '@/components/ui/chart-description';
import { useHydrated } from '@/components/ui/use-hydrated';
import {
  INSTRUMENT_TOGGLE_CLASS,
  InstrumentFigure,
  InstrumentLegend,
  InstrumentReset,
  LegendItem,
  PlotStage,
} from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import {
  CHART_STROKE,
  CHART_STRUCTURE,
  CHART_TYPE,
  CHART_VIEW_WIDTH,
  StageAnnotation,
  roleColour,
} from '@/components/motion/chart';
import {
  GENERALIST_RELEASES,
  PROVENANCE_TIERS,
  filterReleases,
  isVendorReported,
  provenanceLabel,
  releaseWeightLabel,
  releaseWeightState,
  type GeneralistRelease,
  type OpenFilter,
  type ProvenanceTier,
} from '@/lib/generalist-policies';
import { cx } from '@/lib/utils';

type GeneralistReleaseTimelineProps = {
  /** Initially selected release id. Default 'helix' (first chronologically). */
  defaultSelected?: string;
  className?: string;
};

const WIDTH = CHART_VIEW_WIDTH;
/** The names column; the calendar track starts to its right. */
const NAME_X = 2;
const AXIS_LEFT = 146;
const AXIS_RIGHT = WIDTH - 10;
/** Room above the first row for the three availability marks. */
const NOTE_BAND = 60;
const ROWS_TOP = NOTE_BAND;
const ROW_H = 22;
/** Room below the last row for the tick marks and month labels. */
const AXIS_BAND = 30;
const NODE_SIZE = 3.5;

/** Time axis bounds (month precision), slightly padded past the data. */
const AXIS_MIN = '2025-01';
const AXIS_MAX = '2026-12';
const AXIS_TICKS = ['2025-01', '2026-01'];

function monthIndex(ym: string): number {
  const [year, month] = ym.split('-').map(Number);
  return (year - 2025) * 12 + (month - 1);
}

/** Round to 2 decimals so SSR HTML and client hydration serialize identically. */
const f = (v: number) => Number(v.toFixed(2));

function monthToX(index: number): number {
  const span = monthIndex(AXIS_MAX) - monthIndex(AXIS_MIN);
  return f(AXIS_LEFT + ((index - monthIndex(AXIS_MIN)) / span) * (AXIS_RIGHT - AXIS_LEFT));
}

const FILTERS: readonly { id: OpenFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Downloadable' },
  { id: 'closed', label: 'Restricted or planned' },
  { id: 'undisclosed', label: 'Unverified' },
];

const NOTE_LINES = ['Filled · downloadable', 'Slashed · restricted or planned', 'Hollow · unverified'] as const;

const STAGE_LINK = 'underline-offset-2';
const TABLE_HEADER_CELL = 'px-3 py-2 text-left font-sans text-sm font-medium text-text-dim';
const TABLE_CELL = 'px-3 py-2 align-top';

/** Node glyph per provenance tier: circle, square, triangle, diamond. */
function TierGlyph({
  tier,
  x,
  y,
  size,
  open,
}: {
  tier: ProvenanceTier;
  x: number;
  y: number;
  size: number;
  open: boolean | null;
}) {
  const measurement = roleColour('measurement');
  const common = {
    fill: open ? measurement : 'none',
    stroke: measurement,
    strokeWidth: 1.5,
  } as const;
  if (tier === 'paper') {
    return <circle cx={x} cy={y} r={size} {...common} />;
  }
  if (tier === 'docs') {
    return (
      <rect x={f(x - size)} y={f(y - size)} width={size * 2} height={size * 2} {...common} />
    );
  }
  if (tier === 'blog') {
    return (
      <polygon
        points={`${f(x)},${f(y - size - 1)} ${f(x + size + 1)},${f(y + size)} ${f(x - size - 1)},${f(y + size)}`}
        {...common}
      />
    );
  }
  return (
    <polygon
      points={`${f(x)},${f(y - size - 1)} ${f(x + size + 1)},${f(y)} ${f(x)},${f(y + size + 1)} ${f(x - size - 1)},${f(y)}`}
      {...common}
    />
  );
}

/** A legend-sized hollow glyph for one provenance tier. */
function TierSwatch({ tier }: { tier: ProvenanceTier }) {
  const h = CHART_TYPE.tickPx;
  return (
    <svg aria-hidden="true" focusable="false" width={h} height={h} viewBox={`0 0 ${h} ${h}`} className="shrink-0">
      <TierGlyph tier={tier} x={h / 2} y={h / 2} size={3.5} open={false} />
    </svg>
  );
}

export function GeneralistReleaseTimeline({
  defaultSelected = 'helix',
  className,
}: GeneralistReleaseTimelineProps) {
  const uid = useId();
  const hydrated = useHydrated();
  const descriptionId = `${uid}-description`;
  const tableCaptionId = `${uid}-table`;
  const [filter, setFilter] = useState<OpenFilter>('all');
  const [showSourceType, setShowSourceType] = useState(false);
  const [selectedId, setSelectedId] = useState(defaultSelected);
  const [announcement, setAnnouncement] = useState('');
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const visible = filterReleases(filter);
  const total = GENERALIST_RELEASES.length;
  const selected: GeneralistRelease =
    visible.find((r) => r.id === selectedId) ?? visible[0];
  const citationFor = useCitationLookup();
  const citation = citationFor(selected.citationId);
  const access = selected.accessCitationId && citationFor(selected.accessCitationId);
  const downloadableOnly = filter === 'open';

  const rowsBottom = ROWS_TOP + visible.length * ROW_H;
  const height = rowsBottom + AXIS_BAND;
  const rowY = (i: number) => f(ROWS_TOP + i * ROW_H + ROW_H / 2);

  // The note names the fill rule and points at the first row's mark.
  const firstX = monthToX(monthIndex(visible[0].released));
  const noteX = Math.min(Math.max(firstX, 118), WIDTH - 118);

  function chooseRelease(release: GeneralistRelease) {
    setSelectedId(release.id);
    setAnnouncement(`${release.name}. Checkpoint ${releaseWeightLabel(release)}. ${release.weightsNote ?? release.capability}`);
  }

  function select(index: number) {
    const clamped = Math.min(visible.length - 1, Math.max(0, index));
    chooseRelease(visible[clamped]);
    buttonRefs.current[clamped]?.focus();
  }

  function chooseFilter(next: OpenFilter) {
    if (next === filter) return;
    const matches = filterReleases(next);
    const nextSelection = matches.find((r) => r.id === selected.id) ?? matches[0];
    setFilter(next);
    setSelectedId(nextSelection.id);
    setAnnouncement(`${matches.length} of ${total} shown. ${nextSelection.name} selected. Checkpoint ${releaseWeightLabel(nextSelection)}.`);
  }

  function reset() {
    const initial = GENERALIST_RELEASES.find((r) => r.id === defaultSelected) ?? GENERALIST_RELEASES[0];
    setFilter('all');
    setShowSourceType(false);
    setSelectedId(initial.id);
    setAnnouncement(`All ${total} shown. ${initial.name} selected. Checkpoint ${releaseWeightLabel(initial)}.`);
  }

  return (
    <InstrumentFigure
      figureId="generalist-release-timeline"
      data-source-selected={selected.id}
      className={className}
      kicker="Generalist policies"
      heading="Which robot policies have downloadable weights?"
      controls={hydrated ? (
        <>
          <button
            data-brand-control-id="control:selection"
            data-testid="generalist-downloadable-only"
            type="button"
            aria-pressed={downloadableOnly}
            aria-controls={`${uid}-detail`}
            onClick={() => chooseFilter(downloadableOnly ? 'all' : 'open')}
            className={INSTRUMENT_TOGGLE_CLASS}
          >
            Downloadable only
          </button>
          <span aria-hidden="true" className="font-sans text-sm text-text-dim">
            {visible.length} of {total} shown
          </span>
          <span
            role="status"
            data-testid="generalist-filter-status"
            data-pagefind-ignore
            className="sr-only"
          >
            {announcement}
          </span>
        </>
      ) : <span className="font-sans text-sm text-text-dim">All {total} records and their sources are in How this was made.</span>}
      adjust={hydrated && (
        <>
          <div
            role="group"
            aria-label="Filter by weight availability"
            className="flex flex-wrap items-center gap-1"
          >
            {FILTERS.map(({ id, label }) => (
              <button
                data-brand-control-id="control:selection"
                key={id}
                type="button"
                aria-pressed={filter === id}
                onClick={() => chooseFilter(id)}
                className={INSTRUMENT_TOGGLE_CLASS}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <button
              data-brand-control-id="control:selection"
              data-testid="generalist-source-type"
              type="button"
              aria-pressed={showSourceType}
              onClick={() => setShowSourceType((v) => !v)}
              className={INSTRUMENT_TOGGLE_CLASS}
            >
              Show source type
            </button>
            {showSourceType ? (
              <InstrumentLegend data-testid="provenance-legend">
                {PROVENANCE_TIERS.map((tier) => (
                  <LegendItem key={tier} swatch={<TierSwatch tier={tier} />}>
                    {provenanceLabel(tier)}
                  </LegendItem>
                ))}
              </InstrumentLegend>
            ) : null}
          </div>
          <div
            data-testid="release-track"
            role="group"
            aria-label="Select a release"
            className="flex flex-wrap items-center gap-1"
          >
            {visible.map((r, i) => (
              <button
                data-brand-control-id="control:selection"
                key={r.id}
                ref={(el) => {
                  buttonRefs.current[i] = el;
                }}
                type="button"
                data-status={releaseWeightState(r)}
                data-provenance={r.provenance}
                aria-label={r.name}
                aria-pressed={r.id === selected.id}
                aria-controls={`${uid}-detail`}
                onClick={() => select(i)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    select(i + 1);
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    select(i - 1);
                  } else if (e.key === 'Home' || e.key === 'End') {
                    e.preventDefault();
                    select(e.key === 'Home' ? 0 : visible.length - 1);
                  }
                }}
                className={INSTRUMENT_TOGGLE_CLASS}
              >
                {r.name}
              </button>
            ))}
          </div>
          <div>
            <InstrumentReset onClick={reset} />
          </div>
        </>
      )}
      stage={
        <FigureStage
          footer={
            <div
              data-testid="release-detail"
              id={`${uid}-detail`}
              className="basis-full font-sans text-[13px]"
            >
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="text-sm font-medium text-text">{selected.name}</span>
                <span className="text-text-dim">{selected.org}</span>
                <span className="text-text-dim">{selected.dateLabel}</span>
              </div>
              <div data-testid="release-availability" className="mt-1 text-text">
                Trained checkpoint · {releaseWeightLabel(selected)}
              </div>
              {selected.weightsNote && (
                <p className="mt-1 max-w-[65ch] leading-relaxed text-text-dim">
                  {selected.weightsNote}
                </p>
              )}
              <p className="mt-1.5 max-w-[65ch] leading-relaxed text-text">
                {selected.capability}
              </p>
              {selected.context && (
                <p className="mt-1.5 text-text-dim">
                  Full treatment in{' '}
                  <Link
                    data-brand-control-id="control:link-focus"
                    href="/manipulation/pi-line"
                    className={STAGE_LINK}
                  >
                    The Pi Line
                  </Link>
                  .
                </p>
              )}
              {citation && (
                <div className="mt-1.5">
                  <a
                    data-brand-control-id="control:link-focus"
                    href={citation.url}
                    target="_blank"
                    rel="noopener"
                    className={STAGE_LINK}
                  >
                    {citation.title}
                  </a>
                  {isVendorReported(selected) && (
                    <span className="text-text-dim"> (the maker&apos;s own report)</span>
                  )}
                </div>
              )}
              {access && (
                <div className="mt-1.5">
                  <a data-brand-control-id="control:link-focus" href={access.url} className={STAGE_LINK}>
                    {selected.openWeights ? 'Find the weights' : 'Check access'} · {access.title}
                  </a>
                </div>
              )}
            </div>
          }
        >
          <PlotStage
            viewBox={`0 0 ${WIDTH} ${height}`}
            aria-label={`Policies by source month. Filled marks have a downloadable checkpoint, slashed marks have restricted or planned access, and hollow marks have unverified access. Showing ${visible.length} of ${total} records.`}
            aria-describedby={descriptionId}
          >
            {AXIS_TICKS.map((tick) => {
              const x = monthToX(monthIndex(tick));
              return (
                <g key={tick}>
                  <line
                    x1={x}
                    x2={x}
                    y1={ROWS_TOP}
                    y2={rowsBottom + 4}
                    stroke={CHART_STRUCTURE.grid}
                    strokeWidth={CHART_STROKE.structure}
                  />
                  <text
                    data-scene-tick=""
                    x={x}
                    y={rowsBottom + 20}
                    textAnchor="start"
                    fontSize={CHART_TYPE.tickPx}
                    fill={CHART_STRUCTURE.labelSecondary}
                  >
                    {tick.slice(0, 4)}
                  </text>
                </g>
              );
            })}
            {visible.map((r, i) => {
              const cy = rowY(i);
              const x = monthToX(monthIndex(r.released));
              const isSelected = r.id === selected.id;
              return (
                <g
                  key={r.id}
                  data-release={r.id}
                  data-series={r.id}
                  data-filled={r.openWeights ? '' : undefined}
                  data-status={releaseWeightState(r)}
                  className={hydrated ? 'cursor-pointer' : undefined}
                  onClick={hydrated ? () => chooseRelease(r) : undefined}
                >
                  <rect
                    x={0}
                    y={f(cy - ROW_H / 2)}
                    width={WIDTH}
                    height={ROW_H}
                    fill="transparent"
                  />
                  <g data-row-mark="">
                    <line
                      x1={AXIS_LEFT}
                      x2={AXIS_RIGHT}
                      y1={cy}
                      y2={cy}
                      stroke={isSelected ? CHART_STRUCTURE.label : CHART_STRUCTURE.grid}
                      strokeWidth={CHART_STROKE.structure}
                      opacity={isSelected ? 1 : CHART_STRUCTURE.gridOpacity}
                    />
                    <TierGlyph
                      tier={showSourceType ? r.provenance : 'paper'}
                      x={x}
                      y={cy}
                      size={NODE_SIZE}
                      open={r.openWeights}
                    />
                    {r.openWeights === false && (
                      <path d={`M${x - NODE_SIZE} ${cy + NODE_SIZE} l${2 * NODE_SIZE} ${-2 * NODE_SIZE}`} stroke={roleColour('measurement')} strokeWidth={1.4} />
                    )}
                  </g>
                  <text
                    data-series-label-for={r.id}
                    x={NAME_X}
                    y={cy}
                    dominantBaseline="middle"
                    fontSize={CHART_TYPE.tickPx}
                    fontWeight={isSelected ? 600 : undefined}
                    fill={isSelected ? CHART_STRUCTURE.label : CHART_STRUCTURE.labelSecondary}
                  >
                    {r.name}
                  </text>
                </g>
              );
            })}
            <StageAnnotation
              x={noteX}
              y={16}
              anchor="middle"
              lines={NOTE_LINES}
              target={[firstX, f(rowY(0) - NODE_SIZE - 1.5)]}
              from={[firstX, 50]}
            />
          </PlotStage>
        </FigureStage>
      }
      caption="The marks sit at the month of the paper or announcement. A checkpoint can arrive months later."
      method={
        <>
          <div>
            A checkpoint contains trained model weights. A publisher can distribute weights under access conditions.
            Restricted or planned means the publisher specifies a partner program, preview or future release.
            Unverified means the sources leave a public download unresolved. Source shapes identify publication formats.
          </div>
          <TableScroll labelledBy={tableCaptionId} className="pt-1">
            <table className="w-full min-w-[560px] border-collapse text-left font-sans text-sm text-text">
              <caption id={tableCaptionId} className="text-left text-text-dim">
                All {total} records, with the publication and evidence for access.
              </caption>
              <thead>
                <tr className="border-b border-border-strong">
                  <th scope="col" className={TABLE_HEADER_CELL}>Model</th>
                  <th scope="col" className={TABLE_HEADER_CELL}>Source month and claim</th>
                  <th scope="col" className={TABLE_HEADER_CELL}>Checkpoint access</th>
                </tr>
              </thead>
              <tbody>
                {GENERALIST_RELEASES.map((r) => {
                  const publication = citationFor(r.citationId);
                  const evidence = r.accessCitationId && citationFor(r.accessCitationId);
                  return (
                  <tr key={r.id} data-testid={`release-row-${r.id}`}>
                    <th scope="row" className={cx(TABLE_CELL, 'font-medium whitespace-nowrap')}>
                      {r.name}
                      <div className="font-normal text-text-dim">{r.org}</div>
                    </th>
                    <td className={TABLE_CELL}>
                      {publication && <a data-brand-control-id="control:link-focus" href={publication.url}>{r.dateLabel} · {provenanceLabel(r.provenance)}</a>}
                      <div>{r.capability}</div>
                    </td>
                    <td className={TABLE_CELL}>
                      <strong>{releaseWeightLabel(r)}</strong>
                      {r.weightsNote && <div>{r.weightsNote}</div>}
                      {evidence && <a data-brand-control-id="control:link-focus" href={evidence.url}>{evidence.title}</a>}
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </TableScroll>
          <ChartDescription
            id={descriptionId}
            form="state"
            summary="Current generalist release"
            description={`${visible.length} of ${total} records are shown by source month. Currently selected is ${selected.name} from ${selected.org}. Its checkpoint is ${releaseWeightLabel(selected)}. The source format is ${provenanceLabel(selected.provenance)}.`}
            states={[
              { label: 'selected', value: selected.name },
              { label: 'org', value: selected.org },
              { label: 'released', value: selected.dateLabel },
              { label: 'weights', value: releaseWeightLabel(selected) },
              { label: 'shown', value: `${visible.length} of ${total}` },
            ]}
          />
        </>
      }
      source="Publisher announcements, model cards and release notes checked 4 December 2026."
    />
  );
}
