'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { roleColour } from '@/components/motion/chart';
import { FigureStage } from '@/components/motion/figure-frame';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure } from '@/components/ui/instrument';
import {
  OTHER_OUTPUT_TIMES,
  PLANNING_RESULTS_URL,
  PLANNING_ROUNDS,
  PLANNING_TRIALS,
  TIMED_PLANNERS,
  WORLD_MODEL_OUTPUT_DESCRIPTION,
} from '@/lib/world-model-figures';

const longestWait = Math.max(...TIMED_PLANNERS.map(planner => planner.seconds));

export function WorldModelOutputTimes({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();
  return (
    <InstrumentFigure
      figureId="world-model-output-times"
      className={className}
      heading="How long did each planner take to choose one move?"
      stage={
        <FigureStage>
          <p className="font-sans text-base text-text">Both planners looked one move ahead on the same RTX 4090 GPU. Each searched for {PLANNING_ROUNDS} rounds.</p>
          <div role="list" aria-label="Planning time per action" aria-describedby={descriptionId}
            data-testid="world-model-output-times-stage" className="mt-5 grid gap-5 font-sans">
            {TIMED_PLANNERS.map(planner => (
              <div role="listitem" key={planner.id} data-planner={planner.id} className="grid min-w-0 gap-1">
                <div className="flex flex-wrap justify-between gap-x-3 text-base font-semibold text-text">
                  <span>{planner.label}</span>
                  <span className="tabular-nums">{planner.seconds} seconds</span>
                </div>
                <div aria-hidden="true" data-chart-mark="bar" data-chart-role="measurement" className="my-1 h-2"
                  style={{ backgroundColor: roleColour('measurement'), width: `${100 * planner.seconds / longestWait}%` }} />
                <p className="text-sm leading-normal text-text">
                  {planner.samples} candidate moves per round
                </p>
              </div>
            ))}
          </div>
        </FigureStage>
      }
      caption="Both grasped the box in 2 of 10 trials. V-JEPA 2-AC placed the cup in 8 of 10, Cosmos in 0 of 10."
      method={
        <>
          <p>Each bar starts at zero and ends when the planner returns one action.
            The paper reports four minutes for Cosmos, or 240 seconds. The two runs used different numbers of candidate moves.</p>
          <ChartDescription
            open id={descriptionId} form="table" summary="Planning budget and physical robot results"
            description={WORLD_MODEL_OUTPUT_DESCRIPTION} rowHeader="Measurement"
            columns={TIMED_PLANNERS.map(row => ({ header: row.label, numeric: true }))}
            rows={[
              { label: 'Seconds for one action', values: TIMED_PLANNERS.map(row => row.seconds) },
              { label: 'Candidates per round', values: TIMED_PLANNERS.map(row => row.samples) },
              { label: `Box grasps in ${PLANNING_TRIALS} trials`, values: TIMED_PLANNERS.map(row => row.boxGrasps) },
              { label: `Cup placements in ${PLANNING_TRIALS} trials`, values: TIMED_PLANNERS.map(row => row.cupPlacements) },
            ]}
          />
          <div>
            <p className="font-sans text-sm font-semibold text-text">What other timing reports measured</p>
            <dl className="mt-2 grid gap-3 font-sans text-sm leading-relaxed">
              {OTHER_OUTPUT_TIMES.map(row => {
                const source = citationFor(row.citationId);
                return (
                  <div key={row.id}>
                    <dt className="font-medium text-text">{row.label}</dt>
                    <dd>{row.note}{source && <> <a data-brand-control-id="control:link-focus" href={source.url} target="_blank" rel="noopener">{source.label}</a>.</>}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </>
      }
      source={<a data-brand-control-id="control:link-focus" href={PLANNING_RESULTS_URL} target="_blank" rel="noopener">
        V-JEPA 2 physical robot results, table 3
      </a>}
    />
  );
}
