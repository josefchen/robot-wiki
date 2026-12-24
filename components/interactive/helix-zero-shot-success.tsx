'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import {
  BAR_AXIS_HEIGHT,
  BAR_NOTE,
  BAR_PITCH,
  BAR_ROW,
  BarAxis,
  BarNote,
  BarPlot,
  BarReference,
  BarRow,
  barScale,
} from '@/components/motion/chart';
import {
  HELIX_ID,
  HELIX_ZERO_SHOT,
  HELIX_ZERO_SHOT_CITATION_ID,
  SOLVED_BAR_PERCENT,
  zeroShotOf,
} from '@/lib/helix-zero-shot';

/**
 * HelixZeroShotSuccess: Figure's two zero-shot success rates in 30 unseen
 * homes, a policy trained from scratch and Helix 2.5 pretrained on Index,
 * on one percent ruler with the article's 90 percent bar for solved as a
 * dashed reference. Helix 2.5 takes the accent, and the one note names its
 * distance to the bar. The chart is static: no controls, no state, no
 * motion.
 */

const share = barScale(100);
const TICKS = ([[0, 'start'], [50, 'middle'], [100, 'end']] as const).map(([value, anchor]) => ({
  at: share(value),
  text: `${value}%`,
  anchor,
}));
/** The rows start under the line that names the 90 percent bar. */
const TOP = BAR_ROW.line + BAR_ROW.between;
const AXIS_Y = TOP + HELIX_ZERO_SHOT.length * BAR_PITCH + BAR_NOTE;

const SCRATCH = zeroShotOf('from-scratch');
const HELIX = zeroShotOf(HELIX_ID);
const SHORT_BY = SOLVED_BAR_PERCENT - HELIX;

const CAPTION = `Figure graded three tasks in 30 unseen homes with no partial credit; ${SOLVED_BAR_PERCENT}% is this article's bar for solved.`;
const DESCRIPTION = `Zero-shot success on three whole-body tasks in 30 unseen homes, as Figure reports it: ${SCRATCH}% for a policy trained from scratch and ${HELIX}% for Helix 2.5, pretrained on Figure's Index human data, both trained on the same task data. Helix 2.5 sits ${SHORT_BY} points below the ${SOLVED_BAR_PERCENT}% bar this article sets for solved. The chart in the post counts 237 of 420 trials with Index pretraining and 35 of 420 without it.`;

export function HelixZeroShotSuccess({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();
  const record = citationFor(HELIX_ZERO_SHOT_CITATION_ID);
  const helixTop = TOP + HELIX_ZERO_SHOT.findIndex((r) => r.id === HELIX_ID) * BAR_PITCH;

  return (
    <InstrumentFigure
      figureId="helix-zero-shot-success"
      className={className}
      kicker="Zero-shot success in 30 homes"
      heading={`Helix 2.5 reached ${HELIX}% in unseen homes, short of ${SOLVED_BAR_PERCENT}%`}
      stage={
        <FigureStage>
          <BarPlot
            height={AXIS_Y + BAR_AXIS_HEIGHT}
            aria-label="Zero-shot success in unseen homes, from scratch and with pretraining"
            aria-describedby={descriptionId}
            data-testid="helix-zero-shot-success-stage"
          >
            <g data-testid="helix-solved-bar" data-percent={SOLVED_BAR_PERCENT}>
              <BarReference at={share(SOLVED_BAR_PERCENT)} from={0} to={AXIS_Y} name={`bar for solved, ${SOLVED_BAR_PERCENT}%`} />
            </g>
            {HELIX_ZERO_SHOT.map((result, i) => (
              <BarRow
                key={result.id}
                data-testid={`helix-zero-shot-${result.id}`}
                data-success-percent={result.successPercent}
                y={TOP + i * BAR_PITCH}
                series={result.id}
                name={result.label}
                to={share(result.successPercent)}
                value={`${result.successPercent}%`}
                lead={result.id === HELIX_ID}
              />
            ))}
            <BarNote y={helixTop} at={share(HELIX)} series={HELIX_ID} testId="helix-zero-shot-gap">
              {`${SHORT_BY} points short`}
            </BarNote>
            <BarAxis y={AXIS_Y} end={share(100)} ticks={TICKS} title="trials with the whole task done" />
          </BarPlot>
        </FigureStage>
      }
      caption={CAPTION}
      method={
        <>
          <div>
            Figure trained both policies on the same task data, one from random weights and one from
            Index-pretrained Helix 2.5, and ran them in 30 Bay Area homes it never collected in. With
            Index pretraining the policy finished 87 of 140 towel, 56 of 140 toy and 94 of 140 bed trials.
            Without it, the policy finished 35 of 420, given as 9% in the text and 8% in the chart.
          </div>
          <ChartDescription
            id={descriptionId}
            form="table"
            summary="Zero-shot success, with and without pretraining"
            description={DESCRIPTION}
            rowHeader="policy"
            columns={[{ header: 'zero-shot success (percent)', numeric: true }]}
            rows={[
              ...HELIX_ZERO_SHOT.map((r) => ({ label: r.row, values: [String(r.successPercent)] })),
              { label: 'Bar for solved, this article', values: [String(SOLVED_BAR_PERCENT)] },
            ]}
          />
        </>
      }
      source={
        <span data-testid="helix-zero-shot-success-source">
          {record ? (
            <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">
              {record.label}
            </a>
          ) : (
            'Figure, Helix 2.5'
          )}
          .
        </span>
      }
    />
  );
}
