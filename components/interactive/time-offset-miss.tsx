'use client';

import { FigureReplayButton } from '@/components/motion/figure-replay-button';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import {
  INSTRUMENT_SLIDER_CLASS,
  InstrumentFigure,
  SliderRow,
} from '@/components/ui/instrument';
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { Dots, IsoFigure, Line, Solid, Wire } from '@/components/iso/react/draw';
import { asksForStillness } from '@/components/iso/react/live';
import { HEIGHT, PARTS, PHONE_FIT, TRAVEL, WIDTH, beamTo, slideTo, type Group, type Part } from '@/components/iso/figures/time-offset-bench';

/**
 * TimeOffsetMiss: why time calibration matters, drawn as a tracking bench.
 *
 * A gripper rides a belt-driven rail over a ruler. A camera on a boom above
 * it tracks the gripper with a fine beam that lands where the camera's
 * latest photo shows the gripper. The photo is 55 milliseconds late (the
 * camera delay Realtime-VLA V2 measured on its RealSense D435 and Airbot
 * Play rig). During a straight pass the separation is speed times delay.
 * At a reversal the old and current positions can coincide.
 *
 * The one control is the gripper's speed. The bench stands still with the
 * gripper mid-stroke and the spot at the steady gap; "Run the bench" sweeps
 * the gripper along the rail, slowed down for the eye, with the spot
 * following the gripper's position 55 milliseconds earlier, until "Stop the
 * bench" puts it back in the still pose. Reduced motion keeps the still
 * pose. The palm is the one lit part.
 */

/** Camera delay in seconds: Realtime-VLA V2, t_camera on the DOS W1 rig. */
export const CAMERA_DELAY_S = 0.055;
export const SPEED_MAX_CM_S = 100;
export const DEFAULT_SPEED_CM_S = 50;

/** Separation during a straight pass at constant speed, in millimetres. */
export const gapMm = (speedCmS: number) => speedCmS * 10 * CAMERA_DELAY_S;

/** "27.5": millimetres to one decimal, dropping a trailing ".0". */
export const formatMm = (mm: number) => (Math.round(mm * 10) / 10).toString();

/** The bench runs this many times slower than real time, so the eye can follow it. */
export const SLOW = 12;
/** Where the gripper stands while the bench is still, in mm from the ruler's middle. */
export const REST_X = 40;

/**
 * Fold the distance travelled along the rail back at each end. Before the
 * first speed change the hand starts at REST_X and moves right.
 */
export function handAt(t: number, speedMmS: number, distanceAtStart = 0): number {
  const span = 2 * TRAVEL;
  const distance = REST_X + TRAVEL + distanceAtStart + t * Math.max(0, speedMmS);
  const phase = ((distance % (2 * span)) + 2 * span) % (2 * span);
  return phase < span ? -TRAVEL + phase : TRAVEL - (phase - span);
}

/** Retain speed changes until the delayed camera has seen them. */
export function startCameraRun(initialSpeedMmS: number) {
  let time = 0;
  const segments = [{ start: 0, distance: 0, speed: initialSpeedMmS }];
  return (elapsed: number, speedMmS: number) => {
    let current = segments[segments.length - 1];
    if (speedMmS !== current.speed) {
      const distance = current.distance + (time - current.start) * current.speed;
      current = { start: time, distance, speed: speedMmS };
      segments.push(current);
    }
    time += elapsed;
    const exposureTime = time - CAMERA_DELAY_S;
    while (segments.length > 1 && segments[1].start <= exposureTime) segments.shift();
    const captured = segments[0];
    return {
      hand: handAt(time - current.start, current.speed, current.distance),
      photo: handAt(exposureTime - captured.start, captured.speed, captured.distance),
    };
  };
}

function describe(speed: number): string {
  if (speed === 0) {
    return 'At a steady speed of 0, the gripper stays in the same place during the 55 ms camera delay and the gap is 0 mm.';
  }
  return `At a steady speed of ${speed} cm a second in one direction, a 55 ms camera delay puts the photographed hand ${formatMm(gapMm(speed))} mm behind its current position. After a reversal the two positions can briefly match.`;
}

