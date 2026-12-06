'use client';

import { useId, useLayoutEffect, useRef, useState } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import {
  INSTRUMENT_SLIDER_CLASS,
  InstrumentFigure,
  PresetGroup,
  SliderRow,
  type Preset,
} from '@/components/ui/instrument';
import { AnatomyStage } from '@/components/iso/anatomy-stage';
import { ReadoutText } from '@/components/iso/readout-text';
import { Dots, Line, Solid } from '@/components/iso/react/draw';
import { Stage, asksForStillness } from '@/components/iso/react/live';
import { LiveSolid, writeSolid } from '@/components/iso/live-solid';
import {
  HEIGHT,
  IRIS_OPEN_GAP,
  MAX_POSES,
  PARTS,
  WIDTH,
  armDrawing,
  armFor,
  lookBetween,
  pegsFor,
  poseDirection,
  wristSamples,
  type ArmDrawing,
  type Part,
  type WristTurns,
} from '@/components/iso/figures/hand-eye-bench';

/** Compare the information in two pose sequences at the same sample count. */

/** OpenCV calibrateHandEye: two motions with non-parallel axes, so three poses. */
export const MIN_POSES = 3;
export const DEFAULT_POSES = 3;

const TURNS: readonly Preset<WristTurns>[] = [
  { id: 'one-axis', label: 'Turn about one axis' },
  { id: 'varied', label: 'Turn and tilt' },
];

/** Seconds the arm takes to swing from one pose to the next. */
const SWING_SECONDS = 0.55;

function BenchPart({ part }: { part: Part }) {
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
    if (part.paint === 'dark') return <path className="iso-line" style={{ fill: 'var(--anatomy-lo)', stroke: 'none' }} d={part.d} />;
    return <path className="iso-shade" data-shade={part.paint} d={part.d} />;
  }
  return null;
}

type Piece = ArmDrawing['pieces'][number];
/** One live piece of the arm: its element is rewritten each frame. */
function PieceView({ piece, register }: { piece: Piece; register: (el: SVGGElement | SVGPathElement | null) => void }) {
  if (piece.kind === 'solid') return <LiveSolid ref={register} paths={piece.paths} tone={piece.tone} lit={piece.lit} />;
  if (piece.kind === 'line') return <path ref={register} className="iso-line" data-tone={piece.tone} d={piece.d} />;
  if (piece.kind === 'fill') {
    if (piece.paint === 'interior') return <path ref={register} className="iso-shade" data-shade={0} d={piece.d} />;
    if (piece.paint === 'top') return <path ref={register} className="iso-top" d={piece.d} />;
    return <path ref={register} data-testid="hand-eye-blades" style={{ fill: 'var(--anatomy-lo)', fillRule: 'evenodd', stroke: 'none' }} d={piece.d} />;
  }
  return (
    <g ref={register}>
      <path className="iso-shade" data-shade={2} d={piece.d} />
      <path className="iso-top" d={piece.shade} />
      <path className="iso-line iso-edge" data-tone="mid" d={piece.d} />
    </g>
  );
}

/** Write a drawing into the pieces' elements, in the same order. */
function writePieces(elements: Array<SVGGElement | SVGPathElement | null>, drawing: ArmDrawing) {
  drawing.pieces.forEach((piece, index) => {
    const el = elements[index];
    if (!el) return;
    if (piece.kind === 'solid') writeSolid(el as SVGGElement, piece.paths);
    else if (piece.kind === 'ball') {
      const paths = el.querySelectorAll('path');
      paths[0]?.setAttribute('d', piece.d);
      paths[1]?.setAttribute('d', piece.shade);
      paths[2]?.setAttribute('d', piece.d);
    } else el.setAttribute('d', piece.d);
  });
}

function readout(poses: number, turns: WristTurns): string {
  if (poses === 1) return '1 pose gives no motion to compare.';
  if (poses === 2) return '2 poses give only one turn.';
  if (turns === 'one-axis') return `${poses} level poses leave the camera height unknown.`;
  return `${poses} poses with turns about different axes locate the mount.`;
}

