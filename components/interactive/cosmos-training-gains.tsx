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
  PointMarker,
  StageAnnotation,
  linearScale,
  roleColour,
} from '@/components/motion/chart';
import { MOTION_STAGE } from '@/lib/motion-tokens';
import {
  COSMOS_TRAINING_GAINS,
  COSMOS_TRAINING_GAINS_DESCRIPTION,
  COSMOS_TRAINING_GAINS_SOURCES,
  percent,
  pointsGained,
  type TrainingGain,
} from '@/lib/cosmos-training-gains';

/**
 * CosmosTrainingGains: success on five physical robot tests for a policy
 * trained without Cosmos video (open ring) and with it (filled dot). A line
 * joins each pair, the rows run from the largest gain to the one loss, and
 * the loss takes the accent. The tester's name leads each row, because who
 * ran the test is the point. The chart is static: no controls, no state, no
 * motion.
 */

const WIDTH = CHART_VIEW_WIDTH;
/** The left margin holds the value beside a ring at zero. */
const SCALE = { left: 32, right: 316 } as const;
const TICKS = [0, 50, 100] as const;
const PITCH = 54;
/** From the row's name to its track: less than the gap to the next name, so each pair reads as one row. */
const TRACK_DROP = 19;
const FIRST_NAME = 12;
/** The accent line above the test that went backward. */
const NOTE_ROOM = 24;
const RING_RADIUS = CHART_STROKE.markerRadius + 2.5;
const VALUE_GAP = RING_RADIUS + 5;
/** The filled dot is drawn as large as the ring it is read against. */
const DOT_SCALE = RING_RADIUS / CHART_STROKE.markerRadius;

const LOST = COSMOS_TRAINING_GAINS.filter((row) => pointsGained(row) < 0);
const AHEAD = COSMOS_TRAINING_GAINS.length - LOST.length;
const nameY = (i: number) => FIRST_NAME + i * PITCH + (i >= AHEAD ? NOTE_ROOM : 0);
const AXIS_Y = nameY(COSMOS_TRAINING_GAINS.length - 1) + TRACK_DROP + 18;
const HEIGHT = AXIS_Y + 38;

const sx = linearScale([0, 100], [SCALE.left, SCALE.right]);
const f = (v: number) => Number(v.toFixed(2));
/** Clears the row's track behind a value. */
const GROUND = { stroke: MOTION_STAGE.background, strokeWidth: 6, strokeLinejoin: 'round', paintOrder: 'stroke' } as const;

function Value({ x, y, side, children }: { x: number; y: number; side: -1 | 1; children: string }) {
  return (
    <text
      data-scene-readout=""
      x={f(x + side * VALUE_GAP)}
      y={y}
      dy="0.35em"
      textAnchor={side < 0 ? 'end' : 'start'}
      fontSize={CHART_TYPE.readoutPx}
      fill={CHART_STRUCTURE.label}
      {...GROUND}
    >
      {children}
    </text>
  );
}

function GainRow({ row, y }: { row: TrainingGain; y: number }) {
  const back = pointsGained(row) < 0;
  const role = back ? 'highlight' : 'measurement';
  const track = y + TRACK_DROP;
  const [from, to] = [f(sx(row.without)), f(sx(row.withCosmos))];
  const toward = back ? -1 : 1;
  return (
    <g data-testid={`cosmos-gain-${row.id}`} data-series={row.id} data-without={f(row.without)} data-with={f(row.withCosmos)}>
      <DirectLabel x={0} y={y} seriesFor={row.id}>
        <tspan fontWeight={600}>{row.tester}</tspan>
        <tspan>{`, ${row.test}`}</tspan>
      </DirectLabel>
      <line x1={SCALE.left} x2={SCALE.right} y1={track} y2={track} stroke={CHART_STRUCTURE.grid} strokeOpacity={CHART_STRUCTURE.gridOpacity} strokeWidth={CHART_STROKE.structure} />
      {/* The joining line stops at the ring, so the ring stays open. */}
      <line data-chart-mark="change" data-chart-role={role} x1={f(from + toward * RING_RADIUS)} x2={to} y1={track} y2={track} stroke={roleColour(role)} strokeWidth={CHART_STROKE.reference} />
      <circle data-chart-mark="ring" data-chart-role="reference" cx={from} cy={track} r={RING_RADIUS} fill={MOTION_STAGE.background} stroke={roleColour('reference')} strokeWidth={CHART_STROKE.reference} />
      <g transform={`translate(${to} ${track}) scale(${f(DOT_SCALE)})`}>
        <PointMarker x={0} y={0} role={role} />
      </g>
      <Value x={from} y={track} side={back ? 1 : -1}>{percent(row.without)}</Value>
      <Value x={to} y={track} side={toward}>{percent(row.withCosmos)}</Value>
    </g>
  );
}

