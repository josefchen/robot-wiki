'use client';

import { FigureReplayButton } from '@/components/motion/figure-replay-button';
import { useHydrated } from '@/components/motion/use-hydrated';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ChartDescription } from '@/components/ui';
import {
  ControlField,
  ControlLabel,
  INSTRUMENT_SLIDER_CLASS,
  InstrumentFigure,
  InstrumentReadout,
  InstrumentReset,
  PresetGroup,
  SliderEnds,
} from '@/components/ui/instrument';
import { AnatomyStage, type AnatomyKey } from '@/components/iso/anatomy-stage';
import { Dots, IsoFigure, Line, Solid, Wire } from '@/components/iso/react/draw';
import { asksForStillness } from '@/components/iso/react/live';
import { useEasedValue } from '@/components/motion/use-eased-value';
import {
  NEEDLE_ZERO_DEG,
  RANGE_M,
  SPRING_TURNS,
  START_X,
  UNITS_PER_M,
  agilityKnobDegrees,
  buildCorridor,
  delayKnobDegrees,
  needleDegrees,
  throwShare,
  wheelDegrees,
  type CorridorLane,
  type Part,
} from '@/components/iso/figures/latency-corridor';
import {
  AGILITY_STEPS,
  DEFAULT_AGILITY,
  DEFAULT_LATENCY_MS,
  INTERACTIVE_MAX_LATENCY_MS,
  OBSTACLE_RADIUS_M,
  eventDelayMs,
  type Agility,
  formatSeconds,
  formatSpeed,
  latencyOutcome,
} from '@/lib/aerial-latency';

/**
 * PerceptionLatency: how fast is too fast, for the adjacent/drones module.
 * Reproduces the sense-and-avoid analysis of Falanga, Kim, and Scaramuzza
 * (RA-L 2019) as a flight-test corridor (components/iso/figures/latency-corridor.ts).
 *
 * A quadrotor rides a test carriage toward a brick wall. The light gate 8
 * metres out is where its camera first sees the wall. The timer wheel on the
 * carriage is set to the camera's delay: the gate starts it, and only when
 * it has run down is the cross-slide released, so the spring pack throws the
 * drone sideways as hard as the airframe can swerve. The gauge board in
 * front reads the 8 metres at the calculated speed limit: the stretch flown
 * blind, speed x delay (the one lit part), then the swerve, which ends
 * exactly at the wall, the model's equality case (lib/aerial-latency). The
 * dial on the console reads that speed.
 *
 * The still pose is the drone at the gate, the moment it sees the wall.
 * "Fly the corridor" runs it once at its model speed limit, slowed down for the
 * eye; reduced motion keeps the still pose.
 */

const f = (v: number) => Number(v.toFixed(2));
const kmh = (ms: number) => Math.round(ms * 3.6);
const metres = (m: number) => `${m.toFixed(1)} m`;
/** The run is slowed this many times so the eye can follow it. */
export const SLOW = 10;
/** How long the drone rests at the wall before the rig resets, in seconds. */
const HOLD_S = 1.2;
/** How long the rig takes to roll back to the gate, in seconds. */
const RESET_S = 1.1;
/**
 * The keys under the drawing: they name both gauge riders. The two are
 * like-shaped slabs end to end, so the swerve's dashed outline, not the
 * lit tint alone, is what tells them apart without colour.
 */
export const RIDER_KEYS: readonly AnatomyKey[] = [
  { series: 'perception-latency', words: 'Solid: forward distance before the report' },
  { series: 'avoidance-maneuver', words: 'Dashed: forward distance during the swerve' },
];

type CameraId = 'stereo' | 'event';
type DelaySetting = CameraId | number;

const CAMERA_PRESETS: { id: CameraId; label: string }[] = [
  { id: 'stereo', label: 'Stereo (70 ms)' },
  { id: 'event', label: 'Event camera' },
];

const AGILITY_PRESETS = AGILITY_STEPS.map((u) => ({ id: String(u), label: `${u} m/s²` }));

/** The corridor at the calculated speed limit: the blind stretch, the swerve stretch and the speed. */
export function corridorAt(latencyMs: number, agility: number) {
  const latencyS = latencyMs / 1000;
  const outcome = latencyOutcome(latencyS, agility, RANGE_M);
  const blindM = outcome.maxSpeedMs * latencyS;
  return {
    outcome,
    blindM,
    swerveM: Math.max(0, RANGE_M - blindM),
    speedKmh: kmh(outcome.maxSpeedMs),
  };
}

