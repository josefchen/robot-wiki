'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import { BAR_AXIS_HEIGHT, BAR_PITCH, BarAxis, BarPlot, BarRow, barScale } from '@/components/motion/chart';
import {
  DELIVERY_COUNTS,
  DELIVERY_SOURCES,
  WALMART_NOVEMBER_2026,
  WING_ID,
  ZIPLINE_ID,
  ZIPLINE_JANUARY_2026,
  deliveryOf,
} from '@/lib/drone-deliveries';

/**
 * DroneDeliveryCounts: Zipline's and Wing's reported cumulative drone
 * deliveries as two bars on one ruler. Both are the companies' own lower
 * bounds, so each readout keeps its "more than" wording. Zipline takes
 * the accent. The chart is static: no controls, no state, no motion.
 */

const MAX = 3e6;
/** The scale stops short of the plot's edge, so Zipline's wording fits after the longest bar. */
const share = barScale(MAX, 0.62);
const TICKS = [0, 1e6, 2e6, 3e6].map((count) => ({
  at: share(count),
  text: count === 0 ? '0' : `${count / 1e6} million`,
}));
const AXIS_Y = DELIVERY_COUNTS.length * BAR_PITCH;

const ZIPLINE = deliveryOf(ZIPLINE_ID);
const WING = deliveryOf(WING_ID);

const CAPTION =
  "Each bar is a company's own lower bound; Walmart's 2 million overlap Wing's and Zipline's and are not added.";
const DESCRIPTION = `Cumulative drone deliveries as the companies report them. Zipline reports ${ZIPLINE.readout} deliveries since its first commercial delivery in 2016, on a fact sheet read in October 2026. Wing reported ${WING.readout} commercial deliveries in June 2026. Both are lower bounds. Walmart's more than 2 million drone deliveries, reported in November 2026, are not added, because its providers include Wing and Zipline.`;

export function DroneDeliveryCounts({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();

  return (
    <InstrumentFigure
      figureId="drone-delivery-counts"
      className={className}
      kicker="Deliveries, as the companies report them"
      heading="Zipline passed 3 million drone deliveries; Wing passed 1 million"
      stage={
        <FigureStage>
          <BarPlot
            words
            height={AXIS_Y + BAR_AXIS_HEIGHT}
            aria-label="Cumulative drone deliveries reported by Zipline and Wing"
            aria-describedby={descriptionId}
            data-testid="drone-delivery-counts-stage"
          >
            {DELIVERY_COUNTS.map((count, i) => (
              <BarRow
                key={count.id}
                data-testid={`drone-deliveries-${count.id}`}
                data-at-least={count.atLeast}
                y={i * BAR_PITCH}
                series={count.id}
                name={count.operator}
                to={share(count.atLeast)}
                value={count.readout}
                lead={count.id === ZIPLINE_ID}
              />
            ))}
            <BarAxis y={AXIS_Y} end={share(MAX)} ticks={TICKS} title="deliveries made, all time" />
          </BarPlot>
        </FigureStage>
      }
      caption={CAPTION}
      method={
        <>
          <div>
            Zipline&apos;s fact sheet said more than {ZIPLINE.atLeast / 1e6} million on 27 October 2026, up from{' '}
            {ZIPLINE_JANUARY_2026 / 1e6} million in January; Wing&apos;s count is from its 8 June 2026 post. Walmart&apos;s{' '}
            {WALMART_NOVEMBER_2026 / 1e6} million, made with Wing and Zipline, overlap both bars and are not drawn.
          </div>
          <ChartDescription
            open
            id={descriptionId}
            form="table"
            summary="Each operator's reported deliveries"
            description={DESCRIPTION}
            rowHeader="operator"
            columns={[{ header: 'deliveries, as reported' }, { header: 'as of' }]}
            rows={DELIVERY_COUNTS.map((d) => ({ label: d.operator, values: [d.readout, d.asOf] }))}
          />
        </>
      }
      source={
        <span data-testid="drone-delivery-counts-source">
          {DELIVERY_SOURCES.map((id, i) => {
            const record = citationFor(id);
            return (
              <span key={id}>
                {i > 0 ? '; ' : null}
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
