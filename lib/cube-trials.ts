// Table 21 of OpenAI et al. (2019). The authors sorted each set of physical runs
// by completed rotations and flips; neither row records the order of attempts.
export const CUBE_RUNS = [
  { label: 'Cube sensors and cameras', steps: [50, 50, 42, 24, 22, 22, 21, 19, 13, 5] },
  { label: 'Cameras alone', steps: [31, 25, 21, 18, 17, 4, 3, 3, 3, 3] },
] as const;

export const CUBE_TARGETS = [
  { id: 'half', label: 'Half sequence', steps: 22 },
  { id: 'full', label: 'Full sequence', steps: 43 },
] as const;
export const DEFAULT_CUBE_TARGET = CUBE_TARGETS[1];

export function runsReaching(steps: readonly number[], threshold: number) {
  return steps.filter(completed => completed >= threshold).length;
}

export function describeCubeTrials(threshold: number) {
  const [sensor, cameras] = CUBE_RUNS;
  return `With cube sensors and cameras, ${runsReaching(sensor.steps, threshold)} of ${sensor.steps.length} trials reached at least ${threshold} steps. With cameras alone, ${runsReaching(cameras.steps, threshold)} of ${cameras.steps.length} reached that threshold.`;
}
