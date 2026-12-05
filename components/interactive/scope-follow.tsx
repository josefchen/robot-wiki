'use client';

import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { INSTRUMENT_SECONDARY_CONTROL_CLASS, InstrumentFigure, PresetGroup, type Preset } from '@/components/ui/instrument';
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { iso } from '@/components/iso/iso-kit';
import { Dots, IsoFigure, Line, Solid } from '@/components/iso/react/draw';
import { asksForStillness } from '@/components/iso/react/live';
import {
  HEIGHT,
  FAR_TIP,
  P,
  PARTS,
  STILL_POSE,
  STILL_TIP,
  TASK_SECONDS,
  TIP_Z,
  WIDTH,
  clampTip,
  followAim,
  inView,
  lookAt,
  movingAt,
  planeAt,
  taskStopAt,
  taskTipAt,
  type Part,
  type Pose,
} from '@/components/iso/figures/lap-trainer';

/**
 * ScopeFollow: Level 1 autonomy in surgery, for the adjacent/surgical module,
 * drawn as a laparoscopic box trainer (components/iso/figures/lap-trainer.ts).
 *
 * Moon Surgical's ScoPilot lets the laparoscope held by its Maestro arm follow
 * an instrument tip on demand, while the surgeon's hands stay on the
 * instruments. Two instruments, the surgeon's, enter the trainer through two
 * ports; a robot arm holds the scope in a third. The scope's pool of light on
 * the peg board, the one lit part, is what the camera sees. With following on,
 * the arm tracks the right instrument while its tip is in the image; with it off, the scope
 * stays where it was put. The still pose shows following on, the pool round the
 * tip. "Run the drill" moves the tip to three pegs in turn and back to where it
 * started, and "Stop the drill" puts it back there at once; dragging on the
 * board moves it by hand. Reduced motion makes every
 * move a jump: the drill steps from peg to peg.
 */

export type CameraMode = 'placed' | 'follow';

export const CAMERA_MODES: readonly Preset<CameraMode>[] = [
  { id: 'placed', label: 'Hold camera still' },
  { id: 'follow', label: 'Follows the tip' },
];

/** How quickly a dragged tip follows the pointer (seconds). */
const DRAG_SECONDS = 0.12;

/** The readout, in words, for a mode and whether the tip is in the picture. */
export function readoutFor(mode: CameraMode, seen: boolean) {
  if (mode === 'follow' && !seen) return 'Tip outside image · camera waiting for the tip to reappear';
  const view = seen ? 'tip in view' : 'tip out of view';
  return mode === 'follow' ? `Follows the tip · ${view} · Level 1` : `Held still · ${view} · Level 0`;
}

function PartView({ part }: { part: Exclude<Part, { kind: 'slot' }> }): ReactNode {
  if (part.kind === 'solid') {
    return <Solid paths={part.paths} tone={part.tone} lit={part.lit} crease={part.crease} inner={part.inner ? <Line d={part.inner} tone="faint" /> : undefined} />;
  }
  if (part.kind === 'line') return <Line d={part.d} tone={part.tone} free={part.free} />;
  if (part.kind === 'dots') return <Dots points={part.points} size={part.size} tone={part.tone} />;
  if (part.fill === 'paper') return <path className="iso-fill" d={part.d} />;
  if (part.fill === 'top') return <path className="iso-top" d={part.d} />;
  return <path className="iso-shade" data-shade={part.fill} d={part.d} />;
}

const r1 = (value: number) => Number(value.toFixed(1));
const still = () => typeof window.matchMedia === 'function' && asksForStillness();
const samePose = (a: Pose, b: Pose) => a.tip.every((v, i) => v === b.tip[i]) && a.aim.every((v, i) => v === b.aim[i]);
const toward = (from: number, to: number, dt: number, seconds: number) => to + (from - to) * Math.exp(-dt / seconds);

