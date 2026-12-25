'use client';

import { useId, useState } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure, PresetGroup, type Preset } from '@/components/ui/instrument';
import { FigureStage, StageReadout } from '@/components/motion/figure-frame';
import {
  BAR_AXIS_HEIGHT,
  BAR_ROW,
  BarAxis,
  BarMark,
  BarPlot,
  BarReference,
  CHART_STRUCTURE,
  CHART_TYPE,
  StageAnnotation,
  type BarTick,
} from '@/components/motion/chart';

/**
 * ScannedTwinCheck: a 3D-scanned copy of a lab is not automatically a
 * faithful one. Kadian and colleagues measured how well success in such a
 * simulated lab predicted success on the real robot: a correlation of
 * 0.18, because agents exploited the simulator's collision dynamics. After
 * they tuned the simulation parameters the correlation rose to 0.844.
 *
 * Selecting a simulator places the bar at its measured correlation and
 * marks the other measurement with a dashed line.
 */

type SimId = 'scanned' | 'tuned';
export const SIMS: readonly (Preset<SimId> & { correlation: number; text: string; note: string })[] = [
  { id: 'scanned', label: 'As scanned', correlation: 0.18, text: '0.18', note: 'robots learned to use unrealistic collisions' },
  { id: 'tuned', label: 'Motion settings tuned', correlation: 0.844, text: '0.844', note: 'wall sliding off; movement noise still zero' },
];
export const DEFAULT_SIM: SimId = 'scanned';

/** A correlation from 0 to 1 is its own share of the plot. */
const TICKS: readonly BarTick[] = [
  { at: 0, text: '0, no linear link' },
  { at: 0.25 },
  { at: 0.5 },
  { at: 0.75 },
  { at: 1, text: '1, perfect upward line', anchor: 'end' },
];
/** The bar's two lines of words, then the line that names the other measurement. */
const VALUE_BASELINE = 12;
const NOTE_BASELINE = VALUE_BASELINE + BAR_ROW.line;
const OTHER_TOP = 2 * BAR_ROW.line + BAR_ROW.between;
const BAR_Y = OTHER_TOP + BAR_ROW.line + BAR_ROW.gap;
const AXIS_Y = BAR_Y + BAR_ROW.thickness + BAR_ROW.between;

const STATEMENT: Record<SimId, string> = {
  scanned: 'Sim scores barely predict real ones',
  tuned: 'Sim scores now track real ones',
};

function describe(id: SimId): string {
  const sim = SIMS.find((s) => s.id === id)!;
  const other = SIMS.find((s) => s.id !== id)!;
  return `Across nine navigation policies, success in simulation correlated with success on the real robot at ${sim.text}, against ${other.text} ${id === 'scanned' ? 'after tuning' : 'before tuning'}. Both measured correlations fall on the positive half of the scale. At 1, the scores lie on a rising straight line and may still differ in absolute value.`;
}

export function ScannedTwinCheck({ className }: { className?: string }) {
  const uid = useId();
  const descriptionId = `${uid}-description`;
  const citationFor = useCitationLookup();
  const source = citationFor('kadian-2019');
  const [simId, setSimId] = useState<SimId>(DEFAULT_SIM);
  const sim = SIMS.find((s) => s.id === simId)!;
  const other = SIMS.find((s) => s.id !== simId)!;

  return (
    <InstrumentFigure
      figureId="scanned-twin-check"
      className={className}
      kicker="Real-to-sim evaluation"
      heading="Tuning improved the link between simulated and real success"
      controls={<PresetGroup label="The scanned lab's simulator" presets={SIMS} value={simId} onChange={setSimId} testId="twin-sim" />}
      stage={
        <FigureStage
          footer={
            <>
              <StageReadout>The measured correlation is {sim.text}.</StageReadout>
              <p className="mt-1 basis-full text-sm leading-relaxed">
                Suppose three policies succeed on hardware 20%, 40% and 60% of the time. A simulator scores
                them at 40%, 60% and 80%. Their correlation is 1 even though every simulated rate is 20 percentage points high.
              </p>
            </>
          }
        >
          <BarPlot
            height={AXIS_Y + BAR_AXIS_HEIGHT}
            aria-label="Simulated and physical success across nine policies"
            aria-describedby={descriptionId}
            data-testid="twin-stage"
            data-correlation={sim.text}
          >
            {/* The bar's own label: the note above it reads its value and what it means. */}
            <g data-series="correlation">
              <StageAnnotation x={0} y={VALUE_BASELINE} lines={[`${sim.text}: ${STATEMENT[simId]}`]} seriesFor="correlation" />
              <text x={0} y={NOTE_BASELINE} fontSize={CHART_TYPE.labelPx} fill={CHART_STRUCTURE.labelSecondary}>
                {sim.note}
              </text>
              <BarMark y={BAR_Y} to={sim.correlation} role="highlight" testId="twin-bar" />
            </g>
            <g data-series="other" data-testid="twin-other" data-chart-role="reference">
              <BarReference
                at={other.correlation}
                from={OTHER_TOP}
                to={AXIS_Y}
                name={other.id === 'scanned' ? `as scanned, ${other.text}` : `once tuned, ${other.text}`}
                side={other.correlation > 0.5 ? 'left' : 'right'}
                series="other"
              />
            </g>
            <BarAxis y={AXIS_Y} end={1} ticks={TICKS} title="Correlation of simulated and real success rates" />
          </BarPlot>
        </FigureStage>
      }
      caption="Across nine navigation policies, the correlation between simulated and physical success rates rose from 0.18 to 0.844 after tuning."
      method={
        <>
          <div>
            Kadian and colleagues tested the same nine navigation policies in a scanned lab and on a real robot.
            They varied wall sliding and movement noise. The best setting turned sliding off and left noise at zero. The bar shows the selected
            setting and the dashed line marks the other. Both correlations are positive. The full scale runs from
            −1 to 1, with −1 describing a perfectly downward-sloping line.
          </div>
          <ChartDescription
            id={descriptionId}
            form="table"
            open
            summary="How well simulated success predicts real success"
            description={describe(simId)}
            rowHeader="simulator"
            columns={[{ header: 'correlation with real success', numeric: true }, { header: 'why' }]}
            rows={SIMS.map((s) => ({ label: s.label, values: [s.text, s.note] }))}
          />
        </>
      }
      source={
        <span data-testid="twin-source">
          {source ? (
            <a data-brand-control-id="control:link-focus" href={source.url} target="_blank" rel="noopener" className="underline-offset-2">
              {source.label}
            </a>
          ) : (
            'Kadian and colleagues'
          )}
          .
        </span>
      }
    />
  );
}
