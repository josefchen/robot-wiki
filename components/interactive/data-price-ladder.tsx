'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { BAR_PLOT_WIDTH, BarCell, BarItem } from '@/components/motion/chart';
import { FigureStage } from '@/components/motion/figure-frame';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure } from '@/components/ui/instrument';
import {
  DATA_ORDERS,
  DATA_PRICE_LADDER_DESCRIPTION,
  DATA_PRICE_LADDER_SOURCES,
  MINIMUM_RECORDED_HOURS,
  orderTotal,
  usd,
} from '@/lib/data-price-ladder';

const largestOrder = Math.max(...DATA_ORDERS.map((order) => orderTotal(order.hourlyUsd)));
/** Room for the longest price, “from $4,500”, after its bar, in CSS pixels. */
const VALUE_ROOM = 92;

export function DataPriceLadder({ className }: { className?: string }) {
  const descriptionId = useId();
  const citationFor = useCitationLookup();
  const record = citationFor(DATA_PRICE_LADDER_SOURCES[0]);

  return (
    <InstrumentFigure
      figureId="data-price-ladder"
      className={className}
      heading="What do ten recorded hours cost?"
      stage={
        <FigureStage>
          <div className="font-sans text-base text-text">
            Robotics Center sells at least {MINIMUM_RECORDED_HOURS} recorded hours at a time. Each bar is its lowest price for that kind of recording.
          </div>
          <div role="list" aria-label="Minimum order prices" aria-describedby={descriptionId} className="mt-4 grid gap-3" style={{ maxWidth: BAR_PLOT_WIDTH }}>
            {DATA_ORDERS.map((order) => {
              const total = orderTotal(order.hourlyUsd);
              return (
                <BarItem role="listitem" key={order.id} data-order={order.id} name={order.label} note={order.delivers}>
                  <BarCell
                    percent={100 * total / largestOrder}
                    value={`from ${usd(total)}`}
                    room={VALUE_ROOM}
                    role={order.id === 'robot-arm' ? 'highlight' : 'measurement'}
                  />
                </BarItem>
              );
            })}
          </div>
        </FigureStage>
      }
      caption="A handheld gripper records a path to imitate. Converting that path into motor commands requires the geometry of the robot’s arm."
      method={
        <>
          <div>
            Multiply each listing’s price per recorded hour by its minimum order. The bars start at zero.
            The table names the lowest-priced listing of each kind; the last column is the minimum order at the
            highest price listed for that kind. The seller confirms availability after an order.
          </div>
          <ChartDescription
            open
            id={descriptionId}
            form="table"
            summary="Listed hourly prices"
            description={DATA_PRICE_LADDER_DESCRIPTION}
            rowHeader="Seller’s listing"
            columns={[{ header: 'Per hour', numeric: true }, { header: 'Minimum order', numeric: true }, { header: 'At the highest price', numeric: true }]}
            rows={DATA_ORDERS.map((order) => ({
              label: order.listing,
              values: [usd(order.hourlyUsd), usd(orderTotal(order.hourlyUsd)), usd(orderTotal(order.topHourlyUsd))],
            }))}
          />
        </>
      }
      source={
        record ? (
          <a data-brand-control-id="control:link-focus" href={record.url} className="underline-offset-2">
            Robotics Center dataset listings, checked 5 December 2026
          </a>
        ) : 'Robotics Center dataset listings, checked 5 December 2026'
      }
    />
  );
}
