'use client';

import { forwardRef, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ChartDescription } from '@/components/ui';
import {
  ControlField,
  ControlLabel,
  INSTRUMENT_SECONDARY_CONTROL_CLASS,
  INSTRUMENT_SLIDER_CLASS,
  InstrumentFigure,
  InstrumentReadout,
  InstrumentReset,
  PresetGroup,
  SliderEnds,
} from '@/components/ui/instrument';
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { Dots, Line, Solid, Wire } from '@/components/iso/react/draw';
import { Stage, asksForStillness } from '@/components/iso/react/live';
import type { SolidPaths, Tone } from '@/components/iso/iso-kit';
import {
  FORCE_FACE,
  LAMPS,
  PARTS,
  RIGHT_ARM,
  SLED_PARTS,
  SLOW,
  SPEED_FACE,
  VIEW_BOX,
  WIDTH,
  armParts,
  cellRun,
  fieldAt,
  forceNeedle,
  forceNeedleDegrees,
  restPose,
  ridersAt,
  sledShift,
  speedNeedle,
  speedNeedleDegrees,
  ENTRANCE_M,
  type CellPose,
  type Part,
  type Phase,
} from '@/components/iso/figures/cobot-cell';
import {
  CONTACT_LIMIT_LABEL,
  CONTACT_LIMIT_N,
  DEFAULT_HUMAN_SPEED_M_S,
  DEFAULT_MODE,
  DEFAULT_ROBOT_SPEED_M_S,
  HUMAN_SPEED_RANGE,
  INTRUSION_MARGIN_M,
  POSITION_UNCERTAINTY_M,
  REACTION_TIME_S,
  ROBOT_DECELERATION_M_PER_S2,
  ROBOT_SPEED_RANGE,
  WORKCELL_SEPARATION_M,
  forceLimitedSpeedMs,
  formatForce,
  formatMetres,
  formatSpeed,
  modeById,
  peakContactForceN,
  protectiveSeparationM,
  separationTerms,
  verdict,
  type ModeId,
} from '@/lib/safety-modes';

/**
 * CollaborativeOperationModes: a cobot cell, a robot arm on a pedestal and a
 * test mannequin on a floor track, shared four ways, once per collaborative
 * operation mode, with the mode's own constraint computed live rather than
 * described.
 *
 * Each mode hands the job of guarding the person to one part of the cell,
 * the lit one: the floor scanner's zone (as wide as the whole cell for a
 * monitored stop, as long as the protective separation distance for speed
 * and separation monitoring), the handle on the robot's wrist (hand
 * guiding), or the bump gauge's needle (power and force limiting). The
 * drawing and the run come from components/iso/figures/cobot-cell.ts; the
 * numbers come from lib/safety-modes, unchanged.
 *
 * The contact-force limit and its label come from lib/force-limits through
 * lib/safety-modes, the same module the impedance lab on /classical/control
 * renders, so the two pages cannot drift apart.
 *
 * The main view speaks in words: the gap the robot must keep, laid on the
 * floor ruler as its four parts and named under the drawing, or how hard a
 * the modeled impact compares with the study reference. The formula, the exact readouts in
 * metres and newtons, the per-mode explanation and the teaching choices are
 * in "How this was made". Nothing moves until the reader runs the cell, and
 * under reduced motion a run jumps to its end.
 */

const MODE_PRESETS: ReadonlyArray<{ id: ModeId; label: string }> = [
  { id: 'monitored-stop', label: 'Stops when you step in' },
  { id: 'hand-guiding', label: 'You guide it by hand' },
  { id: 'speed-separation', label: 'Keeps its distance' },
  { id: 'power-force', label: 'Estimates impact force' },
];

/** "1.4 meters" style: the main view's rounded distance in words. */
function metresWords(m: number): string {
  const rounded = Number(m.toFixed(1));
  return `${rounded} ${rounded === 1 ? 'meter' : 'meters'}`;
}

/** A speed in words, with the two defaults glossed as walking paces. */
function speedWords(v: number, defaultGloss?: { at: number; gloss: string }): string {
  if (v === 0) return 'standing still';
  const value = Number(v.toFixed(2));
  const words = `${value} ${value === 1 ? 'meter' : 'meters'} a second`;
  return defaultGloss && v === defaultGloss.at ? `${words}, ${defaultGloss.gloss}` : words;
}

