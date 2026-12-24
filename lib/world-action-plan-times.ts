/**
 * Data for the WorldActionPlanTimes figure: table 5 of Zhang and colleagues'
 * robustness study (arXiv 2603.22078, version 5), the milliseconds each model
 * needs to plan one chunk of actions. The authors ran every row on the same
 * device, which the paper does not name. The table also repeats 190 ms for
 * Fast-WAM, but from its own authors' hardware, so that row is not drawn.
 *
 * The study files MOTUS under "VLA + WM", between the two families, and its
 * text counts it with the slower models because it too predicts the scene.
 */
export type PlannerFamily = 'vla' | 'wam' | 'hybrid';

export interface WorldActionPlanTime {
  id: string;
  name: string;
  family: PlannerFamily;
  /** Actions in one chunk. */
  actions: number;
  ms: number;
}

/** The legend's two families. The hybrid is named on its own mark. */
export const FAMILY_NAMES = {
  vla: 'Vision-language-action model',
  wam: 'World action model',
} as const;

const FAMILY_SHORT_NAMES: Readonly<Record<PlannerFamily, string>> = { vla: 'VLA', wam: 'WAM', hybrid: 'hybrid' };

/** LingBot-VA's denoising passes, first for the scene and then for the actions. */
export const LINGBOT_VA_PASSES = {
  robot: { scene: 3, actions: 5 },
  simulation: { scene: 25, actions: 50 },
} as const;

/** All the passes LingBot-VA runs for one plan in a setting. */
export const lingbotPasses = (setting: keyof typeof LINGBOT_VA_PASSES) =>
  LINGBOT_VA_PASSES[setting].scene + LINGBOT_VA_PASSES[setting].actions;

/** The seven timed rows, fastest first. */
export const WORLD_ACTION_PLAN_TIMES: readonly WorldActionPlanTime[] = [
  { id: 'pi05', name: 'π0.5', family: 'vla', actions: 50, ms: 63 },
  { id: 'x-vla', name: 'X-VLA', family: 'vla', actions: 30, ms: 195 },
  { id: 'ge-act', name: 'GE-Act', family: 'wam', actions: 36, ms: 300 },
  { id: 'cosmos-policy', name: 'Cosmos Policy', family: 'wam', actions: 16, ms: 390 },
  { id: 'lingbot-va-robot', name: `LingBot-VA, ${lingbotPasses('robot')} passes`, family: 'wam', actions: 32, ms: 480 },
  { id: 'motus', name: 'MOTUS', family: 'hybrid', actions: 16, ms: 1175 },
  { id: 'lingbot-va-simulation', name: `LingBot-VA, ${lingbotPasses('simulation')} passes`, family: 'wam', actions: 32, ms: 5230 },
];

/** The row name in the table under the figure, with the model's kind. */
export const tableLabel = (row: WorldActionPlanTime) => `${row.name} (${FAMILY_SHORT_NAMES[row.family]})`;

export const WORLD_ACTION_PLAN_SOURCE = 'wam-robustness-2026';

export const grouped = (value: number) => value.toLocaleString('en-US');

export function planTimeOf(id: string): WorldActionPlanTime {
  const row = WORLD_ACTION_PLAN_TIMES.find((r) => r.id === id);
  if (!row) throw new Error(`world-action-plan-times: no row "${id}"`);
  return row;
}

/** The fastest world action model timed: the row the note sits on. */
export const FASTEST_WAM = WORLD_ACTION_PLAN_TIMES.filter((r) => r.family === 'wam').reduce((a, b) => (b.ms < a.ms ? b : a));

/** A model's time as a multiple of π0.5's. */
export const timesPi05 = (row: WorldActionPlanTime) => row.ms / planTimeOf('pi05').ms;

/** The words after two of the names. The hybrid has no legend entry, so its mark says what it is. */
export function stageAside(row: WorldActionPlanTime): string {
  if (row.family === 'hybrid') return 'a hybrid of the two';
  if (row.id === FASTEST_WAM.id) return `${timesPi05(row).toFixed(1)} times as long as π0.5`;
  return '';
}

export const WORLD_ACTION_PLAN_DESCRIPTION =
  'Milliseconds to plan one action chunk, all timed on one device. The two vision-language-action models took ' +
  `${planTimeOf('pi05').ms} (π0.5) and ${planTimeOf('x-vla').ms} (X-VLA). The world action models took ` +
  `${planTimeOf('ge-act').ms} (GE-Act), ${planTimeOf('cosmos-policy').ms} (Cosmos Policy), and ` +
  `${planTimeOf('lingbot-va-robot').ms} or ${grouped(planTimeOf('lingbot-va-simulation').ms)} (LingBot-VA with ` +
  `${lingbotPasses('robot')} or ${lingbotPasses('simulation')} denoising passes). MOTUS, a hybrid, took ${grouped(planTimeOf('motus').ms)}. The fastest world action model took ` +
  `${timesPi05(FASTEST_WAM).toFixed(1)} times as long as π0.5 and the slowest ` +
  `${Math.round(timesPi05(planTimeOf('lingbot-va-simulation')))} times.`;
