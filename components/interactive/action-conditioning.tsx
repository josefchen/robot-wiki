'use client';

import { FigureReplayButton } from '@/components/motion/figure-replay-button';
import { useEffect, useId, useState } from 'react';
import { ChartDescription } from '@/components/ui/chart-description';
import {
  InstrumentFigure,
  InstrumentReset,
  PresetGroup,
} from '@/components/ui/instrument';
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { Dots, IsoFigure, Line, Solid, Wire } from '@/components/iso/react/draw';
import { asksForStillness } from '@/components/iso/react/live';
import {
  FRAME,
  HEIGHT,
  PARTS,
  PHONE_FIT,
  WIDTH,
  cableOf,
  cardMatrix,
  leverParts,
  leverCss,
  meterArc,
  needleOf,
  plugParts,
  scaleOf,
  screenMatrix,
  type Command,
  type Part,
} from '@/components/iso/figures/twin-screen-console';
import {
  ACTIONS,
  CONDITIONING_STRENGTH,
  INITIAL_STATE,
  REALISM_SCORE,
  ROLLOUT_STEPS,
  SENSITIVITY_THRESHOLD,
  actionSensitivity,
  rollout,
  type ActionId,
  type Conditioning,
  type SceneState,
} from '@/lib/action-conditioning';

/**
 * One start frame splits into two imagined futures, one per command, drawn
 * as a twin-screen video console. Each screen is fed by its own command
 * box. Every setting receives the commands. The upper meter shows how
 * far the predictions separate, including when a push is reversed. The lower meter is
 * held at 0.91. "Play the futures" steps through the four hand-set frames.
 */
type ActionConditioningProps = {
  /** First command. Default 'push-left'. */
  defaultActionA?: ActionId;
  /** Second command. Default 'lift'. */
  defaultActionB?: ActionId;
  /** Initial video model. Default 'strong' (follows commands). */
  defaultConditioning?: Conditioning;
  className?: string;
};

/** Frame-local geometry, in the frame's own units (150 by 80): the table, the block and the gripper's reach. */
const SLAB_Y = 58;
const SLAB = 4;
const BLOCK = 22;
const MARGIN = 6;
const SPAN = FRAME.w - 2 * MARGIN - BLOCK;
const RISE = 26;
const FINGER = 11;
const PALM = 4;
const GOAL = { from: 0.04, to: 0.26 };

const blockLeft = (blockX: number) => MARGIN + blockX * SPAN;
const GRIPPER_X = blockLeft(INITIAL_STATE.blockX) + BLOCK / 2;
const tipY = (gripperY: number) => SLAB_Y - BLOCK - 2 - gripperY * RISE;

/** Sensitivity meter: full scale 0.6, so the 0.30 threshold sits at the top of its arc. */
const SENSITIVITY_FULL_SCALE = 0.6;
/** Seconds per imagined frame while the futures play. */
const FRAME_S = 0.7;

const MODEL_LABEL: Record<Conditioning, string> = {
  strong: 'Follows commands',
  weak: 'Barely responds',
  reversed: 'Reverses pushes',
};

function actionLabel(id: ActionId): string {
  return ACTIONS.find((a) => a.id === id)?.label ?? id;
}

const f = (n: number) => (Math.round(n * 100) / 100).toString();
const box = (x: number, y: number, w: number, h: number) => `M${f(x)} ${f(y)}H${f(x + w)}V${f(y + h)}H${f(x)}Z`;
const SCALE_FREE = { vectorEffect: 'non-scaling-stroke' } as const;

