/**
 * Data for the NewtonSpeedByTask figure: training speed in the benchmark file
 * that ships with Isaac Lab 3.1, snapshot of 26 November 2026. Every row ran
 * 8,192 environments on one NVIDIA RTX PRO 6000 Blackwell Server Edition, and
 * the speed counts environment steps a second with policy updates included.
 * `physx` is PhysX inside Isaac Sim and `newton` is Newton with its MuJoCo
 * Warp solver. The rows are the 31 tasks without a camera that ran on both.
 */
export const NEWTON_SPEED_SOURCE = 'isaac-lab-benchmarks-2026';

export const NEWTON_SPEED_ENVIRONMENTS = 8_192;

export type TaskFamily = 'arm-and-hand' | 'arms' | 'walking' | 'one-hand' | 'two-hands' | 'simple';

/** The rows of the figure, top to bottom. */
export const TASK_FAMILIES: readonly { id: TaskFamily; label: string }[] = [
  { id: 'arm-and-hand', label: 'Arm with a hand' },
  { id: 'arms', label: 'Robot arms' },
  { id: 'walking', label: 'Walking robots' },
  { id: 'one-hand', label: 'One robot hand' },
  { id: 'two-hands', label: 'Two robot hands' },
  { id: 'simple', label: 'Simple tests' },
];

export type TaskSpeed = {
  /** The name Isaac Lab registers, without its `Isaac-` prefix. */
  id: string;
  family: TaskFamily;
  /** Environment steps a second while training. */
  physx: number;
  newton: number;
};

export const TASK_SPEEDS: readonly TaskSpeed[] = [
  { id: 'Lift-KukaAllegro', family: 'arm-and-hand', physx: 59_640, newton: 234_679 },
  { id: 'Reorient-KukaAllegro', family: 'arm-and-hand', physx: 59_279, newton: 235_223 },
  { id: 'Open-Drawer-Franka-Direct', family: 'arms', physx: 339_172, newton: 385_847 },
  { id: 'Open-Drawer-Franka', family: 'arms', physx: 325_997, newton: 386_719 },
  { id: 'Lift-Franka', family: 'arms', physx: 181_083, newton: 316_922 },
  { id: 'Reach-Franka', family: 'arms', physx: 336_308, newton: 618_575 },
  { id: 'Reach-Franka-OSC', family: 'arms', physx: 210_865, newton: 413_936 },
  { id: 'Reach-UR10', family: 'arms', physx: 283_007, newton: 616_614 },
  { id: 'Velocity-Flat-AnymalD', family: 'walking', physx: 240_918, newton: 270_427 },
  { id: 'Velocity-Rough-UnitreeGo2', family: 'walking', physx: 247_777, newton: 346_721 },
  { id: 'Velocity-Flat-Cassie', family: 'walking', physx: 334_021, newton: 487_105 },
  { id: 'Velocity-Flat-H1', family: 'walking', physx: 288_490, newton: 452_484 },
  { id: 'Velocity-Rough-H1', family: 'walking', physx: 194_402, newton: 311_943 },
  { id: 'Velocity-Flat-UnitreeGo2', family: 'walking', physx: 306_522, newton: 561_776 },
  { id: 'Velocity-Flat-G1', family: 'walking', physx: 160_358, newton: 303_491 },
  { id: 'Velocity-Rough-AnymalD', family: 'walking', physx: 166_459, newton: 323_381 },
  { id: 'Velocity-Rough-G1', family: 'walking', physx: 122_858, newton: 251_419 },
  { id: 'Velocity-Rough-Cassie', family: 'walking', physx: 149_143, newton: 322_085 },
  { id: 'Shadow-Handover-Direct', family: 'two-hands', physx: 136_984, newton: 137_559 },
  { id: 'Shadow-Handover', family: 'two-hands', physx: 135_831, newton: 143_419 },
  { id: 'Reorient-Cube-Allegro', family: 'one-hand', physx: 140_391, newton: 216_652 },
  { id: 'Reorient-Cube-Allegro-Direct', family: 'one-hand', physx: 123_586, newton: 191_719 },
  { id: 'Reorient-Cube-Shadow', family: 'one-hand', physx: 183_641, newton: 294_817 },
  { id: 'Reorient-Cube-Shadow-Direct', family: 'one-hand', physx: 183_905, newton: 295_646 },
  { id: 'Pendulum-MARL-Direct', family: 'simple', physx: 402_237, newton: 569_304 },
  { id: 'Cartpole', family: 'simple', physx: 676_431, newton: 1_139_832 },
  { id: 'Cartpole-Direct', family: 'simple', physx: 685_338, newton: 1_168_514 },
  { id: 'Ant-Direct', family: 'simple', physx: 611_828, newton: 1_054_206 },
  { id: 'Humanoid-Direct', family: 'simple', physx: 381_929, newton: 663_340 },
  { id: 'Ant', family: 'simple', physx: 543_071, newton: 969_967 },
  { id: 'Humanoid', family: 'simple', physx: 342_453, newton: 623_186 },
];

/** How many times as fast Newton trained the task. */
export const speedRatio = (task: TaskSpeed) => task.newton / task.physx;

export const inTimes = (ratio: number) => ratio.toFixed(2);

const RATIOS = TASK_SPEEDS.map(speedRatio).sort((a, b) => a - b);

export const SLOWEST_RATIO = RATIOS[0];
export const MEDIAN_RATIO = RATIOS[(RATIOS.length - 1) / 2];
export const FASTEST_RATIO = RATIOS[RATIOS.length - 1];

const rangeOf = (family: TaskFamily) => {
  const ratios = TASK_SPEEDS.filter((task) => task.family === family).map(speedRatio);
  return `${inTimes(Math.min(...ratios))} to ${inTimes(Math.max(...ratios))}`;
};

export const NEWTON_SPEED_DESCRIPTION = `Newton's training speed as a multiple of the training speed of PhysX inside Isaac Sim, for ${TASK_SPEEDS.length} tasks. Two tasks with a Kuka arm and an Allegro hand ran ${rangeOf('arm-and-hand')} times as fast. Robot arms ran ${rangeOf('arms')} times as fast, walking robots ${rangeOf('walking')}, one robot hand turning a cube ${rangeOf('one-hand')} and simple tests ${rangeOf('simple')}. Two robot hands passing a cube ran ${rangeOf('two-hands')} times as fast. The median was ${inTimes(MEDIAN_RATIO)}.`;
