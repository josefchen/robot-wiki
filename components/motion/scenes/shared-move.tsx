'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { armIk, armPoints, type ArmAngles, type ArmPoint } from '@/components/motion/arm-sketch';
import { ACCENT, Floor, GREY, Hand, INK, Ink, Label, PAPER, pathOf, r, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const SHARED_MOVE_SCENE: SceneDefinition = {
  id: 'shared-move',
  title: 'One command for two arms',
  headline: 'Two arms can share a tool move, not joint angles',
  beats: [
    { id: 'joints', duration: 'long', caption: 'Turn both arms’ joints by the same angles, and the longer arm’s tool travels farther.' },
    { id: 'tool', duration: 'long', caption: 'Tell both tools to move right by the same amount, and each arm bends its joints differently.' },
  ],
};

const UPPER = 60;
/** Forearm lengths, hand included, and where each arm stands. */
export const ARMS = [
  { name: 'short forearm', base: { x: 52, y: 112 }, forearm: 72 },
  { name: 'long forearm', base: { x: 222, y: 112 }, forearm: 120 },
] as const;
type Arm = (typeof ARMS)[number];

const RAD = Math.PI / 180;
const FROM: ArmAngles = { shoulder: 74 * RAD, elbow: -76 * RAD };
const TURN: ArmAngles = { shoulder: -24 * RAD, elbow: -14 * RAD };
export const MOVE = 36;
const HAND = 34;

const turned = (share: number): ArmAngles => ({ shoulder: FROM.shoulder + TURN.shoulder * share, elbow: FROM.elbow + TURN.elbow * share });

/** The joint angles, elbow and tool of one arm. */
export function armAt(arm: Arm, joints: number, tool: number) {
  let angles = turned(joints);
  if (tool > 0) {
    const { hand } = armPoints(arm.base, UPPER, arm.forearm, turned(1));
    angles = armIk(arm.base, UPPER, arm.forearm, { x: hand.x + MOVE * tool, y: hand.y }, 'up')!;
  }
  return { angles, ...armPoints(arm.base, UPPER, arm.forearm, angles) };
}

const STEPS = Array.from({ length: 13 }, (_, i) => i / 12);
const xy = ({ x, y }: ArmPoint): Point => [x, y];

function ArmDrawing({ arm, joints, tool }: { arm: Arm; joints: number; tool: number }) {
  const { base } = arm;
  const { angles, elbow, hand } = armAt(arm, joints, tool);
  const along = angles.shoulder + angles.elbow;
  const wrist = { x: hand.x - HAND * Math.cos(along), y: hand.y + HAND * Math.sin(along) };
  const links = pathOf([xy(base), xy(elbow), xy(wrist)]);
  const start = armAt(arm, 1, 0).hand;
  return (
    <>
      <path d={pathOf(STEPS.map((s) => xy(armAt(arm, joints * s, 0).hand)))} fill="none" stroke={GREY} strokeWidth={1.5} strokeDasharray="4 3" />
      <Hand x={hand.x} y={hand.y} angle={-along / RAD} gap={10} stem={HAND - 22} />
      <Ink><path d={`M${base.x - 10} ${FLOOR} V${base.y} H${base.x + 10} V${FLOOR} Z`} /></Ink>
      <path d={links} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      <path d={links} fill="none" stroke={PAPER} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <Ink>
        <circle cx={base.x} cy={base.y} r={8} />
        <circle cx={r(elbow.x)} cy={r(elbow.y)} r={6} />
      </Ink>
      {tool > 0 ? <path d={`M${r(start.x)} ${r(start.y + 16)} H${r(start.x + MOVE * tool)} m-6 -4 l6 4 l-6 4`} fill="none" stroke={ACCENT} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /> : null}
    </>
  );
}
const FLOOR = 186;

function draw([joints, tool]: readonly number[]) {
  return (
    <>
      <Floor y={FLOOR} />
      {ARMS.map((arm) => (
        <g key={arm.name}>
          <ArmDrawing arm={arm} joints={joints} tool={tool} />
          <Label x={arm.base.x + 50} y={FLOOR + 18}>{arm.name}</Label>
        </g>
      ))}
    </>
  );
}

export function SharedMove({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={SHARED_MOVE_SCENE}
      draw={draw}
      height={212}
      className={className}
      method="Two arms that differ only in forearm length. Dashed lines are the paths from equal joint turns, and arrows are the equal tool moves. Lengths are illustrative."
    />
  );
}
