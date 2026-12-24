'use client';

import type { ReactNode } from 'react';
import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, Camera, Floor, Hand, INK, Ink, Label, LIGHT, PAPER, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const THREE_CLIPS_SCENE: SceneDefinition = {
  id: 'three-clips',
  title: 'One attempt, three cameras',
  headline: 'One attempt can count as three clips',
  beats: [
    { id: 'film', duration: 'long', caption: 'Three cameras film the robot as it lifts a block once.' },
    { id: 'save', duration: 'long', caption: 'Each view is saved as its own clip, so one attempt becomes three.' },
  ],
};

const TABLE = 150;
const BLOCK_X = 118;
const FRAME = { x: 278, width: 84, height: 48 } as const;
/** The front camera faces the scene, the second looks down on it, and the third rides on the wrist. */
const VIEWS = [
  { name: 'above', y: 10 },
  { name: 'wrist', y: 68 },
  { name: 'front', y: 126 },
] as const;
type View = (typeof VIEWS)[number]['name'];

/** The wrist camera moves with the hand, whose block sits `lift` above the table. */
export const cameraAt = (view: View, handY: number) =>
  view === 'above' ? { x: 180, y: 34, angle: 125 } : view === 'wrist' ? { x: BLOCK_X + 32, y: handY - 26, angle: 115 } : { x: 212, y: 136, angle: 205 };

/** Clips leave their cameras one after another. */
export const clipAt = (save: number, i: number) => Math.min(1, Math.max(0, save * 2 - i * 0.5));

/** Each camera's own picture of the held block: from the front, from above, and down between the fingers. */
const PICTURES: Record<View, ReactNode> = {
  front: <>
    <path d="M8 42 H76" />
    <rect x={35} y={18} width={14} height={14} fill={LIGHT} />
    <path d="M38 2 H46 V9 H38 Z M31 9 H53 V13 H31 Z M31 13 H35 V25 H31 Z M49 13 H53 V25 H49 Z" />
  </>,
  above: <>
    <rect x={8} y={6} width={68} height={36} fill="none" />
    <rect x={36} y={18} width={12} height={12} fill={LIGHT} />
    <path d="M31 19 H35 V29 H31 Z M49 19 H53 V29 H49 Z M33 21 H51 V27 H33 Z" />
  </>,
  wrist: <>
    <rect x={27} y={12} width={30} height={26} fill={LIGHT} />
    <path d="M12 48 L18 18 H27 V48 Z M72 48 L66 18 H57 V48 Z" />
  </>,
};

function Clip({ view, from, share }: { view: (typeof VIEWS)[number]; from: { x: number; y: number }; share: number }) {
  const x = from.x + (FRAME.x - from.x) * share;
  const y = from.y + (view.y - from.y) * share;
  return (
    <g transform={`translate(${r(x)} ${r(y)}) scale(${r(0.15 + 0.85 * share)})`} opacity={r(Math.min(1, share * 5))}>
      <rect width={FRAME.width} height={FRAME.height} fill={PAPER} stroke={ACCENT} strokeWidth={2} />
      <Ink>{PICTURES[view.name]}</Ink>
    </g>
  );
}

function draw([film, save]: readonly number[]) {
  const down = Math.min(1, film / 0.4);
  const close = Math.min(1, Math.max(0, (film - 0.4) / 0.15));
  const lift = 44 * Math.max(0, (film - 0.55) / 0.45);
  const top = TABLE - 26 - lift;
  const handY = top + 18 - 44 * (1 - down);
  return (
    <>
      <Floor y={TABLE} from={20} to={236} />
      <rect x={BLOCK_X - 13} y={r(top)} width={26} height={26} fill={LIGHT} stroke={INK} strokeWidth={1.5} />
      <Hand x={BLOCK_X} y={handY} angle={90} gap={38 - 12 * close} stem={24} />
      {VIEWS.map(({ name }) => <Camera key={name} {...cameraAt(name, handY)} />)}
      {VIEWS.map((view, i) => <Clip key={view.name} view={view} from={cameraAt(view.name, handY)} share={clipAt(save, i)} />)}
      <Label x={BLOCK_X} y={TABLE + 26}>1 attempt</Label>
      <Label x={FRAME.x + FRAME.width / 2} y={192} accent opacity={Math.max(0, save * 5 - 4)}>3 clips</Label>
    </>
  );
}

export function ThreeClips({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={THREE_CLIPS_SCENE}
      draw={draw}
      height={202}
      className={className}
      method="The cameras look from the front, from above and from the wrist. ArmnetBench saves each attempt once per camera: its 11,154 clips hold 3,718 attempts."
    />
  );
}
