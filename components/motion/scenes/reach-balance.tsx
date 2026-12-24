'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, Floor, Ink, INK, Label, PAPER, pathOf, r, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const REACH_BALANCE_SCENE: SceneDefinition = {
  id: 'reach-balance',
  title: 'Reaching without falling',
  headline: 'To reach forward, the hips move back',
  beats: [
    { id: 'stand', duration: 'long', caption: "A standing robot's weight sits over its feet." },
    { id: 'reach', duration: 'long', caption: 'If only the arms and torso reach, the weight passes the toes and the robot would tip.' },
    { id: 'hips', duration: 'long', caption: 'Move the hips back at the same time and the weight stays over the feet.' },
  ],
};

const FLOOR = 190;
const ANKLE: Point = [170, FLOOR - 8];
export const FOOT = { heel: 158, toe: 188 };
type Pose = readonly [shank: number, thigh: number, torso: number, arm: number];
/** Degrees from straight up, positive forward; the arm is measured from straight down. */
const STAND: Pose = [2, -2, 0, 0];
const REACH: Pose = [4, -1, 68, 84];
const HIPS: Pose = [20, -58, 68, 84];

const step = ([x, y]: Point, degrees: number, length: number): Point => [
  x + length * Math.sin((degrees * Math.PI) / 180),
  y - length * Math.cos((degrees * Math.PI) / 180),
];
const middle = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const between = (a: Pose, b: Pose, t: number) => a.map((v, i) => v + (b[i] - v) * t) as unknown as Pose;

/** Joints and the centre of the robot's weight, from assumed shares of its mass. */
export function bodyAt([, reach, hips]: readonly number[]) {
  const [shank, thigh, torso, arm] = between(between(STAND, REACH, reach), HIPS, hips);
  const knee = step(ANKLE, shank, 40);
  const hip = step(knee, thigh, 40);
  const shoulder = step(hip, torso, 52);
  const head = step(shoulder, torso * 0.7, 17);
  const hand = step(shoulder, 180 - arm, 50);
  const parts: [Point, number][] = [
    [middle(ANKLE, knee), 0.14], [middle(knee, hip), 0.22], [middle(hip, shoulder), 0.45], [head, 0.07], [middle(shoulder, hand), 0.12],
  ];
  const weight = parts.reduce<Point>((sum, [at, share]) => [sum[0] + at[0] * share, sum[1] + at[1] * share], [0, 0]);
  return { knee, hip, shoulder, head, hand, weight };
}

function draw(p: readonly number[]) {
  const { knee, hip, shoulder, head, hand, weight } = bodyAt(p);
  const safe = weight[0] <= FOOT.toe;
  const Limb = ({ points, width }: { points: Point[]; width: number }) => (
    <>
      <path d={pathOf(points)} fill="none" stroke={INK} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      <path d={pathOf(points)} fill="none" stroke={PAPER} strokeWidth={width - 3} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
  return (
    <>
      <Floor y={FLOOR} />
      <Limb points={[ANKLE, knee, hip]} width={14} />
      <Ink><path d={`M${FOOT.heel} ${FLOOR} V${FLOOR - 9} H${FOOT.toe - 12} L${FOOT.toe} ${FLOOR} Z`} /></Ink>
      <Limb points={[hip, shoulder]} width={24} />
      <Limb points={[shoulder, hand]} width={10} />
      <Ink>
        <circle cx={r(head[0])} cy={r(head[1])} r={11} />
        {[knee, hip, shoulder].map(([x, y], i) => <circle key={i} cx={r(x)} cy={r(y)} r={3.5} />)}
      </Ink>
      <line x1={r(weight[0])} x2={r(weight[0])} y1={r(weight[1])} y2={FLOOR} stroke={ACCENT} strokeWidth={1.5} strokeDasharray="4 3" />
      <circle cx={r(weight[0])} cy={r(weight[1])} r={5} fill={ACCENT} />
      <path d={`M${r(weight[0])} ${FLOOR} l-5 9 h10 Z`} fill={ACCENT} />
      <Label x={250} y={FLOOR - 14} anchor="start" accent>{safe ? 'weight over the feet' : 'weight past the toes'}</Label>
    </>
  );
}

export function ReachBalance({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={REACH_BALANCE_SCENE}
      draw={draw}
      height={206}
      className={className}
      method="The blue dot is the center of the drawn body's weight, computed from assumed shares: 45% torso, 36% legs, 12% arms and 7% head. The robot is held still."
    />
  );
}
