'use client';

import { useId } from 'react';
import { FigureStage } from '@/components/motion/figure-frame';
import { BAR_PLOT_WIDTH, BarCell } from '@/components/motion/chart';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure } from '@/components/ui/instrument';
import { EXPO_DESCRIPTION, EXPO_RESULTS_URL, EXPO_RUNS, EXPO_TASKS, EXPO_TRIALS } from '@/lib/expo-ft-results';

const budgetRuns = EXPO_RUNS.filter(run => run.id === 'hil-serl' || run.id === 'hil-more' || run.id === 'expo-ft');
const budgetTasks = [1, 2] as const;
/** Room for a two-digit count after a full bar, in CSS pixels. */
const VALUE_ROOM = 24;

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
            className="w-full table-fixed border-collapse text-left font-sans text-[12px] leading-4 text-text" style={{ maxWidth: BAR_PLOT_WIDTH }}>
            <caption className="pb-3 text-left font-semibold">Successes in {EXPO_TRIALS} robot trials</caption>
            <thead>
              <tr className="align-bottom text-text-dim">
                <th scope="col" className="w-[44%] pb-1 pr-2 font-normal">Training run</th>
                {budgetTasks.map(i => <th key={i} scope="col" className="pb-1 pr-4 font-normal">{EXPO_TASKS[i]}</th>)}
              </tr>
            </thead>
            <tbody>
              {budgetRuns.map(run => (
                <tr key={run.id} data-series={run.id} className="align-middle">
                  <th scope="row" data-series-label-for={run.id} className="py-1 pr-2 font-normal">{run.label}</th>
                  {budgetTasks.map(i => (
                    <td key={i} className="py-1.5 pr-4">
                      <BarCell percent={100 * run.counts[i] / EXPO_TRIALS} value={run.counts[i]} room={VALUE_ROOM} />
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
