'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { GREY, Hand, INK, Ink, Label, LIGHT, r, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const CLOTH_UNFOLD_SCENE: SceneDefinition = {
  id: 'cloth-unfold',
  title: 'Pulling a cloth flat',
  headline: 'Pull the edges apart and the folds open',
  beats: [
    { id: 'folded', duration: 'long', caption: 'Seen from above, a crumpled cloth covers a fraction of its full size.' },
    { id: 'pull', duration: 'long', caption: 'Pulling its edges apart opens the folds and brings the rest into view.' },
  ],
};

const HALF: Point = [104, 58];
const CENTRE: Point = [200, 72];

/** The outline in shares of the half size: [flat x, flat y, crumpled x, crumpled y]. Corners repeat to stay sharp. */
const OUTLINE: readonly (readonly [number, number, number, number])[] = [
  [-1, -1, -0.38, -0.7], [-1, -1, -0.34, -0.78], [-0.5, -1, -0.16, -0.6], [0, -1, 0.04, -0.86], [0.5, -1, 0.2, -0.62],
  [1, -1, 0.36, -0.8], [1, -1, 0.42, -0.7], [1, -0.4, 0.34, -0.34], [1, 0, 0.42, 0], [1, 0.4, 0.33, 0.3],
  [1, 1, 0.44, 0.66], [1, 1, 0.36, 0.76], [0.5, 1, 0.16, 0.58], [0, 1, -0.02, 0.84], [-0.5, 1, -0.2, 0.6],
  [-1, 1, -0.36, 0.78], [-1, 1, -0.44, 0.66], [-1, 0.4, -0.32, 0.32], [-1, 0, -0.42, 0], [-1, -0.4, -0.33, -0.3],
];
/** Creases, as crumpled shares; each spreads out and fades as the cloth opens. */
const CREASES: readonly (readonly Point[])[] = [
  [[-0.24, -0.62], [-0.12, -0.2], [-0.26, 0.18], [-0.14, 0.56]],
  [[0.02, -0.7], [-0.04, -0.3], [0.08, 0.1], [0, 0.66]],
  [[0.22, -0.58], [0.12, -0.14], [0.26, 0.2], [0.16, 0.5]],
  [[-0.32, 0.02], [-0.16, -0.06], [0, 0.04]],
  [[0.1, 0.34], [0.22, 0.26], [0.34, 0.32]],
];
const place = (x: number, y: number): Point => [CENTRE[0] + x * HALF[0], CENTRE[1] + y * HALF[1]];

export const outlineAt = (pull: number): Point[] =>
  OUTLINE.map(([fx, fy, cx, cy]) => place(cx + (fx - cx) * pull, cy + (fy - cy) * pull));

/** The share of the full rectangle inside the outline. */
export function coverageAt(pull: number) {
  const points = outlineAt(pull);
  const twice = points.reduce((sum, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return sum + x * ny - nx * y;
  }, 0);
  return Math.abs(twice) / 2 / (4 * HALF[0] * HALF[1]);
}

const midpoint = (a: Point, b: Point) => `${r((a[0] + b[0]) / 2)} ${r((a[1] + b[1]) / 2)}`;
const rounded = (points: readonly Point[]) =>
  `M${midpoint(points.at(-1)!, points[0])} ${points.map((p, i) => `Q${r(p[0])} ${r(p[1])} ${midpoint(p, points[(i + 1) % points.length])}`).join(' ')} Z`;

function draw([, pull]: readonly number[]) {
  const outline = outlineAt(pull);
  const reach = 0.42 + 0.58 * pull;
  const [left] = place(-reach, 0);
  const [right] = place(reach, 0);
  return (
    <>
      <rect x={CENTRE[0] - HALF[0]} y={CENTRE[1] - HALF[1]} width={HALF[0] * 2} height={HALF[1] * 2} fill="none" stroke={GREY} strokeWidth={1.25} strokeDasharray="4 4" />
      <path d={rounded(outline)} fill={LIGHT} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
      {[-0.82, -0.74, 0.74, 0.82].map((x) => {
        const [top] = place(x * reach, 0);
        return <line key={x} x1={r(top)} x2={r(top)} y1={r(CENTRE[1] - HALF[1])} y2={r(CENTRE[1] + HALF[1])} stroke={INK} strokeWidth={1.25} opacity={r(Math.max(0, pull * 4 - 3))} />;
      })}
      <Ink fill="none" strokeWidth={1.25} opacity={r(1 - pull)}>
        {CREASES.map((crease, i) => {
          const at = crease.map(([x, y]) => place(x * (reach / 0.42), y * (1 + 0.2 * pull)));
          return <path key={i} d={`M${r(at[0][0])} ${r(at[0][1])} ${at.slice(1, -1).map((p, j) => `Q${r(p[0])} ${r(p[1])} ${midpoint(p, at[j + 2])}`).join(' ')} L${r(at.at(-1)![0])} ${r(at.at(-1)![1])}`} />;
        })}
      </Ink>
      <Hand x={left + 8} y={CENTRE[1]} gap={6} stem={44} />
      <Hand x={right - 8} y={CENTRE[1]} angle={180} gap={6} stem={44} />
      <Label x={200} y={156} accent>{`covers ${Math.round(coverageAt(pull) * 100)}% of full size`}</Label>
    </>
  );
}

export function ClothUnfold({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={CLOTH_UNFOLD_SCENE}
      draw={draw}
      height={166}
      className={className}
      method="A towel seen from above; the dashed outline is its full size. The percentage is the drawn area and is not a test result."
    />
  );
}