/** The legend repeats both marks at the size the chart draws them, one width each so the words line up. */
function MarkSwatch({ filled }: { filled: boolean }) {
  const size = 2 * (RING_RADIUS + CHART_STROKE.reference);
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} className="shrink-0">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={RING_RADIUS}
        fill={filled ? roleColour('measurement') : 'none'}
        stroke={filled ? 'none' : roleColour('reference')}
        strokeWidth={CHART_STROKE.reference}
      />
    </svg>
  );
}

export function CosmosTrainingGains({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();

  return (
    <InstrumentFigure
      figureId="cosmos-training-gains"
      className={className}
      kicker="Success on physical robots"
      heading="Success rose in four of five robot tests"
      stage={
        <FigureStage>
          <InstrumentLegend className="mb-4">
            <LegendItem swatch={<MarkSwatch filled={false} />}>Trained without Cosmos video</LegendItem>
            <LegendItem swatch={<MarkSwatch filled />}>Trained with it</LegendItem>
          </InstrumentLegend>
          <PlotStage
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            aria-label="Success on five physical robot tests without and with Cosmos video in the training data"
            aria-describedby={descriptionId}
            data-testid="cosmos-training-gains-stage"
          >
            {COSMOS_TRAINING_GAINS.map((row, i) => (
              <GainRow key={row.id} row={row} y={nameY(i)} />
            ))}
            <StageAnnotation x={0} y={nameY(AHEAD) - 18} lines={['The one test where success fell']} seriesFor={LOST.map((row) => row.id).join(' ')} />
            <g data-chart-axes="" stroke={CHART_STRUCTURE.axes} strokeWidth={CHART_STROKE.structure}>
              <line x1={SCALE.left} x2={SCALE.right} y1={AXIS_Y} y2={AXIS_Y} />
              {TICKS.map((t) => (
                <line key={t} x1={f(sx(t))} x2={f(sx(t))} y1={AXIS_Y} y2={AXIS_Y + CHART_STROKE.tickLength} />
              ))}
            </g>
            {TICKS.map((t) => (
              <text key={t} data-scene-tick="" x={f(sx(t))} y={AXIS_Y + 18} textAnchor="middle" fontSize={CHART_TYPE.tickPx} fill={CHART_STRUCTURE.labelSecondary}>
                {percent(t)}
              </text>
            ))}
            <text data-scene-axis="" x={SCALE.right} y={AXIS_Y + 34} textAnchor="end" fontSize={CHART_TYPE.axisPx} fill={CHART_STRUCTURE.labelSecondary}>
              runs that succeeded
            </text>
          </PlotStage>
        </FigureStage>
      }
      caption="NVIDIA ran the two tests with the largest gains. The Shanghai lab, testing a rival method, ran each policy only ten times a table."
      method={
        <>
          <div>
            Each pair shares a robot and a test, but the pairs differ from each other in both, so compare within a row.
            Without Cosmos video, NVIDIA’s two-armed robot was trained with standard image augmentation; with none at all it
            succeeded once in 30 runs. NVIDIA gives no count of runs for its mobile robot. The warehouse robot’s figures average four
            scenarios. The Shanghai lab’s own method succeeded ten times in ten on the clear table and
            nine in ten with clutter. The mobile robot used Cosmos Transfer 1 and the others Transfer 2.5.
          </div>
          <ChartDescription
            open
            id={descriptionId}
            form="table"
            summary="The five tests"
            description={COSMOS_TRAINING_GAINS_DESCRIPTION}
            rowHeader="test"
            columns={[
              { header: 'runs per policy', numeric: true },
              { header: 'without', numeric: true },
              { header: 'with Cosmos', numeric: true },
            ]}
            rows={COSMOS_TRAINING_GAINS.map((row) => ({
              label: `${row.tester}, ${row.test}`,
              values: [row.runs, percent(row.without), percent(row.withCosmos)],
            }))}
          />
        </>
      }
      source={
        <span data-testid="cosmos-training-gains-source">
          {COSMOS_TRAINING_GAINS_SOURCES.map((id, i) => {
            const record = citationFor(id);
            return (
              <span key={id}>
                {i > 0 ? ', ' : null}
                {record ? (
                  <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">
                    {record.label}
                  </a>
                ) : (
                  id
                )}
              </span>
            );
          })}
          .
        </span>
      }
    />
  );
}
