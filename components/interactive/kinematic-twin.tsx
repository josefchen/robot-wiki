'use client';

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import {
  INSTRUMENT_SECONDARY_CONTROL_CLASS,
  INSTRUMENT_SLIDER_CLASS,
  InstrumentFigure,
  SliderRow,
} from '@/components/ui/instrument';
import { useHydrated } from '@/components/ui/use-hydrated';
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { Dots, IsoFigure, Line, Solid, Wire } from '@/components/iso/react/draw';
import { asksForStillness } from '@/components/iso/react/live';
import {
  HEIGHT,
  PARTS,
  WIDTH,
  leaderGrip,
  leaderParts,
  leaderWristAt,
  robotParts,
  type ArmPart,
} from '@/components/iso/figures/twin-arm-bench';
import {
  ELBOW_RANGE,
  LEADER_LINKS,
  REACH_POSE,
  RUN_SECONDS,
  SHOULDER_RANGE,
  STILL_POSE,
  clampPose,
  commandFor,
  degrees,
  poseFor,
  readoutFor,
  runAt,
  valueTextFor,
  type Pose,
} from '@/lib/kinematic-twin';

/**
 * KinematicTwin: how a leader sends joint angles and a robot follows them,
 * for the teleop-rigs guide, drawn as a twin-arm bench
 * (components/iso/figures/twin-arm-bench.ts).
 *
 * GELLO, like ALOHA's leader arm, is a smaller replica of the robot it
 * drives, so each joint's reading is sent to the robot's same joint as it
 * is (lib/kinematic-twin.ts). On the bench the leader's handle is the one lit
 * part; each arm's shoulder and elbow carry the same dial. Drag the handle,
 * set the leader's joints with the sliders, or "Move the leader", and the
 * robot follows a moment later, joint for joint. The still pose shows the
 * point: two arms of different sizes in one pose, their dials reading the
 * same. Reduced motion makes every move a jump.
 */

/** How quickly the leader's joints follow the reader's hand, and the robot's follow the leader's (servo lag), in seconds. */
const HAND_SECONDS = 0.1;
const SERVO_SECONDS = 0.14;
/** How close to the handle, in viewBox units, a press must land to take hold of it. */
const GRIP_REACH = 30;

const tenth = (value: number) => Math.round(value * 10) / 10;
const near = (a: Pose, b: Pose) => Math.abs(a.shoulder - b.shoulder) < 0.02 && Math.abs(a.elbow - b.elbow) < 0.02;
const follow = (from: Pose, to: Pose, dt: number, seconds: number): Pose => {
  const k = 1 - Math.exp(-dt / seconds);
  return { shoulder: from.shoulder + (to.shoulder - from.shoulder) * k, elbow: from.elbow + (to.elbow - from.elbow) * k };
};
const calm = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && asksForStillness();

function PartView({ part }: { part: ArmPart }): ReactNode {
  if (part.kind === 'solid') {
    return <Solid paths={part.paths} tone={part.tone} lit={part.lit} crease={part.crease} inner={part.inner ? <g dangerouslySetInnerHTML={{ __html: part.inner }} /> : undefined} />;
  }
  if (part.kind === 'line') {
    const line = <Line d={part.d} tone={part.tone} free={part.free} />;
    return part.weight ? <g style={{ ['--anatomy-weight' as string]: `${part.weight}px` } as CSSProperties}>{line}</g> : line;
  }
  if (part.kind === 'dots') return <Dots points={part.points} size={part.size} tone={part.tone} />;
  return <Wire from={part.from} to={part.to} via={part.via} tone={part.tone} />;
}

