'use client';

import { SimpleScene } from '@/components/motion/simple-scene';
import { GREY, Ink, Label, r } from '@/components/motion/sketch';
import type { SceneDefinition } from '@/components/motion/timeline';

export const VAN_WAITS_SCENE: SceneDefinition = {
  id: 'van-waits',
  title: 'One van, two deliveries',
  headline: 'The van leaves only when both are back',
  beats: [
    { id: 'quick', duration: 'long', linear: true, caption: 'With a quick robot, the van leaves 35 seconds sooner than with no robot.' },
    { id: 'slow', duration: 'long', linear: true, caption: 'With a slow robot, the driver waits. The van leaves 5 seconds later than with no robot.' },
  ],
};

/** The article's example, in seconds. */
const LOAD = 25;
const DRIVER = 90;
export const ALONE = 150;
export const ROBOT = [80, 130] as const;
export const stopTime = (robot: number) => LOAD + Math.max(DRIVER, robot);
const LONGEST = stopTime(ROBOT[1]);

const NEAR = 108;
const FAR = 250;
/** Out to the door and back: 0 at the van, 1 at the house. */
export function outAt(seconds: number, trip: number) {
  const share = Math.min(1, Math.max(0, (seconds - LOAD) / trip));
  return 1 - Math.abs(2 * share - 1);
}

function Van({ y }: { y: number }) {
  return (
    <Ink>
      <path d={`M14 ${y} H62 V${y + 46} H14 Z M62 ${y + 14} H76 L84 ${y + 28} V${y + 46} H62 Z M66 ${y + 18} H74 L79 ${y + 28} H66 Z`} />
      <circle cx={28} cy={y + 47} r={7} />
      <circle cx={70} cy={y + 47} r={7} />
    </Ink>
  );
}
const House = ({ y }: { y: number }) => <Ink><path d={`M272 ${y + 22} V${y + 6} L285 ${y - 6} L298 ${y + 6} V${y + 22} Z M281 ${y + 22} V${y + 11} H289 V${y + 22}`} /></Ink>;

function Driver({ x, y }: { x: number; y: number }) {
  return (
    <Ink transform={`translate(${r(x)} ${y})`}>
      <path d="M0 -4 V8 M0 8 L-5 17 M0 8 L5 17 M-6 2 H6" />
      <circle cx={0} cy={-9} r={5} />
    </Ink>
  );
}
/** It carries the parcel out, leaves it at the door, and turns around to walk home. */
function RobotDog({ x, y, home }: { x: number; y: number; home: boolean }) {
  return (
    <Ink transform={`translate(${r(x)} ${y}) scale(${home ? -1 : 1} 1)`}>
      <path d="M-10 4 L-14 10 L-10 17 M8 4 L4 10 L8 17" fill="none" />
      <rect x={-14} y={-3} width={26} height={8} rx={3} />
      <rect x={12} y={-7} width={8} height={7} rx={2} />
      {home ? null : <rect x={-8} y={-11} width={13} height={8} />}
    </Ink>
  );
}

function draw(p: readonly number[]) {
  return (
    <>
      {ROBOT.map((trip, i) => {
        const seconds = LONGEST * p[i];
        const end = stopTime(trip);
        const top = 26 + i * 106;
        const done = seconds >= end;
        const x = (length: number) => NEAR + (FAR - NEAR) * outAt(seconds, length);
        return (
          <g key={trip}>
            <Label x={14} y={top - 10} anchor="start">{i ? 'slow robot' : 'quick robot'}</Label>
            <path d={`M${NEAR} ${top + 21} H268 M${NEAR} ${top + 61} H268`} stroke={GREY} strokeWidth={1} strokeDasharray="4 4" />
            <House y={top - 1} />
            <House y={top + 39} />
            <Van y={top + 6} />
            <Driver x={x(DRIVER)} y={top + 4} />
            <RobotDog x={x(trip)} y={top + 44} home={seconds >= LOAD + trip / 2} />
            {seconds >= LOAD + trip / 2 ? <Ink><rect x={258} y={top + 53} width={13} height={8} /></Ink> : null}
            <Label x={312} y={top + 26} anchor="start">{`${Math.round(Math.min(seconds, end))} seconds`}</Label>
            {done ? <Label x={312} y={top + 44} anchor="start" accent={i === 1}>{`${Math.abs(ALONE - end)} ${end < ALONE ? 'sooner' : 'later'}`}</Label> : null}
            {!done && seconds > LOAD + DRIVER ? <Label x={NEAR + 14} y={top + 8} anchor="start" accent>waiting</Label> : null}
          </g>
        );
      })}
    </>
  );
}

export function VanWaits({ className }: { className?: string }) {
  return (
    <SimpleScene
      scene={VAN_WAITS_SCENE}
      draw={draw}
      height={206}
      className={className}
      method="The times are the worked example in this section: 25 seconds to load, 90 for the driver, and 80 or 130 for the robot. Alone, the driver takes 150 seconds."
    />
  );
}
