'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure, PlotStage } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import {
  CHART_STRUCTURE,
  CHART_TYPE,
  CHART_VIEW_WIDTH,
  ChartAxes,
  DirectLabel,
  LineTrace,
  PointMarker,
  linearScale,
  type ChartPoint,
} from '@/components/motion/chart';
import {
  COBOT_ARMS,
  COBOT_CONTACT_SPEED_DESCRIPTION,
  COBOT_CONTACT_SPEED_SOURCES,
  HAND_FORCE_LIMIT_N,
  emptyArmLimitCm,
  type HandState,
} from '@/lib/cobot-contact-speed';

/**
 * CobotContactSpeed: the fastest speed the ISO/TS 15066 contact model allows
 * at a hand, against the moving weight of an empty arm. One curve is a hand
 * free to move away, the other a hand a table holds in place, with the same
 * three arms marked on both. Every dot carries its value, so the plot needs no
 * grid. The trapped hand takes the accent and the one note. The chart is
 * static: no controls, no state, no motion.
 */

const WIDTH = CHART_VIEW_WIDTH;
const PLOT = { left: 34, right: 326, top: 30, bottom: 250 } as const;
const HEIGHT = PLOT.bottom + 44;
const X_TICKS = [10, 20, 30, 40, 50] as const;
const Y_TICKS = [0, 50, 100, 150] as const;
const x = linearScale([10, 50], [PLOT.left, PLOT.right]);
// A little room above 150 keeps the arm names clear of the axis title.
const y = linearScale([0, 162], [PLOT.bottom, PLOT.top]);
const f = (value: number) => Number(value.toFixed(2));

const curve = (hand: HandState): ChartPoint[] =>
  Array.from({ length: 41 }, (_, i) => 10 + i).map((kg) => [f(x(kg)), f(y(emptyArmLimitCm(kg, hand)))]);

const VALUE_GAP = 17;

function Curve({ hand }: { hand: HandState }) {
  const role = hand === 'trapped' ? 'highlight' : 'measurement';
  return (
    <g data-testid={`hand-${hand}`} data-series={hand}>
      <LineTrace role={role} points={curve(hand)} />
      {COBOT_ARMS.map((arm) => {
        const speed = emptyArmLimitCm(arm.movingMassKg, hand);
        const cx = f(x(arm.movingMassKg));
        const cy = f(y(speed));
        return (
          <g key={arm.id} data-arm={arm.id} data-centimeters={speed}>
            <PointMarker x={cx} y={cy} role={role} />
            <text
              data-scene-readout=""
              x={cx}
              y={hand === 'free' ? f(cy + VALUE_GAP) : f(cy - VALUE_GAP + 6)}
              textAnchor="middle"
              fontSize={CHART_TYPE.readoutPx}
              fill={CHART_STRUCTURE.label}
            >
              {speed.toFixed(0)}
            </text>
            {hand === 'free' ? (
              <DirectLabel x={cx} y={f(cy - 11)} anchor="middle">
                {arm.name}
              </DirectLabel>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

export function CobotContactSpeed({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();

  return (
    <InstrumentFigure
      figureId="cobot-contact-speed"
      className={className}
      kicker="The contact formula for cobots"
      heading="A trapped hand cuts the allowed speed by about 80%"
      stage={
        <FigureStage>
          <PlotStage
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            aria-label="Allowed contact speed against the moving weight of an empty arm, for a free hand and a trapped hand"
            aria-describedby={descriptionId}
            data-testid="cobot-contact-speed-stage"
          >
            <ChartAxes
              plot={PLOT}
              x={(value) => f(x(value))}
              y={(value) => f(y(value))}
              xTicks={X_TICKS}
              yTicks={Y_TICKS}
              xLabel="moving weight of the empty arm, kilograms"
              yLabel="allowed speed at the hand, centimeters a second"
              grid={false}
            />
            <Curve hand="free" />
            <Curve hand="trapped" />
            <DirectLabel x={PLOT.right} y={f(y(108))} anchor="end" seriesFor="free">
              hand free to move away
            </DirectLabel>
            <g data-figure-annotation="">
              <DirectLabel x={PLOT.right} y={f(y(45))} anchor="end" role="highlight" seriesFor="trapped">
                hand trapped against a table
              </DirectLabel>
            </g>
          </PlotStage>
        </FigureStage>
      }
      caption="By this formula, the arm’s weight hardly matters until something stops the hand, and tests show the formula can be too lenient."
      method={
        <>
          <div>
            The speeds are calculated, not measured. ISO/TS 15066 models the hand as a spring between two masses, and the
            numbers come from papers that reprint it. Speed is the force limit divided by the square root of stiffness
            times reduced mass, which is the two masses multiplied, then divided by their sum. The inputs are{' '}
            {HAND_FORCE_LIMIT_N} N for a contact under half a second, 75 N/mm, and 0.6 kg for the hand. The arm counts as
            half its moving weight plus its load, which is zero here. A trapped hand cannot recoil, so its mass counts as
            infinite. If the arm keeps pressing, the force limit halves, and so does the speed.
          </div>
          <ChartDescription
            open
            id={descriptionId}
            form="table"
            summary="Allowed speed by arm, in meters per second"
            description={COBOT_CONTACT_SPEED_DESCRIPTION}
            rowHeader="arm"
            columns={[
              { header: 'moving weight', numeric: true },
              { header: 'free hand', numeric: true },
              { header: 'trapped hand', numeric: true },
              { header: 'trapped and pressed', numeric: true },
            ]}
            rows={COBOT_ARMS.map((arm) => ({
              label: arm.name,
              values: [
                `${arm.movingMassKg} kg`,
                (emptyArmLimitCm(arm.movingMassKg, 'free') / 100).toFixed(2),
                (emptyArmLimitCm(arm.movingMassKg, 'trapped') / 100).toFixed(2),
                (emptyArmLimitCm(arm.movingMassKg, 'trapped') / 200).toFixed(2),
              ],
            }))}
          />
        </>
      }
      source={
        <span data-testid="cobot-contact-speed-source">
          {COBOT_CONTACT_SPEED_SOURCES.map((id, i) => {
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
