'use client';

import { useId, useState } from 'react';
import { FigureStage } from '@/components/motion/figure-frame';
import {
  BAR_AXIS_HEIGHT,
  BAR_PITCH,
  BAR_ROW,
  BarAxis,
  BarGrid,
  BarPlot,
  BarRow,
  DirectLabel,
  plotShare,
  roleColour,
  type BarTick,
  type ChartRole,
} from '@/components/motion/chart';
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
import { useHydrated } from '@/components/ui/use-hydrated';
import { LATENCY_REFERENCES } from '@/lib/control-loop';
import { MOTION_STAGE } from '@/lib/motion-tokens';

/**
 * ControlLoopBudget: one prediction set against the length of an action
 * chunk, on a shared clock. The top row is the chunk being played, one cell
 * a move; its last moves (the accent) cover the wait. The bar under it is
 * the prediction. The bottom row is the chunk that prediction returns: the
 * moves already played while it was computed are outlined, because they
 * arrive too late to use. The arm keeps moving only while the filled cells
 * of the bottom row can cover the next wait.
 *
 * It opens on the case the article works through: 200 ms at 50 moves a
 * second with a 50-move chunk. The arithmetic is this file's own; the cited
 * prediction times in the method fold come from lib/control-loop.ts.
 */

const DEFAULTS = { seconds: 0.2, chunk: 50, rate: 50 } as const;
const SECONDS = { min: 0.02, max: 1, step: 0.01 } as const;
const CHUNK = { min: 10, max: 100, step: 5 } as const;
const RATE = { min: 10, max: 100, step: 5 } as const;

type Delay = 'fast' | 'middle' | 'slow';
const PRESETS: ReadonlyArray<{ id: Delay; label: string; seconds: number }> = [
  { id: 'fast', label: '0.05 second', seconds: 0.05 },
  { id: 'middle', label: '0.2 second', seconds: DEFAULTS.seconds },
  { id: 'slow', label: '0.6 second', seconds: 0.6 },
];

/** Moves the arm plays while one prediction runs: delay times control rate, rounded up. */
export function movesDuringWait(seconds: number, rate: number): number {
  return Math.ceil(Number((seconds * rate).toFixed(6)));
}

/** What one prediction leaves of the next chunk, and whether that covers the wait after it. */
export function chunkBudget(seconds: number, chunk: number, rate: number) {
  const wait = movesDuringWait(seconds, rate);
  const fresh = Math.max(0, chunk - wait);
  return { wait, fresh, keepsMoving: fresh >= wait };
}

const plain = (value: number) => String(Number(value.toFixed(2)));
/** A time in words, the way the presets say it: 0.2 second, 1 second, 1.5 seconds. */
const inSeconds = (value: number) => `${plain(value)} ${value > 1 ? 'seconds' : 'second'}`;
const moves = (count: number) => `${count} ${count === 1 ? 'move' : 'moves'}`;

/** The takeaway, also registered in lib/chart-descriptions.ts for the opening state. */
export function describeBudget(seconds: number, chunk: number, rate: number): string {
  const { wait, fresh, keepsMoving } = chunkBudget(seconds, chunk, rate);
  return `At ${rate} moves a second, a prediction of ${inSeconds(seconds)} uses up ${moves(wait)}. ` +
    `A chunk of ${chunk} moves lasts ${inSeconds(chunk / rate)} and has ${fresh} left when it arrives, ` +
    (keepsMoving ? 'enough to cover the next wait.' : 'too few to cover the next wait, so the arm stops.');
}

/** One cell a move, from the `start`th move on the clock. */
function Cells({ y, start, count, total, role, outline = false }: {
  y: number; start: number; count: number; total: number; role: ChartRole; outline?: boolean;
}) {
  const pitch = 1 / total;
  return Array.from({ length: count }, (_, i) => (
    <rect
      key={i}
      data-chart-mark={outline ? 'outline' : 'bar'}
      data-chart-role={role}
      x={plotShare((start + i) * pitch)}
      y={outline ? y + 0.5 : y}
      width={plotShare(pitch * 0.7)}
      height={outline ? BAR_ROW.thickness - 1 : BAR_ROW.thickness}
      fill={outline ? 'none' : roleColour(role)}
      stroke={outline ? roleColour(role) : undefined}
      strokeWidth={outline ? 1 : undefined}
    />
  ));
}

/** Keeps a row's name whole where a grid line passes behind it, as BarRow does. */
const ON_PAPER = { stroke: MOTION_STAGE.background, strokeWidth: 8, strokeLinejoin: 'round', paintOrder: 'stroke' } as const;

const rowTop = (row: number) => row * BAR_PITCH;
const barTop = (row: number) => rowTop(row) + BAR_ROW.line + BAR_ROW.gap;
const PLOT_BOTTOM = barTop(2) + BAR_ROW.thickness + BAR_ROW.gap;

