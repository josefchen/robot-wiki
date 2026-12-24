'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { armIk, armPoints } from '@/components/motion/arm-sketch';
import { clamp01, smooth } from '@/components/motion/easing';
import { ACCENT, Camera, Floor, Hand, Ink, Label, r, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const LOOK_AGAIN_SCENE: SceneDefinition = {
  id: 'look-again',
  title: 'An agent checks its work',
  headline: 'Looking again catches the missed grasp',
  beats: [
    { id: 'miss', duration: 'long', linear: true, caption: 'The agent calls a grasp skill. The fingers slip, and the block stays behind.' },
    { id: 'look', duration: 'long', caption: 'A new camera image shows an empty tray, so the job is not done.' },
    { id: 'retry', duration: 'long', linear: true, caption: 'The agent tries again. This time the image shows the block in the tray.' },
  ],
};

const FLOOR = 180;
const BASE = { x: 62, y: 134 };
const LINK = 118;
const BLOCK: Point = [160, FLOOR - 9];
const TRAY: Point = [286, FLOOR - 16];
const HIGH = 108;
const HOME: Point = [215, 84];

const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** The hand's round trip: down on the block, up, across, down over the tray, and clear of it. */
const STOPS: readonly Point[] = [HOME, [BLOCK[0], HIGH], [BLOCK[0], BLOCK[1] + 3], [BLOCK[0], HIGH], HOME, [TRAY[0], HIGH], [TRAY[0], FLOOR - 9], HOME];
export function tripAt(share: number) {
  const s = clamp01(share) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(s));
  return { hand: mix(STOPS[i], STOPS[i + 1], smooth(s - i)), closed: s >= 2 && s < 6, lifted: s > 2 && s < 6, placed: s >= 6 };
}

function draw([miss, look, retry]: readonly number[]) {
  const trying = retry > 0;
  // The missed try ends high over the tray; the arm goes home while the agent looks.
  const first = tripAt((miss * 5) / 7);
  const second = tripAt(retry);
  const hand = trying ? second.hand : mix(first.hand, STOPS[0], look);
  const closed = trying ? second.closed : first.closed && look < 0.5;
  const block: Point = !trying ? BLOCK : second.placed ? [TRAY[0], FLOOR - 11] : second.lifted ? [hand[0], hand[1] - 3] : BLOCK;
  const wrist = { x: hand[0], y: hand[1] - 44 };
  const angles = armIk(BASE, LINK, LINK, wrist, 'up')!;
  const { elbow } = armPoints(BASE, LINK, LINK, angles);
  const seen = trying ? clamp01(retry * 10 - 9) : look;
  return (
    <>
      <path d={`M352 44 L${TRAY[0] - 30} ${FLOOR - 4} H${TRAY[0] + 30} Z`} fill={ACCENT} opacity={r(0.14 * seen)} />
      <Floor y={FLOOR} />
      <Ink>
        <path d={`M${TRAY[0] - 30} ${FLOOR - 22} V${FLOOR} H${TRAY[0] + 30} V${FLOOR - 22}`} />
        <rect x={BASE.x - 12} y={BASE.y} width={24} height={FLOOR - BASE.y} />
      </Ink>
      <Ink stroke={ACCENT}><rect x={r(block[0] - 9)} y={r(block[1] - 9)} width={18} height={18} /></Ink>
      <Hand x={hand[0]} y={hand[1]} angle={90} gap={closed ? 18 : 28} stem={20} />
      {[false, true].map((core) => (
        <path key={String(core)} d={`M${BASE.x} ${BASE.y} L${r(elbow.x)} ${r(elbow.y)} L${r(wrist.x)} ${r(wrist.y)}`} fill="none" stroke={core ? 'var(--motion-stage)' : 'var(--role-state-stage)'} strokeWidth={core ? 6 : 9} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      <Ink>
        <circle cx={BASE.x} cy={BASE.y} r={8} />
        <circle cx={r(elbow.x)} cy={r(elbow.y)} r={6} />
        <circle cx={r(wrist.x)} cy={r(wrist.y)} r={5} />
      </Ink>
      <Camera x={356} y={38} angle={118} />
      <Label x={340} y={TRAY[1] - 8} anchor="start" accent opacity={seen}>{trying ? 'done' : 'empty'}</Label>
    </>
  );
}

export function LookAgain({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={LOOK_AGAIN_SCENE}
      draw={draw}
      height={190}
      className={className}
      method="A staged example of one failed and one successful grasp. It does not show a measured run."
    />
  );
}
