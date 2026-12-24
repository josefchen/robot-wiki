'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import { BAR_AXIS_HEIGHT, BAR_PITCH, BarAxis, BarPlot, BarRow, barScale } from '@/components/motion/chart';
import {
  UMI_COLLECTION_RATES,
  UMI_RATES_CITATION_ID,
  UMI_RATE_ID,
  rateOf,
} from '@/lib/umi-collection-rates';

/**
 * UmiCollectionRates: demonstrations recorded per hour on UMI's
 * cup-arrangement task, three ways: by bare hand, with the UMI handheld
 * gripper, and by teleoperating a robot with a spacemouse. One bar per way,
 * its name on the line above, the count at its end. UMI, the series the
 * page is about, takes the accent. The chart is static: no controls, no
 * state, no motion.
 */

const MAX = 250;
const share = barScale(MAX, 0.88);
const TICKS = [0, 100, 200].map((perHour) => ({ at: share(perHour), text: String(perHour) }));
const AXIS_Y = UMI_COLLECTION_RATES.length * BAR_PITCH;

const UMI = rateOf(UMI_RATE_ID);
const HAND = rateOf('bare-hand');
const TELEOP = rateOf('spacemouse');

const CAPTION = `The gripper recorded ${(UMI / TELEOP).toFixed(1)} times as many demonstrations per hour as the controller. The bare hand was faster but recorded no robot data.`;
const DESCRIPTION = `Demonstrations recorded per hour on UMI's cup-arrangement task: ${HAND} by bare hand with no robot, ${UMI} with the UMI handheld gripper and ${TELEOP} by spacemouse teleoperation of a robot. The UMI gripper ran at ${Math.round((UMI / HAND) * 100)} percent of bare-hand speed and ${(UMI / TELEOP).toFixed(1)} times the teleoperation rate.`;

export function UmiCollectionRates({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();
  const record = citationFor(UMI_RATES_CITATION_ID);

  return (
    <InstrumentFigure
      figureId="umi-collection-rates"
      className={className}
      kicker="Demonstrations per hour"
      heading="How quickly can one person record cup demonstrations?"
      stage={
        <FigureStage>
          <p className="m-0 font-sans text-sm text-text-dim">UMI means Universal Manipulation Interface: a handheld gripper that records demonstrations.</p>
          <BarPlot
            className="mt-3"
            height={AXIS_Y + BAR_AXIS_HEIGHT}
            aria-label="Demonstrations per hour by bare hand, UMI gripper and spacemouse teleoperation"
            aria-describedby={descriptionId}
            data-testid="umi-collection-rates-stage"
          >
            {UMI_COLLECTION_RATES.map((rate, i) => (
              <BarRow
                key={rate.id}
                data-testid={`umi-rate-${rate.id}`}
                data-per-hour={rate.perHour}
                y={i * BAR_PITCH}
                series={rate.id}
                name={rate.id === 'spacemouse' ? 'Spacemouse controller steering a robot' : rate.label}
                to={share(rate.perHour)}
                value={String(rate.perHour)}
                lead={rate.id === UMI_RATE_ID}
              />
            ))}
            <BarAxis y={AXIS_Y} end={share(MAX)} ticks={TICKS} title="demonstrations per hour" />
          </BarPlot>
        </FigureStage>
      }
      caption={CAPTION}
      method={
        <>
          <div>
            The UMI project site reports these rates for one task, arranging a cup. The bare hand records no
            robot data and sets the speed to beat.
          </div>
          <ChartDescription
            id={descriptionId}
            form="table"
            summary="Demonstrations per hour, three ways"
            description={DESCRIPTION}
            rowHeader="collection method"
            columns={[{ header: 'demonstrations per hour', numeric: true }]}
            rows={UMI_COLLECTION_RATES.map((r) => ({ label: r.label, values: [String(r.perHour)] }))}
          />
        </>
      }
      source={
        <span data-testid="umi-collection-rates-source">
          {record ? (
            <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">
              {record.label}
            </a>
          ) : (
            'UMI project site'
          )}
          .
        </span>
      }
    />
  );
}
