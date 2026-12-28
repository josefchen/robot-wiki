'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { AnimatedElement, AnimatedGroup } from '@/components/motion/animated';
import { clamp01 } from '@/components/motion/easing';
import { useSceneTime, useStaticTime } from '@/components/motion/scene-context';
import { SceneMount } from '@/components/motion/scene-mount';
import { StageSvg } from '@/components/motion/stage';
import { beatSpans, locate, type SceneDefinition } from '@/components/motion/timeline';
import { LegendItem } from '@/components/ui/instrument';
import { Dots, Line, Solid, Wire } from '@/components/iso/react/draw';
import {
  BALANCE_GRIP_N,
  BALANCED_SECONDS,
  BRAKING_SECONDS,
  CONTACT,
  EXTRA_LOAD_N,
  FINGER_PARTS,
  GLASS_MOUTH,
  GLASS_OUTLINE,
  GLASS_PATHS,
  GLASS_SEAMS,
  GLASS_START,
  GRIP_BEZEL,
  GRIP_DIAL_MATRIX,
  GRIP_DIAL_R,
  GRIP_FACE,
  GRIP_HOLD_N,
  GRIP_REGRIP_N,
  PARTS,
  RESPONSE_SECONDS,
  SIGHT,
  SLIDE_MARK,
  SLIDE_MM,
  SLIP_DIAL_MATRIX,
  SLIP_DIAL_R,
  SLIP_FACE,
  VIEW_BOX,
  fingerShift,
  glassMotion,
  glassShift,
  gripDialDegrees,
  needlePath,
  padAt,
  plungerAt,
  slipDialDegrees,
  squeezeFor,
  threadsAt,
  type Part,
  type Slot,
} from '@/components/iso/figures/slip-test-stand';
import type { SolidPaths } from '@/components/iso/iso-kit';

/**
 * Tactile slip: a two-finger robot hand holds a glass while a camera looks
 * on from the side. The fingers hide the contact points from the camera,
 * so when the glass slips only the fingertip sensors notice; they trigger
 * a firmer grip. In the poster the glass rests lower on the stand's dial,
 * the fingertip pads are lit and the grip dial
 * reads the firmer squeeze. Status: schematic.
 *
 * The stage is a slip test stand (the isometric figure kit,
 * components/iso/figures/slip-test-stand.ts): a parallel gripper hangs from
 * a column and holds a glass tumbler between two fingertip pads; a camera
 * on a post looks along the line the fingers close on, so it sees only the
 * back of the near finger; a dial indicator rests its plunger on the rim
 * and reads the slide; each pad carries touch cells on the face that presses
 * on the glass. The glass and the near pad are drawn clear, so both faces
 * show. The glass is the held-object mark and the two sets of cells are the
 * touch marks, in their reviewed roles; the part to watch in each beat is the
 * one lit part. Once the glass moves, a dashed outline stays where it started,
 * and once it stops, an arrow gives the distance to scale.
 */
export const TACTILE_SLIP_SCENE: SceneDefinition = {
  id: 'tactile-slip',
  title: 'Touch catches a slipping glass',
  kicker: 'Tactile sensing',
  headline: 'How much grip stops a sliding glass?',
  beats: [
    {
      id: 'grasp',
      caption: 'Each pad presses inward with 4 N. Friction holds the glass still. The near finger hides the contact from the camera.',
    },
    {
      id: 'slip',
      duration: 'long',
      linear: true,
      caption: 'An extra 0.8 N pulls down. The glass picks up speed while the grip stays at 4 N per pad. The fingertips sense the slide.',
    },
    {
      id: 'touch',
      linear: true,
      caption: 'Friction balances the downward load. The glass keeps sliding at 45 mm/s. The left dial turns while the grip dial stays still.',
    },
    {
      id: 'recap',
      linear: true,
      caption:
        'At 6 N per pad, friction slows the glass to a stop 3.1 mm lower. The pads keep that grip to hold it there.',
    },
  ],
};

/** The method note: what the scene is and what it does not claim. */
export const TACTILE_SLIP_METHOD_NOTE =
  `The schematic uses a 300 g glass and a friction coefficient of 0.4 at each pad for both sliding and holding. A steady ${EXTRA_LOAD_N} N pull adds to the weight. The controller waits ${RESPONSE_SECONDS * 1000} ms before balancing the load, then another ${BALANCED_SECONDS * 1000} ms before braking. These chosen delays set the stopping distance. Playback slows each step. Once the glass rests, friction supports just the downward load. The sensors sit on the faces that press on the glass, so the glass and the near pad are drawn see-through.`;

const SPANS = beatSpans(TACTILE_SLIP_SCENE.beats);
const progress = (t: number, index: number) =>
  clamp01((t - SPANS[index].start) / SPANS[index].duration);

const r2 = (value: number) => Number(value.toFixed(2));

