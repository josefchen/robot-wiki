'use client';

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
const VIEWS = [
  { name: 'left', camera: { x: 34, y: 96, angle: 12 }, y: 10 },
  { name: 'above', camera: { x: 196, y: 30, angle: 140 }, y: 68 },
  { name: 'right', camera: { x: 202, y: 112, angle: 180 }, y: 126 },
] as const;

/** Clips leave their cameras one after another. */
export const clipAt = (save: number, i: number) => Math.min(1, Math.max(0, save * 2 - i * 0.5));

/** The clip shows the end of the lift: from the sides a held block, from above a block between fingers. */
function Clip({ view, share }: { view: (typeof VIEWS)[number]; share: number }) {
  const x = view.camera.x + (FRAME.x - view.camera.x) * share;
  const y = view.camera.y + (view.y - view.camera.y) * share;
  const scale = 0.15 + 0.85 * share;
  return (
    <g transform={`translate(${r(x)} ${r(y)}) scale(${r(scale)})`} opacity={r(Math.min(1, share * 5))}>
      <rect width={FRAME.width} height={FRAME.height} fill={PAPER} stroke={ACCENT} strokeWidth={2} />
      {view.name === 'above' ? (
        <Ink><rect x={33} y={15} width={18} height={18} fill={LIGHT} /><rect x={26} y={18} width={6} height={12} /><rect x={52} y={18} width={6} height={12} /></Ink>
      ) : (
        <Ink>
          <path d="M8 40 H76" />
          <rect x={35} y={18} width={14} height={14} fill={LIGHT} />
          <path d="M38 2 H46 V9 H38 Z M31 9 H53 V13 H31 Z M31 13 H35 V25 H31 Z M49 13 H53 V25 H49 Z" />
        </Ink>
      )}
    </g>
  );
}

function draw([film, save]: readonly number[]) {
  const down = Math.min(1, film / 0.4);
  const close = Math.min(1, Math.max(0, (film - 0.4) / 0.15));
  const lift = 44 * Math.max(0, (film - 0.55) / 0.45);
  const top = TABLE - 26 - lift;
  return (
    <>
      <Floor y={TABLE} from={20} to={236} />
      <rect x={BLOCK_X - 13} y={r(top)} width={26} height={26} fill={LIGHT} stroke={INK} strokeWidth={1.5} />
      <Hand x={BLOCK_X} y={top + 18 - 44 * (1 - down)} angle={90} gap={38 - 12 * close} stem={24} />
      {VIEWS.map(({ name, camera }) => <Camera key={name} {...camera} />)}
      {VIEWS.map((view, i) => <Clip key={view.name} view={view} share={clipAt(save, i)} />)}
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
      method="ArmnetBench saves each attempt once per camera: its 11,154 clips hold 3,718 attempts."
    />
  );
}
