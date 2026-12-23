/**
 * Geometry for the GripperFamilies figure: four end effectors, each drawn in
 * a 160 by 168 panel, holding an object (t = 0) or losing it (t = 1). Pure
 * path strings, so the server and a test can draw what the browser draws.
 * The drawings explain a principle; they are not scale drawings of a product.
 */
export type Pt = readonly [number, number];

export const PANEL = { width: 160, height: 168 } as const;

const n = (v: number) => Number(v.toFixed(2));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A capsule from a to b: one finger link. */
export function link([ax, ay]: Pt, [bx, by]: Pt, ra: number, rb = ra): string {
  const len = Math.hypot(bx - ax, by - ay) || 1;
  const nx = -(by - ay) / len;
  const ny = (bx - ax) / len;
  return `M${n(ax + nx * ra)} ${n(ay + ny * ra)} L${n(bx + nx * rb)} ${n(by + ny * rb)} A${rb} ${rb} 0 0 0 ${n(bx - nx * rb)} ${n(by - ny * rb)} L${n(ax - nx * ra)} ${n(ay - ny * ra)} A${ra} ${ra} 0 0 0 ${n(ax + nx * ra)} ${n(ay + ny * ra)} Z`;
}

/** An arrow with an open head at `to`. */
export function arrow([ax, ay]: Pt, [bx, by]: Pt, head = 5): string {
  const a = Math.atan2(by - ay, bx - ax);
  const wing = (s: number) => `${n(bx - head * Math.cos(a + s))} ${n(by - head * Math.sin(a + s))}`;
  return `M${n(ax)} ${n(ay)} L${n(bx)} ${n(by)} M${wing(0.55)} L${n(bx)} ${n(by)} L${wing(-0.55)}`;
}

/**
 * A soft finger as a tapering strip bent along an arc. `bend` is the total
 * turn in radians; `side` is -1 for the left finger and 1 for the right.
 */
export function softFinger(side: 1 | -1, bend: number): { outline: string; ribs: string } {
  const LENGTH = 94;
  const STEPS = 16;
  const START = -0.5;
  let x = 80 + side * 26;
  let y = 30;
  const mid: { x: number; y: number; h: number; w: number }[] = [];
  for (let i = 0; i <= STEPS; i += 1) {
    const s = i / STEPS;
    const h = START + bend * s;
    mid.push({ x, y, h, w: mix(8.5, 5, s) });
    x += -side * Math.sin(h) * (LENGTH / STEPS);
    y += Math.cos(h) * (LENGTH / STEPS);
  }
  // The outward normal of the strip, away from the object.
  const edge = (p: (typeof mid)[number], out: number): Pt => [
    p.x + side * Math.cos(p.h) * p.w * out,
    p.y + Math.sin(p.h) * p.w * out,
  ];
  const outer = mid.map((p) => edge(p, 1));
  const inner = mid.map((p) => edge(p, -0.45)).reverse();
  const path = (pts: readonly Pt[]) => pts.map(([px, py]) => `${n(px)} ${n(py)}`).join(' L');
  const ribs = mid
    .slice(2, -1)
    .filter((_, i) => i % 2 === 0)
    .map((p) => {
      const [ox, oy] = edge(p, 1);
      const [ix, iy] = edge(p, 0.1);
      return `M${n(ox)} ${n(oy)} L${n(ix)} ${n(iy)}`;
    })
    .join(' ');
  return { outline: `M${path(outer)} L${path(inner)} Z`, ribs };
}

export type FamilyId = 'jaw' | 'suction' | 'soft' | 'hand';

/** What each panel says in its two states, and the source of its failure. */
export const FAMILIES: readonly { id: FamilyId; name: string; hold: string; lose: string; source: string }[] = [
  { id: 'jaw', name: 'Parallel jaw', hold: 'Squeezes from two sides. Friction carries the weight.', lose: 'Too little friction, and the part slides out.', source: 'sequential-failures-2020' },
  { id: 'suction', name: 'Suction cup', hold: 'Outside air pushes the part against the cup.', lose: 'Air leaks in over an uneven surface, and the cup cannot hold.', source: 'sequential-failures-2020' },
  { id: 'soft', name: 'Soft fingers', hold: 'Fingers bend around whatever presses on them.', lose: 'Pushed hard, the fingers bend and the part slips.', source: 'claw-soft-wrist-2026' },
  { id: 'hand', name: 'Multi-finger hand', hold: 'Several fingers close around the part.', lose: 'The fingers could not grasp a book lying flat.', source: 'littlefield-end-effectors-2016' },
];

export const GRIPPER_FAMILY_SOURCES: readonly string[] = [...new Set(FAMILIES.map((f) => f.source))];
