'use client';

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  INSTRUMENT_SECONDARY_CONTROL_CLASS,
  INSTRUMENT_SLIDER_CLASS,
  InstrumentFigure,
  SliderRow,
} from '@/components/ui/instrument';
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { Dots, IsoFigure, Line, Solid } from '@/components/iso/react/draw';
import { usePrefersReducedMotion } from '@/components/motion/use-reduced-motion';
import {
  HAND_POSTS,
  HEIGHT,
  PARTS,
  S0_HAND,
  S0_HZ,
  S1_HAND,
  S1_HZ,
  SPAN_MS,
  STEPS_PER_TARGET,
  WIDTH,
  movingAt,
  readingAt,
  s0HandDegrees,
  s1HandDegrees,
  type Part,
} from '@/components/iso/figures/helix-clockwork';

/**
 * HelixClockwork: the rate hierarchy inside Figure's Helix 02, for the
 * competing-theses module, drawn as a two-rate clockwork
 * (components/iso/figures/helix-clockwork.ts).
 *
 * S1 sets full-body joint targets 200 times a second and S0, the
 * whole-body controller, acts 1,000 times a second, so the controller takes
 * five steps for every target. In the clockwork the escape wheel (S0)
 * advances one tooth per control step; four pins on its arbor trip a lever
 * every fifth step, and the lever jumps the star wheel (S1) one point. The
 * S0 hand ticks five times for each jump of the S1 hand, the one lit part.
 *
 * The still pose is 7 milliseconds in. "Run the clock" plays the 20
 * milliseconds slowed down; the slider sets the moment by hand. Reduced
 * motion advances to the next joint target without interpolating.
 */

/** How much slower than real time the run plays: 1 millisecond takes this many seconds' worth of milliseconds. */
export const SLOWDOWN = 450;
export const STILL_MS = 7;

/** The readout: words, not symbols. */
export function readoutFor(ms: number) {
  const { steps, targets } = readingAt(ms);
  // Whole milliseconds elapsed, so the time and the step count always agree.
  const whole = Math.floor(ms + 1e-9);
  return `${whole} milliseconds · ${steps} control ${steps === 1 ? 'step' : 'steps'} · ${targets} new joint ${targets === 1 ? 'target' : 'targets'}`;
}

function PartView({ part }: { part: Exclude<Part, { kind: 'slot' }> }): ReactNode {
  if (part.kind === 'solid') {
    return <Solid paths={part.paths} tone={part.tone} lit={part.lit} crease={part.crease} inner={part.inner ? <Line d={part.inner} tone="faint" /> : undefined} />;
  }
  if (part.kind === 'line') return <Line d={part.d} tone={part.tone} free={part.free} />;
  if (part.kind === 'dots') return <Dots points={part.points} size={part.size} tone={part.tone} />;
  const rule = part.evenodd ? 'evenodd' : undefined;
  if (part.fill === 'paper') return <path className="iso-fill" fillRule={rule} d={part.d} />;
  return (
    <g>
      <path className="iso-fill" fillRule={rule} d={part.d} />
      {part.fill === 'top' ? <path className="iso-top" fillRule={rule} d={part.d} /> : <path className="iso-shade" data-shade={part.fill} fillRule={rule} d={part.d} />}
    </g>
  );
}

const r2 = (value: number) => Number(value.toFixed(2));

function Hand({ hand, degrees, lit, testId }: { hand: typeof S0_HAND; degrees: number; lit: boolean; testId: string }) {
  return (
    <g transform={hand.matrix} data-testid={testId} data-degrees={r2(degrees)}>
      <g transform={`rotate(${r2(degrees)})`}>
        <path d={hand.d} fill={lit ? 'var(--anatomy-lit)' : 'var(--anatomy-hi)'} />
        <Line d={hand.d} tone={lit ? 'lit' : 'hi'} />
      </g>
      <path className="iso-fill" d={hand.hub} />
      <Line d={hand.hub} tone="mid" />
    </g>
  );
}

