'use client';

import { useId, useState } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure, PresetGroup, type Preset } from '@/components/ui/instrument';
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { Dots, IsoFigure, Line, Solid, Wire } from '@/components/iso/react/draw';
import {
  CART_CLIP,
  HEIGHT,
  WINDOW_CLIP,
  PARTS,
  PHONE_FIT,
  SWEEP,
  WIDTH,
  cartridgeAt,
  crankAt,
  motorSideOf,
  pensAt,
  springAt,
  tracesTo,
  type Group,
  type LiveId,
  type Part,
  type Station,
} from '@/components/iso/figures/actuator-twin-bench';

// The cranks illustrate angular lag and overshoot. The physical study measured joint torque.
type ModelId = 'ideal' | 'learned';
const MODELS: readonly Preset<ModelId>[] = [
  { id: 'ideal', label: 'Instant' },
  { id: 'learned', label: 'Spring response' },
];
const COMMAND_AT = 0.1;
const DELAY = 0.04;
const OMEGA = 30;
const ZETA = 0.45;
const DAMPING = Math.sqrt(1 - ZETA * ZETA);
const DAMPED_OMEGA = OMEGA * DAMPING;

const MOMENTS = [
  { id: 'command', label: 'Command arrives', time: COMMAND_AT },
  { id: 'peak', label: 'Peak overshoot', time: COMMAND_AT + DELAY + Math.PI / DAMPED_OMEGA },
  { id: 'settled', label: 'Settled', time: SWEEP },
] as const;
type MomentId = (typeof MOMENTS)[number]['id'];

function referenceMotor(t: number) {
  const u = t - (COMMAND_AT + DELAY);
  if (u <= 0) return 0;
  return 1 - Math.exp(-ZETA * OMEGA * u) *
    (Math.cos(DAMPED_OMEGA * u) + (ZETA / DAMPING) * Math.sin(DAMPED_OMEGA * u));
}

const command = (t: number) => (t >= COMMAND_AT ? 1 : 0);
const simulatedMotor = (t: number, model: ModelId) => model === 'ideal' ? command(t) : referenceMotor(t - 0.006);
const position = (angle: number) => `${Math.round(angle * 100)}%`;

function PartView({ part }: { part: Part }) {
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
  if (part.kind === 'wire') return <Wire from={part.from} to={part.to} via={part.via} tone={part.tone} />;
  if (part.kind === 'fill') {
    if (part.shade === 'paper') return <path className="iso-fill" d={part.d} />;
    if (part.shade === 'top') return <path className="iso-top" d={part.d} />;
    return <path className="iso-shade" data-shade={part.shade} d={part.d} />;
  }
  return null;
}

/** Consecutive parts of one group, so the recorder's window and the moving cartridge are each one clipped <g>. */
const RUNS: Array<{ group: Group; parts: Part[] }> = [];
for (const part of PARTS) {
  const last = RUNS[RUNS.length - 1];
  if (last && last.group === part.group) last.parts.push(part);
  else RUNS.push({ group: part.group, parts: [part] });
}

/** The spring wire: a broad stroke with a pale core, so it reads as round wire. */
const WIRE_STYLE = { strokeWidth: 2.2 } as const;
const CORE_STYLE = { strokeWidth: 0.9, stroke: 'var(--anatomy-paper)' } as const;

