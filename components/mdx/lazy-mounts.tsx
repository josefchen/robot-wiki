'use client';

import dynamic from 'next/dynamic';

/**
 * Lazily loaded client components for article MDX.
 *
 * Each export wraps one client component in `next/dynamic`. The calls live
 * in this Client Component module on purpose: the Next.js lazy-loading
 * guide notes that a Server Component dynamically importing a Client
 * Component is not code split, while an `import()` inside a Client
 * Component becomes its own chunk. Articles reach these wrappers through
 * components/mdx/article-mounts.tsx (lib/recma-lazy-mounts.mjs rewrites
 * their widget imports there), so an article downloads only the widgets it
 * renders instead of one chunk holding every widget on the site.
 *
 * `ssr` stays on and no `loading` component is declared, so there is no
 * Suspense fallback: prerendering waits for the module and writes the same
 * markup an eager import would, the server preloads the chunk from the
 * page head, and hydration picks the component up once it arrives. The
 * server HTML stays in place meanwhile, so nothing shifts.
 *
 * One entry per module: the loader must name its import literally (the
 * bundler cannot split a computed specifier). tests/unit/article-mounts.test.ts
 * checks that every widget in components/interactive/ has an entry here
 * whose specifier and export name match the module it wraps.
 */

export const ActionConditioning = dynamic(() =>
  import('@/components/interactive/action-conditioning').then((m) => m.ActionConditioning),
);
export const ActionTokenization = dynamic(() =>
  import('@/components/interactive/action-tokenization').then((m) => m.ActionTokenization),
);
export const ActuatorGap = dynamic(() =>
  import('@/components/interactive/actuator-gap').then((m) => m.ActuatorGap),
);
export const AdvantageScrubber = dynamic(() =>
  import('@/components/interactive/advantage-scrubber').then((m) => m.AdvantageScrubber),
);
export const AppearancePhysicsPush = dynamic(() =>
  import('@/components/interactive/appearance-physics-push').then((m) => m.AppearancePhysicsPush),
);
export const AvSafetyMiles = dynamic(() =>
  import('@/components/interactive/av-safety-miles').then((m) => m.AvSafetyMiles),
);
export const BearCaseLock = dynamic(() =>
  import('@/components/interactive/bear-case-lock').then((m) => m.BearCaseLock),
);
export const CalibrationChain = dynamic(() =>
  import('@/components/interactive/calibration-chain').then((m) => m.CalibrationChain),
);
export const ChunkBuffer = dynamic(() =>
  import('@/components/interactive/chunk-buffer').then((m) => m.ChunkBuffer),
);
export const ChunkSizeCurve = dynamic(() =>
  import('@/components/interactive/chunk-size-curve').then((m) => m.ChunkSizeCurve),
);
export const CollaborativeOperationModes = dynamic(() =>
  import('@/components/interactive/collaborative-operation-modes').then((m) => m.CollaborativeOperationModes),
);
export const ComparisonMatrix = dynamic(() =>
  import('@/components/interactive/comparison-matrix').then((m) => m.ComparisonMatrix),
);
export const CompoundingError = dynamic(() =>
  import('@/components/interactive/compounding-error').then((m) => m.CompoundingError),
);
export const ContactGeometry = dynamic(() =>
  import('@/components/interactive/contact-geometry').then((m) => m.ContactGeometry),
);
export const ControlLoopBudget = dynamic(() =>
  import('@/components/interactive/control-loop-budget').then((m) => m.ControlLoopBudget),
);
export const CrossEmbodimentStrategies = dynamic(() =>
  import('@/components/interactive/cross-embodiment-strategies').then((m) => m.CrossEmbodimentStrategies),
);
export const CubeTrials = dynamic(() =>
  import('@/components/interactive/cube-trials').then((m) => m.CubeTrials),
);
export const DataPriceLadder = dynamic(() =>
  import('@/components/interactive/data-price-ladder').then((m) => m.DataPriceLadder),
);
export const DataScaleChart = dynamic(() =>
  import('@/components/interactive/data-scale-chart').then((m) => m.DataScaleChart),
);
export const DatasetTable = dynamic(() =>
  import('@/components/interactive/dataset-table').then((m) => m.DatasetTable),
);
export const DatasetRunsHours = dynamic(() =>
  import('@/components/interactive/dataset-runs-hours').then((m) => m.DatasetRunsHours),
);
export const DeltaFrame = dynamic(() =>
  import('@/components/interactive/delta-frame').then((m) => m.DeltaFrame),
);
export const DemoOrSim = dynamic(() =>
  import('@/components/interactive/demo-or-sim').then((m) => m.DemoOrSim),
);
export const DeploymentDashboard = dynamic(() =>
  import('@/components/interactive/deployment-dashboard').then((m) => m.DeploymentDashboard),
);export const DeploymentEconomics = dynamic(() =>
  import('@/components/interactive/deployment-economics').then((m) => m.DeploymentEconomics),
);
export const DroneChampionsTimeline = dynamic(() =>
  import('@/components/interactive/drone-champions-timeline').then((m) => m.DroneChampionsTimeline),
);
export const DroneDeliveryCounts = dynamic(() =>
  import('@/components/interactive/drone-delivery-counts').then((m) => m.DroneDeliveryCounts),
);
export const EgoScaleScaling = dynamic(() =>
  import('@/components/interactive/egoscale-scaling').then((m) => m.EgoScaleScaling),
);
export const EurekaLoop = dynamic(() =>
  import('@/components/interactive/eureka-loop').then((m) => m.EurekaLoop),
);
export const ExcavatorPractice = dynamic(() =>
  import('@/components/interactive/excavator-practice').then((m) => m.ExcavatorPractice),
);
export const ExecutionModes = dynamic(() =>
  import('@/components/interactive/execution-modes').then((m) => m.ExecutionModes),
);
export const ExplainerFigure = dynamic(() =>
  import('@/components/explainers/explainer-figure').then((m) => m.ExplainerFigure),
);
export const ExpoFtResults = dynamic(() =>
  import('@/components/interactive/expo-ft-results').then((m) => m.ExpoFtResults),
);
export const FlowMatchingTrajectory = dynamic(() =>
  import('@/components/interactive/flow-matching-trajectory').then((m) => m.FlowMatchingTrajectory),
);
export const FrictionTransfer = dynamic(() =>
  import('@/components/interactive/friction-transfer').then((m) => m.FrictionTransfer),
);
export const FundingHumanoidCounts = dynamic(() =>
  import('@/components/interactive/funding-humanoid-counts').then((m) => m.FundingHumanoidCounts),
);
export const GaitDiagram = dynamic(() =>
  import('@/components/interactive/gait-diagram').then((m) => m.GaitDiagram),
);
export const GearRatioBench = dynamic(() =>
  import('@/components/interactive/gear-ratio-bench').then((m) => m.GearRatioBench),
);
export const GeneralistReleaseTimeline = dynamic(() =>
  import('@/components/interactive/generalist-release-timeline').then((m) => m.GeneralistReleaseTimeline),
);
export const GraspWrenchLab = dynamic(() =>
  import('@/components/interactive/grasp-wrench-lab').then((m) => m.GraspWrenchLab),
);
export const HandComparison = dynamic(() =>
  import('@/components/interactive/hand-comparison').then((m) => m.HandComparison),
);
export const HandEyePoses = dynamic(() =>
  import('@/components/interactive/hand-eye-poses').then((m) => m.HandEyePoses),
);
export const HandMotionShare = dynamic(() =>
  import('@/components/interactive/hand-motion-share').then((m) => m.HandMotionShare),
);
export const HardwareGuide = dynamic(() =>
  import('@/components/interactive/hardware-guide').then((m) => m.HardwareGuide),
);
export const HardwarePriceLadder = dynamic(() =>
  import('@/components/interactive/hardware-price-ladder').then((m) => m.HardwarePriceLadder),
);
export const HelixClockwork = dynamic(() =>
  import('@/components/interactive/helix-clockwork').then((m) => m.HelixClockwork),
);
export const HelixZeroShotSuccess = dynamic(() =>
  import('@/components/interactive/helix-zero-shot-success').then((m) => m.HelixZeroShotSuccess),
);
export const HierarchyTimescales = dynamic(() =>
  import('@/components/interactive/hierarchy-timescales').then((m) => m.HierarchyTimescales),
);
export const HindsightRelabel = dynamic(() =>
  import('@/components/interactive/hindsight-relabel').then((m) => m.HindsightRelabel),
);
export const HumanoidPickHeight = dynamic(() =>
  import('@/components/interactive/humanoid-pick-height').then((m) => m.HumanoidPickHeight),
);
export const ImpedancePress = dynamic(() =>
  import('@/components/interactive/impedance-press').then((m) => m.ImpedancePress),
);
export const ImpedanceContactLab = dynamic(() =>
  import('@/components/interactive/impedance-contact-lab').then((m) => m.ImpedanceContactLab),
);
export const JepaPlanning = dynamic(() =>
  import('@/components/interactive/jepa-planning').then((m) => m.JepaPlanning),
);
export const KinematicTwin = dynamic(() =>
  import('@/components/interactive/kinematic-twin').then((m) => m.KinematicTwin),
);
export const LatencyComparison = dynamic(() =>
  import('@/components/interactive/latency-comparison').then((m) => m.LatencyComparison),
);
export const LatentImagination = dynamic(() =>
  import('@/components/interactive/latent-imagination').then((m) => m.LatentImagination),
);
export const LinearizationGap = dynamic(() =>
  import('@/components/interactive/linearization-gap').then((m) => m.LinearizationGap),
);
export const LoopClosure = dynamic(() =>
  import('@/components/interactive/loop-closure').then((m) => m.LoopClosure),
);
export const MilestonesWatchlist = dynamic(() =>
  import('@/components/interactive/milestones-watchlist').then((m) => m.MilestonesWatchlist),
);
export const MotInsulation = dynamic(() =>
  import('@/components/interactive/mot-insulation').then((m) => m.MotInsulation),
);
export const MotionPantograph = dynamic(() =>
  import('@/components/interactive/motion-pantograph').then((m) => m.MotionPantograph),
);
export const MpcVsRl = dynamic(() =>
  import('@/components/interactive/mpc-vs-rl').then((m) => m.MpcVsRl),
);
export const NewtonSolvers = dynamic(() =>
  import('@/components/interactive/newton-solvers').then((m) => m.NewtonSolvers),
);
export const NoiseOrEdit = dynamic(() =>
  import('@/components/interactive/noise-or-edit').then((m) => m.NoiseOrEdit),
);
export const OfflineValueOverreach = dynamic(() =>
  import('@/components/interactive/offline-value-overreach').then((m) => m.OfflineValueOverreach),
);
export const PendulumController = dynamic(() =>
  import('@/components/interactive/pendulum-controller').then((m) => m.PendulumController),
);
export const PerceptionErrorBudget = dynamic(() =>
  import('@/components/interactive/perception-error-budget').then((m) => m.PerceptionErrorBudget),
);
export const PerceptionLatency = dynamic(() =>
  import('@/components/interactive/perception-latency').then((m) => m.PerceptionLatency),
);
export const PiGenerationTimeline = dynamic(() =>
  import('@/components/interactive/pi-generation-timeline').then((m) => m.PiGenerationTimeline),
);
export const PlanarFkArm = dynamic(() =>
  import('@/components/interactive/planar-fk-arm').then((m) => m.PlanarFkArm),
);
export const PlannerExploit = dynamic(() =>
  import('@/components/interactive/planner-exploit').then((m) => m.PlannerExploit),
);
export const QosQueueAge = dynamic(() =>
  import('@/components/interactive/qos-queue-age').then((m) => m.QosQueueAge),
);
export const RealRobotRlGains = dynamic(() =>
  import('@/components/interactive/real-robot-rl-gains').then((m) => m.RealRobotRlGains),
);
export const RecedingHorizon = dynamic(() =>
  import('@/components/interactive/receding-horizon').then((m) => m.RecedingHorizon),
);
export const ReliabilityCompounding = dynamic(() =>
  import('@/components/interactive/reliability-compounding').then((m) => m.ReliabilityCompounding),
);
export const ReplayReuse = dynamic(() =>
  import('@/components/interactive/replay-reuse').then((m) => m.ReplayReuse),
);
export const RetargetingGap = dynamic(() =>
  import('@/components/interactive/retargeting-gap').then((m) => m.RetargetingGap),
);
export const RewardShaping = dynamic(() =>
  import('@/components/interactive/reward-shaping').then((m) => m.RewardShaping),
);
export const RobotsPerGpu = dynamic(() =>
  import('@/components/interactive/robots-per-gpu').then((m) => m.RobotsPerGpu),
);
export const Ros2Interfaces = dynamic(() =>
  import('@/components/interactive/ros2-interfaces').then((m) => m.Ros2Interfaces),
);
export const RrtExplorer = dynamic(() =>
  import('@/components/interactive/rrt-explorer').then((m) => m.RrtExplorer),
);
export const Ros2PolicyLayout = dynamic(() =>
  import('@/components/interactive/ros2-policy-layout').then((m) => m.Ros2PolicyLayout),
);
export const SampleEfficiencyLedger = dynamic(() =>
  import('@/components/interactive/sample-efficiency-ledger').then((m) => m.SampleEfficiencyLedger),
);
export const SafetyFilterFence = dynamic(() =>
  import('@/components/interactive/safety-filter-fence').then((m) => m.SafetyFilterFence),
);
export const SafetyRulesTimeline = dynamic(() =>
  import('@/components/interactive/safety-rules-timeline').then((m) => m.SafetyRulesTimeline),
);
export const ScannedTwinCheck = dynamic(() =>
  import('@/components/interactive/scanned-twin-check').then((m) => m.ScannedTwinCheck),
);
export const ScopeFollow = dynamic(() =>
  import('@/components/interactive/scope-follow').then((m) => m.ScopeFollow),
);
export const SceneRepresentationLadder = dynamic(() =>
  import('@/components/interactive/scene-representation-ladder').then((m) => m.SceneRepresentationLadder),
);
export const SceneSplit = dynamic(() =>
  import('@/components/interactive/scene-split').then((m) => m.SceneSplit),
);
export const FreeFloatingArm = dynamic(() =>
  import('@/components/interactive/free-floating-arm').then((m) => m.FreeFloatingArm),
);
export const SpaceLatencyLadder = dynamic(() =>
  import('@/components/interactive/space-latency-ladder').then((m) => m.SpaceLatencyLadder),
);
export const UnderwaterLinkTimes = dynamic(() =>
  import('@/components/interactive/underwater-link-times').then((m) => m.UnderwaterLinkTimes),
);
export const SurgicalAutonomyLadder = dynamic(() =>
  import('@/components/interactive/surgical-autonomy-ladder').then((m) => m.SurgicalAutonomyLadder),
);
export const TeacherStudent = dynamic(() =>
  import('@/components/interactive/teacher-student').then((m) => m.TeacherStudent),
);
export const TerrainCurriculum = dynamic(() =>
  import('@/components/interactive/terrain-curriculum').then((m) => m.TerrainCurriculum),
);
export const TeleopRigMatrix = dynamic(() =>
  import('@/components/interactive/teleop-rig-matrix').then((m) => m.TeleopRigMatrix),
);
export const ThesisExplorer = dynamic(() =>
  import('@/components/interactive/thesis-explorer').then((m) => m.ThesisExplorer),
);
export const TimeOffsetMiss = dynamic(() =>
  import('@/components/interactive/time-offset-miss').then((m) => m.TimeOffsetMiss),
);
export const TorqueCalculator = dynamic(() =>
  import('@/components/interactive/torque-calculator').then((m) => m.TorqueCalculator),
);
export const TrialTally = dynamic(() =>
  import('@/components/interactive/trial-tally').then((m) => m.TrialTally),
);
export const TrajectoryStitching = dynamic(() =>
  import('@/components/interactive/trajectory-stitching').then((m) => m.TrajectoryStitching),
);
export const TrainingTimeChart = dynamic(() =>
  import('@/components/interactive/training-time-chart').then((m) => m.TrainingTimeChart),
);
export const LeRobotFileLayout = dynamic(() =>
  import('@/components/interactive/lerobot-file-layout').then((m) => m.LeRobotFileLayout),
);
export const OnePictureRead = dynamic(() =>
  import('@/components/interactive/one-picture-read').then((m) => m.OnePictureRead),
);
export const PolicyPlanTimes = dynamic(() =>
  import('@/components/interactive/policy-plan-times').then((m) => m.PolicyPlanTimes),
);
export const WorldActionPlanTimes = dynamic(() =>
  import('@/components/interactive/world-action-plan-times').then((m) => m.WorldActionPlanTimes),
);
export const SimulatedAgainstPhysical = dynamic(() =>
  import('@/components/interactive/simulated-against-physical').then((m) => m.SimulatedAgainstPhysical),
);
export const AstraDexterousTasks = dynamic(() =>
  import('@/components/interactive/astra-dexterous-tasks').then((m) => m.AstraDexterousTasks),
);
export const NewtonSpeedByTask = dynamic(() =>
  import('@/components/interactive/newton-speed-by-task').then((m) => m.NewtonSpeedByTask),
);
export const MujocoSpeedByVersion = dynamic(() =>
  import('@/components/interactive/mujoco-speed-by-version').then((m) => m.MujocoSpeedByVersion),
);
export const CosmosTrainingGains = dynamic(() =>
  import('@/components/interactive/cosmos-training-gains').then((m) => m.CosmosTrainingGains),
);
export const HomeRobotShipments = dynamic(() =>
  import('@/components/interactive/home-robot-shipments').then((m) => m.HomeRobotShipments),
);
export const RoboticsGrowth2026 = dynamic(() =>
  import('@/components/interactive/robotics-growth-2026').then((m) => m.RoboticsGrowth2026),
);
export const CobotContactSpeed = dynamic(() =>
  import('@/components/interactive/cobot-contact-speed').then((m) => m.CobotContactSpeed),
);
export const GripperFamilies = dynamic(() =>
  import('@/components/interactive/gripper-families').then((m) => m.GripperFamilies),
);
export const UmiCollectionRates = dynamic(() =>
  import('@/components/interactive/umi-collection-rates').then((m) => m.UmiCollectionRates),
);
export const WbcDecomposition = dynamic(() =>
  import('@/components/interactive/wbc-decomposition').then((m) => m.WbcDecomposition),
);
export const WmDisambiguator = dynamic(() =>
  import('@/components/interactive/wm-disambiguator').then((m) => m.WmDisambiguator),
);
export const PolicyChunkingTable = dynamic(() =>
  import('@/components/mdx/policy-chunking-table').then((m) => m.PolicyChunkingTable),
);
export const RlMethodsTable = dynamic(() =>
  import('@/components/mdx/rl-methods-table').then((m) => m.RlMethodsTable),
);

