/**
 * Exports the seeded grip the grip-signals clip draws: one demonstration
 * (a hand reaches for a cup, closes, squeezes and lifts) and what three
 * rigs would record of it.
 *
 * One set of equations gives both the recordings and the force. A jaw
 * follows the opening the hand asks for through a spring and a damper; the
 * cup is a stiff spring that stops it. Once the jaw rests on the cup, the
 * spring force and the contact force balance, so the gap between asked and
 * reached opening grows in proportion to the squeeze.
 *
 *   leader arm  the asked opening and the reached opening (ALOHA)
 *   handheld    the opening at the base of soft fingers that bend a little
 *               as they press (UMI)
 *   headset     the distance between the fingertips of a tracked bare hand,
 *               with no robot (EgoDex)
 *
 * No recording contains the force. Lengths are mm, forces N, times s.
 * Every constant is a toy value, chosen for a cup-sized grasp.
 *
 *   node scripts/motion/export-grip-signals.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seededRandom } from './random.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'scripts', 'motion', 'data', 'grip-signals.json');

export const GRIP = {
  seed: 1,
  duration: 4.8,
  /** Fingers wide open, and the cup between them. */
  openMm: 80,
  cupMm: 55,
  /** The hand first asks for just wider than the cup, then for much less. */
  touchMm: 56,
  squeezeMm: 34,
  /** Jaw controller and cup stiffness, N per mm. */
  jawStiffness: 0.75,
  cupStiffness: 20,
  /** How far the handheld's soft fingers bend under load, N per mm. */
  fingerStiffness: 4,
  /** Bandwidth of the critically damped jaw, rad per s. */
  jawBandwidth: 90,
  /** Start and end of each phase. */
  reach: [0, 1.1],
  close: [0.6, 1.6],
  squeeze: [1.7, 2.9],
  lift: [3.3, 4.3],
  liftMm: 40,
  /** Sensor noise, one standard deviation in mm. */
  encoderNoise: 0.15,
  markerNoise: 0.25,
  trackingNoise: 0.8,
  samplesPerSecond: 50,
} as const;

const STEPS_PER_SAMPLE = 200;

/** Minimum-jerk progress from 0 to 1 over a phase. */
export function minimumJerk(t: number, [start, end]: readonly [number, number]): number {
  const s = Math.min(1, Math.max(0, (t - start) / (end - start)));
  return s ** 3 * (10 - 15 * s + 6 * s * s);
}

/** The opening the hand asks for. */
export function askedOpening(t: number): number {
  return (
    GRIP.openMm +
    (GRIP.touchMm - GRIP.openMm) * minimumJerk(t, GRIP.close) +
    (GRIP.squeezeMm - GRIP.touchMm) * minimumJerk(t, GRIP.squeeze)
  );
}

export interface GripSignals {
  seed: number;
  duration: number;
  openMm: number;
  cupMm: number;
  jawStiffness: number;
  contactIndex: number;
  squeezeIndex: number;
  time: number[];
  /** The demonstration: reach progress, lift height, true opening, true force. */
  reach: number[];
  lift: number[];
  opening: number[];
  force: number[];
  leaderAsked: number[];
  leaderReached: number[];
  handheld: number[];
  headset: number[];
}

const round = (value: number) => Number(value.toFixed(4));

export function simulateGrip(): GripSignals {
  const dt = 1 / (GRIP.samplesPerSecond * STEPS_PER_SAMPLE);
  const mass = GRIP.jawStiffness / GRIP.jawBandwidth ** 2;
  const damping = 2 * mass * GRIP.jawBandwidth;
  const contactForce = (x: number) =>
    GRIP.cupStiffness * Math.max(0, GRIP.cupMm - x);

  const count = Math.round(GRIP.duration * GRIP.samplesPerSecond) + 1;
  const time: number[] = [];
  const opening: number[] = [];
  const force: number[] = [];
  let x: number = GRIP.openMm;
  let v = 0;
  for (let i = 0; i < count; i += 1) {
    const t = i / GRIP.samplesPerSecond;
    time.push(t);
    opening.push(x);
    force.push(contactForce(x));
    for (let k = 0; k < STEPS_PER_SAMPLE; k += 1) {
      const pull = GRIP.jawStiffness * (askedOpening(t + k * dt) - x);
      v += ((pull - damping * v + contactForce(x)) / mass) * dt;
      x += v * dt;
    }
  }

  const random = seededRandom(GRIP.seed);
  const read = (values: number[], noise: number) =>
    values.map((value) => round(value + noise * random.normal()));
  return {
    seed: GRIP.seed,
    duration: GRIP.duration,
    openMm: GRIP.openMm,
    cupMm: GRIP.cupMm,
    jawStiffness: GRIP.jawStiffness,
    contactIndex: force.findIndex((value) => value > 0),
    squeezeIndex: Math.round(GRIP.squeeze[1] * GRIP.samplesPerSecond),
    time: time.map(round),
    reach: time.map((t) => round(minimumJerk(t, GRIP.reach))),
    lift: time.map((t) => round(GRIP.liftMm * minimumJerk(t, GRIP.lift))),
    opening: opening.map(round),
    force: force.map(round),
    leaderAsked: read(time.map(askedOpening), GRIP.encoderNoise),
    leaderReached: read(opening, GRIP.encoderNoise),
    handheld: read(
      opening.map((value, i) => value - force[i] / GRIP.fingerStiffness),
      GRIP.markerNoise,
    ),
    headset: read(opening, GRIP.trackingNoise),
  };
}

export function buildGripSignalsJson(): string {
  return `${JSON.stringify(simulateGrip())}\n`;
}

const isDirectRun =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, buildGripSignalsJson());
  console.log(`grip signals: wrote ${OUT}`);
}
