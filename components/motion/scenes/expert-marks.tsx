'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { ACCENT, GREY, INK, Ink, Label, LIGHT, pathOf, r, type Point } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const EXPERT_MARKS_SCENE: SceneDefinition = {
  id: 'expert-marks',
  title: 'Learning the way back',
  headline: 'Let the robot slip, then teach the way back',
  beats: [
    { id: 'drift', duration: 'long', linear: true, caption: 'The robot drives itself. At each spot it drifts to, an expert marks the move back.' },
    { id: 'return', duration: 'long', linear: true, caption: 'Trained on those marks too, the robot slips at the same place and steers back.' },
  ],
};

const LINE = 56;
const FROM = 34;
const SPAN = 316;
const SLIP = 0.3;
const FAR = 84;
const ease = (v: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, v)))) / 2;

/** Distance from the shown path, by share of the way along it. */
export const firstRun = (s: number) => FAR * ease((s - SLIP) / 0.75);
export const secondRun = (s: number) => firstRun(s) * (1 - ease((s - SLIP - 0.12) / 0.28));
export const MARKS = [0.48, 0.64, 0.8, 0.96];

const at = (run: (s: number) => number, s: number): Point => [FROM + SPAN * s, LINE + run(s)];
const trail = (run: (s: number) => number, to: number) => pathOf(Array.from({ length: 49 }, (_, i) => at(run, (to * i) / 48)));

function Rover({ run, s }: { run: (s: number) => number; s: number }) {
  const [x, y] = at(run, s);
  const [bx, by] = at(run, s - 0.01);
  return (
    <Ink transform={`translate(${r(x)} ${r(y)}) rotate(${r((Math.atan2(y - by, x - bx) * 180) / Math.PI)})`}>
      <path d="M-11 -12 H-3 M4 -12 H12 M-11 12 H-3 M4 12 H12" strokeWidth={4} />
      <rect x={-14} y={-9} width={28} height={18} rx={4} fill={LIGHT} />
      <path d="M4 -5 L10 0 L4 5" fill="none" />
    </Ink>
  );
}

function draw([drift, back]: readonly number[]) {
  return (
    <>
      <line x1={FROM} x2={384} y1={LINE} y2={LINE} stroke={GREY} strokeWidth={1.5} strokeDasharray="5 4" />
      <Label x={FROM - 14} y={LINE - 22} anchor="start">path the expert showed</Label>
      <path d={trail(firstRun, drift)} fill="none" stroke={back > 0 ? GREY : INK} strokeWidth={1.5} />
      {MARKS.filter((s) => drift >= s).map((s) => {
        const [x, y] = at(firstRun, s);
        const rise = Math.min(24, y - LINE - 2);
        const turn = (Math.atan2(-rise, 20) * 180) / Math.PI;
        return (
          <g key={s} stroke={ACCENT} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M${r(x)} ${r(y)} L${r(x + 20)} ${r(y - rise)}`} />
            <path d="M-6 -4 L0 0 L-6 4" transform={`translate(${r(x + 20)} ${r(y - rise)}) rotate(${r(turn)})`} />
          </g>
        );
      })}
      {back > 0 ? <path d={trail(secondRun, back)} fill="none" stroke={INK} strokeWidth={2} /> : null}
      <Rover run={back > 0 ? secondRun : firstRun} s={back > 0 ? back : drift} />
      <Label x={200} y={LINE + FAR + 6} anchor="end" accent opacity={Math.min(1, Math.max(0, drift - MARKS[0]) * 8)}>expert’s marks</Label>
    </>
  );
}

export function ExpertMarks({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={EXPERT_MARKS_SCENE}
      draw={draw}
      height={168}
      className={className}
      method="Seen from above. The paths are made up to show one round of DAgger: drive, have an expert label the visited places, and train again on all the examples."
    />
  );
}
