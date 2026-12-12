'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import {
  ControlField,
  ControlLabel,
  INSTRUMENT_SLIDER_CLASS,
  INSTRUMENT_TOGGLE_CLASS,
  InstrumentFigure,
  InstrumentReadout,
  InstrumentReset,
} from '@/components/ui/instrument';
import { FigureStage, StageLegend } from '@/components/motion/figure-frame';
import { roleColour } from '@/components/motion/chart';
import { speakWhenSettled } from '@/components/motion/settled-speech';
import { Dots, Solid } from '@/components/iso/react/draw';
import { Stage, asksForStillness, useInView } from '@/components/iso/react/live';
import { LiveSolid, writeSolid } from '@/components/iso/live-solid';
import { PartView } from '@/components/iso/part-view';
import {
  BACKBONE_HEAD,
  BACKBONE_PLINTH,
  BACKBONE_TRAYS,
  BASE_PARTS,
  EXPERT_HEAD,
  EXPERT_PLINTH,
  EXPERT_TRAYS,
  FAST_HUB,
  FAST_PARTS,
  GAUGE_PARTS,
  HEIGHT,
  LEVELS,
  RIDER_PARTS,
  SCALE_PARTS,
  WIDTH,
  fluidPath,
  leverPaths,
  levelPath,
  motionAt,
  needlePath,
  restPose,
  riderAt,
  sightFluid,
  stepMotion,
  trayFill,
  valveBody,
  type Column,
  type Motion,
  type Part,
} from '@/components/iso/figures/tray-columns';
import {
  KNOWLEDGE_INSULATION_CITATION_ID,
  LAYER_COUNT,
  TRAINING_STEP_SPEEDUP,
  backboneSupervision,
  gradientBarrier,
  layerStates,
  type Pass,
} from '@/lib/knowledge-insulation';

/**
 * MotInsulation: why Knowledge Insulation walls the language model off
 * from the movement lessons. The stage is a pair of tray columns on one
 * base (components/iso/figures/tray-columns.ts): the wide language-model
 * backbone ("understands words and pictures") and the slim flow-matching
 * action expert ("moves the arm"), joined at every tray by a cross pipe
 * through a one-way check valve. The figure opens on the backward pass
 * with the protection on, so the expert's gradient stands in its own
 * column behind shut valves. The one visible control turns the protection
 * off: the valves pass the gradient into the backbone's trays and the
 * dial on its head counts the backbone trays reached.
 *
 * "Adjust more" holds the pass-depth slider, the forward/backward buttons,
 * the supervision readout and Reset; nothing auto-plays, and a change of
 * pass, protection or depth runs the fluid tray by tray to the new rest
 * pose. "How this was made" holds the stop-gradient and
 * mixture-of-transformers method, FAST tokens, the 2B/300M sizes, the
 * schematic layer count and the sourced 7.5x training-step figure.
 */
type MotInsulationProps = {
  /** Initial pass depth. Default shows the full stack. */
  defaultStep?: number;
  className?: string;
};

const SUPERVISION_LABEL: Record<string, string> = {
  none: 'no gradients (inference)',
  'fast-cross-entropy': 'FAST-token cross-entropy',
  'fast-and-expert': 'FAST-token cross-entropy and expert flow-matching loss',
};

const STAGE_LINK = 'underline-offset-2';
const DRAWER_LANGUAGE_FIGURE = 'https://arxiv.org/html/2505.23705v1#S6.F4.sf2';
const TABLE_BUSSING_FIGURE = 'https://arxiv.org/html/2505.23705v1#S6.F6';

/** The gradient is the one lit fluid; activation reads in the side shade. */
const GRADIENT_FILL = { fill: 'var(--anatomy-lit)', fillOpacity: 0.3 } as const;
const LONGEST_FRAME = 1 / 30;

const still = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && asksForStillness();