/** The table in the frame, the goal zone on its left end and the glass behind them: scenery, not data. */
function FrameScenery() {
  const goalX = blockLeft(GOAL.from);
  const goalW = blockLeft(GOAL.to) + BLOCK - goalX;
  const goalH = BLOCK + 6;
  return (
    <g data-scene-structure="frame">
      <path className="iso-shade" data-shade="3" d={box(0, 0, FRAME.w, FRAME.h)} />
      <path data-part="goal" className="iso-shade" data-shade="1" d={box(goalX, SLAB_Y - goalH, goalW, goalH)} />
      <path className="iso-line" data-tone="faint" d={box(goalX, SLAB_Y - goalH, goalW, goalH)} />
      <path className="iso-top" d={box(MARGIN, SLAB_Y, FRAME.w - 2 * MARGIN, SLAB)} />
      <path className="iso-line" data-tone="lo" d={`${box(MARGIN, SLAB_Y, FRAME.w - 2 * MARGIN, SLAB)}M${MARGIN + 14} ${SLAB_Y + SLAB}V${FRAME.h}M${FRAME.w - MARGIN - 14} ${SLAB_Y + SLAB}V${FRAME.h}`} />
    </g>
  );
}

/** A two-finger gripper on a stem that reaches down from the frame's top edge: palm and fingers as closed outlines. */
function Gripper({ gripperY, ghost = false }: { gripperY: number; ghost?: boolean }) {
  const tip = tipY(gripperY);
  const palmY = tip - FINGER - PALM;
  const reach = BLOCK / 2 + 4;
  const finger = 2.4;
  return (
    <path
      data-part={ghost ? 'gripper-earlier' : 'gripper'}
      className="iso-line"
      data-tone={ghost ? 'faint' : 'hi'}
      d={`${ghost ? '' : `M${f(GRIPPER_X)} 0V${f(palmY)}`}${box(GRIPPER_X - reach, palmY, 2 * reach, PALM)}${box(GRIPPER_X - reach, palmY + PALM, finger, FINGER)}${box(GRIPPER_X + reach - finger, palmY + PALM, finger, FINGER)}`}
    />
  );
}

/** A block on the table: the last imagined frame solid and lit, earlier frames faint outlines. */
function Block({ state, final, testId }: { state: SceneState; final: boolean; testId?: string }) {
  return (
    <rect
      data-testid={testId}
      data-part={final ? 'block' : 'block-earlier'}
      x={f(blockLeft(state.blockX))}
      y={SLAB_Y - BLOCK}
      width={BLOCK}
      height={BLOCK}
      style={{
        ...SCALE_FREE,
        fill: final ? 'var(--anatomy-face)' : 'none',
        stroke: final ? 'var(--anatomy-lit)' : 'var(--anatomy-lo)',
        strokeWidth: final ? 1.1 : 0.6,
      }}
    />
  );
}

/** One screen's picture: every imagined frame up to `shown`, earlier ones faint, the last one solid. */
function Future({ panel, frames, shown }: { panel: 'a' | 'b'; frames: SceneState[]; shown: number }) {
  const last = Math.max(0, Math.min(ROLLOUT_STEPS, shown));
  return (
    <>
      <FrameScenery />
      {frames.slice(0, last).map((state, k) => (
        <Gripper key={`g${k}`} gripperY={state.gripperY} ghost />
      ))}
      {frames.slice(0, last + 1).map((state, k) => (
        <Block key={k} state={state} final={k === last} testId={k === 0 ? undefined : `block-${panel}-${k}`} />
      ))}
      <Gripper gripperY={frames[last]!.gripperY} />
    </>
  );
}

function PartView({ part }: { part: Exclude<Part, { kind: 'slot' }> }) {
  if (part.kind === 'solid') {
    return (
      <Solid
        paths={part.paths}
        tone={part.tone}
        lit={part.lit}
        crease={part.crease}
        inner={part.inner ? <Line d={part.inner} tone={part.innerTone ?? 'faint'} /> : undefined}
      />
    );
  }
  if (part.kind === 'line') return <Line d={part.d} tone={part.tone} free={part.free} />;
  if (part.kind === 'dots') return <Dots points={part.points} size={part.size} tone={part.tone} />;
  if (part.kind === 'fill') {
    if (part.shade === 'paper') return <path className="iso-fill" d={part.d} />;
    if (part.shade === 'top') return <path className="iso-top" d={part.d} />;
    return <path className="iso-shade" data-shade={part.shade} d={part.d} />;
  }
  return null;
}

