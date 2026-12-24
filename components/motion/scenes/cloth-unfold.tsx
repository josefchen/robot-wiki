'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, Floor, GREY, Hand, INK, Label, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const CLOTH_UNFOLD_SCENE: SceneDefinition = {
  id: 'cloth-unfold',
  title: 'Pulling a cloth flat',
  headline: 'Pull the edges apart and the folds open',
  beats: [
    { id: 'folded', duration: 'short', caption: 'Seen from above, a crumpled cloth covers a fraction of its full size.' },
    { id: 'pull', duration: 'long', caption: 'Pulling its edges apart opens the folds and brings the rest into view.' },
  ],
};

const FULL = 280;
const FOLDS = 12;
const FLOOR = 120;
/** The share of its full width the cloth covers as the hands part. */
export const coverageAt = (pull: number) => 0.3 + 0.65 * pull;

/** Pleats of a cloth whose length never changes: narrower means taller. */
export function pleats(coverage: number) {
  const half = FULL / FOLDS;
  return { across: half * coverage, up: half * Math.sqrt(1 - coverage ** 2) };
}

function draw([, pull]: readonly number[]) {
  const coverage = coverageAt(pull);
  const width = FULL * coverage;
  const left = 200 - width / 2;
  const { across, up } = pleats(coverage);
  const y = (i: number) => FLOOR - 3 - (i % 2 ? up : 0);
  const cloth = Array.from({ length: FOLDS }, (_, i) => {
    const x = left + i * across;
    return `C${r(x + across / 2)} ${r(y(i))} ${r(x + across / 2)} ${r(y(i + 1))} ${r(x + across)} ${r(y(i + 1))}`;
  }).join(' ');
  return (
    <>
      <Floor y={FLOOR} />
      <path d={`M${r(left)} ${r(y(0))} ${cloth}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <Hand x={left} y={FLOOR - 1} angle={60} gap={9} stem={34} />
      <Hand x={left + width} y={FLOOR - 1} angle={120} gap={9} stem={34} />
      <line x1={200 - FULL / 2} x2={200 + FULL / 2} y1={142} y2={142} stroke={GREY} strokeWidth={1.25} strokeDasharray="4 4" />
      <line x1={r(left)} x2={r(left + width)} y1={142} y2={142} stroke={ACCENT} strokeWidth={4} />
      <Label x={200} y={164} accent>{`covers ${Math.round(coverage * 100)}% of full size`}</Label>
    </>
  );
}

export function ClothUnfold({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={CLOTH_UNFOLD_SCENE}
      draw={draw}
      height={174}
      className={className}
      method="A cloth cut from the side, with even pleats. The percentages belong to this drawing and are not test results."
    />
  );
}
