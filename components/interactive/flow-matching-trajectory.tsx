'use client';

import { useId, useMemo, useState } from 'react';
import { FigureReplayButton } from '@/components/motion/figure-replay-button';
import { FigureStage, StageStatus } from '@/components/motion/figure-frame';
import { usePlayback } from '@/components/motion/use-eased-value';
import {
  CHART_STROKE,
  CHART_STRUCTURE,
  CHART_VIEW_WIDTH,
  DirectLabel,
  LineTrace,
  PointMarker,
  roleColour,
  type ChartPoint,
} from '@/components/motion/chart';
import { ChartDescription } from '@/components/ui/chart-description';
import {
  ControlField,
  ControlLabel,
  INSTRUMENT_SLIDER_CLASS,
  InstrumentFigure,
  InstrumentReset,
  PlotStage,
  PresetGroup,
  SliderEnds,
} from '@/components/ui/instrument';
import {
  FLOW_MODES,
  GOOD_MOVE_RADIUS,
  MAX_STEPS,
  MIN_STEPS,
  PI06_STEPS,
  PI0_STEPS,
  endpointDispersion,
  generateFlowField,
  integrateFlow,
  isGoodMove,
  type FlowSample,
  type Vec2,
} from '@/lib/flow-matching';
import { MOTION_TIMING } from '@/lib/motion-tokens';

/**
 * FlowMatchingTrajectory: why the π0 action expert refines a move in a few
 * small steps instead of one jump.
 *
 * The stage is a map of possible arm movements, in two of a chunk's
 * dimensions. Two labeled circles hold the good moves. The accent line
 * carries one random start to a good move, one dot per step; the dashed line
 * is the same start taken in one jump, which misses. A second, muted start
 * shows that other noise reaches the other good move. "Play" draws the steps
 * in turn.
 *
 * The model is illustrative: 48 seeded samples, with a small deterministic
 * bend standing in for the learned field's imperfection
 * (lib/flow-matching.ts). "How this was made" holds the integration method,
 * the average miss and the sources.
 */
type FlowMatchingTrajectoryProps = {
  /** Initial integration steps. Default 10 (the π0 configuration). */
  defaultSteps?: number;
  className?: string;
};

type StepPreset = 'one' | 'five' | 'ten';
const STEP_PRESETS: ReadonlyArray<{ id: StepPreset; steps: number; label: string }> = [
  { id: 'one', steps: 1, label: '1 step' },
  { id: 'five', steps: PI06_STEPS, label: `${PI06_STEPS} steps (π0.6, π0.7)` },
  { id: 'ten', steps: PI0_STEPS, label: `${PI0_STEPS} steps (π0)` },
];

const FIELD = generateFlowField();
/** The start the figure follows, and the muted one that reaches the other good move. */
const FOLLOWED: FlowSample = FIELD.samples[0]!;
const OTHER: FlowSample = FIELD.samples[17]!;
const JUMP_END: Vec2 = integrateFlow(FOLLOWED, 1)[1]!;
const ONE_JUMP_MISS = endpointDispersion(FIELD, 1);

/** The part of the action space on the stage: both circles, both starts and the jump's landing. */
const LEFT = -1.98;
const TOP = 1.5;
const BOTTOM = -1.66;
const UNIT = CHART_VIEW_WIDTH / 3.96;
const HEIGHT = Math.round((TOP - BOTTOM) * UNIT);
/** More dots than this would run together. */
const MAX_DOTS = 20;

const at = (p: Vec2): ChartPoint => [
  Number(((p.x - LEFT) * UNIT).toFixed(2)),
  Number(((TOP - p.y) * UNIT).toFixed(2)),
];

const OTHER_PATH = integrateFlow(OTHER, PI0_STEPS).map(at);
const [otherX, otherY] = OTHER_PATH[PI0_STEPS]!;

const stepWords = (steps: number) => `${steps} ${steps === 1 ? 'step' : 'steps'}`;

/** The steps taken after `progress` (0 to 1) of a run, the last one part way. */
function pathUpTo(points: readonly Vec2[], progress: number): Vec2[] {
  const done = progress * (points.length - 1);
  const whole = Math.min(points.length - 1, Math.floor(done));
  const path = points.slice(0, whole + 1);
  const next = points[whole + 1];
  if (next) {
    const from = points[whole]!;
    const part = done - whole;
    path.push({ x: from.x + (next.x - from.x) * part, y: from.y + (next.y - from.y) * part });
  }
  return path;
}

