/**
 * Simulated against physical success for the ten tasks of one policy,
 * PeaceVLA, an entry to the RoboSynChallenge 2026 final.
 *
 * - Simulated: the per-task results behind "68.4% (684 of 1,000 episodes)"
 *   (arXiv 2612.27965), 100 a task. The paper's authors ran them with the
 *   organizers' evaluation code and seeds, on their own machine.
 * - Robot: the per-task results behind "54 of 200 trials (27.0%)" in the same
 *   paper, 20 a task. The organizers ran them, and their final leaderboard
 *   gives the same count for every task.
 * - Best finalist: the highest result on each task among the 19 finalists,
 *   printed in the paper and on the leaderboard.
 *
 * The averages of the two plotted columns are the paper's own 68.4% and
 * 27.0%, which the component test checks.
 */

export interface TaskSuccess {
  id: string;
  /** The task as the contest names it. */
  task: string;
  /** The short name drawn beside the dot. */
  label: string;
  /** Percent of 100 simulated trials. */
  simulated: number;
  /** Percent of 20 trials on the robot. */
  robot: number;
  /** Percent of 20 robot trials for the best of the 19 finalists. */
  bestFinalist: number;
}

/** Largest loss from simulation to robot first. */
export const TASK_SUCCESS: readonly TaskSuccess[] = [
  { id: 'water-pouring', task: 'Water pouring', label: 'Water pouring', simulated: 94, robot: 0, bestFinalist: 75 },
  { id: 'mixer-operating', task: 'Mixer operating', label: 'Mixer operating', simulated: 94, robot: 10, bestFinalist: 75 },
  { id: 'click-bell', task: 'Click bell', label: 'Click bell', simulated: 89, robot: 35, bestFinalist: 100 },
  { id: 'manipulate-pipette', task: 'Manipulate pipette', label: 'Pipette', simulated: 66, robot: 15, bestFinalist: 75 },
  { id: 'handle-basket', task: 'Handle basket', label: 'Handle basket', simulated: 94, robot: 45, bestFinalist: 100 },
  { id: 'items-handover', task: 'Items handover', label: 'Handover', simulated: 52, robot: 5, bestFinalist: 100 },
  { id: 'item-assembly', task: 'Item assembly', label: 'Assembly', simulated: 33, robot: 0, bestFinalist: 30 },
  { id: 'table-rearrangement', task: 'Table rearrangement', label: 'Rearrangement', simulated: 76, robot: 65, bestFinalist: 100 },
  { id: 'drawer', task: 'Drawer open and place', label: 'Drawer', simulated: 81, robot: 85, bestFinalist: 85 },
  { id: 'sample-loading', task: 'Sample loading', label: 'Sample loading', simulated: 5, robot: 10, bestFinalist: 75 },
];

export const SIMULATED_TRIALS = 100;
export const ROBOT_TRIALS = 20;
export const FINALISTS = 19;

/**
 * Handle basket for an earlier version of the model, in percent of 100
 * simulated trials, by whose machine ran them. "They differ on handle basket,
 * with 11 against 90 successes"; the other nine tasks "agree within seven
 * episodes".
 */
export const BASKET_BY_MACHINE = { organizers: 11, authors: 90 } as const;

/** The simulated score three tasks share, which the figure picks out. */
export const TIED_SCORE = 94;

/** The paper, then the organizers' leaderboard. */
export const SIMULATED_AGAINST_PHYSICAL_SOURCES = ['peacevla-2026', 'robosynchallenge-leaderboard-2026'] as const;

export const SIMULATED_AGAINST_PHYSICAL_DESCRIPTION =
  'Three tasks succeeded in 94% of simulated trials. On the robot, handle basket reached 45%, mixer operating 10% and water pouring 0%. Eight of the ten tasks did worse on the robot than in simulation. Drawer open and place, at 81% and 85%, and sample loading, at 5% and 10%, did slightly better.';
