'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, GREY, INK, Ink, Label, pathOf, r, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const LAYOUT_PRINTER_SCENE: SceneDefinition = {
  id: 'layout-printer',
  title: 'Printing a floor plan',
  headline: 'The robot draws the walls on the floor',
  beats: [
    { id: 'locate', duration: 'long', caption: 'A survey instrument tells the robot where it is.' },
    { id: 'print', duration: 'long', linear: true, caption: 'The robot drives the plan and prints each wall line at full size.' },
  ],
};

/** The plan as pen strokes; the robot lifts its pen between them, at the doorways. */
const STROKES: readonly (readonly Point[])[] = [
  [[130, 150], [130, 30], [360, 30], [360, 150], [270, 150]],
  [[236, 150], [130, 150]],
  [[240, 30], [240, 74]],
  [[240, 106], [240, 150]],
];
const length = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const SEGMENTS = STROKES.flatMap((stroke, i) => [
  ...(i ? [{ a: STROKES[i - 1].at(-1)!, b: stroke[0], pen: false }] : []),
  ...stroke.slice(1).map((b, j) => ({ a: stroke[j], b, pen: true })),
]);
const TOTAL = SEGMENTS.reduce((sum, { a, b }) => sum + length(a, b), 0);

/** The robot's place and the lines printed after a share of the drive. */
export function printedAt(share: number) {
  let left = share * TOTAL;
  let at: Point = SEGMENTS[0].a;
  const lines: string[] = [];
  for (const { a, b, pen } of SEGMENTS) {
    if (left <= 0) break;
    const part = Math.min(1, left / length(a, b));
    at = [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part];
    if (pen) lines.push(pathOf([a, at]));
    left -= length(a, b);
  }
  return { at, lines };
}

function draw([locate, print]: readonly number[]) {
  const { at, lines } = printedAt(print);
  return (
    <>
      <rect x={96} y={10} width={296} height={160} fill="none" stroke="var(--line-strong)" />
      {STROKES.map((stroke, i) => <path key={i} d={pathOf(stroke)} fill="none" stroke={GREY} strokeWidth={1} strokeDasharray="3 4" />)}
      <path d={lines.join(' ')} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="square" />
      <line x1={46} y1={90} x2={r(46 + (at[0] - 46) * locate)} y2={r(90 + (at[1] - 90) * locate)} stroke={ACCENT} strokeWidth={1.25} strokeDasharray="5 4" />
      <Ink>
        <path d="M46 96 L28 132 M46 96 L64 132 M46 96 V136" />
        <rect x={37} y={78} width={18} height={18} />
        <circle cx={46} cy={87} r={4.5} />
      </Ink>
      <Label x={46} y={154}>survey</Label>
      <Label x={46} y={170}>instrument</Label>
      <Ink transform={`translate(${r(at[0])} ${r(at[1])})`}>
        <rect x={-15} y={-10} width={5} height={20} />
        <rect x={10} y={-10} width={5} height={20} />
        <rect x={-11} y={-13} width={22} height={26} rx={3} />
        <circle r={4} stroke={ACCENT} />
      </Ink>
    </>
  );
}

export function LayoutPrinter({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={LAYOUT_PRINTER_SCENE}
      draw={draw}
      height={180}
      className={className}
      method="A small invented plan, seen from above. The robot is drawn larger than life, and the instrument from the side."
    />
  );
}
