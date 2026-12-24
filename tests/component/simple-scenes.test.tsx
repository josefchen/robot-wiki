import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { ComponentType } from 'react';
import { beatProgress } from '@/components/motion/simple-scene';
import type { SceneDefinition } from '@/components/motion/timeline';
import { beatSpans, totalDuration } from '@/components/motion/timeline';
import { SpotSpray, SPOT_SPRAY_SCENE, sprayerAt } from '@/components/motion/scenes/spot-spray';
import { TwoFutures, TWO_FUTURES_SCENE } from '@/components/motion/scenes/two-futures';
import { LayoutPrinter, LAYOUT_PRINTER_SCENE, printedAt } from '@/components/motion/scenes/layout-printer';
import { NextView, NEXT_VIEW_SCENE, CAN, viewAt } from '@/components/motion/scenes/next-view';
import { MapError, MAP_ERROR_SCENE } from '@/components/motion/scenes/map-error';
import { FootImpact, FOOT_IMPACT_SCENE, legAt } from '@/components/motion/scenes/foot-impact';
import { HeadMotion, HEAD_MOTION_SCENE, headAt } from '@/components/motion/scenes/head-motion';
import { GelSkin, GEL_SKIN_SCENE, dotAt, touchAt } from '@/components/motion/scenes/gel-skin';
import { TruckDispatch, TRUCK_DISPATCH_SCENE, PLANS, leavesAt } from '@/components/motion/scenes/truck-dispatch';
import { LookAgain, LOOK_AGAIN_SCENE, tripAt } from '@/components/motion/scenes/look-again';
import { ReachBalance, REACH_BALANCE_SCENE, FOOT, bodyAt } from '@/components/motion/scenes/reach-balance';
import { Handoff, HANDOFF_SCENE, handoffAt } from '@/components/motion/scenes/handoff';
import { SpiralSearch, SPIRAL_SEARCH_SCENE, HOLE, spiralAt } from '@/components/motion/scenes/spiral-search';
import { ClothUnfold, CLOTH_UNFOLD_SCENE, coverageAt } from '@/components/motion/scenes/cloth-unfold';
import { ParkedOff, PARKED_OFF_SCENE, SHORT, CAN_WIDTH, gripAt, robotAt } from '@/components/motion/scenes/parked-off';
import { ThinWall, THIN_WALL_SCENE, WALL, positionsAt } from '@/components/motion/scenes/thin-wall';
import { FinRay, FIN_RAY_SCENE, ballX, faceAt, fingerBend, stripBend } from '@/components/motion/scenes/fin-ray';
import { SameMiss, SAME_MISS_SCENE, MARKS, MM, TARGET, penAt } from '@/components/motion/scenes/same-miss';
import { GearPlay, GEAR_PLAY_SCENE, FREE, gearsAt } from '@/components/motion/scenes/gear-play';
import { VanWaits, VAN_WAITS_SCENE, ALONE, ROBOT, stopTime } from '@/components/motion/scenes/van-waits';
import { SpoonDrop, SPOON_DROP_SCENE, FLOAT, heightAt } from '@/components/motion/scenes/spoon-drop';
import { TwoCups, TWO_CUPS_SCENE, cupsAt } from '@/components/motion/scenes/two-cups';
import { PaidHour, PAID_HOUR_SCENE, ACCEPTED } from '@/components/motion/scenes/paid-hour';
import { ThreeClips, THREE_CLIPS_SCENE, clipAt } from '@/components/motion/scenes/three-clips';
import { SameCommand, SAME_COMMAND_SCENE, commandAt } from '@/components/motion/scenes/same-command';
import { ImaginedPushes, IMAGINED_PUSHES_SCENE, CHOSEN, ENDS, missOf } from '@/components/motion/scenes/imagined-pushes';
import { SharedMove, SHARED_MOVE_SCENE, ARMS, MOVE, armAt } from '@/components/motion/scenes/shared-move';
import { ExpertMarks, EXPERT_MARKS_SCENE, firstRun, secondRun } from '@/components/motion/scenes/expert-marks';
import { SteerByPicture, STEER_BY_PICTURE_SCENE, WANTED, CUP_X as SERVO_CUP, servoAt } from '@/components/motion/scenes/steer-by-picture';

