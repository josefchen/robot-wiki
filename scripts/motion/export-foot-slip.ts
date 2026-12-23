/**
 * Exports the planar walk the foot-slip clip draws: one person and one
 * shorter robot that copies the walk in two ways. The walk is written by
 * hand (a stride recipe below), with no motion capture and no random
 * numbers, so re-running rewrites identical bytes.
 *
 * 1. The person. The planted foot rolls over its heel, lies flat and rolls
 *    over its ball without moving on the floor. Two-link inverse
 *    kinematics finds the thigh and shin that join the hip to each ankle.
 * 2. The copied robot. The person's thigh, shin and foot angles and the
 *    person's forward travel go onto the robot's shorter legs. The hips
 *    then move up or down until the lowest point of the two feet touches
 *    the floor. Nothing holds the planted foot, so it slides.
 * 3. The held robot. The person's hip path is scaled to the robot's leg
 *    length, and each planted foot must stay where it lands. Inverse
 *    kinematics finds the leg angles under that rule.
 *
 *   node scripts/motion/export-foot-slip.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'scripts', 'motion', 'data', 'foot-slip.json');

/** Lengths in meters. heel and ball are the sole's two pivots, measured along the foot from below the ankle. */
export interface Body {
  height: number;
  thigh: number;
  shin: number;
  ankle: number;
  heel: number;
  ball: number;
  toe: number;
}

/** Typical proportions for a person 1.75 m tall. */
export const PERSON: Body = {
  height: 1.75,
  thigh: 0.429,
  shin: 0.43,
  ankle: 0.068,
  heel: -0.055,
  ball: 0.14,
  toe: 0.205,
};

/**
 * A robot the size of a Unitree G1. Leg lengths and contact points come from
 * the maker's own simulation model (g1_29dof.xml in unitree_mujoco): 0.3366 m
 * from hip to knee, 0.3000 m from knee to ankle. The rigid foot has no
 * separate toe, so it rolls on its front edge.
 */
export const ROBOT: Body = {
  height: 1.32,
  thigh: 0.3366,
  shin: 0.3,
  ankle: 0.0526,
  heel: -0.055,
  ball: 0.125,
  toe: 0.125,
};

export const legLength = (body: Body) => body.thigh + body.shin;
export const LEG_RATIO = legLength(ROBOT) / legLength(PERSON);

/** The stride recipe. Phases are fractions of one stride, counted from the near foot's landing. */
const STRIDE = 1.34;
const FLAT_FROM = 0.08;
const HEEL_OFF = 0.34;
const LIFT_OFF = 0.62;
const LANDING_PITCH = radians(18);
const LIFT_PITCH = radians(-58);
/** How far the flat foot's ankle sits ahead of the hip at landing. */
const REACH = 0.31;
const HIP_HEIGHT = 0.901;
const HIP_BOB = 0.017;
/** The hips are lowest just before each landing, which keeps the standing knee nearly straight. */
const HIP_LOW = -0.02;
const SWING_LIFT = 0.075;

/** The run starts with the near foot in the air and ends as that foot lifts off, still at its print. */
const PHASE_START = -0.16;
const PHASE_END = LIFT_OFF;
const FRAMES = 234;
const STEP_OFF_FRAMES = 30;

/** The walk's own pace, and how many times slower the clip plays it. */
export const STRIDE_SECONDS = 1.1;
export const SLOWDOWN = 3;

type Point = [number, number];

export interface Leg {
  knee: Point;
  ankle: Point;
  /** Foot pitch in radians, toe up positive. */
  pitch: number;
}

export interface Pose {
  hip: Point;
  near: Leg;
  far: Leg;
}

function radians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

const smooth = (t: number) => {
  const u = Math.min(1, Math.max(0, t));
  return u * u * u * (10 - 15 * u + 6 * u * u);
};

const wrap = (phase: number) => phase - Math.floor(phase);

/** Rotates a point of the foot, given relative to the ankle with the foot flat. */
function footPoint(ankle: Point, pitch: number, x: number, z: number): Point {
  const c = Math.cos(pitch);
  const s = Math.sin(pitch);
  return [ankle[0] + x * c - z * s, ankle[1] + x * s + z * c];
}

/** The two pivots of a foot's sole in the world: heel, then ball. */
export function sole(body: Body, leg: Leg): [Point, Point] {
  return [
    footPoint(leg.ankle, leg.pitch, body.heel, -body.ankle),
    footPoint(leg.ankle, leg.pitch, body.ball, -body.ankle),
  ];
}

/** Foot pitch over one stride, landing at 0. */
function pitchAt(phase: number): number {
  if (phase < FLAT_FROM) return LANDING_PITCH * (1 - smooth(phase / FLAT_FROM));
  if (phase < HEEL_OFF) return 0;
  // The heel is still rising fast when the ball leaves the floor.
  if (phase < LIFT_OFF) {
    return LIFT_PITCH * ((phase - HEEL_OFF) / (LIFT_OFF - HEEL_OFF)) ** 2;
  }
  const u = (phase - LIFT_OFF) / (1 - LIFT_OFF);
  const rate = (2 * LIFT_PITCH * (1 - LIFT_OFF)) / (LIFT_OFF - HEEL_OFF);
  return hermite(LIFT_PITCH, LANDING_PITCH, rate, 0, u);
}

