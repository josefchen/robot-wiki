'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure, PlotStage } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import {
  Bar,
  CHART_STROKE,
  CHART_STRUCTURE,
  CHART_TYPE,
  CHART_VIEW_WIDTH,
  DirectLabel,
  StageAnnotation,
  linearScale,
  roleColour,
} from '@/components/motion/chart';
import {
  HOME_ROBOT_SHIPMENTS,
  HOME_SHIPMENTS_DESCRIPTION,
  HOME_SHIPMENTS_SOURCE,
  HOME_SHIPMENTS_TOTAL,
  NAMED_MILLIONS,
  NOT_ITEMIZED_MILLIONS,
  inMillions,
} from '@/lib/home-robot-shipments';

/**
 * HomeRobotShipments: IDC's 2025 shipments of home cleaning robots, one bar
 * per kind on one scale. Vacuums take the accent. The part of the total that
 * IDC does not itemize is an outline, because it is a subtraction and not a
 * kind of robot. The chart is static: no controls, no state, no motion.
 */

const WIDTH = CHART_VIEW_WIDTH;
/** The scale stops short of the drawing's edge, so the longest bar keeps its value beside it. */
const SCALE = { max: 25, right: 300 } as const;
const TICKS = [0, 10, 20] as const;
const PITCH = 42;
const NAME_BASELINE = 12;
const BAR_TOP = 18;
const BAR_THICKNESS = 12;
const VALUE_GAP = 8;
/** The accent line under the first bar, and the room it takes. */
const NOTE_BASELINE = 46;
const NOTE_ROOM = 18;
const rowTop = (i: number) => (i === 0 ? 0 : i * PITCH + NOTE_ROOM);
const AXIS_Y = rowTop(HOME_ROBOT_SHIPMENTS.length + 1);
const HEIGHT = AXIS_Y + 22;

const sx = linearScale([0, SCALE.max], [0, SCALE.right]);
const f = (v: number) => Number(v.toFixed(2));

const TOTAL = inMillions(HOME_SHIPMENTS_TOTAL.millions);
const REST = { id: 'not-itemized', label: 'Not itemized by IDC', millions: NOT_ITEMIZED_MILLIONS } as const;
const change = (percent?: number) => (percent === undefined ? 'not disclosed' : `up ${percent}%`);

function Row({ id, label, millions, top, mark }: { id: string; label: string; millions: number; top: number; mark: 'lead' | 'bar' | 'outline' }) {
  const end = f(sx(millions));
  const y = top + BAR_TOP;
  return (
    <g data-testid={`home-robots-${id}`} data-series={id} data-millions={millions}>
      <DirectLabel x={0} y={top + NAME_BASELINE} seriesFor={id}>
        {label}
      </DirectLabel>
      {mark === 'outline' ? (
        <rect
          data-chart-mark="outline"
          data-chart-role="measurement"
          x={CHART_STROKE.structure / 2}
          y={y + CHART_STROKE.structure / 2}
          width={f(end - CHART_STROKE.structure)}
          height={BAR_THICKNESS - CHART_STROKE.structure}
          fill="none"
          stroke={roleColour('measurement')}
          strokeWidth={CHART_STROKE.structure}
        />
      ) : (
        <Bar x={0} y={y} width={end} height={BAR_THICKNESS} role={mark === 'lead' ? 'highlight' : 'measurement'} />
      )}
      <text data-scene-readout="" x={f(end + VALUE_GAP)} y={y + BAR_THICKNESS / 2} dy="0.35em" fontSize={CHART_TYPE.readoutPx} fill={CHART_STRUCTURE.label}>
        {inMillions(millions)}
      </text>
    </g>
  );
}

export function HomeRobotShipments({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();
  const record = citationFor(HOME_SHIPMENTS_SOURCE);

  return (
    <InstrumentFigure
      figureId="home-robot-shipments"
      className={className}
      kicker="Home cleaning robots shipped in 2025"
      heading="Home robots shipped by the million do one chore each"
      stage={
        <FigureStage>
          <div className="mb-3 font-sans text-sm text-text-dim">Home cleaning robots shipped in 2025, in millions</div>
          <PlotStage
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            aria-label="Home cleaning robots shipped in 2025, by kind"
            aria-describedby={descriptionId}
            data-testid="home-robot-shipments-stage"
            style={{ marginInline: 0 }}
          >
            {HOME_ROBOT_SHIPMENTS.map((kind, i) => (
              <Row key={kind.id} id={kind.id} label={kind.label} millions={kind.millions} top={rowTop(i)} mark={i === 0 ? 'lead' : 'bar'} />
            ))}
            <Row {...REST} top={rowTop(HOME_ROBOT_SHIPMENTS.length)} mark="outline" />
            <StageAnnotation x={0} y={NOTE_BASELINE} lines={[`Nearly three in four of the ${TOTAL} million shipped`]} seriesFor="vacuums" />
            <g data-chart-axes="" stroke={CHART_STRUCTURE.axes} strokeWidth={CHART_STROKE.structure}>
              <line x1={0} x2={SCALE.right} y1={AXIS_Y} y2={AXIS_Y} />
              {TICKS.map((t) => (
                <line key={t} x1={f(sx(t))} x2={f(sx(t))} y1={AXIS_Y} y2={AXIS_Y + CHART_STROKE.tickLength} />
              ))}
            </g>
            {TICKS.map((t) => (
              <text key={t} data-scene-tick="" x={f(sx(t))} y={AXIS_Y + 18} textAnchor={t === 0 ? 'start' : 'middle'} fontSize={CHART_TYPE.tickPx} fill={CHART_STRUCTURE.labelSecondary}>
                {t}
              </text>
            ))}
          </PlotStage>
        </FigureStage>
      }
      caption="Every kind IDC names is built for one job, so these counts say nothing about robots meant for many."
      method={
        <>
          <div>
            IDC, a market research firm, published these counts in March 2026 from its cleaning robot trackers. For pool robots the post gives only
            in-ground cleaners, which it calls the core segment. The four named kinds add up to {inMillions(NAMED_MILLIONS)} million. Subtracting them
            from the {TOTAL} million total leaves the {inMillions(NOT_ITEMIZED_MILLIONS)} million that IDC does not itemize, drawn as an outline.
            Shipments count the robots makers sent out in one year, so those already in homes are left out.
          </div>
          <ChartDescription
            open
            id={descriptionId}
            form="table"
            summary="Shipments by kind"
            description={HOME_SHIPMENTS_DESCRIPTION}
            rowHeader="kind"
            columns={[{ header: 'million shipped, 2025', numeric: true }, { header: 'change from 2024' }]}
            rows={[
              ...HOME_ROBOT_SHIPMENTS.map((kind) => ({ label: kind.label, values: [inMillions(kind.millions), change(kind.changePercent)] })),
              { label: REST.label, values: [inMillions(REST.millions), change()] },
              { label: 'Total', values: [TOTAL, change(HOME_SHIPMENTS_TOTAL.changePercent)] },
            ]}
          />
        </>
      }
      source={
        <span data-testid="home-robot-shipments-source">
          IDC,{' '}
          {record ? (
            <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">
              {record.label}
            </a>
          ) : (
            HOME_SHIPMENTS_SOURCE
          )}
          .
        </span>
      }
    />
  );
}
