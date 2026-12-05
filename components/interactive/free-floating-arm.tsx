'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  INSTRUMENT_SECONDARY_CONTROL_CLASS,
  INSTRUMENT_SLIDER_CLASS,
  InstrumentFigure,
  InstrumentReset,
  PresetGroup,
  SliderRow,
  type Preset,
} from '@/components/ui/instrument';
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { PartView } from '@/components/iso/part-view';
import { IsoFigure, Line } from '@/components/iso/react/draw';
import { asksForStillness, useInView } from '@/components/iso/react/live';
import {
  GRAPPLE_ON_SCREEN,
  HEIGHT,
  PARTS,
  PHONE_FIT,
  SWING_DEGREES,
  WIDTH,
  bodyOf,
  handOnScreen,
  resultOf,
  rigParts,
  type BodyId,
} from '@/components/iso/figures/air-bearing-table';

/**
 * FreeFloatingArm: why an arm on a floating spacecraft does not put its hand
 * where a ground-based arm would, drawn as a laboratory air-bearing table
 * (components/iso/figures/air-bearing-table.ts).
 *
 * The post marks where the clamped arm reaches after a 90-degree swing.
 * Changing the body preserves the shoulder setting so the hand's distance
 * from this same post can be compared across all three bodies.
 */

export const BODIES: readonly Preset<BodyId>[] = [
  { id: 'lab', label: 'Light body, 6.3 kg' },
  { id: 'ballast', label: `Heavier body, ${Math.round(bodyOf('ballast').mass!)} kg` },
  { id: 'clamped', label: 'Bolted to the table' },
];

const whole = (value: number) => Math.round(Math.abs(value));
export function readoutFor(id: BodyId, s: number): string {
  const { turn, miss } = resultOf(id, s);
  const degrees = whole(turn);
  const body = degrees ? `Body turned ${degrees} degrees the other way` : 'Body turn 0 degrees';
  const cm = miss * 100;
  if (cm === 0) return `${body} · hand on the post`;
  const distance = cm < 1 ? 'under 1 cm' : `${Math.round(cm)} cm`;
  return `${body} · hand ${distance} from the post`;
}
export function valueTextFor(id: BodyId, s: number): string {
  const swing = Math.round(SWING_DEGREES * s);
  return `Shoulder swung ${swing} degrees. ${readoutFor(id, s)}.`;
}

