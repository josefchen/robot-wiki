'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, INK, Ink, Label, LIGHT, pathOf, r, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const FIN_RAY_SCENE: SceneDefinition = {
  id: 'fin-ray',
  title: 'A finger that wraps',
  headline: 'Push a Fin Ray finger and it curls around',
  beats: [
    { id: 'touch', duration: 'long', caption: 'A ball meets a plain rubber strip and a Fin Ray finger, a triangle with crossbeams.' },
    { id: 'push', duration: 'long', caption: 'The strip bends away. The crossbeams tip the finger toward the ball, so it wraps around.' },
  ],
};

const TOP = 40;
const LENGTH = 124;
const BALL = 34;
const BALL_Y = TOP + LENGTH * 0.52;
const STEPS = Array.from({ length: 33 }, (_, i) => i / 32);

/** Sideways bend at share s of the length; negative is away from the ball. Both are clamped at the top. */
export const stripBend = (s: number, push: number) =>
  -64 * push * (s <= 0.5 ? s * s * (1.5 - s) : 0.25 * (3 * s - 0.5));
export const fingerBend = (s: number, push: number) => push * (-150 * s * s + 172 * s ** 3);

/** The ball rests against the face: the furthest left it can sit without crossing it. */
export function ballX(face: readonly Point[]) {
  return Math.max(...face.map(([x, y]) => (Math.abs(y - BALL_Y) < BALL ? x + Math.sqrt(BALL ** 2 - (y - BALL_Y) ** 2) : -Infinity)));
}
export const faceAt = (x: number, bend: typeof stripBend, push: number): Point[] =>
  STEPS.map((s) => [x + bend(s, push), TOP + LENGTH * s]);

function Mount({ x }: { x: number }) {
  return <Ink><rect x={x - 32} y={TOP - 14} width={64} height={14} rx={2} /></Ink>;
}

function draw([touch, push]: readonly number[]) {
  const away = 46 * (1 - touch);
  const strip = faceAt(94, stripBend, push);
  const front = faceAt(280, fingerBend, push);
  // The back face starts one base-width behind the front and meets it at the tip.
  const back = front.map(([x, y], i): Point => [x - 48 * (1 - STEPS[i]), y]);
  const thick = strip.map(([x, y]): Point => [x - 9, y]);
  return (
    <>
      <Ink>
        <path d={`${pathOf([...strip, ...thick.toReversed()])} Z`} />
        <path d={`${pathOf([...front, ...back.toReversed()])} Z`} />
        {[4, 9, 14, 19, 24].map((i) => (
          <line key={i} x1={r(front[i][0])} y1={r(front[i][1])} x2={r(back[i][0])} y2={r(back[i][1])} />
        ))}
      </Ink>
      <Mount x={90} />
      <Mount x={256} />
      <g fill={LIGHT} stroke={INK} strokeWidth={1.5}>
        <circle cx={r(ballX(strip) + away)} cy={r(BALL_Y)} r={BALL} />
        <circle cx={r(ballX(front) + away)} cy={r(BALL_Y)} r={BALL} />
      </g>
      <path d={`${pathOf(front.slice(14))}`} fill="none" stroke={ACCENT} strokeWidth={3} strokeLinecap="round" opacity={r(push)} />
      <Label x={100} y={196}>plain strip</Label>
      <Label x={280} y={196}>Fin Ray finger</Label>
    </>
  );
}

export function FinRay({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={FIN_RAY_SCENE}
      draw={draw}
      height={206}
      className={className}
      method="The bends are drawn, not computed from a material model. The ball pushes both fingers in by the same distance at the point it touches."
    />
  );
}
