'use client';

import { FigureReplayButton } from '@/components/motion/figure-replay-button';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChartDescription } from '@/components/ui/chart-description';
import { ControlField, ControlLabel, INSTRUMENT_SLIDER_CLASS, InstrumentFigure, SliderEnds } from '@/components/ui/instrument';
import { useHydrated } from '@/components/ui/use-hydrated';
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { LiveReadoutText } from '@/components/iso/readout-text';
import { Dots, IsoFigure, Line } from '@/components/iso/react/draw';
import { asksForStillness } from '@/components/iso/react/live';
import { PartView } from '@/components/iso/part-view';
import {
  BACK_PARTS,
  FRONT_PARTS,
  GANTRY_PARTS,
  HEIGHT,
  INK_START,
  LOW_PARTS,
  POST_PARTS,
  TRACER_PARTS,
  WIDTH as PLOTTER_WIDTH,
  crossPath,
  gantryAt,
  inkPath,
  knobPointer,
  penAt,
  poseAt,
  postFirst,
  runOf,
  type Part,
} from '@/components/iso/figures/averaging-plotter';
import { DEFAULT_LEFT_PERCENT, HANDOFF_TICK, describeMix, mixedPosition, pathOutcome } from '@/lib/latency-chunking';

/** The replay slows the pen so the reader can follow its path. */
export const TICKS_PER_SECOND = 7;
const HOLD_S = 0.5;

/** A geometry module's part list, with its slots filled by the live component. */
function partsOf(parts: readonly Part[], slot: (name: string) => ReactNode): ReactNode[] {
  return parts.map((part, index) => (part.kind === 'slot' ? slot(part.name) : <PartView key={index} part={part} />));
}

const still = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && asksForStillness();