function hermite(from: number, to: number, slope: number, endSlope: number, u: number): number {
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    from * (2 * u3 - 3 * u2 + 1) +
    slope * (u3 - 2 * u2 + u) +
    to * (3 * u2 - 2 * u3) +
    endSlope * (u3 - u2)
  );
}

/** The ankle of a planted foot whose flat ankle stands at x: it turns about a fixed heel, then a fixed ball. */
function plantedAnkle(body: Body, x: number, phase: number): Point {
  const pitch = pitchAt(phase);
  const pivot = phase < HEEL_OFF ? body.heel : body.ball;
  return footPoint([x + pivot, 0], pitch, -pivot, body.ankle);
}

/**
 * One foot of a walker that takes strides of the given length: planted from
 * 0 to LIFT_OFF, then swung to the next footprint. scale sizes the reach and
 * the swing to the walker's legs.
 */
function footAt(body: Body, scale: number, phase: number): { ankle: Point; pitch: number } {
  const stride = STRIDE * scale;
  const cycle = Math.floor(phase);
  const local = wrap(phase);
  const flat = cycle * stride + REACH * scale;
  const pitch = pitchAt(local);
  if (local < LIFT_OFF) return { ankle: plantedAnkle(body, flat, local), pitch };
  const step = 1e-4;
  const swing = 1 - LIFT_OFF;
  const lift = plantedAnkle(body, flat, LIFT_OFF);
  const before = plantedAnkle(body, flat, LIFT_OFF - step);
  const land = plantedAnkle(body, flat + stride, 0);
  const after = plantedAnkle(body, flat + stride, step);
  const u = (local - LIFT_OFF) / swing;
  const along = (axis: 0 | 1) =>
    hermite(
      lift[axis],
      land[axis],
      ((lift[axis] - before[axis]) / step) * swing,
      ((after[axis] - land[axis]) / step) * swing,
      u,
    );
  const raise = SWING_LIFT * scale * 16 * u * u * (1 - u) * (1 - u);
  return { ankle: [along(0), along(1) + raise], pitch };
}

/** The knee that joins a hip to an ankle, bent forward. */
function solveKnee(body: Body, hip: Point, ankle: Point): Point {
  const dx = ankle[0] - hip[0];
  const dz = ankle[1] - hip[1];
  const reach = Math.hypot(dx, dz);
  if (reach >= legLength(body)) throw new Error('the leg cannot reach its footprint');
  const along = (reach * reach + body.thigh ** 2 - body.shin ** 2) / (2 * reach);
  const out = Math.sqrt(body.thigh ** 2 - along ** 2);
  return [
    hip[0] + (dx * along - dz * out) / reach,
    hip[1] + (dz * along + dx * out) / reach,
  ];
}

/** Hip height above the flat ankle: highest over the planted foot, lowest around each landing. */
function hipRise(phase: number): number {
  return HIP_HEIGHT - PERSON.ankle - HIP_BOB * Math.cos(4 * Math.PI * (phase - HIP_LOW));
}

/** A walker whose planted feet never move: scale 1 is the person. */
export function heldPose(body: Body, scale: number, phase: number): Pose {
  const hip: Point = [STRIDE * scale * phase, body.ankle + scale * hipRise(phase)];
  const leg = (at: number, shift: number): Leg => {
    const { ankle, pitch } = footAt(body, scale, at);
    const world: Point = [ankle[0] + shift, ankle[1]];
    return { knee: solveKnee(body, hip, world), ankle: world, pitch };
  };
  return {
    hip,
    near: leg(phase, 0),
    // The far leg does the same half a stride later.
    far: leg(phase + 0.5, (-STRIDE * scale) / 2),
  };
}

const angle = (from: Point, to: Point) => Math.atan2(to[0] - from[0], from[1] - to[1]);

/** Thigh and shin angles from vertical, forward positive. */
export const legAngles = (hip: Point, leg: Leg): Point => [
  angle(hip, leg.knee),
  angle(leg.knee, leg.ankle),
];

/** The robot wearing the person's leg angles and forward travel, set down on the floor. */
export function copiedPose(person: Pose): Pose {
  const place = (leg: Leg, height: number): Leg => {
    const [thigh, shin] = legAngles(person.hip, leg);
    const knee: Point = [
      person.hip[0] + ROBOT.thigh * Math.sin(thigh),
      height - ROBOT.thigh * Math.cos(thigh),
    ];
    const ankle: Point = [
      knee[0] + ROBOT.shin * Math.sin(shin),
      knee[1] - ROBOT.shin * Math.cos(shin),
    ];
    return { knee, ankle, pitch: leg.pitch };
  };
  const lowest = Math.min(
    ...[person.near, person.far].flatMap((leg) => sole(ROBOT, place(leg, 0)).map((p) => p[1])),
  );
  return {
    hip: [person.hip[0], -lowest],
    near: place(person.near, -lowest),
    far: place(person.far, -lowest),
  };
}

