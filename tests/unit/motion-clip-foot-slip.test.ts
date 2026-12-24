import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildFootSlipJson,
  LEG_RATIO,
  legAngles,
  legLength,
  nearClearance,
  PERSON,
  ROBOT,
  simulate,
  SLOWDOWN,
  sole,
  stepOff,
  STRIDE_SECONDS,
  type Body,
  type Pose,
} from '../../scripts/motion/export-foot-slip';

const ROOT = join(__dirname, '../..');
const run = simulate();
const { person, copied, held } = run.walkers;
const planted = run.phases.map(
  (phase) => phase >= run.events.landing && phase <= run.events.liftOff,
);
const degrees = (value: number) => (value * 180) / Math.PI;

const knees = (pose: Pose) =>
  [pose.near, pose.far].map((leg) => {
    const [thigh, shin] = legAngles(pose.hip, leg);
    return degrees(thigh - shin);
  });

/** The span the near foot's still point covers on the floor while planted. */
const wander = (body: Body, poses: Pose[], pivot: 0 | 1, from: number, to: number) => {
  const places = poses
    .filter((_, i) => run.phases[i] >= from && run.phases[i] <= to)
    .map((pose) => sole(body, pose.near)[pivot][0]);
  return Math.max(...places) - Math.min(...places);
};

