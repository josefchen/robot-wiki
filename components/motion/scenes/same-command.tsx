'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, Floor, GREY, Hand, INK, Label, LIGHT, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const SAME_COMMAND_SCENE: SceneDefinition = {
  id: 'same-command',
  title: 'One command, two outcomes',
  headline: 'The same command moves the block only on contact',
  beats: [
    { id: 'left', duration: 'long', caption: 'Both hands move left. The raised hand leaves its block alone; the lowered one drags it.' },
    { id: 'right', duration: 'long', caption: 'Both hands move right, and again only the touched block follows. A useful model predicts both outcomes.' },
  ],
};

const TABLE = 150;
const TRAVEL = 40;
const SIZE = 30;

/** Where both hands are, and where each block is, relative to the start. */
export function commandAt([left, right]: readonly number[]) {
  const hand = -TRAVEL * left + 2 * TRAVEL * right;
  return { hand, raised: 0, lowered: hand };
}

function draw(p: readonly number[]) {
  const { hand, raised, lowered } = commandAt(p);
  return (
    <>
      {([['out of reach', 104, 62, raised], ['touching', 296, 140, lowered]] as const).map(([name, x, tip, moved]) => (
        <g key={name}>
          <Floor y={TABLE} from={x - 80} to={x + 80} />
          <rect x={x - SIZE / 2} y={TABLE - SIZE} width={SIZE} height={SIZE} fill="none" stroke={GREY} strokeWidth={1.25} strokeDasharray="4 3" />
          <rect x={r(x + moved - SIZE / 2)} y={TABLE - SIZE} width={SIZE} height={SIZE} fill={LIGHT} stroke={moved ? ACCENT : INK} strokeWidth={moved ? 2 : 1.5} />
          <Hand x={x + hand} y={tip} angle={90} gap={SIZE} stem={30} />
          <Label x={x} y={TABLE + 22}>{name}</Label>
        </g>
      ))}
    </>
  );
}

export function SameCommand({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={SAME_COMMAND_SCENE}
      draw={draw}
      height={180}
      className={className}
      method="Both hands follow the same command. The dashed squares mark where the blocks started. Distances are illustrative."
    />
  );
}