/**
 * The four parts of the gap, in the order they lie on the floor ruler from
 * the tool: the robot's own travel before it stops, the margin, then the
 * person's walk. The swatch draws each rider's look.
 */
const GAP_PARTS = [
  { key: 'robotReactionM', label: 'It keeps moving', swatch: 'robot' },
  { key: 'brakingM', label: 'Braking', swatch: 'robot' },
  { key: 'marginM', label: 'Safety margin', swatch: 'margin' },
  { key: 'humanTravelM', label: 'You walk in while it reacts', swatch: 'walk' },
] as const;

const SWATCH_CLASS: Record<(typeof GAP_PARTS)[number]['swatch'], string> = {
  robot: 'border [border-color:var(--anatomy-mid)] [background:var(--anatomy-shade-1)]',
  margin: 'border [border-color:var(--anatomy-lo)] [background:var(--anatomy-paper)]',
  walk: 'border [border-color:var(--anatomy-hi)] [background:var(--anatomy-shade-0)]',
};

/**
 * The band under the stage. Both readouts stay mounted in one grid cell, the
 * one the mode does not use invisible, so the band keeps the taller one's
 * height in every mode and switching mode never moves the page below.
 */
const READOUT_BAND_CELL = 'pb-1 pt-3 font-sans text-[12px] [grid-area:1/1]';

