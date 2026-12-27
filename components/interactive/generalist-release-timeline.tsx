'use client';

import Link from 'next/link';
import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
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
const ROWS_TOP = 4;
// The 262px plot on a 320px phone leaves each row at least 24 CSS pixels high.
const ROW_H = 32;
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
  { id: 'undisclosed', label: 'No download found' },
];

const PUBLICATION_LINK: Record<ProvenanceTier, string> = {
  paper: 'Read the paper',
  docs: 'Read the release notes',
  blog: 'Read the lab post',
  press: 'Read the announcement',
};

const STAGE_LINK = 'underline-offset-2';
/** Stage type is sized from its container, so each piece of the chart measures its own column. */
const CHART_COLUMN = '[container-type:inline-size] md:col-start-1';
const TABLE_HEADER_CELL = 'px-3 py-2 text-left font-sans text-sm font-medium text-text-dim';
const TABLE_CELL = 'px-3 py-2 align-top';

/** Node glyph per provenance tier: circle, square, triangle, diamond. */
type MarkProps = {
  tier: ProvenanceTier;
  x: number;
  y: number;
  size: number;
  open: boolean | null;
};

function TierGlyph({ tier, x, y, size, open }: MarkProps) {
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

function ReleaseMark({ tier, x, y, size, open }: MarkProps) {
  return (
    <>
      <TierGlyph tier={tier} x={x} y={y} size={size} open={open} />
      {open === false && <path d={`M${x - size} ${y + size} l${2 * size} ${-2 * size}`} stroke={roleColour('measurement')} strokeWidth={1.4} />}
    </>
  );
}

function TierSwatch({ tier, open = null }: { tier: ProvenanceTier; open?: boolean | null }) {
  const h = CHART_TYPE.tickPx;
  return (
    <svg aria-hidden="true" focusable="false" width={h} height={h} viewBox={`0 0 ${h} ${h}`} className="shrink-0">
      <ReleaseMark tier={tier} x={h / 2} y={h / 2} size={3.5} open={open} />
    </svg>
  );
}

function scrollPage(by: number) {
  if (Math.abs(by) >= 1) window.scrollBy({ top: by, behavior: 'instant' });
}

/** The year lines behind one piece of the chart; the last piece names them. */
function AxisLines({ top, bottom, labels = false }: { top: number; bottom: number; labels?: boolean }) {
  return AXIS_TICKS.map((tick) => {
    const x = monthToX(monthIndex(tick));
    return (
      <g key={tick}>
        <line
          x1={x}
          x2={x}
          y1={top}
          y2={bottom}
          stroke={CHART_STRUCTURE.grid}
          strokeWidth={CHART_STROKE.structure}
        />
        {labels && (
          <text
            data-scene-tick=""
            x={x}
            y={bottom + 16}
            textAnchor="start"
            fontSize={CHART_TYPE.tickPx}
            fill={CHART_STRUCTURE.labelSecondary}
          >
            {tick.slice(0, 4)}
          </text>
        )}
      </g>
    );
  });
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
  const layoutRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  const visible = filterReleases(filter);
  const total = GENERALIST_RELEASES.length;
  const selected: GeneralistRelease =
    visible.find((r) => r.id === selectedId) ?? visible[0];
  const citationFor = useCitationLookup();
  const citation = citationFor(selected.citationId);
  const access = selected.accessCitationId && citationFor(selected.accessCitationId);
  const downloadableOnly = filter === 'open';

  // The chart is drawn in two pieces that meet under the selected row, so a
  // phone can open the details between them. A wide column sets the pieces
  // against each other and the details beside them.
  const splitAt = visible.indexOf(selected) + 1;

  function chooseRelease(release: GeneralistRelease) {
    setSelectedId(release.id);
    setAnnouncement(`${release.name}. Trained checkpoint: ${releaseWeightLabel(release)}. ${release.weightsNote ?? release.capability}`);
  }

  /** A tapped row stays under the finger, unless its details need room on the screen. */
  function tapRow(release: GeneralistRelease) {
    const rowTop = () =>
      layoutRef.current?.querySelector(`[data-release="${release.id}"]`)?.getBoundingClientRect().top ?? 0;
    const before = rowTop();
    flushSync(() => chooseRelease(release));
    scrollPage(rowTop() - before);
    if (!detailRef.current) return;
    const page = getComputedStyle(document.documentElement);
    const card = detailRef.current.getBoundingClientRect();
    const below = card.bottom - window.innerHeight + (parseFloat(page.scrollPaddingBottom) || 0);
    const above = Math.min(card.top, rowTop()) - (parseFloat(page.scrollPaddingTop) || 0);
    scrollPage(Math.min(above, Math.max(below, 0)));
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
    setAnnouncement(`${matches.length} of ${total} shown. ${nextSelection.name} selected. Trained checkpoint: ${releaseWeightLabel(nextSelection)}.`);
  }

  function reset() {
    const initial = GENERALIST_RELEASES.find((r) => r.id === defaultSelected) ?? GENERALIST_RELEASES[0];
    setFilter('all');
    setShowSourceType(false);
    setSelectedId(initial.id);
    setAnnouncement(`All ${total} shown. ${initial.name} selected. Trained checkpoint: ${releaseWeightLabel(initial)}.`);
  }

  function renderRow(r: GeneralistRelease, top: number) {
    const cy = f(top + ROW_H / 2);
    const isSelected = r.id === selected.id;
    return (
      <g
        key={r.id}
        data-release={r.id}
        data-series={r.id}
        data-filled={r.openWeights ? '' : undefined}
        data-status={releaseWeightState(r)}
        className={hydrated ? 'cursor-pointer' : undefined}
        onClick={hydrated ? () => tapRow(r) : undefined}
      >
        <rect x={0} y={f(top)} width={WIDTH} height={ROW_H} fill="transparent" />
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
          <ReleaseMark
            tier={showSourceType ? r.provenance : 'paper'}
            x={monthToX(monthIndex(r.released))}
            y={cy}
            size={NODE_SIZE}
            open={r.openWeights}
          />
        </g>
        <text
          data-series-label-for={r.id}
          x={NAME_X}
          y={cy}
          dominantBaseline="middle"
          fontSize={CHART_TYPE.labelPx}
          fontWeight={isSelected ? 600 : undefined}
          fill={isSelected ? CHART_STRUCTURE.label : CHART_STRUCTURE.labelSecondary}
        >
          {r.name}
        </text>
      </g>
    );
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
        <FigureStage>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5 font-sans text-sm">
            <span className="font-medium">Month of paper or announcement</span>
            <InstrumentLegend role="group" aria-label="Checkpoint access" data-testid="checkpoint-key">
              {FILTERS.filter(({ id }) => id !== 'all' && (filter === 'all' || id === filter)).map(({ id, label }) => (
                <LegendItem key={id} swatch={<TierSwatch tier="paper" open={id === 'undisclosed' ? null : id === 'open'} />}>
                  {label}
                </LegendItem>
              ))}
            </InstrumentLegend>
          </div>
          <div
            ref={layoutRef}
            className="grid [overflow-anchor:none] md:grid-cols-[minmax(0,340px)_minmax(0,1fr)] md:gap-x-8"
          >
            <div className={CHART_COLUMN}>
              <PlotStage
                viewBox={`0 0 ${WIDTH} ${ROWS_TOP + splitAt * ROW_H}`}
                aria-label={`Robot policies by source month and checkpoint access, ${visible.length} of ${total} shown.`}
                aria-describedby={descriptionId}
              >
                <AxisLines top={ROWS_TOP} bottom={ROWS_TOP + splitAt * ROW_H} />
                {visible.slice(0, splitAt).map((r, i) => renderRow(r, ROWS_TOP + i * ROW_H))}
              </PlotStage>
            </div>
            <div
              ref={detailRef}
              data-testid="release-detail"
              id={`${uid}-detail`}
              className="pb-4 pt-1 font-sans text-sm md:sticky md:top-[calc(var(--topbar-height)+24px)] md:col-start-2 md:row-span-2 md:row-start-1 md:self-start md:py-1"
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
                <p className="mt-1 max-w-[65ch] leading-relaxed text-text">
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
              <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1.5">
                {citation && (
                  <a
                    data-brand-control-id="control:link-focus"
                    href={citation.url}
                    title={citation.title}
                    target="_blank"
                    rel="noopener"
                    className={STAGE_LINK}
                  >
                    {PUBLICATION_LINK[selected.provenance]}<span className="sr-only"> for {selected.name}{isVendorReported(selected) && ' (the maker’s own report)'}</span>
                  </a>
                )}
                {access && (
                  <a data-brand-control-id="control:link-focus" href={access.url} title={access.title} className={STAGE_LINK}>
                    {selected.openWeights ? 'Find the weights' : 'Check access'}<span className="sr-only"> for {selected.name} · {access.title}</span>
                  </a>
                )}
              </div>
            </div>
            <div className={CHART_COLUMN}>
              <PlotStage viewBox={`0 0 ${WIDTH} ${(visible.length - splitAt) * ROW_H + AXIS_BAND}`} aria-hidden="true">
                <AxisLines top={0} bottom={(visible.length - splitAt) * ROW_H + 4} labels />
                {visible.slice(splitAt).map((r, i) => renderRow(r, i * ROW_H))}
              </PlotStage>
            </div>
          </div>
        </FigureStage>
      }
      caption="The marks sit at the month of the paper or announcement. A checkpoint can arrive months later."
      method={
        <>
          <div>
            A checkpoint contains trained model weights. A publisher can distribute weights under access conditions.
            Restricted or planned means the publisher specifies a partner program, preview or future release.
            No download found means the sources listed here point to no public download. One may exist elsewhere. Source shapes identify publication formats.
          </div>
          <TableScroll labelledBy={tableCaptionId} className="pt-1">
            <table className="w-full min-w-[560px] border-collapse text-left font-sans text-sm text-text">
              <caption id={tableCaptionId} className="text-left text-text-dim">
                All {total} records, with the publication and evidence for access.
              </caption>
              <thead>
                <tr>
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
            description={`${visible.length} of ${total} records are shown by source month. Currently selected is ${selected.name} from ${selected.org}. Trained checkpoint: ${releaseWeightLabel(selected)}. The source format is ${provenanceLabel(selected.provenance)}.`}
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
      source="Each record links the publisher’s report. A separate checkpoint link appears when trained weights are available."
    />
  );
}