const SCENES: [SceneDefinition, ComponentType][] = [
  [SPOT_SPRAY_SCENE, SpotSpray], [TWO_FUTURES_SCENE, TwoFutures], [LAYOUT_PRINTER_SCENE, LayoutPrinter],
  [NEXT_VIEW_SCENE, NextView], [MAP_ERROR_SCENE, MapError], [FOOT_IMPACT_SCENE, FootImpact],
  [HEAD_MOTION_SCENE, HeadMotion], [GEL_SKIN_SCENE, GelSkin], [TRUCK_DISPATCH_SCENE, TruckDispatch],
  [LOOK_AGAIN_SCENE, LookAgain], [REACH_BALANCE_SCENE, ReachBalance], [HANDOFF_SCENE, Handoff],
  [SPIRAL_SEARCH_SCENE, SpiralSearch], [CLOTH_UNFOLD_SCENE, ClothUnfold], [PARKED_OFF_SCENE, ParkedOff],
  [THIN_WALL_SCENE, ThinWall], [FIN_RAY_SCENE, FinRay], [SAME_MISS_SCENE, SameMiss], [GEAR_PLAY_SCENE, GearPlay],
  [VAN_WAITS_SCENE, VanWaits], [SPOON_DROP_SCENE, SpoonDrop], [TWO_CUPS_SCENE, TwoCups], [PAID_HOUR_SCENE, PaidHour],
  [THREE_CLIPS_SCENE, ThreeClips], [SAME_COMMAND_SCENE, SameCommand], [IMAGINED_PUSHES_SCENE, ImaginedPushes],
  [SHARED_MOVE_SCENE, SharedMove], [EXPERT_MARKS_SCENE, ExpertMarks],
  [STEER_BY_PICTURE_SCENE, SteerByPicture],
];

afterEach(cleanup);