/** A full swing takes this long, a short step a little over a quarter of a second; each eases in and out. */
const SWING_S = 1.9;
const STEP_S = 0.25;
const calm = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && asksForStillness();
const ease = (u: number) => {
  const t = Math.min(Math.max(u, 0), 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

interface Live {
  s: number;
  from: number;
  target: number;
  /** Seconds into the current move, and its length. */
  t: number;
  length: number;
}

/** Start a move from where the arm is now. */
function aim(st: Live, next: number) {
  st.from = st.s;
  st.target = next;
  st.t = 0;
  st.length = STEP_S + (SWING_S - STEP_S) * Math.abs(next - st.s);
}

export function FreeFloatingArm({ className }: { className?: string }) {
  const sliderId = useId();
  const drawingId = `${useId()}-drawing`;
  const stageRef = useRef<HTMLDivElement>(null);
  const [body, setBody] = useState<BodyId>('lab');
  /** The swing as drawn (0 folded, 1 reached) and where it is heading. */
  const [s, setS] = useState(1);
  const [target, setTargetState] = useState(1);
  const live = useRef<Live>({ s: 1, from: 1, target: 1, t: 0, length: 0 });
  const frame = useRef(0);
  const visible = useInView(stageRef);

  const tick = useCallback(function step(now: number, last: number) {
    const st = live.current;
    // Real time, so a slow device still finishes a swing on time; a long gap (a hidden tab) is cut short.
    const dt = Math.min((now - last) / 1000, 0.12);
    const still = calm();
    if (st.s !== st.target) {
      st.t += dt;
      const share = still || st.length <= 0 ? 1 : st.t / st.length;
      st.s = share >= 1 ? st.target : st.from + (st.target - st.from) * ease(share);
    }
    setS(st.s);
    const moving = st.s !== st.target;
    frame.current = moving && !still ? requestAnimationFrame((t) => step(t, now)) : 0;
  }, []);

  const kick = useCallback(() => {
    if (frame.current) return;
    const start = performance.now();
    frame.current = requestAnimationFrame((t) => tick(t, start));
  }, [tick]);

  useEffect(() => {
    if (visible) kick();
    else {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    }
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [visible, kick]);

  /** With reduced motion the shoulder goes straight to the selected angle. */
  const jump = (next: number) => {
    const st = live.current;
    st.s = next;
    st.from = next;
    st.target = next;
    setTargetState(next);
    setS(next);
  };

  const sendTo = (next: number) => {
    const st = live.current;
    if (calm()) {
      jump(next);
      return;
    }
    aim(st, next);
    setTargetState(next);
    kick();
  };

  const reset = () => {
    setBody('lab');
    sendTo(1);
  };

  const shown = resultOf(body, s);
  const swung = Math.round(SWING_DEGREES * target);
  const reached = target > 0.5;
  const parts = rigParts(body, s);
  const hand = handOnScreen(body, s);
  const sources = {
    lab: 'https://ntrs.nasa.gov/citations/19900020580',
    paper: 'https://doi.org/10.1109/70.34766',
    ets: 'https://astro.mech.tohoku.ac.jp/~yoshida/ETS-VII/Yoshida.pdf',
  };

  return (
    <InstrumentFigure
      figureId="free-floating-arm"
      className={className}
      kicker="Free-floating arm"
      heading="With nothing to push on, the arm turns the spacecraft"
      controls={
        <div className="flex flex-wrap items-end gap-x-6 gap-y-1">
          <PresetGroup label="The body" presets={BODIES} value={body} onChange={setBody} testId="floating-body" />
          <button
            type="button"
            data-brand-control-id="control:secondary-action"
            data-pagefind-ignore
            data-testid="floating-swing"
            onClick={() => sendTo(reached ? 0 : 1)}
            className={INSTRUMENT_SECONDARY_CONTROL_CLASS}
          >
            {reached ? 'Swing it back' : 'Swing the arm'}
          </button>
        </div>
      }
      adjust={
        <div className="grid gap-3">
          <SliderRow htmlFor={sliderId} label="Shoulder swing" value={<span data-testid="floating-swing-value">{Math.round(SWING_DEGREES * s)} degrees</span>}>
            <input
              id={sliderId}
              type="range"
              data-brand-control-id="control:input"
              min={0}
              max={SWING_DEGREES}
              step={1}
              value={swung}
              onChange={(event) => sendTo(Number(event.target.value) / SWING_DEGREES)}
              aria-valuetext={valueTextFor(body, target)}
              className={INSTRUMENT_SLIDER_CLASS}
            />
          </SliderRow>
          <InstrumentReset onClick={reset} />
        </div>
      }
      stage={
        <AnatomyStage
          viewWidth={WIDTH}
          hint="The dashed line runs from the blue hand to the fixed post."
          readout={readoutFor(body, s)}
          status="1989 lab model with illustrative ballast"
          data-testid="floating-stage-frame"
        >
          <div
            ref={stageRef}
            data-testid="floating-drawing"
            data-body={body}
            data-swing={Math.round(SWING_DEGREES * s)}
            data-turn={shown.turn.toFixed(1)}
            data-miss={(shown.miss * 100).toFixed(1)}
          >
            <IsoFigure
              width={WIDTH}
              height={HEIGHT}
              fit={PHONE_FIT}
              describedBy={drawingId}
              label={`A robot body ${body === 'clamped' ? 'clamped to' : 'floating on three air pads over'} a granite air-bearing table. ${valueTextFor(body, s)}`}
            >
              {PARTS.map((part, index) => {
                if (part.kind !== 'slot') return <PartView key={index} part={part} />;
                return (
                  <g key="rig" data-part="rig">
                    {parts.map((child, n) => (
                      <PartView key={n} part={child} />
                    ))}
                  </g>
                );
              })}
              {shown.miss >= 0.01 && (
                <Line d={`M${hand.join(',')}L${GRAPPLE_ON_SCREEN.join(',')}`} tone="hi" dashed />
              )}
            </IsoFigure>
          </div>
        </AnatomyStage>
      }
      caption="At 90 degrees the bolted arm reaches the post. A floating body turns the other way as the arm swings, leaving a gap."
      method={
        <>
          <p id={drawingId}>
            The drawing is a laboratory air-bearing table. Three air pads let the body slide and turn in the plane
            of the table. The post sits where the bolted arm ends its 90-degree swing. Each reading measures from
            the hand to that same post. The model uses the masses and inertia from Umetani and Yoshida&apos;s 1989
            experiment and conserves momentum when the body floats.
          </p>
          <p>
            Sources:{' '}
            <a data-brand-control-id="control:link-focus" href={sources.lab} target="_blank" rel="noopener" className="underline-offset-2">
              Umetani and Yoshida, test model on air bearings (1989)
            </a>
            ;{' '}
            <a data-brand-control-id="control:link-focus" href={sources.paper} target="_blank" rel="noopener" className="underline-offset-2">
              Umetani and Yoshida, generalized Jacobian (1989)
            </a>
            ;{' '}
            <a data-brand-control-id="control:link-focus" href={sources.ets} target="_blank" rel="noopener" className="underline-offset-2">
              Yoshida, ETS-VII identified inertia
            </a>
            .
          </p>
        </>
      }
      source="Umetani and Yoshida (1989); Yoshida, ETS-VII flight experiments."
    />
  );
}
