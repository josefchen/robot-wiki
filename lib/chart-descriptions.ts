/**
 * The default-state chart-description registry.
 *
 * One entry per <ChartDescription> mount in the component tree: the
 * authored takeaway text at the chart's DEFAULT configuration, the source
 * file, and the plotted quantity names. scripts/check-chart-descriptions.ts
 * sweeps the component tree against this registry (wiring + rules), and
 * scripts/review-corpus.mjs compares each published default with the text
 * on its owning route in the production export.
 *
 * RESIDUAL LIMIT, stated plainly. The export check pins the DEFAULT state
 * only. Per-state falsehoods (a clause that is true at the default and a
 * lie after one slider move, the class that produced the three published
 * false claims) are NOT caught by comparing registry text to the DOM:
 * they are caught by DERIVING the varying clause from state at render
 * time inside the component, which is what the components now do. Do not
 * mistake this registry for truth verification; it is drift verification
 * of the default render.
 *
 * Population note: the source sweep in `npm run check-chart-descriptions`
 * derives JSX mounts and component-file counts at run time. The browser
 * spec derives rendered roots from the static export; that population can
 * be larger because mapped subcomponents render multiple roots. This
 * registry is indexed by source mounts, and every entry names the published
 * route that owns its default render.
 */
import { DEFAULT_INPUTS as CELL_DEFAULTS, describePayback } from './deployment-economics.ts';
import { DEFAULT_CUBE_TARGET, describeCubeTrials } from './cube-trials.ts';
import { describePickHeight } from './wbc-decomposition.ts';
import { describeExecution } from './execution-modes.ts';
import { DEFAULT_LEFT_PERCENT, describeMix } from './latency-chunking.ts';
import { MODEL_BASED_LOOP_DESCRIPTION, EVALUATION_LADDER_DESCRIPTION, WORLD_MODEL_OUTPUT_DESCRIPTION } from './world-model-figures.ts';
import { ACT_CHUNK_DESCRIPTION } from './chunk-size.ts';
import { EXPO_DESCRIPTION } from './expo-ft-results.ts';
import { SAFETY_RULES_DESCRIPTION } from './safety-rules-timeline.ts';
import { LEROBOT_LAYOUT_DESCRIPTION } from './lerobot-file-layout.ts';
import { ONE_PICTURE_READ_DESCRIPTION } from './one-picture-read.ts';
import { PLAN_TIMES_DESCRIPTION } from './policy-plan-times.ts';
import { WORLD_ACTION_PLAN_DESCRIPTION } from './world-action-plan-times.ts';
import { SIMULATED_AGAINST_PHYSICAL_DESCRIPTION } from './simulated-against-physical.ts';
import { HOME_SHIPMENTS_DESCRIPTION } from './home-robot-shipments.ts';
import { NEWTON_SPEED_DESCRIPTION } from './newton-speed-by-task.ts';
import { MUJOCO_SPEED_DESCRIPTION } from './mujoco-speed-by-version.ts';
import { COBOT_CONTACT_SPEED_DESCRIPTION } from './cobot-contact-speed.ts';
import { GROWTH_DESCRIPTION } from './robotics-growth-2026.ts';
import { ASTRA_TASKS_DESCRIPTION } from './astra-dexterous-tasks.ts';
import { COSMOS_TRAINING_GAINS_DESCRIPTION } from './cosmos-training-gains.ts';
import { DATA_PRICE_LADDER_DESCRIPTION } from './data-price-ladder.ts';
import { SURGICAL_AUTONOMY_DESCRIPTION } from './surgical-autonomy-ladder.ts';
import { UNDERWATER_LINK_DESCRIPTION } from './underwater-link-times.ts';
import { GENERALIST_RELEASES } from './generalist-policies.ts';
import type { ChartDescriptionEntry } from './chart-description-rules.ts';
import { trajectoryDescription } from './now-page.ts';

