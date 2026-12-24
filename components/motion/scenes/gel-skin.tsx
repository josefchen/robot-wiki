'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, GREY, INK, Ink, Label, LIGHT, r, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const GEL_SKIN_SCENE: SceneDefinition = {
  id: 'gel-skin',
  title: 'A fingertip that films its own skin',
  headline: 'A camera reads touch from moving dots',
  beats: [
    { id: 'press', caption: 'An object presses into soft skin. The camera inside sees the dots on it spread.' },
    { id: 'twist', caption: 'When the object twists, the dots swirl with it.' },
  ],
};

const CENTRE: Point = [296, 84];

/** Where a dot moves to: pushed outward by the press, turned by the twist, both fading with distance. */
export function dotAt([dx, dy]: Point, press: number, twist: number): Point {
  const distance = Math.hypot(dx, dy);
  const reach = Math.exp(-((distance / 34) ** 2));
  const scale = 1 + 0.55 * press * reach;
  const angle = 0.75 * twist * reach;
  return [
    scale * (dx * Math.cos(angle) - dy * Math.sin(angle)),
    scale * (dx * Math.sin(angle) + dy * Math.cos(angle)),
  ];
}

const DOTS: Point[] = Array.from({ length: 49 }, (_, i) => [((i % 7) - 3) * 18, (Math.floor(i / 7) - 3) * 18]);

function draw([press, twist]: readonly number[]) {
  const dent = 18 * press;
  const ball = 38 + 22 * press;
  return (
    <>
      <path
        d={`M40 74 H70 C84 74 88 ${r(74 + dent)} 104 ${r(74 + dent)} C120 ${r(74 + dent)} 124 74 138 74 H168 V104 H40 Z`}
        fill={LIGHT}
        stroke={INK}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Ink>
        <circle cx={104} cy={r(ball - 6)} r={24} />
        <line x1={104} x2={r(104 + 18 * Math.sin(0.75 * twist))} y1={r(ball - 6)} y2={r(ball - 6 - 18 * Math.cos(0.75 * twist))} />
        <path d="M40 104 V160 H168 V104" fill="none" />
        <rect x={94} y={140} width={20} height={16} />
        <path d="M98 140 L95 132 H113 L110 140 Z" />
      </Ink>
      <path d="M97 130 L58 108 M111 130 L150 108" stroke={GREY} strokeWidth={1} strokeDasharray="3 3" />
      <rect x={CENTRE[0] - 68} y={CENTRE[1] - 68} width={136} height={136} fill="none" stroke="var(--line-strong)" />
      {DOTS.map((dot, i) => {
        const [dx, dy] = dotAt(dot, press, twist);
        const moved = Math.hypot(dx - dot[0], dy - dot[1]) > 2;
        return (
          <g key={i}>
            {moved ? <line x1={r(CENTRE[0] + dot[0])} y1={r(CENTRE[1] + dot[1])} x2={r(CENTRE[0] + dx)} y2={r(CENTRE[1] + dy)} stroke={ACCENT} strokeWidth={1.25} /> : null}
            <circle cx={r(CENTRE[0] + dx)} cy={r(CENTRE[1] + dy)} r={2.4} fill={moved ? ACCENT : INK} />
          </g>
        );
      })}
      <Label x={104} y={178}>fingertip, cut open</Label>
      <Label x={CENTRE[0]} y={178}>what its camera sees</Label>
    </>
  );
}

export function GelSkin({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={GEL_SKIN_SCENE}
      draw={draw}
      height={186}
      className={className}
      method="A generic camera-based fingertip with printed dots. Blue lines join each dot to where it started. The movement is exaggerated."
    />
  );
}