/** A part list's static art as elements built once (so a render skips them), and each slot by its name. */
type Art = ReactNode | string;
function artOf(parts: readonly Part[]): Art[] {
  return parts.map((part, index) => {
    if (part.kind === 'slot') return part.name;
    if (part.kind === 'face') return <path key={index} className="iso-shade" data-shade={part.shade} d={part.d} />;
    return <PartView key={index} part={part} />;
  });
}
const BASE_ART = artOf(BASE_PARTS);
const BACKBONE_PLINTH_ART = artOf(BACKBONE_PLINTH);
const BACKBONE_TRAY_ART = BACKBONE_TRAYS.map(artOf);
const BACKBONE_HEAD_ART = artOf(BACKBONE_HEAD);
const GAUGE_ART = artOf(GAUGE_PARTS);
const FAST_ART = artOf(FAST_PARTS);
const LEVEL_ART = LEVELS.map((level) => artOf(level.parts));
const EXPERT_PLINTH_ART = artOf(EXPERT_PLINTH);
const EXPERT_TRAY_ART = EXPERT_TRAYS.map(artOf);
const EXPERT_HEAD_ART = artOf(EXPERT_HEAD);
const SCALE_ART = artOf(SCALE_PARTS);
const RIDER_ART = artOf(RIDER_PARTS);

/** Every live element of the drawing, found once per run by its name. */
function liveParts(svg: SVGSVGElement): Map<string, Element> {
  const parts = new Map<string, Element>();
  svg.querySelectorAll('[data-live]').forEach((el) => {
    const { live, column, index, fluid } = (el as SVGElement).dataset;
    parts.set([live, column, index, fluid].filter((value) => value !== undefined).join(':'), el);
  });
  return parts;
}

/** The live parts of one pose, written straight to the drawing without a React render. */
function drawPose(parts: Map<string, Element>, motion: Motion) {
  const { pose } = motion;
  const set = (key: string, name: string, value: string) => parts.get(key)?.setAttribute(name, value);
  for (const column of ['backbone', 'expert'] as const) {
    for (let index = 0; index < LAYER_COUNT; index++) {
      const fill = trayFill(pose, column, index);
      for (const kind of ['activation', 'gradient'] as const) {
        set(`fluid:${column}:${index}:${kind}`, 'd', fluidPath(column, index, fill[kind]));
        set(`level:${column}:${index}:${kind}`, 'd', levelPath(column, index, fill[kind]));
      }
    }
  }
  for (let index = -1; index < LAYER_COUNT; index++) {
    const lever = parts.get(`lever:${index}`);
    if (!lever) continue;
    const paths = index < 0 ? leverPaths(FAST_HUB, pose.fast) : leverPaths(LEVELS[index]!.hub, pose.valves[index]!);
    writeSolid(lever.querySelector<SVGGElement>('[data-live-part-of="arm"] > g'), paths.arm);
    writeSolid(lever.querySelector<SVGGElement>('[data-live-part-of="weight"] > g'), paths.weight);
  }
  set('needle', 'd', needlePath(pose.seep));
  set('rider', 'transform', riderAt(motion.rider));
  const sight = sightFluid(pose.fast);
  set('fast-fluid', 'd', sight.fill);
  set('fast-surface', 'd', sight.surface);
}