export const CHART_DESCRIPTIONS: ChartDescriptionEntry[] = [
  {
    component: 'TrajectoryFigure',
    file: 'components/now/trajectory-figure.tsx',
    route: '/now/',
    quantityNames: ['measures', 'value'],
    text: trajectoryDescription(),
  },
  {
    // Computed in lib/public-market-map.ts (mapDescription); a unit test keeps the two equal.
    component: 'PublicMarketMap',
    file: 'components/public-companies/public-market-map.tsx',
    route: '/market-map/public/',
    quantityNames: ['market value', 'US dollars'],
    text: '92 listed robotics companies in 8 segments, sized by market value in US dollars, $396B together. Surgical is the largest segment at $161B, and Intuitive Surgical the largest pure play at $154B. The 43 companies where robots are a minor part are listed under the map at full value, not to scale.',
  },
  {
    component: 'ModelBasedLoop',
    file: 'components/interactive/model-based-loop.tsx',
    route: '/world-models/model-based-robot-learning/',
    quantityNames: ["actions", "transitions"],
    text: MODEL_BASED_LOOP_DESCRIPTION,
  },
  {
    component: 'WorldModelEvaluationLadder',
    file: 'components/interactive/world-model-evaluation-ladder.tsx',
    route: '/world-models/evaluation/',
    quantityNames: ["correlation", "ranking"],
    text: EVALUATION_LADDER_DESCRIPTION,
  },
  {
    component: 'WorldModelOutputTimes',
    file: 'components/interactive/world-model-output-times.tsx',
    route: '/world-models/world-models-vs-simulators/',
    quantityNames: ["seconds", "action"],
    text: WORLD_MODEL_OUTPUT_DESCRIPTION,
  },
  {
    component: 'ExpoFtResults',
    file: 'components/interactive/expo-ft-results.tsx',
    route: '/manipulation/rl-finetuning/',
    quantityNames: ['successes', 'trials'],
    text: EXPO_DESCRIPTION,
  },
  {
    component: 'ReliabilityCompounding',
    file: 'components/interactive/reliability-compounding.tsx',
    route: '/frontier/reliability-gap/',
    quantityNames: ['episode success', 'steps'],
    text: 'On the reliability-gap calculator a 95.0 percent per-step policy yields 21.5% episode success at 30 steps and only 0.6% at the 100-step far end, with the 50 percent crossing near step 14. In the drawing, 21 of 100 marbles reach the finish tray.',
  },
  {
    component: 'EgoScaleScaling',
    file: 'components/interactive/egoscale-scaling.tsx',
    route: '/frontier/generalization/',
    quantityNames: ['task completion', 'hours'],
    text: 'At 20,000 hours the measured average task completion was 71%. At 250,000 hours the completion trend exceeds 100%, an impossible result.',
  },
  {
    component: 'DataScaleChart',
    file: 'components/interactive/data-scale-chart.tsx',
    route: '/data-hardware/data-bottleneck/',
    quantityNames: ['hours', 'tokens'],
    text: 'Of the 10 recording totals, DROID, TRI lab arms and AgiBot World count physical robot runs. The other 7 count human recordings. Xiaomi reports over 100,000 hours. Generalist reports over 270,000 hours for GEN-0 and over 500,000 for GEN-1. Both companies keep these collections private. A separate scale counts training tokens, from 300 billion for GPT-3 to over 15 trillion for Llama 3. Assume each rig records 7 hours per year. At that rate, 10 rigs collect 70 hours per year. The 10,000-hour goal takes 143 years. Open X-Embodiment reports no total in hours.',
  },
  {
    component: 'GaitDiagram',
    file: 'components/interactive/gait-diagram.tsx',
    route: '/rl-sim2real/legged-locomotion/',
    unmounted: true,
    quantityNames: ['feet', 'duty'],
    text: 'In the walk, always 3 feet down at duty factor 0.75, and the footfall offsets around the cycle are (LH at 0%, LF at 25%, RH at 50%, RF at 75%); at the current phase of 0% the feet down are RF + LH + RH. The sampled table carries the rendered tick grid exactly: rows at 0%, 25%, 50%, 75% and 100%, the last row being the same instant as the cycle start.',
  },
  {
    component: 'TrainingTimeChart',
    file: 'components/interactive/training-time-chart.tsx',
    route: '/rl-sim2real/parallel-sim-rl/',
    unmounted: true,
    quantityNames: ['wall-clock', 'envs'],
    text: 'Wall-clock to the target reward falls steeply from 3.6 h at 64 envs to 4.0 min at the current 4,096 envs, then flattens toward 1.5 min at 16,384: simulation draws level with the fixed learn-and-transfer costs near 12,500 envs, between the 8,192 and 16,384 stops, and is the larger bucket beyond, and the flat-terrain time bound (under 4 min) is shown at an illustrative 4,096-env position, not a source-established flat-run environment count.',
  },
  {
    component: 'ControlLoopBudget',
    file: 'components/interactive/control-loop-budget.tsx',
    route: '/manipulation/realtime-execution/',
    quantityNames: ['inference', 'ms'],
    text: 'In this toy, the 3.0B coordinate gives 52.6 ms of inference against the 20 ms budget of a 50 Hz loop, missing 2 deadlines and running at 19 Hz; inference stays under budget only below about 1.1B toy parameters. The 3.0B coordinate is deliberately chosen; VLA-Perf models π0 at 2.7B and π0-L as hypothetical. All displayed rates are reciprocal toy inference rates, not robot/controller frequencies.',
  },
  {
    component: 'ChunkSizeCurve',
    file: 'components/interactive/chunk-size-curve.tsx',
    route: '/manipulation/action-chunking/',
    quantityNames: ['success', 'chunk'],
    text: ACT_CHUNK_DESCRIPTION,
  },
  {
    component: 'CompoundingError',
    file: 'components/interactive/compounding-error.tsx',
    route: '/manipulation/bc-foundations/',
    quantityNames: ['moves', 'summed deviation'],
    text: 'Follow the solid curve from 120 moves (370 toy units of summed deviation) to 240 moves (1505). Periodic pullback is off. The dashed curves show quadratic and linear reference values at move 240, 1446 and 12.0 respectively.',
  },
  {
    component: 'ExecutionModes',
    file: 'components/interactive/execution-modes.tsx',
    route: '/manipulation/realtime-execution/',
    quantityNames: ['velocity', 'delay'],
    text: describeExecution(200),
  },
  {
    component: 'ActionTokenization',
    file: 'components/interactive/action-tokenization.tsx',
    route: '/manipulation/vla-models/',
    quantityNames: ['action', 'moment'],
    text: 'The synthetic action sequence has 16 moments. The forward/back command starts at 0.1832 and ends at 0.1832. At moment 8, the slider on the forward/back rack sits in notch 120 for command -0.0561. The setter visits the seven racks in order to write one complete move.',
  },
  {
    component: 'LatencyComparisonTraces',
    file: 'components/interactive/latency-comparison.tsx',
    route: '/manipulation/action-chunking/',
    quantityNames: ['path', 'weight'],
    text: describeMix(DEFAULT_LEFT_PERCENT),
  },
  {
    component: 'AdvantageScrubber',
    file: 'components/interactive/advantage-scrubber.tsx',
    route: '/manipulation/rl-finetuning/',
    quantityNames: ['value', 'advantage'],
    text: 'At t = 40.0 s this teaching toy shows an arbitrary value score of 10.0 in the Outcome segment, tagged low advantage because its score changes by -2.0. The dashed arc links a fictional insertion failure at 32 s to a grasp 20 s earlier. The tinted stage blocks are the steps tagged low advantage. Its timings, values and stage-difference tags are illustrative, not a measured Recap episode or its reward-inclusive, task-thresholded advantage estimator.',
  },
  {
    component: 'MpcVsRl',
    file: 'components/interactive/mpc-vs-rl.tsx',
    route: '/rl-sim2real/reward-design-mpc/',
    quantityNames: ['deviation', 'step'],
    text: 'These traces come from a teaching model. The selected surprise is “Slippery patch”. It begins at step 4. With model predictive control, the height deviation peaks at 24.00 cm and ends at 24.00 cm. With the learned policy, it peaks at 5.50 cm and ends at 0.07 cm. The first controller recalculates its plan at each step. The learned policy runs its trained network once per step.',
  },
  {
    component: 'FrictionTransfer',
    file: 'components/interactive/friction-transfer.tsx',
    route: '/rl-sim2real/sim2real-transfer/',
    quantityNames: ['friction', 'half-width'],
    text: "Illustrative, not measured robot data. With the real floor plate at friction 0.65, the one-floor robot gets through 24% of tries without a fall and the many-floor robot 74%. The many-floor robot's rack holds 15 strips, friction 0.45 to 1.15, a half-width of 0.35 either side of the practice floor at 0.80, marked ordinary; on them it gets through 74%, from 0.93 minus 0.55 times the half-width. The one-floor robot's share is a bell with peak 0.97 and width 0.09 around 0.80, and the many-floor robot's falls away with width 0.10 past its strips. Reset restores friction 0.65 and half-width 0.35. Moving the plate samples the formulas; no training or adaptation runs.",
  },
  {
    component: 'LatentImagination',
    file: 'components/interactive/latent-imagination.tsx',
    route: '/world-models/latent-dynamics/',
    quantityNames: ['deviation', 'step'],
    text: 'In this deterministic toy, latent deviation grows from 0 at step 0 to 0.301 units at the current 15-step horizon under the 2.0% one-step-error input. The shaded band marks 3 to 16 steps, the look-ahead TD-MPC2, DreamerV3 and DayDreamer use; the curve is a toy, not a measured error.',
  },
  {
    component: 'LatentImaginationRollout',
    file: 'components/interactive/latent-imagination.tsx',
    route: '/world-models/latent-dynamics/',
    quantityNames: ['track', 'route'],
    text: "In this toy, the head of the track the robot imagines 15 steps ahead, at 2.0% off per step, is 0.301 units of toy deviation off the real route. Each new section starts from the previous imagined endpoint.",
  },
  {
    component: 'PendulumController',
    file: 'components/interactive/pendulum-controller.tsx',
    route: '/classical/control/',
    quantityNames: ['pole', 'upright'],
    text: 'The prediction-step pole starts at Kp 9.5, under the 9.81 mgl hold threshold, still +12.0 degrees off upright and holding at release so the prompt can be answered before playback.',
  },
  {
    component: 'ImpedanceContactLab',
    file: 'components/interactive/impedance-contact-lab.tsx',
    route: '/classical/control/',
    quantityNames: ['contact', 'limit'],
    text: 'At 2.0 mm, the arm that controls its own push reaches a peak contact force of 23.7 N. The vial’s assumed crush limit is 25 N. It stays intact.',
  },
  {
    component: 'PerceptionErrorBudget',
    file: 'components/interactive/perception-error-budget.tsx',
    route: '/classical/perception/',
    quantityNames: ['root-sum-of-squares magnitude', 'model band'],
    text: 'At a tilt of 0.5 degrees and a distance of 0.50 m, the model\'s root-sum-of-squares magnitude is 11.32 mm against its 15 mm teaching band. Depth sensing contributes 78% of the sum of squared inputs. Model band: under 15 mm.',
  },
  {
    component: 'PerceptionErrorBudgetSightLine',
    file: 'components/interactive/perception-error-budget.tsx',
    route: '/classical/perception/',
    quantityNames: ['line of sight', 'miss'],
    text: 'A camera\'s assumed line of sight is tilted 0.5 degrees from the true one; at 0.50 m the gap between them, the miss, is 4.36 mm, and at 1.5 m it is 13.09 mm.',
  },
  {
    component: 'SampleEfficiencyLedger',
    file: 'components/interactive/sample-efficiency-ledger.tsx',
    route: '/rl-sim2real/rl-for-robotics/',
    quantityNames: ['wall clock', 'environment steps'],
    text: 'In the constant-rate toy, 158M environment steps take 21.5 min of model wall clock in massively parallel simulation, 82.5 d on one robot and 11.8 d on a fleet of 7. The single-robot-to-simulation duration ratio is 5,530. Their toy bands are on-policy, offline and off-policy; these are editorial categories, not algorithm eligibility.',
  },
  {
    component: 'CollaborativeOperationModes',
    file: 'components/interactive/collaborative-operation-modes.tsx',
    route: '/frontier/safety-and-assurance/',
    quantityNames: ['protective separation distance', 'robot speed'],
    text: 'At 1.00 m/s robot speed and 1.60 m/s operator approach, the protective separation distance is 1.42 m. The drawn cell allows 1.60 m. The gap includes 0.32 m of operator travel, 0.10 m before braking, 0.05 m of braking and 0.95 m of margin and position uncertainty.',
  },
  {
    component: 'SceneRepresentationLadder',
    file: 'components/interactive/scene-representation-ladder.tsx',
    route: '/classical/scene-representation/',
    quantityNames: ['occupancy', 'voxels'],
    text: 'Stored as an occupancy grid at 20 cm, the same scene costs 2.2 KB across 2,250 voxels, and answers 1 of the 3 queries: free space yes, a contact normal no, a novel view no.',
  },
  {
    component: 'GraspWrenchLabObject',
    file: 'components/interactive/grasp-wrench-lab.tsx',
    route: '/classical/grasp-planning/',
    quantityNames: ['contacts', 'pulls'],
    text: '3 contacts on the square at friction coefficient 0.70 have a cone half-angle of 35.0 degrees. The fingers can balance 8 of 8 centered pulls.',
  },
  {
    component: 'GraspWrenchLabWrench',
    file: 'components/interactive/grasp-wrench-lab.tsx',
    route: '/classical/grasp-planning/',
    quantityNames: ['wrench', 'epsilon'],
    text: 'The grasp wrench hull of 3 contacts currently reports force closure yes with Ferrari-Canny quality epsilon 0.444; that radius is the largest origin-centered wrench ball that still fits inside the hull.',
  },
  {
    component: 'CalibrationChain',
    file: 'components/interactive/calibration-chain.tsx',
    route: '/classical/calibration/',
    quantityNames: ['links', 'error'],
    text: 'The solid links locate the fingertips. The dashed links locate the box. A 10 mm camera error to the right and a 10 mm fingertip error to the left can cancel on one reach.',
  },
  {
    component: 'TimeOffsetMiss',
    file: 'components/interactive/time-offset-miss.tsx',
    route: '/classical/calibration/',
    quantityNames: ['speed', 'delay'],
    text: 'At a steady speed of 50 cm a second in one direction, a 55 ms camera delay puts the photographed hand 27.5 mm behind its current position. After a reversal the two positions can briefly match.',
  },
  {
    component: 'HandEyePoses',
    file: 'components/interactive/hand-eye-poses.tsx',
    route: '/classical/calibration/',
    quantityNames: ['poses', 'axes'],
    text: 'In this model 3 poses with turns about different axes locate the camera mount. Even 20 poses about one axis leave its height unknown. Check the fitted mount against an independent target.',
  },
  {
    component: 'OfflineValueOverreach',
    file: 'components/interactive/offline-value-overreach.tsx',
    route: '/rl-sim2real/offline-rl/',
    quantityNames: ['caution', 'score'],
    text: 'With caution at 0 of 10, the learner picks a squeeze 100% of the way from gentle to hard, outside the tried range of 18% to 57%; it expects a score of 96 out of 100 and really gets 13.',
  },
  {
    component: 'TrajectoryStitching',
    file: 'components/interactive/trajectory-stitching.tsx',
    route: '/rl-sim2real/offline-rl/',
    quantityNames: ['runs', 'goal'],
    text: 'Rating each place by what can follow it, the learner leaves run 1 at the crossing and follows run 2 to the goal; the map holds 2 recorded runs, and neither goes from this start to the goal on its own.',
  },
  {
    component: 'RealRobotRlGains',
    file: 'components/interactive/real-robot-rl-gains.tsx',
    route: '/rl-sim2real/offline-rl/',
    quantityNames: ['success', 'percentage points'],
    text: 'After reinforcement learning, real-robot success reads RankQ 88.9%, SCORE 89.9%, PA-RL 70%, BORA 82.5%; each study raised its own policy by 21.7 to 52.1 percentage points, on tasks that differ, so the rows are not a ranking.',
  },
  {
    component: 'DatasetRunsHours',
    file: 'components/interactive/dataset-runs-hours.tsx',
    route: '/data-hardware/datasets/',
    quantityNames: ['runs', 'hours'],
    text: 'AgiBot World has about 25 times as many runs as FineART and 1.7 times as many hours. A FineART run averages 2.5 minutes. The other four datasets average 10 to 18 seconds per run.',
  },
  {
    component: 'HardwarePriceLadder',
    file: 'components/interactive/hardware-price-ladder.tsx',
    route: '/data-hardware/hardware-taxonomy/',
    quantityNames: ['prices', 'arms'],
    text: 'Listed prices for arms range from $299 to $33,695.95. Humanoid prices run from $2,490 to $70,000. The Jetson modules cost $2,999 to $4,999 each in orders of at least 1,000. Each axis interval multiplies the price by ten.',
  },
  {
    component: 'DataPriceLadder',
    file: 'components/interactive/data-price-ladder.tsx',
    route: '/data-hardware/data-market/',
    quantityNames: ['recorded hours', 'per hour'],
    text: DATA_PRICE_LADDER_DESCRIPTION,
  },
  {
    component: 'LeRobotFileLayout',
    file: 'components/interactive/lerobot-file-layout.tsx',
    route: '/data-hardware/lerobot/',
    quantityNames: ['episodes', 'files'],
    text: LEROBOT_LAYOUT_DESCRIPTION,
  },
  {
    component: 'OnePictureRead',
    file: 'components/interactive/one-picture-read.tsx',
    route: '/data-hardware/robot-data-formats/',
    quantityNames: ['pictures', 'episode'],
    text: ONE_PICTURE_READ_DESCRIPTION,
  },
  {
    component: 'PolicyPlanTimes',
    file: 'components/interactive/policy-plan-times.tsx',
    route: '/data-hardware/robot-computers/',
    quantityNames: ['seconds', 'plan'],
    text: PLAN_TIMES_DESCRIPTION,
  },
  {
    component: 'WorldActionPlanTimes',
    file: 'components/interactive/world-action-plan-times.tsx',
    route: '/world-models/world-action-models/',
    quantityNames: ['milliseconds', 'action chunk'],
    text: WORLD_ACTION_PLAN_DESCRIPTION,
  },
  {
    component: 'SimulatedAgainstPhysical',
    file: 'components/interactive/simulated-against-physical.tsx',
    route: '/data-hardware/robot-benchmarks/',
    quantityNames: ['simulated trials', 'on the robot'],
    text: SIMULATED_AGAINST_PHYSICAL_DESCRIPTION,
  },
  {
    component: 'HomeRobotShipments',
    file: 'components/interactive/home-robot-shipments.tsx',
    route: '/adjacent/home-robots/',
    quantityNames: ['home cleaning robots', 'shipped'],
    text: HOME_SHIPMENTS_DESCRIPTION,
  },
  {
    component: 'NewtonSpeedByTask',
    file: 'components/interactive/newton-speed-by-task.tsx',
    route: '/rl-sim2real/isaac-lab/',
    quantityNames: ['training speed', 'tasks'],
    text: NEWTON_SPEED_DESCRIPTION,
  },
  {
    component: 'MujocoSpeedByVersion',
    file: 'components/interactive/mujoco-speed-by-version.tsx',
    route: '/rl-sim2real/mujoco/',
    quantityNames: ['simulation speed', 'scenes'],
    text: MUJOCO_SPEED_DESCRIPTION,
  },
  {
    component: 'CobotContactSpeed',
    file: 'components/interactive/cobot-contact-speed.tsx',
    route: '/adjacent/collaborative-robots/',
    quantityNames: ['formula speed', 'moving weight'],
    text: COBOT_CONTACT_SPEED_DESCRIPTION,
  },
  {
    component: 'RoboticsGrowth2026',
    file: 'components/interactive/robotics-growth-2026.tsx',
    route: '/frontier/robotics-in-2026/',
    quantityNames: ['growth', 'count'],
    text: GROWTH_DESCRIPTION,
  },
  {
    component: 'AstraDexterousTasks',
    file: 'components/interactive/astra-dexterous-tasks.tsx',
    route: '/manipulation/gpt-6-3-astra/',
    quantityNames: ['attempts', 'out of ten'],
    text: ASTRA_TASKS_DESCRIPTION,
  },
  {
    component: 'CosmosTrainingGains',
    file: 'components/interactive/cosmos-training-gains.tsx',
    route: '/world-models/nvidia-cosmos/',
    quantityNames: ['success', 'physical robots'],
    text: COSMOS_TRAINING_GAINS_DESCRIPTION,
  },
  {
    component: 'UmiCollectionRates',
    file: 'components/interactive/umi-collection-rates.tsx',
    route: '/data-hardware/teleop-rigs/',
    quantityNames: ['demonstrations', 'hour'],
    text: "Demonstrations recorded per hour on UMI's cup-arrangement task: 231 by bare hand with no robot, 111 with the UMI handheld gripper and 35 by spacemouse teleoperation of a robot. The UMI gripper ran at 48 percent of bare-hand speed and 3.2 times the teleoperation rate.",
  },
  {
    component: 'FundingHumanoidCounts',
    file: 'components/interactive/funding-humanoid-counts.tsx',
    route: '/frontier/bear-case/',
    quantityNames: ['funding', 'humanoids'],
    text: "Venture funding raised by robotics startups, by Crunchbase's count, in billions of US dollars: 5.8 in 2020, 14.1 in 2021, 9 in 2022, 7 in 2023, 8.4 in 2024, a record 15 in 2025, then 18.8 in 2026 to 22 June. Humanoids counted: about 7,000 full-size humanoids sold in 2025 (IFR), and about 4,400 shipped in the first half of 2025 and 19,400 in the first half of 2026 (SAG). The funding covers every robotics startup, not only humanoid makers.",
  },
  {
    // Computed in lib/rounds-figure.ts (roundsFigureDescription); a unit test keeps the two equal.
    component: 'RoundsFigure',
    file: 'components/rounds/rounds-figure.tsx',
    route: '/market-map/rounds/',
    quantityNames: ['rounds', 'US dollars'],
    text: "Of 138 funding rounds from 15 August 2026 to 12 December 2026, 126 appear by date and amount in US dollars on a log scale. Across 124 closed rounds, disclosed amounts total $11.9B. Vertical applications led with $7.2B across 57 closed rounds. The largest was Zipline at $1.5B.",
  },
  {
    component: 'SafetyRulesTimeline',
    file: 'components/interactive/safety-rules-timeline.tsx',
    route: '/frontier/safety-and-assurance/',
    quantityNames: ['published', 'applies'],
    text: SAFETY_RULES_DESCRIPTION,
  },
  {
    component: 'HelixZeroShotSuccess',
    file: 'components/interactive/helix-zero-shot-success.tsx',
    route: '/frontier/generalization/',
    quantityNames: ['zero-shot success', 'homes'],
    text: "Zero-shot success on three whole-body tasks in 30 unseen homes, as Figure reports it: 9% for a policy trained from scratch and 56% for Helix 2.5, pretrained on Figure's Index human data, both trained on the same task data. Helix 2.5 sits 34 points below the 90% bar this article sets for solved. The chart in the post counts 237 of 420 trials with Index pretraining and 35 of 420 without it.",
  },
  {
    component: 'AvSafetyMiles',
    file: 'components/interactive/av-safety-miles.tsx',
    route: '/adjacent/autonomous-vehicles/',
    quantityNames: ['miles', 'deaths'],
    text: "Each row counts one outcome. RAND calculated 275 million miles with zero deaths, 3.9 million with zero reported injuries, or 1.6 million with zero reported crashes. A nonfatal crash can occur during the deaths test.",
  },
  {
    component: 'SpaceLatencyLadder',
    file: 'components/interactive/space-latency-ladder.tsx',
    route: '/adjacent/space/',
    quantityNames: ['milliseconds', 'minutes'],
    text: "Three delays on a compressed scale. The labeled ticks are one second, one minute and one hour: each is 60 times the previous one. A drone's stereo camera needs 17 to 70 milliseconds from an obstacle coming into view to the start of a dodge, by Falanga and colleagues' bounds. A signal to the Moon and back takes 2.5 seconds, and to Mars and back 8 to 40 minutes, twice JPL's one-way 4 to 20 minutes. JPL says the Mars delay rules out driving a rover from Earth and motivates autonomy.",
  },
  {
    component: 'SurgicalAutonomyLadder',
    file: 'components/interactive/surgical-autonomy-ladder.tsx',
    route: '/adjacent/surgical/',
    quantityNames: ['level', 'surgical autonomy'],
    text: SURGICAL_AUTONOMY_DESCRIPTION,
  },
  {
    component: 'UnderwaterLinkTimes',
    file: 'components/interactive/underwater-link-times.tsx',
    route: '/adjacent/underwater-robots/',
    quantityNames: ['one-megabyte picture', 'bits per second'],
    text: UNDERWATER_LINK_DESCRIPTION,
  },
  {
    component: 'DroneChampionsTimeline',
    file: 'components/interactive/drone-champions-timeline.tsx',
    route: '/adjacent/drones/',
    quantityNames: ['races', 'champions'],
    text: "Three contests between autonomous racing drones and human champions. Swift, from the University of Zurich, won 15 of 25 races against three champions in its own lab, reported in Nature in August 2023. In April 2025 TU Delft's MonoRace won the A2RL race in Abu Dhabi, beating three human world champions in a knockout on hardware and a track the organizers set. In January 2026 world FPV champion Minchan Kim beat TII Racing's drone in a best-of-nine final: at four wins each, the drone struck a gate in the deciding race and could not recover.",
  },
  {
    component: 'DroneDeliveryCounts',
    file: 'components/interactive/drone-delivery-counts.tsx',
    route: '/adjacent/drones/',
    quantityNames: ['deliveries', 'companies'],
    text: "Cumulative drone deliveries as the companies report them. Zipline reports more than 3 million deliveries since its first commercial delivery in 2016, on a fact sheet read in October 2026. Wing reported well over 1 million commercial deliveries in June 2026. Both are lower bounds. Walmart's more than 2 million drone deliveries, reported in November 2026, are not added, because its providers include Wing and Zipline.",
  },
  {
    component: 'HumanoidPickHeight',
    file: 'components/interactive/humanoid-pick-height.tsx',
    route: '/rl-sim2real/humanoid-wbc/',
    quantityNames: ['picking tasks', 'category averages'],
    text: describePickHeight(),
  },
  {
    component: 'ActuatorGap',
    file: 'components/interactive/actuator-gap.tsx',
    route: '/rl-sim2real/legged-locomotion/',
    quantityNames: ['motor', 'target'],
    text: 'Peak overshoot. The left reference crank reaches 121% of the target angle. On the right, the instant motor reaches 100%. Both positions come from the illustration.',
  },
  {
    component: 'TerrainCurriculum',
    file: 'components/interactive/terrain-curriculum.tsx',
    route: '/rl-sim2real/legged-locomotion/',
    quantityNames: ['robots', 'levels'],
    text: 'After round 4, the 20 robots occupy levels 2 to 4 of 8. In this round 13 moved up after crossing their patch and 2 moved down after covering less than half the commanded distance.',
  },
  {
    component: 'RetargetingGap',
    file: 'components/interactive/retargeting-gap.tsx',
    route: '/rl-sim2real/humanoid-wbc/',
    quantityNames: ['legs', 'floor'],
    text: "Copying a person's walking pose joint for joint, with the person's 90 cm hip height, onto a robot whose legs are 75% as long makes its feet float 23 cm above the floor; only at 100% do they land exactly.",
  },
  {
    component: 'RobotsPerGpu',
    file: 'components/interactive/robots-per-gpu.tsx',
    route: '/rl-sim2real/parallel-sim-rl/',
    quantityNames: ['robots', 'GPU'],
    text: '16,384 simulated robots practice at once, the most on one workstation GPU, which is 128 times the 128 typical of CPU simulators; each square in the grid stands for 128 robots.',
  },
  {
    component: 'NewtonSolvers',
    file: 'components/interactive/newton-solvers.tsx',
    route: '/rl-sim2real/parallel-sim-rl/',
    quantityNames: ['solvers'],
    text: "Newton routes robot arms and legs to MuJoCo Warp, which handles jointed robots in generalized coordinates; the drawing shows 4 of the 8 solvers NVIDIA's overview lists behind one interface.",
  },
  {
    component: 'ReplayReuse',
    file: 'components/interactive/replay-reuse.tsx',
    route: '/rl-sim2real/rl-for-robotics/',
    quantityNames: ['batch', 'rounds'],
    text: 'After 6 rounds of collecting, an on-policy learner like PPO updates from only the newest batch, 1 of 6, and has discarded the other 5 after a few passes each; an off-policy learner would still hold all 6.',
  },
  {
    component: 'HindsightRelabel',
    file: 'components/interactive/hindsight-relabel.tsx',
    route: '/rl-sim2real/rl-for-robotics/',
    quantityNames: ['reward'],
    text: 'Judged against the goal it was given, the recorded push misses and earns a reward of 0; relabeled with the spot where the puck ended, the same push earns 1, so 1 missed push also yields 1 success to learn from.',
  },
  {
    component: 'ScannedTwinCheck',
    file: 'components/interactive/scanned-twin-check.tsx',
    route: '/rl-sim2real/sim2real-transfer/',
    quantityNames: ['success', 'correlations'],
    text: "Across nine navigation policies, success in simulation correlated with success on the real robot at 0.18, against 0.844 after tuning. Both measured correlations fall on the positive half of the scale. At 1, the scores lie on a rising straight line and may still differ in absolute value.",
  },  {
    component: 'CubeTrials',
    file: 'components/interactive/cube-trials.tsx',
    route: '/rl-sim2real/why-rl-locomotion/',
    quantityNames: ['trials'],
    text: describeCubeTrials(DEFAULT_CUBE_TARGET.steps),
  },
  {
    component: 'DemoOrSim',
    file: 'components/interactive/demo-or-sim.tsx',
    route: '/rl-sim2real/why-rl-locomotion/',
    quantityNames: ['contact model'],
    text: 'ANYmal learned to walk on flat ground in under 4 minutes of simulator training. Its policy relied on the simulated contact model. ACT learned from real contact during demonstrations and inserted the battery in 24 of 25 physical trials.',
  },

  {
    component: 'Ros2PolicyLayout',
    file: 'components/interactive/ros2-policy-layout.tsx',
    route: '/classical/ros2-for-ml-engineers/',
    quantityNames: ['nodes', 'messages'],
    text: 'In this example, 6 ROS 2 nodes connect the sensors to the motors. Sensor messages use best-effort delivery. The policy sends proposed actions reliably and keeps the last 10 messages. The command gate checks each action before it reaches the controller.',
  },
  {
    component: 'QosQueueAge',
    file: 'components/interactive/qos-queue-age.tsx',
    route: '/classical/ros2-for-ml-engineers/',
    quantityNames: ['queue', 'age'],
    text: 'A queue with room for 10 has received 10 frames at 30 frames per second. Reading frame 1 as the newest arrives gives it an age of 300 milliseconds.',
  },
  {
    component: 'Ros2Interfaces',
    file: 'components/interactive/ros2-interfaces.tsx',
    route: '/classical/ros2-for-ml-engineers/',
    quantityNames: ['messages', 'topic'],
    text: "Through an action, the task manager and the cup-fetching program exchange 4 messages: a goal, progress updates and a result, and it can be canceled. A topic carries 4 pictures one way, a service 2 messages and an action 4.",
  },
  {
    component: 'RrtExplorer',
    file: 'components/interactive/rrt-explorer.tsx',
    route: '/classical/motion-planning/',
    quantityNames: ['iteration', 'nodes'],
    text: 'The RRT tree is at iteration 288 of 288 with 289 nodes and status goal reached at iteration 288; the highlighted start-to-goal path measures 124.2 units after a branch first reached the goal at iteration 288.',
  },
  {
    component: 'PlanarFkArm',
    file: 'components/interactive/planar-fk-arm.tsx',
    route: '/classical/kinematics/',
    quantityNames: ['hand', 'degrees'],
    text: 'With the shoulder at 110 degrees, the elbow at -45 degrees and the wrist at -35 degrees, the hand sits at x +0.45, y +1.89 link units from the shoulder; the three links are 1.00, 0.75 and 0.55 long.',
  },
  {
    component: 'CompoundingErrorRollout',
    file: 'components/interactive/compounding-error.tsx',
    route: '/manipulation/bc-foundations/',
    quantityNames: ['toy slip', 'last gap'],
    text: 'The rollout uses one move per decision and a toy slip of 5.0%. Periodic pullback is off. Across 240 moves the gaps add up to 1505 toy units. The last gap is 12.7.',
  },
  {
    component: 'RecedingHorizon',
    file: 'components/interactive/receding-horizon.tsx',
    route: '/manipulation/diffusion-policy/',
    quantityNames: ['plans', 'steps'],
    text: '4 plans start in 32 steps. The reader uses 8 of 16 rows per plan, then plans again after 0.8 s. It sets aside 8 unused rows per strip.',
  },
  {
    component: 'ActionTokenizationBin',
    file: 'components/interactive/action-tokenization.tsx',
    route: '/manipulation/vla-models/',
    quantityNames: ['bin', 'action'],
    text: 'At moment 8 the forward/back action command -0.0561 falls in bin 120. The decoder uses the bin centre, -0.0586, a change of -0.0025 from the command. The 256 bins span -1 to 1 in equal widths.',
  },
  {
    component: 'FlowMatchingTrajectory',
    file: 'components/interactive/flow-matching-trajectory.tsx',
    route: '/manipulation/pi-line/',
    quantityNames: ['steps', 'distance'],
    text: 'With 10 Euler steps the followed random start ends inside its circle of good moves. Over 48 random starts the average distance to the intended move is 0.05, against 0.51 for one jump; a circle has a radius of 0.56.',
  },
  {
    component: 'MotInsulation',
    file: 'components/interactive/mot-insulation.tsx',
    route: '/manipulation/knowledge-insulation/',
    quantityNames: ['backbone', 'expert'],
    text: 'Backward pass at depth 8 of 8. Closed valves keep the action expert’s gradient inside the slim column. Expert gradients reach 0 of 8 illustrated backbone layers.',
  },
  {
    component: 'CrossEmbodimentStrategies',
    file: 'components/interactive/cross-embodiment-strategies.tsx',
    route: '/manipulation/cross-embodiment/',
    quantityNames: ['human', 'slots'],
    text: 'Shared relative end-effector space is illustrated with 8 shared slots. N1.7 reports 20K hours of EgoScale human video; EgoScale separately uses wrist deltas, hand joint targets and aligned mid-training. These operations are not implemented by the strips.',
  },
  {
    component: 'HierarchyTimescales',
    file: 'components/interactive/hierarchy-timescales.tsx',
    route: '/manipulation/hierarchical/',
    quantityNames: ['playhead', 'lanes'],
    text: 'π0.5 by Physical Intelligence at playhead 2000 ms of 2000 ms has 4 timescale lanes with 105 updates fired; the 50 Hz Motor commands lane ticks 50 times (schematic) during one Subtask prediction update at ~1 Hz (schematic).',
  },
  {
    component: 'ContactGeometry',
    file: 'components/interactive/contact-geometry.tsx',
    route: '/rl-sim2real/why-rl-locomotion/',
    quantityNames: ['error', 'clearance'],
    text: 'Locomotion at 2.0 mm of contact-model error stays stable: all 4 paws stay loaded as the front pair steps down to the real floor, inside the 20 mm a gait absorbs, with 18.0 mm of margin left. The peg at the same error jams on the edge of the real hole, past its 0.5 mm clearance, so its 14 distributed contacts cannot absorb millimeters the way a gait can.',
  },
  {
    component: 'TeacherStudent',
    file: 'components/interactive/teacher-student.tsx',
    route: '/rl-sim2real/sim2real-transfer/',
    quantityNames: ['heights', 'degradation'],
    text: "At 15 percent sensor degradation, 21 of 24 pins returned heights and 3 stayed parked. The mean absolute error across the returned heights is 0.8 cm.",
  },
  {
    component: 'WbcDecomposition',
    file: 'components/interactive/wbc-decomposition.tsx',
    route: '/rl-sim2real/humanoid-wbc/',
    quantityNames: ['layers', 'actuators'],
    text: 'Figure Helix 02 has 3 control layers. S1 sets joint targets at 200 Hz. S0 drives the actuators at 1000 Hz to maintain balance as the robot moves.',
  },
  {
    component: 'PerceptionLatency',
    file: 'components/interactive/perception-latency.tsx',
    route: '/adjacent/drones/',
    quantityNames: ['latency', 'speed'],
    text: 'At 70 ms of perception latency and 25 m/s² sideways acceleration, the model speed limit is 19.21 m/s. The delay and the 346 ms swerve use all 416 ms available, with no time to spare.',
  },
  {
    component: 'AppearancePhysicsPush',
    file: 'components/interactive/appearance-physics-push.tsx',
    route: '/world-models/generative-sim/',
    quantityNames: ['picture', 'push'],
    text: 'With only the picture, a push of 4 newtons leaves the mug at 0 centimeters: a picture has no shape, weight or friction for a solver to push against.',
  },
  {
    component: 'PiGenerationTimeline',
    file: 'components/interactive/pi-generation-timeline.tsx',
    route: '/manipulation/pi-line/',
    quantityNames: ['generations', 'weights'],
    text: "The π line contains 8 generations, with source months from Oct 2024 to Dec 2026. π0.6-MEM, a Mar 2026 add-on to π0.6, is listed beside the timeline, not plotted. The downloadable bracket ends at π0.5, the newest model openpi lists; it lists none of the 5 later entries. Selected now is π0 (PaliGemma 3B + 300M action expert, weights listed in openpi).",
  },
  {
    component: 'GeneralistReleaseTimeline',
    file: 'components/interactive/generalist-release-timeline.tsx',
    route: '/manipulation/generalist-policies/',
    quantityNames: ['records', 'month', 'checkpoint'],
    text: `${GENERALIST_RELEASES.length} of ${GENERALIST_RELEASES.length} records are shown by source month. Currently selected is Helix from Figure. Its checkpoint is unverified. The source format is lab blog, vendor-reported.`,
  },
  {
    component: 'JepaPlanning',
    file: 'components/interactive/jepa-planning.tsx',
    route: '/world-models/jepa/',
    quantityNames: ['latent', 'distance'],
    text: 'After 2 moves, the latent distance to the goal (cup in hand) is 0.443. That leaves 55% of the starting distance of 0.813. The planner compares 24 possible next moves.',
  },
  {
    component: 'ActionConditioning',
    file: 'components/interactive/action-conditioning.tsx',
    route: '/world-models/generative-video/',
    quantityNames: ['sensitivity', 'realism'],
    text: "With a model that follows commands, push left and push right lead to different futures across 4 imagined frames. The action sensitivity is 0.375, above the 0.30 threshold. The illustrative realism score is 0.91. Two different futures. The movements match both commands.",
  },
  {
    component: 'RewardShaping',
    file: 'components/interactive/reward-shaping.tsx',
    route: '/rl-sim2real/reward-design-mpc/',
    quantityNames: ['reward terms', 'total'],
    text: 'The 12 reward terms give an illustrative total of -5.52 per step. The model draws a balanced trot. Torque (0.8) and air time (0.6) are both below 2.5, the threshold at this velocity-tracking weight.',
  },
  {
    component: 'WmDisambiguator',
    file: 'components/interactive/wm-disambiguator.tsx',
    route: '/world-models/taxonomy/',
    quantityNames: ['latent', 'reward'],
    text: 'Latent dynamics (Dreamer-style) predicts the next latent state, reward and whether the episode continues. In this drawing, 3 of the 6 examples show a compressed summary. Example uses include policy learning.',
  },
  {
    component: 'DeploymentEconomics',
    file: 'components/interactive/deployment-economics.tsx',
    route: '/data-hardware/industrial-deployment/',
    quantityNames: ['months', 'clearing'],
    text: describePayback(CELL_DEFAULTS),
  },
  {
    component: 'GearRatioBench',
    file: 'components/interactive/gear-ratio-bench.tsx',
    route: '/data-hardware/hardware-taxonomy/',
    quantityNames: ['torque', 'speed'],
    text: 'At 5.8 to 1, peak joint torque is 14 newton-meters at rest. With the weights off, the unloaded speed is 517 turns a minute. The rotor contributes 34 times its own inertia at the joint.',
  },
];
