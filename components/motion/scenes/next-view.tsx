'use client';

import { useId } from 'react';
import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, Camera, Floor, Hatch, Ink, Label, pathOf, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const NEXT_VIEW_SCENE: SceneDefinition = {
  id: 'next-view',
  title: 'Choosing the next view',
  headline: 'Moving the camera shows what the box hid',
  beats: [
    { id: 'blocked', duration: 'short', caption: 'The camera sees the front of the box. The space behind it is unknown.' },
    { id: 'move', duration: 'long', caption: 'From above, the camera sees past the box and finds the can.' },
  ],
};

const FLOOR = 176;
const BOX = { left: 170, right: 206, top: 96 };
export const CAN = { left: 238, right: 262, top: 140 };
const EDGE = 380;

/** The camera's place on its arc, and the region the box hides from it. */
export function viewAt(move: number) {
  const angle = (180 - 82 * move) * (Math.PI / 180);
  const camera: Point = [205 + 145 * Math.cos(angle), 130 - 100 * Math.sin(angle)];
  // The last ray that clears the box grazes its near top corner from below, its far one from above.
  const graze: Point = [camera[1] < BOX.top ? BOX.right : BOX.left, BOX.top];
  const slope = (graze[1] - camera[1]) / (graze[0] - camera[0]);
  const floorX = slope > 0 ? graze[0] + (FLOOR + 1 - graze[1]) / slope : Infinity;
  const end: Point = floorX < EDGE ? [floorX, FLOOR + 1] : [EDGE, graze[1] + slope * (EDGE - graze[0])];
  const hidden: Point[] = [graze, end, ...(floorX < EDGE ? [] : [[EDGE, FLOOR + 1] as Point]), [graze[0], FLOOR + 1]];
  return { camera, end, hidden };
}

function Drawing({ move }: { move: number }) {
  const hatch = `${useId().replace(/:/g, '')}-hatch`;
  const { camera, end, hidden } = viewAt(move);
  const aim = (Math.atan2(140 - camera[1], 215 - camera[0]) * 180) / Math.PI;
  return (
    <>
      <defs><Hatch id={hatch} /></defs>
      <Ink stroke={ACCENT}>
        <path d={`M${CAN.left} ${CAN.top} V${FLOOR - 1} H${CAN.right} V${CAN.top}`} />
        <ellipse cx={(CAN.left + CAN.right) / 2} cy={CAN.top} rx={(CAN.right - CAN.left) / 2} ry={4} />
      </Ink>
      <path d={`${pathOf(hidden)} Z`} fill={`url(#${hatch})`} />
      <line x1={camera[0].toFixed(2)} y1={camera[1].toFixed(2)} x2={end[0].toFixed(2)} y2={end[1].toFixed(2)} stroke="var(--line-strong)" />
      <Floor y={FLOOR} />
      <Ink>
        <rect x={BOX.left} y={BOX.top} width={BOX.right - BOX.left} height={FLOOR - BOX.top} />
        <path d={`M${BOX.left} ${BOX.top + 14} H${BOX.right}`} />
      </Ink>
      <Camera x={camera[0]} y={camera[1]} angle={aim} />
      <Label x={300} y={84} muted opacity={1 - Math.min(1, move * 3)}>unknown</Label>
      <Label x={274} y={148} anchor="start" accent opacity={Math.max(0, move * 4 - 3)}>found</Label>
    </>
  );
}

export function NextView({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={NEXT_VIEW_SCENE}
      draw={([, move]) => <Drawing move={move} />}
      height={186}
      className={className}
      method="A side view. The hatched region is exactly what the box blocks from the camera's lens, recomputed as the camera moves."
    />
  );
}
