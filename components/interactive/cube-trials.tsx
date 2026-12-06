'use client';

import { useId, useState } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { CHART_STROKE, CHART_STRUCTURE, DirectLabel, roleColour } from '@/components/motion/chart';
import { FigureStage, StageStatus } from '@/components/motion/figure-frame';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure, PlotStage, PresetGroup } from '@/components/ui/instrument';
import { CUBE_RUNS, CUBE_TARGETS, DEFAULT_CUBE_TARGET, describeCubeTrials, runsReaching } from '@/lib/cube-trials';

const WIDTH = 340;
const CELL = 26;
const GAP = 6;
const LEFT = (WIDTH - (CUBE_RUNS[0].steps.length * (CELL + GAP) - GAP)) / 2;

export function CubeTrials({ className }: { className?: string }) {
  const descriptionId = useId();
  const citationFor = useCitationLookup();
  const source = citationFor('openai-rubiks-cube-2019');
  const [targetId, setTargetId] = useState<(typeof CUBE_TARGETS)[number]['id']>(DEFAULT_CUBE_TARGET.id);
  const target = CUBE_TARGETS.find(option => option.id === targetId)!;

  return (
    <InstrumentFigure
      figureId="cube-trials"
      className={className}
      kicker="Sim-trained dexterity"
      heading="How far did the hand get with each sensor setup?"
      controls={<PresetGroup label="How much of the scramble?" presets={CUBE_TARGETS} value={targetId} onChange={setTargetId} testId="cube-target" />}
      stage={
        <FigureStage footer={
          <StageStatus role="status" aria-atomic="true">
            Each filled square marks a run that reached at least {target.steps} steps.
            <span className="sr-only"> {describeCubeTrials(target.steps)}</span>
          </StageStatus>
        }>
          <PlotStage
            viewBox={`0 0 ${WIDTH} 140`}
            aria-label="Ten physical trials per row, ordered by steps completed"
            aria-describedby={descriptionId}
            data-testid="cube-stage"
          >
            <g data-series="trials">
              {CUBE_RUNS.map((run, row) => {
                const top = 30 + row * 69;
                return (
                  <g key={run.label} data-cube-setup={run.label}>
                    <DirectLabel x={LEFT} y={top - 9} seriesFor="trials">{run.label}</DirectLabel>
                    <DirectLabel x={WIDTH - LEFT} y={top - 9} anchor="end">
                      {runsReaching(run.steps, target.steps)} of {run.steps.length}
                    </DirectLabel>
                    {run.steps.map((steps, i) => (
                      <rect
                        key={i}
                        data-trial={i + 1}
                        data-reached={steps >= target.steps}
                        x={LEFT + i * (CELL + GAP)}
                        y={top}
                        width={CELL}
                        height={CELL}
                        fill={steps >= target.steps ? roleColour('highlight') : 'none'}
                        stroke={steps >= target.steps ? roleColour('highlight') : CHART_STRUCTURE.axes}
                        strokeWidth={CHART_STROKE.structure}
                      />
                    ))}
                  </g>
                );
              })}
            </g>
          </PlotStage>
        </FigureStage>
      }
      caption="Cameras tracked the cube in both setups. The first also read the face angles from sensors inside the cube."
      method={
        <>
          <div>
            The hand started with a solved cube. To reach the fixed scramble, it had to rotate faces 26 times
            and flip the cube 17 times. The researchers counted 22 steps as halfway and 43 as a full sequence.
            After 43 they reversed the moves, up to a limit of 50. Each row ranks the ten runs by steps completed.
          </div>
          <ChartDescription
            id={descriptionId}
            form="table"
            open
            summary="Physical trials at both thresholds"
            description={describeCubeTrials(target.steps)}
            rowHeader="Sensor setup"
            columns={CUBE_TARGETS.map(option => ({ header: `At least ${option.steps} steps`, numeric: true }))}
            rows={CUBE_RUNS.map(run => ({
              label: run.label, values: CUBE_TARGETS.map(option => `${runsReaching(run.steps, option.steps)} of ${run.steps.length}`),
            }))}
          />
        </>
      }
      source={
        <span data-testid="cube-source">
          {source ? (
            <a data-brand-control-id="control:link-focus" href={source.url} target="_blank" rel="noopener" className="underline-offset-2">
              {source.label}
            </a>
          ) : 'OpenAI'} (tables 6 and 21).
        </span>
      }
    />
  );
}
