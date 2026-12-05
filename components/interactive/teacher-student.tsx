'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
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
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { PartView } from '@/components/iso/part-view';
import { Dots, IsoFigure, Solid } from '@/components/iso/react/draw';
import { follow, useInView, useLoop, useReadout } from '@/components/iso/react/live';
import { LiveSolid, writeSolid } from '@/components/iso/live-solid';
import {
  CARRIAGE,
  HEADS,
  HEIGHT,
  LOWER_PINS,
  PARK,
  PARTS,
  PHONE_FIT,
  WIDTH,
  carriageShift,
  follower,
  pinRest,
  pinShift,
  pinX,
  upperPin,
} from '@/components/iso/figures/contour-gauge-track';
import {
  DEFAULT_DEGRADATION,
  TERRAIN_CELLS,
  terrainReadingSummary,
} from '@/lib/sim2real';

/**
 * TeacherStudent: teacher-student training, drawn as a contour gauge on a
 * test track (components/iso/figures/contour-gauge-track.ts).
 *
 * In simulation the teacher is given the true ground. The student that
 * runs on the real robot never is: it has to work the ground out from what
 * its legs feel. On the gauge, a carriage walks the track with a wheel on
 * the ground, and each of 24 pins drops onto the ground as it passes; the
 * row of pin heads (the one lit part) is the student's guess, and the plate
 * behind them is cut to the truth the teacher had. Leg-reading noise makes
 * pins sit high or low, and a missing reading is a pin that did not drop.
 *
 * The numbers are the authored teaching model in lib/sim2real.ts: chosen
 * terrain, a constructed error field that grows with the noise and seeded
 * missing readings. No teacher or student is trained. Changing the noise
 * sends the carriage along the track once to read the ground again.
 */

type NoiseId = 'clean' | 'some' | 'very';

export const NOISE_PRESETS: { id: NoiseId; label: string; degradation: number }[] = [
  { id: 'clean', label: 'Clean', degradation: 0 },
  { id: 'some', label: 'Some noise', degradation: DEFAULT_DEGRADATION },
  { id: 'very', label: 'Very noisy', degradation: 0.6 },
];

const presetFor = (degradation: number): NoiseId | null =>
  NOISE_PRESETS.find((p) => Math.abs(p.degradation - degradation) < 1e-9)?.id ?? null;

const gapInCm = (error: number) => `${(error * 100).toFixed(1)} cm`;

export function readoutFor(degradation: number): string {
  const { observed, meanError } = terrainReadingSummary(degradation);
  if (meanError === null) return 'All 24 readings are missing. No height error can be calculated.';
  if (meanError === 0) return 'All 24 readings match the ground.';
  return `Heights returned for ${observed} of ${TERRAIN_CELLS} pins · average height error ${gapInCm(meanError)}`;
}
/** What the readout says while the carriage is reading the ground. */
export const WALKING = 'Reading the ground through its legs';

/** The one line under the drawing that says what to watch. */
export const HINT = 'Blue pins show estimated heights against the ground profile. A pin parked at the top marks a missing reading.';

/** How fast the carriage walks the track, in drawing units a second. */
const WALK_SPEED = 190;