export function HelixClockwork({ className }: { className?: string }) {
  const sliderId = useId();
  const drawingId = `${useId()}-drawing`;
  const reduced = usePrefersReducedMotion();
  const [ms, setMs] = useState(STILL_MS);
  const [running, setRunning] = useState(false);
  /** Where a run starts: set by the run button when it starts one, so the effect reads it once. */
  const runFrom = useRef(0);
  const moving = useMemo(() => movingAt(ms), [ms]);
  const reading = readingAt(ms);

  // "Run the clock": the 20 milliseconds, slowed down, from where the clock stands (or from zero at the end).
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    const from = runFrom.current;
    const start = performance.now();
    const tick = (now: number) => {
      if (reduced) {
        setRunning(false);
        return;
      }
      const next = Math.min(SPAN_MS, from + (now - start) / SLOWDOWN);
      setMs(next);
      if (next < SPAN_MS) frame = requestAnimationFrame(tick);
      else setRunning(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, reduced]);

  const elapsed = Math.floor(ms + 1e-9);
  const valueText = `${elapsed} milliseconds: ${reading.steps} control steps and ${reading.targets} new joint ${reading.targets === 1 ? 'target' : 'targets'}`;

  return (
    <InstrumentFigure
      figureId="helix-clockwork"
      className={className}
      kicker="Hierarchical control"
      heading="What happens between joint targets in Helix 02?"
      controls={
        <>
          <SliderRow
            htmlFor={sliderId}
            label="Time on the clock"
            value={<span data-testid="clockwork-time">{elapsed} milliseconds</span>}
          >
            <input
              id={sliderId}
              type="range"
              data-brand-control-id="control:input"
              min={0}
              max={SPAN_MS}
              step={1}
              value={elapsed}
              onChange={(e) => {
                setRunning(false);
                setMs(Number(e.target.value));
              }}
              aria-valuetext={valueText}
              className={INSTRUMENT_SLIDER_CLASS}
            />
          </SliderRow>
          <button
            type="button"
            data-brand-control-id="control:secondary-action"
            onClick={() => {
              if (running) {
                setRunning(false);
                return;
              }
              if (reduced) {
                setMs(ms >= SPAN_MS ? 0 : (reading.targets + 1) * 1000 / S1_HZ);
              } else {
                runFrom.current = ms >= SPAN_MS ? 0 : ms;
                setRunning(true);
              }
            }}
            data-testid="clockwork-run"
            className={INSTRUMENT_SECONDARY_CONTROL_CLASS}
          >
            {running ? 'Stop the clock' : !reduced ? 'Run the clock' : ms >= SPAN_MS ? 'Back to zero' : 'Next joint target'}
          </button>
        </>
      }
      stage={
        <AnatomyStage
          viewWidth={WIDTH}
          hint={running
            ? 'Count the dark hand’s ticks between jumps of the blue hand.'
            : 'Compare 9 and 10 milliseconds. Which hand moves on both ticks?'}
          readout={readoutFor(ms)}
          status={reduced ? 'Schematic' : `Schematic, ${SLOWDOWN} times slower`}
          data-testid="clockwork-stage-frame"
        >
          <p className="pb-3 font-sans text-base leading-normal text-text" data-testid="clockwork-rate-comparison">
            The dark hand counts whole-body control steps ({S0_HZ.toLocaleString('en-US')} per second).
            The blue hand counts new joint targets ({S1_HZ} per second).
          </p>
          <div data-testid="clockwork-drawing" data-ms={r2(ms)} data-steps={reading.steps} data-targets={reading.targets}>
            <IsoFigure
              width={WIDTH}
              height={HEIGHT}
              label="Clockwork comparing joint target and control rates"
              description={`A clock movement with two hands. The escape wheel's hand ticks once per control step, 1,000 times a second; every fifth tick a lever jumps the star wheel's hand, the joint target, 200 times a second. At ${elapsed} milliseconds: ${reading.steps} control steps, ${reading.targets} new joint ${reading.targets === 1 ? 'target' : 'targets'}.`}
              describedBy={drawingId}
            >
              {PARTS.map((part, index) => {
                if (part.kind !== 'slot') return <PartView key={index} part={part} />;
                if (part.slot === 's0-hand') {
                  return (
                    <g key="s0-hand">
                      <PartView part={HAND_POSTS[0] as Exclude<Part, { kind: 'slot' }>} />
                      <Hand hand={S0_HAND} degrees={s0HandDegrees(ms)} lit={false} testId="clockwork-s0-hand" />
                    </g>
                  );
                }
                if (part.slot === 's1-hand') {
                  return (
                    <g key="s1-hand">
                      <PartView part={HAND_POSTS[1] as Exclude<Part, { kind: 'slot' }>} />
                      <Hand hand={S1_HAND} degrees={s1HandDegrees(ms)} lit testId="clockwork-s1-hand" />
                    </g>
                  );
                }
                return (
                  <g key={part.slot} data-part={part.slot}>
                    {(moving[part.slot] ?? []).map((child, n) => (child.kind === 'slot' ? null : <PartView key={n} part={child} />))}
                  </g>
                );
              })}
            </IsoFigure>
          </div>
        </AnatomyStage>
      }
      caption={`A target tells a joint where to move. The controller adjusts balance and contact ${STEPS_PER_TARGET} times before the next target arrives.`}
      method={
        <>
          <p>
            Figure describes three learned layers: S2 sequences behaviors, S1 sets joint targets at {S1_HZ} Hz and S0
            controls the whole body at 1 kHz. Figure gives no rate for S2, so it is not drawn.
          </p>
          <p id={drawingId}>
            The drawing is a clock movement doing the same counting. The escape wheel ticks once per control step,
            and every fifth tick jumps the lit hand to a new joint target.
          </p>
        </>
      }
      source="Rates from Figure's Helix 02 announcement (January 2026)."
    />
  );
}
