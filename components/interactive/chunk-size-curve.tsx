'use client';

import { useId } from 'react';
import { FigureStage } from '@/components/motion/figure-frame';
import { BAR_PLOT_WIDTH, BarCell } from '@/components/motion/chart';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure } from '@/components/ui/instrument';
import { ACT_CHUNK_DESCRIPTION, ACT_CHUNK_FIGURE_URL, ACT_CHUNK_RUNS, decisionsPerEpisode } from '@/lib/chunk-size';

/**
 * ChunkSizeCurve: ACT's five tested chunk lengths, with how long the robot
 * runs each one before it looks again. The lengths were run on a robot
 * clock of 50 moves a second (DT = 0.02 in the authors' code), in episodes
 * of 400 moves.
 */
const MOVES_PER_SECOND = 50;
const EPISODE_MOVES = 400;

/** How long a chunk plays, in words. */
export function chunkDuration(moves: number): string {
  const seconds = moves / MOVES_PER_SECOND;
  return `${seconds} ${seconds <= 1 ? 'second' : 'seconds'}`;
}

export function ChunkSizeCurve({ className }: { className?: string }) {
  const descriptionId = useId() + '-evidence';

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
                <th scope="col" className="w-[9rem] pb-1 pr-3 font-normal">Moves per chunk, and how long they last</th>
                <th scope="col" className="pb-1 align-bottom font-normal">Mean success</th>
              </tr>
            </thead>
            <tbody>
              {ACT_CHUNK_RUNS.map(({ moves, percent, fromPlot }) => (
                <tr key={moves} data-series={'act-' + moves}>
                  <th scope="row" data-series-label-for={'act-' + moves} className="py-1 pr-3 font-normal tabular-nums">
                    {moves} <span className="text-text-dim">({chunkDuration(moves)})</span>
                  </th>
                  <td className="py-1.5"><BarCell words percent={percent} value={<>{fromPlot ? 'About ' : ''}{percent}%</>} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3! font-sans text-sm text-muted">The researchers trained a separate policy for each row.</p>
        </FigureStage>
      }
      caption="Success peaked at 100 moves. The robot played each chunk to its end before looking again, so longer chunks also meant longer blind stretches."
      method={
        <>
          <p>For cube transfer and peg insertion, Zhao and colleagues trained with human and scripted demonstrations.
            Each percentage averages those four settings. The paper gives two rates in the text. The other three are
            read from the blue line in figure 9a and rounded to the nearest percentage point. The simulated robot plays
            50 moves a second.</p>
          <ChartDescription id={descriptionId} form="table" open
            description={ACT_CHUNK_DESCRIPTION}
            summary={'Policy calls in a ' + EPISODE_MOVES + '-move task'}
            rowHeader="Moves per chunk" columns={[{ header: 'Calls', numeric: true }]}
            rows={ACT_CHUNK_RUNS.map(run => ({
              label: String(run.moves), values: [String(decisionsPerEpisode(EPISODE_MOVES, run.moves))],
            }))} />
        </>
      }
      source={<a href={ACT_CHUNK_FIGURE_URL}>Zhao and colleagues, figure 9a</a>}
    />
  );
}