function StartRing({ point }: { point: Vec2 }) {
  const [cx, cy] = at(point);
  return (
    <circle
      data-flow-start=""
      cx={cx}
      cy={cy}
      r={CHART_STROKE.markerRadius + 1}
      fill="none"
      stroke={roleColour('measurement')}
      strokeWidth={CHART_STROKE.reference}
    />
  );
}

export function FlowMatchingTrajectory({
  defaultSteps = PI0_STEPS,
  className,
}: FlowMatchingTrajectoryProps) {
  const uid = useId();
  const descriptionId = `${uid}-description`;
  const sliderId = `${uid}-fm-steps`;
  const [steps, setSteps] = useState(defaultSteps);
  const [progress, play] = usePlayback(MOTION_TIMING.beat * 3);
  const hops = useMemo(() => integrateFlow(FOLLOWED, steps), [steps]);
  const miss = endpointDispersion(FIELD, steps);
  const preset = STEP_PRESETS.find((p) => p.steps === steps)?.id ?? null;
  const landing = hops[steps]!;
  const lands = isGoodMove(landing, FOLLOWED.mode);
  const running = progress < 1;
  const taken = Math.floor(progress * steps);
  const path = pathUpTo(hops, progress).map(at);

  const [startX, startY] = at(FOLLOWED.noise);
  const [jumpX, jumpY] = at(JUMP_END);
  const [landX, landY] = at(landing);
  // Beside the middle of the path, on its open side.
  const [midX, midY] = at(integrateFlow(FOLLOWED, PI0_STEPS)[PI0_STEPS / 2]!);

  return (
    <InstrumentFigure
      figureId="flow-matching-trajectory"
      className={className}
      kicker="Flow matching: refining steps"
      heading="Small steps land where one jump misses, but cost time"
      controls={
        <>
          <p className="basis-full pb-2 font-sans text-[16px] font-semibold leading-normal text-text" data-testid="fm-area-result" aria-live="polite">
            {steps === MIN_STEPS
              ? 'From this start, one big jump misses the good moves.'
              : lands
                ? `${stepWords(steps)} end at a good move; one big jump misses.`
                : `${stepWords(steps)} still miss the good moves.`}
          </p>
          <div className="[&_.figure-tab-row]:gap-x-1">
            <PresetGroup<StepPreset>
              label="Refining steps"
              presets={STEP_PRESETS.map(({ id, label }) => ({ id, label }))}
              value={preset}
              onChange={(id) => setSteps(STEP_PRESETS.find((p) => p.id === id)?.steps ?? defaultSteps)}
              testId="fm-preset"
            />
          </div>
          <FigureReplayButton
            type="button"
            data-brand-control-id="control:secondary-action"
            onClick={play}
            data-testid="fm-run"
            stillText="Choose the number of steps and compare where the line ends."
          >
            Play
          </FigureReplayButton>
        </>
      }
      adjust={
        <>
          <ControlField>
            <ControlLabel htmlFor={sliderId} value={stepWords(steps)}>
              Refining steps, any number
            </ControlLabel>
            <input
              id={sliderId}
              type="range"
              data-brand-control-id="control:input"
              min={MIN_STEPS}
              max={MAX_STEPS}
              step={1}
              value={steps}
              onChange={(e) => setSteps(Number(e.target.value))}
              aria-label={`Refining steps, any number: integration steps, currently ${steps} of ${MAX_STEPS}`}
              className={INSTRUMENT_SLIDER_CLASS}
            />
            <SliderEnds low="one jump" high={`${MAX_STEPS} steps`} />
          </ControlField>
          <InstrumentReset onClick={() => setSteps(defaultSteps)} />
        </>
      }
      stage={
        <FigureStage
          footer={
            <>
              <span data-figure-annotation="" className="basis-full font-sans text-sm leading-normal text-text">
                Every point on this map is one possible arm movement. The circles hold the good ones.
              </span>
              <StageStatus>Illustrative model</StageStatus>
            </>
          }
        >
          <PlotStage
            viewBox={`0 0 ${CHART_VIEW_WIDTH} ${HEIGHT}`}
            aria-label={`Map of possible arm movements: from random noise, ${stepWords(steps)} ${lands ? 'end inside' : 'miss'} a circle of good moves`}
            aria-describedby={descriptionId}
          >
            {FLOW_MODES.map((mode, index) => {
              const [cx, cy] = at(mode);
              return (
                <circle
                  key={index}
                  data-flow-mode={index}
                  cx={cx}
                  cy={cy}
                  r={Number((GOOD_MOVE_RADIUS * UNIT).toFixed(2))}
                  fill="none"
                  stroke={CHART_STRUCTURE.axes}
                  strokeWidth={CHART_STROKE.structure}
                />
              );
            })}
            {FLOW_MODES.map((mode, index) => {
              const [x, y] = at({ x: mode.x, y: mode.y + GOOD_MOVE_RADIUS / 2 });
              return <DirectLabel key={index} x={x} y={y} anchor="middle">good moves</DirectLabel>;
            })}

            <g data-flow-other="">
              <path
                d={`M${OTHER_PATH.map(([x, y]) => `${x} ${y}`).join('L')}`}
                fill="none"
                stroke={CHART_STRUCTURE.labelSecondary}
                strokeWidth={CHART_STROKE.structure}
              />
              <circle cx={otherX} cy={otherY} r={CHART_STROKE.trace} fill={CHART_STRUCTURE.labelSecondary} />
              <StartRing point={OTHER.noise} />
              <DirectLabel x={at(OTHER.noise)[0]} y={at(OTHER.noise)[1] + 18} anchor="middle">another start</DirectLabel>
            </g>

            {steps === MIN_STEPS ? null : (
              <g data-flow-jump="" data-series="jump">
                <LineTrace points={[at(FOLLOWED.noise), at(JUMP_END)]} role="reference" />
                <PointMarker x={jumpX} y={jumpY} role="constraint" shape="cross" />
              </g>
            )}
            <DirectLabel x={jumpX + 10} y={jumpY + 4} seriesFor={steps === MIN_STEPS ? 'steps' : 'jump'}>one big jump misses</DirectLabel>

            <g data-flow-steps={steps} data-series="steps" data-testid="fm-path">
              <LineTrace points={path} role="highlight" />
              {steps > MAX_DOTS ? null : hops.slice(1, taken + 1).map((point, index) => {
                const [cx, cy] = at(point);
                return <circle key={index} data-flow-step={index + 1} cx={cx} cy={cy} r={CHART_STROKE.trace} fill={roleColour('highlight')} />;
              })}
              {running ? null : lands
                ? <PointMarker x={landX} y={landY} role="highlight" />
                : <PointMarker x={landX} y={landY} role="constraint" shape="cross" />}
            </g>
            {steps === MIN_STEPS ? null : (
              <DirectLabel x={midX - 12} y={midY - 8} role="highlight" anchor="end" seriesFor="steps">{`${steps} small steps`}</DirectLabel>
            )}
            <StartRing point={FOLLOWED.noise} />
            <DirectLabel x={startX} y={startY - 11} anchor="middle">start: random noise</DirectLabel>
          </PlotStage>
        </FigureStage>
      }
      caption="Each step costs computing time. π0 takes ten steps; the later π0.6 and π0.7 take five."
      method={
        <>
          <p>
            An illustration, not a recording: {FIELD.samples.length} computed random starts, in two of
            the many numbers that make up a real action. Each step reads the learned direction once
            and goes straight, so one or two steps cut the corner of a slightly bent path. With{' '}
            <span data-testid="fm-step-method">{stepWords(steps)}</span> (Euler integration), a start ends{' '}
            <span data-testid="fm-miss">{miss.toFixed(2)}</span> from its intended move on average, against{' '}
            {ONE_JUMP_MISS.toFixed(2)} for one jump. On the same scale, a circle has a radius of {GOOD_MOVE_RADIUS.toFixed(2)}.
          </p>
          <ChartDescription
            id={descriptionId}
            form="state"
            summary="Current flow-matching path"
            description={`With ${steps} Euler ${steps === 1 ? 'step' : 'steps'} the followed random start ${lands ? 'ends inside its circle of good moves' : 'misses its circle of good moves'}. Over ${FIELD.samples.length} random starts the average distance to the intended move is ${miss.toFixed(2)}, against ${ONE_JUMP_MISS.toFixed(2)} for one jump; a circle has a radius of ${GOOD_MOVE_RADIUS.toFixed(2)}.`}
            states={[
              { label: 'steps', value: String(steps) },
              { label: 'random starts', value: String(FIELD.samples.length) },
              { label: 'average distance to the intended move', value: miss.toFixed(2) },
              { label: 'followed start', value: lands ? 'ends at a good move' : 'misses' },
            ]}
          />
        </>
      }
      source="Illustrative paths; step counts from papers about the π0, π0.6 and π0.7 robot models."
    />
  );
}