export function HandEyePoses({ className }: { className?: string }) {
  const uid = useId();
  const descriptionId = `${uid}-description`;
  const sliderId = `${uid}-poses`;
  const citationFor = useCitationLookup();
  const minimumSource = citationFor('opencv-hand-eye-docs-2026');
  const plateauSource = citationFor('moveit-hand-eye-tutorial-2026');
  const [poses, setPoses] = useState(DEFAULT_POSES);
  const [turns, setTurns] = useState<WristTurns>('varied');
  const solvable = poses >= MIN_POSES && turns === 'varied';
  const gap = solvable ? 0 : IRIS_OPEN_GAP;
  const result = readout(poses, turns);

  // The arm swings to the chosen pose along the great circle round the board (so the camera keeps looking at
  // its centre) and the iris eases to its gap. The first render draws the pose itself, so it hydrates as is.
  const pieces = useRef<Array<SVGGElement | SVGPathElement | null>>([]);
  const shown = useRef<{ look: ReturnType<typeof poseDirection>; gap: number; turns: WristTurns } | null>(null);
  const rest = armDrawing(armFor(poseDirection(poses - 1, turns)), gap);
  // A layout effect, so the arm is redrawn where it was before the browser paints the new count's props.
  useLayoutEffect(() => {
    const target = poseDirection(poses - 1, turns);
    const from = shown.current;
    if (!from || from.turns !== turns || asksForStillness()) {
      shown.current = { look: target, gap, turns };
      writePieces(pieces.current, armDrawing(armFor(target), gap));
      return;
    }
    writePieces(pieces.current, armDrawing(armFor(from.look), from.gap));
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = asksForStillness() ? 1 : Math.min(1, (now - start) / 1000 / SWING_SECONDS);
      const s = t * t * (3 - 2 * t);
      const look = lookBetween(from.look, target, s, turns);
      const g = from.gap + (gap - from.gap) * s;
      shown.current = { look, gap: g, turns };
      writePieces(pieces.current, armDrawing(armFor(look), g));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [poses, turns, gap]);

  return (
    <InstrumentFigure
      figureId="hand-eye-poses"
      className={className}
      kicker="Hand-eye calibration"
      heading="Different wrist rotations reveal where the camera sits"
      controls={
        <>
          <PresetGroup label="Which wrist turns locate the camera?" presets={TURNS} value={turns} onChange={setTurns} />
          <SliderRow
            htmlFor={sliderId}
            label="Camera poses"
            value={<span data-testid="hand-eye-count">{poses} of {MAX_POSES}</span>}
          >
            <input
              id={sliderId}
              type="range"
              data-brand-control-id="control:input"
              min={1}
              max={MAX_POSES}
              step={1}
              value={poses}
              onChange={(e) => setPoses(Number(e.target.value))}
              aria-valuetext={result}
              className={INSTRUMENT_SLIDER_CLASS}
            />
          </SliderRow>
        </>
      }
      stage={
        <AnatomyStage
          viewWidth={340}
          hint="Dots mark sampled wrist positions. Pegs count them."
          readout={<span data-testid="hand-eye-readout"><ReadoutText>{result}</ReadoutText></span>}
          status={solvable ? 'Closed ring · enough independent turns' : 'Open ring · more independent turns needed'}
          data-testid="hand-eye-bench"
          data-poses={poses}
        >
          <Stage className="iso-stage">
            <svg
              className="iso-svg"
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              role="img"
              focusable="false"
              aria-label={`A wrist camera faces a checkerboard on the bench. ${result} The ring is ${solvable ? 'closed' : 'open'}.`}
              aria-describedby={descriptionId}
              data-testid="hand-eye-stage"
            >
              {PARTS.map((part, index) => {
                if (part.kind !== 'live') return <BenchPart key={index} part={part} />;
                if (part.id === 'pegs') {
                  return (
                    <g key="pegs" data-testid="hand-eye-pegs">
                      {pegsFor(poses).map((peg, k) => (
                        <g key={k} data-peg="">
                          <Solid paths={peg.paths} tone={peg.newest ? 'hi' : 'mid'} />
                        </g>
                      ))}
                    </g>
                  );
                }
                return (
                  <g key="arm">
                    <Dots points={wristSamples(poses, turns)} size={2.6} tone="hi" />
                    <g data-testid="hand-eye-ring" data-open={solvable ? undefined : ''} data-gap={gap.toFixed(3)}>
                      {rest.pieces.map((piece, k) => (
                        <PieceView key={k} piece={piece} register={(el) => void (pieces.current[k] = el)} />
                      ))}
                    </g>
                  </g>
                );
              })}
            </svg>
          </Stage>
        </AnatomyStage>
      }
      caption="Set the count to 20 and switch wrist movements to see which sequence locates the camera."
      method={
        <>
          <div>
            The board stays fixed and its square size is known. OpenCV needs at least two turns about
            non-parallel axes. In the level sweep, moving the camera mount along the turn axis would
            produce the same relative motions. Tilting the wrist breaks that ambiguity. MoveIt typically
            sees the fit level off around 12 to 15 varied poses. Check accuracy on a separate target.
          </div>
          <ChartDescription
            id={descriptionId}
            form="table"
            open
            summary="Which poses locate the camera?"
            description="In this model 3 poses with turns about different axes locate the camera mount. Even 20 poses about one axis leave its height unknown. Check the fitted mount against an independent target."
            rowHeader="Poses"
            columns={[{ header: 'One axis' }, { header: 'Turn and tilt' }]}
            rows={[
              { label: '1', values: ['No motion', 'No motion'] },
              { label: '2', values: ['One turn', 'One turn'] },
              { label: '3 to 20', values: ['Offset along axis unknown', 'Mount can be located'] },
            ]}
          />
        </>
      }
      source={
        <span data-testid="hand-eye-source">
          {minimumSource ? (
            <a data-brand-control-id="control:link-focus" href={minimumSource.url} target="_blank" rel="noopener" className="underline-offset-2">
              {minimumSource.label}
            </a>
          ) : (
            'OpenCV'
          )}
          ;{' '}
          {plateauSource ? (
            <a data-brand-control-id="control:link-focus" href={plateauSource.url} target="_blank" rel="noopener" className="underline-offset-2">
              {plateauSource.label}
            </a>
          ) : (
            'MoveIt'
          )}
          .
        </span>
      }
    />
  );
}
