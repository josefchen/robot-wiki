/** Line-drawing parts the simple scenes share. No hooks and no literals: ink, paper, greys and one accent. */
import type { ReactNode, SVGProps } from 'react';

export const INK = 'var(--role-state-stage)';
export const GREY = 'var(--role-reference-stage)';
export const ACCENT = 'var(--role-highlight-stage)';
export const PAPER = 'var(--motion-stage)';
export const LIGHT = 'var(--chart-background)';

/** Rounds geometry so server HTML and hydration agree. */
export const r = (value: number) => Number(value.toFixed(2));
export type Point = readonly [number, number];
export const pathOf = (points: readonly Point[]) =>
  points.map(([x, y], i) => `${i ? 'L' : 'M'}${r(x)} ${r(y)}`).join(' ');

/** Outlined, paper-filled group: the default look of an object. */
export function Ink({ children, ...props }: SVGProps<SVGGElement>) {
  return (
    <g fill={PAPER} stroke={INK} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...props}>
      {children}
    </g>
  );
}

export function Floor({ y, from = 10, to = 390 }: { y: number; from?: number; to?: number }) {
  return <line x1={from} x2={to} y1={y} y2={y} stroke="var(--line-strong)" strokeWidth={1} />;
}

export function Label({ x, y, anchor = 'middle', accent = false, muted = false, opacity, children }: {
  x: number;
  y: number;
  anchor?: 'start' | 'middle' | 'end';
  accent?: boolean;
  muted?: boolean;
  opacity?: number;
  children: ReactNode;
}) {
  return (
    <text
      x={r(x)}
      y={r(y)}
      textAnchor={anchor}
      stroke={PAPER}
      strokeWidth={4}
      strokeLinejoin="round"
      paintOrder="stroke"
      opacity={opacity === undefined ? undefined : r(opacity)}
      fill={accent ? 'var(--role-highlight-text)' : muted ? 'var(--motion-stage-label-secondary)' : 'var(--motion-stage-label)'}
    >
      {children}
    </text>
  );
}

/** A two-finger hand. Fingertips at (x, y), pointing along `angle`; `gap` is the opening. */
export function Hand({ x, y, angle = 0, gap, stem = 26, dashed = false }: {
  x: number;
  y: number;
  angle?: number;
  gap: number;
  stem?: number;
  dashed?: boolean;
}) {
  const half = r(gap / 2);
  return (
    <g
      transform={`translate(${r(x)} ${r(y)}) rotate(${r(angle)})`}
      fill={PAPER}
      stroke={dashed ? GREY : INK}
      strokeWidth={dashed ? 1 : 1.5}
      strokeDasharray={dashed ? '4 3' : undefined}
      strokeLinejoin="round"
    >
      <rect x={-22 - stem} y={-5} width={stem} height={10} />
      <rect x={-24} y={-17} width={8} height={34} />
      <rect x={-16} y={-half - 5} width={18} height={5} />
      <rect x={-16} y={half} width={18} height={5} />
    </g>
  );
}

/** A small camera whose lens points along `angle`. */
export function Camera({ x, y, angle }: { x: number; y: number; angle: number }) {
  return (
    <Ink transform={`translate(${r(x)} ${r(y)}) rotate(${r(angle)})`}>
      <rect x={-20} y={-8} width={16} height={16} />
      <path d="M-4 -4 L3 -7 V7 L-4 4 Z" />
    </Ink>
  );
}

/** Diagonal hatch: the mark for unknown, blocked or lost. */
export function Hatch({ id }: { id: string }) {
  return (
    <pattern id={id} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={6} height={6} fill={PAPER} />
      <line x1={0} x2={0} y1={0} y2={6} stroke={GREY} strokeWidth={1} />
    </pattern>
  );
}
