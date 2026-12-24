'use client';

import { useId, useState } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure, PlotStage, PresetGroup } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import { Bar, CHART_STROKE, CHART_STRUCTURE, CHART_TYPE, CHART_VIEW_WIDTH, DirectLabel, linearScale } from '@/components/motion/chart';
import { PLAN_TIMES, PLAN_TIMES_DESCRIPTION, PLAN_VIEW_SOURCE, seconds, type PlanView } from '@/lib/policy-plan-times';

/**
 * PolicyPlanTimes: measured time to compute one plan, in two like-for-like
 * views on one ruler. π0.5 is in both, so it takes the accent; its two Thor
 * times differ because two groups measured it.
 */

const WIDTH = CHART_VIEW_WIDTH;
const PLOT = { left: 2, right: 300 } as const;
const TICKS = [0, 500, 1000, 1500] as const;
const PITCH = 40;
const TOP = 4;
const sx = linearScale([0, 1500], [PLOT.left, PLOT.right]);
const f = (v: number) => Number(v.toFixed(2));

const VIEWS: Record<PlanView, { title: string; caption: string }> = {
  policies: {
    title: 'Six policies on the same Jetson Thor board.',
    caption: 'On one board, the slowest of these six policies took thirteen times as long as the fastest.',
  },
  computers: {
    title: 'The π0.5 policy on three computers.',
    caption: 'The same policy took nineteen times as long on the older robot board as on a desktop card.',
  },
};

export function PolicyPlanTimes({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();
  const [view, setView] = useState<PlanView>('policies');
  const rows = PLAN_TIMES[view];
  const axisY = TOP + rows.length * PITCH + 6;

  return (
    <InstrumentFigure
      figureId="policy-plan-times"
      className={className}
      kicker="Measured planning time"
      heading="Policy and computer both set the wait for a plan"
      controls={
        <PresetGroup
          label="Compare"
          presets={[{ id: 'policies', label: 'Policies' }, { id: 'computers', label: 'Computers' }]}
          value={view}
          onChange={setView}
          testId="plan-view"
        />
      }
      stage={
        <FigureStage>
          <div className="mb-3 font-sans text-sm text-text-dim max-sm:px-3">{VIEWS[view].title}</div>
          <PlotStage viewBox={`0 0 ${WIDTH} ${axisY + 38}`} aria-label={`Seconds to compute one plan. ${VIEWS[view].title}`} aria-describedby={descriptionId}>
            <g stroke={CHART_STRUCTURE.grid} strokeWidth={CHART_STROKE.structure}>
              {TICKS.slice(1).map((t) => <line key={t} x1={f(sx(t))} x2={f(sx(t))} y1={TOP} y2={axisY} />)}
            </g>
            <g data-chart-axes="" stroke={CHART_STRUCTURE.axes} strokeWidth={CHART_STROKE.structure}>
              <line x1={PLOT.left} x2={PLOT.right} y1={axisY} y2={axisY} />
              <line x1={PLOT.left} x2={PLOT.left} y1={TOP} y2={axisY} />
            </g>
            {rows.map((row, i) => {
              const top = TOP + i * PITCH;
              const lead = view === 'computers' ? row.id === 'thor' : row.id === 'pi05';
              const end = f(sx(row.ms));
              return (
                <g key={row.id} data-testid={`plan-time-${row.id}`} data-series={row.id} data-ms={row.ms}>
                  <DirectLabel x={PLOT.left + 6} y={top + 14} seriesFor={row.id}>
                    <tspan fontWeight={lead ? 700 : 600}>{row.label}</tspan>
                  </DirectLabel>
                  <Bar x={PLOT.left} y={top + 21} width={f(end - PLOT.left)} height={12} role={lead ? 'highlight' : 'measurement'} />
                  <text data-scene-readout="" x={f(end + 6)} y={top + 31} fontSize={CHART_TYPE.readoutPx} fontWeight={lead ? 700 : 400} fill={CHART_STRUCTURE.label}>
                    {seconds(row.ms)}
                  </text>
                </g>
              );
            })}
            {TICKS.map((t) => (
              <text key={t} data-scene-tick="" x={f(sx(t))} y={axisY + 16} textAnchor={t === 0 ? 'start' : 'middle'} fontSize={CHART_TYPE.tickPx} fill={CHART_STRUCTURE.labelSecondary}>
                {t === 0 ? '0' : (t / 1000).toFixed(1)}
              </text>
            ))}
            <text data-scene-axis="" x={PLOT.right} y={axisY + 33} textAnchor="end" fontSize={CHART_TYPE.axisPx} fill={CHART_STRUCTURE.labelSecondary}>
              seconds to compute one plan
            </text>
          </PlotStage>
        </FigureStage>
      }
      caption={VIEWS[view].caption}
      method={
        <>
          <div>
            Policies: VLA-HWBench, table 7, median time from camera image to actions in standard PyTorch, six of its 19
            configurations. Each policy ran at its authors&rsquo; own settings, so camera counts and plan lengths differ. Computers: EagleVLA,
            π0.5 before that team&rsquo;s changes, with the Orin limited to 50 watts. The two groups&rsquo; times for π0.5 on Thor, 0.41 and
            0.46 seconds, come from different set-ups. Faster software shortens all of these times.
          </div>
          <ChartDescription
            id={descriptionId}
            form="table"
            summary="Measured seconds per plan"
            description={PLAN_TIMES_DESCRIPTION}
            rowHeader="policy or computer"
            columns={[{ header: 'seconds per plan', numeric: true }]}
            rows={[...PLAN_TIMES.policies.map((r) => ({ label: `${r.label} on Jetson Thor, VLA-HWBench`, values: [seconds(r.ms)] })), ...PLAN_TIMES.computers.map((r) => ({ label: `π0.5 on ${r.label.split(',')[0]}, EagleVLA`, values: [seconds(r.ms)] }))]}
          />
        </>
      }
      source={
        <span data-testid="policy-plan-times-source">
          {(['policies', 'computers'] as const).map((v, i) => {
            const record = citationFor(PLAN_VIEW_SOURCE[v]);
            return (
              <span key={v}>
                {i > 0 ? ', ' : null}
                {record ? <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">{record.label}</a> : PLAN_VIEW_SOURCE[v]}
              </span>
            );
          })}
          .
        </span>
      }
    />
  );
}