const SAMPLE_SPEEDS = [0, 10, 25, 50, 100] as const;

const readoutText = (speed: number, gap: number) =>
  speed === 0 ? 'Standing still: no gap' : `${speed} cm a second · photo ${formatMm(gap)} mm behind`;

function PartView({ part }: { part: Part }) {
  if (part.kind === 'solid') return <Solid paths={part.paths} tone={part.tone} lit={part.lit} halo={part.halo} crease={part.crease} />;
  if (part.kind === 'line') return <Line d={part.d} tone={part.tone} free={part.free} />;
  if (part.kind === 'dots') return <Dots points={part.points} size={part.size} tone={part.tone} />;
  if (part.kind === 'wire') return <Wire from={part.from} to={part.to} via={part.via} tone={part.tone} />;
  return null;
}

/** Consecutive parts of one group, so each moving group is one <g>. */
const RUNS: Array<{ group: Group; parts: Part[] }> = [];
for (const part of PARTS) {
  const last = RUNS[RUNS.length - 1];
  if (last && last.group === part.group) last.parts.push(part);
  else RUNS.push({ group: part.group, parts: [part] });
}

export function TimeOffsetMiss({ className }: { className?: string }) {
  const uid = useId();
  const descriptionId = `${uid}-description`;
  const sliderId = `${uid}-speed`;
  const citationFor = useCitationLookup();
  const delaySource = citationFor('realtime-vla-v2-2026');
  const [speed, setSpeed] = useState(DEFAULT_SPEED_CM_S);
  const [runStartSpeed, setRunStartSpeed] = useState<number | null>(null);
  const running = runStartSpeed !== null;
  /** Bumped on every stop, so the drawing the loop moved is drawn afresh in the still pose. */
  const [stops, setStops] = useState(0);
  const gap = gapMm(speed);

  const handRef = useRef<SVGGElement>(null);
  const pointerRef = useRef<SVGGElement>(null);
  const spotRef = useRef<SVGGElement>(null);
  const beamRef = useRef<SVGPathElement>(null);
  const speedRef = useRef(speed);
  useLayoutEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  // The still pose: the gripper mid-stroke, the spot at the steady gap behind it.
  const stillSpeed = runStartSpeed ?? speed;
  const stillSpot = REST_X - gapMm(stillSpeed);

  useEffect(() => {
    if (runStartSpeed === null || asksForStillness()) return;
    let frame = 0;
    let last = performance.now();
    const advance = startCameraRun(runStartSpeed * 10);
    const readout = handRef.current?.closest('[data-anatomy-stage]')?.querySelector<HTMLElement>('[data-readout]');
    const tick = (now: number) => {
      const elapsed = Math.max(0, Math.min(now - last, 64)) / 1000 / SLOW;
      const { hand, photo } = advance(elapsed, speedRef.current * 10);
      last = now;
      handRef.current?.setAttribute('transform', slideTo(hand));
      pointerRef.current?.setAttribute('transform', slideTo(hand));
      spotRef.current?.setAttribute('transform', slideTo(photo));
      beamRef.current?.setAttribute('d', beamTo(photo));
      if (readout) {
        const text = `${speedRef.current} cm a second · positions ${formatMm(Math.abs(hand - photo))} mm apart`;
        if (readout.textContent !== text) readout.textContent = text;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [runStartSpeed]);

  // Stopping, or a new speed while still, returns the bench to the still pose.
  useEffect(() => {
    if (running) return;
    const readout = handRef.current?.closest('[data-anatomy-stage]')?.querySelector<HTMLElement>('[data-readout]');
    if (readout) readout.textContent = readoutText(speed, gap);
  }, [running, speed, gap]);

  const groupTransform = (group: Group) =>
    group === 'hand' || group === 'pointer' ? slideTo(REST_X) : group === 'spot' ? slideTo(stillSpot) : undefined;

  return (
      <InstrumentFigure
        figureId="time-offset-miss"
        className={className}
        kicker="Time calibration"
        heading="Where was the hand when the camera saw it?"
        controls={
          <>
            <noscript data-figure-still="" className="font-sans text-sm">
              This still shows 50 cm a second. Open “How this was made” for the gaps at other speeds.
            </noscript>
            <SliderRow
              htmlFor={sliderId}
              label="Hand speed"
              value={
                <span data-testid="time-offset-speed">
                  <span className="inline-block min-w-[3ch] text-right">{speed}</span> cm a second
                </span>
              }
            >
              <input
                id={sliderId}
                type="range"
                data-brand-control-id="control:input"
                min={0}
                max={SPEED_MAX_CM_S}
                step={5}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                aria-label={`Hand speed, in centimeters a second, currently ${speed}`}
                aria-valuetext={`${speed} centimeters a second. At this steady speed in one direction, the positions are ${formatMm(gap)} millimeters apart.`}
                className={INSTRUMENT_SLIDER_CLASS}
              />
            </SliderRow>
            <FigureReplayButton
              type="button"
              data-brand-control-id="control:secondary-action"
              onClick={() => {
                if (running) setStops((n) => n + 1);
                setRunStartSpeed(running ? null : speed);
              }}
              data-testid="time-offset-run"
              playing={running}
              stillText="Change the speed to compare the two positions on a straight pass."
            >
              {running ? 'Stop' : 'Play the run'}
            </FigureReplayButton>
          </>
        }
        stage={
          <AnatomyStage
            viewWidth={WIDTH}
            hint={running ? 'Running, slowed for the eye' : 'Compare where the camera saw the hand with where it is now'}
            readout={readoutText(stillSpeed, gapMm(stillSpeed))}
            status="Illustrative bench; measured camera delay"
            data-testid="time-offset-stage-frame"
          >
            <IsoFigure
              width={WIDTH}
              height={HEIGHT}
              fit={PHONE_FIT}
              label={running ? 'A gripper on a rail over a ruler with a spot showing its position 55 milliseconds earlier' : `A gripper on a rail over a ruler at ${speed} centimeters a second, the photographed position ${formatMm(gap)} millimeters behind its pointer on a straight pass`}
              describedBy={descriptionId}
            >
              {RUNS.map((run, index) => {
                const body = run.parts.map((part, k) =>
                  part.kind === 'beam' ? (
                    <path key={k} ref={beamRef} className="iso-line" data-tone="mid" d={beamTo(stillSpot)} data-testid="time-offset-beam" />
                  ) : (
                    <PartView key={k} part={part} />
                  ),
                );
                if (run.group === 'static') return <g key={`${index}-${stops}`}>{body}</g>;
                return (
                  <g
                    key={`${index}-${stops}`}
                    ref={run.group === 'hand' ? handRef : run.group === 'pointer' ? pointerRef : spotRef}
                    transform={groupTransform(run.group)}
                    data-testid={`time-offset-${run.group}`}
                  >
                    {body}
                  </g>
                );
              })}
            </IsoFigure>
          </AnatomyStage>
        }
        caption="The gap grows with speed on a straight pass and can briefly close after a turn."
        method={
          <>
            <div>
              The hand marks the frame timestamp. The spot marks the exposure, about 55 milliseconds earlier on the measured RealSense D435 rig.
              The model runs twelve times slower and reverses direction instantly at the ends of the rail.
              Half a delay after a turn, the hand is back where the camera last saw it.
            </div>
            <ChartDescription
              id={descriptionId}
              form="table"
              open
              summary="Gap on a straight pass"
              description={describe(speed)}
              rowHeader="hand speed (cm a second)"
              columns={[{ header: 'gap (mm)', numeric: true }]}
              rows={[...new Set([...SAMPLE_SPEEDS, speed])]
                .sort((a, b) => a - b)
                .map((s) => ({ label: String(s), values: [formatMm(gapMm(s))] }))}
            />
          </>
        }
        source={
          <span data-testid="time-offset-source">
            Camera delay:{' '}
            {delaySource ? (
              <a data-brand-control-id="control:link-focus" href={delaySource.url} target="_blank" rel="noopener" className="underline-offset-2">
                {delaySource.label}
              </a>
            ) : (
              'Realtime-VLA V2'
            )}
            .
          </span>
        }
      />
  );
}
