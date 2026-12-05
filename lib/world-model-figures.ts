/**
 * Source-backed inputs for the three world-model figures.
 * Sources were read on 2026-11-02.
 * The loop and ladder are authored explanatory arrangements, not measurements
 * or a published universal evaluation standard.
 */
export const MODEL_BASED_LOOP_SOURCES = ['tdmpc2-2023'] as const;
export const MODEL_BASED_LOOP = [
  { id: 'encode', label: 'Encode', detail: ['represent', 'what is seen'], x: 52, y: 58 },
  { id: 'predict', label: 'Predict', detail: ['try actions', 'in the model'], x: 170, y: 58 },
  { id: 'score', label: 'Score', detail: ['compare', 'future rewards'], x: 288, y: 58 },
  { id: 'act', label: 'Act', detail: ['execute the', 'first action'], x: 288, y: 184 },
  { id: 'observe', label: 'Observe', detail: ['record what', 'really happened'], x: 170, y: 184 },
  { id: 'update', label: 'Update', detail: ['learn from', 'past outcomes'], x: 52, y: 184 },
] as const;
export const MODEL_BASED_LOOP_DESCRIPTION =
  'An original schematic with 6 steps for an online model-based learner: encode the observation, predict futures under candidate actions, score their returns, act on the first action, observe the real outcome, and update the model from recorded transitions. TD-MPC2 alternates model learning from replay data with collecting new experience by planning. The diagram compresses those alternating processes into one loop; an update need not follow every individual action.';

export const EVALUATION_LADDER_SOURCES = [
  'worldeval-2025', 'worldmodelbench-2025', 'worldgym-2025', 'simfoundry-2026', 'vjepa2-2025',
] as const;
export const EVALUATION_RUNGS = [
  { id: 'action-sensitivity', label: 'Action response', question: 'Do different actions change the prediction?', y: 24 },
  { id: 'consistency', label: 'Physical consistency', question: 'Do objects and motion stay plausible?', y: 70 },
  { id: 'task-progress', label: 'Progress scoring', question: 'Does the score match real task progress?', y: 116 },
  { id: 'policy-ranking', label: 'Policy ranking', question: 'Do policies rank as they do in real trials?', y: 162 },
  { id: 'closed-loop-use', label: 'Real use', question: 'Does using the model help the real robot?', y: 252 },
] as const;
export const SIMFOUNDRY_EVALUATION = { pearson: 0.911, mmrv: 0.018, tasks: 7, architectures: 5 } as const;
export const EVALUATION_LADDER_DESCRIPTION =
  'Five separate evaluation questions: action response, physical consistency, progress scoring, policy ranking and real use. The fourth rung includes a physics-simulation reference: SimFoundry reports mean Pearson correlation 0.911 and mean maximum rank violation 0.018 between simulated and real policy results across 7 tasks and 5 policy architectures. These are correlation and ranking measures, not success percentages; the fifth rung still needs a downstream robot experiment.';

export const PLANNING_RESULTS_URL = 'https://arxiv.org/html/2506.09985v1#S4.T3';
export const PLANNING_TRIALS = 10;
export const PLANNING_ROUNDS = 10;
export const TIMED_PLANNERS = [
  { id: 'vjepa2', label: 'V-JEPA 2-AC', seconds: 16, samples: 800, boxGrasps: 2, cupPlacements: 8 },
  { id: 'cosmos-planner', label: 'Cosmos Predict1 7B', seconds: 240, samples: 80, boxGrasps: 2, cupPlacements: 0 },
] as const;

export const OTHER_OUTPUT_TIMES = [
  { id: '3dgs', label: '3D Gaussian Splatting', citationId: '3dgs-2023',
    note: 'Rendering a new view of a captured scene took about 7 milliseconds on an A6000. Across three test sets the authors report 134 to 154 frames per second.' },
  { id: 'dreamzero', label: 'DreamZero-Flash', citationId: 'dreamzero-2026',
    note: 'Two GB200 GPUs generated a group of 48 robot commands in about 0.15 seconds. Playing those commands at 30 per second would take 1.6 seconds.' },
  { id: '1xwm', label: '1XWM', citationId: '1x-world-model-2026',
    note: '1X reports 11 seconds to predict five seconds of video and another second to extract the actions. That gives 12 seconds for the sequence. The company describes multiple GPUs and leaves the type and number unspecified.' },
  { id: 'predict2', label: 'Cosmos Predict2 14B', citationId: 'cosmos-predict2-perf-2025',
    note: 'NVIDIA reports 85.26 seconds to generate a Video2World clip on a GB200. The clip has 480p resolution and plays at 16 frames per second.' },
] as const;

export const WORLD_MODEL_OUTPUT_SOURCES = ['vjepa2-2025', ...OTHER_OUTPUT_TIMES.map(row => row.citationId)];
const [latentPlanner, videoPlanner] = TIMED_PLANNERS;
export const WORLD_MODEL_OUTPUT_DESCRIPTION = [
  `Both planners chose one action on the same RTX 4090 after ${PLANNING_ROUNDS} search rounds.`,
  ...TIMED_PLANNERS.map(row => `${row.label} tested ${row.samples} candidates per round and took ${row.seconds} seconds.`),
  `The robot tried each task ${PLANNING_TRIALS} times per planner.`,
  `Box grasps succeeded ${latentPlanner.boxGrasps} times with V-JEPA and ${videoPlanner.boxGrasps} with Cosmos.`,
  `Cup placements succeeded ${latentPlanner.cupPlacements} times with V-JEPA and ${videoPlanner.cupPlacements} with Cosmos.`,
].join(' ');
