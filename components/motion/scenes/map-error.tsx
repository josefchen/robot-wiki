'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, GREY, INK, Label, PAPER, pathOf, r, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const MAP_ERROR_SCENE: SceneDefinition = {
  id: 'map-error',
  title: 'Position error in a map',
  headline: 'A position error bends the map too',
  beats: [
    { id: 'drift', duration: 'long', linear: true, caption: 'The robot drives straight, but its estimate of its own position drifts.' },
    { id: 'map', duration: 'long', linear: true, caption: 'It draws the wall from where it thinks it is, so the wall bends by the same amount.' },
  ],
};

const FROM = 44;
const TO = 308;
const LANE = 128;
const WALL = 58;

/** How far off the robot believes it is, at a point along its drive. */
export const driftAt = (x: number) => 34 * ((x - FROM) / (TO - FROM)) ** 2;
const along = (share: number, y: number, sign: number): Point[] =>
  Array.from({ length: 25 }, (_, i) => {
    const x = FROM + ((TO - FROM) * share * i) / 24;
    return [x, y + sign * driftAt(x)];
  });

function Rover({ x, y, ghost = false }: { x: number; y: number; ghost?: boolean }) {
  return (
    <g transform={`translate(${r(x)} ${r(y)})`} fill={PAPER} stroke={ghost ? ACCENT : INK} strokeWidth={1.5} strokeDasharray={ghost ? '3 3' : undefined}>
      <rect x={-13} y={-13} width={10} height={4} />
      <rect x={3} y={-13} width={10} height={4} />
      <rect x={-13} y={9} width={10} height={4} />
      <rect x={3} y={9} width={10} height={4} />
      <rect x={-16} y={-9} width={32} height={18} rx={3} />
      <circle cx={5} r={4.5} />
    </g>
  );
}

function draw([drive, map]: readonly number[]) {
  const x = FROM + (TO - FROM) * drive;
  const seen = FROM + (TO - FROM) * map;
  return (
    <>
      <line x1={FROM} x2={TO} y1={WALL} y2={WALL} stroke={INK} strokeWidth={4} />
      <path d={pathOf(along(drive, LANE, 1))} fill="none" stroke={ACCENT} strokeWidth={1.25} strokeDasharray="4 4" />
      <line x1={FROM} x2={r(x)} y1={LANE} y2={LANE} stroke={GREY} strokeWidth={1.25} />
      {map > 0 ? <path d={pathOf(along(map, WALL, 1))} fill="none" stroke={ACCENT} strokeWidth={2.5} /> : null}
      {map > 0 && map < 1 ? <line x1={r(seen)} x2={r(seen)} y1={r(LANE + driftAt(seen))} y2={r(WALL + driftAt(seen))} stroke={ACCENT} strokeWidth={1} /> : null}
      <Rover x={x} y={LANE + driftAt(x)} ghost />
      <Rover x={x} y={LANE} />
      <Label x={TO + 8} y={WALL + 4} anchor="start">real wall</Label>
      <Label x={TO + 8} y={WALL + 38} anchor="start" accent opacity={map}>on the map</Label>
      <Label x={FROM - 16} y={LANE + 48} anchor="start" accent>dashed: where it thinks it is</Label>
    </>
  );
}

export function MapError({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={MAP_ERROR_SCENE}
      draw={draw}
      height={186}
      className={className}
      method="A corridor seen from above, with sideways drift only. Each point of the mapped wall is the real wall moved by the drift at that moment."
    />
  );
}
