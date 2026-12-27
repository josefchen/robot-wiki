'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure, PlotStage } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import { CHART_STROKE, CHART_STRUCTURE, roleColour } from '@/components/motion/chart';
import {
  DROID_EPISODES,
  DROID_FRAMES,
  EPISODE_PICTURES,
  ONE_PICTURE_READ_DESCRIPTION,
  ONE_PICTURE_READ_SOURCES,
  PICTURE_READS,
  WANTED_PICTURE,
  picturesRead,
  type PictureRead,
} from '@/lib/one-picture-read';

/**
 * OnePictureRead: one episode drawn four times as a contact sheet, a box for
 * every picture. The accent marks the picture training asked for and the
 * dark boxes are the ones a reader has to go through to reach it. The sheets
 * run from the most reading to the least. Static: no controls, no motion.
 */

/** 17 by 17 boxes hold the 289 pictures exactly. */
const ACROSS = Math.ceil(Math.sqrt(EPISODE_PICTURES));
const DOWN = Math.ceil(EPISODE_PICTURES / ACROSS);
const PITCH = { x: 9, y: 6 } as const;
const BOX = { width: 7, height: 4 } as const;
/** The wanted picture is drawn larger, so it also stands out without its color. */
const GROW = 1.5;
const WIDTH = ACROSS * PITCH.x;
const HEIGHT = DOWN * PITCH.y;

const PICTURES = Array.from({ length: EPISODE_PICTURES }, (_, i) => ({
  number: i + 1,
  x: (i % ACROSS) * PITCH.x + (PITCH.x - BOX.width) / 2,
  y: Math.floor(i / ACROSS) * PITCH.y + (PITCH.y - BOX.height) / 2,
}));
const WANTED = PICTURES[WANTED_PICTURE - 1];

const pictures = (count: number) => `${count} ${count === 1 ? 'picture' : 'pictures'} read`;

/** The boxes of one state as a single path: 289 boxes in four sheets would be over a thousand elements. */
const boxes = (from: number, to: number) =>
  PICTURES.filter(({ number }) => number >= from && number <= to && number !== WANTED_PICTURE)
    .map(({ x, y }) => `M${x} ${y}h${BOX.width}v${BOX.height}h${-BOX.width}z`)
    .join('');

function ContactSheet({ read, descriptionId }: { read: PictureRead; descriptionId: string }) {
  const count = picturesRead(read);
  return (
    <div data-testid={`sheet-${read.id}`} className="grid grid-rows-[1fr_auto_auto] gap-2">
      <div className="font-sans text-sm text-text">
        <strong className="block font-semibold">{read.name}</strong>
        <span className="block text-text-dim">{read.unit}</span>
      </div>
      <div>
        <PlotStage viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-label={`${read.name}: ${pictures(count)}`} aria-describedby={descriptionId}>
          <path
            data-testid={`unread-${read.id}`}
            d={boxes(1, read.from - 1) + boxes(read.to + 1, EPISODE_PICTURES)}
            fill="none"
            stroke={CHART_STRUCTURE.grid}
            strokeWidth={CHART_STROKE.structure}
          />
          <path data-testid={`read-${read.id}`} data-chart-role="value" d={boxes(read.from, read.to)} fill={roleColour('value')} />
          <rect
            data-chart-role="highlight"
            x={WANTED.x - GROW}
            y={WANTED.y - GROW}
            width={BOX.width + 2 * GROW}
            height={BOX.height + 2 * GROW}
            fill={roleColour('highlight')}
            stroke="var(--motion-stage)"
            strokeWidth={CHART_STROKE.structure}
          />
        </PlotStage>
      </div>
      <div data-figure-readout="" className="font-sans text-sm text-text">{pictures(count)}</div>
    </div>
  );
}

export function OnePictureRead({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();

  return (
    <InstrumentFigure
      figureId="one-picture-read"
      className={className}
      kicker="One picture, four formats"
      heading="Fetching one picture can mean reading a whole episode"
      stage={
        <FigureStage>
          <p className="m-0 font-sans text-sm text-text-dim">
            Each box is one picture from an episode of {EPISODE_PICTURES}. Training asks for the blue one. Dark boxes are
            read to reach it.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
            {PICTURE_READS.map((read) => (
              <ContactSheet key={read.id} read={read} descriptionId={descriptionId} />
            ))}
          </div>
        </FigureStage>
      }
      caption="These counts assume 289 pictures at 15 a second, with keyframes every 30 pictures (two seconds) in web video and every two in LeRobot."
      method={
        <>
          <div>
            Schematic: it counts pictures, not measured bytes or seconds. RLDS pictures are read from disk but can stay
            compressed; video pictures must also be decoded. The episode is the average of LeRobot&rsquo;s
            copy of DROID, {DROID_FRAMES.toLocaleString('en-US')} frames in {DROID_EPISODES.toLocaleString('en-US')}{' '}
            episodes. Web video has a keyframe every two to four seconds; two is used here. Picture {WANTED_PICTURE} is a worst case for both videos: it comes just before a keyframe, so
            decoding starts at the keyframe before it. LeRobot&rsquo;s sheet uses the recorder&rsquo;s default
            setting, the HDF5 half of the last sheet follows ALOHA&rsquo;s recorder and the Zarr half follows UMI. Each
            extra camera repeats the work, except in RLDS, where one record holds every camera.
          </div>
          <ChartDescription
            id={descriptionId}
            form="table"
            summary="Pictures read in each format"
            description={ONE_PICTURE_READ_DESCRIPTION}
            rowHeader="format"
            columns={[
              { header: 'pictures read', numeric: true },
              { header: 'share of the episode', numeric: true },
            ]}
            rows={PICTURE_READS.map((read) => ({
              label: read.name,
              values: [String(picturesRead(read)), `${Number(((100 * picturesRead(read)) / EPISODE_PICTURES).toFixed(1))}%`],
            }))}
          />
        </>
      }
      source={
        <span data-testid="one-picture-read-source">
          {ONE_PICTURE_READ_SOURCES.map((id, i) => {
            const record = citationFor(id);
            return (
              <span key={id}>
                {i > 0 ? ', ' : null}
                {record ? (
                  <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">
                    {record.label}
                  </a>
                ) : (
                  id
                )}
              </span>
            );
          })}
          .
        </span>
      }
    />
  );
}