/**
 * How far the near foot has slid along the floor since it landed, at each
 * frame: the travel of the point that should be still, the heel until the
 * heel rises and the ball after that.
 */
export function slipSinceLanding(body: Body, poses: Pose[], phases: number[]): number[] {
  let slid = 0;
  return poses.map((pose, i) => {
    const phase = phases[i];
    if (i > 0 && phases[i - 1] >= 0 && phase <= LIFT_OFF) {
      const pivot = phase <= HEEL_OFF ? 0 : 1;
      slid += sole(body, pose.near)[pivot][0] - sole(body, poses[i - 1].near)[pivot][0];
    }
    return slid;
  });
}

/**
 * From standing upright on two straight legs into the walk's first pose, over
 * the far foot, which does not move. Shows the legs at full length before the
 * walk; it is no part of the walk itself.
 */
export function stepOff(body: Body, start: Pose): Pose[] {
  const [farThigh, farShin] = legAngles(start.hip, start.far);
  const [nearThigh, nearShin] = legAngles(start.hip, start.near);
  return Array.from({ length: STEP_OFF_FRAMES + 1 }, (_, i) => {
    const share = i / STEP_OFF_FRAMES;
    const foot = start.far.ankle;
    const knee: Point = [
      foot[0] - body.shin * Math.sin(farShin * share),
      foot[1] + body.shin * Math.cos(farShin * share),
    ];
    const hip: Point = [
      knee[0] - body.thigh * Math.sin(farThigh * share),
      knee[1] + body.thigh * Math.cos(farThigh * share),
    ];
    const nearKnee: Point = [
      hip[0] + body.thigh * Math.sin(nearThigh * share),
      hip[1] - body.thigh * Math.cos(nearThigh * share),
    ];
    const ankle: Point = [
      nearKnee[0] + body.shin * Math.sin(nearShin * share),
      nearKnee[1] - body.shin * Math.cos(nearShin * share),
    ];
    return {
      hip,
      // The foot tips last, once the knee has lifted it clear of the floor.
      near: { knee: nearKnee, ankle, pitch: start.near.pitch * share ** 2 },
      far: { knee, ankle: foot, pitch: start.far.pitch * share },
    };
  });
}

/** How high the near foot's sole clears the floor at each frame. */
export const nearClearance = (body: Body, poses: Pose[]) =>
  poses.map((pose) => Math.min(...sole(body, pose.near).map((spot) => spot[1])));

/** Every phase drawn. Landing, heel-off and lift-off fall exactly on frames. */
export function phaseGrid(): number[] {
  const grid = Array.from(
    { length: FRAMES + 1 },
    (_, i) => PHASE_START + ((PHASE_END - PHASE_START) * i) / FRAMES,
  );
  for (const event of [0, FLAT_FROM, HEEL_OFF, LIFT_OFF]) {
    const nearest = grid.reduce((best, value, i) =>
      Math.abs(value - event) < Math.abs(grid[best] - event) ? i : best, 0);
    grid[nearest] = event;
  }
  return grid;
}

export function simulate() {
  const phases = phaseGrid();
  const person = phases.map((phase) => heldPose(PERSON, 1, phase));
  const copied = person.map(copiedPose);
  const held = phases.map((phase) => heldPose(ROBOT, LEG_RATIO, phase));
  return {
    phases,
    events: { landing: 0, heelOff: HEEL_OFF, liftOff: LIFT_OFF },
    walkers: {
      person: { body: PERSON, poses: person, slip: slipSinceLanding(PERSON, person, phases) },
      copied: { body: ROBOT, poses: copied, slip: slipSinceLanding(ROBOT, copied, phases) },
      held: { body: ROBOT, poses: held, slip: slipSinceLanding(ROBOT, held, phases) },
    },
  };
}

const round = (value: number) => Number(value.toFixed(4)) + 0;

export function buildFootSlipJson(): string {
  const run = simulate();
  const flat = ({ hip, near, far }: Pose) =>
    [...hip, ...near.knee, ...near.ankle, near.pitch, ...far.knee, ...far.ankle, far.pitch].map(round);
  const walker = ({ body, poses, slip }: (typeof run.walkers)['person']) => ({
    body,
    /** The near heel's place on the floor when it lands. */
    landingHeel: round(sole(body, poses[run.phases.indexOf(0)].near)[0][0]),
    slip: slip.map(round),
    /** Per frame: hip x z, then near and far knee x z, ankle x z, pitch. */
    poses: poses.map(flat),
    stepOff: stepOff(body, poses[0]).map(flat),
  });
  const payload = {
    strideSeconds: STRIDE_SECONDS,
    slowdown: SLOWDOWN,
    events: run.events,
    phases: run.phases.map(round),
    walkers: {
      person: walker(run.walkers.person),
      copied: walker(run.walkers.copied),
      held: walker(run.walkers.held),
    },
  };
  return `${JSON.stringify(payload)}\n`;
}

const isDirectRun =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, buildFootSlipJson());
  console.log(`foot slip: wrote ${OUT}`);
}
