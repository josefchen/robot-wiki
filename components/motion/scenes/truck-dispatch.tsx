'use client';

import { useId } from 'react';
import { LegendItem } from '@/components/ui/instrument';
import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, Hatch, INK, Label, LIGHT, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

type Job = 'wait' | 'drive' | 'load';
type Row = { robot: string; jobs: readonly (readonly [Job, number])[] };

/** The article's example: ticks each robot spends waiting, driving and loading. */
export const PLANS: readonly { name: string; rows: readonly Row[] }[] = [
  { name: 'B takes order 1', rows: [
    { robot: 'B', jobs: [['drive', 6], ['load', 4]] },
    { robot: 'A', jobs: [['wait', 4], ['drive', 10], ['load', 4]] },
  ] },
  { name: 'A takes order 1', rows: [
    { robot: 'A', jobs: [['wait', 4], ['drive', 4], ['load', 4]] },
    { robot: 'B', jobs: [['load', 4]] },
  ] },
];
export const leavesAt = (plan: (typeof PLANS)[number]) =>
  Math.max(...plan.rows.map((row) => row.jobs.reduce((sum, [, ticks]) => sum + ticks, 0)));

export const TRUCK_DISPATCH_SCENE: SceneDefinition = {
  id: 'truck-dispatch',
  title: 'Two robots, one truck',
  headline: 'The quicker pickup makes the truck leave later',
  beats: [
    { id: 'send-b', duration: 'long', linear: true, caption: 'Robot B finishes order 1 first, but A then has a long drive. The truck leaves at tick 18.' },
    { id: 'send-a', duration: 'long', linear: true, caption: 'Send A instead and B loads where it stands. The truck leaves at tick 12.' },
  ],
};

const LEFT = 32;
const TICK = 14;

function Drawing({ p }: { p: readonly number[] }) {
  const hatch = `${useId().replace(/:/g, '')}-wait`;
  const fills: Record<Job, string> = { wait: `url(#${hatch})`, drive: LIGHT, load: INK };
  return (
    <>
      <defs><Hatch id={hatch} /></defs>
      {PLANS.map((plan, i) => {
        const now = 18 * p[i];
        const end = leavesAt(plan);
        const top = 22 + i * 94;
        return (
          <g key={plan.name}>
            <Label x={LEFT} y={top - 6} anchor="start">{plan.name}</Label>
            {plan.rows.map((row, j) => {
              const y = top + 4 + j * 28;
              return (
                <g key={row.robot}>
                  <Label x={12} y={y + 15}>{row.robot}</Label>
                  {row.jobs.map(([job, ticks], k) => {
                    const start = row.jobs.slice(0, k).reduce((sum, [, before]) => sum + before, 0);
                    const width = Math.max(0, Math.min(ticks, now - start)) * TICK;
                    return width > 0 ? <rect key={job} x={LEFT + start * TICK} y={y} width={r(width)} height={20} fill={fills[job]} stroke={INK} strokeWidth={1} /> : null;
                  })}
                </g>
              );
            })}
            {now >= end ? (
              <g>
                <line x1={LEFT + end * TICK} x2={LEFT + end * TICK} y1={top - 4} y2={top + 58} stroke={ACCENT} strokeWidth={2} />
                <Label x={LEFT + end * TICK + 6} y={top + 47} anchor="start" accent>{`leaves at ${end}`}</Label>
              </g>
            ) : null}
          </g>
        );
      })}
    </>
  );
}

const Swatch = ({ fill }: { fill: string }) => (
  <svg aria-hidden="true" viewBox="0 0 16 12" className="inline-block h-3 w-4 shrink-0">
    <rect x={1} y={1} width={14} height={10} fill={fill} stroke={INK} />
    {fill === 'none' ? <path d="M3 10 L9 2 M8 10 L14 2" stroke={INK} /> : null}
  </svg>
);

export function TruckDispatch({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={TRUCK_DISPATCH_SCENE}
      draw={(p) => <Drawing p={p} />}
      height={186}
      className={className}
      legend={<>
        <LegendItem series="wait" swatch={<Swatch fill="none" />}>waiting</LegendItem>
        <LegendItem series="drive" swatch={<Swatch fill={LIGHT} />}>driving</LegendItem>
        <LegendItem series="load" swatch={<Swatch fill={INK} />}>loading</LegendItem>
      </>}
      method="The times come from the worked example in this section. Each robot loads one order, and the truck leaves when both are ready."
    />
  );
}
