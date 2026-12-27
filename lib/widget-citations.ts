/**
 * Which citation records each client widget may render, resolved on the
 * server.
 *
 * Twenty interactive widgets link to primary sources, either from their
 * rows or through inline <CiteRef> chips. They used to import the whole
 * citation registry (data/citations.ts) into the browser, directly or via
 * the MDX chip resolver, to look up a handful of ids; the registry is the
 * site's entire bibliography, so every page mounting one of them
 * downloaded all of it.
 *
 * Now the article mount registry (components/mdx/article-mounts.tsx)
 * resolves each widget's records here, at build time, and hands them to
 * the widget through CitationRecordsProvider
 * (components/article/citation-records.tsx).
 *
 * Row-driven entries derive their ids from the same data rows the widget
 * reads, so adding a row adds its source automatically. A widget that looks
 * up an id its entry did not supply throws outside production, which the
 * widget's component tests (rendered through the same records) catch, and
 * tests/unit/widget-citations.test.tsx reads every literal chip id and
 * every lookup site back out of the widget sources.
 *
 * Server and test code only: importing this module from a Client
 * Component would put the registry back into the browser bundle.
 */
import type { CitationRecord } from '@/components/article/citation-records';
import { citationLabel, citationMeta, getCitation } from '@/data/citations';
import { METHODS } from '@/data/methods';
import { MILESTONES } from '@/lib/bear-case';
import { AV_SAFETY_SOURCES } from '@/lib/av-safety-miles';
import { THESES } from '@/lib/competing-theses';
import { RELATIVE_EEF_CONTEXT_CITATION_ID, STRATEGIES } from '@/lib/cross-embodiment';
import { DATASET_RUNS_HOURS } from '@/lib/dataset-runs-hours';
import { DEPLOYMENT_ROWS } from '@/lib/deployment-reality';
import { DEXTEROUS_HANDS } from '@/lib/dexterous-hands';
import { DELIVERY_SOURCES } from '@/lib/drone-deliveries';
import { CHAMPIONS_SOURCES } from '@/lib/drone-racing-champions';
import { TRANSIENT_CONTACT_LIMIT_CITATION } from '@/lib/force-limits';
import { FUNDING_HUMANOID_SOURCES } from '@/lib/funding-humanoid-counts';
import { GENERALIST_RELEASES } from '@/lib/generalist-policies';
import { LADDER_POINTS } from '@/lib/hardware-price-ladder';
import { DATA_PRICE_LADDER_SOURCES } from '@/lib/data-price-ladder';
import { HELIX_ZERO_SHOT_CITATION_ID } from '@/lib/helix-zero-shot';
import { HIERARCHY_SYSTEMS } from '@/lib/hierarchy-timescales';
import { KNOWLEDGE_INSULATION_CITATION_ID } from '@/lib/knowledge-insulation';
import { PI_GENERATIONS } from '@/lib/pi-generations';
import { GAIN_STUDIES } from '@/lib/real-robot-rl-gains';
import { SAFETY_RULE_SOURCES } from '@/lib/safety-rules-timeline';
import { SPACE_LATENCY_SOURCES } from '@/lib/space-latency';
import { UNDERWATER_LINK_SOURCES } from '@/lib/underwater-link-times';
import { LADDER_SOURCES } from '@/lib/surgical-autonomy-ladder';
import { MODEL_BASED_LOOP_SOURCES, EVALUATION_LADDER_SOURCES, WORLD_MODEL_OUTPUT_SOURCES } from '@/lib/world-model-figures';
import { UMI_RATES_CITATION_ID } from '@/lib/umi-collection-rates';
import { GRIPPER_FAMILY_SOURCES } from '@/lib/gripper-families';
import { LEROBOT_LAYOUT_SOURCES } from '@/lib/lerobot-file-layout';
import { ONE_PICTURE_READ_SOURCES } from '@/lib/one-picture-read';
import { PLAN_VIEW_SOURCE } from '@/lib/policy-plan-times';
import { WORLD_ACTION_PLAN_SOURCE } from '@/lib/world-action-plan-times';
import { SIMULATED_AGAINST_PHYSICAL_SOURCES } from '@/lib/simulated-against-physical';
import { HOME_SHIPMENTS_SOURCE } from '@/lib/home-robot-shipments';
import { NEWTON_SPEED_SOURCE } from '@/lib/newton-speed-by-task';
import { MUJOCO_SPEED_SOURCE } from '@/lib/mujoco-speed-by-version';
import { GROWTH_SOURCES } from '@/lib/robotics-growth-2026';
import { COBOT_CONTACT_SPEED_SOURCES } from '@/lib/cobot-contact-speed';
import { ASTRA_TASKS_SOURCE } from '@/lib/astra-dexterous-tasks';
import { COSMOS_TRAINING_GAINS_SOURCES } from '@/lib/cosmos-training-gains';