export function KinematicTwin({ className }: { className?: string }) {
  const hydrated = useHydrated();
  const shoulderId = useId();
  const elbowId = useId();
  const drawingId = `${useId()}-drawing`;
  const readingsId = useId();
  /** Where the reader has set the leader (sliders, drag, the run's end). */
  const [target, setTarget] = useState<Pose>(STILL_POSE);
  /** The two arms as drawn now: the leader eases toward the target, the robot toward the leader's readings. */
  const [arms, setArms] = useState<{ leader: Pose; robot: Pose }>({ leader: STILL_POSE, robot: STILL_POSE });
  const [running, setRunning] = useState(false);
  const live = useRef({ target: STILL_POSE, leader: STILL_POSE, robot: STILL_POSE, runFrom: STILL_POSE, runStart: 0, running: false });
  const frame = useRef(0);
  const grab = useRef<{ id: number; offset: [number, number] } | null>(null);
  const svgHost = useRef<HTMLDivElement>(null);
  const gripTarget = useRef<SVGCircleElement>(null);

  const tick = useCallback(function step(now: number, last: number) {
    const s = live.current;
    const dt = Math.min(Math.max(0, now - last) / 1000, 1 / 30);
    const still = calm();
    if (s.running) {
      const share = still ? 1 : Math.min(1, (now - s.runStart) / (RUN_SECONDS * 1000));
      s.leader = runAt(s.runFrom, share);
      if (share >= 1) {
        s.running = false;
        s.target = s.leader;
        setTarget(s.leader);
        setRunning(false);
      }
    } else {
      s.leader = still ? s.target : follow(s.leader, s.target, dt, HAND_SECONDS);
      if (near(s.leader, s.target)) s.leader = s.target;
    }
    // The robot is sent the leader's readings as they are, and its servos follow them.
    const command = commandFor(s.leader);
    s.robot = still ? command : follow(s.robot, command, dt, SERVO_SECONDS);
    if (near(s.robot, command)) s.robot = command;
    setArms({ leader: s.leader, robot: s.robot });
    // near() snaps each arm onto its target, so the loop stops once both have arrived.
    const moving = s.running || s.leader !== s.target || s.robot !== command;
    frame.current = moving ? requestAnimationFrame((t) => step(t, now)) : 0;
  }, []);

  const kick = useCallback(() => {
    if (frame.current) return;
    const start = performance.now();
    frame.current = requestAnimationFrame((t) => tick(t, start));
  }, [tick]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  useEffect(() => {
    const grip = gripTarget.current;
    if (!grip) return;
    // Some touch browsers start a page pan on SVG shapes despite touch-action.
    // Keep the native listener on the grip so the rest of the bench can scroll.
    const hold = (event: TouchEvent) => {
      if (event.touches.length === 1 && event.cancelable) event.preventDefault();
    };
    grip.addEventListener('touchstart', hold, { passive: false });
    return () => grip.removeEventListener('touchstart', hold);
  }, []);

  const setLeader = (pose: Pose) => {
    const next = clampPose(pose);
    const s = live.current;
    s.running = false;
    s.target = next;
    setRunning(false);
    setTarget(next);
    // Reduced motion: both arms jump, the robot with no lag.
    if (calm()) {
      s.leader = next;
      s.robot = commandFor(next);
      setArms({ leader: s.leader, robot: s.robot });
      return;
    }
    kick();
  };

  const viewPoint = (event: ReactPointerEvent): [number, number] | null => {
    const svg = svgHost.current?.querySelector('svg');
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return null;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return [point.x, point.y];
  };
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const point = viewPoint(event);
    if (!point) return;
    const grip = leaderGrip(live.current.leader);
    if (Math.hypot(point[0] - grip[0], point[1] - grip[1]) > GRIP_REACH) return;
    const at = leaderWristAt(point);
    const wrist = leaderWristAt(grip);
    grab.current = { id: event.pointerId, offset: [wrist[0] - at[0], wrist[1] - at[1]] };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!grab.current || grab.current.id !== event.pointerId) return;
    const point = viewPoint(event);
    if (!point) return;
    const at = leaderWristAt(point);
    setLeader(poseFor(LEADER_LINKS, [at[0] + grab.current.offset[0], at[1] + grab.current.offset[1]]));
  };
  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (grab.current?.id === event.pointerId) grab.current = null;
  };

  const grip = leaderGrip(arms.leader);
  const setting = degrees(running ? arms.leader : target);
  const valueText = valueTextFor(setting);

  return (
    <InstrumentFigure
      figureId="kinematic-twin"
      className={className}
      kicker="Kinematic twin"
      heading="The robot copies the leader arm joint for joint"
      controls={
        <>
          <SliderRow htmlFor={shoulderId} label="Leader's shoulder" value={<span data-testid="twin-shoulder">{setting.shoulder} degrees</span>}>
            <input
              id={shoulderId}
              type="range"
              data-brand-control-id="control:input"
              min={SHOULDER_RANGE[0]}
              max={SHOULDER_RANGE[1]}
              step={1}
              value={setting.shoulder}
              onChange={(e) => setLeader({ ...setting, shoulder: Number(e.target.value) })}
              aria-valuetext={valueText}
              className={INSTRUMENT_SLIDER_CLASS}
            />
          </SliderRow>
          <SliderRow htmlFor={elbowId} label="Leader's elbow" value={<span data-testid="twin-elbow">{setting.elbow} degrees</span>}>
            <input
              id={elbowId}
              type="range"
              data-brand-control-id="control:input"
              min={ELBOW_RANGE[0]}
              max={ELBOW_RANGE[1]}
              step={1}
              value={setting.elbow}
              onChange={(e) => setLeader({ ...setting, elbow: Number(e.target.value) })}
              aria-valuetext={valueText}
              className={INSTRUMENT_SLIDER_CLASS}
            />
          </SliderRow>
          <button
            type="button"
            data-brand-control-id="control:secondary-action"
            data-pagefind-ignore
            onClick={() => {
              const s = live.current;
              if (s.running) {
                setLeader(degrees(s.leader));
                return;
              }
              // Reduced motion jumps to where the run ends instead of playing it.
              if (calm()) {
                setLeader(REACH_POSE);
                return;
              }
              s.runFrom = s.leader;
              s.runStart = performance.now();
              s.running = true;
              setRunning(true);
              kick();
            }}
            data-testid="twin-run"
            className={INSTRUMENT_SECONDARY_CONTROL_CLASS}
          >
            {running ? 'Stop the leader' : 'Move the leader'}
          </button>
        </>
      }
      stage={
        <AnatomyStage
          viewWidth={WIDTH}
          hint={hydrated ? 'Drag the lit handle or use the joint sliders.' : 'Both arms start at the same angles.'}
          readout={<span id={readingsId} className="block whitespace-pre-line text-left">{readoutFor(arms.leader, arms.robot)}</span>}
          status="Angles in degrees. The delay is illustrative."
          data-testid="twin-stage-frame"
        >
          <div
            ref={svgHost}
            data-testid="twin-drawing"
            data-leader={`${tenth(arms.leader.shoulder)},${tenth(arms.leader.elbow)}`}
            data-robot={`${tenth(arms.robot.shoulder)},${tenth(arms.robot.elbow)}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            style={{ touchAction: 'pan-y' }}
          >
            <IsoFigure
              width={WIDTH}
              height={HEIGHT}
              describedBy={`${drawingId} ${readingsId}`}
              label="Leader and follower arms with shoulder and elbow dials"
            >
              {PARTS.map((part, index) => {
                if (part.kind !== 'slot') return <PartView key={index} part={part} />;
                const list = part.slot === 'robot' ? robotParts(arms.robot) : leaderParts(arms.leader);
                return (
                  <g key={part.slot} data-part={part.slot}>
                    {list.map((child, n) => (
                      <PartView key={n} part={child} />
                    ))}
                  </g>
                );
              })}
              <circle
                ref={gripTarget}
                cx={grip[0]}
                cy={grip[1]}
                r={GRIP_REACH}
                fill="transparent"
                pointerEvents={hydrated ? 'all' : 'none'}
                aria-hidden="true"
                style={{ touchAction: 'none', cursor: 'grab' }}
              />
            </IsoFigure>
          </div>
        </AnatomyStage>
      }
      caption="The leader sets the angle for each joint. Sensors on the robot report the position it reaches."
      method={
        <>
          <p id={drawingId}>
            The smaller arm on the left sends the command. The larger arm on the right follows.
            Each row gives the angle sent and the angle reached, in degrees.
          </p>
          <p>
            GELLO and ALOHA pair each leader joint with the corresponding robot joint. This drawing
            models the shoulder and elbow and gives the follower a short delay so you can see it catch up.
          </p>
        </>
      }
      source="Wu and colleagues, GELLO (2023). Zhao and colleagues, ALOHA (2023)."
    />
  );
}
