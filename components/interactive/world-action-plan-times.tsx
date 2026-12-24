'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure, InstrumentLegend, LegendItem, PlotStage } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import {
  CHART_STROKE,
  CHART_STRUCTURE,
  CHART_TYPE,
  CHART_VIEW_WIDTH,
  DirectLabel,
  LegendSwatch,
  PointMarker,
  roleColour,
} from '@/components/motion/chart';
import { MOTION_STAGE } from '@/lib/motion-tokens';
import {
  FAMILY_NAMES,
  FASTEST_WAM,
  LINGBOT_VA_PASSES,
  WORLD_ACTION_PLAN_DESCRIPTION,
  WORLD_ACTION_PLAN_SOURCE,
  WORLD_ACTION_PLAN_TIMES,
  grouped,
  stageAside,
  tableLabel,
  type PlannerFamily,
} from '@/lib/world-action-plan-times';

/**
 * WorldActionPlanTimes: the time two vision-language-action models and three
 * world action models take to plan one chunk of actions, timed on one device
 * in one study. The ruler is logarithmic, so the marks are points: a bar
 * would need a zero to start from. Each name and value sit right beside their
 * mark, so no row can be read against its neighbor's. The families differ by
 * shape as well as color: crosses for one, accent dots for the other and an
 * open ring for the hybrid. The chart is static: no controls, state or motion.
 */

const WIDTH = CHART_VIEW_WIDTH;
const PLOT = { left: 6, right: 334 } as const;
const LOG = [Math.log10(50), 4] as const;
const TICKS = [
  { ms: 100, anchor: 'middle' as const },
  { ms: 1000, anchor: 'middle' as const },
  { ms: 10_000, anchor: 'end' as const },
];
const TOP = 4;
const ROW_PITCH = 36;
const trackOf = (index: number) => TOP + ROW_PITCH * (index + 0.5);
const AXIS_Y = TOP + WORLD_ACTION_PLAN_TIMES.length * ROW_PITCH + 2;
const HEIGHT = AXIS_Y + 38;
// The shapes carry the families, so they are drawn larger than a plain point.
const MARK_SCALE = 1.6;
const MARK_RADIUS = CHART_STROKE.markerRadius * MARK_SCALE;
const LABEL_GAP = MARK_RADIUS + 6;
// Past this point a label would leave the ruler, so it sits before its mark.
const LAST_ROOM_AFTER = 160;
// Name over value, centered on the mark. Text keeps its size while the drawing
// stretches, so the offsets are in ems of each line's own type.
const NAME_DY = '-0.3em';
const VALUE_DY = '0.88em';
const f = (v: number) => Number(v.toFixed(2));
const xFor = (ms: number) =>
  f(PLOT.left + ((Math.log10(ms) - LOG[0]) / (LOG[1] - LOG[0])) * (PLOT.right - PLOT.left));

