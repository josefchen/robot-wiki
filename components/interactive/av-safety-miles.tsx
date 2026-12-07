'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure, PlotStage } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import {
  CHART_STROKE,
  CHART_STRUCTURE,
  CHART_TYPE,
  CHART_VIEW_WIDTH,
  DirectLabel,
  PointMarker,
  roleColour,
} from '@/components/motion/chart';
import {
  AV_SAFETY_CITATION_ID,
  FATALITY_ID,
  FLEET_YEARS,
  SAFETY_BENCHMARKS,
  benchmarkOf,
  upperRateAfterZero,
} from '@/lib/av-safety-miles';

/**
 * AvSafetyMiles: the failure-free miles Kalra and Paddock's RAND study
 * says a driverless fleet must drive to show, at 95 percent confidence,
 * that it fails no more often than human drivers, against three human
 * benchmarks on a ruler that steps by ten times. The deaths benchmark
 * takes the accent and carries the report's 12.5-year fleet note. The
 * chart is static: no controls, no state, no motion.
 */

const WIDTH = CHART_VIEW_WIDTH;
const PLOT = { left: 10, right: 330 } as const;
const LOG = [6, 9] as const;
const TICKS = [
  { exp: 6, text: '1 million', anchor: 'start' as const },
  { exp: 7, text: '10 million', anchor: 'middle' as const },
  { exp: 8, text: '100 million', anchor: 'middle' as const },
  { exp: 9, text: '1 billion', anchor: 'end' as const },
];
const TOP = 6;
const ROW_PITCH = 40;
const NAME_BASELINE = 12;
const TRACK = 28;
// Stage text keeps its CSS size while the viewBox shrinks on phones, so the
// note sits a full line plus margin below the readout it annotates.
const NOTE_OFFSET = 25;
const NOTE_GAP = 22;
const LEAD_INDEX = SAFETY_BENCHMARKS.findIndex((b) => b.id === FATALITY_ID);
const rowTop = (i: number) => TOP + i * ROW_PITCH + (i > LEAD_INDEX ? NOTE_GAP : 0);
const AXIS_Y = rowTop(SAFETY_BENCHMARKS.length - 1) + ROW_PITCH;
const HEIGHT = AXIS_Y + 40;
const f = (v: number) => Number(v.toFixed(2));
const xFor = (miles: number) =>
  f(PLOT.left + ((Math.log10(miles) - LOG[0]) / (LOG[1] - LOG[0])) * (PLOT.right - PLOT.left));

const DEATHS = benchmarkOf(FATALITY_ID);
const SHORT_RUN = 100e6;
const CAPTION = "Rarer events take more miles to test against the 2013 US rate.";
const DESCRIPTION = "Each row counts one outcome. RAND calculated 275 million miles with zero deaths, 3.9 million with zero reported injuries, or 1.6 million with zero reported crashes. A nonfatal crash can occur during the deaths test.";