export function TeacherStudent({
  defaultDegradation = DEFAULT_DEGRADATION,
  className,
}: {
  defaultDegradation?: number;
  className?: string;
}) {
  const uid = useId();
  const descriptionId = `${uid}-description`;
  const citationFor = useCitationLookup();
  const lee = citationFor('lee-2020');
  const [degradation, setDegradation] = useState(defaultDegradation);

  const { observed, missing, meanError } = terrainReadingSummary(degradation);
  const gap = meanError === null ? 'Unavailable' : gapInCm(meanError);
  const percent = Math.round(degradation * 100);
  const rest = pinRest(degradation);

  // ------------------------------------------------------------ the gauge in motion
  const { anchor, say } = useReadout<SVGGElement>();
  /** What the server and the first render draw; the loop moves the parts from there on. */
  const [first] = useState(() => pinRest(defaultDegradation));
  const lowerRefs = useRef<(SVGGElement | null)[]>([]);
  const upperRefs = useRef<(SVGGElement | null)[]>([]);
  const headRefs = useRef<(SVGGElement | null)[]>([]);
  const carriageRef = useRef<SVGGElement | null>(null);
  const rodRef = useRef<SVGGElement | null>(null);
  const wheelRef = useRef<SVGGElement | null>(null);
  const hubRef = useRef<SVGPathElement | null>(null);
  const axleRef = useRef<SVGGElement | null>(null);
  const motion = useRef({
    tips: [...first.tip],
    goals: [...first.tip],
    target: [...first.tip],
    x: PARK.right as number,
    dest: PARK.right as number,
    walking: false,
    degradation: defaultDegradation,
  });
  const visible = useInView(anchor);

  const kick = useLoop((dt, calm) => {
    const m = motion.current;
    if (m.walking) {
      const step = WALK_SPEED * dt;
      m.x = calm || Math.abs(m.dest - m.x) <= step ? m.dest : m.x + Math.sign(m.dest - m.x) * step;
      const rightward = m.dest > PARK.left;
      for (let i = 0; i < TERRAIN_CELLS; i++) {
        if (rightward ? m.x >= pinX(i) : m.x <= pinX(i)) m.goals[i] = m.target[i]!;
      }
      if (m.x === m.dest) m.walking = false;
    }
    let moving = m.walking;
    for (let i = 0; i < TERRAIN_CELLS; i++) {
      const before = m.tips[i]!;
      const now = follow(before, m.goals[i]!, dt, 0.09, calm);
      m.tips[i] = now;
      if (now !== m.goals[i]) moving = true;
      if (now === before && !m.walking) continue;
      const shift = pinShift(now);
      lowerRefs.current[i]?.setAttribute('transform', shift);
      headRefs.current[i]?.setAttribute('transform', shift);
      writeSolid(upperRefs.current[i] ?? null, upperPin(i, now));
    }
    carriageRef.current?.setAttribute('transform', carriageShift(m.x));
    const feel = follower(m.x);
    writeSolid(rodRef.current, feel.rod);
    writeSolid(wheelRef.current, feel.wheel);
    hubRef.current?.setAttribute('d', feel.hub);
    axleRef.current?.querySelector('circle')?.setAttribute('cx', feel.axle[0].toFixed(1));
    axleRef.current?.querySelector('circle')?.setAttribute('cy', feel.axle[1].toFixed(1));
    say(moving ? WALKING : readoutFor(m.degradation));
    return moving;
  }, visible);

  useEffect(() => {
    const m = motion.current;
    if (m.degradation === degradation) return;
    m.degradation = degradation;
    m.target = pinRest(degradation).tip;
    // The carriage walks to the other end of the track, re-reading every pin as it passes.
    if (!m.walking) m.dest = m.x > 0 ? PARK.left : PARK.right;
    m.walking = true;
    kick();
  }, [degradation, kick]);

  const label = `A contour gauge with ${TERRAIN_CELLS} pins follows a ground profile known to the teacher. Each lowered pin shows a height estimated from the student's leg readings. A parked pin has no height estimate. ${readoutFor(degradation)}`;
  const description = `At ${percent} percent sensor degradation, ${observed} of ${TERRAIN_CELLS} pins returned heights and ${missing} stayed parked. ${meanError === null ? 'The mean height error is unavailable.' : `The mean absolute error across the returned heights is ${gap}.`}`;

  const feel = follower(PARK.right);

  return (
    <InstrumentFigure
      figureId="teacher-student"
      className={className}
      kicker="Teacher-student training"
      heading="A blind robot feels the ground through its legs"
      controls={
        <PresetGroup<NoiseId>
          label="Leg readings"
          presets={NOISE_PRESETS}
          value={presetFor(degradation)}
          onChange={(id) => setDegradation(NOISE_PRESETS.find((p) => p.id === id)!.degradation)}
          testId="ts-noise"
        />
      }
      adjust={
        <>
          <ControlField className="w-full basis-full content-start sm:max-w-sm">
            <ControlLabel htmlFor={`${uid}-noise`} value={`${percent}%`}>
              Sensor degradation
            </ControlLabel>
            <input
              id={`${uid}-noise`}
              type="range"
              data-brand-control-id="control:input"
              min={0}
              max={100}
              step={1}
              value={percent}
              onChange={(e) => setDegradation(Number(e.target.value) / 100)}
              aria-label="Sensor degradation"
              aria-valuetext={`${percent} percent. ${readoutFor(degradation)}`}
              className={INSTRUMENT_SLIDER_CLASS}
            />
            <SliderEnds low="clean" high="every reading lost" />
          </ControlField>
          <InstrumentReset onClick={() => setDegradation(defaultDegradation)} />
        </>
      }
      stage={
        <AnatomyStage
          viewWidth={WIDTH}
          hint={HINT}
          readout={readoutFor(degradation)}
          status="Illustrative terrain and sensor readings"
          data-testid="contour-gauge"
          data-missing={missing}
        >
          <IsoFigure width={WIDTH} height={HEIGHT} fit={PHONE_FIT} label="Contour gauge comparing terrain and estimated height" description={label} describedBy={descriptionId}>
            <g ref={anchor}>
              {PARTS.map((part, index) => {
                if (part.kind !== 'slot') return <PartView key={index} part={part} />;
                if (part.slot === 'lower-pins') {
                  return (
                    <g key="lower-pins" data-testid="lower-pins">
                      {LOWER_PINS.map((paths, i) => (
                        <g
                          key={i}
                          transform={pinShift(first.tip[i]!)}
                          ref={(el) => {
                            lowerRefs.current[i] = el;
                          }}
                        >
                          <Solid paths={paths} tone="mid" />
                        </g>
                      ))}
                    </g>
                  );
                }
                if (part.slot === 'follower') {
                  return (
                    <g key="follower" data-testid="follower">
                      <LiveSolid ref={rodRef} paths={feel.rod} tone="mid" />
                      <LiveSolid ref={wheelRef} paths={feel.wheel} tone="mid" />
                      <path ref={hubRef} className="iso-line" data-tone="lo" d={feel.hub} />
                      <g ref={axleRef}>
                        <Dots points={[feel.axle]} size={0.6} />
                      </g>
                    </g>
                  );
                }
                if (part.slot === 'upper-pins') {
                  return (
                    <g key="upper-pins" data-testid="pin-heads">
                      {HEADS.map((paths, i) => (
                        <g key={i} data-pin={i} data-missing={rest.missing[i] ? '' : undefined}>
                          <LiveSolid
                            ref={(el) => {
                              upperRefs.current[i] = el;
                            }}
                            paths={upperPin(i, first.tip[i]!)}
                            tone="mid"
                          />
                          <g
                            transform={pinShift(first.tip[i]!)}
                            ref={(el) => {
                              headRefs.current[i] = el;
                            }}
                          >
                            <Solid paths={paths} tone={rest.missing[i] ? "mid" : "hi"} lit={!rest.missing[i]} />
                          </g>
                        </g>
                      ))}
                    </g>
                  );
                }
                return (
                  <g key="carriage" ref={carriageRef} transform={carriageShift(PARK.right)} data-testid="carriage">
                    {CARRIAGE.map((piece, k) => (
                      <PartView key={k} part={piece} />
                    ))}
                  </g>
                );
              })}
            </g>
          </IsoFigure>
        </AnatomyStage>
      }
      caption="The teacher has the ground profile. The student has only its leg readings. Increase sensor degradation to see where its estimate has gaps."
      method={
        <>
          <p>
            On this gauge, sensor degradation adds height error and drops readings. The mean absolute error is the
            average distance between each returned height and the ground directly below it. A parked pin contributes
            no estimate. At this setting <span data-testid="occluded-readout">{missing}/{TERRAIN_CELLS}</span> readings
            are missing. The mean absolute error is <span data-testid="mae-readout">{gap.toLowerCase()}</span>.
          </p>
          <ChartDescription
            id={descriptionId}
            form="state"
            open
            summary="The gap at this noise level"
            description={description}
            states={[
              { label: 'sensor degradation', value: `${percent}%` },
              { label: 'returned heights', value: `${observed}/${TERRAIN_CELLS}` },
              { label: 'mean absolute height error', value: gap },
              { label: 'missing readings', value: `${missing}/${TERRAIN_CELLS}` },
            ]}
          />
        </>
      }
      source={
        <span data-testid="teacher-student-sources">
          Source of the training method. In{' '}
          {lee ? (
            <a data-brand-control-id="control:link-focus" href={lee.url} target="_blank" rel="noopener" className="underline-offset-2">
              {lee.label}
            </a>
          ) : (
            'Lee and colleagues'
          )}
          , a teacher with the true terrain trained a student that walked ANYmal robots on what their legs sensed alone.
        </span>
      }
    />
  );
}
