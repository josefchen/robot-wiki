'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { INSTRUMENT_SECONDARY_CONTROL_CLASS, InstrumentFigure, PresetGroup, type Preset } from '@/components/ui/instrument';
import { ChartDescription } from '@/components/ui/chart-description';
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { Dots, IsoFigure, Line, Solid, Wire } from '@/components/iso/react/draw';
import { asksForStillness, useInView } from '@/components/iso/react/live';
import {
  DRIVES,
  HEIGHT,
  HIGH_DEG,
  LOW_DEG,
  WEIGHT_KG,
  PARTS,
  PHONE_FIT,
  REST_DEG,
  WIDTH,
  cassetteSvg,
  driveOf,
  jointOf,
  leverSvg,
  needleSvg,
  pushAngle,
  tachAngle,
  type Drive,
  type DriveId,
  type Part,
} from '@/components/iso/figures/gear-ratio-bench';

/** Compare the same teaching motor holding a horizontal load at rest or
 * sweeping its empty lever. Only the empty lever uses the no-load speed. */
export const DEFAULT_DRIVE: DriveId = 'leg';
const PRESETS: readonly Preset<DriveId>[] = DRIVES.map((drive) => ({ id: drive.id, label: drive.label }));

/** Page seconds per second of the joint's motion: every cassette is slowed by the same factor. */
export const SLOW = 40;
const whole = (value: number) => Math.round(value).toLocaleString('en-US');
export function figuresOf(drive: Drive) {
  const joint = jointOf(drive);
  return { torque: whole(joint.torque), speed: whole(joint.speedRpm), heavier: whole(joint.heavier), holds: whole(joint.holdsKg) };
}
export function readoutFor(drive: Drive, loaded: boolean): string {
  const f = figuresOf(drive);
  if (loaded) return `Holding ${jointOf(drive).weights * WEIGHT_KG} kg at rest · peak torque ${f.torque} newton-meters`;
  return `Unloaded speed ${f.speed} turns a minute`;
}

type Step = { to: number; hold: number };
/** One empty sweep down and up, ending at the horizontal reference angle. */
const SWEEP: readonly Step[] = [
  { to: LOW_DEG, hold: 0.5 },
  { to: HIGH_DEG, hold: 1.1 },
  { to: REST_DEG, hold: 0.9 },
];
/** The lever's slowed swing rate for a drive, degrees a second on the page. */
export const swingRate = (drive: Drive) => (jointOf(drive).speedRpm * 6) / SLOW;

const radians = (deg: number) => (deg * Math.PI) / 180;
const DEFAULT = driveOf(DEFAULT_DRIVE);
function PartView({ part }: { part: Exclude<Part, { kind: 'slot' }> }): ReactNode {
  if (part.kind === 'solid') {
    return <Solid paths={part.paths} tone={part.tone} lit={part.lit} crease={part.crease} inner={part.inner ? <Line d={part.inner} tone="faint" /> : undefined} />;
  }
  if (part.kind === 'line') return <Line d={part.d} tone={part.tone} free={part.free} />;
  if (part.kind === 'dots') return <Dots points={part.points} size={part.size} tone={part.tone} />;
  if (part.kind === 'wire') return <Wire from={part.from} to={part.to} via={part.via} tone={part.tone} />;
  if (part.fill === 'top') return <path className="iso-top" d={part.d} />;
  return <path className="iso-shade" data-shade={part.fill} d={part.d} />;
}

function describe(drive: Drive): string {
  const f = figuresOf(drive);
  return `At ${drive.ratio} to 1, peak joint torque is ${f.torque} newton-meters at rest. With the weights off, the unloaded speed is ${f.speed} turns a minute. The rotor contributes ${f.heavier} times its own inertia at the joint.`;
}