/**
 * One run of the corridor at its model speed limit, `t` real seconds after it
 * starts (the page plays it SLOW times slower). The carriage starts START_X
 * before the gate and flies at the model speed limit; the gate starts the timer,
 * the timer runs down for the camera's delay, then the swerve throws the
 * drone sideways for 2 sqrt(r / u). Its share of the throw reaches 1 exactly
 * as the drone reaches the wall, because the speed is the model's maximum.
 */
export function runAt(t: number, latencyMs: number, agility: number) {
  const { outcome } = corridorAt(latencyMs, agility);
  const v = outcome.maxSpeedMs;
  const startM = START_X / UNITS_PER_M;
  const xM = Math.min(RANGE_M, startM + v * Math.max(0, t));
  const tGate = -startM / v;
  const latencyS = latencyMs / 1000;
  const released = t - tGate - latencyS;
  const timerLeftMs = t < tGate ? latencyMs : Math.max(0, latencyMs - (t - tGate) * 1000);
  const share = released <= 0 ? 0 : throwShare(released / outcome.avoidanceTimeS);
  const done = t >= tGate + latencyS + outcome.avoidanceTimeS;
  return { xM, timerLeftMs, share, done, duration: tGate + latencyS + outcome.avoidanceTimeS };
}

const RIG = buildCorridor({ tracks: 1 });
const LANE: CorridorLane = RIG.lanes[0];
const FACE = RIG.DIAL_FACE;

function PartView({ part }: { part: Exclude<Part, { kind: 'slot' }> }): ReactNode {
  if (part.kind === 'solid') {
    return (
      <Solid paths={part.paths} tone={part.tone} lit={part.lit} crease={part.crease} inner={part.inner ? <Line d={part.inner} tone="faint" /> : undefined} />
    );
  }
  if (part.kind === 'line') return <Line d={part.d} tone={part.tone} free={part.free} />;
  if (part.kind === 'dots') return <Dots points={part.points} size={part.size} tone={part.tone} />;
  if (part.kind === 'wire') return <Wire from={part.from} to={part.to} via={part.via} tone={part.tone} />;
  if (part.fill === 'paper') return <path className="iso-fill" d={part.d} />;
  return (
    <g>
      <path className="iso-fill" d={part.d} />
      {part.fill === 'top' ? <path className="iso-top" d={part.d} /> : <path className="iso-shade" data-shade={part.fill} d={part.d} />}
    </g>
  );
}

/** The static parts of a list, keyed by their index; the slots are filled by the caller. */
function staticRun(parts: Part[], slot: (name: string) => ReactNode) {
  return parts.map((part, index) => (part.kind === 'slot' ? <g key={part.slot}>{slot(part.slot)}</g> : <PartView key={index} part={part} />));
}

interface Refs {
  carriage: SVGGElement | null;
  slider: SVGGElement | null;
  coilBack: SVGPathElement | null;
  coilFront: SVGPathElement | null;
  wheel: SVGGElement | null;
  props: Array<SVGGElement | null>;
}

