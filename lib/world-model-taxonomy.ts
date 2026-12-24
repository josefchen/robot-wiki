/**
 * World-model taxonomy model for the world-models/taxonomy module.
 *
 * Six families, the article's "six ways to build one", not an exhaustive or
 * universally agreed scientific taxonomy. The local grouping compares
 * prediction target, representation, and intended use. WM_PARADIGMS is the
 * canonical local inventory shared by the table and disambiguator.
 * The survey (arXiv:2605.00080) supplies the functional definition, not a
 * claim that these exact six groups are its taxonomy.
 *
 * Pure data and helpers only; no rendering.
 */

export type WmParadigmId =
  | 'latent-dynamics'
  | 'decoder-free-latent'
  | 'generative-video'
  | 'jepa'
  | 'world-action'
  | 'symbolic';

/** What a world model gets used for, per the survey's functional roles. */
export type WmUseId =
  | 'policy-learning'
  | 'planning'
  | 'evaluation'
  | 'data-generation';

export const WM_USES: Array<{ id: WmUseId; label: string }> = [
  { id: 'policy-learning', label: 'Policy learning' },
  { id: 'planning', label: 'Planning' },
  { id: 'evaluation', label: 'Evaluation' },
  { id: 'data-generation', label: 'Data generation' },
];

export interface WmParadigm {
  id: WmParadigmId;
  /** Short label for buttons and readouts. */
  short: string;
  /** Full paradigm name used in the table. */
  name: string;
  /** Fragment for the explanation of this family on the taxonomy page. */
  section: string;
  /** Table cell: what the model predicts. */
  predicts: string;
  /** Table cell: the space the prediction lives in. */
  space: string;
  /** Table cell: training data. */
  trainedOn: string;
  /** Table cell: primary use. */
  primaryUse: string;
  /** Table cell: representative systems. */
  systems: string;
  /** Uses demonstrated by the examples discussed in this guide. */
  uses: WmUseId[];
  /** One-line description of what the disambiguator panel draws. */
  panelNote: string;
}

export const WM_PARADIGMS: WmParadigm[] = [
  {
    id: 'latent-dynamics',
    section: 'latent-dynamics-predict-a-compact-state-dream-in-it',
    short: 'Latent dynamics',
    name: 'Latent-dynamics world model (Dreamer-style)',
    predicts: 'Next latent state, reward and continuation',
    space: 'Learned state with deterministic and sampled parts',
    trainedOn: 'Observations, actions and rewards. Dreamer 4 also uses video.',
    primaryUse: 'Train a policy on imagined experience',
    systems: 'DreamerV3, Dreamer 4, DayDreamer, Robotic World Model',
    uses: ['policy-learning'],
    panelNote: 'a latent vector, a reward scalar, and a fuzzy decoded reconstruction',
  },
  {
    id: 'decoder-free-latent',
    section: 'decoder-free-latent-no-image-just-value',
    short: 'Decoder-free latent',
    name: 'Decoder-free latent model for planning (TD-MPC-style)',
    predicts: 'Next latent state and reward (no reconstruction or decoder)',
    space: 'Compact state for predicting reward and value',
    trainedOn: "The agent's own experience, or other agents' logs",
    primaryUse: 'Compare sampled action sequences before acting',
    systems: 'TD-MPC, TD-MPC2, Dream-MPC',
    uses: ['policy-learning', 'planning'],
    panelNote: 'a latent vector with candidate trajectories and no image at all',
  },
  {
    id: 'generative-video',
    section: 'generative-video-predict-the-pixels',
    short: 'Generative video',
    name: 'Action-conditioned generative video model',
    predicts: 'Future pixels given the current view and a candidate action',
    space: 'Pixels or a compressed video code',
    trainedOn: 'Internet video and robot recordings',
    primaryUse: 'Plan a push, generate training examples or evaluate a policy',
    systems: 'Deep Visual Foresight, Cosmos 3, Genie 3, Interactive World Simulator',
    uses: ['policy-learning', 'planning', 'evaluation', 'data-generation'],
    panelNote: 'a photoreal predicted video frame',
  },
  {
    id: 'jepa',
    section: 'jepa-predict-the-representation-never-the-pixels',
    short: 'JEPA',
    name: 'Non-generative joint-embedding predictor (JEPA)',
    predicts: 'Future representation, never pixels',
    space: 'Video embedding',
    trainedOn: 'Recordings with actions, sometimes after video alone',
    primaryUse: 'Plan toward a goal image',
    systems: 'V-JEPA 2-AC, LeWorldModel, Σ-LeWM',
    uses: ['planning'],
    panelNote: 'an embedding vector and a goal-distance meter, with an explicit no-decoder marker',
  },
  {
    id: 'world-action',
    section: 'world-action-models-imagine-and-act-in-one-network',
    short: 'World-action',
    name: 'Unified world-action model',
    predicts: 'Future frames and the next action chunks, from one backbone',
    space: 'Video and actions from a shared network',
    trainedOn: 'Robot recordings and video',
    primaryUse: 'Select actions while predicting video',
    systems: 'DreamZero, Cosmos Policy, WorldVLA, GR00T 2',
    uses: ['policy-learning'],
    panelNote: 'frames and an action chunk emitted together from one backbone',
  },
  {
    id: 'symbolic',
    section: 'structured-models-predict-objects-points-and-facts',
    short: 'Structured',
    name: 'Structured world model (objects, points and facts)',
    predicts: 'How facts (predicates), object relations, 3D points or occupied space change',
    space: 'Facts, object graphs, point clouds or occupancy grids',
    trainedOn: "Simulated or recorded motion, or the agent's own trials",
    primaryUse: 'Plan using objects and their relationships',
    systems: 'Interaction Networks, OccWorld, PointWorld, VisualPredicator',
    uses: ['planning'],
    panelNote: 'a predicate list, on(cup, table) becoming in(cup, gripper)',
  },
];

export const DEFAULT_PARADIGM: WmParadigmId = 'latent-dynamics';

export function paradigmById(id: WmParadigmId): WmParadigm {
  const found = WM_PARADIGMS.find((p) => p.id === id);
  if (!found) throw new Error(`unknown world-model paradigm: ${id}`);
  return found;
}

export function useLabel(id: WmUseId): string {
  const found = WM_USES.find((u) => u.id === id);
  if (!found) throw new Error(`unknown world-model use: ${id}`);
  return found.label;
}