export function LatencyComparison({ className }: { className?: string }) {
  const sliderId = useId();
  const descriptionId = `${sliderId}-description`;
  const interactive = useHydrated();
  const [leftPercent, setLeftPercent] = useState(DEFAULT_LEFT_PERCENT);
  const position = mixedPosition(leftPercent);
  const run = useMemo(() => runOf(leftPercent), [leftPercent]);
  const [running, setRunning] = useState(false);
  const restTick = run.endTick;
  const rest = poseAt(run, restTick);
  // While the plotter runs React renders the start; the loop writes every frame after it.
  const shown = running ? poseAt(run, 0) : rest;
  const shownTick = running ? 0 : restTick;

  const lowRef = useRef<SVGGElement>(null);
  const highRef = useRef<SVGGElement>(null);
  const penRef = useRef<SVGGElement>(null);
  const postBeforeRef = useRef<SVGGElement>(null);
  const postAfterRef = useRef<SVGGElement>(null);
  const inkRef = useRef<SVGPathElement>(null);
  const crossRef = useRef<SVGGElement>(null);
  const phaseRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    let tick = 0;
    const draw = (t: number) => {
      const pose = poseAt(run, t);
      const gantry = gantryAt(pose.s);
      lowRef.current?.setAttribute('transform', gantry);
      highRef.current?.setAttribute('transform', gantry);
      penRef.current?.setAttribute('transform', penAt(pose.x));
      const first = postFirst(pose.s);
      postBeforeRef.current?.setAttribute('display', first ? 'inline' : 'none');
      postAfterRef.current?.setAttribute('display', first ? 'none' : 'inline');
      inkRef.current?.setAttribute('d', inkPath(run, t));
      crossRef.current?.setAttribute('display', run.hits && t >= run.endTick ? 'inline' : 'none');
      if (phaseRef.current) {
        const step = Math.min(Math.floor(t), Math.floor(run.endTick));
        phaseRef.current.textContent =
          t >= run.endTick
            ? run.hits
              ? 'stopped at the post · '
              : 'past the post · '
            : step < HANDOFF_TICK
              ? `tick ${step} · following left path · `
              : `tick ${step} · paths mixed · `;
      }
    };
    const loop = (now: number) => {
      const dt = Math.max(0, Math.min(now - last, 64)) / 1000;
      last = now;
      tick += dt * TICKS_PER_SECOND;
      draw(Math.min(tick, run.endTick));
      if (tick >= run.endTick + HOLD_S * TICKS_PER_SECOND) {
        setRunning(false);
        return;
      }
      frame = requestAnimationFrame(loop);
    };
    draw(0);
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [running, run]);

  // At rest the readout carries no phase; a run that stops early leaves none behind.
  useEffect(() => {
    if (!running && phaseRef.current) phaseRef.current.textContent = '';
  }, [running]);

  // The plotter runs from the reader's control; under reduced motion it stays at the end of the run.
  const toggleRun = () => {
    if (running) {
      setRunning(false);
      return;
    }
    if (still()) return;
    setRunning(true);
  };

  function chooseWeight(percent: number) {
    setRunning(false);
    setLeftPercent(percent);
  }

  const comparison = [...new Set([0, 15, 50, 85, 100, leftPercent])].sort((a, b) => a - b);
  const rows = comparison.map(percent => {
    const value = mixedPosition(percent);
    return { label: `${percent}%`, values: [value.toFixed(2), pathOutcome(value)] };
  });

  const slotOf = (name: string): ReactNode => {
    if (name === 'ink') {
      return (
        <g key="ink" data-part="lc-ink">
          <path ref={inkRef} className="iso-line" data-tone="lit" style={{ strokeWidth: 1.1 }} d={inkPath(run, shownTick)} />
          <Dots points={[INK_START]} size={1.1} tone="hi" />
        </g>
      );
    }
    if (name === 'pointer') return <Line key="pointer" d={knobPointer(leftPercent)} tone="hi" free="end" />;
    return null;
  };

  return (
    <InstrumentFigure
      figureId="latency-comparison"
      className={className}
      kicker="Averaging two paths"
      heading="Can two clear paths average into an obstacle?"
      controls={interactive && <>
        <ControlField>
          <ControlLabel htmlFor={sliderId} value={`${leftPercent}%`}>Weight on the left path</ControlLabel>
          <input id={sliderId} type="range" min={0} max={100} step={1} value={leftPercent}
            data-brand-control-id="control:input" className={INSTRUMENT_SLIDER_CLASS}
            aria-valuetext={`${leftPercent}% left, ${100 - leftPercent}% right`}
            onChange={event => chooseWeight(Number(event.target.value))} />
          <SliderEnds low="All right" high="All left" />
        </ControlField>
        <FigureReplayButton type="button" data-brand-control-id="control:secondary-action" onClick={toggleRun}
          data-testid="lc-run" playing={running} stillText="Try 85% left, then move one step towards the middle.">
          {running ? 'Stop' : 'Trace the path'}
        </FigureReplayButton>
      </>}
      stage={
        <AnatomyStage viewWidth={PLOTTER_WIDTH}
          hint="The nearer groove is the left plan and the far groove is the right plan. Blue ink traces the mixture."
          readout={<LiveReadoutText ref={phaseRef} data-lc-phase="" />}
          data-testid="lc-stage-frame">
          <p className="mb-3 font-sans text-base leading-normal text-text" data-figure-readout="" aria-live="polite" aria-atomic="true">
            With {leftPercent}% left and {100 - leftPercent}% right, the pen <strong>{pathOutcome(position)}</strong>.
          </p>
          <IsoFigure width={PLOTTER_WIDTH} height={HEIGHT} label="Pen tracing the weighted average of two paths" describedBy={descriptionId}>
            <g key={running ? 'running' : 'rest'}>
              <g key="back">{partsOf(BACK_PARTS, slotOf)}</g>
              <g key="post-before" ref={postBeforeRef} display={postFirst(shown.s) ? 'inline' : 'none'}>
                {partsOf(POST_PARTS, slotOf)}
              </g>
              <g key="low" ref={lowRef} transform={gantryAt(shown.s)}>
                {partsOf(LOW_PARTS, slotOf)}
              </g>
              <g key="post-after" ref={postAfterRef} display={postFirst(shown.s) ? 'none' : 'inline'}>
                {partsOf(POST_PARTS, slotOf)}
              </g>
              {run.hits ? (
                <g key="cross" ref={crossRef} display={running ? 'none' : 'inline'} data-testid="te-offmode-marker">
                  <Line d={crossPath(run)} tone="red" />
                </g>
              ) : null}
              <g key="gantry" ref={highRef} transform={gantryAt(shown.s)} data-testid="lc-gantry">
                {partsOf(
                  GANTRY_PARTS.filter((part) => part.group === 'gantry'),
                  slotOf,
                )}
                <g ref={penRef} transform={penAt(shown.x)} data-testid="lc-pen" data-weight={leftPercent / 100}>
                  {partsOf(
                    GANTRY_PARTS.filter((part) => part.group === 'pen'),
                    slotOf,
                  )}
                  {partsOf(TRACER_PARTS, slotOf)}
                </g>
              </g>
              <g key="front">{partsOf(FRONT_PARTS, slotOf)}</g>
            </g>
          </IsoFigure>
        </AnatomyStage>
      }
      caption="The post stands halfway between the two grooves. Each groove leaves enough room for the pen."
      method={<>
        <p>Beside the post, the left groove is at +0.80 and the right groove at −0.80.
          Multiply each offset by its share and add. With 75% left and 25% right, the pen crosses at 0.40.
          The pen needs an offset of at least 0.55 on either side to get past this post.</p>
        <ChartDescription id={descriptionId} form="table" open description={describeMix(leftPercent)}
          summary="Where does each mixture send the pen?" rowHeader="Left weight"
          columns={[{ header: 'Position', numeric: true }, { header: 'Pen path', numeric: false }]} rows={rows} />
      </>}
      source={<a href="https://arxiv.org/html/2506.07339v2#S2.F2">Two routes around an obstacle, Black and colleagues, figure 2</a>}
    />
  );
}
