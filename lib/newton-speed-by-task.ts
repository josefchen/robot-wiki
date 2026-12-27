/**
 * Data for the NewtonSpeedByTask figure: training speed in the benchmark file
 * that ships with Isaac Lab 3.1, snapshot of 26 November 2026. Every row ran
 * 8,192 environments on one NVIDIA RTX PRO 6000 Blackwell Server Edition, and
 * the speed counts environment steps a second with policy updates included.
 * `physx` is PhysX inside Isaac Sim, `physxAlone` is PhysX without it (OvPhysX)
 * and `newton` is Newton with its MuJoCo Warp solver. The figure plots newton
 * over physx; the prose also uses physxAlone. The rows are the 31 tasks without a camera that ran on both.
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
  physxAlone: number;
  newton: number;
};

export const TASK_SPEEDS: readonly TaskSpeed[] = [
  { id: 'Lift-KukaAllegro', family: 'arm-and-hand', physx: 59_640, physxAlone: 61_198, newton: 234_679 },
  { id: 'Reorient-KukaAllegro', family: 'arm-and-hand', physx: 59_279, physxAlone: 59_275, newton: 235_223 },
  { id: 'Open-Drawer-Franka-Direct', family: 'arms', physx: 339_172, physxAlone: 355_142, newton: 385_847 },
  { id: 'Open-Drawer-Franka', family: 'arms', physx: 325_997, physxAlone: 352_675, newton: 386_719 },
  { id: 'Lift-Franka', family: 'arms', physx: 181_083, physxAlone: 192_843, newton: 316_922 },
  { id: 'Reach-Franka', family: 'arms', physx: 336_308, physxAlone: 381_813, newton: 618_575 },
  { id: 'Reach-Franka-OSC', family: 'arms', physx: 210_865, physxAlone: 234_333, newton: 413_936 },
  { id: 'Reach-UR10', family: 'arms', physx: 283_007, physxAlone: 299_864, newton: 616_614 },
  { id: 'Velocity-Flat-AnymalD', family: 'walking', physx: 240_918, physxAlone: 257_578, newton: 270_427 },
  { id: 'Velocity-Rough-UnitreeGo2', family: 'walking', physx: 247_777, physxAlone: 278_183, newton: 346_721 },
  { id: 'Velocity-Flat-Cassie', family: 'walking', physx: 334_021, physxAlone: 356_060, newton: 487_105 },
  { id: 'Velocity-Flat-H1', family: 'walking', physx: 288_490, physxAlone: 298_976, newton: 452_484 },
  { id: 'Velocity-Rough-H1', family: 'walking', physx: 194_402, physxAlone: 226_248, newton: 311_943 },
  { id: 'Velocity-Flat-UnitreeGo2', family: 'walking', physx: 306_522, physxAlone: 329_128, newton: 561_776 },
  { id: 'Velocity-Flat-G1', family: 'walking', physx: 160_358, physxAlone: 168_794, newton: 303_491 },
  { id: 'Velocity-Rough-AnymalD', family: 'walking', physx: 166_459, physxAlone: 209_553, newton: 323_381 },
  { id: 'Velocity-Rough-G1', family: 'walking', physx: 122_858, physxAlone: 143_963, newton: 251_419 },
  { id: 'Velocity-Rough-Cassie', family: 'walking', physx: 149_143, physxAlone: 166_817, newton: 322_085 },
  { id: 'Shadow-Handover-Direct', family: 'two-hands', physx: 136_984, physxAlone: 150_561, newton: 137_559 },
  { id: 'Shadow-Handover', family: 'two-hands', physx: 135_831, physxAlone: 157_169, newton: 143_419 },
  { id: 'Reorient-Cube-Allegro', family: 'one-hand', physx: 140_391, physxAlone: 150_022, newton: 216_652 },
  { id: 'Reorient-Cube-Allegro-Direct', family: 'one-hand', physx: 123_586, physxAlone: 131_635, newton: 191_719 },
  { id: 'Reorient-Cube-Shadow', family: 'one-hand', physx: 183_641, physxAlone: 208_107, newton: 294_817 },
  { id: 'Reorient-Cube-Shadow-Direct', family: 'one-hand', physx: 183_905, physxAlone: 202_672, newton: 295_646 },
  { id: 'Pendulum-MARL-Direct', family: 'simple', physx: 402_237, physxAlone: 465_789, newton: 569_304 },
  { id: 'Cartpole', family: 'simple', physx: 676_431, physxAlone: 749_374, newton: 1_139_832 },
  { id: 'Cartpole-Direct', family: 'simple', physx: 685_338, physxAlone: 778_267, newton: 1_168_514 },
  { id: 'Ant-Direct', family: 'simple', physx: 611_828, physxAlone: 660_726, newton: 1_054_206 },
  { id: 'Humanoid-Direct', family: 'simple', physx: 381_929, physxAlone: 429_557, newton: 663_340 },
  { id: 'Ant', family: 'simple', physx: 543_071, physxAlone: 564_343, newton: 969_967 },
  { id: 'Humanoid', family: 'simple', physx: 342_453, physxAlone: 389_545, newton: 623_186 },
];

/** How many times as fast Newton trained the task. */
export const speedRatio = (task: TaskSpeed) => task.newton / task.physx;

export const inTimes = (ratio: number) => ratio.toFixed(2);

const inOrder = (ratios: number[]) => ratios.sort((a, b) => a - b);
const middle = (ratios: number[]) => ratios[(ratios.length - 1) / 2];
const RATIOS = inOrder(TASK_SPEEDS.map(speedRatio));

/** Newton against PhysX without Isaac Sim, slowest task first. */
export const RATIOS_WITHOUT_ISAAC_SIM = inOrder(TASK_SPEEDS.map((task) => task.newton / task.physxAlone));
export const MEDIAN_WITHOUT_ISAAC_SIM = middle(RATIOS_WITHOUT_ISAAC_SIM);
/** What PhysX itself gains by leaving Isaac Sim. */
export const MEDIAN_PHYSX_GAIN = middle(inOrder(TASK_SPEEDS.map((task) => task.physxAlone / task.physx)));

export const SLOWEST_RATIO = RATIOS[0];
export const MEDIAN_RATIO = middle(RATIOS);
export const FASTEST_RATIO = RATIOS[RATIOS.length - 1];

const rangeOf = (family: TaskFamily) => {
  const ratios = TASK_SPEEDS.filter((task) => task.family === family).map(speedRatio);
  return `${inTimes(Math.min(...ratios))} to ${inTimes(Math.max(...ratios))}`;
};

export const NEWTON_SPEED_DESCRIPTION = `Newton's training speed with its MuJoCo Warp solver, as a multiple of the training speed of PhysX inside Isaac Sim, for ${TASK_SPEEDS.length} tasks. Two tasks with a Kuka arm and an Allegro hand ran ${rangeOf('arm-and-hand')} times as fast. Robot arms ran ${rangeOf('arms')} times as fast, walking robots ${rangeOf('walking')}, one robot hand turning a cube ${rangeOf('one-hand')} and simple tests ${rangeOf('simple')}. Two robot hands passing a cube ran ${rangeOf('two-hands')} times as fast. The median was ${inTimes(MEDIAN_RATIO)}.`;
