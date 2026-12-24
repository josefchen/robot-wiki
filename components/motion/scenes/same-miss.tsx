'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, GREY, Hand, INK, Ink, Label, r, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const SAME_MISS_SCENE: SceneDefinition = {
  id: 'same-miss',
  title: 'Repeatable and accurate',
  headline: 'An arm can miss by the same amount every time',
  beats: [
    { id: 'marks', duration: 'long', linear: true, caption: 'Sent to the same point five times, the arm marks almost the same spot each time.' },
    { id: 'gap', duration: 'long', caption: 'The marks sit close together, yet all of them are several millimeters off target.' },
  ],
};

/** Ten units to a millimeter: marks within 1 mm of each other, 6 mm from the target. */
export const MM = 10;
export const TARGET: Point = [150, 96];
export const MARKS: readonly Point[] = [[207, 93], [212, 99], [209, 101], [213, 94], [209, 96]];
const LIFT: Point = [252, 74];
/** The pen leans 14 degrees off the page's horizontal. */
const TILT = { cos: Math.cos((14 * Math.PI) / 180), sin: Math.sin((14 * Math.PI) / 180) };

/** Where the pen tip is, and how many marks it has made. */
export function penAt(share: number) {
  const turn = Math.min(MARKS.length - 1e-9, share * MARKS.length);
  const i = Math.floor(turn);
  const part = turn - i;
  const down = part < 0.5 ? part / 0.5 : 1 - (part - 0.5) / 0.5;
  const [x, y] = MARKS[i];
  return { tip: [LIFT[0] + (x - LIFT[0]) * down, LIFT[1] + (y - LIFT[1]) * down] as Point, made: share === 1 ? MARKS.length : i + (part >= 0.5 ? 1 : 0) };
}

function draw([marks, gap]: readonly number[]) {
  const { tip, made } = penAt(marks);
  const [tx, ty] = TARGET;
  const end = tx + 60 * gap;
  return (
    <>
      <g fill="none" stroke={GREY} strokeWidth={1.25}>
        {[20, 40, 60, 80].map((radius) => <circle key={radius} cx={tx} cy={ty} r={radius} strokeDasharray={radius === 80 ? undefined : '4 4'} />)}
        <path d={`M${tx - 8} ${ty} H${tx + 8} M${tx} ${ty - 8} V${ty + 8}`} stroke={INK} strokeWidth={1.75} />
      </g>
      <Label x={tx} y={ty + 26}>target</Label>
      {MARKS.slice(0, made).map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={2.5} fill={INK} />)}
      <g opacity={r(Math.min(1, gap * 4))}>
        <path d={`M${tx + 12} ${ty - 14} H${r(Math.max(tx + 12, end))} m-6 -4 l6 4 l-6 4`} fill="none" stroke={ACCENT} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
        <Label x={tx + 34} y={ty - 24} accent>same miss</Label>
      </g>
      <Ink transform={`translate(${r(tip[0])} ${r(tip[1])}) rotate(-14)`}>
        <path d="M0 0 L14 -5 H58 V5 H14 Z M14 -5 V5" />
      </Ink>
      <Hand x={tip[0] + 38 * TILT.cos} y={tip[1] - 38 * TILT.sin} angle={166} gap={10} stem={36} />
    </>
  );
}

export function SameMiss({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={SAME_MISS_SCENE}
      draw={draw}
      height={186}
      className={className}
      method="Drawn to scale: marks within 1 mm of each other, 6 mm from the target. Trossen lists 1 mm repeatability and 5 to 8 mm accuracy for its ViperX 300 S and WidowX 250 S arms."
    />
  );
}
