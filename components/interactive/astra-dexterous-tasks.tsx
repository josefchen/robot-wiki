'use client';

import { useId, type CSSProperties } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure, PlotStage } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import { MOTION_STAGE } from '@/lib/motion-tokens';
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
import {
  ASTRA_TASKS,
  ASTRA_TASKS_DESCRIPTION,
  ASTRA_TASKS_SOURCE,
  ASTRA_TOTALS,
  GAINED,
  LOST,
  NEVER_FINISHED,
  TIED,
  TRIES_PER_TASK,
  type AstraTask,
} from '@/lib/astra-dexterous-tasks';

/**
 * AstraDexterousTasks: attempts finished out of ten by two GPT Astra
 * versions on each WEDex task that either one finished. An open ring is the
 * older version and a filled dot the newer one; a line joins the pair. The
 * tasks that went backward take the accent. The chart is static: no
 * controls, no state, no motion.
 */

const WIDTH = CHART_VIEW_WIDTH;
/** The task names sit left of the scale; its right end leaves room for a ring. */
const SCALE = { left: 170, right: 330 } as const;
const TICKS = [0, 5, 10] as const;
const PITCH = 19;
/** The two version names above the first row. */
const KEY_BASELINE = 10;
const FIRST_ROW = 28;
/** The accent line above the tasks that went backward, and the room it takes. */
const NOTE_ROOM = 26;
const RING_RADIUS = CHART_STROKE.markerRadius + 2.5;
/** Twenty-four rows fit one laptop screen when the drawing grows by a quarter at most. */
const STAGE_STYLE = { marginInline: 0, ['--motion-stage-max-scale' as string]: 1.25 } as CSSProperties;

const ROWS = [...GAINED, ...TIED, ...LOST];
const AHEAD = GAINED.length + TIED.length;
const rowY = (i: number) => FIRST_ROW + i * PITCH + (i >= AHEAD ? NOTE_ROOM : 0);
const NOTE_BASELINE = rowY(AHEAD) - 17;
const AXIS_Y = rowY(ROWS.length - 1) + 14;
const HEIGHT = AXIS_Y + 22;

const sx = linearScale([0, TRIES_PER_TASK], [SCALE.left, SCALE.right]);
const f = (v: number) => Number(v.toFixed(2));

function TaskRow({ task, y, back }: { task: AstraTask; y: number; back: boolean }) {
  const role = back ? 'highlight' : 'measurement';
  const [from, to] = [f(sx(task.older)), f(sx(task.newer))];
  // The joining line stops at the ring, so the ring stays open.
  const start = from + Math.sign(to - from) * RING_RADIUS;
  return (
    <g data-testid={`astra-task-${task.id}`} data-series={task.id} data-older={task.older} data-newer={task.newer}>
      {/* The type keeps its size while the drawing stretches, so the name is centered on its row in ems. */}
      <text data-chart-label="" data-series-label-for={task.id} x={0} y={y} dy="0.35em" fontSize={CHART_TYPE.labelPx} fill={CHART_STRUCTURE.label}>
        {task.label}
      </text>
      <line x1={SCALE.left} x2={SCALE.right} y1={y} y2={y} stroke={CHART_STRUCTURE.grid} strokeOpacity={CHART_STRUCTURE.gridOpacity} strokeWidth={CHART_STROKE.structure} />
      {from !== to && (
        <line data-chart-mark="change" data-chart-role={role} x1={f(start)} x2={to} y1={y} y2={y} stroke={roleColour(role)} strokeWidth={CHART_STROKE.reference} />
      )}
      <circle data-chart-mark="ring" data-chart-role="reference" cx={from} cy={y} r={RING_RADIUS} fill={MOTION_STAGE.background} stroke={roleColour('reference')} strokeWidth={CHART_STROKE.reference} />
      <PointMarker x={to} y={y} role={role} />
    </g>
  );
}

export function AstraDexterousTasks({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();
  const record = citationFor(ASTRA_TASKS_SOURCE);
  const [first] = ROWS;

  return (
    <InstrumentFigure
      figureId="astra-dexterous-tasks"
      className={className}
      kicker="Two versions, one robot"
      heading="Astra 6.3 gained on 16 tasks and lost on five"
      stage={
        <FigureStage>
          <div className="mb-3 font-sans text-sm text-text-dim">Attempts finished out of ten, on each task</div>
          <PlotStage
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            aria-label="Attempts finished on each WEDex task by GPT-6.2 Astra and GPT-6.3 Astra"
            aria-describedby={descriptionId}
            data-testid="astra-dexterous-tasks-stage"
            style={STAGE_STYLE}
          >
            <DirectLabel x={f(sx(first.older))} y={KEY_BASELINE} anchor="middle">GPT-6.2</DirectLabel>
            <DirectLabel x={f(sx(first.newer))} y={KEY_BASELINE} anchor="middle">GPT-6.3</DirectLabel>
            {ROWS.map((task, i) => (
              <TaskRow key={task.id} task={task} y={rowY(i)} back={i >= AHEAD} />
            ))}
            <StageAnnotation x={0} y={NOTE_BASELINE} lines={['The newer version finished fewer']} seriesFor={LOST.map((task) => task.id).join(' ')} />
            <g data-chart-axes="" stroke={CHART_STRUCTURE.axes} strokeWidth={CHART_STROKE.structure}>
              <line x1={SCALE.left} x2={SCALE.right} y1={AXIS_Y} y2={AXIS_Y} />
              {TICKS.map((t) => (
                <line key={t} x1={f(sx(t))} x2={f(sx(t))} y1={AXIS_Y} y2={AXIS_Y + CHART_STROKE.tickLength} />
              ))}
            </g>
            {TICKS.map((t) => (
              <text key={t} data-scene-tick="" x={f(sx(t))} y={AXIS_Y + 18} textAnchor="middle" fontSize={CHART_TYPE.tickPx} fill={CHART_STRUCTURE.labelSecondary}>
                {t}
              </text>
            ))}
          </PlotStage>
        </FigureStage>
      }
      caption="Ten tries per task cannot settle any single row, the paper warns, and neither version finished the nine tasks left out here."
      method={
        <>
          <div>
            WorldEngine ran both versions on one physical robot with two arms and two five-fingered hands. Both used the same 15 tools, high
            reasoning effort and a limit of 40 minutes, and a person judged each attempt. Over all {ASTRA_TASKS.length} tasks GPT-6.3 Astra finished{' '}
            {ASTRA_TOTALS.newer} of {ASTRA_TOTALS.tries} attempts and GPT-6.2 Astra {ASTRA_TOTALS.older}. The paper’s own test puts that gap within
            what chance could produce. The absent ball was missing on purpose, so finishing that task meant giving up. The rows are ordered here by
            the change between versions.
          </div>
          <ChartDescription
            open
            id={descriptionId}
            form="table"
            summary="Attempts finished on every task"
            description={ASTRA_TASKS_DESCRIPTION}
            rowHeader="task"
            columns={[{ header: 'GPT-6.2 Astra, of 10', numeric: true }, { header: 'GPT-6.3 Astra, of 10', numeric: true }]}
            rows={[...ROWS, ...NEVER_FINISHED].map((task) => ({ label: task.label, values: [String(task.older), String(task.newer)] }))}
          />
        </>
      }
      source={
        <span data-testid="astra-dexterous-tasks-source">
          WEDex,{' '}
          {record ? (
            <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">
              {record.label}
            </a>
          ) : (
            ASTRA_TASKS_SOURCE
          )}
          .
        </span>
      }
    />
  );
}