export function ControlLoopBudget({ className }: { className?: string }) {
  const id = useId();
  const descriptionId = `${id}-description`;
  const interactive = useHydrated();
  const [seconds, setSeconds] = useState<number>(DEFAULTS.seconds);
  const [chunk, setChunk] = useState<number>(DEFAULTS.chunk);
  const [rate, setRate] = useState<number>(DEFAULTS.rate);

  const { wait, fresh, keepsMoving } = chunkBudget(seconds, chunk, rate);
  // The chunk's last moves cover the wait; a wait longer than the chunk starts with it.
  const queued = Math.min(wait, chunk);
  const asked = chunk - queued;
  const total = 2 * chunk;
  const span = total / rate;
  const at = (move: number) => Math.min(1, move / total);
  const ticks: BarTick[] = [0, 0.25, 0.5, 0.75, 1].map((share) => ({
    at: share, text: plain(share * span), anchor: share === 1 ? 'end' : undefined,
  }));
  const preset = PRESETS.find((option) => option.seconds === seconds)?.id ?? null;

  const slider = (
    key: string, label: string, value: string, input: number, limits: { min: number; max: number; step: number },
    change: (next: number) => void, ends: [string, string],
  ) => (
    <ControlField>
      <ControlLabel htmlFor={`${id}-${key}`} value={value}>{label}</ControlLabel>
      <input id={`${id}-${key}`} type="range" {...limits} value={input} data-brand-control-id="control:input"
        aria-valuetext={value} className={INSTRUMENT_SLIDER_CLASS}
        onChange={(event) => change(Number(event.target.value))} />
      <SliderEnds low={ends[0]} high={ends[1]} />
    </ControlField>
  );

  return (
    <InstrumentFigure
      figureId="control-loop-budget"
      className={className}
      kicker="Prediction time and chunk length"
      heading={keepsMoving
        ? `A ${plain(seconds)}-second prediction uses ${wait} of ${chunk} moves`
        : `A ${plain(seconds)}-second prediction is too slow for ${chunk} moves`}
      controls={interactive && (
        <PresetGroup<Delay>
          label="One prediction takes"
          presets={PRESETS}
          value={preset}
          onChange={(next) => setSeconds(PRESETS.find((option) => option.id === next)!.seconds)}
          testId="clb-delay"
        />
      )}
      adjust={interactive && (
        <>
          {slider('seconds', 'Prediction time, any value', inSeconds(seconds), seconds, SECONDS, setSeconds, ['0.02 second', '1 second'])}
          {slider('chunk', 'Moves in a chunk', moves(chunk), chunk, CHUNK, setChunk, ['10 moves', '100 moves'])}
          {slider('rate', 'Moves the arm plays each second', `${rate} a second`, rate, RATE, setRate, ['10 a second', '100 a second'])}
          <InstrumentReset onClick={() => { setSeconds(DEFAULTS.seconds); setChunk(DEFAULTS.chunk); setRate(DEFAULTS.rate); }} />
        </>
      )}
      stage={
        <FigureStage>
          <p className="mb-4! font-sans text-base text-text" data-figure-readout="" aria-live="polite" aria-atomic="true">
            The arm plays <strong>{moves(wait)}</strong> while the model works. The next chunk then has{' '}
            {keepsMoving
              ? <><strong>{fresh} fresh moves</strong>, enough to cover another wait.</>
              : <>{fresh === 0 ? 'no' : `only ${fresh}`} fresh moves, so <strong>the arm stops</strong> to wait.</>}
          </p>
          <BarPlot height={PLOT_BOTTOM + BAR_AXIS_HEIGHT} aria-label="One prediction against two action chunks" aria-describedby={descriptionId}>
            <BarGrid from={BAR_ROW.line} to={PLOT_BOTTOM} ticks={[{ at: at(asked) }, { at: at(asked + wait) }]} />
            <g data-series="this-chunk">
              <g {...ON_PAPER}>
                <DirectLabel x={0} y={rowTop(0) + 12} seriesFor="this-chunk">
                  {`This chunk: the last ${queued} moves cover the wait`}
                </DirectLabel>
              </g>
              <Cells y={barTop(0)} start={0} count={asked} total={total} role="measurement" />
              <Cells y={barTop(0)} start={asked} count={queued} total={total} role="highlight" />
            </g>
            <BarRow y={rowTop(1)} series="prediction" name="The model predicts the next chunk" from={at(asked)} to={at(asked + wait)} role="state" />
            <g data-series="next-chunk">
              <g {...ON_PAPER}>
                <DirectLabel x={0} y={rowTop(2) + 12} seriesFor="next-chunk">
                  {`Next chunk: the first ${queued} arrive too late to use`}
                </DirectLabel>
              </g>
              <Cells y={barTop(2)} start={asked} count={queued} total={total} role="reference" outline />
              <Cells y={barTop(2)} start={asked + queued} count={fresh} total={total} role="measurement" />
            </g>
            <BarAxis y={PLOT_BOTTOM} end={1} ticks={ticks} title="seconds" />
          </BarPlot>
        </FigureStage>
      }
      caption="The model need not beat the gap between two moves. A chunk needs at least twice the moves played during one prediction."
      method={
        <>
          <p>
            Each cell is one move. The moves used up are the prediction time multiplied by the moves played each
            second, rounded up. The drawing asks for the next chunk at the last moment that works. A real queue needs
            spare moves for slow predictions.
          </p>
          <ChartDescription
            id={descriptionId}
            form="table"
            description={describeBudget(seconds, chunk, rate)}
            summary="Cited prediction times as moves to keep queued"
            rowHeader="Model and computer"
            columns={[
              { header: 'Time', numeric: true },
              { header: 'At 30 moves a second', numeric: true },
              { header: 'At 50 moves a second', numeric: true },
            ]}
            rows={LATENCY_REFERENCES.filter((entry) => !entry.absorbed).map((entry) => ({
              label: entry.label,
              values: [
                `${Number(entry.ms.toFixed(2))} ms`,
                String(movesDuringWait(entry.ms / 1000, 30)),
                String(movesDuringWait(entry.ms / 1000, 50)),
              ],
            }))}
          />
          <p>
            The two π0 times are predictions from VLA-Perf, without network or sensors. The π0.6 time is from its model
            card. The two RTC times are averages for a whole request in the real-time chunking paper.
          </p>
        </>
      }
      source="Worked example. The cited times come from VLA-Perf, the π0.6 model card and the real-time chunking paper."
    />
  );
}