export function ScopeFollow({ className }: { className?: string }) {
  const drawingId = `${useId()}-drawing`;
  const [mode, setMode] = useState<CameraMode>('follow');
  const [pose, setPose] = useState<Pose>(STILL_POSE);
  const [running, setRunning] = useState(false);
  const [moving, setMoving] = useState(false);
  /** The live state the frame loop reads: the mode, the drill's clock, and where a drag wants the tip. */
  const live = useRef({ mode: 'follow' as CameraMode, pose: STILL_POSE, runAt: -1, runStart: STILL_POSE, runFrom: STILL_POSE.tip, drag: null as null | { id: number; target: [number, number, number] } });
  const host = useRef<HTMLDivElement>(null);
  const seen = inView(pose.aim, pose.tip);
  const atFarPeg = pose.tip[0] === FAR_TIP[0] && pose.tip[1] === FAR_TIP[1];

  // One frame loop while the drill runs, a drag moves the tip, or the scope is still turning toward it.
  useEffect(() => {
    if (!moving) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      const state = live.current;
      const calm = still();
      let tip = state.pose.tip;
      if (state.runAt >= 0) {
        state.runAt += dt;
        tip = calm ? taskStopAt(state.runAt, state.runFrom) : taskTipAt(state.runAt, state.runFrom);
      } else if (state.drag) {
        const goal = state.drag.target;
        tip = [toward(tip[0], goal[0], dt, DRAG_SECONDS), toward(tip[1], goal[1], dt, DRAG_SECONDS), TIP_Z];
      }
      let aim = state.pose.aim;
      // In the reduced-motion drill a displayed jump stands for a continuous
      // move between two pegs. An already tracked tip follows that same path.
      const trackedDrillStep = calm && state.runAt >= 0 && inView(aim, state.pose.tip);
      const tracking = state.mode === 'follow' && (inView(aim, tip) || trackedDrillStep);
      if (tracking) aim = calm ? lookAt(tip) : followAim(aim, tip, dt);
      const runDone = state.runAt >= TASK_SECONDS;
      if (runDone) {
        state.runAt = -1;
        setRunning(false);
      }
      const goal = tracking ? lookAt(tip) : aim;
      const settled = Math.hypot(aim[0] - goal[0], aim[1] - goal[1]) < 0.02;
      const dragSettled = !state.drag || Math.hypot(tip[0] - state.drag.target[0], tip[1] - state.drag.target[1]) < 0.02;
      const done = state.runAt < 0 && settled && dragSettled;
      // A follow that has caught up lands exactly on the tip, so a drill that
      // ends where it began leaves the very pose it started from.
      if (done) aim = goal;
      if (!samePose(state.pose, { tip, aim })) {
        state.pose = { tip, aim };
        setPose(state.pose);
      }
      if (done) {
        setMoving(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [moving]);

  /** Jump the whole figure to a pose (reduced motion), or let the loop ease toward it. */
  const settleTo = (next: Pose) => {
    live.current.pose = next;
    setPose(next);
  };

  const placeTip = (tip: Pose['tip']) => {
    const { aim } = live.current.pose;
    const canSeeTip = live.current.mode === 'follow' && inView(aim, tip);
    settleTo({ tip, aim: canSeeTip ? lookAt(tip) : aim });
  };

  const chooseMode = (next: CameraMode) => {
    setMode(next);
    live.current.mode = next;
    if (next === 'follow') {
      if (still()) placeTip(live.current.pose.tip);
      else setMoving(true);
    }
  };

  const pointOf = (event: ReactPointerEvent): [number, number, number] | null => {
    const svg = host.current?.querySelector('svg');
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return null;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return clampTip(planeAt([point.x, point.y], TIP_Z));
  };
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const target = pointOf(event);
    if (!target) return;
    live.current.runAt = -1;
    setRunning(false);
    live.current.drag = { id: event.pointerId, target };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    if (still()) {
      placeTip(target);
    } else setMoving(true);
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = live.current.drag;
    if (!drag || drag.id !== event.pointerId) return;
    const target = pointOf(event);
    if (!target) return;
    drag.target = target;
    if (still()) placeTip(target);
    else setMoving(true);
  };
  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (live.current.drag?.id === event.pointerId) live.current.drag = null;
  };

  const parts = movingAt(pose);
  const [tipX, tipY] = iso(pose.tip, P);

  return (
    <InstrumentFigure
      figureId="scope-follow"
      className={className}
      kicker="Camera following"
      heading="Can the camera follow a tool outside its picture?"
      controls={
        <>
          <PresetGroup label="Camera" presets={CAMERA_MODES} value={mode} onChange={chooseMode} testId="scope-mode" />
          <button
            type="button"
            data-brand-control-id="control:secondary-action"
            data-testid="scope-place-tip"
            className={INSTRUMENT_SECONDARY_CONTROL_CLASS}
            onClick={() => {
              live.current.runAt = -1;
              live.current.drag = null;
              setRunning(false);
              setMoving(false);
              placeTip(atFarPeg ? STILL_TIP : FAR_TIP);
            }}
          >
            {atFarPeg ? 'Return tip to start' : 'Place tip on far peg'}
          </button>
          <button
            type="button"
            data-brand-control-id="control:secondary-action"
            data-pagefind-ignore
            onClick={() => {
              if (running) {
                // Stopping puts the tip and the scope back on the frame the drill started from.
                live.current.runAt = -1;
                settleTo(live.current.runStart);
                setRunning(false);
                return;
              }
              live.current.drag = null;
              live.current.runStart = live.current.pose;
              live.current.runFrom = live.current.pose.tip;
              live.current.runAt = 0;
              setRunning(true);
              setMoving(true);
            }}
            data-testid="scope-run"
            className={INSTRUMENT_SECONDARY_CONTROL_CLASS}
          >
            {running ? 'Stop the drill' : 'Run the drill'}
          </button>
        </>
      }
      stage={
        <AnatomyStage
          viewWidth={WIDTH}
          hint="Drag the tip marked by the dark dot. The lit patch is the camera view."
          readout={readoutFor(mode, seen)}
          status="Schematic: an illustrative trainer and drill"
          data-testid="scope-stage-frame"
        >
          <div
            ref={host}
            data-testid="scope-drawing"
            data-mode={mode}
            data-seen={seen ? 'yes' : 'no'}
            data-tip={`${r1(pose.tip[0])},${r1(pose.tip[1])}`}
            data-aim={`${r1(pose.aim[0])},${r1(pose.aim[1])}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="cursor-crosshair touch-pan-y"
          >
            <IsoFigure
              width={WIDTH}
              height={HEIGHT}
              label="Camera view and instrument tip in a box trainer"
              description={`Two instruments enter a box trainer over a peg board. A dark dot marks the moving tip. A robot arm holds the camera. The lit patch on the board shows what it sees. ${
                mode === 'placed' ? 'The camera stays where the surgeon put it.' : seen ? 'The camera follows the visible tip.' : 'The camera holds its last view while the target is outside the image.'
              } The tip is ${seen ? 'in' : 'out of'} view.`}
              describedBy={drawingId}
            >
              {PARTS.map((part, index) => {
                if (part.kind !== 'slot') return <PartView key={index} part={part} />;
                return (
                  <g key={part.slot} data-part={part.slot}>
                    {parts[part.slot].map((child, n) => (child.kind === 'slot' ? null : <PartView key={n} part={child} />))}
                  </g>
                );
              })}
              <circle data-tip-marker="" cx={tipX} cy={tipY} r={5} fill="var(--anatomy-strong)" stroke="var(--anatomy-paper)" strokeWidth={1.5} />
            </IsoFigure>
          </div>
        </AnatomyStage>
      }
      caption="The surgeon moves the instrument. Camera following needs a visible tip."
      method={
        <>
          <p id={drawingId}>
            The lit patch is the camera image. From the start, place the tip on the far peg. The dark dot lands outside the patch.
            In this model the camera holds its last angle until the tip comes back into view. During the slower drill
            the camera can track the tip from peg to peg. The FDA summary describes detecting tools in the displayed
            video. The drawing illustrates that constraint using a light cone.
          </p>
        </>
      }
      source="FDA K242323, ScoPilot image processing (2025). Yang and colleagues, surgical autonomy levels (2017)."
    />
  );
}
