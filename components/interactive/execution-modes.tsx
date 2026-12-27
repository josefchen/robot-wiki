'use client';

import { FigureReplayButton } from '@/components/motion/figure-replay-button';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { useHydrated } from '@/components/ui/use-hydrated';
import { ChartDescription } from '@/components/ui/chart-description';
import {
  ControlField,
  ControlLabel,
  INSTRUMENT_SLIDER_CLASS,
  InstrumentFigure,
  InstrumentReset,
  PresetGroup,
  SliderEnds,
} from '@/components/ui/instrument';
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { LiveReadoutText } from '@/components/iso/readout-text';
import { Dots, IsoFigure, Line } from '@/components/iso/react/draw';
import { asksForStillness } from '@/components/iso/react/live';
import { LiveSolid, writeSolid } from '@/components/iso/live-solid';
import { PartView } from '@/components/iso/part-view';
import {
  BASE_PARTS,
  GATE_PARTS,
  HEIGHT as TRACK_HEIGHT,
  LANES,
  LANE_PARTS,
  NEAR_PARTS,
  WIDTH as TRACK_WIDTH,
  X_START,
  bobPaths,
  dragPath,
  faceMarks,
  knobPointer,
  overPath,
  peakStep,
  rodPath,
  spokePath,
  stepAt,
  swingOf,
  trolleyAt,
  trolleyX,
  type Part,
} from '@/components/iso/figures/handoff-track';
import {
  JERK_LIMIT,
  MAX_DELAY_MS,
  MIN_DELAY_MS,
  TICK_MS,
  TRACE_TICKS,
  executedTrace,
  describeExecution,
  replyTick,
  HANDOFF_TICK,
  pauseTicks,
  type ExecutionMode,
} from '@/lib/execution-modes';

/**
 * ExecutionModes: what the arm does when a new plan arrives while it is
 * still moving, drawn as a three-lane test track (components/iso/figures/
 * handoff-track.ts). Three trolleys run the same plan side by side; at the
 * gate the new plan arrives late and each lane hands it over its own way:
 * pause (synchronous: stop, wait, restart), lurch (naive switch: jump to
 * the new speed at once) and blend (ease over five ticks). The blend is a
 * stand-in for real-time chunking, and the caption says how that differs. A pendulum gauge on each trolley swings
 * with the speed step of each tick, and its drag pointer keeps the largest
 * step against the 0.30 limit marks. The still pose is the end of the run;
 * "Run the track" plays it ten times slower than the robot. The figure
 * opens on a 0.2 second thinking delay, where the lurch is plain; the
 * presets step down to 0.1 second and none, where all three lanes match.
 *
 * "Adjust more" holds the free delay slider, the per-tick velocity-step
 * readouts and Reset. "How this was made" holds the assumptions: these
 * are deterministic teaching traces, not measured robot data or an RTC
 * solver; velocity units, offsets, ramps and the five-tick linear blend
 * are internal assumptions, and the 0.30 delta-v threshold is a
 * discontinuity proxy, not physical jerk (lib/execution-modes.ts).
 */

/**
 * `label` is the technical mode name the accessible names keep; `plain`
 * is the lane title a first-time reader sees.
 */
const MODE_META: Record<ExecutionMode, { label: string; plain: string }> = {
  synchronous: { label: 'synchronous', plain: 'Pause: stop and wait' },
  naive: { label: 'naive switch', plain: 'Lurch: switch at once' },
  rtc: { label: 'five-tick blend', plain: 'Blend over five ticks' },
};

const MODE_ORDER: ExecutionMode[] = ['synchronous', 'naive', 'rtc'];

type DelayPreset = 'none' | 'short' | 'long';
const DELAY_PRESETS: ReadonlyArray<{ id: DelayPreset; label: string; ms: number }> = [
  { id: 'none', label: 'None', ms: 0 },
  { id: 'short', label: '0.1 second', ms: 100 },
  { id: 'long', label: '0.2 second', ms: 200 },
];
const DEFAULT_DELAY_MS = 200;

/** The track runs this many control ticks a second: ten times slower than the robot's 20 ms ticks. */
export const TICKS_PER_SECOND = 5;
/** How long the finished run holds before the figure settles back to rest. */
const HOLD_S = 0.5;
/** The bob follows each tick's speed step this fast, in seconds on screen. */
const BOB_TAU = 0.035;

const still = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && asksForStillness();

/** A geometry module's part list, with its slots filled by the live component. */
function partsOf(parts: readonly Part[], slot: (part: Extract<Part, { kind: 'slot' }>) => ReactNode): ReactNode[] {
  return parts.map((part, index) => (part.kind === 'slot' ? slot(part) : <PartView key={index} part={part} />));
}