export function ActuatorGap({ className }: { className?: string }) {
  const uid = useId();
  const descriptionId = `${uid}-description`;
  const clipId = `${uid}-cartridge`;
  const windowId = `${uid}-window`;
  const citationFor = useCitationLookup();
  const source = citationFor('hwangbo-2019');
  const [model, setModel] = useState<ModelId>('ideal');
  const [moment, setMoment] = useState<MomentId>('peak');
  const selected = MOMENTS.find((entry) => entry.id === moment)!;
  const t = selected.time;
  const state = { command: command(t), real: referenceMotor(t), twin: simulatedMotor(t, model) };
  const spring = springAt(state.real, motorSideOf(state.real, state.command));
  const traces = tracesTo(t, command, referenceMotor, (u) => simulatedMotor(u, model));
  const pens = pensAt(t, state);
  const readout = `Left ${position(state.real)} · right ${position(state.twin)} of target`;
  const description = `${selected.label}. The left reference crank reaches ${position(state.real)} of the target angle. On the right, the ${model === 'ideal' ? 'instant' : 'spring'} motor reaches ${position(state.twin)}. Both positions come from the illustration.`;

  const crankView = (station: Station) => {
    const crank = crankAt(station, state[station]);
    const lit = station === 'twin';
    return (
      <g key={station} data-testid={lit ? 'actuator-simulated' : 'actuator-real'} data-model={lit ? model : undefined}>
        <Solid paths={crank.pin} lit={lit} />
        <Solid paths={crank.arm} lit={lit} />
        <Line d={crank.rule} tone="faint" />
        <Dots points={crank.screws} size={0.5} tone="mid" />
      </g>
    );
  };

  const liveView = (id: LiveId) => {
    if (id === 'real-spring-back') {
      return (
        <g key={id}>
          <path className="iso-line" data-tone="mid" style={WIRE_STYLE} d={spring.back} />
          <path className="iso-line" style={{ ...CORE_STYLE, stroke: 'var(--anatomy-shade-1)' }} d={spring.back} />
        </g>
      );
    }
    if (id === 'real-spring-front') {
      return (
        <g key={id} data-testid="actuator-spring">
          <path className="iso-line" data-tone="hi" style={WIRE_STYLE} d={spring.front} />
          <path className="iso-line" style={{ ...CORE_STYLE, stroke: 'var(--anatomy-top)' }} d={spring.front} />
        </g>
      );
    }
    if (id === 'real-crank') return crankView('real');
    if (id === 'twin-crank') return crankView('twin');
    if (id === 'traces') {
      return (
        <g key={id} data-testid="actuator-traces">
          <path className="iso-line" data-tone="lo" data-free="" d={traces.command} />
          <path className="iso-line" data-tone="hi" data-free="" d={traces.real} />
          <path className="iso-line" data-tone="lit" data-free="" d={traces.twin} />
        </g>
      );
    }
    return (
      <g key={id}>
        <Solid paths={pens.bar} tone="mid" />
        <Solid paths={pens.command} tone="mid" />
        <Solid paths={pens.real} />
        <Solid paths={pens.twin} lit />
      </g>
    );
  };

  return (
    <InstrumentFigure
      figureId="actuator-gap"
      className={className}
      kicker="Actuator network"
      heading="When do the two cranks disagree?"
      controls={
        <>
          <PresetGroup label="Right motor" presets={MODELS} value={model} onChange={setModel} testId="actuator-model" />
          <PresetGroup label="Moment in the move" presets={MOMENTS} value={moment} onChange={setMoment} testId="actuator-moment" />
        </>
      }
      stage={
        <AnatomyStage
          viewWidth={WIDTH}
          hint="The left crank is the spring reference. 100% marks the target angle for both cranks."
          readout={readout}
          status="Illustrated joint positions"
          data-testid="actuator-stage"
          data-moment={moment}
        >
          <IsoFigure
            width={WIDTH}
            height={HEIGHT}
            fit={PHONE_FIT}
            label="Left reference crank and right simulated motor responding to the same command"
            describedBy={descriptionId}
          >
            <defs>
              <clipPath id={clipId}>
                <path d={CART_CLIP} />
              </clipPath>
              <clipPath id={windowId}>
                <path d={WINDOW_CLIP} />
              </clipPath>
            </defs>
            {RUNS.map((run, index) => {
              const body = run.parts.map((part, k) => (part.kind === 'live' ? liveView(part.id) : <PartView key={k} part={part} />));
              if (run.group === 'static') return <g key={index}>{body}</g>;
              if (run.group === 'window') return <g key={index} clipPath={`url(#${windowId})`}>{body}</g>;
              return (
                <g key={index} clipPath={`url(#${clipId})`}>
                  <g transform={cartridgeAt(model === 'learned' ? 0 : 1)} data-testid="actuator-cartridge" data-seated={model === 'learned' ? '' : undefined}>
                    {body}
                  </g>
                </g>
              );
            })}
          </IsoFigure>
        </AnatomyStage>
      }
      caption="Both models reach the target. Only the spring model follows the reference crank past it."
      method={
        <>
          <p>
            The left crank follows a damped spring. The instant motor jumps to the target.
            The spring model repeats the left crank’s response with a small delay.
            The recorder shows the command and both cranks up to the selected moment.
          </p>
          <ChartDescription
            id={descriptionId}
            form="table"
            open
            summary="Crank positions as a percentage of the target angle"
            description={description}
            rowHeader="Moment"
            columns={[{ header: 'Left reference', numeric: true }, { header: 'Right instant', numeric: true }, { header: 'Right spring', numeric: true }]}
            rows={MOMENTS.map((entry) => ({
              label: entry.label,
              values: [referenceMotor(entry.time), simulatedMotor(entry.time, 'ideal'), simulatedMotor(entry.time, 'learned')].map(position),
            }))}
          />
        </>
      }
      source={
        <span data-testid="actuator-source">
          {source ? (
            <a data-brand-control-id="control:link-focus" href={source.url} target="_blank" rel="noopener" className="underline-offset-2">
              {source.label}
            </a>
          ) : (
            'Hwangbo and colleagues'
          )}
          .
        </span>
      }
    />
  );
}
