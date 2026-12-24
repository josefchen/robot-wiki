'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, Floor, Ink, Label, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const SPOT_SPRAY_SCENE: SceneDefinition = {
  id: 'spot-spray',
  title: 'Spot spraying',
  headline: 'The nozzle opens only over a weed',
  beats: [
    { id: 'weed', duration: 'long', linear: true, caption: 'A camera on the sprayer boom spots a weed, and the nozzle above it opens.' },
    { id: 'crop', duration: 'long', linear: true, caption: 'Over the crop the nozzle stays shut until the next weed.' },
  ],
};

const FLOOR = 168;
const WEEDS = [120, 300];
const CROPS = [60, 180, 240, 360];

/** The nozzle's position and how far it is open, 0 to 1. */
export function sprayerAt([first, second]: readonly number[]) {
  const x = 40 + 80 * first + 180 * second;
  const near = Math.min(...WEEDS.map((weed) => Math.abs(weed - x)));
  return { x, open: Math.max(0, Math.min(1, (18 - near) / 10)) };
}

function Crop({ x }: { x: number }) {
  return (
    <Ink transform={`translate(${x} ${FLOOR})`}>
      <path d="M0 0 V-22" />
      <path d="M0 -8 C-6 -20 -18 -20 -22 -14 C-16 -6 -8 -4 0 -8 Z" />
      <path d="M0 -8 C6 -20 18 -20 22 -14 C16 -6 8 -4 0 -8 Z" />
      <path d="M0 -20 C-8 -28 -6 -38 0 -42 C6 -38 8 -28 0 -20 Z" />
    </Ink>
  );
}

function Weed({ x, wilt }: { x: number; wilt: number }) {
  return (
    <g transform={`translate(${x} ${FLOOR})`} fill="none" stroke={ACCENT} strokeWidth={1.75} strokeLinecap="round">
      {[-60, -32, 0, 32, 60].map((angle) => (
        <path key={angle} d="M0 0 L0 -26 M0 -12 L-5 -18 M0 -12 L5 -18" transform={`rotate(${r(angle * (1 + 0.4 * wilt))}) scale(1 ${r(1 - 0.35 * wilt)})`} />
      ))}
    </g>
  );
}

function draw(p: readonly number[]) {
  const { x, open } = sprayerAt(p);
  return (
    <>
      <Floor y={FLOOR} />
      {CROPS.map((at) => <Crop key={at} x={at} />)}
      {WEEDS.map((at) => <Weed key={at} x={at} wilt={Math.max(0, Math.min(1, (x - at - 10) / 40))} />)}
      <g opacity={r(open)} fill="none" stroke={ACCENT} strokeWidth={1.25} strokeDasharray="2 5" strokeLinecap="round">
        {[-20, -10, 0, 10, 20].map((dx) => <line key={dx} x1={r(x)} y1={70} x2={r(x + dx)} y2={146} />)}
      </g>
      <Ink>
        <rect x={r(x - 34)} y={34} width={68} height={14} />
        <rect x={r(x - 5)} y={48} width={10} height={12} />
        <path d={`M${r(x - 7)} 60 H${r(x + 7)} L${r(x + 3)} 68 H${r(x - 3)} Z`} />
        <rect x={r(x + 18)} y={48} width={14} height={11} />
        <circle cx={r(x + 25)} cy={60} r={3} />
      </Ink>
      <Label x={x} y={24}>{open > 0.5 ? 'nozzle open' : 'nozzle shut'}</Label>
    </>
  );
}

export function SpotSpray({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={SPOT_SPRAY_SCENE}
      draw={draw}
      height={180}
      className={className}
      method="A side view of one camera and one nozzle on a sprayer boom. Plants in blue are weeds. Sizes and spacing are not to scale."
    />
  );
}
