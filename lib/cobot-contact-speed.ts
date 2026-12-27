/**
 * What the contact formula of ISO/TS 15066 gives for a robot that touches a
 * hand, for the collaborative robots guide. These are results of a formula,
 * not speeds at which it is safe to run an arm. The specification is sold and
 * was not read, so every number here comes from open papers that reprint it.
 *
 * The formula treats the hand as a spring between two masses:
 *
 *   speed = force limit / sqrt(stiffness * reduced mass)
 *   1 / reduced mass = 1 / robot mass + 1 / hand mass
 *   robot mass = half the arm's moving mass + load
 *
 * The force limit depends on the case, and the two must not be mixed up:
 *
 * - 140 N for a trapped hand. Svarny and colleagues (arXiv 2009.01036): "Fmax
 *   = 140 N" gives "0.13 m/s for the UR robot and 0.16 m/s for the KUKA robot
 *   in case of clamping".
 * - 280 N for a contact that ends within half a second. The same paper: "If
 *   there is no clamping, the permissible force becomes 280 N", which gives
 *   0.26 and 0.32 m/s. It counts the hand as immovable in both cases.
 *
 * Kirschner and colleagues (arXiv 2203.02706) print the 0.6 kg hand, which a
 * hand free to recoil needs, and find that the formula "should not be used to
 * estimate dynamic contact forces with the human hand".
 *
 * The moving masses are the "Moving mass" rows of the Universal Robots
 * datasheets, for arms with no tool or load.
 */

/** Newtons per meter. */
export const HAND_STIFFNESS_N_PER_M = 75_000;
/** Kilograms. */
export const HAND_MASS_KG = 0.6;

/**
 * - `free`: the hand can recoil, and the contact is brief.
 * - `trapped-brief`: the hand cannot recoil, and the arm backs off within half a second.
 * - `trapped`: the hand cannot recoil, and the arm does not back off in time.
 */
export type HandCase = 'free' | 'trapped-brief' | 'trapped';

export const HAND_CASES: Readonly<Record<HandCase, { forceN: number; recoils: boolean }>> = {
  free: { forceN: 280, recoils: true },
  'trapped-brief': { forceN: 280, recoils: false },
  trapped: { forceN: 140, recoils: false },
};

/** The mass the formula gives the robot: half the moving mass, plus the load. */
export function robotMassKg(movingMassKg: number, loadKg = 0): number {
  return movingMassKg / 2 + loadKg;
}

/** The two masses combined; the robot's own when the hand cannot recoil. */
export function reducedMassKg(massKg: number, recoils: boolean): number {
  return recoils ? 1 / (1 / massKg + 1 / HAND_MASS_KG) : massKg;
}

/** The formula's speed in meters per second, for the robot mass it uses. */
export function formulaSpeed(massKg: number, handCase: HandCase): number {
  const { forceN, recoils } = HAND_CASES[handCase];
  return forceN / Math.sqrt(HAND_STIFFNESS_N_PER_M * reducedMassKg(massKg, recoils));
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

/** The formula's speed for an empty arm of this moving mass, in meters per second. */
export function emptyArmSpeed(movingMassKg: number, handCase: HandCase): number {
  return formulaSpeed(robotMassKg(movingMassKg), handCase);
}

/** The formula and the limits first, then the arms. */
export const COBOT_CONTACT_SPEED_SOURCES = [
  'svarny-collision-force-map-2021',
  'kirschner-ts15066-2022',
  ...COBOT_ARMS.map((arm) => arm.citationId),
] as const;

export const COBOT_CONTACT_SPEED_DESCRIPTION =
  'With a hand free to move away, the formula speed barely changes with the moving weight of the arm: 137 centimeters a second for the 17.1 kg UR5e and 134 for the 48.2 kg UR20. With a hand trapped against a table, it is 17 centimeters a second for the UR5e, 14 for the UR10e and 10 for the UR20. None of these is a safe speed to run.';
