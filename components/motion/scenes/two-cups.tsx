'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, Floor, Hand, INK, Ink, Label, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const TWO_CUPS_SCENE: SceneDefinition = {
  id: 'two-cups',
  title: 'Which cup hides the ball?',
  headline: 'Once the cups are down, only memory helps',
  beats: [
    { id: 'see', duration: 'long', caption: 'The robot sees a ball under the left cup. Then both cups come down.' },
    { id: 'same', duration: 'long', caption: 'Now both cups look the same. The current picture cannot say which one to lift.' },
    { id: 'lift', duration: 'long', caption: 'A robot that remembers the earlier view lifts the left one.' },
  ],
};

const TABLE = 176;
export const CUPS = { left: 130, right: 270 } as const;
const UP = 62;
/** Fingertip height that holds the knob of a cup standing on the table. */
const HOLD = TABLE - 62;

/** How high each cup is, and where the hand is. */
export function cupsAt([see, same, lift]: readonly number[]) {
  const lowered = Math.max(0, (see - 0.35) / 0.65);
  const reach = Math.min(1, lift / 0.5);
  const raise = Math.max(0, (lift - 0.5) / 0.5);
  const sway = same < 1 ? Math.sin(same * 2 * Math.PI) * 46 : 0;
  return {
    left: UP * (1 - lowered) + UP * raise,
    right: UP * (1 - lowered),
    hand: { x: 200 + sway + (CUPS.left - 200) * reach, y: HOLD - 50 + 50 * Math.max(0, reach * 2 - 1) - UP * raise },
    shown: Math.min(1, same * 5),
    grip: 26 - 14 * Math.min(1, Math.max(0, (lift - 0.4) / 0.1)),
  };
}

function Cup({ x, up }: { x: number; up: number }) {
  const base = TABLE - up;
  return (
    <Ink>
      <path d={`M${x - 34} ${r(base)} L${x - 25} ${r(base - 50)} H${x + 25} L${x + 34} ${r(base)} Z`} />
      <rect x={x - 6} y={r(base - 62)} width={12} height={12} />
      <path d={`M${x - 32.5} ${r(base - 8)} H${x + 32.5}`} />
    </Ink>
  );
}

function draw(p: readonly number[]) {
  const { left, right, hand, shown, grip } = cupsAt(p);
  return (
    <>
      <Floor y={TABLE} from={60} to={340} />
      <circle cx={CUPS.left} cy={TABLE - 13} r={12} fill={ACCENT} stroke={INK} strokeWidth={1.5} />
      <Cup x={CUPS.left} up={left} />
      <Cup x={CUPS.right} up={right} />
      <g opacity={r(shown)}><Hand x={hand.x} y={hand.y + 8} angle={90} gap={grip} stem={30} /></g>
      <Label x={CUPS.left} y={TABLE + 18}>left</Label>
      <Label x={CUPS.right} y={TABLE + 18}>right</Label>
    </>
  );
}

export function TwoCups({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={TWO_CUPS_SCENE}
      draw={draw}
      height={202}
      className={className}
      method="A made-up task. A policy that uses only the current picture can do no better here than guess."
    />
  );
}
