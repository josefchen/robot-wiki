'use client';

import { useId, useState } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { INSTRUMENT_SLIDER_CLASS, InstrumentFigure, PlotStage, SliderRow } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import { CHART_STROKE, CHART_STRUCTURE, DirectLabel, roleColour } from '@/components/motion/chart';
import { useEasedValue } from '@/components/motion/use-eased-value';
import {
  EPISODE_FRAMES,
  FILE_COUNTS,
  LEROBOT_LAYOUT_DESCRIPTION,
  LEROBOT_LAYOUT_SOURCES,
  STREAMS,
  TOTAL_FRAMES,
  clock,
  episodeSpan,
} from '@/lib/lerobot-file-layout';

/**
 * LeRobotFileLayout: one real dataset stored twice. On the left every
 * episode is three small files; on the right all 50 episodes share three
 * files, cut at their real lengths. The slider picks an episode and both
 * sides mark where it lives, which is what the format's index does.
 */

const WIDTH = 320;
const ROW = 64;
const LABEL = 13;
const PER_LINE = 25;
const PITCH = WIDTH / PER_LINE;
const HEIGHT = ROW * STREAMS.length - 14;
const f = (v: number) => Number(v.toFixed(2));
const QUIET = CHART_STRUCTURE.grid;
const LIT = roleColour('highlight');
const EDGE = { stroke: CHART_STRUCTURE.axes, strokeWidth: CHART_STROKE.structure } as const;

function SeparateFiles({ index }: { index: number }) {
  return STREAMS.map((stream, row) => (
    <g key={stream.id} data-testid={`v21-${stream.id}`}>
      <DirectLabel x={0} y={row * ROW + LABEL}>{stream.label}</DirectLabel>
      {EPISODE_FRAMES.map((_, i) => (
        <rect
          key={i}
          data-lit={i === index ? '' : undefined}
          x={f((i % PER_LINE) * PITCH + 0.5)}
          y={row * ROW + 20 + Math.floor(i / PER_LINE) * 15}
          width={f(PITCH - 3)}
          height={12}
          fill={i === index ? LIT : QUIET}
          {...EDGE}
        />
      ))}
    </g>
  ));
}

function SharedFiles({ from, to }: { from: number; to: number }) {
  const x = (frame: number) => f(0.5 + (frame / TOTAL_FRAMES) * (WIDTH - 1));
  const cuts = EPISODE_FRAMES.map((_, i) => episodeSpan(i).from).slice(1);
  return STREAMS.map((stream, row) => {
    const top = row * ROW + 20;
    return (
      <g key={stream.id} data-testid={`v30-${stream.id}`}>
        <DirectLabel x={0} y={row * ROW + LABEL}>{stream.label}</DirectLabel>
        <rect x={0.5} y={top} width={WIDTH - 1} height={27} fill={QUIET} stroke="none" />
        <rect data-lit="" x={x(from)} y={top} width={f(x(to) - x(from))} height={27} fill={LIT} />
        <path d={cuts.map((c) => `M${x(c)} ${top} V${top + 27}`).join(' ')} fill="none" stroke={CHART_STRUCTURE.grid} strokeWidth={CHART_STROKE.structure} />
        <rect x={0.5} y={top} width={WIDTH - 1} height={27} fill="none" {...EDGE} />
      </g>
    );
  });
}

export function LeRobotFileLayout({ className }: { className?: string }) {
  const uid = useId();
  const citationFor = useCitationLookup();
  const [episode, setEpisode] = useState(17);
  const span = episodeSpan(episode - 1);
  const from = useEasedValue(span.from, 500);
  const to = useEasedValue(span.to, 500);
  const place = `${clock(span.from)} to ${clock(span.to)}`;

  return (
    <InstrumentFigure
      figureId="lerobot-file-layout"
      className={className}
      kicker="One dataset, two formats"
      heading="Format 3.0 turns 154 files into seven"
      controls={
        <SliderRow htmlFor={`${uid}-episode`} label="Find episode" value={`${episode} of ${EPISODE_FRAMES.length}`}>
          <input
            id={`${uid}-episode`}
            type="range"
            min={1}
            max={EPISODE_FRAMES.length}
            step={1}
            value={episode}
            onChange={(event) => setEpisode(Number(event.target.value))}
            aria-valuetext={`Episode ${episode}, ${place} in the shared videos`}
            className={INSTRUMENT_SLIDER_CLASS}
          />
        </SliderRow>
      }
      stage={
        <FigureStage>
          <div className="grid gap-x-12 gap-y-8 max-sm:px-3 sm:grid-cols-2">
            <div>
              <div className="mb-3 font-sans text-sm text-text"><strong className="font-semibold">Format 2.1.</strong> Each box is one file.</div>
              <div className="@container"><PlotStage viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-label="Format 2.1: 150 separate files in three groups" aria-describedby={`${uid}-description`}>
                <SeparateFiles index={episode - 1} />
              </PlotStage></div>
              <div data-figure-readout="" className="mt-3 font-sans text-sm text-text">Episode {episode} is three files of its own.</div>
            </div>
            <div>
              <div className="mb-3 font-sans text-sm text-text"><strong className="font-semibold">Format 3.0.</strong> Each long bar is one file.</div>
              <div className="@container"><PlotStage viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-label="Format 3.0: three shared files cut into 50 episodes" aria-describedby={`${uid}-description`}>
                <SharedFiles from={from} to={to} />
              </PlotStage></div>
              <div data-figure-readout="" data-testid="lerobot-layout-readout" className="mt-3 font-sans text-sm text-text">Episode {episode} runs from {place} in each video.</div>
            </div>
          </div>
        </FigureStage>
      }
      caption="An index records where each episode starts and ends, so many episodes can share a few files."
      method={
        <>
          <div>
            Both revisions of lerobot/svla_so101_pickplace on the Hugging Face Hub, read in December 2026. The boxes and bars
            leave out four metadata files in each format; the totals include them. Slices are drawn at the recorded length
            of each episode at 30 frames per second. File sizes are not to scale.
          </div>
          <ChartDescription
            id={`${uid}-description`}
            form="table"
            summary="Files on disk in each format"
            description={LEROBOT_LAYOUT_DESCRIPTION}
            rowHeader="format"
            columns={[
              { header: 'motor-data files', numeric: true },
              { header: 'video files', numeric: true },
              { header: 'metadata files', numeric: true },
              { header: 'total', numeric: true },
            ]}
            rows={Object.entries(FILE_COUNTS).map(([version, c]) => ({
              label: version.slice(1),
              values: [c.data, c.video, c.meta, c.total].map(String),
            }))}
          />
        </>
      }
      source={
        <span data-testid="lerobot-file-layout-source">
          {LEROBOT_LAYOUT_SOURCES.map((id, i) => {
            const record = citationFor(id);
            return (
              <span key={id}>
                {i > 0 ? ', ' : null}
                {record ? (
                  <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">{record.label}</a>
                ) : id}
              </span>
            );
          })}
          .
        </span>
      }
    />
  );
}
