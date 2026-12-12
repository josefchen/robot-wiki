'use client';

import { useId } from 'react';
import { FigureStage } from '@/components/motion/figure-frame';
import { roleColour } from '@/components/motion/chart';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure } from '@/components/ui/instrument';
import { EXPO_DESCRIPTION, EXPO_RESULTS_URL, EXPO_RUNS, EXPO_TASKS, EXPO_TRIALS } from '@/lib/expo-ft-results';

const budgetRuns = EXPO_RUNS.filter(run => run.id === 'hil-serl' || run.id === 'hil-more' || run.id === 'expo-ft');
const budgetTasks = [1, 2] as const;

export function ExpoFtResults({ className }: { className?: string }) {
  const descriptionId = useId();
  return (
    <InstrumentFigure
      figureId="expo-ft-results"
      className={className}
      heading="What changed when HIL-SERL got more practice?"
      stage={
        <FigureStage>
          <table aria-describedby={descriptionId} data-expo-budgets="" data-ui=""
            className="w-full table-fixed border-collapse text-left font-sans text-base text-text">
            <caption className="pb-3 text-left font-semibold">Successes in {EXPO_TRIALS} robot trials</caption>
            <thead>
              <tr className="border-b border-border align-bottom">
                <th scope="col" className="w-[42%] pb-2 pr-2 font-medium">Training run</th>
                {budgetTasks.map(i => <th key={i} scope="col" className="px-2 pb-2 font-medium">{EXPO_TASKS[i]}</th>)}
              </tr>
            </thead>
            <tbody>
              {budgetRuns.map(run => (
                <tr key={run.id} data-series={run.id} className="align-middle">
                  <th scope="row" data-series-label-for={run.id} className="py-3 pr-2 font-medium">{run.label}</th>
                  {budgetTasks.map(i => (
                    <td key={i} className="px-2 py-2 tabular-nums">
                      {run.counts[i]}
                      <span aria-hidden="true" data-chart-mark="bar" data-chart-role="measurement" className="mt-1 block h-1.5"
                        style={{ width: `${100 * run.counts[i] / EXPO_TRIALS}%`, backgroundColor: roleColour('measurement') }} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </FigureStage>
      }
      caption="EXPO-FT also finished all 30 egg flips and all 30 flower insertions. The paper reports extra HIL-SERL training only for cube picking and pool shots."
      method={
        <div className="@container space-y-2 [&:not(:has(details[open]))>p:first-child]:hidden">
          <p className="font-sans text-sm text-text-dim @min-[36rem]:hidden">Scroll across the table to see all six training runs.</p>
          <ChartDescription
            id={descriptionId} open form="table" summary="Per-task successes out of 30" rowHeader="Task"
            columns={EXPO_RUNS.map(run => ({ header: run.label, numeric: true }))}
            rows={EXPO_TASKS.map((label, i) => ({
              label,
              values: EXPO_RUNS.map(run => run.counts[i] === null ? 'Unreported' : `${run.counts[i]}/${EXPO_TRIALS}`),
            }))}
            description={EXPO_DESCRIPTION}
          />
          <p>SFT copies demonstrations. HG-DAgger copies human corrections. DSRL learns which starting noise helps a pretrained policy.
            HIL-SERL learns from robot attempts and human corrections. EXPO-FT learns small edits to a pretrained policy’s actions.</p>
        </div>
      }
      source={<a href={EXPO_RESULTS_URL} data-brand-control-id="control:link-focus">Dong and colleagues, physical trials in table 1</a>}
    />
  );
}
