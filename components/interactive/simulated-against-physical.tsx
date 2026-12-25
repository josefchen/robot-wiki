'use client';

import { useId, type CSSProperties } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure, PlotStage } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import {
  CHART_STRUCTURE,
  CHART_TYPE,
  CHART_VIEW_WIDTH,
  ChartAxes,
  LineTrace,
  PointMarker,
  StageAnnotation,
  linearScale,
} from '@/components/motion/chart';
import {
  BASKET_BY_MACHINE,
  FINALISTS,
  ROBOT_TRIALS,
  SIMULATED_AGAINST_PHYSICAL_DESCRIPTION,
  SIMULATED_AGAINST_PHYSICAL_SOURCES,
  SIMULATED_TRIALS,
  TASK_SUCCESS,
  TIED_SCORE,
  type TaskSuccess,
} from '@/lib/simulated-against-physical';

/**
 * SimulatedAgainstPhysical: the ten contest tasks of one policy, placed by
 * success in simulation (across) and success on the robot (up). Both axes
 * share one scale, so the dashed line of equal success runs at 45 degrees
 * and a dot's drop below it is the success lost. The accent follows the one
 * simulated score that three tasks share down to three different results.
 * The chart is static: no controls, no state, no motion.
 */

const WIDTH = CHART_VIEW_WIDTH;
/** Room under the zero line, so tasks that never worked and their names sit clear of the axis. */
const FLOOR = 24;
const PLOT = { left: 40, right: 322, top: 30, bottom: 312 + FLOOR } as const;
const HEIGHT = PLOT.bottom + 44;
/** The plot is square, so it stops growing early enough to share a laptop screen with its headline. */
const STAGE_SIZE = { ['--motion-stage-max-scale' as string]: 1.4 } as CSSProperties;
const TICKS = [0, 25, 50, 75, 100] as const;
/** One scale for both axes, so a dot on the diagonal scored the same in both tests. */
const x = linearScale([0, 100], [PLOT.left, PLOT.right]);
const y = linearScale([0, 100], [PLOT.bottom - FLOOR, PLOT.top]);
const f = (value: number) => Number(value.toFixed(2));
const percent = (value: number) => `${value}%`;

const TIED = TASK_SUCCESS.filter((task) => task.simulated === TIED_SCORE);

type Placement = { dx: number; dy: number; anchor: 'start' | 'end' };
/** Names sit left of their dots, except where they would meet an axis, the diagonal or another name. */
const BESIDE: Placement = { dx: -9, dy: 0, anchor: 'end' };
const PLACEMENT: Record<string, Placement> = {
  'water-pouring': { dx: -9, dy: 11, anchor: 'end' },
  'item-assembly': { dx: -9, dy: 11, anchor: 'end' },
  'table-rearrangement': { dx: 45, dy: 18, anchor: 'end' },
  // Five points of success is less than a line of type on a phone, so these two rise clear of the name below.
  'manipulate-pipette': { dx: -9, dy: -5, anchor: 'end' },
  'sample-loading': { dx: 9, dy: -5, anchor: 'start' },
};
/** Clears the dashed line behind a name that crosses it. */
const GROUND = { stroke: 'var(--motion-stage)', strokeWidth: 4, strokeLinejoin: 'round', paintOrder: 'stroke' } as const;

function Task({ task }: { task: TaskSuccess }) {
  const tied = task.simulated === TIED_SCORE;
  const { dx, dy, anchor } = PLACEMENT[task.id] ?? BESIDE;
  const cx = f(x(task.simulated));
  const cy = f(y(task.robot));
  return (
    <g data-testid={`task-${task.id}`} data-series={task.id} data-simulated={task.simulated} data-robot={task.robot}>
      <PointMarker x={cx} y={cy} role={tied ? 'highlight' : 'measurement'} />
      <text
        data-chart-label=""
        data-series-label-for={task.id}
        x={f(cx + dx)}
        y={f(cy + dy)}
        dy="0.35em"
        textAnchor={anchor}
        fontSize={CHART_TYPE.labelPx}
        fill={tied ? CHART_STRUCTURE.label : CHART_STRUCTURE.labelSecondary}
        {...GROUND}
      >
        {tied ? `${task.label}, ${percent(task.robot)}` : task.label}
      </text>
    </g>
  );
}

