'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, Floor, GREY, INK, Ink, Label, LIGHT, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const SPOON_DROP_SCENE: SceneDefinition = {
  id: 'spoon-drop',
  title: 'A spoon with nothing under it',
  headline: 'The spoon looks right until gravity is on',
  beats: [
    { id: 'look', duration: 'long', caption: 'From above, the spoon seems to rest on two dishes. From the side, it floats.' },
    { id: 'drop', duration: 'long', linear: true, caption: 'Turn gravity on and it falls. From above, almost nothing changes.' },
  ],
};

const TABLE = 150;
export const RIM = 112;
export const FLOAT = 34;
/** Height above the rims: free fall, then rest. */
export const heightAt = (drop: number) => FLOAT * Math.max(0, 1 - (drop / 0.45) ** 2);

const Dish = ({ x }: { x: number }) => (
  <Ink><path d={`M${x - 36} ${RIM} H${x + 36} C${x + 32} ${TABLE - 12} ${x + 18} ${TABLE - 4} ${x + 14} ${TABLE} H${x - 14} C${x - 18} ${TABLE - 4} ${x - 32} ${TABLE - 12} ${x - 36} ${RIM} Z`} /></Ink>
);
const spoon = (y: number) => `M236 ${r(y - 5)} H334 C340 ${r(y - 5)} 342 ${r(y - 7)} 348 ${r(y - 7)} H366 C364 ${r(y + 1)} 344 ${r(y + 1)} 338 ${r(y)} H236 Z`;

function draw([look, drop]: readonly number[]) {
  const y = RIM - heightAt(drop);
  const mark = Math.max(0, look * 2 - 1);
  return (
    <>
      <Label x={88} y={20}>from above</Label>
      <Label x={296} y={20}>from the side</Label>
      <Ink>
        {[48, 128].map((x) => <g key={x}><circle cx={x} cy={94} r={36} /><circle cx={x} cy={94} r={27} /></g>)}
      </Ink>
      <g fill={LIGHT} stroke={INK} strokeWidth={1.5} strokeLinejoin="round">
        <path d="M28 90 H126 C130 90 132 84 142 84 C164 84 164 104 142 104 C132 104 130 98 126 98 H28 Z" />
      </g>
      <g opacity={r(Math.min(1, look * 2))}>
        <Floor y={TABLE} from={204} to={390} />
        <Dish x={256} />
        <Dish x={336} />
        {drop > 0 ? <path d={spoon(RIM - FLOAT)} fill="none" stroke={GREY} strokeWidth={1.25} strokeDasharray="4 3" /> : null}
        <path d={spoon(y)} fill={LIGHT} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
      </g>
      <g opacity={r(drop === 0 ? mark : Math.max(0, Math.min(1, (drop - 0.5) * 8)))}>
        <path d={`M296 ${RIM - FLOAT + 3} V${RIM - 8} m-4 -6 l4 6 l4 -6`} fill="none" stroke={ACCENT} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
        <Label x={304} y={RIM - FLOAT / 2 + 1} anchor="start" accent>{drop < 0.45 ? 'gap' : 'fell'}</Label>
      </g>
    </>
  );
}

export function SpoonDrop({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={SPOON_DROP_SCENE}
      draw={draw}
      height={166}
      className={className}
      method="One rebuilt scene drawn from two sides. The dashed outline is where the spoon started. The gap is illustrative."
    />
  );
}
