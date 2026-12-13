'use client';

import { FigureReplayButton } from '@/components/motion/figure-replay-button';
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChartDescription } from '@/components/ui';
import {
  ControlField,
  ControlLabel,
  INSTRUMENT_SECONDARY_CONTROL_CLASS,
  INSTRUMENT_SLIDER_CLASS,
  InstrumentFigure,
  InstrumentReadout,
  InstrumentReset,
  PlotStage,
  SliderEnds,
} from '@/components/ui/instrument';
import {
  CHART_STROKE,
  CHART_STRUCTURE,
  CHART_TYPE,
  CHART_VIEW_WIDTH,
  roleColour,
} from '@/components/motion/chart';
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { Dots, Line, Solid } from '@/components/iso/react/draw';
import { Stage, asksForStillness } from '@/components/iso/react/live';
import { convexHull, dotsSvg, lineSvg, solidSvg, type Flat } from '@/components/iso/iso-kit';
import {
  EPSILON_FULL,
  HEIGHT as OBJECT_H,
  WIDTH as OBJECT_W,
  carriageInFront,
  carriageParts,
  cordPath,
  eyeBoltParts,
  restStationFor,
  modelPointAt,
  needleDegrees,
  needlePath,
  pullDirection,
  sceneOf,
  shiftBy,
  type Group,
  type Part,
} from '@/components/iso/figures/grasp-test-table';
import {
  CONTACT_POSITION_MAX,
  CONTACT_POSITION_MIN,
  CONTACT_POSITION_STEP,
  DEFAULT_CONTACTS,
  DEFAULT_MU,
  MAX_CONTACTS,
  MIN_CONTACTS,
  PUSH_COUNT,
  analyzeGrasp,
  contactPositionFromPoint,
  inWrenchCone,
  pushAngle,
  resistedPushes,
  suggestContactPosition,
  type Vec3,
} from '@/lib/grasp';

/**
 * GraspWrenchLab: robot fingertips holding a block, drawn as a grasp test
 * table.
 *
 * The block is the lib's unit square, seen on a round test table, and each
 * fingertip is a frictional point contact on a post that the reader drags
 * round the block's sides. The wedge on the block's top at each fingertip
 * is its friction cone, half-angle arctan(mu); the surface slider sets mu.
 * A cord from an eye bolt on the block's edge, on the line through its
 * centre, runs to a force gauge on a carriage that rides the table's rim
 * and pulls toward eight stations, 45 degrees apart:
 * a force through the centre in each direction, the same eight test forces
 * as before. A telltale pin stands up at each station whose pull the
 * contacts cancel with no net twist (resistedPushes in lib/grasp); under
 * force closure every pin is up. The dial reads the Ferrari-Canny epsilon,
 * full at 1.00 and clamped there, and rests on its zero stop exactly when
 * the grip fails. The standing pins are the one lit set: they answer the
 * figure's question, which directions the grip holds. "Run the pull test" walks
 * the carriage round the stations; reduced motion keeps the still pose.
 *
 * The grasp wrench space itself (the hull of cone-edge wrenches in
 * (fx, fy, tau), projected obliquely) sits in "Adjust more" with the
 * numeric contact sliders; the numbers sit in "How this was made".
 *
 * Reproducibility: the scene is a pure function of the contact positions
 * and mu. A dragged fingertip snaps to the sliders' 0.005 perimeter grid,
 * Reset restores the three-contact grasp at mu 0.70, and every rendered
 * coordinate is rounded, so SSR HTML and hydration agree.
 */

const VIEW_W = CHART_VIEW_WIDTH;
const WRENCH_H = 280;

/** Round every rendered geometry value: SSR HTML and hydration agree. */
const f = (v: number) => Number(v.toFixed(2));

export { EPSILON_FULL };

