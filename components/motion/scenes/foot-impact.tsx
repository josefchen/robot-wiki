'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, Floor, Ink, Label, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const FOOT_IMPACT_SCENE: SceneDefinition = {
  id: 'foot-impact',
  title: 'A leg landing',
  headline: 'A low gear ratio lets the leg give',
  beats: [
    { id: 'fall', duration: 'long', linear: true, caption: 'Two legs drop to the floor. Only their gear ratios differ.' },
    { id: 'land', duration: 'long', caption: 'The low ratio lets the knee bend and soften the landing. The high ratio resists, so the leg takes a jolt.' },
  ],
};

const FLOOR = 176;
const LINK = 44;
const STANCE = 82;

/** Hip height above the foot and the foot's height above the floor. */
export function legAt([fall, land]: readonly number[], yields: boolean) {
  return { lift: 34 * (1 - fall * fall), hip: STANCE - (yields ? 30 : 3) * land };
}

function Leg({ x, lift, hip }: { x: number; lift: number; hip: number }) {
  const foot = FLOOR - lift - 4;
  const top = foot - hip;
  const knee = Math.sqrt(LINK ** 2 - (hip / 2) ** 2);
  return (
    <Ink>
      <path d={`M${x} ${r(top)} L${r(x - knee)} ${r(top + hip / 2)} L${x} ${r(foot)}`} fill="none" strokeWidth={7} />
      <path d={`M${x} ${r(top)} L${r(x - knee)} ${r(top + hip / 2)} L${x} ${r(foot)}`} fill="none" stroke="var(--motion-stage)" strokeWidth={4} />
      <rect x={x - 34} y={r(top - 24)} width={68} height={24} rx={3} />
      <circle cx={x} cy={r(top)} r={9} />
      <circle cx={r(x - knee)} cy={r(top + hip / 2)} r={5} />
      <circle cx={x} cy={r(foot)} r={4} />
    </Ink>
  );
}

function draw(p: readonly number[]) {
  return (
    <>
      <Floor y={FLOOR} />
      <Leg x={110} {...legAt(p, true)} />
      <Leg x={290} {...legAt(p, false)} />
      <g stroke={ACCENT} strokeWidth={2} strokeLinecap="round" opacity={r(Math.min(1, p[1] * 50))}>
        <path d={`M308 ${FLOOR - 8} l16 -7 M306 ${FLOOR - 16} l11 -13 M272 ${FLOOR - 8} l-16 -7 M274 ${FLOOR - 16} l-11 -13`} />
      </g>
      <Label x={110} y={198}>low gear ratio</Label>
      <Label x={290} y={198}>high gear ratio</Label>
    </>
  );
}

export function FootImpact({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={FOOT_IMPACT_SCENE}
      draw={draw}
      height={206}
      className={className}
      method="A schematic, not a simulation. A higher ratio multiplies the motor's own inertia at the joint, so the ground has more to push against."
    />
  );
}
