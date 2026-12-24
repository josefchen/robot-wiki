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
    { id: 'taught', duration: 'long', caption: 'From the spot where it was taught, the arm reaches the can.' },
    { id: 'back', duration: 'long', caption: 'Next time, the base stops a little short.' },
    { id: 'miss', duration: 'long', caption: 'The arm repeats the same motion, and the hand closes on air.' },
  ],
};

const FLOOR = 190;
export const PARKED = 160;
export const SHORT = 44;
const SHOULDER = 92;
export const CUP_X = 270;
const LINK = 66;
/** The hand hangs straight down, its fingertips this far below the wrist. */
const HAND = 46;
const TIP = 110;
const REST = { x: 70, y: 36 };
const REACH = { x: CUP_X - PARKED, y: TIP - HAND };

/** The base and the hand relative to it: the second reach repeats the first exactly. */
export function robotAt([taught, back, miss]: readonly number[]) {
  const reach = back === 0 ? taught : miss > 0 ? miss : 1 - back;
  // Across first, then straight down over the cup; the base leaves only once the hand is clear.
  const across = Math.min(1, reach / 0.6);
  const down = Math.max(0, (reach - 0.6) / 0.4);
  const leave = Math.max(0, (back - 0.4) / 0.6);
  return { base: PARKED - SHORT * leave, wrist: { x: REST.x + (REACH.x - REST.x) * across, y: REST.y + (REACH.y - REST.y) * down }, reach };
}

export const CAN_WIDTH = 18;
/** The finger opening: it stops on the can when it holds it, and closes further on air. */
export function gripAt(p: readonly number[]) {
  const closed = Math.max(0, (robotAt(p).reach - 0.85) / 0.15);
  return 32 - (p[2] > 0 ? 24 : 32 - CAN_WIDTH) * closed;
}

function Robot({ base, wrist, gap, ghost = false }: { base: number; wrist: { x: number; y: number }; gap: number; ghost?: boolean }) {
  const shoulder = { x: base, y: SHOULDER };
  const target = { x: base + wrist.x, y: wrist.y };
  const { elbow } = armPoints(shoulder, LINK, LINK, armIk(shoulder, LINK, LINK, target, 'up')!);
  const arm = `M${r(shoulder.x)} ${shoulder.y} L${r(elbow.x)} ${r(elbow.y)} L${r(target.x)} ${r(target.y)}`;
  if (ghost) {
    return (
      <g fill="none" stroke={GREY} strokeWidth={1.25} strokeDasharray="4 3">
        <path d={arm} />
        <Hand x={target.x} y={target.y + HAND} angle={90} gap={gap} stem={22} dashed />
        <rect x={base - 34} y={146} width={68} height={32} rx={4} />
        <rect x={base - 9} y={SHOULDER} width={18} height={54} />
      </g>
    );
  }
  return (
    <>
      <Hand x={target.x} y={target.y + HAND} angle={90} gap={gap} stem={22} />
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
  const { base, wrist } = robotAt(p);
  const gap = gripAt(p);
  const missed = Math.max(0, p[2] * 5 - 4);
  const tip = base + REACH.x;
  return (
    <>
      <Floor y={FLOOR} />
      {p[1] > 0 ? <Robot base={PARKED} wrist={REACH} gap={18} ghost /> : null}
      <Ink>
        <path d="M258 131 V190 M364 131 V190" />
        <path d="M250 124 H372 V131 H250 Z" />
        <path d={`M${CUP_X - 9} 92 H${CUP_X + 9} V124 H${CUP_X - 9} Z M${CUP_X - 9} 97 H${CUP_X + 9}`} />
      </Ink>
      <Robot base={base} wrist={wrist} gap={gap} />
      <path d={`M${r(tip + 14)} 108 H${CUP_X - 13} m-6 -4 l6 4 l-6 4`} fill="none" stroke={ACCENT} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" opacity={r(missed)} />
      <Label x={CUP_X + 20} y={106} anchor="start" accent opacity={missed}>missed</Label>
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
