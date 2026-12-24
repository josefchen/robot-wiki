'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, INK, Label, LIGHT, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const PAID_HOUR_SCENE: SceneDefinition = {
  id: 'paid-hour',
  title: 'What an operator hour buys',
  headline: 'One paid hour leaves about 29 usable minutes',
  beats: [
    { id: 'record', duration: 'long', caption: 'The operator is paid for the hour but records for 60% of it.' },
    { id: 'accept', duration: 'long', caption: 'Review passes 80% of the recording, so $30 an hour becomes $62.50 in labor per accepted hour.' },
  ],
};

const LEFT = 84;
const WIDTH = 296;
export const RECORDED = 0.6;
export const ACCEPTED = RECORDED * 0.8;
const ROW = 46;

/** One bar drops out of the row above at full width, then shrinks to its share. */
function Bar({ row, from, to, p, label, accent = false }: { row: number; from: number; to: number; p: number; label: string; accent?: boolean }) {
  const y = 14 + ROW * (row - 1 + Math.min(1, p * 2));
  const share = from + (to - from) * Math.max(0, p * 2 - 1);
  return (
    <g opacity={r(Math.min(1, p * 6))}>
      <rect x={LEFT} y={r(y)} width={WIDTH * from} height={28} fill="none" stroke={INK} strokeWidth={1} strokeDasharray="4 4" />
      <rect x={LEFT} y={r(y)} width={r(WIDTH * share)} height={28} fill={accent ? ACCENT : LIGHT} stroke={INK} strokeWidth={1.5} />
      <g opacity={r(Math.max(0, p * 8 - 7))}>
        <Label x={LEFT - 10} y={y + 18} anchor="end">{label}</Label>
        <Label x={LEFT + WIDTH * (accent ? from : to) + 8} y={y + 18} anchor="start" accent={accent}>{`${Math.round(60 * to)} minutes`}</Label>
      </g>
    </g>
  );
}

function draw([record, accept]: readonly number[]) {
  return (
    <>
      {accept > 0 ? <Bar row={2} from={RECORDED} to={ACCEPTED} p={accept} label="accepted" accent /> : null}
      {record > 0 ? <Bar row={1} from={1} to={RECORDED} p={record} label="recorded" /> : null}
      <rect x={LEFT} y={14} width={WIDTH} height={28} fill={LIGHT} stroke={INK} strokeWidth={1.5} />
      <Label x={LEFT - 10} y={32} anchor="end">paid</Label>
      <Label x={LEFT + 10} y={32} anchor="start">60 minutes</Label>
    </>
  );
}

export function PaidHour({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={PAID_HOUR_SCENE}
      draw={draw}
      height={146}
      className={className}
      method="The example in this section: 60% of the shift recorded, 80% of that accepted, or 28.8 minutes in each paid hour. Dividing $30 by 0.48 gives $62.50."
    />
  );
}