export function AvSafetyMiles({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();
  const record = citationFor(AV_SAFETY_CITATION_ID);

  return (
    <InstrumentFigure
      figureId="av-safety-miles"
      className={className}
      kicker="Testing rare events"
      heading="How many miles would match the 2013 US benchmark?"
      stage={
        <FigureStage>
          <div className="grid gap-3 pb-4 font-sans leading-snug text-text" data-testid="av-confidence-summary">
            <p className="text-lg font-medium">Suppose two fleets each record zero deaths.</p>
            <table className="w-full border-collapse text-left text-sm tabular-nums">
              <caption className="sr-only">One-sided 95% upper bounds after zero deaths</caption>
              <thead>
                <tr className="align-bottom">
                  <th scope="col" className="pb-2 pr-3 font-medium">Miles driven</th>
                  <th scope="col" className="pb-2 font-medium">95% upper bound<br />Deaths per 100 million miles</th>
                </tr>
              </thead>
              <tbody>
                <tr><th scope="row" className="py-2 pr-3 font-normal">100 million</th><td>{upperRateAfterZero(SHORT_RUN).toFixed(2)}</td></tr>
                <tr><th scope="row" className="py-1 pr-3 font-normal">{DEATHS.printedText}</th><td>{upperRateAfterZero(DEATHS.printedMiles).toFixed(2)} (2013 US benchmark)</td></tr>
              </tbody>
            </table>
            <p data-testid="av-confidence-coverage" className="text-sm">
              More miles narrow the upper bound. In repeated studies of this design, at least 95% of the bounds would cover the true rate.
            </p>
          </div>
          <PlotStage
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            aria-label="Miles with zero events needed for each 2013 US benchmark"
            aria-describedby={descriptionId}
            data-testid="av-safety-miles-stage"
          >
            <g stroke={CHART_STRUCTURE.grid} strokeWidth={CHART_STROKE.structure}>
              {TICKS.map((t) => (
                <line key={t.exp} x1={xFor(10 ** t.exp)} x2={xFor(10 ** t.exp)} y1={TOP} y2={AXIS_Y} />
              ))}
            </g>
            <g data-chart-axes="" stroke={CHART_STRUCTURE.axes} strokeWidth={CHART_STROKE.structure}>
              <line x1={PLOT.left} x2={PLOT.right} y1={AXIS_Y} y2={AXIS_Y} />
            </g>
            {SAFETY_BENCHMARKS.map((benchmark, i) => {
              const top = rowTop(i);
              const track = top + TRACK;
              const lead = benchmark.id === FATALITY_ID;
              const x = xFor(benchmark.printedMiles);
              return (
                <g
                  key={benchmark.id}
                  data-testid={`av-safety-miles-${benchmark.id}`}
                  data-series={benchmark.id}
                  data-miles={benchmark.printedMiles}
                >
                  <DirectLabel x={PLOT.left} y={top + NAME_BASELINE} seriesFor={benchmark.id}>
                    <tspan fontWeight={lead ? 700 : 600}>{benchmark.label}</tspan>
                  </DirectLabel>
                  <line
                    x1={PLOT.left}
                    x2={PLOT.right}
                    y1={track}
                    y2={track}
                    stroke={CHART_STRUCTURE.grid}
                    strokeWidth={CHART_STROKE.structure}
                  />
                  <PointMarker x={x} y={track} role={lead ? 'highlight' : 'measurement'} />
                  <text
                    data-scene-readout=""
                    x={f(lead ? x - 8 : x + 8)}
                    y={track + 4}
                    textAnchor={lead ? 'end' : 'start'}
                    fontSize={CHART_TYPE.readoutPx}
                    fontWeight={lead ? 700 : 400}
                    fill={CHART_STRUCTURE.label}
                  >
                    {benchmark.printedText} miles
                  </text>
                  {lead ? (
                    <text
                      data-figure-annotation=""
                      data-testid="av-safety-miles-fleet-years"
                      data-series-label-for={benchmark.id}
                      x={PLOT.left}
                      y={track + NOTE_OFFSET}
                      fontSize={CHART_TYPE.labelPx}
                      fill={roleColour('highlight')}
                    >
                      {`about ${FLEET_YEARS} years for 100 cars driving nonstop`}
                    </text>
                  ) : null}
                </g>
              );
            })}
            {TICKS.map((t) => (
              <text
                key={t.exp}
                data-scene-tick=""
                x={xFor(10 ** t.exp)}
                y={AXIS_Y + 16}
                textAnchor={t.anchor}
                fontSize={CHART_TYPE.tickPx}
                fill={CHART_STRUCTURE.labelSecondary}
              >
                {t.text}
              </text>
            ))}
            <text
              data-scene-axis=""
              x={PLOT.right}
              y={AXIS_Y + 34}
              textAnchor="end"
              fontSize={CHART_TYPE.axisPx}
              fill={CHART_STRUCTURE.labelSecondary}
            >
              Miles with zero events of that kind (tenfold steps)
            </text>
          </PlotStage>

        </FigureStage>
      }
      caption={CAPTION}
      method={
        <>
          <p data-testid="av-model-assumptions">
            RAND treats each mile as an independent trial with the same chance of the event. Each row assumes zero events of its own kind.
            A fleet could have a nonfatal crash and still qualify for the deaths row. Equation 2 gives the required mileage.
            The {FLEET_YEARS} years assume 100 cars at 25 miles per hour, around the clock.
          </p>
          <ChartDescription
            open
            id={descriptionId}
            form="table"
            summary="Miles with zero events of the specified kind"
            description={DESCRIPTION}
            rowHeader="human benchmark"
            columns={[{ header: 'miles with zero such events at 95% confidence', numeric: true }]}
            rows={SAFETY_BENCHMARKS.map((b) => ({ label: b.row, values: [b.printedText] }))}
          />
        </>
      }
      source={
        <span data-testid="av-safety-miles-source">
          {record ? (
            <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">
              {record.label}
            </a>
          ) : (
            'Kalra and Paddock, RAND, 2016'
          )}
          .
        </span>
      }
    />
  );
}
