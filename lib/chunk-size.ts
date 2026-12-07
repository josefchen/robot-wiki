/** Figure 9a of Zhao et al., RSS 2023. Each length used separately trained policies. */
export const ACT_CHUNK_FIGURE_URL = 'https://www.roboticsproceedings.org/rss19/p016.pdf#page=11';

export const ACT_CHUNK_RUNS = [
  { moves: 1, percent: 1, fromPlot: false },
  { moves: 10, percent: 21, fromPlot: true },
  { moves: 100, percent: 44, fromPlot: false },
  { moves: 200, percent: 42, fromPlot: true },
  { moves: 400, percent: 41, fromPlot: true },
] as const;

export const ACT_CHUNK_DESCRIPTION = 'ACT was tested at five chunk lengths. Mean success in simulation rose from 1% at one move to 44% at 100 moves. At 400 moves the plotted mean was about 41%.';

export const MIN_CHUNK = 1;
export const MAX_CHUNK = 400;

export function boundedChunkSize(value: number): number {
  return Number.isNaN(value) ? MIN_CHUNK : Math.min(MAX_CHUNK, Math.max(MIN_CHUNK, Math.round(value)));
}

/** A last partial chunk still needs a policy call. */
export function decisionsPerEpisode(episodeSteps: number, chunkSize: number): number {
  const steps = Number.isFinite(episodeSteps) ? Math.max(1, Math.round(episodeSteps)) : 1;
  return Math.ceil(steps / boundedChunkSize(chunkSize));
}
