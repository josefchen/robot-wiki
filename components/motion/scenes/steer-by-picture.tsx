'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, Camera, Floor, GREY, Hand, INK, Ink, Label, LIGHT, PAPER, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const STEER_BY_PICTURE_SCENE: SceneDefinition = {
  id: 'steer-by-picture',
  title: 'Steering by the picture',
  headline: 'Move the hand until the picture looks right',
  beats: [
    { id: 'see', duration: 'long', caption: 'In the picture from the camera on the hand, the cup is not yet in its outline.' },
    { id: 'move', duration: 'long', caption: 'The robot moves until the picture matches. Then the hand is above the cup.' },
  ],
};

const TABLE = 170;
export const CUP_X = 156;
const START = 134;
/** The camera hangs this far to the left of the fingers. */
const MOUNT = 30;
const VIEW = 96;
const PICTURE = { x: 240, y: 40, width: 150, height: 104 } as const;
const SCALE = PICTURE.width / 2 / VIEW;
const CUP = 15;

/** Where the hand is, and how far the cup sits from the middle of the picture. */
export function servoAt(move: number) {
  const hand = START + (CUP_X - START) * move;
  return { hand, camera: hand - MOUNT, seen: (CUP_X - (hand - MOUNT)) * SCALE };
}
export const WANTED = MOUNT * SCALE;

const cupFromAbove = (radius: number) => <><path d={`M${radius - 2} -5 C${radius + 9} -8 ${radius + 9} 8 ${radius - 2} 5`} fill="none" /><circle r={radius} /></>;

function draw([see, move]: readonly number[]) {
  const { hand, camera, seen } = servoAt(move);
  const middle = { x: PICTURE.x + PICTURE.width / 2, y: PICTURE.y + PICTURE.height / 2 };
  const off = seen - WANTED;
  return (
    <>
      <path d={`M${r(camera)} 66 L${r(Math.max(6, camera - VIEW))} ${TABLE} H${r(camera + VIEW)} Z`} fill={LIGHT} opacity={0.5} />
      <Floor y={TABLE} from={6} to={222} />
      <Ink>
        <path d={`M${CUP_X + CUP - 1} ${TABLE - 24} h7 v14 h-7`} fill="none" />
        <path d={`M${CUP_X - CUP} ${TABLE - 30} H${CUP_X + CUP} L${CUP_X + CUP - 3} ${TABLE} H${CUP_X - CUP + 3} Z`} />
        <path d={`M${r(camera)} 44 H${r(hand)}`} fill="none" />
      </Ink>
      <Hand x={hand} y={86} angle={90} gap={36} stem={34} />
      <Camera x={camera} y={62} angle={90} />
      <rect x={PICTURE.x} y={PICTURE.y} width={PICTURE.width} height={PICTURE.height} fill={PAPER} stroke={INK} strokeWidth={1.5} />
      <Label x={middle.x} y={PICTURE.y - 12}>what the camera sees</Label>
      <g transform={`translate(${r(middle.x + seen)} ${middle.y})`} fill={LIGHT} stroke={INK} strokeWidth={1.5}>{cupFromAbove(12)}</g>
      <g transform={`translate(${r(middle.x + WANTED)} ${middle.y})`} fill="none" stroke={ACCENT} strokeWidth={2} strokeDasharray="4 3">{cupFromAbove(16)}</g>
      {off > 4 ? (
        <path d={`M${r(middle.x + seen)} ${middle.y + 26} H${r(middle.x + seen - off * see)} m5 -4 l-5 4 l5 4`} fill="none" stroke={GREY} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" opacity={r(Math.min(1, see * 3) * Math.min(1, (off - 4) / 6))} />
      ) : null}
      <Label x={middle.x} y={PICTURE.y + PICTURE.height + 20} accent opacity={Math.max(0, move * 8 - 7)}>match</Label>
    </>
  );
}

export function SteerByPicture({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={STEER_BY_PICTURE_SCENE}
      draw={draw}
      height={190}
      className={className}
      method="The cup stays put on the table; only the camera on the hand moves. The dashed outline is where the cup should appear in the picture. The distances are illustrative."
    />
  );
}
