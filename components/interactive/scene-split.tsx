'use client';

import { FigureReplayButton } from '@/components/motion/figure-replay-button';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import {
  InstrumentFigure,
  InstrumentReset,
  PresetGroup,
  type Preset,
} from '@/components/ui/instrument';
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { Dots, IsoFigure, Line, Solid } from '@/components/iso/react/draw';
import { asksForStillness } from '@/components/iso/react/live';
import {
  CARDS,
  DRAWS_HOLDING_A_SCENE_OUT,
  EPISODES,
  HEIGHT,
  PARTS,
  PER_SCENE,
  PIN_CLIP,
  RANDOM_DRAWS,
  SCENES,
  TEST_SIZE,
  WIDTH,
  knobParts,
  leakOf,
  liftShift,
  sceneOf,
  stripHoles,
  testSetOf,
  unseenCount,
  type Part,
  type SplitMode,
} from '@/components/iso/figures/split-card-rack';

/** Compare the same five test slots across a seeded draw, a held-out
 * scene and a one-card exchange. Only the changed cards move between
 * splits. Replay and reduced motion end on the same five raised cards. */

export const SPLITS: readonly Preset<SplitMode>[] = [
  { id: 'random', label: 'Random draw' },
  { id: 'holdout', label: 'Scene 4 only' },
  { id: 'swap', label: 'One swap' },
];

export function readoutFor(mode: SplitMode): string {
  const test = testSetOf(mode);
  return `${unseenCount(test)} of ${test.length} test recordings come from an unseen scene.`;
}

const explanations: Record<SplitMode, string> = {
  random: 'This draw picks recordings from three scenes. All three also appear in training.',
  holdout: 'All five crosses are up, so the robot has no training recordings from scene 4.',
  swap: 'Swap one cross for a triangle and both shapes appear in training and testing.',
};

/** How long the run takes to drop every card, then the gap before and between each test card's lift, in seconds. */
const DROP_S = 0.35;
const RAISE_AT_S = 0.5;
const RAISE_GAP_S = 0.18;
const RAISE_S = 0.4;
const smooth = (u: number) => {
  const t = Math.min(Math.max(u, 0), 1);
  return t * t * (3 - 2 * t);
};
/**
 * Card `k`'s lift `t` seconds into a run that drops the cards from `from`
 * and raises the test set of `mode` one card after another, left to right.
 */
export function liftAt(k: number, t: number, mode: SplitMode, from: number): number {
  const test = testSetOf(mode);
  const down = from * (1 - smooth(t / DROP_S));
  const rank = test.indexOf(k);
  if (rank < 0) return down;
  return Math.max(down, smooth((t - RAISE_AT_S - rank * RAISE_GAP_S) / RAISE_S));
}
export const RUN_S = RAISE_AT_S + (TEST_SIZE - 1) * RAISE_GAP_S + RAISE_S;

function PartView({ part }: { part: Exclude<Part, { kind: 'slot' }> }): ReactNode {
  if (part.kind === 'solid') {
    return (
      <Solid
        paths={part.paths}
        tone={part.tone}
        lit={part.lit}
        crease={part.crease}
        inner={part.inner ? <Line d={part.inner} tone="faint" /> : undefined}
      />
    );
  }
  if (part.kind === 'line') return <Line d={part.d} tone={part.tone} free={part.free} />;
  return <Dots points={part.points} size={part.size} tone={part.tone} />;
}

const restLifts = (mode: SplitMode) => {
  const test = testSetOf(mode);
  return Array.from({ length: EPISODES }, (_, k) => (test.includes(k) ? 1 : 0));
};

