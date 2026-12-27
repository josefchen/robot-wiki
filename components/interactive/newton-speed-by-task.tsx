'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure, PlotStage } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import {
  CHART_STROKE,
  CHART_STRUCTURE,
  CHART_TYPE,
  CHART_VIEW_WIDTH,
  ChartAxes,
  DirectLabel,
  LineTrace,
  PointMarker,
  StageAnnotation,
  linearScale,
} from '@/components/motion/chart';
import {
  NEWTON_SPEED_DESCRIPTION,
  NEWTON_SPEED_ENVIRONMENTS,
  NEWTON_SPEED_SOURCE,
  TASK_FAMILIES,
  TASK_SPEEDS,
  inTimes,
  speedRatio,
  type TaskFamily,
  type TaskSpeed,
} from '@/lib/newton-speed-by-task';

/**
 * NewtonSpeedByTask: 31 Isaac Lab tasks, each a dot placed by how many times
 * as fast it trained in Newton as in PhysX inside Isaac Sim. One row per kind
 * of robot; dots that would touch stack up and down, so height inside a row
 * means nothing. The accent marks the two tasks far ahead of the rest. The
 * chart is static: no controls, no state, no motion.
 */

const WIDTH = CHART_VIEW_WIDTH;
const PITCH = 38;
const PLOT = { left: 104, right: 334, top: 24, bottom: 24 + PITCH * TASK_FAMILIES.length } as const;
const HEIGHT = PLOT.bottom + 44;
const TICKS = [1, 2, 3, 4] as const;
const LEAD: TaskFamily = 'arm-and-hand';

const x = linearScale([0.8, 4.2], [PLOT.left, PLOT.right]);
const f = (value: number) => Number(value.toFixed(2));
const rowCenter = (i: number) => PLOT.top + PITCH * (i + 0.5);

/** The least distance between two dot centers, a hair over one dot. */
const CLEAR = CHART_STROKE.markerRadius * 2 + 0.6;
/** Offsets a dot tries, nearest the middle of its row first. */
const LANES = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((lane) => lane * (CLEAR / 2));

type Placed = { task: TaskSpeed; cx: number; dy: number };

/** Stacks dots that share a speed instead of letting them hide one another. */
export function placeDots(tasks: readonly TaskSpeed[]): Placed[] {
  const placed: Placed[] = [];
  for (const task of [...tasks].sort((a, b) => speedRatio(a) - speedRatio(b))) {
    const cx = x(speedRatio(task));
    const dy = LANES.find((lane) => placed.every((other) => Math.hypot(other.cx - cx, other.dy - lane) >= CLEAR)) ?? 0;
    placed.push({ task, cx, dy });
  }
  return placed;
}

const ROWS = TASK_FAMILIES.map((family, i) => ({
  ...family,
  y: rowCenter(i),
  dots: placeDots(TASK_SPEEDS.filter((task) => task.family === family.id)),
}));

const perSecond = (steps: number) => steps.toLocaleString('en-US');

export function NewtonSpeedByTask({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const record = useCitationLookup()(NEWTON_SPEED_SOURCE);
  const lead = ROWS.find((row) => row.id === LEAD)!;

  return (
    <InstrumentFigure
      figureId="newton-speed-by-task"
      className={className}
      kicker="Same tasks, two physics engines"
      heading="Newton’s speed gain over PhysX depends on the task"
      stage={
        <FigureStage>
          <p className="m-0 font-sans text-sm text-text-dim">
            Each dot is one task, trained on the same graphics card with either engine. Newton used its MuJoCo Warp solver.
          </p>
          <PlotStage
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            aria-label="Training speed in Newton against PhysX for 31 Isaac Lab tasks"
            aria-describedby={descriptionId}
            data-testid="newton-speed-by-task-stage"
            style={{ marginInline: 0 }}
          >
            <ChartAxes
              plot={PLOT}
              x={(value) => f(x(value))}
              y={(value) => value}
              xTicks={TICKS}
              xLabel="times as fast as PhysX in Isaac Sim"
              grid={false}
              yAxis={false}
            />
            <g data-testid="same-speed">
              <LineTrace
                role="reference"
                points={[
                  [f(x(1)), PLOT.top - CHART_STROKE.tickLength],
                  [f(x(1)), PLOT.bottom],
                ]}
              />
              <DirectLabel x={f(x(1) + 8)} y={PLOT.top - 6} role="reference">
                same speed
              </DirectLabel>
            </g>
            {ROWS.map((row) => (
              <g key={row.id} data-testid={`speed-row-${row.id}`} data-series={row.id}>
                <text
                  data-chart-label=""
                  data-series-label-for={row.id}
                  x={0}
                  y={row.y}
                  dy="0.35em"
                  fontSize={CHART_TYPE.labelPx}
                  fill={CHART_STRUCTURE.label}
                >
                  {row.label}
                </text>
                {row.dots.map(({ task, cx, dy }) => (
                  <g key={task.id} data-task={task.id}>
                    <PointMarker x={f(cx)} y={f(row.y + dy)} role={row.id === LEAD ? 'highlight' : 'measurement'} />
                  </g>
                ))}
              </g>
            ))}
            <StageAnnotation
              x={f(lead.dots[0].cx - 12)}
              y={lead.y + 4}
              anchor="end"
              lines={['Almost four times as fast']}
              seriesFor={LEAD}
            />
          </PlotStage>
        </FigureStage>
      }
      caption="Two robot hands passing a cube gained almost nothing. A robot arm with a hand gained the most."
      method={
        <>
          <div>
            NVIDIA measured these speeds and ships them with Isaac Lab 3.1. Each task ran once per engine, with{' '}
            {perSecond(NEWTON_SPEED_ENVIRONMENTS)} copies on one RTX PRO 6000 Blackwell Server Edition.
            Each speed is the average of 10 training steps. NVIDIA’s file marks 29 of the 31 Newton runs and 1 PhysX run as
            varying by more than a quarter, so small gaps mean little. The runs date from November 2026, about three weeks before the release, and used code
            with unrecorded local changes. Each engine keeps its own solver settings, and some tasks appear twice because
            Isaac Lab has two versions of them. Speed includes policy updates. It does not show which engine gives the
            better policy. Simple tests are small problems such as balancing a pole on a cart. Dots that would overlap are stacked.
          </div>
          <ChartDescription
            open
            id={descriptionId}
            form="table"
            summary="Environment steps a second while training"
            description={NEWTON_SPEED_DESCRIPTION}
            rowHeader="task"
            columns={[
              { header: 'PhysX in Isaac Sim', numeric: true },
              { header: 'Newton', numeric: true },
              { header: 'times as fast', numeric: true },
            ]}
            rows={ROWS.flatMap((row) =>
              row.dots.map(({ task }) => ({
                label: `Isaac-${task.id}`,
                values: [perSecond(task.physx), perSecond(task.newton), inTimes(speedRatio(task))],
              })),
            )}
          />
        </>
      }
      source={
        <span data-testid="newton-speed-by-task-source">
          {record ? (
            <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">
              {record.label}
            </a>
          ) : (
            NEWTON_SPEED_SOURCE
          )}
          .
        </span>
      }
    />
  );
}
