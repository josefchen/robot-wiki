'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, Ink, Label, pathOf, r, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const HEAD_MOTION_SCENE: SceneDefinition = {
  id: 'head-motion',
  title: 'Hand motion in head-camera video',
  headline: "Remove the head's motion to get the hand's",
  beats: [
    { id: 'video', duration: 'long', linear: true, caption: 'In the video, everything shakes with the head, so the path of the hand looks wobbly.' },
    { id: 'removed', duration: 'long', linear: true, caption: "Software recovers the camera's path and subtracts it. What remains is the hand reaching for the cup." },
  ],
};

const START: Point = [48, 100];
const CUP: Point = [128, 62];

/** The hand in the room, then the head's sway, at a share of the reach. */
export const handAt = (t: number): Point => [
  START[0] + (CUP[0] - 18 - START[0]) * t,
  START[1] + (CUP[1] - START[1]) * t - 26 * Math.sin(Math.PI * t),
];
export const headAt = (t: number): Point => [
  7 * Math.sin(t * 19) + 4 * Math.sin(t * 41),
  8 * Math.sin(t * 23 + 1) + 4 * Math.sin(t * 47) - 8 * Math.sin(1),
];
const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
const trace = (share: number, shake: boolean) =>
  pathOf(Array.from({ length: 61 }, (_, i) => {
    const t = (share * i) / 60;
    return shake ? add(handAt(t), headAt(t)) : handAt(t);
  }));

function Panel({ x, share, shake, label }: { x: number; share: number; shake: boolean; label: string }) {
  const sway: Point = shake ? headAt(share) : [0, 0];
  const hand = add(handAt(share), sway);
  const cup = add(CUP, sway);
  return (
    <g transform={`translate(${x} 8)`}>
      <rect width={180} height={136} fill="none" stroke="var(--line-strong)" />
      <path d={trace(share, shake)} fill="none" stroke={ACCENT} strokeWidth={1.75} strokeLinejoin="round" />
      <Ink transform={`translate(${r(cup[0])} ${r(cup[1])})`}>
        <path d="M12 -6 C24 -8 24 12 11 10" fill="none" />
        <path d="M-12 -14 H12 L9 18 H-9 Z" />
      </Ink>
      <Ink transform={`translate(${r(hand[0])} ${r(hand[1])})`}>
        <path d="M-34 -5 H-18 V7 H-34" />
        <path d="M-20 -8 C-12 -13 -8 -12 0 -11 C4 -11 4 -6 0 -6 L-8 -5 L2 -4 C6 -3 5 1 2 1 L-6 1 L0 3 C3 5 1 8 -2 8 L-20 8 Z" />
      </Ink>
      <Label x={90} y={156}>{label}</Label>
    </g>
  );
}

function draw([video, removed]: readonly number[]) {
  return (
    <>
      <Panel x={10} share={video} shake label="what the camera records" />
      <Panel x={210} share={removed} shake={false} label="head motion removed" />
    </>
  );
}

export function HeadMotion({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={HEAD_MOTION_SCENE}
      draw={draw}
      height={172}
      className={className}
      method="Both panels use one invented reach. The left adds the same head sway to the hand and the cup, and the right leaves it out."
    />
  );
}