// Motion-language scenes: client components outside components/interactive/
// that articles import directly; each splits into its own chunk and keeps
// its server-rendered poster (same markup as an eager import).
export const KeypointString = dynamic(() =>
  import('@/components/interactive/keypoint-string').then((m) => m.KeypointString),
);
export const KalmanPredictUpdate = dynamic(() =>
  import('@/components/motion/scenes/kalman-predict-update').then((m) => m.KalmanPredictUpdate),
);
export const DiffusionDenoising = dynamic(() =>
  import('@/components/motion/scenes/diffusion-denoising').then((m) => m.DiffusionDenoising),
);
export const BatchScale = dynamic(() =>
  import('@/components/motion/scenes/batch-scale').then((m) => m.BatchScale),
);
export const GaitSupport = dynamic(() =>
  import('@/components/motion/scenes/gait-support').then((m) => m.GaitSupport),
);
export const JamOverhead = dynamic(() =>
  import('@/components/motion/scenes/jam-overhead').then((m) => m.JamOverhead),
);
export const TactileSlip = dynamic(() =>
  import('@/components/motion/scenes/tactile-slip').then((m) => m.TactileSlip),
);
export const SpotSpray = dynamic(() =>
  import('@/components/motion/scenes/spot-spray').then((m) => m.SpotSpray),
);
export const TwoFutures = dynamic(() =>
  import('@/components/motion/scenes/two-futures').then((m) => m.TwoFutures),
);
export const LayoutPrinter = dynamic(() =>
  import('@/components/motion/scenes/layout-printer').then((m) => m.LayoutPrinter),
);
export const NextView = dynamic(() =>
  import('@/components/motion/scenes/next-view').then((m) => m.NextView),
);
export const MapError = dynamic(() =>
  import('@/components/motion/scenes/map-error').then((m) => m.MapError),
);
export const FootImpact = dynamic(() =>
  import('@/components/motion/scenes/foot-impact').then((m) => m.FootImpact),
);
export const HeadMotion = dynamic(() =>
  import('@/components/motion/scenes/head-motion').then((m) => m.HeadMotion),
);
export const GelSkin = dynamic(() =>
  import('@/components/motion/scenes/gel-skin').then((m) => m.GelSkin),
);
export const TruckDispatch = dynamic(() =>
  import('@/components/motion/scenes/truck-dispatch').then((m) => m.TruckDispatch),
);
export const LookAgain = dynamic(() =>
  import('@/components/motion/scenes/look-again').then((m) => m.LookAgain),
);
export const ReachBalance = dynamic(() =>
  import('@/components/motion/scenes/reach-balance').then((m) => m.ReachBalance),
);
export const Handoff = dynamic(() =>
  import('@/components/motion/scenes/handoff').then((m) => m.Handoff),
);
export const SpiralSearch = dynamic(() =>
  import('@/components/motion/scenes/spiral-search').then((m) => m.SpiralSearch),
);
export const ClothUnfold = dynamic(() =>
  import('@/components/motion/scenes/cloth-unfold').then((m) => m.ClothUnfold),
);
export const ParkedOff = dynamic(() =>
  import('@/components/motion/scenes/parked-off').then((m) => m.ParkedOff),
);
export const ThinWall = dynamic(() =>
  import('@/components/motion/scenes/thin-wall').then((m) => m.ThinWall),
);
export const FinRay = dynamic(() =>
  import('@/components/motion/scenes/fin-ray').then((m) => m.FinRay),
);
export const SameMiss = dynamic(() =>
  import('@/components/motion/scenes/same-miss').then((m) => m.SameMiss),
);
export const GearPlay = dynamic(() =>
  import('@/components/motion/scenes/gear-play').then((m) => m.GearPlay),
);
export const VanWaits = dynamic(() =>
  import('@/components/motion/scenes/van-waits').then((m) => m.VanWaits),
);
export const SpoonDrop = dynamic(() =>
  import('@/components/motion/scenes/spoon-drop').then((m) => m.SpoonDrop),
);
export const TwoCups = dynamic(() =>
  import('@/components/motion/scenes/two-cups').then((m) => m.TwoCups),
);
export const PaidHour = dynamic(() =>
  import('@/components/motion/scenes/paid-hour').then((m) => m.PaidHour),
);
export const ThreeClips = dynamic(() =>
  import('@/components/motion/scenes/three-clips').then((m) => m.ThreeClips),
);
export const SameCommand = dynamic(() =>
  import('@/components/motion/scenes/same-command').then((m) => m.SameCommand),
);
export const ImaginedPushes = dynamic(() =>
  import('@/components/motion/scenes/imagined-pushes').then((m) => m.ImaginedPushes),
);
export const SharedMove = dynamic(() =>
  import('@/components/motion/scenes/shared-move').then((m) => m.SharedMove),
);
export const ExpertMarks = dynamic(() =>
  import('@/components/motion/scenes/expert-marks').then((m) => m.ExpertMarks),
);
export const SteerByPicture = dynamic(() =>
  import('@/components/motion/scenes/steer-by-picture').then((m) => m.SteerByPicture),
);

// The clip player: no scene model or rAF loop, just a native video under
// the instrument chrome; still its own chunk so a page with no clip
// never loads it.
export const Clip = dynamic(() =>
  import('@/components/motion/clip').then((m) => m.Clip),
);

export const ModelBasedLoop = dynamic(() =>
  import('@/components/interactive/model-based-loop').then((m) => m.ModelBasedLoop),
);

export const WorldModelEvaluationLadder = dynamic(() =>
  import('@/components/interactive/world-model-evaluation-ladder').then((m) => m.WorldModelEvaluationLadder),
);

export const WorldModelOutputTimes = dynamic(() =>
  import('@/components/interactive/world-model-output-times').then((m) => m.WorldModelOutputTimes),
);