describe('simple scenes', () => {
  it.each(SCENES)('$id stays short and plain, and draws a finite last frame', (scene, Scene) => {
    const count = (text: string) => text.split(/\s+/).length;
    expect(count(scene.headline!)).toBeLessThanOrEqual(10);
    expect(scene.beats.length).toBeLessThanOrEqual(3);
    for (const beat of scene.beats) expect(count(beat.caption)).toBeLessThanOrEqual(25);
    const total = totalDuration(beatSpans(scene.beats));
    expect(total).toBeGreaterThanOrEqual(3000);
    expect(total).toBeLessThanOrEqual(6000);
    expect(beatProgress(scene, total)).toEqual(scene.beats.map(() => 1));
    const { container } = render(<Scene />);
    expect(screen.getByTestId('motion-caption')).toHaveTextContent(scene.beats.at(-1)!.caption);
    expect(container.querySelector('[data-motion-stage]')!.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
  });
});

describe('each drawing shows what its caption says', () => {
  it('sprays over weeds only', () => {
    expect(sprayerAt([1, 0]).open).toBe(1);
    expect(sprayerAt([1, 1 / 3]).open).toBe(0);
    expect(sprayerAt([1, 1]).open).toBe(1);
  });
  it('uncovers the can only once the camera has moved', () => {
    const reach = (move: number) => Math.max(...viewAt(move).hidden.map(([x]) => x));
    expect(reach(0)).toBeGreaterThan(CAN.right);
    expect(reach(1)).toBeLessThan(CAN.left);
  });
  it('tips when only the torso reaches and balances when the hips go back', () => {
    const at = (...p: number[]) => bodyAt(p).weight[0];
    expect(at(1, 0, 0)).toBeLessThan(FOOT.toe);
    expect(at(1, 1, 0)).toBeGreaterThan(FOOT.toe);
    expect(at(1, 1, 1)).toBeLessThan(FOOT.toe);
    expect(at(1, 1, 1)).toBeGreaterThan(FOOT.heel);
  });
  it('uses the times in the warehouse table', () => {
    expect(PLANS.map(leavesAt)).toEqual([18, 12]);
  });
  it('drops the box only on the early release', () => {
    expect(handoffAt([1, 0, 0]).drop).toBeGreaterThan(0);
    expect(handoffAt([1, 1, 1]).drop).toBe(0);
    expect(handoffAt([1, 1, 0]).rightGap).toBeLessThan(handoffAt([1, 0.5, 0]).rightGap);
  });
  it('skips the wall at whole steps and stops at it when looking ahead', () => {
    expect(positionsAt(1, false).at(-1)).toBeGreaterThan(WALL);
    expect(positionsAt(1, true).at(-1)).toBeLessThan(WALL);
  });
  it('opens the cloth from a small share to its full size', () => {
    expect(coverageAt(0)).toBeLessThan(0.4);
    expect(coverageAt(1)).toBeCloseTo(1, 6);
  });
  it('dents the skin only while the ball touches it', () => {
    expect(touchAt(0.3).dent).toBe(0);
    for (const press of [0.4, 0.7, 1]) expect(touchAt(press).bottom).toBeCloseTo(74 + touchAt(press).dent, 6);
  });
  it('repeats the same reach from the wrong parking spot', () => {
    const taught = robotAt([1, 0, 0]);
    const missed = robotAt([1, 1, 1]);
    expect(missed.wrist).toEqual(taught.wrist);
    expect(taught.base - missed.base).toBe(SHORT);
    for (const back of [0, 0.01, 0.2, 0.5, 1]) expect(gripAt([1, back, 0])).toBeGreaterThanOrEqual(CAN_WIDTH - 1e-6);
    expect(gripAt([1, 1, 1])).toBeLessThan(CAN_WIDTH);
  });
  it('ends each search, print and trip where it should', () => {
    expect(spiralAt(1)).toEqual(HOLE);
    expect(printedAt(1).at).toEqual([240, 150]);
    expect(tripAt(1).placed).toBe(true);
    expect(headAt(0)[1]).toBeCloseTo(0, 6);
    expect(dotAt([10, 0], 1, 0)[0]).toBeGreaterThan(10);
    expect(legAt([1, 1], true).hip).toBeLessThan(legAt([1, 1], false).hip);
  });
  it('bends the strip away from the ball and the Fin Ray tip toward it', () => {
    expect(stripBend(1, 1)).toBeLessThan(0);
    expect(fingerBend(1, 1)).toBeGreaterThan(0);
    expect(stripBend(0.5, 1)).toBeCloseTo(fingerBend(0.5, 1), 6);
    expect(ballX(faceAt(0, fingerBend, 1))).toBeLessThan(ballX(faceAt(0, fingerBend, 0)));
  });
  it('keeps the marks within 1 mm of each other and 5 to 8 mm from the target', () => {
    const apart = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]) / MM;
    for (const mark of MARKS) {
      for (const other of MARKS) expect(apart(mark, other)).toBeLessThanOrEqual(1);
      expect(apart(mark, TARGET)).toBeGreaterThanOrEqual(5);
      expect(apart(mark, TARGET)).toBeLessThanOrEqual(8);
    }
    expect(penAt(1).made).toBe(MARKS.length);
  });
  it('holds the arm still through the gap, then keeps the same lag', () => {
    expect(gearsAt([1, 0]).arm).toBe(0);
    for (const follow of [0, 0.5, 1]) {
      const { asked, arm } = gearsAt([1, follow]);
      expect(asked - arm).toBeCloseTo(FREE / 2, 6);
    }
  });
  it('uses the article\'s delivery times, clip counts and hours', () => {
    expect(ROBOT.map((trip) => stopTime(trip) - ALONE)).toEqual([-35, 5]);
    expect(11154 / 3718).toBe([0, 1, 2].filter((i) => clipAt(1, i) === 1).length);
    expect(30 / ACCEPTED).toBeCloseTo(62.5, 6);
  });
  it('drops the spoon onto the dishes and lifts only the left cup', () => {
    expect(heightAt(0)).toBe(FLOAT);
    expect(heightAt(1)).toBe(0);
    expect(cupsAt([1, 1, 0])).toMatchObject({ left: 0, right: 0 });
    expect(cupsAt([1, 1, 1]).left).toBeGreaterThan(0);
    expect(cupsAt([1, 1, 1]).right).toBe(0);
  });
  it('moves only the touched block, and makes the push that ends nearest', () => {
    for (const p of [[1, 0], [1, 1]]) {
      const { hand, raised, lowered } = commandAt(p);
      expect(raised).toBe(0);
      expect(lowered).toBe(hand);
      expect(hand).not.toBe(0);
    }
    expect(missOf(ENDS[CHOSEN])).toBe(Math.min(...ENDS.map(missOf)));
  });
  it('gives both arms equal joint turns, then equal tool moves', () => {
    const [short, long] = ARMS.map((arm) => [armAt(arm, 0, 0), armAt(arm, 1, 0), armAt(arm, 1, 1)]);
    const travel = ([from, to]: typeof short) => Math.hypot(to.hand.x - from.hand.x, to.hand.y - from.hand.y);
    expect(short[1].angles).toEqual(long[1].angles);
    expect(travel(long)).toBeGreaterThan(travel(short));
    for (const arm of [short, long]) {
      expect(arm[2].hand.x - arm[1].hand.x).toBeCloseTo(MOVE, 6);
      expect(arm[1].hand.y).toBeCloseTo(arm[2].hand.y, 6);
    }
    const bend = (arm: typeof short) => ((arm[2].angles.elbow - arm[1].angles.elbow) * 180) / Math.PI;
    expect(bend(short) - bend(long)).toBeGreaterThan(15);
  });
  it('slips at the same place in both runs and returns only in the second', () => {
    expect(secondRun(0.4)).toBeCloseTo(firstRun(0.4), 6);
    expect(secondRun(0.4)).toBeGreaterThan(0);
    expect(firstRun(1)).toBeGreaterThan(50);
    expect(secondRun(1)).toBeCloseTo(0, 6);
  });
  it('puts the hand above the cup exactly when the picture matches', () => {
    expect(servoAt(0).seen).toBeGreaterThan(WANTED + 16);
    expect(servoAt(1).seen).toBeCloseTo(WANTED, 6);
    expect(servoAt(1).hand).toBe(SERVO_CUP);
  });
});
