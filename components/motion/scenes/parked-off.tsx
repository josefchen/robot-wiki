'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { armIk, armPoints } from '@/components/motion/arm-sketch';
import { ACCENT, Floor, GREY, Hand, INK, Ink, Label, PAPER, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const PARKED_OFF_SCENE: SceneDefinition = {
  id: 'parked-off',
  title: 'A base parked off its mark',
  headline: 'Park a little off, and the same reach misses',
  beats: [
    { id: 'taught', caption: 'From the spot where it was taught, the arm reaches the cup.' },
    { id: 'back', duration: 'short', caption: 'Next time, the base stops a little short.' },
    { id: 'miss', caption: 'The arm repeats the same motion, and the hand closes on air.' },
  ],
};

const FLOOR = 190;
export const PARKED = 140;
export const SHORT = 34;
const SHOULDER = 92;
export const CUP_X = 270;
const REST = { x: 64, y: 62 };
const REACH = { x: CUP_X - PARKED - 46, y: 104 };

/** The base and the hand relative to it: the second reach repeats the first exactly. */
export function robotAt([taught, back, miss]: readonly number[]) {
  const reach = back === 0 ? taught : miss > 0 ? miss : 1 - back;
  return { base: PARKED - SHORT * back, wrist: { x: REST.x + (REACH.x - REST.x) * reach, y: REST.y + (REACH.y - REST.y) * reach }, reach };
}

function Robot({ base, wrist, gap, ghost = false }: { base: number; wrist: { x: number; y: number }; gap: number; ghost?: boolean }) {
  const shoulder = { x: base, y: SHOULDER };
  const target = { x: base + wrist.x, y: wrist.y };
  const { elbow } = armPoints(shoulder, 56, 56, armIk(shoulder, 56, 56, target, 'up')!);
  const arm = `M${r(shoulder.x)} ${shoulder.y} L${r(elbow.x)} ${r(elbow.y)} L${r(target.x)} ${r(target.y)}`;
  if (ghost) {
    return (
      <g fill="none" stroke={GREY} strokeWidth={1.25} strokeDasharray="4 3">
        <path d={arm} />
        <rect x={base - 34} y={146} width={68} height={32} rx={4} />
        <rect x={base - 9} y={SHOULDER} width={18} height={54} />
      </g>
    );
  }
  return (
    <>
      <Hand x={target.x + 46} y={target.y} gap={gap} stem={22} />
      <Ink>
        <rect x={r(base - 9)} y={SHOULDER} width={18} height={54} />
        <rect x={r(base - 34)} y={146} width={68} height={32} rx={4} />
        <circle cx={r(base - 20)} cy={180} r={10} />
        <circle cx={r(base + 20)} cy={180} r={10} />
      </Ink>
      <path d={arm} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      <path d={arm} fill="none" stroke={PAPER} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <Ink>
        <circle cx={r(shoulder.x)} cy={shoulder.y} r={8} />
        <circle cx={r(elbow.x)} cy={r(elbow.y)} r={6} />
      </Ink>
    </>
  );
}

function draw(p: readonly number[]) {
  const { base, wrist, reach } = robotAt(p);
  const gap = 34 - 14 * Math.max(0, (reach - 0.85) / 0.15);
  const tip = base + REACH.x + 46;
  return (
    <>
      <Floor y={FLOOR} />
      <Ink>
        <path d="M250 124 H372 V131 H364 V190 M258 131 V190 M258 131 H364" fill="none" />
        <path d={`M${CUP_X + 9} 92 C${CUP_X + 22} 92 ${CUP_X + 22} 112 ${CUP_X + 9} 112`} fill="none" />
        <path d={`M${CUP_X - 9} 86 H${CUP_X + 9} V124 H${CUP_X - 9} Z`} />
      </Ink>
      {p[1] > 0 ? <Robot base={PARKED} wrist={REACH} gap={20} ghost /> : null}
      <Robot base={base} wrist={wrist} gap={gap} />
      <g opacity={r(p[2])} stroke={ACCENT} strokeWidth={2}>
        <path d={`M${r(tip + 2)} 70 V78 M${r(tip + 2)} 74 H${CUP_X - 2} M${CUP_X - 2} 70 V78`} fill="none" />
      </g>
      <Label x={(tip + CUP_X) / 2} y={62} accent opacity={p[2]}>misses</Label>
    </>
  );
}

export function ParkedOff({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={PARKED_OFF_SCENE}
      draw={draw}
      height={200}
      className={className}
      method="The arm replays the same joint motion from both parking spots. The dashed outline is the taught position. Distances are not to scale."
    />
  );
}
