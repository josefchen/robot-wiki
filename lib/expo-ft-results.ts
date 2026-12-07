export const EXPO_RESULTS_URL = 'https://arxiv.org/html/2605.25477v2#S5.T1';
export const EXPO_TRIALS = 30;
export const EXPO_TASKS = ['Egg Flip', 'Cube Pick', 'Pool Shot', 'Flower Insertion'] as const;

// A missing count means the authors did not report that training run for the task.
export const EXPO_RUNS = [
  { id: 'sft', label: 'SFT on π0.5', paperLabel: 'SFT', counts: [16, 22, 23, 14] },
  { id: 'hg-dagger', label: 'HG-DAgger', paperLabel: 'HG-DAgger', counts: [18, 26, 14, 24] },
  { id: 'dsrl', label: 'DSRL', paperLabel: 'DSRL', counts: [15, 24, 25, 12] },
  { id: 'hil-serl', label: 'HIL-SERL', paperLabel: 'HIL-SERL', counts: [13, 0, 1, 8] },
  { id: 'hil-more', label: 'HIL-SERL with more data', paperLabel: 'HIL-SERL (M)', counts: [null, 27, 13, null] },
  { id: 'expo-ft', label: 'EXPO-FT', paperLabel: 'EXPO-FT', counts: [30, 30, 30, 30] },
] as const;

export const EXPO_DESCRIPTION = 'Each run had 30 physical trials per task. With more training data, HIL-SERL went from 0 to 27 successes on cube picking and from 1 to 13 on pool shots. EXPO-FT finished all 30 trials on each of the four shared tasks. The paper gives longer HIL-SERL runs for just the cube and pool tasks.';
