'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, GREY, Hand, INK, Label, LIGHT, r, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const IMAGINED_PUSHES_SCENE: SceneDefinition = {
  id: 'imagined-pushes',
  title: 'Planning a push',
  headline: 'Try each push in imagination, then make one',
  beats: [
    { id: 'imagine', duration: 'long', caption: 'Seen from above, the robot predicts where each of three pushes would send the cup.' },
    { id: 'push', duration: 'long', caption: 'The robot makes only the push predicted to end nearest the target.' },
  ],
};

const START: Point = [130, 100];
export const TARGET: Point = [308, 58];
/** Where each imagined push ends. */
export const ENDS: readonly Point[] = [[302, 62], [312, 108], [286, 158]];
const CUP = 17;

export const missOf = ([x, y]: Point) => Math.hypot(x - TARGET[0], y - TARGET[1]);
export const CHOSEN = ENDS.reduce((best, end, i) => (missOf(end) < missOf(ENDS[best]) ? i : best), 0);

const along = (end: Point, share: number): Point => [START[0] + (end[0] - START[0]) * share, START[1] + (end[1] - START[1]) * share];

function Cup({ at: [x, y], ghost = false }: { at: Point; ghost?: boolean }) {
  return (
    <g transform={`translate(${r(x)} ${r(y)})`} fill={ghost ? 'none' : LIGHT} stroke={ghost ? GREY : INK} strokeWidth={ghost ? 1.25 : 1.5} strokeDasharray={ghost ? '4 3' : undefined}>
      <path d="M10 13 C22 26 28 14 15 8" fill="none" />
      <circle r={CUP} />
      {ghost ? null : <circle r={CUP - 4} />}
    </g>
  );
}

function draw([imagine, push]: readonly number[]) {
  // The hand closes in on the cup first, then pushes and stops with it.
  const reach = Math.min(1, push / 0.35);
  const slide = Math.max(0, (push - 0.35) / 0.65);
  const end = ENDS[CHOSEN];
  const cup = along(end, slide);
  const length = Math.hypot(end[0] - START[0], end[1] - START[1]);
  const [dx, dy] = [(end[0] - START[0]) / length, (end[1] - START[1]) / length];
  const back = CUP + 3 + 26 * (1 - reach);
  return (
    <>
      <circle cx={TARGET[0]} cy={TARGET[1]} r={27} fill="none" stroke={ACCENT} strokeWidth={2} />
      <Label x={TARGET[0] + 36} y={TARGET[1] + 4} anchor="start" accent>target</Label>
      {ENDS.map((to, i) => {
        const at = along(to, imagine);
        return (
          <g key={i} opacity={i === CHOSEN ? 1 : r(1 - 0.5 * push)}>
            <line x1={START[0]} y1={START[1]} x2={r(at[0])} y2={r(at[1])} stroke={GREY} strokeWidth={1.25} strokeDasharray="4 3" />
            <Cup at={at} ghost />
          </g>
        );
      })}
      <Hand x={cup[0] - dx * back} y={cup[1] - dy * back} angle={(Math.atan2(dy, dx) * 180) / Math.PI} gap={10} stem={34} />
      <Cup at={cup} />
    </>
  );
}

export function ImaginedPushes({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={IMAGINED_PUSHES_SCENE}
      draw={draw}
      height={190}
      className={className}
      method="Dashed cups are predictions and the solid cup is real. A real planner compares many more pushes, then looks again and replans. The paths are made up."
    />
  );
}
