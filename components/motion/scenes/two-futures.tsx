'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, GREY, INK, Ink, Label, PAPER, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const TWO_FUTURES_SCENE: SceneDefinition = {
  id: 'two-futures',
  title: 'Predicting a pedestrian',
  headline: 'The average of two futures is neither',
  beats: [
    { id: 'futures', duration: 'long', caption: 'A pedestrian at the curb may cross or wait.' },
    { id: 'average', duration: 'long', caption: 'The average of the two is a person standing mid-road, which neither future contains.' },
    { id: 'both', duration: 'long', caption: 'So the car keeps both futures and plans for either.' },
  ],
};

const X = 290;
const CURB = { top: 44, bottom: 156 };
export const WAITS = 28;
export const CROSSES = 172;
export const AVERAGE = (WAITS + CROSSES) / 2;

function Person({ x, y, colour = INK, dashed = false, opacity = 1 }: { x: number; y: number; colour?: string; dashed?: boolean; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${r(y)})`} fill={PAPER} stroke={colour} strokeWidth={1.5} strokeDasharray={dashed ? '3 3' : undefined} opacity={r(opacity)}>
      <path d="M-6 16 V4 C-6 -4 6 -4 6 4 V16 Z" />
      <circle cy={-8} r={5} />
    </g>
  );
}

function draw([futures, average, plan]: readonly number[]) {
  const car = 40 + 130 * plan;
  // The highlight moves from the average to the two real futures as the car starts to plan.
  const kept = plan > 0.1;
  const real = kept ? ACCENT : INK;
  return (
    <>
      <g stroke={INK} strokeWidth={1.5}>
        <line x1={10} x2={390} y1={CURB.top} y2={CURB.top} />
        <line x1={10} x2={390} y1={CURB.bottom} y2={CURB.bottom} />
      </g>
      <line x1={10} x2={390} y1={100} y2={100} stroke={GREY} strokeWidth={1} strokeDasharray="14 10" />
      <line x1={X} x2={X} y1={WAITS} y2={r(WAITS + (CROSSES - WAITS) * futures)} stroke={INK} strokeWidth={1.5} strokeDasharray="4 4" />
      <Person x={X} y={WAITS} colour={real} />
      <Person x={X} y={WAITS + (CROSSES - WAITS) * futures} colour={real} dashed opacity={futures} />
      <Person x={X} y={AVERAGE} colour={kept ? GREY : ACCENT} opacity={average} />
      <Label x={X + 22} y={WAITS + 4} anchor="start" accent={kept} opacity={futures}>waits</Label>
      <Label x={X + 22} y={CROSSES + 4} anchor="start" accent={kept} opacity={futures}>crosses</Label>
      <Label x={X + 22} y={AVERAGE - 8} anchor="start" accent={!kept} muted={kept} opacity={average}>average</Label>
      <Ink transform={`translate(${r(car)} 128)`}>
        <rect x={-32} y={-16} width={64} height={32} rx={7} />
        <path d="M6 -12 L16 -9 V9 L6 12 Z M-22 -10 L-15 -12 V12 L-22 10 Z" />
      </Ink>
    </>
  );
}

export function TwoFutures({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={TWO_FUTURES_SCENE}
      draw={draw}
      height={200}
      className={className}
      method="A road seen from above. The average is the midpoint between the position after waiting and the position after crossing."
    />
  );
}
