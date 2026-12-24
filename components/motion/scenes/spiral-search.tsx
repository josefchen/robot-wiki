'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, GREY, INK, Ink, Label, LIGHT, pathOf, r, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const SPIRAL_SEARCH_SCENE: SceneDefinition = {
  id: 'spiral-search',
  title: 'Spiral search',
  headline: 'Press lightly and spiral until it drops',
  beats: [
    { id: 'land', duration: 'short', caption: 'The peg lands beside the hole.' },
    { id: 'search', duration: 'long', linear: true, caption: 'The arm keeps a light push and slides the peg in a widening spiral.' },
    { id: 'drop', duration: 'short', caption: 'Over the hole, the push drops the peg in.' },
  ],
};

const TURNS = 2.9;
const PITCH = 10;
/** The peg's offset from where it landed after a share of the spiral, at an even speed along the path. */
export function spiralAt(share: number): Point {
  const turns = TURNS * Math.sqrt(share);
  const angle = turns * 2 * Math.PI;
  return [PITCH * turns * Math.cos(angle), PITCH * turns * Math.sin(angle)];
}
export const HOLE = spiralAt(1);

const SIDE = 92;
const TOP: Point = [292, 88];
const PLATE = 108;
const HALF = 13;

function draw([land, search, drop]: readonly number[]) {
  const [dx, dy] = spiralAt(search);
  const tip = PLATE - 26 * (1 - land) + 34 * drop;
  const hole = SIDE + HOLE[0];
  const trace = Array.from({ length: 121 }, (_, i) => {
    const [x, y] = spiralAt((search * i) / 120);
    return [TOP[0] + x, TOP[1] + y] as Point;
  });
  return (
    <>
      <path d={`M12 ${PLATE} H${r(hole - HALF - 1.5)} V${PLATE + 34} H${r(hole + HALF + 1.5)} V${PLATE} H176 V${PLATE + 46} H12 Z`} fill={LIGHT} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
      <Ink>
        <rect x={r(SIDE + dx - HALF)} y={r(tip - 62)} width={HALF * 2} height={62} />
        <rect x={r(SIDE + dx - 22)} y={r(tip - 78)} width={44} height={16} />
      </Ink>
      <rect x={TOP[0] - 66} y={TOP[1] - 66} width={132} height={132} fill={LIGHT} stroke={INK} strokeWidth={1.5} />
      <circle cx={r(TOP[0] + HOLE[0])} cy={r(TOP[1] + HOLE[1])} r={HALF + 1.5} fill="var(--motion-stage)" stroke={INK} strokeWidth={1.5} />
      <circle cx={r(TOP[0] + dx)} cy={r(TOP[1] + dy)} r={HALF} fill="none" stroke={search < 1 ? INK : GREY} strokeWidth={1.5} />
      <path d={pathOf(trace)} fill="none" stroke={ACCENT} strokeWidth={1.75} />
      <circle cx={r(TOP[0] + dx)} cy={r(TOP[1] + dy)} r={3} fill={ACCENT} />
      <Label x={94} y={176}>side view</Label>
      <Label x={TOP[0]} y={176}>from above</Label>
    </>
  );
}

export function SpiralSearch({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={SPIRAL_SEARCH_SCENE}
      draw={draw}
      height={184}
      className={className}
      method="Both views show the same peg at the same moment. The starting error, the gap and the spiral are drawn far larger than in a real part."
    />
  );
}
