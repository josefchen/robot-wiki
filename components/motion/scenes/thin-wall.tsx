'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, GREY, INK, Label, PAPER, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const THIN_WALL_SCENE: SceneDefinition = {
  id: 'thin-wall',
  title: 'A ball and a thin wall',
  headline: 'A fast ball can skip through a wall',
  beats: [
    { id: 'skip', duration: 'long', linear: true, caption: 'Checking for contact only at each step, the simulator never sees the ball touch the wall.' },
    { id: 'ahead', duration: 'long', linear: true, caption: 'Looking ahead along the path to the next step, it finds the wall and stops the ball.' },
  ],
};

export const STEPS = [40, 112, 184, 256, 328];
export const WALL = 226;
export const RADIUS = 13;

/** The simulated positions so far. Time moves in whole steps, so the ball does too. */
export function positionsAt(share: number, looksAhead: boolean) {
  const count = Math.min(STEPS.length, 1 + Math.floor(share * (STEPS.length - 1) + 1e-6));
  return STEPS.slice(0, count).flatMap((x, i, all) =>
    !looksAhead || x < WALL ? [x] : all[i - 1] < WALL ? [WALL - RADIUS - 2] : [],
  );
}

function Track({ y, share, looksAhead, label }: { y: number; share: number; looksAhead: boolean; label: string }) {
  const places = positionsAt(share, looksAhead);
  const last = places.length - 1;
  const caught = looksAhead && places[last] > STEPS[2];
  return (
    <g>
      <Label x={27} y={y - 28} anchor="start">{label}</Label>
      <line x1={27} x2={370} y1={y + RADIUS + 1} y2={y + RADIUS + 1} stroke="var(--line-strong)" />
      <rect x={WALL - 2} y={y - 26} width={4} height={40} fill={INK} />
      {caught ? <line x1={STEPS[2]} x2={STEPS[3]} y1={y} y2={y} stroke={ACCENT} strokeWidth={1.5} strokeDasharray="4 3" /> : null}
      {places.map((x, i) => (
        <circle key={x} cx={r(x)} cy={y} r={RADIUS} fill={i === last ? ACCENT : PAPER} stroke={i === last ? ACCENT : GREY} strokeWidth={1.25} strokeDasharray={i === last ? undefined : '3 3'} />
      ))}
    </g>
  );
}

function draw([skip, ahead]: readonly number[]) {
  return (
    <>
      <Track y={50} share={skip} looksAhead={false} label="checks at each step" />
      <Track y={138} share={ahead} looksAhead label="looks ahead" />
    </>
  );
}

export function ThinWall({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={THIN_WALL_SCENE}
      draw={draw}
      height={164}
      className={className}
      method="Each circle is one simulation step at the same speed in both rows. Dashed circles are earlier steps. Real engines handle contact in more detail."
    />
  );
}