export function SimulatedAgainstPhysical({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();

  return (
    <InstrumentFigure
      figureId="simulated-against-physical"
      className={className}
      kicker="One policy, ten contest tasks"
      heading="High simulated scores hid failures on the robot"
      stage={
        <FigureStage>
          <p className="m-0 font-sans text-sm text-text-dim">
            Each dot is one task. Below the dashed line, the robot did worse than the simulation.
          </p>
          <PlotStage
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            aria-label="Success in simulation against success on the robot for ten tasks"
            aria-describedby={descriptionId}
            data-testid="simulated-against-physical-stage"
            style={STAGE_SIZE}
          >
            <ChartAxes
              plot={PLOT}
              x={(value) => f(x(value))}
              y={(value) => f(y(value))}
              xTicks={TICKS}
              yTicks={TICKS}
              formatX={percent}
              formatY={percent}
              xLabel="success in simulation"
              yLabel="success on the robot"
            />
            <g data-testid="equal-success">
              <LineTrace
                role="reference"
                points={[
                  [x(0), y(0)],
                  [x(100), y(100)],
                ]}
              />
              <text
                data-chart-label=""
                data-chart-role="reference"
                x={f(x(38) - 9)}
                y={f(y(38))}
                textAnchor="end"
                fontSize={CHART_TYPE.labelPx}
                fill={CHART_STRUCTURE.labelSecondary}
              >
                equal success
              </text>
            </g>
            <StageAnnotation
              x={f(x(TIED_SCORE) - 22)}
              y={f(y(92))}
              anchor="end"
              lines={[`Three tasks scored ${percent(TIED_SCORE)} in simulation`]}
              from={[f(x(TIED_SCORE)), f(y(TIED_SCORE))]}
              target={[f(x(TIED_SCORE)), f(y(0))]}
              seriesFor={TIED.map((task) => task.id).join(' ')}
            />
            {TASK_SUCCESS.map((task) => (
              <Task key={task.id} task={task} />
            ))}
          </PlotStage>
        </FigureStage>
      }
      caption="Eight of ten tasks did worse on the robot, and their simulated scores gave little warning of which would fail."
      method={
        <>
          <div>
            Every dot is the same model, PeaceVLA, on one RoboSynChallenge 2026 task. Its authors ran {SIMULATED_TRIALS}{' '}
            simulated trials a task with the organizers&rsquo; code and seeds. The organizers then ran {ROBOT_TRIALS}{' '}
            trials a task on two-armed robots. Twenty trials give a rough figure: zero successes still fit a true rate of
            up to about 14%, at 95% confidence. The simulated scores also depend on the machine. When the organizers
            simulated an earlier version of the model, handle basket scored {percent(BASKET_BY_MACHINE.organizers)},
            against {percent(BASKET_BY_MACHINE.authors)} on the authors&rsquo; machine. The other nine tasks differed by
            at most seven trials in 100.
          </div>
          <ChartDescription
            open
            id={descriptionId}
            form="table"
            summary={`Success by task, with the best of ${FINALISTS} finalists`}
            description={SIMULATED_AGAINST_PHYSICAL_DESCRIPTION}
            rowHeader="task"
            columns={[
              { header: 'simulated', numeric: true },
              { header: 'robot', numeric: true },
              { header: 'best team, robot', numeric: true },
            ]}
            rows={TASK_SUCCESS.map((task) => ({
              label: task.task,
              values: [percent(task.simulated), percent(task.robot), percent(task.bestFinalist)],
            }))}
          />
        </>
      }
      source={
        <span data-testid="simulated-against-physical-source">
          {SIMULATED_AGAINST_PHYSICAL_SOURCES.map((id, i) => {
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