/** The gap's four parts in words, keyed to the riders on the floor ruler. */
function GapBar({ terms, shown }: { terms: ReturnType<typeof separationTerms>; shown: boolean }) {
  return (
    <div
      data-testid="gap-bar"
      aria-hidden={shown ? undefined : true}
      className={shown ? READOUT_BAND_CELL : `${READOUT_BAND_CELL} invisible`}
    >
      <ul className="m-0! grid list-none grid-cols-1 gap-x-4 gap-y-0.5 p-0! sm:grid-cols-2">
        {GAP_PARTS.map((part) => (
          <li key={part.key} className="m-0! flex items-center gap-1.5 text-text-dim">
            <span aria-hidden="true" className={`inline-block h-1.5 w-3 shrink-0 ${SWATCH_CLASS[part.swatch]}`} />
            {part.label}: <span className="text-text">{terms[part.key].toFixed(2)} meters</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The study behind the long mark on the force gauge. */
function ForceBar({ shown }: { shown: boolean }) {
  return (
    <div
      data-testid="force-bar"
      aria-hidden={shown ? undefined : true}
      className={shown ? READOUT_BAND_CELL : `${READOUT_BAND_CELL} invisible`}
    >
      <p className="m-0 text-text-dim">
        The dial marks the result of one experiment. <span data-testid="force-limit-label">{CONTACT_LIMIT_LABEL}</span>
      </p>
    </div>
  );
}

/** The teaching choices behind every number the figure computes. */
function ModelAssumptions() {
  return (
    <p data-testid="model-assumptions">
      Separation model: S = v_H(T_R + T_S) + v_R T_R + B + (C + Z_R + Z_S), as Marvel and Norcross
      restate it, with C = {formatMetres(INTRUSION_MARGIN_M)}, T_R = {REACTION_TIME_S} s, Z_R + Z_S ={' '}
      {formatMetres(POSITION_UNCERTAINTY_M)}, braking at {ROBOT_DECELERATION_M_PER_S2} m/s² and
      both sliders choosing 0 to 2 m/s in 0.05 m/s steps. Illustrative, not a safety certification.
    </p>
  );
}

/** One named value in the method's numbers list; the value carries the test id. */
function Reading({ label, value, testId }: { label: string; value: string; testId: string }) {
  return (
    <li className="m-0!">
      {label}: <span data-testid={testId}>{value}</span>
    </li>
  );
}

/** One static part of the cell, as the kit draws it. */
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

/**
 * One solid of the arm, rebuilt each frame: it always renders every path
 * (fill, four shades, top, crease, bevel, its seam, outline), so the live
 * code can rewrite each `d` in place without a React render.
 */
const ArmSolid = forwardRef<SVGGElement, { paths: SolidPaths; inner?: string; tone: Tone; lit?: boolean }>(function ArmSolid(
  { paths, inner, tone, lit = false },
  ref,
) {
  return (
    <g ref={ref} className="iso-solid" data-lit={lit ? '' : undefined}>
      <path className="iso-fill" data-arm="fill" d={paths.fill} />
      {[0, 1, 2, 3].map((shade) => (
        <path key={shade} className="iso-shade" data-shade={shade} data-arm={`shade-${shade}`} d={paths.shades[shade] ?? ''} />
      ))}
      <path className="iso-top" data-arm="top" d={paths.top} />
      <path className="iso-line iso-crease" data-tone="faint" data-arm="crease" d={paths.crease} />
      <path className="iso-line iso-bevel" data-tone="faint" data-arm="bevel" d={paths.bevel ?? ''} />
      <path className="iso-line" data-tone="faint" data-arm="inner" d={inner ?? ''} />
      <path className="iso-line iso-edge" data-tone={tone} data-arm="edge" d={paths.outline} />
    </g>
  );
});

function writeArm(group: SVGGElement | null, paths: SolidPaths, inner: string | undefined) {
  if (!group) return;
  const set = (name: string, d: string) => group.querySelector(`[data-arm="${name}"]`)?.setAttribute('d', d);
  set('fill', paths.fill);
  for (let shade = 0; shade < 4; shade++) set(`shade-${shade}`, paths.shades[shade] ?? '');
  set('top', paths.top);
  set('crease', paths.crease);
  set('bevel', paths.bevel ?? '');
  set('inner', inner ?? '');
  set('edge', paths.outline);
}

/** Round rendered numbers so server HTML and hydrated DOM agree. */
const f = (v: number) => Number(v.toFixed(2));

type Lamp = 'stop' | 'wait' | 'run';
const lampOf = (pose: CellPose): Lamp => (pose.stopped ? 'stop' : pose.toolSpeed > 0.005 ? 'run' : 'wait');

/** The stage readout, in plain words, for a mode at a moment of the cell. */
function stageReadout(mode: ModeId, phase: Phase, pose: CellPose, robotSpeed: number, humanSpeed: number): string {
  const separation = protectiveSeparationM(robotSpeed, humanSpeed);
  const force = peakContactForceN(robotSpeed);
  if (mode === 'speed-separation') {
    if (phase === 'setup') return 'you step back out of its zone';
    if (phase === 'walk') return humanSpeed > 0 ? 'you walk in, it keeps working' : 'you stand still, it keeps working';
    if (phase === 'work') return 'you stand still, it keeps working';
    if (phase === 'react') return 'you cross the edge, it reacts';
    if (phase === 'brake') return 'it brakes, you keep walking';
    if (phase === 'stopped') {
      const run = cellRun(mode, robotSpeed, humanSpeed);
      return run.trigger ? `stopped, ${run.trigger.gapM.toFixed(2)} m left between you` : 'it stays stopped while you stand in its zone';
    }
    return `needs ${separation.toFixed(2)} m, you stand at ${WORKCELL_SEPARATION_M.toFixed(2)} m`;
  }
  if (mode === 'monitored-stop') {
    if (phase === 'out') return 'you walk out, it holds still';
    if (phase === 'work') return 'you are outside the cell, it works';
    if (phase === 'in') return 'you walk back in';
    if (phase === 'brake') return 'you step into the cell, it stops';
    return pose.stopped ? 'you are inside the cell, it holds still' : 'it works';
  }
  if (mode === 'hand-guiding') {
    if (phase === 'push') return 'you push its handle, it follows';
    if (phase === 'held') return 'you stop pushing, it holds still';
    return 'it moves only while you guide it';
  }
  if (phase === 'setup') return 'it backs off to its fixture';
  if (phase === 'approach') return `the tool approaches the pad at ${speedWords(robotSpeed)}`;
  return `modeled peak ${Math.round(force)} newtons`;
}

const HINTS: Record<ModeId, string> = {
  'monitored-stop': "Lit: the scanner's zone, the whole cell",
  'hand-guiding': "Lit: the handle on the robot's wrist",
  'speed-separation': "Lit: the scanner's zone",
  'power-force': "Lit: the bump gauge's needle",
};

type RunState = 'idle' | 'running' | 'done';

interface Refs {
  sled: SVGGElement | null;
  rightArm: SVGGElement | null;
  arm: Array<SVGGElement | null>;
  speedNeedle: SVGGElement | null;
  forceNeedle: SVGGElement | null;
}

export function CollaborativeOperationModes({ className }: { className?: string }) {
  const uid = useId();
  const descriptionId = `${uid}-description`;
  const [modeId, setModeId] = useState<ModeId>(DEFAULT_MODE);
  const [robotSpeed, setRobotSpeed] = useState(DEFAULT_ROBOT_SPEED_M_S);
  const [humanSpeed, setHumanSpeed] = useState(DEFAULT_HUMAN_SPEED_M_S);
  const [runState, setRunState] = useState<RunState>('idle');
  const [live, setLive] = useState<{ phase: Phase; lamp: Lamp }>({ phase: 'rest', lamp: 'run' });

  const mode = modeById(modeId);
  const terms = separationTerms(robotSpeed, humanSpeed);
  const separation = protectiveSeparationM(robotSpeed, humanSpeed);
  const force = peakContactForceN(robotSpeed);
  const outcome = verdict(robotSpeed, humanSpeed);
  const referenceSpeed = forceLimitedSpeedMs();
  const walkingMode = modeId === 'speed-separation' || modeId === 'monitored-stop';

  // The still pose shows each mode's point; a finished run holds its last moment.
  const rest = restPose(modeId, robotSpeed, humanSpeed);
  const run = cellRun(modeId, robotSpeed, humanSpeed);
  const end = run.at(run.duration);
  const held = runState === 'done' ? end : rest;
  const phase: Phase = runState === 'running' ? live.phase : held.phase;
  const lamp: Lamp = runState === 'running' ? live.lamp : lampOf(held);

  const refs = useRef<Refs>({ sled: null, rightArm: null, arm: [], speedNeedle: null, forceNeedle: null });
  const pose = useRef<CellPose>(rest);

  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!preference) return;
    // A hidden or busy tab may have no animation frame on which to settle the replay.
    const settle = (event: MediaQueryListEvent) => {
      if (event.matches) setRunState(current => current === 'running' ? 'done' : current);
    };
    preference.addEventListener('change', settle);
    return () => preference.removeEventListener('change', settle);
  }, []);

  useEffect(() => {
    const r = refs.current;
    const place = (p: CellPose) => {
      pose.current = p;
      const shift = sledShift(p.personX);
      r.sled?.setAttribute('transform', shift);
      r.rightArm?.setAttribute('transform', shift);
      armParts(p.toolX, p.toolZ, modeId, p.roll).forEach((part, index) => writeArm(r.arm[index] ?? null, part.paths, part.inner));
      r.speedNeedle?.setAttribute('transform', `rotate(${f(speedNeedleDegrees(p.toolSpeed))})`);
      r.forceNeedle?.setAttribute('transform', `rotate(${f(forceNeedleDegrees(p.forceN))})`);
    };
    const cell = cellRun(modeId, robotSpeed, humanSpeed);
    if (runState === 'done') {
      place(cell.at(cell.duration));
      return;
    }
    let frame = 0;
    let last = 0;
    if (runState === 'running') {
      let clock = 0;
      let shown = { phase: '' as Phase | '', lamp: '' as Lamp | '' };
      const tick = (now: number) => {
        if (asksForStillness()) {
          place(cell.at(cell.duration));
          setRunState('done');
          return;
        }
        const dt = last ? Math.min(now - last, 64) / 1000 : 1 / 60;
        last = now;
        clock = Math.min(cell.duration, clock + dt / SLOW);
        const p = cell.at(clock);
        place(p);
        const lampNow = lampOf(p);
        if (p.phase !== shown.phase || lampNow !== shown.lamp) {
          shown = { phase: p.phase, lamp: lampNow };
          setLive({ phase: p.phase, lamp: lampNow });
        }
        if (clock >= cell.duration) {
          setRunState('done');
          return;
        }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
    }
    // Idle: ease from wherever the cell is to the still pose of the current settings.
    const target = restPose(modeId, robotSpeed, humanSpeed);
    if (asksForStillness()) {
      place(target);
      return;
    }
    const tick = (now: number) => {
      if (asksForStillness()) {
        place(target);
        return;
      }
      const dt = last ? Math.min(now - last, 64) / 1000 : 1 / 60;
      last = now;
      const k = 1 - Math.exp(-dt / 0.3);
      const c = pose.current;
      const next: CellPose = {
        toolX: c.toolX + (target.toolX - c.toolX) * k,
        toolZ: c.toolZ + (target.toolZ - c.toolZ) * k,
        toolSpeed: c.toolSpeed + (target.toolSpeed - c.toolSpeed) * k,
        personX: c.personX + (target.personX - c.personX) * k,
        forceN: c.forceN + (target.forceN - c.forceN) * k,
        stopped: target.stopped,
        roll: c.roll + (target.roll - c.roll) * k,
        phase: 'rest',
      };
      const settled =
        Math.abs(next.toolX - target.toolX) < 1e-4 &&
        Math.abs(next.toolZ - target.toolZ) < 1e-4 &&
        Math.abs(next.personX - target.personX) < 1e-4 &&
        Math.abs(next.toolSpeed - target.toolSpeed) < 1e-3 &&
        Math.abs(next.roll - target.roll) < 1e-3 &&
        Math.abs(next.forceN - target.forceN) < 0.05;
      place(settled ? target : next);
      if (!settled) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [runState, modeId, robotSpeed, humanSpeed]);

  /** Any choice ends a run and eases the cell to the new still pose. */
  const choose = (next: () => void) => {
    setRunState('idle');
    next();
  };

  const reset = () => {
    setRunState('idle');
    setModeId(DEFAULT_MODE);
    setRobotSpeed(DEFAULT_ROBOT_SPEED_M_S);
    setHumanSpeed(DEFAULT_HUMAN_SPEED_M_S);
  };

  const chartSummary =
    mode.readout === 'separation'
      ? `At ${formatSpeed(robotSpeed)} robot speed and ${formatSpeed(humanSpeed)} operator approach, the protective separation distance is ${formatMetres(separation)}. The drawn cell allows ${formatMetres(WORKCELL_SEPARATION_M)}. The gap includes ${formatMetres(terms.humanTravelM)} of operator travel, ${formatMetres(terms.robotReactionM)} before braking, ${formatMetres(terms.brakingM)} of braking and ${formatMetres(terms.marginM)} of margin and position uncertainty.`
      : mode.readout === 'force'
        ? `The model predicts a peak of ${formatForce(force)} at ${formatSpeed(robotSpeed)}. The gauge mark is the ${formatForce(CONTACT_LIMIT_N)} study reference for a brief wedge impact on the thigh.`
        : modeId === 'hand-guiding'
          ? 'The arm follows the handle as the operator pushes it. When the hand stops, the arm holds its position.'
          : 'The robot holds still while a person is inside the cell. After the person leaves, the robot can move again.';

  const plainReadout =
    mode.readout === 'separation'
      ? outcome.separationSatisfied
        ? `At this speed the robot needs a gap of about ${metresWords(separation)}; you are ${metresWords(WORKCELL_SEPARATION_M)} away, so it keeps working.`
        : `At this speed the robot needs a gap of about ${metresWords(separation)}, more than the ${metresWords(WORKCELL_SEPARATION_M)} to you, so it stops.`
      : mode.readout === 'force'
        ? `The simulated impact reaches ${Math.round(force)} newtons, ${outcome.forceSatisfied ? 'at or below' : 'above'} the study reference.`
        : modeId === 'monitored-stop'
          ? 'The robot stands still while you are in the cell, so no gap or force limit applies.'
          : 'The robot moves only while you guide it, so no gap or force limit applies.';

  const zone = modeId === 'speed-separation' ? fieldAt(separation) : modeId === 'monitored-stop' ? fieldAt(ENTRANCE_M) : null;
  const riders = modeId === 'speed-separation' ? ridersAt(terms) : null;
  const limit = FORCE_FACE.bandOf(CONTACT_LIMIT_N);
  const armNow = armParts(held.toolX, held.toolZ, modeId, held.roll);
  const readout = stageReadout(modeId, phase, held, robotSpeed, humanSpeed);

  const slot = (name: string): ReactNode => {
    switch (name) {
      case 'field':
        return zone ? (
          <g data-testid="scanner-zone" data-metres={(zone.x / 100).toFixed(2)}>
            <path className="iso-fill" d={zone.fill} />
            <path className="iso-shade" data-shade={3} d={zone.fill} />
            <Line d={zone.outline} tone="lit" />
            <Solid paths={zone.edge} tone="hi" lit />
          </g>
        ) : null;
      case 'riders':
        return riders ? (
          <g data-testid="gap-riders" data-terms={[terms.robotReactionM, terms.brakingM, terms.marginM, terms.humanTravelM].map((m) => m.toFixed(2)).join(' ')}>
            {riders.reaction ? <Solid paths={riders.reaction} tone="mid" /> : null}
            {riders.braking ? <Solid paths={riders.braking} tone="mid" /> : null}
            {riders.margin ? <Solid paths={riders.margin} tone="lo" /> : null}
            {riders.walk ? <Solid paths={riders.walk} tone="hi" /> : null}
          </g>
        ) : null;
      case 'speed-needle':
        return (
          <g transform={SPEED_FACE.matrix} data-testid="speed-dial">
            <path className="iso-fill" d={SPEED_FACE.face} />
            <path className="iso-top" d={SPEED_FACE.face} />
            <Line d={SPEED_FACE.rim} tone="lo" />
            <Line d={SPEED_FACE.arc} tone="lo" />
            <Line d={SPEED_FACE.minor} tone="lo" />
            <Line d={SPEED_FACE.major} tone="mid" />
            <g ref={(el) => { refs.current.speedNeedle = el; }} transform={`rotate(${f(speedNeedleDegrees(held.toolSpeed))})`}>
              <Line d={speedNeedle()} tone="hi" free />
            </g>
            <path className="iso-fill" d={SPEED_FACE.hub} />
            <Line d={SPEED_FACE.hub} tone="lo" />
          </g>
        );
      case 'lamps':
        return (
          <g data-testid="stack-light" data-lamp={lamp}>
            {(['run', 'wait', 'stop'] as const).map((name) => (
              <Solid key={name} paths={LAMPS[name].paths} tone={lamp === name ? 'hi' : 'lo'} inner={<Line d={LAMPS[name].inner} tone="faint" />} />
            ))}
            <Solid paths={LAMPS.cap} tone="mid" />
          </g>
        );
      case 'sled':
        return (
          <g ref={(el) => { refs.current.sled = el; }} transform={sledShift(held.personX)} data-testid="mannequin-sled">
            {SLED_PARTS.map((part, index) =>
              part.kind === 'slot' ? (
                <g key="force-dial" transform={FORCE_FACE.matrix} data-testid="bump-gauge" data-newtons={Math.round(force)}>
                  <path className="iso-fill" d={FORCE_FACE.face} />
                  <path className="iso-top" d={FORCE_FACE.face} />
                  <Line d={FORCE_FACE.rim} tone="lo" />
                  <path className="iso-shade" data-shade={1} d={limit.band} />
                  <Line d={limit.band} tone="lo" />
                  <Line d={FORCE_FACE.arc} tone="lo" />
                  <Line d={FORCE_FACE.minor} tone="lo" />
                  <Line d={FORCE_FACE.major} tone="mid" />
                  <Line d={limit.mark} tone="hi" />
                  <g ref={(el) => { refs.current.forceNeedle = el; }} transform={`rotate(${f(forceNeedleDegrees(held.forceN))})`}>
                    <Line d={forceNeedle()} tone={modeId === 'power-force' ? 'lit' : 'hi'} free />
                  </g>
                  <path className="iso-fill" d={FORCE_FACE.hub} />
                  <Line d={FORCE_FACE.hub} tone="lo" />
                </g>
              ) : (
                <PartView key={index} part={part} />
              ),
            )}
          </g>
        );
      case 'arm':
        return (
          <g data-testid="cobot-arm">
            {armNow.map((part, index) => (
              <ArmSolid
                key={part.name}
                ref={(el) => { refs.current.arm[index] = el; }}
                paths={part.paths}
                inner={part.inner}
                tone={part.tone}
                lit={part.lit}
              />
            ))}
          </g>
        );
      case 'right-arm':
        return (
          <g ref={(el) => { refs.current.rightArm = el; }} transform={sledShift(held.personX)}>
            {(modeId === 'hand-guiding' ? RIGHT_ARM.reach : RIGHT_ARM.down).map((part, index) =>
              part.kind === 'slot' ? null : <PartView key={index} part={part} />,
            )}
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <InstrumentFigure
      figureId="collaborative-operation-modes"
      className={className}
      kicker="Collaborative robot safety"
      heading={mode.readout === 'force' ? 'How does robot speed change the impact?' : 'How does the robot respond when someone enters?'}
      controls={
        <>
          <PresetGroup<ModeId>
            label="How the workcell responds"
            presets={MODE_PRESETS}
            value={modeId}
            onChange={(id) => choose(() => setModeId(id))}
            testId="mode"
          />
          <ControlField className="w-full basis-full content-start sm:max-w-sm">
            <ControlLabel
              htmlFor="safety-robot-speed"
              value={modeId === 'hand-guiding' ? 'set by the guiding hand' : speedWords(robotSpeed, { at: DEFAULT_ROBOT_SPEED_M_S, gloss: 'a slow walk' })}
            >
              Robot speed
            </ControlLabel>
            <input
              id="safety-robot-speed"
              type="range"
              data-brand-control-id="control:input"
              min={ROBOT_SPEED_RANGE.min}
              max={ROBOT_SPEED_RANGE.max}
              step={ROBOT_SPEED_RANGE.step}
              value={robotSpeed}
              disabled={modeId === 'hand-guiding'}
              onChange={(e) => choose(() => setRobotSpeed(Number(e.target.value)))}
              aria-label={`Robot speed, currently ${speedWords(robotSpeed)}`}
              className={INSTRUMENT_SLIDER_CLASS}
            />
            <SliderEnds low="slow" high="fast" />
          </ControlField>
          <button
            type="button"
            data-brand-control-id="control:secondary-action"
            onClick={() => {
              if (runState === 'running') {
                setRunState('idle');
                return;
              }
              // Reduced motion shows the run's last moment without the motion.
              setLive({ phase: run.at(0).phase, lamp: lampOf(run.at(0)) });
              setRunState(typeof window.matchMedia === 'function' && asksForStillness() ? 'done' : 'running');
            }}
            data-testid="cell-run"
            className={INSTRUMENT_SECONDARY_CONTROL_CLASS}
          >
            {runState === 'running' ? 'Stop' : 'Play the run'}
          </button>
          <InstrumentReadout data-testid="safety-plain-readout" className="basis-full">
            {plainReadout}
          </InstrumentReadout>
        </>
      }
      adjust={
        <>
          <ControlField className="w-full basis-full content-start sm:max-w-sm">
            <ControlLabel
              htmlFor="safety-human-speed"
              value={walkingMode ? speedWords(humanSpeed, { at: DEFAULT_HUMAN_SPEED_M_S, gloss: 'a brisk walk' }) : 'used in the walking modes'}
            >
              Your walking speed
            </ControlLabel>
            <input
              id="safety-human-speed"
              type="range"
              data-brand-control-id="control:input"
              min={HUMAN_SPEED_RANGE.min}
              max={HUMAN_SPEED_RANGE.max}
              step={HUMAN_SPEED_RANGE.step}
              value={humanSpeed}
              disabled={!walkingMode}
              onChange={(e) => choose(() => setHumanSpeed(Number(e.target.value)))}
              aria-label={`Your walking speed (operator approach speed), currently ${speedWords(humanSpeed)}`}
              className={INSTRUMENT_SLIDER_CLASS}
            />
            <SliderEnds low="standing still" high="a jog" />
          </ControlField>
          <InstrumentReset onClick={reset} />
        </>
      }
      stage={
        <AnatomyStage
          viewWidth={WIDTH}
          hint={runState === 'running' ? `Played ${SLOW} times slower than real time` : HINTS[modeId]}
          readout={readout}
          status="illustrative"
          data-testid="cobot-cell-stage"
          data-source-phase={phase}
        >
          <Stage className="iso-stage">
            <svg
              className="iso-svg"
              viewBox={VIEW_BOX}
              role="img"
              focusable="false"
              aria-label={`A robot arm and test mannequin in ${mode.name.toLowerCase()} mode.${mode.readout === 'force' ? ' The gauge compares a modeled impact with the study reference.' : ''}`}
              aria-describedby={descriptionId}
            >
              {PARTS.map((part, index) =>
                part.kind === 'slot' ? <g key={part.slot}>{slot(part.slot)}</g> : <PartView key={index} part={part} />,
              )}
            </svg>
          </Stage>
          <div className="grid">
            <GapBar terms={terms} shown={mode.readout === 'separation'} />
            <ForceBar shown={mode.readout === 'force'} />
          </div>
        </AnatomyStage>
      }
      caption="The cabinet dial shows robot speed. The dial beside the mannequin shows the modeled impact force."
      method={
        <>
          <p data-testid="mode-constraint">
            <span className="font-medium text-text">{mode.name}.</span> {mode.constraint}
          </p>
          <p data-testid="mode-verdict">{outcome.summary}</p>
          <ul className="m-0! grid list-none gap-0.5 p-0!">
            {mode.readout === 'separation' && (
              <>
                <Reading label="Protective separation" testId="separation-readout" value={formatMetres(separation)} />
                <Reading label="Operator travel, v_H(T_R + T_S)" testId="term-human" value={formatMetres(terms.humanTravelM)} />
                <Reading label="Robot travel before braking, v_R T_R" testId="term-reaction" value={formatMetres(terms.robotReactionM)} />
                <Reading label="Braking, B" testId="term-braking" value={formatMetres(terms.brakingM)} />
                <Reading label="Margin and uncertainty, C + Z_R + Z_S" testId="term-margin" value={formatMetres(terms.marginM)} />
              </>
            )}
            {mode.readout === 'force' && (
              <>
                <Reading label="Peak transient contact force" testId="force-readout" value={formatForce(force)} />
                <Reading label="Study reference" testId="force-limit-readout" value={formatForce(CONTACT_LIMIT_N)} />
                <Reading
                  label="Model speed at the study reference"
                  testId="force-limited-speed"
                  value={formatSpeed(referenceSpeed)}
                />
              </>
            )}
            {mode.readout === 'stated' && (
              <Reading label="Constraint" testId="stated-readout" value="no distance or force budget in this mode" />
            )}
          </ul>
          <p>
            The buttons are, in order, monitored stop, hand guiding, speed and separation monitoring, and
            power and force limiting. Runs play {SLOW} times slower than real time.
          </p>
          <ModelAssumptions />
          <ChartDescription
            id={descriptionId}
            form="state"
            open
            summary="Current workcell settings"
            description={chartSummary}
            states={[
              { label: 'mode', value: mode.name },
              ...(modeId === 'hand-guiding' ? [
                { label: 'motion input', value: 'the operator pushes the handle' },
                { label: 'when the hand stops', value: 'the arm holds position' },
              ] : [{ label: 'robot speed setting', value: formatSpeed(robotSpeed) }]),
              ...(walkingMode ? [{ label: 'operator approach', value: formatSpeed(humanSpeed) }] : []),
              ...(mode.readout === 'separation' ? [
                { label: 'protective separation', value: formatMetres(separation) },
                { label: 'workcell separation', value: formatMetres(WORKCELL_SEPARATION_M) },
              ] : []),
              ...(mode.readout === 'force' ? [
                { label: 'modeled peak contact force', value: formatForce(force) },
                { label: 'study reference', value: formatForce(CONTACT_LIMIT_N) },
              ] : []),
            ]}
          />
        </>
      }
      source="Marvel and Norcross describe the separation formula. Han and colleagues measured pain onset. The workcell, speeds and contact spring are illustrative."
    />
  );
}