export function MotInsulation({ defaultStep = LAYER_COUNT, className }: MotInsulationProps) {
  const uid = useId();
  const descriptionId = `${uid}-description`;
  const [pass, setPass] = useState<Pass>('backward');
  const [stopGradient, setStopGradient] = useState(true);
  const [step, setStep] = useState(defaultStep);

  const states = layerStates(pass, stopGradient, step);
  const barrier = gradientBarrier(pass, stopGradient);
  const supervision = backboneSupervision(pass, stopGradient);
  const citationFor = useCitationLookup();
  const citation = citationFor(KNOWLEDGE_INSULATION_CITATION_ID);

  const actionColour = roleColour('action');

  // The drawing renders the rest pose; the loop eases from what is on screen to it.
  const rest = restPose(pass, stopGradient, step);
  const restMotion = motionAt(pass, rest);
  const svgRef = useRef<SVGSVGElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const shown = useRef<Motion | null>(null);
  const visible = useInView(stageRef);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const target = restPose(pass, stopGradient, step);
    const from = shown.current;
    const parts = liveParts(svg);
    if (!from || !visible || still()) {
      shown.current = motionAt(pass, target);
      drawPose(parts, shown.current);
      return;
    }
    // Paint what was on screen before the browser shows React's rest pose, then run to it.
    drawPose(parts, from);
    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, LONGEST_FRAME) : 1 / 60;
      last = now;
      const moving = stepMotion(from, target, pass, dt);
      drawPose(parts, from);
      frame = moving ? requestAnimationFrame(loop) : 0;
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [pass, stopGradient, step, visible]);

  // The stage readout is not itself live; a hidden status region speaks it
  // once it settles after the reader acts, as the anatomy stage does, and
  // stays quiet when the depth slider's value text already says its numbers.
  const readoutRef = useRef<HTMLSpanElement>(null);
  const announcerRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const readout = readoutRef.current;
    const status = announcerRef.current;
    if (!readout || !status) return;
    return speakWhenSettled({
      watch: readout,
      scope: readout.closest('[data-figure-frame]') ?? readout,
      status,
      read: () => (readout.textContent ?? '').replace(/\s+/g, ' ').trim(),
    });
  }, []);

  function toggleStopGradient() {
    // The toggle only has meaning in the backward view, so switching it
    // moves the diagram there (the expected interaction path).
    setStopGradient((on) => !on);
    setPass('backward');
  }

  function reset() {
    setPass('backward');
    setStopGradient(true);
    setStep(defaultStep);
  }

  let note = 'With the block off, the gradient can cross into the wide column at each active layer.';
  if (pass === 'forward') {
    const active = states.filter(layer => layer.sidewaysAttention).length;
    note = `The expert reads features from ${active} of ${LAYER_COUNT} illustrated backbone layers. The switch applies during the backward pass.`;
  } else if (step === 0) {
    note = 'The backward pass has started. The first layer has yet to receive a gradient.';
  } else if (barrier) {
    note = 'Closed valves keep the action expert’s gradient inside the slim column.';
  }
  const layerCount = `Expert gradients reach ${rest.seep} of ${LAYER_COUNT} illustrated backbone layers.`;
  const readout = `${pass === 'forward' ? 'Forward pass' : barrier ? 'Block on' : 'Block off'} · ${layerCount}`;
  const passDescription = pass === 'forward'
    ? `Forward pass at depth ${step} of ${LAYER_COUNT}. ${note}`
    : `Backward pass at depth ${step} of ${LAYER_COUNT}. ${note} ${layerCount}`;

  /** A geometry module's part list: its static art, built once, with the slots filled from the rest pose. */
  const partsOf = (art: readonly Art[]): ReactNode[] => art.map((node, index) => (typeof node === 'string' ? slotNode(node, index) : node));

  function slotNode(name: string, index: number): ReactNode {
    const fluid = name.match(/^fluid-(backbone|expert)-(\d)$/);
    if (fluid) {
      const column = fluid[1] as Column;
      const tray = Number(fluid[2]);
      const fill = trayFill(rest, column, tray);
      const at = { 'data-column': column, 'data-index': tray };
      return (
        <g key={index}>
          <path {...at} data-live="fluid" data-fluid="activation" className="iso-shade" data-shade={0} d={fluidPath(column, tray, fill.activation)} />
          <path {...at} data-live="level" data-fluid="activation" className="iso-line" data-tone="mid" d={levelPath(column, tray, fill.activation)} />
          <path {...at} data-live="fluid" data-fluid="gradient" data-lit-part="gradient" style={GRADIENT_FILL} d={fluidPath(column, tray, fill.gradient)} />
          <path {...at} data-live="level" data-fluid="gradient" data-lit-part="gradient" className="iso-line" data-tone="lit" d={levelPath(column, tray, fill.gradient)} />
        </g>
      );
    }
    const body = name.match(/^body-(\d)$/);
    if (body) {
      const level = Number(body[1]);
      const lit = pass === 'forward' && rest.valves[level]! > 0;
      return (
        <g key={index} data-lit-part={lit ? 'open-valves' : undefined}>
          <Solid paths={valveBody(level)} tone="hi" lit={lit} />
        </g>
      );
    }
    if (name === 'needle') {
      return <path key={index} data-live="needle" data-testid="gradient-needle" className="iso-line" data-tone="hi" data-free="" style={{ strokeWidth: 1.1 }} d={needlePath(rest.seep)} />;
    }
    if (name === 'fast-lever') return lever(-1, rest.fast, false, index);
    if (name === 'fast-fluid') {
      // The FAST feed carries action tokens, so it shows in the action role's ink.
      const sight = sightFluid(rest.fast);
      return (
        <g key={index}>
          <path data-live="fast-fluid" style={{ fill: actionColour, fillOpacity: 0.16 }} d={sight.fill} />
          <path data-live="fast-surface" className="iso-line" style={{ stroke: actionColour }} d={sight.surface} />
        </g>
      );
    }
    return null;
  }

  /** A check valve's lever and counterweight (index -1 is the FAST feed's), drawn at the rest pose. */
  function lever(level: number, open: number, lit: boolean, key: number | string): ReactNode {
    const hub = level < 0 ? FAST_HUB : LEVELS[level]!.hub;
    const paths = leverPaths(hub, open);
    return (
      <g key={key} data-live="lever" data-index={level} data-lit-part={lit ? 'open-valves' : undefined}>
        <g data-live-part-of="arm">
          <LiveSolid paths={paths.arm} tone="hi" lit={lit} />
        </g>
        <g data-live-part-of="weight">
          <LiveSolid paths={paths.weight} tone="hi" lit={lit} />
        </g>
        <Solid paths={paths.cap} tone="hi" lit={lit} />
        <Dots points={[paths.pin]} size={0.5} tone="hi" />
      </g>
    );
  }

  const tray = (column: Column, index: number, art: readonly Art[]) => {
    const active = column === 'backbone' ? states[index]!.backboneActive : states[index]!.expertActive;
    return (
      <g key={`${column}-${index}`} data-testid={`${column}-layer-${index}`} data-active={active ? 'true' : 'false'}>
        {partsOf(art)}
      </g>
    );
  };

  return (
    <InstrumentFigure
      figureId="mot-insulation"
      className={className}
      kicker="Knowledge insulation"
      heading="Where the action expert’s gradients go"
      controls={
        <button
          data-brand-control-id="control:selection"
          data-testid="mot-protect"
          id="expert-gradient-switch"
          type="button"
          aria-pressed={stopGradient}
          onClick={toggleStopGradient}
          className={`${INSTRUMENT_TOGGLE_CLASS} scroll-mt-24`}
        >
          Block expert gradients · {stopGradient ? 'On' : 'Off'}
        </button>
      }
      adjust={
        <>
          <ControlField>
            <ControlLabel
              htmlFor="mot-depth"
              value={
                <span data-testid="step-readout">
                  {step} / {LAYER_COUNT}
                </span>
              }
            >
              Pass depth
            </ControlLabel>
            <input
              id="mot-depth"
              type="range"
              data-brand-control-id="control:input"
              min={0}
              max={LAYER_COUNT}
              step={1}
              value={step}
              onChange={(e) => setStep(Number(e.target.value))}
              aria-label="Pass depth"
              aria-valuetext={`${step} of ${LAYER_COUNT} layers`}
              className={INSTRUMENT_SLIDER_CLASS}
            />
          </ControlField>
          <div role="group" aria-label="Select the pass direction" className="flex flex-wrap gap-1">
            {(['forward', 'backward'] as const).map((p) => (
              <button
                data-brand-control-id="control:selection"
                key={p}
                type="button"
                aria-pressed={p === pass}
                onClick={() => setPass(p)}
                className={INSTRUMENT_TOGGLE_CLASS}
              >
                {p} pass
              </button>
            ))}
          </div>
          <InstrumentReadout className="basis-full">
            Backbone action losses:{' '}
            <span data-testid="supervision-readout">{SUPERVISION_LABEL[supervision]}</span>
          </InstrumentReadout>
          <InstrumentReset onClick={reset} />
        </>
      }
      stage={
        <FigureStage
          data-anatomy-stage=""
          style={{ ['--anatomy-view-width' as string]: `${WIDTH}px` }}
          footer={
            <>
              <span
                ref={readoutRef}
                data-figure-readout=""
                data-readout=""
                role="meter"
                aria-label="Illustrated backbone layers reached by expert gradients"
                aria-valuemin={0}
                aria-valuemax={LAYER_COUNT}
                aria-valuenow={rest.seep}
                aria-valuetext={readout}
                className="basis-full font-sans text-base font-medium leading-normal tabular-nums text-text"
              >
                <span data-testid="gradient-readout">{readout}</span>
              </span>
              <span data-anatomy-hint="" className="basis-full font-sans text-sm leading-normal text-text-dim">
                <span data-figure-annotation="">{note}</span>
              </span>
              <span ref={announcerRef} role="status" data-anatomy-announcer="" data-pagefind-ignore className="sr-only" />
              <StageLegend className="basis-full text-text-dim" data-testid="mot-legend">
                <span>Wide column · vision-language backbone</span>
                <span>Slim column · action expert</span>
                <span>One tray per illustrated layer</span>
              </StageLegend>
            </>
          }
        >
          <div ref={stageRef} className="iso" data-anatomy-drawing="">
            <Stage className="iso-stage">
              <svg
                ref={svgRef}
                className="iso-svg"
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                role="img"
                aria-label="Mixture-of-Transformers diagram showing the backbone and action expert"
                aria-describedby={descriptionId}
                focusable="false"
                data-testid="mot-diagram"
              >
                <g key="base">{partsOf(BASE_ART)}</g>
                <g key="backbone" data-part="backbone">
                  {partsOf(BACKBONE_PLINTH_ART)}
                  {BACKBONE_TRAY_ART.map((art, index) => tray('backbone', index, art))}
                  {partsOf(BACKBONE_HEAD_ART)}
                </g>
                <g key="gauge" data-part="gradient-depth-dial">
                  {partsOf(GAUGE_ART)}
                </g>
                <g key="fast" data-part="fast-feed" data-testid={rest.fast > 0 ? 'fast-loss-label' : undefined} data-open={rest.fast > 0 ? 'true' : 'false'}>
                  {partsOf(FAST_ART)}
                </g>
                <g key="valves" data-part="check-valves" data-testid={barrier ? 'gradient-barrier' : undefined}>
                  {LEVEL_ART.map((art, index) => {
                    const s = states[index]!;
                    const testId = s.sidewaysAttention ? `attention-${index}` : s.gradientCrosses ? `gradient-cross-${index}` : undefined;
                    const valve = barrier ? 'shut' : rest.valves[index]! > 0 ? 'open' : 'idle';
                    return (
                      <g key={index} data-testid={testId} data-valve={valve} data-level={index}>
                        {partsOf(art)}
                      </g>
                    );
                  })}
                  {LEVELS.map((_, index) => lever(index, rest.valves[index]!, pass === 'forward' && rest.valves[index]! > 0, `lever-${index}`))}
                </g>
                <g key="expert" data-part="expert">
                  {partsOf(EXPERT_PLINTH_ART)}
                  {EXPERT_TRAY_ART.map((art, index) => tray('expert', index, art))}
                  {partsOf(EXPERT_HEAD_ART)}
                </g>
                <g key="scale" data-part="depth-scale">
                  {partsOf(SCALE_ART)}
                  <g data-live="rider" transform={riderAt(restMotion.rider)}>
                    {partsOf(RIDER_ART)}
                  </g>
                </g>
              </svg>
            </Stage>
          </div>
        </FigureStage>
      }
      caption="The backbone learns to predict discrete action tokens in both training settings."
      method={
        <>
          <p>
            Each column shows {LAYER_COUNT} layers. Their cross-sections compare the 2B language model
            inside PaliGemma with the 300M action expert. The FAST action token loss reaches the backbone in both settings.
            Opening the valves adds the expert’s flow-matching gradient.
          </p>
          <p>
            On table bussing, π0 needed{' '}
            <span data-testid="speedup-readout">
              {TRAINING_STEP_SPEEDUP} times as many training steps
            </span>{' '}
            as π0.5 + KI to reach similar performance.
            {citation && (
              <>
                {' '}
                <a
                  data-brand-control-id="control:link-focus"
                  href={TABLE_BUSSING_FIGURE}
                  target="_blank"
                  rel="noopener"
                  className={STAGE_LINK}
                >
                  {citation.label}, Figure 6
                </a>
              </>
            )}
          </p>
          <ChartDescription
            id={descriptionId}
            form="state"
            summary="Current MoT pass"
            description={passDescription}
            states={[
              { label: 'pass', value: pass },
              { label: 'depth', value: `${step} / ${LAYER_COUNT}` },
              { label: 'stop-gradient', value: stopGradient ? 'on' : 'off' },
              { label: 'supervision', value: SUPERVISION_LABEL[supervision] },
              { label: 'backbone layers reached by expert gradients', value: `${rest.seep} of ${LAYER_COUNT} illustrated layers` },
            ]}
          />
        </>
      }
      source={
        <>
          Driess et al. measured{' '}
          <a data-brand-control-id="control:link-focus" className={STAGE_LINK} href={DRAWER_LANGUAGE_FIGURE}>
            instruction following in the drawer task
          </a>{' '}
          and{' '}
          <a data-brand-control-id="control:link-focus" className={STAGE_LINK} href={TABLE_BUSSING_FIGURE}>
            training steps on table bussing
          </a>.
        </>
      }
    />
  );
}