export function SceneSplit({
  className,
  initialSplit = 'random',
}: {
  className?: string;
  /** The split shown first, and the one Reset returns to. */
  initialSplit?: SplitMode;
}) {
  const clipId = `scene-split-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}-floor`;
  const drawingId = `${useId()}-drawing`;
  const [mode, setMode] = useState<SplitMode>(initialSplit);
  const test = testSetOf(mode);
  const { testScenes, leaked } = leakOf(test);
  const knob = knobParts(mode);

  const lifts = useRef<number[]>(restLifts(initialSplit));
  /** The lifts the server and the first render draw; the run moves the cards from there on. */
  const [initial] = useState<number[]>(() => restLifts(initialSplit));
  const cardRefs = useRef<Array<SVGGElement | null>>([]);
  const pinRefs = useRef<Array<SVGGElement | null>>([]);
  const frame = useRef(0);

  const place = (values: number[]) => {
    values.forEach((share, k) => {
      const shift = liftShift(share);
      cardRefs.current[k]?.setAttribute('transform', shift);
      pinRefs.current[k]?.setAttribute('transform', shift);
    });
  };

  const start = (next: SplitMode, replay = false) => {
    cancelAnimationFrame(frame.current);
    const from = [...lifts.current];
    if (typeof window.matchMedia === 'function' && asksForStillness()) {
      lifts.current = restLifts(next);
      place(lifts.current);
      return;
    }
    const target = restLifts(next);
    let begin = 0;
    const tick = (now: number) => {
      if (!begin) begin = now;
      const t = (now - begin) / 1000;
      lifts.current = from.map((share, k) =>
        replay ? liftAt(k, t, next, share) : share + (target[k] - share) * smooth(t / RAISE_S),
      );
      place(lifts.current);
      if (t < (replay ? RUN_S : RAISE_S)) frame.current = requestAnimationFrame(tick);
      else frame.current = 0;
    };
    frame.current = requestAnimationFrame(tick);
  };

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const choose = (next: SplitMode) => {
    setMode(next);
    start(next);
  };

  const reset = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    setMode(initialSplit);
    lifts.current = restLifts(initialSplit);
    place(lifts.current);
  };

  return (
    <InstrumentFigure
      figureId="scene-split"
      className={className}
      kicker="Training and testing"
      heading="Has the robot seen this scene?"
      controls={
        <div className="flex flex-wrap items-end gap-x-6 gap-y-1">
          <PresetGroup label="Five test recordings" presets={SPLITS} value={mode} onChange={choose} testId="split-mode" />
          <FigureReplayButton
            type="button"
            data-brand-control-id="control:secondary-action"
            data-pagefind-ignore
            data-testid="split-run"
            onMotionReduced={() => start(mode)}
            onClick={() => start(mode, true)}
          >
            Replay split
          </FigureReplayButton>
        </div>
      }
      adjust={<InstrumentReset onClick={reset} />}
      stage={
        <AnatomyStage
          viewWidth={WIDTH}
          hint="Raised cards mark tests, lower cards mark training. Matching shapes mean the same scene."
          readout={readoutFor(mode)}
          status="Schematic"
          data-testid="split-stage-frame"
        >
          <IsoFigure
            width={WIDTH}
            height={HEIGHT}
            label="Episode cards grouped by training and test scene"
            description={explanations[mode]}
            describedBy={drawingId}
          >
            <defs>
              <clipPath id={clipId}>
                <path d={PIN_CLIP} />
              </clipPath>
            </defs>
            {PARTS.map((part, index) => {
              if (part.kind !== 'slot') return <PartView key={index} part={part} />;
              if (part.slot === 'strip') return <Line key="strip" d={stripHoles(test)} tone="mid" />;
              if (part.slot === 'knob') {
                return (
                  <g key="knob" data-testid="split-knob" data-mode={mode}>
                    <Solid paths={knob.knob} tone="mid" />
                    <Line d={knob.pointer} tone="hi" free="end" />
                  </g>
                );
              }
              return (
                <g key="cards" data-testid="split-cards">
                  {CARDS.map((card, k) => (
                    <g key={k} data-episode={k} data-scene={sceneOf(k)} data-test={test.includes(k) ? '' : undefined}>
                      <g clipPath={`url(#${clipId})`}>
                        <g ref={(el) => { pinRefs.current[k] = el; }} transform={liftShift(initial[k])}>
                          <Solid paths={card.pin} tone="mid" />
                        </g>
                      </g>
                      <g ref={(el) => { cardRefs.current[k] = el; }} transform={liftShift(initial[k])}>
                        <Solid paths={card.card} tone="hi" />
                        {test.includes(k)
                          ? <path d={card.print} fill="var(--anatomy-hi)" />
                          : <Line d={card.print} tone="hi" />}
                        <Line d={card.rules} tone="faint" free />
                      </g>
                    </g>
                  ))}
                </g>
              );
            })}
          </IsoFigure>
        </AnatomyStage>
      }
      caption={explanations[mode]}
      method={
        <>
          <p id={drawingId}>
            Each card represents one of {EPISODES} recordings, {PER_SCENE} per scene. The four shapes stand for scenes
            1 to {SCENES}, from left to right. Each split raises {TEST_SIZE} cards. A scene counts as unseen only if
            every card with its shape is raised.
          </p>
          <p data-testid="split-summary">
            Test scenes: {testScenes.join(', ')}. Scenes also in training: {leaked.join(', ') || 'none'}.
          </p>
          <p>
            The random draw stays fixed for comparison. Only {DRAWS_HOLDING_A_SCENE_OUT} of the{' '}
            {RANDOM_DRAWS.toLocaleString('en-US')} possible sets of {TEST_SIZE} cards contain a whole scene.
          </p>
        </>
      }
    />
  );
}
