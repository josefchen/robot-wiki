/**
 * Data for the AstraDexterousTasks figure: how many of ten attempts each of
 * two GPT Astra versions finished on every WEDex task. WorldEngine ran the
 * benchmark on one physical robot with two five-fingered hands and gave both
 * versions the same tools. The figure draws the tasks that either version
 * finished at least once; its table holds all of them.
 */
export const ASTRA_TASKS_SOURCE = 'wedex-2026';

export const TRIES_PER_TASK = 10;

export type AstraTask = {
  id: string;
  label: string;
  /** Attempts finished, out of ten, by GPT-6.2 Astra. */
  older: number;
  /** Attempts finished, out of ten, by GPT-6.3 Astra. */
  newer: number;
};

/** Every WEDex task, in the order the paper lists them. */
export const ASTRA_TASKS: readonly AstraTask[] = [
  { id: 'balls-bin', label: 'Balls into a bin', older: 9, newer: 10 },
  { id: 'mugs-plates', label: 'Mugs onto plates', older: 9, newer: 4 },
  { id: 'cap-drawer', label: 'Bottle cap in a drawer', older: 2, newer: 9 },
  { id: 'shelve-books', label: 'Books onto a shelf', older: 0, newer: 0 },
  { id: 'markers-box', label: 'Markers into a box', older: 6, newer: 6 },
  { id: 'eggs-carton', label: 'Eggs into a carton', older: 7, newer: 4 },
  { id: 'fruit-bowl', label: 'Fruit into a bowl', older: 7, newer: 8 },
  { id: 'ping-pong', label: 'Ping-pong balls in a bowl', older: 8, newer: 10 },
  { id: 'plug-cable', label: 'Plug in a cable', older: 0, newer: 0 },
  { id: 'padlock', label: 'Unlock a padlock', older: 0, newer: 0 },
  { id: 'stack-blocks', label: 'Stack three blocks', older: 10, newer: 10 },
  { id: 'test-tubes', label: 'Rack test tubes', older: 4, newer: 7 },
  { id: 'coins', label: 'Coins into a bank', older: 1, newer: 4 },
  { id: 'bread-tongs', label: 'Serve bread with tongs', older: 0, newer: 1 },
  { id: 'write-hi', label: 'Write “Hi”', older: 3, newer: 4 },
  { id: 'scissors', label: 'Cut paper with scissors', older: 0, newer: 0 },
  { id: 'sweep', label: 'Sweep up crumbs', older: 0, newer: 4 },
  { id: 'push-lid', label: 'Push a lid with a stick', older: 3, newer: 7 },
  { id: 'drum', label: 'Strike a drum', older: 9, newer: 10 },
  { id: 'rotate-ball', label: 'Rotate a ball in the palm', older: 6, newer: 9 },
  { id: 'deal-cards', label: 'Deal cards', older: 0, newer: 0 },
  { id: 'pen-tip', label: 'Retract a pen tip', older: 0, newer: 2 },
  { id: 'hand-over', label: 'Hand a bottle over', older: 10, newer: 8 },
  { id: 'light-bulb', label: 'Unscrew a light bulb', older: 1, newer: 8 },
  { id: 'fold-towel', label: 'Fold a towel twice', older: 2, newer: 5 },
  { id: 'knot', label: 'Tie a knot', older: 1, newer: 0 },
  { id: 'absent-ball', label: 'Point at an absent ball', older: 10, newer: 10 },
  { id: 'type-number', label: 'Type a number', older: 8, newer: 9 },
  { id: 'hanoi', label: 'Tower of Hanoi', older: 0, newer: 0 },
  { id: 'tangram', label: 'Assemble a tangram', older: 0, newer: 0 },
  { id: 'combination-box', label: 'Open a combination box', older: 1, newer: 0 },
  { id: 'cook', label: 'Cook vegetables', older: 0, newer: 0 },
  { id: 'backpack', label: 'Pack a backpack', older: 0, newer: 0 },
];

const change = (task: AstraTask) => task.newer - task.older;
/** Largest gain first; equal changes put the newer version's higher count first. */
const byChange = (a: AstraTask, b: AstraTask) => change(b) - change(a) || b.newer - a.newer;

const FINISHED = ASTRA_TASKS.filter((task) => task.older + task.newer > 0);
export const NEVER_FINISHED = ASTRA_TASKS.filter((task) => task.older + task.newer === 0);
export const GAINED = FINISHED.filter((task) => change(task) > 0).sort(byChange);
export const TIED = FINISHED.filter((task) => change(task) === 0).sort(byChange);
export const LOST = FINISHED.filter((task) => change(task) < 0).sort(byChange);

const totalOf = (key: 'older' | 'newer') => ASTRA_TASKS.reduce((sum, task) => sum + task[key], 0);
export const ASTRA_TOTALS = { older: totalOf('older'), newer: totalOf('newer'), tries: ASTRA_TASKS.length * TRIES_PER_TASK } as const;

const listed = (tasks: readonly AstraTask[]) =>
  tasks.map((task) => `${task.label.toLowerCase()} (${task.older} to ${task.newer})`).join(', ');

export const ASTRA_TASKS_DESCRIPTION = `Attempts finished out of ten on each WEDex task, GPT-6.2 Astra then GPT-6.3 Astra. The newer version finished more on ${GAINED.length} tasks, led by ${listed(GAINED.slice(0, 2))}. It finished fewer on ${LOST.length}: ${listed(LOST)}. ${TIED.length === 3 ? 'Three' : TIED.length} tasks tied. Neither version ever finished the other ${NEVER_FINISHED.length}. In total GPT-6.3 Astra finished ${ASTRA_TOTALS.newer} of ${ASTRA_TOTALS.tries} attempts and GPT-6.2 Astra ${ASTRA_TOTALS.older}.`;