function FamilyMark({ family, x, y }: { family: PlannerFamily; x: number; y: number }) {
  if (family === 'hybrid') {
    return (
      <circle
        data-chart-mark="ring"
        data-chart-role="measurement"
        cx={x}
        cy={y}
        r={MARK_RADIUS}
        fill="none"
        stroke={roleColour('measurement')}
        strokeWidth={CHART_STROKE.trace}
      />
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${MARK_SCALE})`}>
      <PointMarker
        x={0}
        y={0}
        role={family === 'wam' ? 'highlight' : 'measurement'}
        shape={family === 'wam' ? 'dot' : 'cross'}
      />
    </g>
  );
}

/** A legend mark drawn at the same scale as the chart's own. */
function LegendMark({ family }: { family: keyof typeof FAMILY_NAMES }) {
  return (
    <span className="flex shrink-0" style={{ transform: `scale(${MARK_SCALE})` }}>
      {family === 'wam' ? <LegendSwatch role="highlight" mark="dot" /> : <LegendSwatch role="measurement" mark="cross" />}
    </span>
  );
}

export function WorldActionPlanTimes({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();
  const record = citationFor(WORLD_ACTION_PLAN_SOURCE);

  return (
    <InstrumentFigure
      figureId="world-action-plan-times"
      className={className}
      kicker="Time to plan one action chunk"
      heading="Models that also predict the scene took longer to plan"
      stage={
        <FigureStage>
          <InstrumentLegend className="mb-4">
            <LegendItem series="vla" swatch={<LegendMark family="vla" />}>
              {FAMILY_NAMES.vla}
            </LegendItem>
            <LegendItem series="wam" swatch={<LegendMark family="wam" />}>
              {FAMILY_NAMES.wam}
            </LegendItem>
          </InstrumentLegend>
          <PlotStage
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            aria-label="Milliseconds to plan one action chunk, two vision-language-action models against world action models"
            aria-describedby={descriptionId}
            data-testid="world-action-plan-times-stage"
          >
            <g stroke={CHART_STRUCTURE.grid} strokeWidth={CHART_STROKE.structure}>
              {TICKS.map((t) => (
                <line key={t.ms} x1={xFor(t.ms)} x2={xFor(t.ms)} y1={TOP} y2={AXIS_Y} />
              ))}
            </g>
            <g data-chart-axes="" stroke={CHART_STRUCTURE.axes} strokeWidth={CHART_STROKE.structure}>
              <line x1={PLOT.left} x2={PLOT.right} y1={AXIS_Y} y2={AXIS_Y} />
            </g>
            {/* A paper-colored outline keeps the ruler's lines from running through the words. */}
            <g stroke={MOTION_STAGE.background} strokeWidth={4} strokeLinejoin="round" style={{ paintOrder: 'stroke' }}>
              {WORLD_ACTION_PLAN_TIMES.map((row, i) => {
                const track = trackOf(i);
                const x = xFor(row.ms);
                const before = x > LAST_ROOM_AFTER;
                const labelX = f(before ? x - LABEL_GAP : x + LABEL_GAP);
                const anchor = before ? 'end' : 'start';
                const aside = stageAside(row);
                const noted = row.id === FASTEST_WAM.id;
                return (
                  <g key={row.id} data-testid={`world-action-plan-${row.id}`} data-series={row.family} data-ms={row.ms}>
                    <FamilyMark family={row.family} x={x} y={track} />
                    <DirectLabel x={labelX} y={track} anchor={anchor} seriesFor={row.family}>
                      {/* The space ends the name's run, so the outline of the next words cannot cover its last letter. */}
                      <tspan dy={NAME_DY} fontWeight={600}>
                        {aside ? `${row.name}, ` : row.name}
                      </tspan>
                      {aside ? (
                        <tspan
                          data-testid={noted ? 'world-action-plan-times-note' : undefined}
                          fill={noted ? roleColour('highlight') : undefined}
                        >
                          {aside}
                        </tspan>
                      ) : null}
                    </DirectLabel>
                    <text
                      data-scene-readout=""
                      x={labelX}
                      y={track}
                      dy={VALUE_DY}
                      textAnchor={anchor}
                      fontSize={CHART_TYPE.readoutPx}
                      fill={CHART_STRUCTURE.label}
                    >
                      {grouped(row.ms)}
                    </text>
                  </g>
                );
              })}
            </g>
            {TICKS.map((t) => (
              <text
                key={t.ms}
                data-scene-tick=""
                x={xFor(t.ms)}
                y={AXIS_Y + 16}
                textAnchor={t.anchor}
                fontSize={CHART_TYPE.tickPx}
                fill={CHART_STRUCTURE.labelSecondary}
              >
                {grouped(t.ms)}
              </text>
            ))}
            <text
              data-scene-axis=""
              x={PLOT.right}
              y={AXIS_Y + 33}
              textAnchor="end"
              fontSize={CHART_TYPE.axisPx}
              fill={CHART_STRUCTURE.labelSecondary}
            >
              milliseconds, each line ten times the last
            </text>
          </PlotStage>
        </FigureStage>
      }
      caption="Refining a prediction takes repeated passes: LingBot-VA took eleven times as long with 75 passes as with 8."
      method={
        <>
          <div>
            Every time comes from table 5 of the study. Its authors ran each model on the same device, which the paper does
            not name. LingBot-VA appears twice. Its real-robot setting uses {LINGBOT_VA_PASSES.robot.scene} denoising passes
            for the scene and {LINGBOT_VA_PASSES.robot.actions} for the actions, and its simulation setting
            uses {LINGBOT_VA_PASSES.simulation.scene} and {LINGBOT_VA_PASSES.simulation.actions}. The study lists MOTUS as a
            VLA joined to a world model. Chunks run from 16 to 50 actions, so these are times per plan, not per action. The
            study also repeats 190 ms for Fast-WAM from its own authors&rsquo; hardware, so that model is left out.
          </div>
          <ChartDescription
            open
            id={descriptionId}
            form="table"
            summary="The seven measured times"
            description={WORLD_ACTION_PLAN_DESCRIPTION}
            rowHeader="model"
            columns={[
              { header: 'actions per chunk', numeric: true },
              { header: 'milliseconds', numeric: true },
            ]}
            rows={WORLD_ACTION_PLAN_TIMES.map((row) => ({
              label: tableLabel(row),
              values: [row.actions, grouped(row.ms)],
            }))}
          />
        </>
      }
      source={
        <span data-testid="world-action-plan-times-source">
          {record ? (
            <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">
              {record.label}
            </a>
          ) : (
            WORLD_ACTION_PLAN_SOURCE
          )}
          .
        </span>
      }
    />
  );
}
