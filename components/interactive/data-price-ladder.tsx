'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { roleColour } from '@/components/motion/chart';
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

export function DataPriceLadder({ className }: { className?: string }) {
  const descriptionId = useId();
  const citationFor = useCitationLookup();
  const record = citationFor(DATA_PRICE_LADDER_SOURCES[0]);

  return (
    <InstrumentFigure
      figureId="data-price-ladder"
      className={className}
      heading="What do ten recorded hours buy?"
      stage={
        <FigureStage>
          <div className="font-sans text-base text-text">
            Each price buys {MINIMUM_RECORDED_HOURS} recorded hours at Robotics Center, the minimum order.
          </div>
          <div role="list" aria-label="Minimum order prices" aria-describedby={descriptionId} className="mt-5 grid gap-5 font-sans">
            {DATA_ORDERS.map((order) => {
              const total = orderTotal(order.hourlyUsd);
              const role = order.id === 'robot-arm' ? 'highlight' : 'measurement';
              return (
                <div role="listitem" key={order.id} data-order={order.id} className="grid min-w-0 gap-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-base font-semibold text-text">
                    <span>{order.label}</span>
                    <span className="tabular-nums">{usd(total)}</span>
                  </div>
                  <div
                    aria-hidden="true"
                    data-chart-mark="bar"
                    data-chart-role={role}
                    className="my-1 h-2"
                    style={{ backgroundColor: roleColour(role), width: `${100 * total / largestOrder}%` }}
                  />
                  <div className="text-sm leading-normal text-text">{order.delivers}</div>
                </div>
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
            The seller confirms availability after an order.
          </div>
          <ChartDescription
            open
            id={descriptionId}
            form="table"
            summary="Listed hourly prices"
            description={DATA_PRICE_LADDER_DESCRIPTION}
            rowHeader="Seller’s listing"
            columns={[{ header: 'Per hour', numeric: true }, { header: 'Minimum order', numeric: true }]}
            rows={DATA_ORDERS.map((order) => ({
              label: order.listing,
              values: [usd(order.hourlyUsd), usd(orderTotal(order.hourlyUsd))],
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