export function tactileSlipFrame(t: number) {
  const beat = locate(SPANS, t).index;
  const grip = [GRIP_HOLD_N, GRIP_HOLD_N, BALANCE_GRIP_N, GRIP_REGRIP_N][beat];
  const slip = progress(t, 1);
  const motion = glassMotion(
    slip * RESPONSE_SECONDS,
    progress(t, 2) * BALANCED_SECONDS,
    Math.min(2 * progress(t, 3), 1) * BRAKING_SECONDS,
  );
  const correction = (grip - GRIP_HOLD_N) / (GRIP_REGRIP_N - GRIP_HOLD_N);
  return { ...motion, beat, grip, slip, correction, sliding: motion.speedMmPerSecond > 0 };
}

/** Highlight the contact once slip is detected, without a fictitious oscillating signal. */
const touchOpacity = (t: number) => {
  return t <= SPANS[0].end ? 0.3 : 1;
};

/** The one lit part, beat by beat: the camera's line of sight, the slip dial's needle, then the fingertip pads. */
const litIn = (part: 'sight' | 'needle' | 'pads', t: number) => {
  const beat = locate(SPANS, t).index;
  const which = beat === 0 ? 'sight' : beat === 1 ? 'needle' : 'pads';
  return which === part ? 'lit' : part === 'sight' ? 'lo' : 'hi';
};

const squeezeAt = (t: number) => squeezeFor(tactileSlipFrame(t).grip);

/** How much of what lies behind them the glass and the near pad cover. */
const CLEAR = 0.35;

/** A solid whose shape changes with scene time (a pad pressed in), drawn like the kit's Solid. A clear one shows what is behind it. */
function LiveSolid({ build, edgeTone, clear = false }: { build: (t: number) => SolidPaths; edgeTone: (t: number) => string; clear?: boolean }) {
  // The seven paths read one build per moment, so the shape is computed once a frame.
  const cache = useRef<{ t: number; paths: SolidPaths | null }>({ t: Number.NaN, paths: null });
  const at = (t: number): SolidPaths => {
    const memo = cache.current;
    if (t !== memo.t || !memo.paths) {
      memo.paths = build(t);
      memo.t = t;
    }
    return memo.paths;
  };
  return (
    <g className="iso-solid">
      <g opacity={clear ? CLEAR : undefined}>
        <AnimatedElement as="path" className="iso-fill" bindings={{ d: (t) => at(t).fill }} />
        {[0, 1, 2, 3].map((shade) => (
          <AnimatedElement key={shade} as="path" className="iso-shade" data-shade={shade} bindings={{ d: (t) => at(t).shades[shade] || 'M0 0' }} />
        ))}
        <AnimatedElement as="path" className="iso-top" bindings={{ d: (t) => at(t).top }} />
      </g>
      <AnimatedElement as="path" className="iso-line iso-crease" data-tone="faint" bindings={{ d: (t) => at(t).crease || 'M0 0' }} />
      <AnimatedElement as="path" className="iso-line iso-bevel" data-tone="faint" bindings={{ d: (t) => at(t).bevel || 'M0 0' }} />
      <AnimatedElement as="path" className="iso-line iso-edge" bindings={{ d: (t) => at(t).outline, 'data-tone': edgeTone }} />
    </g>
  );
}

function PartView({ part }: { part: Exclude<Part, { kind: 'slot' }> }): ReactNode {
  if (part.kind === 'solid') {
    return <Solid paths={part.paths} tone={part.tone} lit={part.lit} crease={part.crease} inner={part.inner ? <Line d={part.inner} tone="faint" /> : undefined} />;
  }
  if (part.kind === 'line') return <Line d={part.d} tone={part.tone} free={part.free} />;
  if (part.kind === 'dots') return <Dots points={part.points} size={part.size} tone={part.tone} />;
  if (part.kind === 'wire') return <Wire from={part.from} to={part.to} via={part.via} tone={part.tone} />;
  if (part.fill === 'paper') return <path className="iso-fill" d={part.d} />;
  return (
    <g>
      <path className="iso-fill" d={part.d} />
      {part.fill === 'top' ? <path className="iso-top" d={part.d} /> : <path className="iso-shade" data-shade={part.fill} d={part.d} />}
    </g>
  );
}

/** A dial drawn in its face plane, its needle turned by `degrees`. */
function DialFace({ face, matrix, r, degrees, tone }: {
  face: { rim: string; minor: string; major: string; arc: string; hub: string };
  matrix: string;
  r: number;
  degrees: (t: number) => number;
  tone: (t: number) => string;
}) {
  return (
    <g transform={matrix}>
      <path className="iso-fill" d={face.rim} />
      <path className="iso-top" d={face.rim} />
      <Line d={face.rim} tone="lo" />
      <Line d={face.arc} tone="faint" />
      <Line d={face.minor} tone="lo" />
      <Line d={face.major} tone="mid" />
      <AnimatedGroup bindings={{ transform: (t) => `rotate(${r2(degrees(t))})` }}>
        {/* The needle's tip stops on the bare face by design. */}
        <AnimatedElement as="path" className="iso-line" data-free="" d={needlePath(r)} bindings={{ 'data-tone': tone }} />
      </AnimatedGroup>
      <path className="iso-fill" d={face.hub} />
      <Line d={face.hub} tone="lo" />
    </g>
  );
}