export function PerceptionLatency({ className }: { className?: string }) {
  const interactive = useHydrated();
  const uid = useId();
  const descriptionId = `${uid}-description`;
  const [delaySetting, setDelaySetting] = useState<DelaySetting>('stereo');
  const [agility, setAgility] = useState<Agility>(DEFAULT_AGILITY);
  const [running, setRunning] = useState(false);

  const camera = typeof delaySetting === 'number' ? null : delaySetting;
  const latencyMs = typeof delaySetting === 'number' ? delaySetting
    : delaySetting === 'event' ? eventDelayMs(agility) : DEFAULT_LATENCY_MS;
  const latencyS = latencyMs / 1000;
  const { outcome, blindM, swerveM, speedKmh } = corridorAt(latencyMs, agility);
  const ttc = outcome.timeToContactS;
  const tAvoid = outcome.avoidanceTimeS;
  const speed = outcome.maxSpeedMs;
  const detent = AGILITY_STEPS.indexOf(agility);

  // The settings ease: the riders slide, the needle swings, the knobs and the wheel turn.
  const shownBlind = useEasedValue(blindM);
  const shownKmh = useEasedValue(speed * 3.6);
  const shownDelay = useEasedValue(latencyMs);
  const shownDetent = useEasedValue(detent);
  const riders = RIG.ridersAt(0, shownBlind, RANGE_M - shownBlind);

  const refs = useRef<Refs>({ carriage: null, slider: null, coilBack: null, coilFront: null, wheel: null, props: [] });
  const turns = SPRING_TURNS[detent] ?? SPRING_TURNS[1];
  const settings = useRef({ latencyMs, agility, turns });
  useEffect(() => {
    settings.current = { latencyMs, agility, turns };
  }, [latencyMs, agility, turns]);

  useEffect(() => {
    if (!running) return;
    const r = refs.current;
    const { latencyMs: ms, agility: u, turns: coilTurns } = settings.current;
    const total = runAt(0, ms, u).duration;
    let frame = 0;
    let last = performance.now();
    let clock = 0;
    let spin = 0;
    const place = (xM: number, share: number, timerMs: number) => {
      r.carriage?.setAttribute('transform', RIG.carriageShift(xM * UNITS_PER_M));
      r.slider?.setAttribute('transform', RIG.sliderShift(share));
      const coil = RIG.coilAt(0, share, coilTurns);
      r.coilBack?.setAttribute('d', coil.back);
      r.coilFront?.setAttribute('d', coil.front);
      r.wheel?.setAttribute('transform', `rotate(${f(wheelDegrees(timerMs))})`);
    };
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      clock += dt / SLOW;
      spin = (spin + dt * 900) % 360;
      r.props.forEach((node, k) => node?.setAttribute('transform', `rotate(${f(spin + k * 47)})`));
      if (clock <= total) {
        const run = runAt(clock, ms, u);
        place(run.xM, run.share, run.timerLeftMs);
      } else {
        // Hold at the wall, then roll back to the gate and re-cock the slide.
        const back = Math.min(1, Math.max(0, (clock * SLOW - total * SLOW - HOLD_S) / RESET_S));
        const ease = back * back * (3 - 2 * back);
        place(RANGE_M * (1 - ease), 1 - ease, ms * ease);
        if (back >= 1) {
          setRunning(false);
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  // Any setting, or stopping, puts the rig back in its still pose: the drone at the gate.
  useEffect(() => {
    if (running) return;
    const r = refs.current;
    r.carriage?.setAttribute('transform', RIG.carriageShift(0));
    r.slider?.setAttribute('transform', RIG.sliderShift(0));
    const coil = RIG.coilAt(0, 0, settings.current.turns);
    r.coilBack?.setAttribute('d', coil.back);
    r.coilFront?.setAttribute('d', coil.front);
    r.wheel?.setAttribute('transform', `rotate(${f(wheelDegrees(settings.current.latencyMs))})`);
  }, [running, latencyMs, agility]);

  const reset = () => {
    setRunning(false);
    setDelaySetting('stereo');
    setAgility(DEFAULT_AGILITY);
  };
  const choose = (next: () => void) => {
    setRunning(false);
    next();
  };

  const plainReadout = `At the model speed limit of about ${speedKmh} km/h, the drone travels ${metres(blindM)} forward before detection and ${metres(swerveM)} forward during the swerve. There is no time to spare.`;
  const cameraWords = camera === 'event' ? 'Event camera' : camera === 'stereo' ? 'Stereo' : 'Manual delay';
  const restCoil = RIG.coilAt(0, 0, turns);

  const slot = (name: string): ReactNode => {
    switch (name) {
      case 'wall':
        return <g data-testid="wall">{staticRun(RIG.WALL_PARTS, slot)}</g>;
      case 'board-ends':
        return <Line d={RIG.BOARD_ENDS} tone="hi" />;
      case 'carriage-0':
        return (
          <g ref={(el) => { refs.current.carriage = el; }} transform={RIG.carriageShift(0)} data-testid="drone-carriage">
            {staticRun(LANE.carriage, slot)}
          </g>
        );
      case 'slider-0':
        return (
          <g ref={(el) => { refs.current.slider = el; }} transform={RIG.sliderShift(0)} data-testid="drone">
            {staticRun(LANE.slider, slot)}
          </g>
        );
      case 'coil-back-0':
        return <path ref={(el) => { refs.current.coilBack = el; }} className="iso-line" data-tone="lo" d={restCoil.back} />;
      case 'coil-front-0':
        return <path ref={(el) => { refs.current.coilFront = el; }} className="iso-line" data-tone="mid" d={restCoil.front} />;
      case 'wheel-0':
        return (
          <g transform={LANE.wheelMatrix} data-testid="timer-wheel">
            <g ref={(el) => { refs.current.wheel = el; }} transform={`rotate(${f(wheelDegrees(shownDelay))})`}>
              <Line d={LANE.wheelFace.slots} tone="faint" />
              <path className="iso-fill" d={LANE.wheelFace.dog} />
              <Line d={LANE.wheelFace.dog} tone="mid" />
              <Line d={LANE.wheelFace.pointer} tone="hi" />
              <path className="iso-fill" d={LANE.wheelFace.hub} />
              <Line d={LANE.wheelFace.hub} tone="lo" />
            </g>
          </g>
        );
      case 'props-0':
        return LANE.props.map((prop, k) => (
          <g key={k} transform={prop.matrix}>
            <g ref={(el) => { refs.current.props[k] = el; }} transform={`rotate(${k * 47 + 20})`}>
              <path className="iso-fill" d={prop.blade} />
              <Line d={prop.blade} tone="mid" />
              <path className="iso-fill" d={prop.hub} />
              <Line d={prop.hub} tone="lo" />
            </g>
          </g>
        ));
      case 'dial-0':
        return (
          <g transform={LANE.dialMatrix} data-testid="speedometer">
            <path className="iso-fill" d={FACE.face} />
            <path className="iso-top" d={FACE.face} />
            <Line d={FACE.rim} tone="lo" />
            <Line d={FACE.arc} tone="lo" />
            <Line d={FACE.minor} tone="lo" />
            <Line d={FACE.major} tone="mid" />
            <Line d={FACE.zero} tone="hi" />
            <g transform={`rotate(${f(NEEDLE_ZERO_DEG + needleDegrees(shownKmh))})`} data-testid="speed-needle">
              <Line d={RIG.NEEDLE} tone="hi" free />
            </g>
            <path className="iso-fill" d={RIG.NEEDLE_HUB} />
            <Line d={RIG.NEEDLE_HUB} tone="lo" />
          </g>
        );
      case 'delay-knob-0':
        return (
          <g transform={LANE.delayKnobMatrix}>
            <Line d={RIG.KNOB_HUB} tone="lo" />
            <g transform={`rotate(${f(delayKnobDegrees(shownDelay))})`}>
              <Line d={RIG.KNOB_POINTER} tone="hi" free="end" />
            </g>
          </g>
        );
      case 'agility-knob-0':
        return (
          <g transform={LANE.agilityKnobMatrix} data-testid="swerve-knob">
            <Line d={RIG.KNOB_HUB} tone="lo" />
            <g transform={`rotate(${f(agilityKnobDegrees(shownDetent))})`}>
              <Line d={RIG.KNOB_POINTER} tone="hi" free="end" />
            </g>
          </g>
        );
      case 'track-0':
        return (
          <g data-testid="gauge-riders">
            {/* The drawing carries no words; the keys under it name both riders (RIDER_KEYS). */}
            <g data-testid="latency-band" data-series="perception-latency" data-metres={blindM.toFixed(2)}>
              <Solid paths={riders.blind} tone="hi" lit />
            </g>
            <g data-testid="avoid-band" data-series="avoidance-maneuver" data-metres={swerveM.toFixed(2)}>
              <Solid paths={riders.swerve} tone="hi" dashed />
            </g>
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <InstrumentFigure
      figureId="perception-latency"
      className={className}
      kicker="Drone obstacle avoidance"
      heading="How much distance does a camera delay use?"
      controls={
        <>
          {interactive && (
            <>
              <PresetGroup<CameraId>
                label="Detection model"
                presets={CAMERA_PRESETS}
                value={camera}
                onChange={(id) => choose(() => setDelaySetting(id))}
                testId="camera"
              />
              <PresetGroup
                label="Sideways acceleration"
                presets={AGILITY_PRESETS}
                value={String(agility)}
                onChange={(id) => choose(() => setAgility(Number(id) as Agility))}
                testId="agility"
              />
              <FigureReplayButton
                type="button"
                data-brand-control-id="control:secondary-action"
                onClick={() => {
                  // Reduced motion keeps the still pose: the run never starts.
                  if (!running && typeof window.matchMedia === 'function' && asksForStillness()) return;
                  setRunning((value) => !value);
                }}
                data-testid="corridor-run"
                playing={running}
                stillText="The two bands show the full run."
              >
                {running ? 'Stop the run' : 'Fly the corridor'}
              </FigureReplayButton>
            </>
          )}
          <InstrumentReadout data-testid="latency-plain-readout" className="basis-full">
            {plainReadout}
          </InstrumentReadout>
        </>
      }
      adjust={interactive && (
        <>
          <ControlField className="w-full basis-full content-start sm:max-w-sm">
            <ControlLabel htmlFor="perception-latency" value={formatSeconds(latencyS)}>
              Set a fixed delay
            </ControlLabel>
            <input
              id="perception-latency"
              type="range"
              data-brand-control-id="control:input"
              min={0}
              max={INTERACTIVE_MAX_LATENCY_MS}
              step={1}
              value={Math.round(latencyMs)}
              onChange={(e) => choose(() => setDelaySetting(Number(e.target.value)))}
              aria-label="Set a fixed perception delay"
              aria-valuetext={formatSeconds(latencyS)}
              className={INSTRUMENT_SLIDER_CLASS}
            />
            <SliderEnds low="instant" high="a fifth of a second" />
          </ControlField>
          <InstrumentReset onClick={reset} />
        </>
      )}
      stage={
        <AnatomyStage
          viewWidth={RIG.WIDTH}
          keys={RIDER_KEYS}
          hint={running ? `Playing ${SLOW} times slower than model time` : undefined}
          readout={
            <>
              {cameraWords} · {formatSeconds(latencyS)} · model limit <span data-testid="speedometer-reading">{`about ${speedKmh} km/h`}</span>
            </>
          }
          status="Calculated at 8 m detection range"
          data-testid="perception-latency-stage"
        >
          <IsoFigure
            width={RIG.WIDTH}
            height={RIG.HEIGHT}
            label={`Model corridor at about ${speedKmh} kilometers an hour. The solid and dashed bands divide the 8 meters of forward travel.`}
            describedBy={descriptionId}
          >
            {staticRun(RIG.PARTS, slot)}
          </IsoFigure>
        </AnatomyStage>
      }
      caption="Each run sets the speed so the swerve ends just as the drone reaches the obstacle. An actual flight needs a margin."
      method={
        <>
          <p>
            The model keeps forward speed constant. Maximum speed = range / (latency + 2 sqrt(r / u)), with an
            8 m detection range, sideways displacement r = {OBSTACLE_RADIUS_M} m, and sideways acceleration u.
            The two bands measure distance along the rail. The drawing enlarges sideways movement for visibility.
          </p>
          <p data-testid="reference-latencies">
            Stereo uses the paper’s 70 ms case. For the event camera, the object must move far enough in the image
            to trigger a report. Each acceleration selects its own 8 m row in Table I. The figure recovers the
            delay from the published speed and rounds the delay to the nearest millisecond for display.
            Setting a delay by hand keeps it fixed when acceleration changes.
          </p>
          <ul className="m-0! grid list-none gap-0.5 p-0!">
            <Reading label="Lost to latency, before control acts" testId="latency-readout" value={formatSeconds(latencyS)} />
            <Reading label="Avoidance maneuver" testId="avoid-readout" value={formatSeconds(tAvoid)} />
            <Reading label="Time to contact" testId="ttc-readout" value={formatSeconds(ttc)} />
            <Reading label="Model speed limit" testId="max-speed-readout" value={formatSpeed(speed)} />
          </ul>
          <ChartDescription
            id={descriptionId}
            form="state"
            open
            summary="Current sense-and-avoid budget"
            description={`At ${formatSeconds(latencyS)} of perception latency and ${agility} m/s² sideways acceleration, the model speed limit is ${formatSpeed(speed)}. The delay and the ${formatSeconds(tAvoid)} swerve use all ${formatSeconds(ttc)} available, with no time to spare.`}
            states={[
              { label: 'latency', value: formatSeconds(latencyS) },
              { label: 'agility', value: `${agility} m/s²` },
              { label: 'max speed', value: formatSpeed(speed) },
              { label: 'time to contact', value: formatSeconds(ttc) },
              { label: 'avoidance', value: formatSeconds(tAvoid) },
            ]}
          />
        </>
      }
      source="Falanga, Kim and Scaramuzza (2019), Table I, 8 m rows."
    />
  );
}

function Reading({ label, value, testId }: { label: string; value: string; testId: string }) {
  return (
    <li>
      {label}: <span data-testid={testId} className="text-text">{value}</span>
    </li>
  );
}
