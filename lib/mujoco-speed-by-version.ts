/**
 * Data for the MujocoSpeedByVersion figure: how fast the same nine scenes step
 * in four MuJoCo versions, from mjbench, the public speed tracker that
 * MuJoCo's changelog links to (github.com/kevinzakka/mjbench at b074431f9,
 * data/threadripper-7960x/). Each version was built from source and timed on
 * one core of an AMD Threadripper 7960X on 19 December 2026, five times per
 * scene, each run paired with a run of one fixed build of 24 November 2026
 * (4a8ca04c2, between 4.0.1 and 4.1). mjbench times the commit right after
 * each release, which changes only the version number: 61ac1365d (3.17),
 * 7bcc58784 (4.0), 7c9676a72 (4.1) and 35ad8419c (4.2).
 *
 * `relativeTime` is each file's `ratio` field to four decimals: the time per
 * step divided by the fixed build's, the median of the five pairs. mjbench
 * compares versions by this ratio because it cancels drift of the machine.
 * `perSecond` is one million divided by the 4.2 file's `us_per_step`. Soft-body
 * scenes are left out; their behavior changed most between the versions. So are
 * six variants of the humanoid and humanoid100 scenes (other solvers, cones and
 * integrators, or several threads), whose gains in 4.2 run from 1.71 to 2.01.
 */
export const MUJOCO_SPEED_SOURCE = 'mjbench-2026';

/** The versions, oldest first. The first one is what the others are compared with. */
export const MUJOCO_VERSIONS = ['3.17', '4.0', '4.1', '4.2'] as const;
export type MujocoVersion = (typeof MUJOCO_VERSIONS)[number];
type PerVersion = readonly [number, number, number, number];

export type SceneSpeed = {
  /** The name mjbench gives the scene. */
  id: string;
  label: string;
  relativeTime: PerVersion;
  /** Steps a second in 4.2. */
  perSecond: number;
};

/** Largest gain first. */
export const SCENE_SPEEDS: readonly SceneSpeed[] = [
  { id: 'boxpile', label: 'Pile of boxes', relativeTime: [1.8325, 1.1297, 0.7625, 0.6919], perSecond: 9_763 },
  { id: 'ms_human_walk', label: 'Walking body with 700 muscles', relativeTime: [1.0568, 1.0251, 0.6616, 0.4056], perSecond: 7_368 },
  { id: 'go1_terrain', label: 'Robot dog on rough ground', relativeTime: [1.617, 1.6223, 0.7016, 0.6388], perSecond: 66_355 },
  { id: 'stonehenge', label: 'Wrecking ball and 75 stones', relativeTime: [1.2531, 1.107, 0.6784, 0.5972], perSecond: 4_955 },
  { id: 'aloha_pot', label: 'Two robot arms and a pot', relativeTime: [1.131, 1.0775, 0.6699, 0.5734], perSecond: 38_431 },
  { id: 'humanoid', label: 'Simple humanoid', relativeTime: [1.1475, 1.1278, 0.6633, 0.5871], perSecond: 70_597 },
  { id: 'sharpa_baoding', label: 'Robot hand turning two balls', relativeTime: [1.1671, 1.1172, 0.7322, 0.6225], perSecond: 55_089 },
  { id: 'humanoid100', label: 'Humanoid and 100 loose objects', relativeTime: [1.1052, 1.0347, 0.7329, 0.6383], perSecond: 4_915 },
  { id: 'g1_pushrod', label: 'Walking Unitree G1 humanoid', relativeTime: [1.1139, 1.0625, 0.7253, 0.6524], perSecond: 45_652 },
];

/** How many times as fast a scene steps in `version` as in 3.17. */
export const speedup = (scene: SceneSpeed, version: MujocoVersion) =>
  scene.relativeTime[0] / scene.relativeTime[MUJOCO_VERSIONS.indexOf(version)];

export const inTimes = (ratio: number) => ratio.toFixed(2);

const inOrder = (version: MujocoVersion) => SCENE_SPEEDS.map((scene) => speedup(scene, version)).sort((a, b) => a - b);
const middle = (ratios: number[]) => ratios[(ratios.length - 1) / 2];

export const MEDIAN_SPEEDUP = {
  '4.0': middle(inOrder('4.0')),
  '4.1': middle(inOrder('4.1')),
  '4.2': middle(inOrder('4.2')),
} as const;
export const SMALLEST_SPEEDUP = inOrder('4.2')[0];
export const LARGEST_SPEEDUP = inOrder('4.2')[SCENE_SPEEDS.length - 1];

/** The part of a scene's whole gain, 3.17 to 4.2, that came with 4.1. */
export const shareFrom41 = (scene: SceneSpeed) =>
  (speedup(scene, '4.1') - speedup(scene, '4.0')) / (speedup(scene, '4.2') - 1);

export const MUJOCO_SPEED_DESCRIPTION = `Simulation speed on one processor core, as a multiple of version 3.17, for ${SCENE_SPEEDS.length} scenes. Version 4.0 ran the middle scene ${inTimes(MEDIAN_SPEEDUP['4.0'])} times as fast, version 4.1 ${inTimes(MEDIAN_SPEEDUP['4.1'])} times and version 4.2 ${inTimes(MEDIAN_SPEEDUP['4.2'])} times. In 4.2 the gains run from ${inTimes(SMALLEST_SPEEDUP)} times for a walking Unitree G1 to ${inTimes(LARGEST_SPEEDUP)} times for a pile of boxes.`;