/** Wrench view (in "Adjust more"): oblique projection of (fx, fy, tau). */
const WR = { cx: VIEW_W / 2, cy: WRENCH_H / 2, scale: 56 };
const wrX = (v: Vec3) => f(WR.cx + WR.scale * (v.x - 0.55 * v.z));
const wrY = (v: Vec3) => f(WR.cy - WR.scale * (v.y + 0.45 * v.z));
/** The kernel direction (0.55, -0.45, 1) is the view depth axis used for painter sorting. */
const depth = (v: Vec3) => 0.55 * v.x - 0.45 * v.y + v.z;
const FACET_FILL_OPACITY = 0.08;
const FACET_STROKE_OPACITY = 0.6;

const ink = CHART_STRUCTURE.label;
const graphite = CHART_STRUCTURE.labelSecondary;

/** One stop of the pull test, in seconds: the carriage travels to a station, then pulls. */
export const TRAVEL_S = 0.55;
export const PULL_S = 0.7;
export const TEST_S = PUSH_COUNT * (TRAVEL_S + PULL_S);
/** How far a pull the grip cannot cancel drags the block before the fingers catch it, in world units. */
export const NUDGE = 5;

/** Where the pull test stands `t` seconds in: the station, the carriage's angle on the rim, the pull's share. */
export function testAt(t: number): { station: number; angle: number; pull: number; done: boolean } {
  const step = TRAVEL_S + PULL_S;
  if (t >= TEST_S) return { station: PUSH_COUNT - 1, angle: stationAngle(PUSH_COUNT - 1), pull: 0, done: true };
  const station = Math.min(PUSH_COUNT - 1, Math.floor(t / step));
  const into = t - station * step;
  if (into < TRAVEL_S) {
    const from = station === 0 ? stationAngle(0) - Math.PI / 4 : stationAngle(station - 1);
    const u = into / TRAVEL_S;
    const e = u * u * (3 - 2 * u);
    return { station, angle: from + (stationAngle(station) - from) * e, pull: 0, done: false };
  }
  return { station, angle: stationAngle(station), pull: Math.sin((Math.PI * (into - TRAVEL_S)) / PULL_S), done: false };
}
/** The world angle of station `k` on the rim, unwrapped so the carriage walks one way round. */
const stationAngle = (k: number) => -pushAngle(k);

const PULL_DIRECTIONS = ['right', 'top right', 'top', 'top left', 'left', 'bottom left', 'bottom', 'bottom right'];

/** The square's edge a contact sits on, by its perimeter position (counterclockwise from the top-right corner). */
export function edgeName(s: number): string {
  const quarters = s * 4;
  if (Math.abs(quarters - Math.round(quarters)) < 1e-9) return 'corner';
  return ['top', 'left', 'bottom', 'right'][Math.floor(quarters) % 4]!;
}

function contactLocation(s: number) {
  const edge = edgeName(s);
  if (edge !== 'corner') return `on the ${edge} edge`;
  return `at the ${['top right', 'top left', 'bottom left', 'bottom right'][Math.round(s * 4) % 4]} corner`;
}

export function noteText(closed: boolean, slipping: number) {
  if (closed) return 'The grip resists all eight pulls and also resists twisting';
  if (slipping === 0) return 'All eight centered pulls hold. A pure torque is unbalanced at this pose.';
  return `${slipping} of ${PUSH_COUNT} centered pulls cannot be balanced.`;
}

/** The zero-wrench ring is solid only in the three-dimensional interior. */
function ringPaint(closed: boolean) {
  return {
    fill: 'none',
    stroke: closed ? roleColour('value') : CHART_STRUCTURE.label,
    strokeWidth: CHART_STROKE.trace,
    strokeDasharray: closed ? undefined : CHART_STROKE.dash,
  };
}

const still = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && asksForStillness();

