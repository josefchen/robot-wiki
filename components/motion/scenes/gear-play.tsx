'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, GREY, INK, Ink, Label, pathOf, PAPER, r, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const GEAR_PLAY_SCENE: SceneDefinition = {
  id: 'gear-play',
  title: 'Play in the gears',
  headline: 'The motor turns before the arm does',
  beats: [
    { id: 'gap', duration: 'long', linear: true, caption: 'When the motor reverses, its gear first turns through the gap between the teeth. The arm stays still.' },
    { id: 'follow', duration: 'long', linear: true, caption: 'Once the teeth touch, the arm follows, always behind by the size of the gap.' },
  ],
};

type Gear = { x: number; y: number; pitch: number; teeth: number };
const MOTOR: Gear = { x: 70, y: 104, pitch: 32, teeth: 10 };
const ARM: Gear = { x: 166, y: 104, pitch: 64, teeth: 20 };
const TOOTH = 6;
const LEVER = 190;
/**
 * How far the motor gear turns, in radians, between touching one neighboring tooth and the next.
 * Fitted to the tooth shape below, so the teeth meet without crossing at every angle drawn.
 */
export const FREE = 0.3;
const DRIVEN = 0.62;

/** The motor's turn, the arm's turn, and the arm's turn if the gears had no gap. */
export function gearsAt([gap, follow]: readonly number[]) {
  const motor = FREE * gap + DRIVEN * follow;
  return { motor, arm: (DRIVEN * follow) / 2, asked: motor / 2 };
}

function outline({ x, y, pitch, teeth }: Gear, turn: number): Point[] {
  const at = (radius: number, angle: number): Point => [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
  return Array.from({ length: teeth }, (_, i) => {
    const mid = turn + (i * 2 * Math.PI) / teeth;
    const root = (TOOTH / 2 + 2) / pitch;
    const tip = (TOOTH / 2 - 2) / pitch;
    return [at(pitch - 5, mid - root), at(pitch + 3, mid - tip), at(pitch + 3, mid + tip), at(pitch - 5, mid + root)];
  }).flat();
}

function Lever({ turn, ghost = false }: { turn: number; ghost?: boolean }) {
  return (
    <g transform={`rotate(${r((-turn * 180) / Math.PI)} ${ARM.x} ${ARM.y})`} fill={ghost ? 'none' : PAPER} stroke={ghost ? GREY : INK} strokeWidth={ghost ? 1.25 : 1.5} strokeDasharray={ghost ? '4 3' : undefined}>
      <rect x={ARM.x - 12} y={ARM.y - 9} width={LEVER + 12} height={18} rx={9} />
    </g>
  );
}

function draw(p: readonly number[]) {
  const { motor, arm, asked } = gearsAt(p);
  // At rest the motor tooth leans on the upper arm tooth; it turns down onto the lower one.
  const start = -FREE / 2;
  const tip = (turn: number): Point => [ARM.x + (LEVER + 8) * Math.cos(turn), ARM.y - (LEVER + 8) * Math.sin(turn)];
  const [from, to] = [tip(arm), tip(asked)];
  return (
    <>
      <Ink>
        <path d={`${pathOf(outline(MOTOR, start + motor))} Z`} />
        <path d={`${pathOf(outline(ARM, Math.PI / ARM.teeth - arm))} Z`} />
      </Ink>
      <Lever turn={asked} ghost />
      <Lever turn={arm} />
      <Ink>
        <circle cx={ARM.x} cy={ARM.y} r={4} />
        <circle cx={MOTOR.x} cy={MOTOR.y} r={10} />
        <path d={`M${MOTOR.x} ${MOTOR.y} L${r(MOTOR.x + 10 * Math.cos(start + motor - 1.2))} ${r(MOTOR.y + 10 * Math.sin(start + motor - 1.2))}`} />
      </Ink>
      <path d={pathOf([from, to])} stroke={ACCENT} strokeWidth={3} fill="none" opacity={r(Math.min(1, p[0] * 3))} />
      <Label x={(from[0] + to[0]) / 2 + 8} y={(from[1] + to[1]) / 2 + 4} anchor="start" accent opacity={Math.min(1, p[0] * 3)}>lag</Label>
      <Label x={MOTOR.x} y={186}>motor</Label>
      <Label x={ARM.x} y={194}>arm joint</Label>
    </>
  );
}

export function GearPlay({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={GEAR_PLAY_SCENE}
      draw={draw}
      height={204}
      className={className}
      method="The gap is drawn far larger than life. The dashed arm shows where the motor alone would put it. Robonine measured 1.30 degrees of play in one loaded SO-101 servo."
    />
  );
}
