/**
 * How fast a cobot may move when it could touch a hand, by the contact model
 * of ISO/TS 15066 as two open papers print it. The specification is sold, so
 * every number here comes from the papers.
 *
 * The model treats the hand as a spring between two masses:
 *
 *   speed = force limit / sqrt(stiffness * reduced mass)
 *   1 / reduced mass = 1 / robot mass + 1 / hand mass
 *   robot mass = half the arm's moving mass + load
 *
 * - Svarny and colleagues (arXiv 2009.01036) print the first two lines, the
 *   280 N limit for a brief contact with the hand, 75,000 N/m, and "mH^-1 = 0"
 *   for a hand that cannot recoil. The unit test repeats their worked speeds.
 * - Kirschner and colleagues (arXiv 2203.02706) print the third line and the
 *   0.6 kg hand.
 * - The moving masses are the "Moving mass" rows of the Universal Robots
 *   datasheets, for arms with no tool or load.
 */

/** Newtons allowed on the back of the hand or the fingers for the first half second. */
export const HAND_FORCE_LIMIT_N = 280;
/** Newtons per meter. */
export const HAND_STIFFNESS_N_PER_M = 75_000;
/** Kilograms. */
export const HAND_MASS_KG = 0.6;

export type HandState = 'free' | 'trapped';

/** The mass the model gives the robot: half the moving mass, plus the load. */
export function robotMassKg(movingMassKg: number, loadKg = 0): number {
  return movingMassKg / 2 + loadKg;
}

/** Fastest allowed contact speed, in meters per second, for the robot mass the model uses. */
export function contactSpeedLimit(massKg: number, hand: HandState, forceN = HAND_FORCE_LIMIT_N): number {
  const inverseMass = 1 / massKg + (hand === 'free' ? 1 / HAND_MASS_KG : 0);
  return (forceN / Math.sqrt(HAND_STIFFNESS_N_PER_M)) * Math.sqrt(inverseMass);
}

export interface CobotArm {
  id: string;
  name: string;
  movingMassKg: number;
  citationId: string;
}

export const COBOT_ARMS: readonly CobotArm[] = [
  { id: 'ur5e', name: 'UR5e', movingMassKg: 17.1, citationId: 'ur5e-datasheet-2026' },
  { id: 'ur10e', name: 'UR10e', movingMassKg: 25.8, citationId: 'ur10e-datasheet-2026' },
  { id: 'ur20', name: 'UR20', movingMassKg: 48.2, citationId: 'ur20-datasheet-2026' },
];

/** The plotted quantity: centimeters a second for an empty arm of this moving mass. */
export function emptyArmLimitCm(movingMassKg: number, hand: HandState): number {
  return contactSpeedLimit(robotMassKg(movingMassKg), hand) * 100;
}

/** The formula and the limits first, then the arms. */
export const COBOT_CONTACT_SPEED_SOURCES = [
  'svarny-collision-force-map-2021',
  'kirschner-ts15066-2022',
  ...COBOT_ARMS.map((arm) => arm.citationId),
] as const;

export const COBOT_CONTACT_SPEED_DESCRIPTION =
  'If the hand can move away, the allowed speed barely changes with the moving weight of the arm: 137 centimeters a second for the 17.1 kg UR5e and 134 for the 48.2 kg UR20. If a table traps the hand, the allowed speed is 35 centimeters a second for the UR5e, 28 for the UR10e and 21 for the UR20.';