function PartView({ part, dragging, onGrab }: { part: Part; dragging: number | null; onGrab: (index: number, pointerId: number, el: Element) => void }): ReactNode {
  if (part.kind === 'solid') {
    return (
      <Solid
        paths={part.paths}
        tone={part.tone}
        lit={part.lit}
        halo={part.halo}
        crease={part.crease}
        inner={part.inner ? <g dangerouslySetInnerHTML={{ __html: part.inner }} /> : undefined}
      />
    );
  }
  if (part.kind === 'line') return <Line d={part.d} tone={part.tone} free={part.free} />;
  if (part.kind === 'dots') return <Dots points={part.points} size={part.size} tone={part.tone} />;
  if (part.kind === 'fill') return <path className="iso-shade" data-shade={part.shade} d={part.d} />;
  if (part.kind === 'halo') return <path className="iso-halo" d={part.d} />;
  const children = 'parts' in part ? part.parts.map((child, index) => <PartView key={index} part={child} dragging={dragging} onGrab={onGrab} />) : null;
  if (part.kind === 'finger') {
    return (
      <g data-finger={part.index + 1}>
        {children}
        <circle
          cx={f(part.grab[0])}
          cy={f(part.grab[1])}
          r={16}
          fill="none"
          pointerEvents="all"
          style={{ cursor: dragging === part.index ? 'grabbing' : 'grab', touchAction: 'none' }}
          onPointerDown={(e) => onGrab(part.index, e.pointerId, e.currentTarget)}
        />
      </g>
    );
  }
  if (part.kind === 'station') return <g data-push={part.held ? 'resisted' : 'slips'} data-station={part.index}>{children}</g>;
  if (part.kind === 'wedges') return <g data-part="cone">{children}</g>;
  return null;
}

const carriageSvg = (angle: number) =>
  carriageParts([Math.cos(angle), Math.sin(angle)])
    .map((part) =>
      part.kind === 'solid' ? solidSvg(part.paths, { tone: part.tone }) : part.kind === 'line' ? lineSvg(part.d, { tone: part.tone }) : part.kind === 'dots' ? dotsSvg(part.points, { size: part.size, tone: part.tone }) : '',
    )
    .join('');

/** The eye bolt in the active tapped hole and the cord from it to the gauge's hook. */
const cordSvg = (station: number, nudge: [number, number]) =>
  eyeBoltParts(station, nudge)
    .map((part) => (part.kind === 'solid' ? solidSvg(part.paths, { tone: part.tone }) : part.kind === 'dots' ? dotsSvg(part.points, { size: part.size, tone: part.tone }) : ''))
    .join('') + lineSvg(cordPath(station, nudge), { tone: 'mid' });

