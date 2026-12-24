'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { clamp01 } from '@/components/motion/easing';
import { ACCENT, Floor, Hand, Ink, Label, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const HANDOFF_SCENE: SceneDefinition = {
  id: 'handoff',
  title: 'Handing over a box',
  headline: 'Let go only after the other hand grips',
  beats: [
    { id: 'early', duration: 'long', linear: true, caption: 'The left hand opens on schedule. The right hand is late, so the box falls.' },
    { id: 'wait', duration: 'long', caption: 'Try again. The left hand holds on until the right hand has a grip.' },
    { id: 'release', duration: 'long', caption: 'With the right hand holding, the left can safely let go.' },
  ],
};

const FLOOR = 186;
const HELD = 118;
const TAB = 32;
const CLOSED = 8;
const OPEN = 28;
const mix = (from: number, to: number, t: number) => from + (to - from) * t;

/** Both hands' heights and openings, and the box's drop. The second try starts with the box held again. */
export function handoffAt([early, wait, release]: readonly number[]) {
  if (wait === 0) {
    const fall = clamp01((early - 0.45) / 0.35);
    return { left: 0, leftGap: mix(CLOSED, OPEN, clamp01((early - 0.3) / 0.15)), right: 62, rightGap: OPEN, drop: (FLOOR - HELD - 36) * fall * fall };
  }
  return {
    left: 40 * clamp01((release - 0.35) / 0.65),
    leftGap: mix(CLOSED, OPEN, clamp01(release / 0.35)),
    right: 62 * (1 - clamp01(wait / 0.7)),
    rightGap: mix(OPEN, CLOSED, clamp01((wait - 0.7) / 0.3)),
    drop: 0,
  };
}

function draw(p: readonly number[]) {
  const { left, leftGap, right, rightGap, drop } = handoffAt(p);
  return (
    <>
      <Floor y={FLOOR} />
      <Ink stroke={ACCENT} transform={`translate(200 ${r(HELD + drop)})`}>
        <rect x={-TAB - 4} y={-24} width={8} height={24} />
        <rect x={TAB - 4} y={-24} width={8} height={24} />
        <rect x={-54} width={108} height={36} />
      </Ink>
      <Hand x={200 - TAB} y={HELD - 4 - left} angle={90} gap={leftGap} stem={110} />
      <Hand x={200 + TAB} y={HELD - 4 - right} angle={90} gap={rightGap} stem={110} />
      <Label x={138} y={50} anchor="end">left hand</Label>
      <Label x={262} y={50} anchor="start">right hand</Label>
    </>
  );
}

export function Handoff({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={HANDOFF_SCENE}
      draw={draw}
      height={196}
      className={className}
      method="Two robot hands pass a box with two grip tabs. The timing is staged and does not come from a recorded trial."
    />
  );
}