/** The note under the console: what the reader should take from the two futures. */
function comparisonNote(first: ActionId, second: ActionId, model: Conditioning): string {
  if (first === second) {
    if (model === 'reversed' && first !== 'lift') {
      return `Same command twice. Both blocks move ${first === 'push-left' ? 'right' : 'left'}, opposite to the push.`;
    }
    return 'Same command twice. Both screens show the same future.';
  }
  if (model === 'reversed') {
    return first === 'lift' || second === 'lift'
      ? 'The gripper lifts as commanded. The push sends the block the wrong way.'
      : 'Both blocks move opposite to their commands. The distance between the paths stays the same as for correct pushes.';
  }
  return model === 'strong' ? 'Two different futures. The movements match both commands.' : 'The futures differ slightly. Both mostly follow the same path.';
}

export function ActionConditioning({
  defaultActionA = 'push-left',
  defaultActionB = 'lift',
  defaultConditioning = 'strong',
  className,
}: ActionConditioningProps) {
  const uid = useId();
  const descriptionId = `${uid}-description`;
  const clip = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const [actionA, setActionA] = useState<ActionId>(defaultActionA);
  const [actionB, setActionB] = useState<ActionId>(defaultActionB);
  const [conditioning, setConditioning] = useState<Conditioning>(defaultConditioning);
  // While the futures play, the frame each screen has reached; null when both show every frame.
  const [playing, setPlaying] = useState<number | null>(null);

  const framesA = rollout({ action: actionA, conditioning });
  const framesB = rollout({ action: actionB, conditioning });
  const sensitivity = actionSensitivity({ actionA, actionB, conditioning });
  const sameAction = actionA === actionB;
  const diverged = sensitivity > SENSITIVITY_THRESHOLD;
  const nameA = actionLabel(actionA);
  const nameB = actionLabel(actionB);
  const model = MODEL_LABEL[conditioning].toLowerCase();
  const score = sensitivity.toFixed(3);
  const threshold = SENSITIVITY_THRESHOLD.toFixed(2);
  const realism = REALISM_SCORE.toFixed(2);
  const note = comparisonNote(actionA, actionB, conditioning);

  const description = sameAction
    ? `Both commands are ${nameA.toLowerCase()}, so the two imagined futures are the same by definition. The action sensitivity is ${score} and the illustrative realism score is ${realism}. ${note}`
    : `With a model that ${model}, ${nameA.toLowerCase()} and ${nameB.toLowerCase()} lead to ${diverged ? 'different futures' : 'nearly the same future'} across ${ROLLOUT_STEPS} imagined frames. The action sensitivity is ${score}, ${diverged ? 'above' : 'below'} the ${threshold} threshold. The illustrative realism score is ${realism}. ${note}`;

  // "Play the futures": the levers go to their commands and each screen plays its imagined frames one by one.
  useEffect(() => {
    if (playing === null) return;
    // After the last imagined frame the console is back at rest.
    const timer = window.setTimeout(
      () => setPlaying((k) => (k === null || k + 1 > ROLLOUT_STEPS ? null : k + 1)),
      FRAME_S * 1000,
    );
    return () => window.clearTimeout(timer);
  }, [playing]);

  function play() {
    if (playing !== null) {
      setPlaying(null);
      return;
    }
    if (asksForStillness()) return;
    setPlaying(0);
  }

  function reset() {
    setPlaying(null);
    setActionA(defaultActionA);
    setActionB(defaultActionB);
    setConditioning(defaultConditioning);
  }

  const frameShown = playing ?? ROLLOUT_STEPS;
  const leverCommand = (command: Command) => (playing === 0 ? 'neutral' : command);
  const readout =
    playing === null
      ? `action sensitivity ${score} · realism ${realism}`
      : playing === 0
        ? `start frame · realism ${realism}`
        : `imagined frame ${Math.min(ROLLOUT_STEPS, playing)} of ${ROLLOUT_STEPS} · realism ${realism}`;
  const sensitivityScale = scaleOf('sensitivity', SENSITIVITY_THRESHOLD / SENSITIVITY_FULL_SCALE);
  const realismScale = scaleOf('realism', 0.5);
  const sensitivityNeedle = needleOf('sensitivity', Math.min(1, sensitivity / SENSITIVITY_FULL_SCALE));
  const leverStyle = { transitionProperty: 'transform', transitionDuration: 'var(--motion-beat-short)', transitionTimingFunction: 'var(--motion-ease-smooth)' } as const;

  const slot = (id: Extract<Part, { kind: 'slot' }>['id']) => {
    if (id === 'screen-a' || id === 'screen-b') {
      const panel = id === 'screen-a' ? 'a' : 'b';
      const frames = panel === 'a' ? framesA : framesB;
      const command = panel === 'a' ? actionA : actionB;
      return (
        <g key={id} data-testid={`screen-${panel}`} data-command={command} transform={screenMatrix(panel)}>
          <defs>
            <clipPath id={`${clip}-${panel}`}>
              <path d={box(0, 0, FRAME.w, FRAME.h)} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clip}-${panel})`}>
            <Future panel={panel} frames={frames} shown={frameShown} />
          </g>
        </g>
      );
    }
    if (id === 'start-card') {
      return (
        <g key={id} data-testid="initial-frame" data-frame="now" transform={cardMatrix}>
          <defs>
            <clipPath id={`${clip}-card`}>
              <path d={box(0, 0, FRAME.w, FRAME.h)} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clip}-card)`}>
            <FrameScenery />
            <Block state={INITIAL_STATE} final={false} />
            <Gripper gripperY={INITIAL_STATE.gripperY} />
          </g>
          <path className="iso-line" data-tone="lo" d={box(0, 0, FRAME.w, FRAME.h)} />
        </g>
      );
    }
    if (id === 'meters') {
      return (
        <g key={id} data-testid="score-meters" data-sensitivity={score} data-realism={realism}>
          <path className="iso-line" data-tone="faint" d={meterArc('sensitivity')} />
          <path className="iso-line" data-tone="lo" d={sensitivityScale.minor} />
          <path className="iso-line" data-tone="hi" d={sensitivityScale.major} />
          <path className="iso-line" data-tone="hi" data-free="end" d={sensitivityNeedle} />
          <path className="iso-line" data-tone="faint" d={meterArc('realism')} />
          <path className="iso-line" data-tone="lo" d={realismScale.minor} />
          <path className="iso-line" data-tone="mid" d={realismScale.major} />
          <path className="iso-line" data-tone="hi" data-free="end" d={needleOf('realism', REALISM_SCORE)} />
        </g>
      );
    }
    if (id === 'plug-a' || id === 'plug-b') {
      const panel = id === 'plug-a' ? 'a' : 'b';
      return (
        <g key={id}>
          <Wire {...cableOf(panel, 0)} />
          <g data-testid={`plug-${panel}`}>
            {plugParts(panel).map((part, k) => (
              <PartView key={k} part={part as Exclude<Part, { kind: 'slot' }>} />
            ))}
          </g>
        </g>
      );
    }
    const panel = id === 'lever-a' ? 'a' : 'b';
    const command = panel === 'a' ? actionA : actionB;
    return (
      <g key={id} data-testid={`lever-${panel}`} data-command={command} style={{ ...leverStyle, transform: leverCss(leverCommand(command)) }} className="motion-reduce:transition-none">
        {leverParts(panel).map((part, k) => (
          <PartView key={k} part={part as Exclude<Part, { kind: 'slot' }>} />
        ))}
      </g>
    );
  };

  const stage = (
    <AnatomyStage
      viewWidth={WIDTH}
      story={<p className="font-sans text-sm leading-snug text-text-dim">The upper dial measures how far the paths separate. The lower dial holds realism fixed.</p>}
      // The drawing holds no words, so the screens are named here, under it.
      hint={
        <>
          <span data-testid="rollout-panel-a" data-command={actionA}>
            Left screen: {nameA.toLowerCase()}
          </span>
          {'. '}
          <span data-testid="rollout-panel-b" data-command={actionB}>
            Right screen: {nameB.toLowerCase()}
          </span>
          {'.'}
        </>
      }
      readout={
        <>
          <span className="mb-1 block text-[15px] leading-snug text-text" data-testid="action-note">{note}</span>
          {' '}{readout}
        </>
      }
      status="Illustrative model, hand-set futures"
      data-testid="action-conditioning-stage"
      data-source-frame={playing ?? 'rest'}
    >
      <IsoFigure
        width={WIDTH}
        height={HEIGHT}
        fit={PHONE_FIT}
        label={`One start frame splits into two imagined futures, ${nameA.toLowerCase()} and ${nameB.toLowerCase()}, from a video model that ${model}`}
        describedBy={descriptionId}
      >
        {PARTS.map((part, index) => (part.kind === 'slot' ? slot(part.id) : <PartView key={index} part={part} />))}
      </IsoFigure>
    </AnatomyStage>
  );

  return (
    <InstrumentFigure
      figureId="action-conditioning"
      className={className}
      kicker="The action test"
      heading="Do the block and gripper follow the commands?"
      controls={
        <>
          <p data-figure-still="" className="hidden font-sans text-sm">Compare the block and gripper in the two stills. The upper dial measures the difference between their paths.</p>
          <PresetGroup<Conditioning>
            label="Video model"
            presets={[
              { id: 'strong', label: MODEL_LABEL.strong },
              { id: 'weak', label: MODEL_LABEL.weak },
              { id: 'reversed', label: MODEL_LABEL.reversed },
            ]}
            value={conditioning}
            onChange={(next) => {
              setPlaying(null);
              setConditioning(next);
            }}
            testId="video-model"
          />
          <FigureReplayButton
            type="button"
            data-brand-control-id="control:secondary-action"
            onClick={play}
            data-testid="play-futures"
            playing={playing !== null}
            stillText="Compare the final positions for the two actions."
          >
            {playing !== null ? 'Stop' : 'Play the futures'}
          </FigureReplayButton>
        </>
      }
      adjust={
        <>
          <PresetGroup<ActionId>
            label="First command"
            presets={ACTIONS.map((a) => ({ id: a.id, label: a.label }))}
            value={actionA}
            onChange={(next) => {
              setPlaying(null);
              setActionA(next);
            }}
            testId="command-a"
          />
          <PresetGroup<ActionId>
            label="Second command"
            presets={ACTIONS.map((a) => ({ id: a.id, label: a.label }))}
            value={actionB}
            onChange={(next) => {
              setPlaying(null);
              setActionB(next);
            }}
            testId="command-b"
          />
          <InstrumentReset onClick={reset} />
        </>
      }
      stage={stage}
      caption="Try reversing the pushes. Watch the blocks and compare the upper dial with its reading for the same commands in the first model."
      method={
        <>
          <p>
            Action sensitivity is the average distance between the two imagined futures, now{' '}
            <span data-testid="sensitivity-readout">{score}</span>. Zero means the paths coincide. The mark at {threshold} is a reference chosen for this example.
            All three models receive the commands. The weaker one moves only {CONDITIONING_STRENGTH.weak * 100}% of the way from its default endpoint toward the commanded endpoint.
            The futures are hand-set. Every setting has the same illustrative realism score of <span data-testid="realism-readout">{realism}</span>.
          </p>
          <p>With opposite pushes, the correct and reversed models both score {actionSensitivity({ actionA: 'push-left', actionB: 'push-right', conditioning: 'strong' }).toFixed(3)}.
            In the correct model a left push sends the block left. In the reversed model that push sends it right. Watching which way the block goes distinguishes them.</p>
          <ChartDescription
            id={descriptionId}
            form="state"
            open
            summary="Current pair of imagined futures"
            description={description}
            states={[
              { label: 'video model', value: MODEL_LABEL[conditioning] },
              { label: 'first command', value: nameA },
              { label: 'second command', value: nameB },
              { label: 'action sensitivity', value: score },
              { label: 'visual realism', value: realism },
            ]}
          />
        </>
      }
    />
  );
}