describe('foot-slip clip', () => {
  it('re-exports the committed data byte for byte', () => {
    expect(buildFootSlipJson()).toBe(
      readFileSync(join(ROOT, 'scripts/motion/data/foot-slip.json'), 'utf8'),
    );
  });

  it('has a robot with legs about a quarter shorter, 86 cm against 64 cm', () => {
    expect(Math.round(legLength(PERSON) * 100)).toBe(86);
    expect(Math.round(legLength(ROBOT) * 100)).toBe(64);
    expect(1 - LEG_RATIO).toBeCloseTo(0.26, 2);
    // Different proportions too: the robot's thigh is longer than its shin.
    expect(ROBOT.thigh / ROBOT.shin).toBeGreaterThan(1.1);
    expect(PERSON.thigh / PERSON.shin).toBeCloseTo(1, 2);
  });

  it.each([
    ['person', person],
    ['held robot', held],
  ] as const)('keeps the planted foot of the %s still', (_, walker) => {
    const { landing, heelOff, liftOff } = run.events;
    expect(wander(walker.body, walker.poses, 0, landing, heelOff)).toBeLessThan(1e-9);
    expect(wander(walker.body, walker.poses, 1, heelOff, liftOff)).toBeLessThan(1e-9);
    expect(Math.abs(walker.slip.at(-1) ?? 1)).toBeLessThan(1e-9);
  });

  it('drifts the copied foot forward by the 20 cm on screen, never backward', () => {
    expect(Math.round((copied.slip.at(-1) ?? 0) * 100)).toBe(20);
    copied.slip.forEach((slip, i) => {
      if (i > 0) expect(slip).toBeGreaterThanOrEqual(copied.slip[i - 1]);
      if (i > 0 && !planted[i]) expect(slip).toBe(copied.slip[i - 1]);
    });
    const front = copied.body.toe - copied.body.heel;
    expect(copied.slip.at(-1)).toBeGreaterThan(front);
  });

  it('floats for the first 7 cm of that drift and slides on the floor for the other 13', () => {
    const clearance = nearClearance(ROBOT, copied.poses);
    const drift = copied.slip.map((slip, i) => (i > 0 ? slip - copied.slip[i - 1] : 0));
    const total = (floating: boolean) =>
      drift.reduce((sum, d, i) => sum + (clearance[i] > 1e-6 === floating ? d : 0), 0);
    expect(Math.round(total(true) * 100)).toBe(7);
    expect(Math.round(total(false) * 100)).toBe(13);
    const airborne = clearance.map((height, i) => planted[i] && height > 1e-6);
    // One spell in the air, from landing on.
    expect(airborne.lastIndexOf(true) - airborne.indexOf(true) + 1).toBe(
      airborne.filter(Boolean).length,
    );
    expect(run.phases[airborne.indexOf(true)]).toBe(run.events.landing);
  });

  it('ends at lift-off with every near toe on its print or at the end of its strip', () => {
    expect(run.phases.at(-1)).toBe(run.events.liftOff);
    const landing = run.phases.indexOf(run.events.landing);
    for (const { body, poses, slip } of [person, copied, held]) {
      const [x, z] = sole(body, poses.at(-1)!.near)[1];
      const landedHeel = sole(body, poses[landing].near)[0][0];
      expect(z).toBeCloseTo(0, 9);
      expect(x).toBeCloseTo(landedHeel + body.ball - body.heel + slip.at(-1)!, 9);
    }
  });

  it('stands on straight legs, then steps into the first pose of the walk', () => {
    for (const { body, poses } of [person, copied]) {
      const steps = stepOff(body, poses[0]);
      expect(steps[0].hip[1] - steps[0].far.ankle[1]).toBeCloseTo(legLength(body), 9);
      expect(steps.at(-1)!.hip[0]).toBeCloseTo(poses[0].hip[0], 9);
      expect(steps.at(-1)!.near.ankle[1]).toBeCloseTo(poses[0].near.ankle[1], 9);
      for (const step of steps) {
        for (const leg of [step.near, step.far]) {
          for (const spot of sole(body, leg)) expect(spot[1]).toBeGreaterThan(-1e-9);
        }
      }
    }
  });

  it('keeps the standing knee nearly straight at mid-stance', () => {
    person.poses.forEach((pose, i) => {
      if (run.phases[i] < 0.1 || run.phases[i] > 0.34) return;
      expect(knees(pose)[0]).toBeGreaterThan(12);
      expect(knees(pose)[0]).toBeLessThan(20);
    });
  });

  it('copies the leg angles and the forward travel exactly', () => {
    copied.poses.forEach((pose, i) => {
      const source = person.poses[i];
      expect(pose.hip[0]).toBe(source.hip[0]);
      for (const side of ['near', 'far'] as const) {
        const [thigh, shin] = legAngles(pose.hip, pose[side]);
        const [sourceThigh, sourceShin] = legAngles(source.hip, source[side]);
        expect(thigh).toBeCloseTo(sourceThigh, 9);
        expect(shin).toBeCloseTo(sourceShin, 9);
      }
    });
  });

  it('keeps every foot out of the floor, one on it, and every knee bent forward', () => {
    for (const { body, poses } of [person, copied, held]) {
      for (const pose of poses) {
        const lowest = [pose.near, pose.far].map((leg) =>
          Math.min(...sole(body, leg).map((spot) => spot[1])),
        );
        expect(Math.min(...lowest)).toBeCloseTo(0, 9);
        for (const knee of knees(pose)) {
          expect(knee).toBeGreaterThan(5);
          expect(knee).toBeLessThan(80);
        }
      }
    }
  });

  it('backs the smaller numbers in the method lines', () => {
    // Hips travel one stride per phase unit; a step is half a stride.
    const travel = person.poses.at(-1)!.hip[0] - person.poses[0].hip[0];
    const strides = run.phases.at(-1)! - run.phases[0];
    expect(Math.round((50 * travel) / strides)).toBe(67);
    expect((travel / strides / STRIDE_SECONDS) * 3.6).toBeCloseTo(4.4, 1);
    expect(SLOWDOWN).toBe(3);

    const floats = copied.poses
      .filter((_, i) => planted[i])
      .map((pose) => Math.min(...sole(ROBOT, pose.near).map((spot) => spot[1])));
    expect(Math.round(Math.max(...floats) * 100)).toBe(2);

    const bends = held.poses.flatMap((pose, i) => {
      const source = knees(person.poses[i]);
      return knees(pose).map((knee, k) => Math.abs(knee - source[k]));
    });
    expect(Math.round(Math.max(...bends))).toBe(17);
  });
});