/** One readout row per lane, in lane order, on the stage text scale. */
function ModeReadouts({ delayMs, peaks }: { delayMs: number; peaks: Record<ExecutionMode, number> }) {
  return (
    <div className="grid min-w-0 basis-full gap-y-0.5 font-sans text-[13px] leading-snug">
      {MODE_ORDER.map((mode) => {
        const peak = Math.abs(peaks[mode]);
        const within = peak <= JERK_LIMIT;
        return (
          <div key={mode} className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-text-dim">{MODE_META[mode].label}</span>
            <span className="tabular-nums text-text">
              peak |Δv|{' '}
              <span data-testid={`dv-${mode}`} data-value={Number(peak.toFixed(3))}>
                {peak.toFixed(2)}
              </span>
            </span>
            <span data-testid={`verdict-${mode}`} className="text-text">
              {within ? `within ${JERK_LIMIT.toFixed(2)} limit` : `exceeds ${JERK_LIMIT.toFixed(2)} limit`}
            </span>
            {mode === 'synchronous' ? (
              <span className="tabular-nums text-text-dim">
                dead time <span data-testid="pause-readout">{pauseTicks(delayMs) * TICK_MS} ms</span>
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function ExecutionModes({ className }: { className?: string }) {
  const uid = useId();
  const descriptionId = `${uid}-em-description`;
  const sliderId = `${uid}-delay`;
  const interactive = useHydrated();
  const [delayMs, setDelayMs] = useState(DEFAULT_DELAY_MS);

  const deadMs = pauseTicks(delayMs) * TICK_MS;
  const arrival = replyTick(delayMs);
  const preset = DELAY_PRESETS.find((p) => p.ms === delayMs)?.id ?? null;

  const traces = useMemo(
    () => Object.fromEntries(LANES.map(mode => [mode, executedTrace(mode, delayMs)])) as Record<ExecutionMode, ReturnType<typeof executedTrace>>,
    [delayMs],
  );
  // Include the request and both sides of the first usable reply at every delay.
  const ticks = [...new Set([0, HANDOFF_TICK - 1, HANDOFF_TICK, arrival - 1, arrival, arrival + 1, arrival + 4, TRACE_TICKS - 1])].sort((a, b) => a - b);
  const sampleRows = ticks.map(tick => ({
    label: `${tick}`,
    values: MODE_ORDER.map(mode => traces[mode][tick].v.toFixed(2)),
  }));
  const descriptionText = describeExecution(delayMs);
  const [running, setRunning] = useState(false);
  const lastTick = TRACE_TICKS - 1;
  // While the track runs React renders the start; the loop writes every frame after it.
  const shownTick = running ? 0 : lastTick;
  const trolleyRefs = useRef<Partial<Record<ExecutionMode, SVGGElement | null>>>({});
  const spokeRefs = useRef<Partial<Record<ExecutionMode, SVGPathElement | null>>>({});
  const rodRefs = useRef<Partial<Record<ExecutionMode, SVGPathElement | null>>>({});
  const bobRefs = useRef<Partial<Record<ExecutionMode, SVGGElement | null>>>({});
  const dragRefs = useRef<Partial<Record<ExecutionMode, SVGPathElement | null>>>({});
  const overRefs = useRef<Partial<Record<ExecutionMode, SVGGElement | null>>>({});
  const phaseRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    let tick = 0;
    const swing: Record<string, number> = {};
    const drag: Record<string, number> = {};
    for (const mode of LANES) {
      swing[mode] = 0;
      drag[mode] = 0;
    }
    const draw = (t: number, dt: number) => {
      for (const mode of LANES) {
        const trace = traces[mode];
        const x = trolleyX(trace, t);
        trolleyRefs.current[mode]?.setAttribute('transform', trolleyAt(x));
        spokeRefs.current[mode]?.setAttribute('d', spokePath(mode, (x - X_START) / 6.8));
        const target = swingOf(stepAt(trace, t));
        swing[mode] = dt > 0 ? swing[mode] + (target - swing[mode]) * (1 - Math.exp(-dt / BOB_TAU)) : target;
        if (Math.abs(target) > Math.abs(drag[mode])) drag[mode] = target;
        rodRefs.current[mode]?.setAttribute('d', rodPath(mode, swing[mode]));
        writeSolid(bobRefs.current[mode] ?? null, bobPaths(mode, swing[mode]));
        dragRefs.current[mode]?.setAttribute('d', dragPath(mode, drag[mode]));
        const over = overRefs.current[mode];
        if (over) {
          over.setAttribute('display', Math.abs(drag[mode]) > Math.abs(swingOf(JERK_LIMIT)) ? 'inline' : 'none');
          over.querySelector('path')?.setAttribute('d', overPath(mode, drag[mode]));
        }
      }
      if (phaseRef.current) {
        const step = Math.min(lastTick, Math.floor(t));
        phaseRef.current.textContent = t >= lastTick ? '' : `move ${step} · ${step < HANDOFF_TICK ? 'before request' : step < arrival ? 'waiting for reply' : 'reply available'} · `;
      }
    };
    const loop = (now: number) => {
      const dt = Math.max(0, Math.min(now - last, 64)) / 1000;
      last = now;
      tick += dt * TICKS_PER_SECOND;
      draw(Math.min(tick, lastTick), dt);
      if (tick >= lastTick + HOLD_S * TICKS_PER_SECOND) {
        setRunning(false);
        return;
      }
      frame = requestAnimationFrame(loop);
    };
    draw(0, 0);
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [running, traces, lastTick, arrival]);

  // At rest the readout carries no phase; a run that stops early leaves none behind.
  useEffect(() => {
    if (!running && phaseRef.current) phaseRef.current.textContent = '';
  }, [running]);

  // The track runs from the reader's control; under reduced motion it stays at the end of the run.
  const toggleRun = () => {
    if (running) {
      setRunning(false);
      return;
    }
    if (still()) return;
    setRunning(true);
  };

  function chooseDelay(ms: number) {
    setRunning(false);
    setDelayMs(ms);
  }

  function reset() {
    chooseDelay(DEFAULT_DELAY_MS);
  }

  const peaks = Object.fromEntries(LANES.map((mode) => [mode, peakStep(traces[mode])])) as Record<ExecutionMode, number>;
  const naivePeak = Math.abs(peaks.naive);
  const rtcPeak = Math.abs(peaks.rtc);
  const limitSwing = Math.abs(swingOf(JERK_LIMIT));
  const trackLabel = `Trolley velocity with ${delayMs} milliseconds of plan delay`;

  const slotOf = (part: Extract<Part, { kind: 'slot' }>): ReactNode => {
    if (part.name === 'knob') return <Line key="knob" d={knobPointer(delayMs)} tone="hi" free="end" />;
    const mode = part.mode!;
    const trace = traces[mode];
    const x = trolleyX(trace, shownTick);
    if (part.name === 'wheels') {
      return (
        <path
          key="wheels"
          ref={(node) => {
            spokeRefs.current[mode] = node;
          }}
          className="iso-line"
          data-tone="lo"
          d={spokePath(mode, (x - X_START) / 6.8)}
        />
      );
    }
    const marks = faceMarks(mode);
    const swing = running ? 0 : swingOf(stepAt(trace, lastTick));
    const drag = running ? 0 : swingOf(peaks[mode]);
    const over = Math.abs(peaks[mode]) > JERK_LIMIT;
    return (
      <g key="gauge" data-part="pendulum-gauge">
        <Line d={marks.arc} tone="lo" />
        <Line d={marks.minor} tone="lo" />
        <Line d={marks.major} tone="mid" />
        <Line d={marks.limit} tone="hi" />
        <Dots points={marks.screws} size={0.45} />
        <path
          ref={(node) => {
            dragRefs.current[mode] = node;
          }}
          className="iso-line"
          data-tone="mid"
          data-drag=""
          d={dragPath(mode, drag)}
        />
        <Dots points={[marks.dragHub]} size={1.1} tone="mid" />
        {over ? (
          <g
            ref={(node) => {
              overRefs.current[mode] = node;
            }}
            display={running || Math.abs(drag) <= limitSwing ? 'none' : 'inline'}
            data-testid={`spike-${mode}`}
          >
            <Line d={overPath(mode, swingOf(peaks[mode]))} tone="red" />
          </g>
        ) : null}
        <Line d={marks.pin} tone="hi" />
        <path
          ref={(node) => {
            rodRefs.current[mode] = node;
          }}
          className="iso-line"
          data-tone="hi"
          d={rodPath(mode, swing)}
        />
        <LiveSolid
          ref={(node) => {
            bobRefs.current[mode] = node;
          }}
          paths={bobPaths(mode, swing)}
          tone="hi"
          lit
        />
        <Dots points={[marks.hub]} size={0.9} tone="hi" />
      </g>
    );
  };

  return (
    <InstrumentFigure
      figureId="execution-modes"
      className={className}
      kicker="Chunk hand-off"
      heading="What moves while the robot waits for a plan?"
      controls={interactive &&
        <>
          <PresetGroup<DelayPreset>
            label="Thinking delay"
            presets={DELAY_PRESETS.map(({ id, label }) => ({ id, label }))}
            value={preset}
            onChange={(id) => chooseDelay(DELAY_PRESETS.find((p) => p.id === id)?.ms ?? DEFAULT_DELAY_MS)}
            testId="em-delay"
          />
          <FigureReplayButton
            type="button"
            data-brand-control-id="control:secondary-action"
            onClick={toggleRun}
            data-testid="em-run"
            playing={running}
            stillText="Choose None to see when the same plan can start immediately."
          >
            {running ? 'Stop the track' : 'Run the track'}
          </FigureReplayButton>
        </>
      }
      adjust={interactive &&
        <>
          <ControlField>
            <ControlLabel htmlFor={sliderId} value={`d = ${delayMs} ms`}>
              Inference delay, any value
            </ControlLabel>
            <input
              id={sliderId}
              type="range"
              data-brand-control-id="control:input"
              min={MIN_DELAY_MS}
              max={MAX_DELAY_MS}
              step={10}
              value={delayMs}
              onChange={(e) => chooseDelay(Number(e.target.value))}
              aria-label={`Inference delay, any value: inference delay in milliseconds, currently ${delayMs}`}
              aria-valuetext={`${delayMs} milliseconds`}
              className={INSTRUMENT_SLIDER_CLASS}
            />
            <SliderEnds low="none" high="0.2 second" />
          </ControlField>
          <ModeReadouts delayMs={delayMs} peaks={peaks} />
          <InstrumentReset onClick={reset} />
        </>
      }
      stage={
        <AnatomyStage
          viewWidth={TRACK_WIDTH}
          hint="From back to front, the trolleys wait, switch and blend. A red mark means a jump of more than 0.30, in the drawing's own units."
          readout={<><LiveReadoutText ref={phaseRef} data-em-phase="" />
            Wait: at rest for {deadMs} milliseconds. Switch: speed jumps by {naivePeak.toFixed(2)}. Blend: by {rtcPeak.toFixed(2)}.
          </>}
          data-testid="em-stage-frame"
        >
          <p className="mb-3 font-sans text-base leading-normal text-text" data-figure-annotation="">
            All three request a plan at move {HANDOFF_TICK}. <strong>The reply is usable at move {arrival}.</strong>
          </p>
          <IsoFigure width={TRACK_WIDTH} height={TRACK_HEIGHT} label={trackLabel} describedBy={descriptionId}>
            <g key={running ? 'running' : 'rest'}>
              <g key="base">{partsOf(BASE_PARTS, slotOf)}</g>
              {LANES.map((mode) => (
                <g
                  key={mode}
                  data-testid={`panel-${mode}`}
                  data-mode={mode}
                  data-peak-step={Math.abs(peaks[mode]).toFixed(2)}
                  data-em-stopped={mode === 'synchronous' && pauseTicks(delayMs) > 0 ? '' : undefined}
                >
                  {partsOf(LANE_PARTS[mode].bed, slotOf)}
                  <g
                    ref={(node) => {
                      trolleyRefs.current[mode] = node;
                    }}
                    transform={trolleyAt(trolleyX(traces[mode], shownTick))}
                  >
                    {partsOf(LANE_PARTS[mode].trolley, slotOf)}
                  </g>
                </g>
              ))}
              <g key="gate">{partsOf(GATE_PARTS, slotOf)}</g>
              <g key="near">{partsOf(NEAR_PARTS, slotOf)}</g>
            </g>
          </IsoFigure>
        </AnatomyStage>
      }
      caption="Waiting stops the robot and switching jolts it. The blend is simpler than real-time chunking, which generates the new plan to fit moves under way."
      method={
        <>
          <p data-testid="execution-assumption-note">
            Each tick is one move and takes 20 ms. The waiting trolley slows over four ticks before requesting the plan, then restarts from rest.
            The two moving trolleys follow the same old command until the first tick at or after the reply.
            This example gives the new command a bigger offset at longer delays. The speed units and the 0.30 gauge mark belong to the drawing.
            Real-time chunking keeps already committed actions and generates the rest of the plan by inpainting.
          </p>
          <ChartDescription
            id={descriptionId}
            form="table"
            summary="Sampled commanded velocity across the hand-off"
            rowHeader="tick"
            columns={[
              { header: 'Wait', numeric: true },
              { header: 'Switch', numeric: true },
              { header: 'Blend', numeric: true },
            ]}
            rows={sampleRows}
            description={descriptionText}
          />
        </>
      }
      source={<a href="https://arxiv.org/html/2506.07339v2#S2.F3">When a real-time policy can change its commands, Black and colleagues, figure 3</a>}
    />
  );
}