export function GraspWrenchLab({ className }: { className?: string }) {
  const uid = useId();
  const objectDescriptionId = `${uid}-object-description`;
  const wrenchDescriptionId = `${uid}-wrench-description`;
  const [mu, setMu] = useState(DEFAULT_MU);
  const [contacts, setContacts] = useState<number[]>(DEFAULT_CONTACTS);
  const [dragging, setDragging] = useState<number | null>(null);
  const [testing, setTesting] = useState(false);
  /** While the pull test runs, how many stations it has finished. */
  const [tested, setTested] = useState(PUSH_COUNT);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const analysis = useMemo(() => analyzeGrasp(contacts, mu), [contacts, mu]);
  const resisted = useMemo(() => resistedPushes(analysis.primitives), [analysis]);
  // A clockwise external couple needs a positive (counterclockwise) reaction, and vice versa.
  const twists = useMemo(() => ({
    clockwise: inWrenchCone(analysis.primitives, { x: 0, y: 0, z: 1 }),
    counterclockwise: inWrenchCone(analysis.primitives, { x: 0, y: 0, z: -1 }),
  }), [analysis]);
  // Stations not yet reached in a running test keep their pins down; at rest every station is tested.
  const testedNow = testing ? tested : PUSH_COUNT;
  const shownHeld = useMemo(() => resisted.map((held, k) => held && k < testedNow), [resisted, testedNow]);
  const scene = useMemo(() => sceneOf({ contacts, mu, held: shownHeld }), [contacts, mu, shownHeld]);
  const runs = useMemo(() => {
    const list: Array<{ group: Group; parts: Part[] }> = [];
    for (const part of scene) {
      const last = list[list.length - 1];
      if (last && last.group === part.group) last.parts.push(part);
      else list.push({ group: part.group, parts: [part] });
    }
    return list;
  }, [scene]);

  // Draw only the boundary of each projected face, including a flat or linear hull.
  // The origin and coincident cone edges can be interior points of a face.
  const facets = useMemo(() => {
    const { hull, hullPoints } = analysis;
    const faces = hull.fullDim
      ? hull.facets.map((facet) => facet.points.map((i) => hullPoints[i]))
      : [hullPoints];
    return faces
      .map((face) => {
        const boundary = convexHull(face.map((p): Flat => [wrX(p), wrY(p)]));
        return {
          points: boundary.map(([x, y]) => `${x},${y}`).join(' '),
          depth: face.reduce((sum, p) => sum + depth(p), 0) / face.length,
        };
      })
      .sort((a, b) => b.depth - a.depth);
  }, [analysis]);

  const closed = analysis.forceClosure;
  // Test the same grip without the second finger. A result that does not
  // change as that finger moves can be a physical consequence of the other two.
  const pairHolds = useMemo(() => contacts.length === 3
    && analyzeGrasp([contacts[0], contacts[2]], mu).forceClosure, [contacts, mu]);
  const slipping = resisted.filter((held) => !held).length;
  const state = roleColour('state');
  const action = roleColour('action');
  const halfAngle = ((Math.atan(mu) * 180) / Math.PI).toFixed(1);
  const note = noteText(closed, slipping);
  // At rest the carriage stands at the first station whose pull slips, or at a clear station facing the viewer.
  const restStation = restStationFor(contacts, resisted);
  const restCarriage = useMemo(() => carriageSvg(stationAngle(restStation)), [restStation]);
  const restInFront = carriageInFront(pullDirection(restStation));

  const blockRef = useRef<SVGGElement>(null);
  const backRef = useRef<SVGGElement>(null);
  const frontRef = useRef<SVGGElement>(null);
  const cordRef = useRef<SVGGElement>(null);
  const readoutEl = useCallback(
    () => svgRef.current?.closest('[data-anatomy-stage]')?.querySelector<HTMLElement>('[data-readout]') ?? null,
    [],
  );
  /**
   * Put the carriage at `angle` and, once it stands at `station`, the cord
   * taut from that station's eye bolt to its gauge, with the block nudged by
   * `nudge` toward it. While the carriage travels the cord is unhooked.
   */
  const place = useCallback((angle: number, nudge: number, station: number | null) => {
    const dir: [number, number] = [Math.cos(angle), Math.sin(angle)];
    const front = carriageInFront(dir);
    const svg = carriageSvg(angle);
    if (backRef.current) backRef.current.innerHTML = front ? '' : svg;
    if (frontRef.current) frontRef.current.innerHTML = front ? svg : '';
    const offset: [number, number] = [dir[0] * nudge, dir[1] * nudge];
    if (cordRef.current) cordRef.current.innerHTML = station === null ? '' : cordSvg(station, offset);
    blockRef.current?.setAttribute('transform', nudge ? shiftBy(offset[0], offset[1]) : '');
  }, []);

  // The pull test: the carriage walks the eight stations and pulls at each.
  useEffect(() => {
    if (!testing) return;
    let frame = 0;
    const start = performance.now();
    let shown = -1;
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const { station, angle, pull, done } = testAt(t);
      if (done) {
        setTested(PUSH_COUNT);
        setTesting(false);
        return;
      }
      const held = resisted[station];
      place(angle, held ? 0 : NUDGE * pull, pull > 0 ? station : null);
      const finished = pull > 0.5 || t - station * (TRAVEL_S + PULL_S) > TRAVEL_S + PULL_S / 2 ? station + 1 : station;
      if (finished !== shown) {
        shown = finished;
        setTested(finished);
      }
      const readout = readoutEl();
      const status = `Pull ${station + 1} of ${PUSH_COUNT} · ${PULL_DIRECTIONS[station]} · ${pull > 0 ? (held ? 'held' : 'unbalanced') : 'moving to its station'}`;
      if (readout && readout.textContent !== status) readout.textContent = status;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [testing, resisted, place, readoutEl]);

  // At rest: every station tested, the carriage at its rest station, the readout says what the pulls show.
  useEffect(() => {
    if (testing) return;
    place(stationAngle(restStation), 0, restStation);
    const readout = readoutEl();
    if (readout) readout.textContent = note;
  }, [testing, restStation, note, contacts, mu, place, readoutEl]);

  // The pull test starts from the reader's control; under reduced motion it does not run.
  const toggleTest = () => {
    if (testing) {
      setTesting(false);
      return;
    }
    if (still()) return;
    setTested(0);
    setTesting(true);
  };

  const addContact = () => {
    setTesting(false);
    setContacts((c) =>
      c.length >= MAX_CONTACTS ? c : [...c, suggestContactPosition(c)],
    );
  };
  const removeContact = () => {
    setTesting(false);
    setContacts((c) => (c.length > MIN_CONTACTS ? c.slice(0, -1) : c));
  };
  const reset = () => {
    setTesting(false);
    setMu(DEFAULT_MU);
    setContacts(DEFAULT_CONTACTS);
  };

  /** Moves contact i to the edge point under the pointer, on the slider grid. */
  function dragContact(i: number, clientX: number, clientY: number) {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const vx = ((clientX - rect.left) / rect.width) * OBJECT_W;
    const vy = ((clientY - rect.top) / rect.height) * OBJECT_H;
    const point = modelPointAt(vx, vy);
    const s = contactPositionFromPoint(point.x, point.y);
    if (s === null) return;
    setContacts((c) => c.map((v, idx) => (idx === i ? s : v)));
  }

  const grab = (index: number, pointerId: number, el: Element) => {
    (el as Element & { setPointerCapture?: (id: number) => void }).setPointerCapture?.(pointerId);
    setTesting(false);
    setDragging(index);
  };

  const controls = (
    <>
      <ControlField>
        <ControlLabel htmlFor="grasp-mu" value={`μ ${mu.toFixed(2)}`}>
          Surface friction
        </ControlLabel>
        <input
          id="grasp-mu"
          type="range"
          data-brand-control-id="control:input"
          min={0}
          max={1.0}
          step={0.05}
          value={mu}
          onChange={(e) => {
            setTesting(false);
            setMu(Number(e.target.value));
          }}
          aria-label="Surface friction coefficient"
          aria-valuetext={mu === 0 ? '0, frictionless' : mu.toFixed(2)}
          className={INSTRUMENT_SLIDER_CLASS}
        />
        <SliderEnds low="frictionless" high="rough" />
      </ControlField>
      <FigureReplayButton
        type="button"
        data-brand-control-id="control:secondary-action"
        data-pagefind-ignore
        data-testid="grasp-run"
        onClick={toggleTest}
        playing={testing}
        stillText="All eight pulls are shown at once."
      >
        {testing ? 'Stop the pull test' : 'Run the pull test'}
      </FigureReplayButton>
    </>
  );

  const contactFields = contacts.map((s, i) => (
    <ControlField key={i}>
      <ControlLabel
        htmlFor={`grasp-contact-${i}`}
        value={
          <>
            <span data-testid={`grasp-contact-${i + 1}-value`}>
              {s.toFixed(3)}
            </span>
            {` ${contactLocation(s)}`}
          </>
        }
      >
        Contact {i + 1} position
      </ControlLabel>
      <input
        id={`grasp-contact-${i}`}
        type="range"
        data-brand-control-id="control:input"
        min={CONTACT_POSITION_MIN}
        max={CONTACT_POSITION_MAX}
        step={CONTACT_POSITION_STEP}
        value={s}
        onChange={(e) => {
          setTesting(false);
          setContacts((c) =>
            c.map((v, idx) => (idx === i ? Number(e.target.value) : v)),
          );
        }}
        aria-label={`Contact ${i + 1} position along the object perimeter`}
        aria-valuetext={`${s.toFixed(3)}, ${contactLocation(s)}`}
        className={INSTRUMENT_SLIDER_CLASS}
      />
    </ControlField>
  ));

  const objectView = (
    <Stage className="iso-stage">
      <svg
        ref={svgRef}
        className="iso-svg"
        viewBox={`0 0 ${OBJECT_W} ${OBJECT_H}`}
        role="img"
        aria-label={testing
          ? `Testing the square block. ${testedNow} of ${PUSH_COUNT} centered pulls complete.`
          : `Square block held by ${contacts.length} fingertips. ${PUSH_COUNT - slipping} of ${PUSH_COUNT} centered pulls resisted.`}
        aria-describedby={objectDescriptionId}
        focusable="false"
        data-testid="grasp-object-view"
        onPointerMove={(e) => {
          if (dragging !== null) dragContact(dragging, e.clientX, e.clientY);
        }}
        onPointerUp={() => setDragging(null)}
        onPointerCancel={() => setDragging(null)}
      >
        {runs.map((run, index) => {
          if (run.group === 'static') {
            return (
              <g key={`static-${index}`}>
                {run.parts.map((part, k) => (
                  <PartView key={k} part={part} dragging={dragging} onGrab={grab} />
                ))}
              </g>
            );
          }
          if (run.group === 'block') {
            return (
              <g key="block" ref={blockRef} data-testid="grasp-block">
                {run.parts.map((part, k) => (
                  <PartView key={k} part={part} dragging={dragging} onGrab={grab} />
                ))}
              </g>
            );
          }
          const slot = run.parts[0];
          if (slot.kind !== 'slot') return null;
          if (slot.name === 'carriage-back' || slot.name === 'carriage-front') {
            const front = slot.name === 'carriage-front';
            return <g key={slot.name} ref={front ? frontRef : backRef} data-carriage={front ? 'front' : 'back'}
              dangerouslySetInnerHTML={{ __html: front === restInFront ? restCarriage : '' }} />;
          }
          if (slot.name === 'cord') {
            return <g key="cord" ref={cordRef} data-testid="grasp-cord" dangerouslySetInnerHTML={{ __html: cordSvg(restStation, [0, 0]) }} />;
          }
          return (
            <path
              key="needle"
              className="iso-line"
              data-tone="hi"
              data-free=""
              data-testid="grasp-margin-needle"
              data-epsilon={analysis.epsilon.toFixed(3)}
              data-degrees={needleDegrees(analysis.epsilon).toFixed(1)}
              d={needlePath(analysis.epsilon)}
            />
          );
        })}
      </svg>
    </Stage>
  );

  const origin = { x: 0, y: 0, z: 0 } as Vec3;
  // Each axis ends just past the region the hull of any grasp can project
  // into (every contact position, mu up to 1), so a label never sits on
  // the hull. Torque recedes along the projection, so its axis runs longest.
  const axisEnds: { v: Vec3; label: string }[] = [
    { v: { x: 2.2, y: 0, z: 0 }, label: 'fx' },
    { v: { x: 0, y: 2.0, z: 0 }, label: 'fy' },
    { v: { x: 0, y: 0, z: 4.0 }, label: 'τ' },
  ];
  const ox = wrX(origin);
  const oy = wrY(origin);

  const wrenchView = (
    <PlotStage
      viewBox={`0 0 ${VIEW_W} ${WRENCH_H}`}
      aria-label={`Grasp wrench space: the convex hull of the primitive contact wrenches. Force closure ${analysis.forceClosure ? 'yes' : 'no'}, quality epsilon ${analysis.epsilon.toFixed(3)}.`}
      aria-describedby={wrenchDescriptionId}
      data-testid="grasp-wrench-view"
    >
      <g data-chart-axes="">
        {axisEnds.map(({ v, label }) => (
          <g key={label}>
            <line
              x1={wrX({ x: -v.x * 0.82, y: -v.y * 0.82, z: -v.z * 0.82 })}
              y1={wrY({ x: -v.x * 0.82, y: -v.y * 0.82, z: -v.z * 0.82 })}
              x2={wrX(v)}
              y2={wrY(v)}
              stroke={CHART_STRUCTURE.axes}
              strokeOpacity={CHART_STRUCTURE.axesOpacity}
              strokeWidth={CHART_STROKE.structure}
            />
            <text
              data-scene-axis=""
              x={wrX({ x: v.x * 1.1, y: v.y * 1.1, z: v.z * 1.1 })}
              y={wrY({ x: v.x * 1.1, y: v.y * 1.1, z: v.z * 1.1 })}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={CHART_TYPE.axisPx}
              fill={graphite}
            >
              {label}
            </text>
          </g>
        ))}
      </g>
      {/* Wrench hull, far facets first */}
      <g data-wrench="hull">
        {facets.map((facet, i) => (
          <polygon
            key={i}
            points={facet.points}
            fill={state}
            fillOpacity={FACET_FILL_OPACITY}
            stroke={state}
            strokeOpacity={FACET_STROKE_OPACITY}
            strokeWidth={CHART_STROKE.structure}
            strokeLinejoin="round"
          />
        ))}
      </g>
      <g data-wrench="cone-edge-wrench">
        {analysis.primitives.map((p, i) => (
          <circle
            key={i}
            data-chart-mark="dot"
            data-chart-role="action"
            cx={wrX(p)}
            cy={wrY(p)}
            r={CHART_STROKE.markerRadius * 0.65}
            fill={action}
          />
        ))}
      </g>
      <g data-wrench="zero-wrench">
        <circle cx={ox} cy={oy} r={CHART_STROKE.markerRadius + 2} {...ringPaint(closed)} />
        <circle cx={ox} cy={oy} r={CHART_STROKE.structure * 1.5} fill={ink} />
      </g>
    </PlotStage>
  );

  return (
    <InstrumentFigure
      figureId="grasp-wrench-lab"
      className={className}
      kicker="Grasp quality (force closure)"
      heading="Which directions can these contacts resist?"
      controls={controls}
      adjust={
        <>
          <p className="basis-full text-base text-text" aria-live="polite">
            {pairHolds
              ? 'Contacts 1 and 3 alone can resist all eight pulls. Move contact 3 toward a corner and watch the dial.'
              : 'Positions increase counterclockwise from the top right corner. Each quarter turn puts a finger at the next corner.'}
          </p>
          {contactFields}
          <button
            data-brand-control-id="control:secondary-action"
            data-pagefind-ignore
            type="button"
            onClick={contacts.length >= MAX_CONTACTS ? undefined : addContact}
            aria-disabled={contacts.length >= MAX_CONTACTS || undefined}
            aria-label="Add contact at the emptiest perimeter location"
            className={INSTRUMENT_SECONDARY_CONTROL_CLASS}
          >
            Add contact
          </button>
          <button
            data-brand-control-id="control:secondary-action"
            data-pagefind-ignore
            type="button"
            onClick={contacts.length <= MIN_CONTACTS ? undefined : removeContact}
            aria-disabled={contacts.length <= MIN_CONTACTS || undefined}
            aria-label="Remove contact: the last one placed"
            className={INSTRUMENT_SECONDARY_CONTROL_CLASS}
          >
            Remove contact
          </button>
          <InstrumentReset
            onClick={reset}
            aria-label="Reset: restore the default grasp and friction"
          />
          <div data-inset-plot className="basis-full space-y-1">
            <div className="font-sans text-sm text-text-dim">
              Each dot combines a fingertip force with its turning moment. The ring marks zero force and zero moment.{' '}
              {closed ? 'The shaded hull surrounds the ring in all three dimensions.'
                : analysis.hull.fullDim ? 'The ring lies on the surface of the hull. The contacts cannot balance every load.'
                : 'The hull has no volume. Some loads are unbalanced even when the ring looks enclosed in this view.'}
            </div>
            {wrenchView}
          </div>
        </>
      }
      stage={
        <AnatomyStage
          viewWidth={OBJECT_W}
          hint={testing ? 'A pin rises when the fingers balance that pull.' : mu === 0
            ? 'Each finger can push along its line. The dot marks the center.'
            : 'Drag a finger. Its wedge shows the directions it can push without slipping.'}
          readout={note}
          status="Schematic, computed for an ideal block"
          data-testid="grasp-stage-frame"
        >
          {objectView}
        </AnatomyStage>
      }
      caption="A raised pin marks a pull through the center that the fingers can balance. The dial also accounts for twists."
      method={
        <>
          <p>
            The eight pulls pass through the center and exert zero torque. The twist tests apply a couple, a torque with zero net force.
            The drawn displacement marks an unbalanced pull. Each test allows as much squeezing force as needed. For the dial, the fingers share one unit of
            normal force, and torque is divided by the square&apos;s half-width. Its Ferrari-Canny margin is ε = 0.444
            for the starting grasp. At a corner the model uses the inward normal of the next edge counterclockwise.
          </p>
          <InstrumentReadout>
            <span className="text-text-dim">contacts</span>{' '}
            <span data-testid="grasp-contacts-readout">{contacts.length}</span>
            <span className="text-text-dim"> · force closure</span>{' '}
            <span data-testid="grasp-closure-readout">{closed ? 'yes' : 'no'}</span>
            <span className="text-text-dim"> · ε</span>{' '}
            <span data-testid="grasp-epsilon-readout">{analysis.epsilon.toFixed(3)}</span>
            <span className="text-text-dim"> · friction coefficient μ</span>{' '}
            <span data-testid="grasp-mu-value">{mu.toFixed(2)}</span>
          </InstrumentReadout>
          <ChartDescription
            id={objectDescriptionId}
            form="state"
            summary="Contact forces and centered pulls"
            description={`${contacts.length} contacts on the square at friction coefficient ${mu.toFixed(2)} have a cone half-angle of ${halfAngle} degrees. The fingers can balance ${PUSH_COUNT - slipping} of ${PUSH_COUNT} centered pulls.`}
            states={[
              { label: 'contacts', value: String(contacts.length) },
              ...contacts.map((s, i) => ({ label: `contact ${i + 1}`, value: `${s.toFixed(3)} ${contactLocation(s)}` })),
              { label: 'mu', value: mu.toFixed(2) },
              { label: 'cone half-angle', value: `${halfAngle}°` },
              { label: 'centered pulls held', value: slipping === 0 ? 'all eight' : PULL_DIRECTIONS.filter((_, i) => resisted[i]).join(', ') || 'none' },
            ]}
          />
          <ChartDescription
            id={wrenchDescriptionId}
            form="state"
            summary="Current wrench-space quality"
            description={`The grasp wrench hull of ${contacts.length} contacts currently reports force closure ${closed ? 'yes' : 'no'} with Ferrari-Canny quality epsilon ${analysis.epsilon.toFixed(3)}; that radius is the largest origin-centered wrench ball that still fits inside the hull.`}
            states={[
              { label: 'force closure', value: closed ? 'yes' : 'no' },
              { label: 'epsilon', value: analysis.epsilon.toFixed(3) },
              { label: 'origin', value: closed ? 'strictly inside the hull' : 'on the boundary in three dimensions' },
              { label: 'clockwise twist', value: twists.clockwise ? 'held' : 'unbalanced at this pose' },
              { label: 'counterclockwise twist', value: twists.counterclockwise ? 'held' : 'unbalanced at this pose' },
            ]}
          />
        </>
      }
    />
  );
}
