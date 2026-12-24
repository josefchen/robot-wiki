'use client';

import { useId, useState } from 'react';
import { FigureStage } from '@/components/motion/figure-frame';
import { BAR_PLOT_WIDTH, BarCell } from '@/components/motion/chart';
import { ChartDescription } from '@/components/ui/chart-description';
import { INSTRUMENT_SLIDER_CLASS, InstrumentFigure, SliderEnds } from '@/components/ui/instrument';
import { useHydrated } from '@/components/ui/use-hydrated';
import {
  ACT_CHUNK_DESCRIPTION, ACT_CHUNK_FIGURE_URL, ACT_CHUNK_RUNS, MAX_CHUNK, MIN_CHUNK,
  boundedChunkSize, decisionsPerEpisode,
} from '@/lib/chunk-size';

type ChunkSizeCurveProps = {
  defaultChunkSize?: number;
  episodeSteps?: number;
  className?: string;
};

export function ChunkSizeCurve({ defaultChunkSize = 100, episodeSteps = 400, className }: ChunkSizeCurveProps) {
  const id = useId();
  const descriptionId = id + '-evidence';
  const sliderId = id + '-moves';
  const interactive = useHydrated();
  const [moves, setMoves] = useState(() => boundedChunkSize(defaultChunkSize));
  const steps = Number.isFinite(episodeSteps) ? Math.max(1, Math.round(episodeSteps)) : 1;
  const calls = decisionsPerEpisode(steps, moves);
  const last = steps - (calls - 1) * moves;

  return (
    <InstrumentFigure
      figureId="chunk-size-curve"
      className={className}
      heading="What changed when ACT predicted more moves?"
      stage={
        <FigureStage>
          <table data-act-runs="" aria-describedby={descriptionId}
            className="w-full table-fixed border-collapse text-left font-sans text-[12px] leading-4 text-text" style={{ maxWidth: BAR_PLOT_WIDTH }}>
            <caption className="pb-3 text-left font-semibold">Two simulated tasks, five chunk lengths</caption>
            <thead>
              <tr className="text-text-dim">
                <th scope="col" className="w-[7.5rem] pb-1 pr-3 font-normal">Moves per chunk</th>
                <th scope="col" className="pb-1 font-normal">Mean success</th>
              </tr>
            </thead>
            <tbody>
              {ACT_CHUNK_RUNS.map(({ moves: length, percent, fromPlot }) => (
                <tr key={length} data-series={'act-' + length}>
                  <th scope="row" data-series-label-for={'act-' + length}
                    className="py-1 pr-3 font-normal tabular-nums">{length}</th>
                  <td className="py-1.5"><BarCell words percent={percent} value={<>{fromPlot ? 'About ' : ''}{percent}%</>} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3! font-sans text-sm text-muted">The researchers trained a separate policy for each row.</p>
          <div className="mt-6 space-y-2 font-sans text-base text-text">
            <p className="font-semibold">How many policy calls for {steps} moves?</p>
            {interactive && (
              <div>
                <label htmlFor={sliderId}>Moves executed per call</label>
                <input id={sliderId} type="range" min={MIN_CHUNK} max={MAX_CHUNK} step={1} value={moves}
                  data-brand-control-id="control:input" className={INSTRUMENT_SLIDER_CLASS}
                  onChange={event => setMoves(Number(event.target.value))} />
                <SliderEnds low="1 move" high={MAX_CHUNK + ' moves'} />
              </div>
            )}
            <p data-figure-readout="" aria-live="polite" aria-atomic="true" className="tabular-nums" style={{ fontSize: 'inherit' }}>
              At {moves} {moves === 1 ? 'move' : 'moves'} per call, the robot needs <strong className="whitespace-nowrap">{calls} {calls === 1 ? 'call' : 'calls'}</strong>.
              {last !== moves && <> The last call supplies {last} {last === 1 ? 'move' : 'moves'}.</>}
            </p>
          </div>
        </FigureStage>
      }
      caption="The robot executed the whole chunk before using a fresh observation."
      method={
        <>
          <p>For cube transfer and peg insertion, Zhao and colleagues trained with human and scripted demonstrations.
            Each percentage averages those four settings. The paper gives two rates in the text. The other three are
            read from the blue line in figure 9a and rounded to the nearest percentage point.</p>
          <ChartDescription id={descriptionId} form="table" open
            description={ACT_CHUNK_DESCRIPTION}
            summary={'Policy calls in a ' + steps + '-move task'}
            rowHeader="Moves per call" columns={[{ header: 'Calls', numeric: true }]}
            rows={ACT_CHUNK_RUNS.map(run => ({
              label: String(run.moves), values: [String(decisionsPerEpisode(steps, run.moves))],
            }))} />
        </>
      }
      source={<a href={ACT_CHUNK_FIGURE_URL}>Zhao and colleagues, figure 9a</a>}
    />
  );
}
