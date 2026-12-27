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
  HAND_CASES,
  HAND_MASS_KG,
  emptyArmSpeed,
  type HandCase,
} from '@/lib/cobot-contact-speed';

/**
 * CobotContactSpeed: the speed the ISO/TS 15066 contact formula gives at a
 * hand, against the moving weight of an empty arm. One curve is a hand free to
 * move away in a brief contact, at 280 N, the other a hand a table holds in
 * place, at 140 N, with the same three arms marked on both. The axis and the
 * caption say that these are results of a formula and not speeds to run. Every dot carries its value, so the plot needs no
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

/** The two cases the chart draws; the table adds the trapped hand in a brief contact. */
type DrawnCase = Extract<HandCase, 'free' | 'trapped'>;
const centimeters = (kg: number, hand: HandCase) => emptyArmSpeed(kg, hand) * 100;

const curve = (hand: DrawnCase): ChartPoint[] =>
  Array.from({ length: 41 }, (_, i) => 10 + i).map((kg) => [f(x(kg)), f(y(centimeters(kg, hand)))]);

const VALUE_GAP = 17;

function Curve({ hand }: { hand: DrawnCase }) {
  const role = hand === 'trapped' ? 'highlight' : 'measurement';
  return (
    <g data-testid={`hand-${hand}`} data-series={hand}>
      <LineTrace role={role} points={curve(hand)} />
      {COBOT_ARMS.map((arm) => {
        const speed = centimeters(arm.movingMassKg, hand);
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
      heading="A trapped hand cuts the formula’s speed by about 90%"
      stage={
        <FigureStage>
          <PlotStage
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            aria-label="Speed the contact formula gives against the moving weight of an empty arm, for a free hand and a trapped hand"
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
              yLabel="speed the formula gives, centimeters a second"
              grid={false}
            />
            <Curve hand="free" />
            <Curve hand="trapped" />
            <DirectLabel x={PLOT.right} y={f(y(108))} anchor="end" seriesFor="free">
              hand free to move away
            </DirectLabel>
            <g data-figure-annotation="">
              <DirectLabel x={PLOT.right} y={f(y(34))} anchor="end" role="highlight" seriesFor="trapped">
                hand trapped against a table
              </DirectLabel>
            </g>
          </PlotStage>
        </FigureStage>
      }
      caption="Not safe speeds: the hand is assumed still, pressure limits also apply, and the standards were not read. Testers advise against this formula for hands."
      method={
        <>
          <div>
            The speeds are calculated, not measured, and none of them is a safe speed to run. ISO/TS 15066 and ISO 10218
            are sold and were not read, so the formula and its numbers come from papers that reprint them. Speed is the force
            limit divided by the square root of stiffness times reduced mass, which is the masses of arm and hand
            multiplied, then divided by their sum. The hand has a stiffness of 75 N/mm and weighs {HAND_MASS_KG} kg. The
            arm counts as half its moving weight, with no tool or load.
          </div>
          <div>
            A free hand gets {HAND_CASES.free.forceN} N, the limit for a contact that ends within half a second. A trapped
            hand gets {HAND_CASES.trapped.forceN} N and cannot recoil, so its mass counts as infinite. If the arm backs off
            within half a second, the papers use {HAND_CASES['trapped-brief'].forceN} N for a trapped hand too, which
            doubles the speed. The specification gives the formula for a hand that can recoil; using it for a trapped hand
            is the papers’ step. The Prague paper covers only a hand held against a table. The Munich paper prints
            1.25 m/s for the UR10e with a free hand, about 8% below what its own inputs give, and does not explain the
            gap.
          </div>
          <div>
            Every speed is relative to a still hand, assumes a blunt contact and leaves out the separate limit on
            pressure. One author of the Munich paper held shares in the maker of one tested arm.
          </div>
          <ChartDescription
            open
            id={descriptionId}
            form="table"
            summary="Formula speed by arm, in meters per second"
            description={COBOT_CONTACT_SPEED_DESCRIPTION}
            rowHeader="arm"
            columns={[
              { header: 'moving weight', numeric: true },
              { header: 'free hand', numeric: true },
              { header: 'trapped, arm backs off', numeric: true },
              { header: 'trapped', numeric: true },
            ]}
            rows={COBOT_ARMS.map((arm) => ({
              label: arm.name,
              values: [
                `${arm.movingMassKg} kg`,
                ...(['free', 'trapped-brief', 'trapped'] as const).map((hand) =>
                  emptyArmSpeed(arm.movingMassKg, hand).toFixed(2),
                ),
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
