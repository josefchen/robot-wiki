'use client';

import { useId, useState } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { FigureStage, StageReadout, StageStatus } from '@/components/motion/figure-frame';
import { ChartDescription } from '@/components/ui/chart-description';
import { INSTRUMENT_SLIDER_CLASS, InstrumentFigure, PresetGroup, SliderRow } from '@/components/ui/instrument';

const CAMERA_HZ = 30;
const MAX_ARRIVALS = 12;
const HISTORY = [
  { id: 'ten', label: 'Keep last 10', capacity: 10 },
  { id: 'one', label: 'Keep newest', capacity: 1 },
] as const;
type History = typeof HISTORY[number];

/** The reader takes the oldest waiting frame immediately after the last arrival. */
function queueAtRead(arrivals: number, capacity: number) {
  const dropped = Math.max(0, arrivals - capacity);
  const kept = arrivals - dropped;
  const next = kept ? dropped + 1 : null;
  const age = kept ? Number(((kept - 1) * 1000 / CAMERA_HZ).toFixed(1)) : null;
  return { dropped, next, age };
}

function describe(arrivals: number, capacity: number) {
  const { next, age } = queueAtRead(arrivals, capacity);
  if (next === null) return `The queue has space for ${capacity} but holds no frames. There is no picture whose age can be measured.`;
  return `A queue with room for ${capacity} has received ${arrivals} ${arrivals === 1 ? 'frame' : 'frames'} at 30 frames per second. Reading frame ${next} as the newest arrives gives it an age of ${age} milliseconds.`;
}

export function QosQueueAge({ className }: { className?: string }) {
  const sliderId = useId();
  const citationFor = useCitationLookup();
  const source = citationFor('ros2-qos-2026');
  const [history, setHistory] = useState<History>(HISTORY[0]);
  const [arrivals, setArrivals] = useState(10);
  const { dropped, next, age } = queueAtRead(arrivals, history.capacity);
  const waiting = Array.from({ length: arrivals - dropped }, (_, index) => dropped + index + 1);
  const droppedText = dropped > 1 ? `Frames 1 through ${dropped}` : dropped ? 'Frame 1' : 'None';

  return (
    <InstrumentFigure
      figureId="qos-queue-age"
      className={className}
      kicker="Quality of Service"
      heading="How old is the next camera frame?"
      controls={
        <>
          <PresetGroup label="Queue capacity" presets={HISTORY} value={history.id}
            onChange={id => setHistory(id === 'ten' ? HISTORY[0] : HISTORY[1])} testId="qos-queue" />
          <SliderRow htmlFor={sliderId} label="Frames since the queue was empty" value={arrivals}>
            <input id={sliderId} type="range" min={0} max={MAX_ARRIVALS} step={1} value={arrivals}
              aria-valuetext={`${arrivals} ${arrivals === 1 ? 'frame' : 'frames'}`}
              data-brand-control-id="control:input" className={INSTRUMENT_SLIDER_CLASS}
              onChange={event => setArrivals(Number(event.currentTarget.value))} />
          </SliderRow>
        </>
      }
      stage={
        <FigureStage>
          <StageStatus>The camera sends 30 frames per second. The policy reads as the newest frame arrives.</StageStatus>
          <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 gap-y-3 font-sans text-sm">
            <dt className="text-text-dim">Dropped</dt>
            <dd className="m-0" data-qos-dropped="">{droppedText}</dd>
            <dt className="col-span-full text-text-dim sm:col-span-1">Waiting, oldest first</dt>
            <dd className="col-span-full m-0 sm:col-span-1">
              {waiting.length ? (
                <ol aria-label="Frames waiting to be read" role="list" className="m-0! grid max-w-96 list-none grid-cols-10 p-0! tabular-nums">
                  {waiting.map(frame => (
                    <li key={frame} className={`m-0! p-0! ${frame === next ? 'font-bold' : 'text-text-dim'}`}>
                      {frame}<span className="sr-only">{frame === next ? ', next to read' : ''}</span>
                    </li>
                  ))}
                </ol>
              ) : 'Queue empty'}
            </dd>
          </dl>
          <StageReadout className="mt-4" aria-atomic="true">
            {next === null ? 'No frame to read yet.' : `Frame ${next} is ${age} milliseconds old at this read.`}
          </StageReadout>
        </FigureStage>
      }
      caption="One frame in a ten-place queue can be fresh. Once the queue fills, each new frame displaces the oldest. The ten remaining frames always span nine intervals, or 300 milliseconds."
      method={
        <>
          <div>
            The queue starts empty. Frames arrive evenly and instantly. The policy takes the oldest one still waiting.
            If it reads 15 milliseconds later with no new arrival, add 15 milliseconds to the age.
            Transport, inference and motor delays are outside this example.
          </div>
          <ChartDescription form="table" open description={describe(arrivals, history.capacity)}
            summary={`Compare both capacities after ${arrivals} ${arrivals === 1 ? 'arrival' : 'arrivals'}`}
            rowHeader="Queue capacity" columns={[{ header: 'Frame to read' }, { header: 'Age (milliseconds)', numeric: true }]}
            rows={HISTORY.map(option => {
              const reading = queueAtRead(arrivals, option.capacity);
              return { label: option.label, values: [reading.next ?? 'None', reading.age ?? 'No reading'] };
            })} />
        </>
      }
      source={
        <span data-testid="qos-source">
          {source ? <a data-brand-control-id="control:link-focus" href={source.url} target="_blank" rel="noopener" className="underline-offset-2">
            ROS 2 queue settings
          </a> : 'ROS 2 queue settings'}
        </span>
      }
    />
  );
}