function SlotView({ slot }: { slot: Slot }): ReactNode {
  switch (slot) {
    case 'finger-far':
    case 'finger-near': {
      const side = slot === 'finger-far' ? -1 : 1;
      return (
        <AnimatedGroup data-scene-part={`${slot === 'finger-far' ? 'far' : 'near'}-finger`} bindings={{ transform: (t) => fingerShift(side, squeezeAt(t)) }}>
          {(side < 0 ? FINGER_PARTS.far : FINGER_PARTS.near).map((part, index) => (part.kind === 'slot' ? null : <PartView key={index} part={part} />))}
          {side > 0 ? (
            // The camera's line of sight lands on the back of the near finger, which hides the contact.
            <g data-scene-part="camera-sight">
              <AnimatedElement as="path" className="iso-line" d={`M${SIGHT.from[0].toFixed(1)} ${SIGHT.from[1].toFixed(1)}L${SIGHT.to[0].toFixed(1)} ${SIGHT.to[1].toFixed(1)}`} bindings={{ 'data-tone': (t) => litIn('sight', t) }} />
              <circle className="iso-wire-end" cx={SIGHT.to[0].toFixed(1)} cy={SIGHT.to[1].toFixed(1)} r={1.2} />
            </g>
          ) : null}
        </AnimatedGroup>
      );
    }
    case 'pad-far':
    case 'pad-near': {
      const side = slot === 'pad-far' ? -1 : 1;
      return (
        <g data-scene-part={`${side < 0 ? 'far' : 'near'}-pad`}>
          {side > 0 ? (
            // The near pad's pressing face is on its hidden side and shows through the pad.
            <>
              <PartView part={{ kind: 'face', d: CONTACT.near.face, fill: 0 }} />
              <Line d={CONTACT.near.face} />
            </>
          ) : null}
          <LiveSolid build={(t) => padAt(side, squeezeAt(t))} edgeTone={(t) => litIn('pads', t)} clear={side > 0} />
        </g>
      );
    }
    case 'taxels-far':
    case 'taxels-near': {
      const far = slot === 'taxels-far';
      return (
        <AnimatedElement
          as="path"
          data-scene-mark={far ? 'left-touch' : 'right-touch'}
          data-legend-series="contact-signal"
          d={(far ? CONTACT.far : CONTACT.near).dots}
          fill="var(--role-measurement-stage)"
          bindings={{ opacity: touchOpacity }}
        />
      );
    }
    case 'glass-start':
      return (
        <AnimatedGroup data-scene-part="glass-start" data-legend-series="held-object-start" bindings={{ opacity: (t) => (t <= SPANS[0].end ? 0 : 1) }}>
          <Line d={GLASS_START} dashed />
        </AnimatedGroup>
      );
    case 'glass':
      return (
        <AnimatedGroup data-scene-part="glass" bindings={{ transform: (t) => glassShift(tactileSlipFrame(t).slipMm) }}>
          <g opacity={CLEAR}>
            <path className="iso-fill" d={GLASS_PATHS.fill} />
            {GLASS_PATHS.shades.map((d, shade) => (d ? <path key={shade} className="iso-shade" data-shade={shade} d={d} /> : null))}
          </g>
          <Line d={GLASS_PATHS.crease + GLASS_SEAMS.foot + GLASS_SEAMS.glint} tone="faint" />
          <Line d={GLASS_MOUTH} />
          <path
            data-scene-mark="held-object"
            data-legend-series="held-object"
            d={GLASS_OUTLINE}
            fill="none"
            stroke="var(--role-state-stage)"
            strokeWidth={0.9}
            strokeLinejoin="round"
          />
        </AnimatedGroup>
      );
    case 'slide':
      return (
        // It comes in once the glass has stopped, in the second half of the last beat.
        <AnimatedGroup data-scene-part="slide" bindings={{ opacity: (t) => clamp01(4 * progress(t, 3) - 2) }}>
          <Line d={SLIDE_MARK.start} dashed />
          <Line d={SLIDE_MARK.end} tone="hi" />
          <path d={SLIDE_MARK.arrow} fill="var(--role-state-stage)" />
          <text x={SLIDE_MARK.label[0]} y={SLIDE_MARK.label[1]} dominantBaseline="central" fill="var(--motion-stage-label)">
            {`${SLIDE_MM.toFixed(1)} mm`}
          </text>
        </AnimatedGroup>
      );
    case 'plunger':
      return (
        <g data-scene-part="plunger">
          <LiveSolid build={(t) => plungerAt(tactileSlipFrame(t).slipMm).rod} edgeTone={() => 'mid'} />
          <LiveSolid build={(t) => plungerAt(tactileSlipFrame(t).slipMm).foot} edgeTone={() => 'lo'} />
        </g>
      );
    case 'slip-dial':
      return (
        <g data-scene-part="slip-dial">
          <DialFace face={SLIP_FACE} matrix={SLIP_DIAL_MATRIX} r={SLIP_DIAL_R} degrees={(t) => slipDialDegrees(tactileSlipFrame(t).slipMm)} tone={(t) => litIn('needle', t)} />
        </g>
      );
    case 'grip-dial':
      return (
        <g data-scene-part="grip-dial">
          <Solid paths={GRIP_BEZEL} tone="mid" />
          <AnimatedElement as="path" className="iso-line" data-tone="lo" bindings={{ d: (t) => threadsAt(squeezeAt(t) * 2) }} />
          <DialFace face={GRIP_FACE} matrix={GRIP_DIAL_MATRIX} r={GRIP_DIAL_R} degrees={(t) => gripDialDegrees(tactileSlipFrame(t).grip)} tone={() => 'hi'} />
        </g>
      );
    default:
      return null;
  }
}

