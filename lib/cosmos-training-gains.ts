/**
 * Data for the CosmosTrainingGains figure: success on a physical robot for
 * the same kind of policy trained without and with video that a Cosmos
 * Transfer model redrew. Five comparisons from four sources. Each pair
 * shares a robot and a test; the pairs do not share them with each other.
 *
 * - NVIDIA arm: arXiv 2511.00062, table 13, 30 runs a policy over ten scenes.
 *   The policy "without" used standard image augmentation, the stronger of
 *   the paper's two baselines; with no augmentation at all it was 1 of 30.
 * - NVIDIA mobile robot: the Cosmos Cookbook's X-Mobility recipe, percent
 *   only, with no count of runs.
 * - Idealworks: arXiv 2610.28432, table 4. The paper averages four scenarios
 *   of about 30 runs each and credits Cosmos data with 8.8 points.
 * - Shanghai AI Laboratory: arXiv 2601.05241, table 3, ten runs a setting.
 */
export interface TrainingGain {
  id: string;
  /** Who ran the robots. */
  tester: string;
  /** The robot and test, as drawn. */
  test: string;
  /** Runs per policy, in words. */
  runs: string;
  /** Percent success without Cosmos video in the training data. */
  without: number;
  /** Percent success with it. */
  withCosmos: number;
}

const percentOf = (successes: number, runs: number) => (100 * successes) / runs;
const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** Success on the physical iw.hub in scenarios S1 to S4. */
export const IDEALWORKS_SCENARIOS = {
  without: [100, 96.8, 54.8, 80],
  withCosmos: [100, 100, 83.3, 83.3],
} as const;

export const COSMOS_TRAINING_GAINS: readonly TrainingGain[] = [
  {
    id: 'nvidia-arm',
    tester: 'NVIDIA',
    test: 'two-armed robot in ten scenes',
    runs: '30',
    without: percentOf(5, 30),
    withCosmos: percentOf(24, 30),
  },
  {
    id: 'nvidia-mobile',
    tester: 'NVIDIA',
    test: 'mobile robot avoiding obstacles',
    runs: 'not disclosed',
    without: 54,
    withCosmos: 91,
  },
  {
    id: 'shanghai-clutter',
    tester: 'Shanghai AI Laboratory',
    test: 'arm, cluttered table',
    runs: '10',
    without: percentOf(0, 10),
    withCosmos: percentOf(3, 10),
  },
  {
    id: 'idealworks',
    tester: 'Idealworks with NVIDIA',
    test: 'warehouse robot',
    runs: 'about 120',
    without: mean(IDEALWORKS_SCENARIOS.without),
    withCosmos: mean(IDEALWORKS_SCENARIOS.withCosmos),
  },
  {
    id: 'shanghai-clear',
    tester: 'Shanghai AI Laboratory',
    test: 'arm, clear table',
    runs: '10',
    without: percentOf(7, 10),
    withCosmos: percentOf(3, 10),
  },
];

/** Points of success gained, or lost when negative. */
export const pointsGained = (row: TrainingGain) => row.withCosmos - row.without;

export const percent = (value: number) => `${Math.round(value)}%`;

export function gainOf(id: string): TrainingGain {
  const row = COSMOS_TRAINING_GAINS.find((r) => r.id === id);
  if (!row) throw new Error(`cosmos-training-gains: no row "${id}"`);
  return row;
}

export const COSMOS_TRAINING_GAINS_SOURCES = [
  'cosmos-predict2-5-2025',
  'cosmos-navigation-recipe-2025',
  'idealworks-cosmos-navigation-2026',
  'robovip-2026',
] as const;

const change = (id: string) => `${percent(gainOf(id).without)} to ${percent(gainOf(id).withCosmos)}`;

export const COSMOS_TRAINING_GAINS_DESCRIPTION =
  'Success on physical robots before and after Cosmos video joined the training data, in five tests. In NVIDIA’s own tests ' +
  `a two-armed robot rose from ${change('nvidia-arm')} and a mobile robot from ${change('nvidia-mobile')}. ` +
  `A warehouse robot tested by Idealworks with NVIDIA rose from ${change('idealworks')}. ` +
  `At Shanghai AI Laboratory an arm rose from ${change('shanghai-clutter')} on a cluttered table and fell from ` +
  `${change('shanghai-clear')} on a clear one.`;