export function GearRatioBench({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const [driveId, setDriveId] = useState<DriveId>(DEFAULT_DRIVE);
  const [loaded, setLoaded] = useState(true);
  const drive = driveOf(driveId);
  const joint = jointOf(drive);
  // React owns each selected rest pose. Animation can move it between renders.
  const rest = useMemo(() => {
    const selected = jointOf(drive);
    return {
      cassette: { __html: cassetteSvg(drive, 0, 0) },
      lever: { __html: leverSvg(REST_DEG, loaded ? selected.weights : 0) },
      tach: { __html: needleSvg('tach', tachAngle(0)) },
      push: { __html: needleSvg('push', pushAngle(selected.heavier)) },
    };
  }, [drive, loaded]);

  const host = useRef<HTMLDivElement>(null);
  const inView = useInView(host);
  const refs = useRef<{ cassette: SVGGElement | null; lever: SVGGElement | null; tach: SVGGElement | null; push: SVGGElement | null }>({
    cassette: null,
    lever: null,
    tach: null,
    push: null,
  });
  const live = useRef({
    drive: DEFAULT,
    loaded: true,
    deg: REST_DEG,
    output: radians(REST_DEG),
    tach: 0,
    push: Math.log10(jointOf(DEFAULT).heavier),
    program: [] as Step[],
    holding: -1,
  });
  const frame = useRef(0);

  const draw = useCallback(() => {
    const s = live.current;
    const r = refs.current;
    const weights = s.loaded ? jointOf(s.drive).weights : 0;
    if (r.cassette) r.cassette.innerHTML = cassetteSvg(s.drive, s.drive.ratio * s.output, s.output);
    if (r.lever) r.lever.innerHTML = leverSvg(s.deg, weights);
    if (r.tach) r.tach.innerHTML = needleSvg('tach', tachAngle(s.tach));
    if (r.push) r.push.innerHTML = needleSvg('push', pushAngle(10 ** s.push));
  }, []);

  const kick = useCallback(() => {
    if (frame.current || !inView) return;
    let last = 0;
    const step = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      const s = live.current;
      const calm = asksForStillness();
      const target = jointOf(s.drive);
      let moving = false;
      if (calm) {
        s.program = [];
        s.deg = REST_DEG;
        s.output = radians(REST_DEG);
      }
      const current = s.program[0];
      if (current) {
        if (s.holding < 0) {
          const delta = current.to - s.deg;
          const move = swingRate(s.drive) * dt;
          const stepDeg = Math.sign(delta) * Math.min(Math.abs(delta), move);
          s.deg += stepDeg;
          s.output += radians(stepDeg);
          moving = Math.abs(delta) > 1e-6;
          if (Math.abs(current.to - s.deg) < 1e-6) s.holding = current.hold;
        } else {
          s.holding -= dt;
          if (s.holding < 0) {
            s.program.shift();
            s.holding = -1;
          }
        }
      }
      const ease = (value: number, to: number, seconds: number) => {
        if (calm) return to;
        const next = value + (to - value) * (1 - Math.exp(-dt / seconds));
        return Math.abs(to - next) < 1e-3 ? to : next;
      };
      s.tach = ease(s.tach, moving ? target.speedRpm : 0, 0.12);
      s.push = ease(s.push, Math.log10(target.heavier), 0.35);
      draw();
      const settled = s.program.length === 0 && s.tach === 0 && s.push === Math.log10(target.heavier);
      frame.current = settled ? 0 : requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [draw, inView]);

  useEffect(() => {
    if (inView) kick();
    else {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    }
  }, [inView, kick]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const setBench = (next: DriveId, withWeights: boolean) => {
    setDriveId(next);
    setLoaded(withWeights);
    const s = live.current;
    s.drive = driveOf(next);
    s.loaded = withWeights;
    s.deg = REST_DEG;
    s.output = radians(REST_DEG);
    s.tach = 0;
    s.push = Math.log10(jointOf(s.drive).heavier);
    s.program = withWeights || asksForStillness() ? [] : [...SWEEP];
    s.holding = -1;
    draw();
    kick();
  };

  const f = figuresOf(drive);
  return (
    <InstrumentFigure
      figureId="gear-ratio-bench"
      className={className}
      kicker="Gear ratio"
      heading="What changes when you gear a motor down?"
      controls={
        <div className="flex flex-wrap items-end gap-x-6 gap-y-1">
          <PresetGroup label="The gear cassette" presets={PRESETS} value={driveId} onChange={(next) => setBench(next, loaded)} testId="gear-drive" />
          <button
            type="button"
            data-brand-control-id="control:secondary-action"
            data-pagefind-ignore
            data-testid="gear-run"
            onClick={() => setBench(driveId, !loaded)}
            className={INSTRUMENT_SECONDARY_CONTROL_CLASS}
          >
            {loaded ? 'Turn the empty joint' : 'Show the loaded lever'}
          </button>
        </div>
      }
      stage={
        <AnatomyStage
          viewWidth={WIDTH}
          hint={loaded ? 'Each weight is 5 kg, hung 25 cm from the joint' : 'The hanger is off. Compare the same sweep with each gear.'}
          readout={readoutFor(drive, loaded)}
          status={`Right dial · rotor inertia at the joint is ${f.heavier} times the motor’s own`}
          data-testid="gear-stage"
          data-drive={driveId}
          data-loaded={loaded}
        >
          <div ref={host}>
            <IsoFigure
              width={WIDTH}
              height={HEIGHT}
              fit={PHONE_FIT}
              label={loaded ? `Gear bench holding ${joint.weights * WEIGHT_KG} kg at rest` : 'Gear bench with the weights removed'}
              describedBy={descriptionId}
            >
              {PARTS.map((part, index) => {
                if (part.kind !== 'slot') return <PartView key={index} part={part} />;
                return (
                  <g
                    key={part.slot}
                    data-testid={`gear-${part.slot}`}
                    data-drive={part.slot === 'cassette' ? driveId : undefined}
                    ref={(el) => void (refs.current[part.slot] = el)}
                    dangerouslySetInnerHTML={rest[part.slot]}
                  />
                );
              })}
            </IsoFigure>
          </div>
        </AnatomyStage>
      }
      caption="A higher ratio lets the same motor hold more weight. Take the weights off to see how much slower the joint turns."
      method={
        <>
          <p>
            At rest, the motor can briefly supply 2.5 N·m. With no load it turns at 3,000 rpm.
            Multiply peak torque by the ratio and its assumed transmission factor (95%, 90% and 75% in order).
            The horizontal lever shows the largest whole stack of 5 kg weights this torque can hold.
            The model ignores the lever and hanger mass.
          </p>
          <p>
            The left dial shows joint speed. The empty sweep uses motor speed divided by the ratio
            and plays {SLOW} times slower. It omits acceleration at the ends. The right dial shows reflected rotor inertia on a logarithmic scale.
            Its multiplier is the gear ratio squared. It describes the torque needed to accelerate the rotor through the joint.
          </p>
          <ChartDescription
            id={descriptionId}
            form="table"
            open
            summary="What each cassette gives the joint"
            description={describe(drive)}
            rowHeader="gear cassette"
            columns={[
              { header: 'peak torque at rest (N·m)', numeric: true },
              { header: 'unloaded speed (rpm)', numeric: true },
              { header: 'rotor inertia multiplier', numeric: true },
            ]}
            rows={DRIVES.map((d) => {
              const v = figuresOf(d);
              return { label: d.label, values: [v.torque, v.speed, v.heavier] };
            })}
          />
        </>
      }
      source={
        <span data-testid="gear-source">
          <a data-brand-control-id="control:link-focus" href="https://doi.org/10.1109/TRO.2016.2640183" target="_blank" rel="noopener" className="underline-offset-2">
            Wensing et al. (2017)
          </a>
          {' · '}
          <a data-brand-control-id="control:link-focus" href="https://arxiv.org/abs/2509.09364" target="_blank" rel="noopener" className="underline-offset-2">
            Ficht, Denninger and Behnke (2025)
          </a>
          {' · '}
          <a data-brand-control-id="control:link-focus" href="https://web.archive.org/web/20250708093103/https://www.harmonicdrive.net/_hd/content/documents1/CSG-CSF_Component.pdf" target="_blank" rel="noopener" className="underline-offset-2">
            Harmonic Drive CSG/CSF catalog
          </a>
          .
        </span>
      }
    />
  );
}