function TactileSlipStage() {
  return (
    <div className="iso" data-anatomy-drawing="">
      <StageSvg viewBox={VIEW_BOX} className="iso-svg">
        {PARTS.map((part, index) =>
          part.kind === 'slot' ? <SlotView key={part.slot} slot={part.slot} /> : <PartView key={index} part={part} />,
        )}
      </StageSvg>
    </div>
  );
}

function slipReadout(t: number) {
  const { beat, grip, slipMm, speedMmPerSecond, sliding } = tactileSlipFrame(t);
  if (beat === 0) return `Holding · ${grip} N per pad`;
  if (!sliding) return `Stopped ${slipMm.toFixed(1)} mm lower · ${grip} N per pad`;
  const state = ['Holding', 'Speeding up', 'Steady speed', 'Braking'][beat];
  const speed = speedMmPerSecond < 1 ? '<1' : String(Math.round(speedMmPerSecond));
  return `${state} · ${r2(grip)}\u00a0N\u00a0per\u00a0pad · ${slipMm.toFixed(1)}\u00a0mm\u00a0down · ${speed}\u00a0mm/s`;
}

function SlipReadout() {
  const time = useSceneTime();
  const poster = useStaticTime();
  const node = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (!time) return;
    const apply = (t: number) => {
      const reading = slipReadout(t);
      if (node.current && node.current.textContent !== reading) node.current.textContent = reading;
    };
    apply(time.get());
    return time.on('change', apply);
  }, [time]);
  return <span aria-live="off" ref={node}>{slipReadout(poster)}</span>;
}

export function TactileSlip({ className }: { className?: string }) {
  return (
    <SceneMount
      scene={TACTILE_SLIP_SCENE}
      stage={<TactileSlipStage />}
      anchorId="tactile-slip"
      className={className}
      legend={<>
        <LegendItem series="held-object" swatch={<span aria-hidden className="inline-block h-2.5 w-3 border"
          style={{ borderColor: 'var(--role-state-graphic)' }} />}>glass</LegendItem>
        <LegendItem series="held-object-start" swatch={<span aria-hidden className="inline-block h-2.5 w-3 border border-dashed"
          style={{ borderColor: 'var(--role-reference-graphic)' }} />}>glass at the start</LegendItem>
        <LegendItem series="contact-action" swatch={<span aria-hidden className="inline-block h-3 w-0.5"
          style={{ backgroundColor: 'var(--role-action-graphic)' }} />}>gripper fingers</LegendItem>
        <LegendItem series="contact-signal" swatch={<span aria-hidden className="inline-block size-1.5 rounded-full"
          style={{ backgroundColor: 'var(--role-measurement-graphic)' }} />}>fingertip sensor</LegendItem>
      </>}
      readout={() => <SlipReadout />}
      statusLine="Schematic"
      method={<p>{TACTILE_SLIP_METHOD_NOTE}{' '}
        <a href="https://openstax.org/books/university-physics-volume-1/pages/6-2-friction">How friction changes when an object starts sliding, OpenStax</a>
      </p>}
      textAlternative={`${TACTILE_SLIP_SCENE.title}. ${TACTILE_SLIP_SCENE.beats.map((beat, index) => `Beat ${index + 1}: ${beat.caption}`).join(' ')} ${TACTILE_SLIP_METHOD_NOTE}`}
    />
  );
}

export default TactileSlip;