export const WIDGET_CITATION_IDS = {
  ModelBasedLoop: () => [...MODEL_BASED_LOOP_SOURCES],
  WorldModelEvaluationLadder: () => [...EVALUATION_LADDER_SOURCES],
  WorldModelOutputTimes: () => [...WORLD_MODEL_OUTPUT_SOURCES],

  // Row-driven source links (useCitationLookup).
  CalibrationChain: () => ['humanoid-geometric-calibration-2025', 'omnicalib-2026', 'khoshelham-kinect-2012'],
  ComparisonMatrix: () => METHODS.flatMap((method) => method.sources),
  CrossEmbodimentStrategies: () => [
    ...Object.values(STRATEGIES).map((strategy) => strategy.citationId),
    RELATIVE_EEF_CONTEXT_CITATION_ID,
  ],
  DeploymentDashboard: () => DEPLOYMENT_ROWS.map((row) => row.sourceId),
  GeneralistReleaseTimeline: () =>
    GENERALIST_RELEASES.flatMap((release) =>
      release.accessCitationId ? [release.citationId, release.accessCitationId] : [release.citationId],
    ),
  HandComparison: () =>
    DEXTEROUS_HANDS.flatMap((hand) =>
      [hand.sourceId, hand.secondarySourceId, hand.tactileSourceId].filter(
        (id): id is string => Boolean(id),
      ),
    ),
  HierarchyTimescales: () => HIERARCHY_SYSTEMS.map((system) => system.citationId),
  MotInsulation: () => [KNOWLEDGE_INSULATION_CITATION_ID],
  PiGenerationTimeline: () => ['openpi-repo-2024', ...PI_GENERATIONS.map((generation) => generation.citationId)],
  Ros2PolicyLayout: () => [
    'ros2-qos-2026',
    'tf2-docs-2026',
    'tf2-time-tutorial-2026',
    'ros2-realtime-docs-2026',
    'ros2-lifecycle-design-2015',
    'ros2-interfaces-2026',
  ],
  HandEyePoses: () => ['opencv-hand-eye-docs-2026', 'moveit-hand-eye-tutorial-2026'],
  QosQueueAge: () => ['ros2-qos-2026'],
  Ros2Interfaces: () => ['ros2-interfaces-2026'],
  TimeOffsetMiss: () => ['realtime-vla-v2-2026'],
  OfflineValueOverreach: () => ['offline-rl-tutorial-2020', 'cql-2020'],
  HumanoidPickHeight: () => ['gemini-robotics-2-2026'],
  RealRobotRlGains: () => GAIN_STUDIES.map((study) => study.citationId),
  DatasetRunsHours: () => DATASET_RUNS_HOURS.map((dataset) => dataset.citationId),
  HardwarePriceLadder: () => LADDER_POINTS.map((point) => point.citationId),
  DataPriceLadder: () => [...DATA_PRICE_LADDER_SOURCES],
  UmiCollectionRates: () => [UMI_RATES_CITATION_ID],
  LeRobotFileLayout: () => [...LEROBOT_LAYOUT_SOURCES],
  OnePictureRead: () => [...ONE_PICTURE_READ_SOURCES],
  PolicyPlanTimes: () => Object.values(PLAN_VIEW_SOURCE),
  WorldActionPlanTimes: () => [WORLD_ACTION_PLAN_SOURCE],
  SimulatedAgainstPhysical: () => [...SIMULATED_AGAINST_PHYSICAL_SOURCES],
  HomeRobotShipments: () => [HOME_SHIPMENTS_SOURCE],
  NewtonSpeedByTask: () => [NEWTON_SPEED_SOURCE],
  MujocoSpeedByVersion: () => [MUJOCO_SPEED_SOURCE],
  RoboticsGrowth2026: () => [...GROWTH_SOURCES],
  CobotContactSpeed: () => [...COBOT_CONTACT_SPEED_SOURCES],
  AstraDexterousTasks: () => [ASTRA_TASKS_SOURCE],
  CosmosTrainingGains: () => [...COSMOS_TRAINING_GAINS_SOURCES],
  GripperFamilies: () => [...GRIPPER_FAMILY_SOURCES],
  FundingHumanoidCounts: () => [...FUNDING_HUMANOID_SOURCES],
  SafetyRulesTimeline: () => [...SAFETY_RULE_SOURCES],
  HelixZeroShotSuccess: () => [HELIX_ZERO_SHOT_CITATION_ID],
  AvSafetyMiles: () => [...AV_SAFETY_SOURCES],
  SpaceLatencyLadder: () => [...SPACE_LATENCY_SOURCES],
  UnderwaterLinkTimes: () => [...UNDERWATER_LINK_SOURCES],
  SurgicalAutonomyLadder: () => [...LADDER_SOURCES],
  DroneChampionsTimeline: () => [...CHAMPIONS_SOURCES],
  DroneDeliveryCounts: () => [...DELIVERY_SOURCES],
  TrajectoryStitching: () => ['offline-rl-vs-bc-2022', 'cog-2020'],
  ActuatorGap: () => ['hwangbo-2019'],
  FrictionTransfer: () => ['tobin-2017', 'peng-2018'],
  RetargetingGap: () => ['gmr-retargeting-2025', 'h2o-2024'],
  RobotsPerGpu: () => ['rudin-2021', 'isaac-gym-2021'],
  TerrainCurriculum: () => ['rudin-2021'],
  TeacherStudent: () => ['lee-2020'],
  NewtonSolvers: () => ['state-of-simulation-2026', 'newton-manipulation-blog-2026'],
  ReplayReuse: () => ['ppo-2017', 'sutton-barto-2018'],
  HindsightRelabel: () => ['her-2017'],
  ScannedTwinCheck: () => ['kadian-2019'],
  CubeTrials: () => ['openai-rubiks-cube-2019'],
  DemoOrSim: () => ['reality-gap-survey-2026', 'rudin-2021', 'act-aloha-2023'],
  // Inline <CiteRef> chips. Row-driven chips derive from their rows; the
  // literal ids are the chips written into the widget's own JSX, which
  // tests/unit/widget-citations.test.tsx reads back out of the source.
  ImpedanceContactLab: () => [TRANSIENT_CONTACT_LIMIT_CITATION],
  MilestonesWatchlist: () => MILESTONES.flatMap((milestone) => milestone.citationIds),
  PerceptionErrorBudget: () => ['realsense-d400-datasheet-2026', 'cleargrasp-2020'],
  SampleEfficiencyLedger: () => [
    'rudin-2021',
    'daydreamer-2022',
    'haarnoja-walk-2019',
    'qt-opt-2018',
    'levine-hand-eye-2016',
  ],
  SceneRepresentationLadder: () => ['curless-levoy-1996', 'moravec-elfes-1985'],
  ThesisExplorer: () =>
    THESES.flatMap((thesis) => [...thesis.evidenceFor, ...thesis.evidenceAgainst]).flatMap(
      (evidence) => evidence.citationIds,
    ),
} satisfies Record<string, () => readonly string[]>;

export type CitingWidget = keyof typeof WIDGET_CITATION_IDS;

/**
 * Resolves ids to the records a widget renders, deduplicated in first-seen
 * order. An id missing from the registry throws: the server resolves these
 * at prerender time, so a dangling source id fails the build instead of
 * shipping a widget with a missing link.
 */
export function citationRecords(ids: Iterable<string>): CitationRecord[] {
  const records = new Map<string, CitationRecord>();
  for (const id of ids) {
    if (records.has(id)) continue;
    const citation = getCitation(id);
    if (!citation) {
      throw new Error(`widget-citations: unknown citation id "${id}"`);
    }
    records.set(id, {
      id,
      url: citation.url,
      title: citation.title,
      label: citationLabel(citation),
      meta: citationMeta(citation),
    });
  }
  return [...records.values()];
}

/** The records one or more widgets may render. */
export function widgetCitationRecords(
  ...widgets: readonly CitingWidget[]
): CitationRecord[] {
  return citationRecords(widgets.flatMap((widget) => WIDGET_CITATION_IDS[widget]()));
}
