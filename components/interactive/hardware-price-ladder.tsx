'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import {
  BAR_AXIS_HEIGHT,
  BAR_PITCH_BESIDE,
  BAR_PLOT_WIDTH,
  BAR_ROW,
  BarAxis,
  BarGrid,
  BarPlot,
  PointMarker,
  plotShare,
} from '@/components/motion/chart';
import {
  HARDWARE_PRICE_LADDER_CAPTION,
  HARDWARE_PRICE_LADDER_DESCRIPTION,
  HARDWARE_PRICE_LADDER_HEADING,
  LADDER_POINTS,
  LADDER_ROWS,
  listedPrice,
  pointName,
  rowPoints,
  usd,
  type PricedPoint,
} from '@/lib/hardware-price-ladder';

/**
 * HardwarePriceLadder: every price the guide prints for an arm, a humanoid
 * or a robot computer, one line each and cheapest first within its family.
 * The dot stands on a ruler that steps by ten times from $100 to $100,000,
 * with a note on what the price covers beside it. The lines are HTML in one
 * grid, so names, dots and prices keep their columns at every width. The
 * chart is static: no controls, no state, no motion.
 */

const LOG = [2, 5] as const;
const share = (usdValue: number) => (Math.log10(usdValue) - LOG[0]) / (LOG[1] - LOG[0]);
const TICKS = [
  { at: share(100), text: usd(100), testId: 'price-tick-2' },
  { at: share(1000), testId: 'price-tick-3' },
  { at: share(10000), testId: 'price-tick-4' },
  { at: share(100000), text: usd(100000), testId: 'price-tick-5' },
];

const pointKey = (p: PricedPoint) => `${p.rowId}-${p.end}`;

function Product({ point }: { point: PricedPoint }) {
  const at = share(point.priceUsd);
  // The note takes the side of the dot with more room.
  const side = at < 0.5 ? 'left' : 'right';
  const offset = `calc(${plotShare(side === 'left' ? at : 1 - at)} + ${BAR_ROW.valueGap}px)`;
  return (
    <div role="listitem" className="contents" data-testid={`price-point-${pointKey(point)}`} data-price-usd={point.priceUsd}>
      <span>{point.label}</span>
      <span className="relative">
        <svg aria-hidden="true" width="100%" height={BAR_PITCH_BESIDE} overflow="visible" className="block">
          <BarGrid from={0} to={BAR_PITCH_BESIDE} ticks={TICKS} />
          <PointMarker x={plotShare(at)} y={BAR_PITCH_BESIDE / 2} />
        </svg>
        {point.note ? (
          <span className="absolute inset-y-0 whitespace-nowrap bg-[var(--paper)] text-text-dim" style={{ [side]: offset }}>
            {point.note}
          </span>
        ) : null}
      </span>
      <span className="text-right font-mono tabular-nums">{usd(point.priceUsd)}</span>
    </div>
  );
}

export function HardwarePriceLadder({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();
  const sourceIds = [...new Set(LADDER_POINTS.map((p) => p.citationId))];

  return (
    <InstrumentFigure
      figureId="hardware-price-ladder"
      className={className}
      kicker="Listed prices"
      heading={HARDWARE_PRICE_LADDER_HEADING}
      stage={
        <FigureStage>
          <p className="m-0 font-sans text-sm text-text-dim">
            Each step to the right multiplies the price by ten.
          </p>
          <div
            role="group"
            aria-label="Listed prices of arms, humanoids and robot computers"
            aria-describedby={descriptionId}
            data-testid="hardware-price-ladder-stage"
            className="mt-4 grid grid-cols-[max-content_minmax(0,1fr)_max-content] gap-x-3 font-sans text-[12px] leading-6 text-text"
            style={{ maxWidth: BAR_PLOT_WIDTH }}
          >
            {LADDER_ROWS.map((row, i) => (
              <div key={row.id} className="contents">
                <div id={`${descriptionId}-${row.id}`} className={i > 0 ? 'col-span-3 mt-3' : 'col-span-3'}>
                  <span className="font-semibold">{row.label}</span>
                  {row.note ? <span className="text-text-dim">, {row.note}</span> : null}
                </div>
                <div role="list" aria-labelledby={`${descriptionId}-${row.id}`} className="contents" data-testid={`price-strip-${row.id}`}>
                  {rowPoints(row.id).map((point) => <Product key={pointKey(point)} point={point} />)}
                </div>
              </div>
            ))}
            <BarPlot aria-hidden="true" height={BAR_AXIS_HEIGHT} className="col-start-2">
              <BarAxis y={0} end={1} ticks={TICKS} title="listed price, US dollars" />
            </BarPlot>
          </div>
          <p className="mt-3! font-sans text-sm text-text-dim">
            Hands, touch sensors and the Jetson developer kit are priced in the tables above.
          </p>
          <ChartDescription
            id={descriptionId}
            form="table"
            summary={`All ${LADDER_POINTS.length} prices and dates`}
            description={HARDWARE_PRICE_LADDER_DESCRIPTION}
            rowHeader="Product"
            columns={[
              { header: 'Price (USD)', numeric: true },
              { header: 'Date' },
            ]}
            rows={LADDER_POINTS.map((p) => ({
              label: p.row === 'compute' ? `${pointName(p)} (1,000-unit minimum)` : pointName(p),
              values: [listedPrice(p), p.priceAsOf],
            }))}
          />
        </FigureStage>
      }
      caption={HARDWARE_PRICE_LADDER_CAPTION}
      method={
        <div>
          The SO-101 and Koch prices are the totals of their published US parts lists.
          The press reported 9,998 yuan for Bumi at its launch; Noetix lists no price. LimX announced Oli from 158,000 yuan in July 2025.
          Both dollar amounts are approximate conversions. EngineAI SE01, Fourier GR-3 and UBTECH Walker S2 have no maker price, and Figure 03, Atlas and Optimus 3 are not on open sale.
        </div>
      }
      source={
        <span data-testid="hardware-price-ladder-source">
          {sourceIds.map((id, i) => {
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
