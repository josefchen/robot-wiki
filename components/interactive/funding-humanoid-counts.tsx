'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure } from '@/components/ui/instrument';
import { FigureStage, StageStatus } from '@/components/motion/figure-frame';
import {
  BAR_AXIS_HEIGHT,
  BAR_PITCH,
  BAR_PITCH_BESIDE,
  BAR_ROW,
  BarAxis,
  BarGrid,
  BarPlot,
  BarRow,
  DirectLabel,
  barScale,
} from '@/components/motion/chart';
import {
  FUNDING_BY_YEAR,
  FUNDING_CITATION_ID,
  FUNDING_HUMANOID_SOURCES,
  FUNDING_PARTIAL_UNTIL,
  HUMANOID_COUNTS,
  fundingIn,
  humanoidCount,
} from '@/lib/funding-humanoid-counts';

/**
 * FundingHumanoidCounts: two panels on one stage. The upper panel is the
 * venture funding robotics startups raised each year by Crunchbase's count,
 * 2026 to the article's date in the accent; the lower panel is the humanoid
 * counts two trackers publish, each row named by its counter, because one
 * counts full-size units sold and the other every humanoid shipped. The
 * panels keep their own axes and no ratio joins them: the funding covers
 * every robotics startup. The chart is static: no controls, no state, no
 * motion.
 */

const units = (n: number) => n.toLocaleString('en-US');

/** A panel opens with its title line, and its rows start one row gap under it. */
const TITLE_BASELINE = 12;
const PANEL_HEAD = BAR_ROW.line + BAR_ROW.between;

/** The column of years. The scale stops early, so the partial year's wording fits after its bar. */
const YEAR_COLUMN = 40;
const FUND_MAX = 20;
const fundShare = barScale(FUND_MAX, 0.54);
const FUND_TICKS = [0, 10, 20].map((t) => ({ at: fundShare(t), text: `$${t}`, testId: `funding-tick-${t}` }));
const FUND_AXIS_Y = PANEL_HEAD + FUNDING_BY_YEAR.length * BAR_PITCH_BESIDE;

const UNITS_MAX = 20_000;
const unitShare = barScale(UNITS_MAX, 0.68);
const UNIT_TICKS = [0, 10_000, 20_000].map((t) => ({ at: unitShare(t), text: units(t), testId: `humanoid-tick-${t}` }));
const UNITS_TOP = FUND_AXIS_Y + BAR_AXIS_HEIGHT + 24;
const UNITS_ROWS_TOP = UNITS_TOP + PANEL_HEAD;
const UNITS_AXIS_Y = UNITS_ROWS_TOP + HUMANOID_COUNTS.length * BAR_PITCH;

/** The rows whose value is printed on the stage; the rest read off the ticks and the table. */
const READOUT_COUNTS = new Set(['ifr-2025', 'sag-first-half-2026']);

const LAST = FUNDING_BY_YEAR[FUNDING_BY_YEAR.length - 1];
const IFR = humanoidCount('ifr-2025');
const SAG_2025 = humanoidCount('sag-first-half-2025');
const SAG_2026 = humanoidCount('sag-first-half-2026');
const billions = (n: number) => `$${n} billion`;

const CAPTION = `Crunchbase counts all robotics startups, its ${LAST.year} total to ${FUNDING_PARTIAL_UNTIL}; IFR counts full-size humanoids sold and SAG humanoids shipped.`;
const BEFORE_RECORD = FUNDING_BY_YEAR.filter((r) => r.year < 2025);
const DESCRIPTION = `Venture funding raised by robotics startups, by Crunchbase's count, in billions of US dollars: ${BEFORE_RECORD.map((r) => `${r.billionsUsd} in ${r.year}`).join(', ')}, a record ${fundingIn(2025)} in 2025, then ${LAST.billionsUsd} in ${LAST.year} to ${FUNDING_PARTIAL_UNTIL}. Humanoids counted: about ${units(IFR.units)} full-size humanoids sold in 2025 (IFR), and about ${units(SAG_2025.units)} shipped in the first half of 2025 and ${units(SAG_2026.units)} in the first half of 2026 (SAG). The funding covers every robotics startup, not only humanoid makers.`;

export function FundingHumanoidCounts({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();

  return (
    <InstrumentFigure
      figureId="funding-humanoid-counts"
      className={className}
      kicker="Robotics funding and humanoid counts"
      heading="By June 2026, robotics funding surpassed every earlier year"
      stage={
        <FigureStage footer={<StageStatus>IFR: International Federation of Robotics. SAG: Smart Analytics Global, a market research firm.</StageStatus>}>
          <p className="font-sans text-sm leading-snug text-text">By 22 June 2026, startup funding exceeded every earlier full year; humanoids sold or shipped still numbered thousands.</p>
          <BarPlot
            words
            className="mt-4"
            height={UNITS_AXIS_Y + BAR_AXIS_HEIGHT}
            aria-label="Robotics startup funding by year, and humanoids sold or shipped"
            aria-describedby={descriptionId}
            data-testid="funding-humanoid-counts-stage"
          >
            <g data-testid="funding-panel">
              <DirectLabel x={0} y={TITLE_BASELINE} seriesFor="funding funding-partial-year">
                <tspan fontWeight={600}>Raised by robotics startups</tspan>
              </DirectLabel>
              <BarGrid from={PANEL_HEAD} to={FUND_AXIS_Y} ticks={FUND_TICKS} inset={YEAR_COLUMN} />
              {FUNDING_BY_YEAR.map((row, i) => (
                <BarRow
                  key={row.year}
                  data-testid={`funding-${row.year}`}
                  data-billions-usd={row.billionsUsd}
                  y={PANEL_HEAD + i * BAR_PITCH_BESIDE}
                  beside={YEAR_COLUMN}
                  series={row.partial ? 'funding-partial-year' : 'funding'}
                  name={String(row.year)}
                  to={fundShare(row.billionsUsd)}
                  value={row.partial ? `$${row.billionsUsd}B to ${FUNDING_PARTIAL_UNTIL}` : undefined}
                  valueFor="funding-partial-year"
                  lead={row.partial}
                />
              ))}
              <BarAxis
                y={FUND_AXIS_Y}
                end={fundShare(FUND_MAX)}
                ticks={FUND_TICKS}
                inset={YEAR_COLUMN}
                title="billions of US dollars a year"
              />
            </g>
            <g data-testid="humanoid-panel">
              <DirectLabel x={0} y={UNITS_TOP + TITLE_BASELINE}>
                <tspan fontWeight={600}>Humanoids counted</tspan>
              </DirectLabel>
              <BarGrid from={UNITS_ROWS_TOP} to={UNITS_AXIS_Y} ticks={UNIT_TICKS} />
              {HUMANOID_COUNTS.map((row, i) => (
                <BarRow
                  key={row.id}
                  data-testid={`humanoids-${row.id}`}
                  data-units={row.units}
                  y={UNITS_ROWS_TOP + i * BAR_PITCH}
                  series={row.counter.toLowerCase()}
                  name={row.label}
                  to={unitShare(row.units)}
                  value={READOUT_COUNTS.has(row.id) ? `about ${units(row.units)}` : undefined}
                />
              ))}
              <BarAxis y={UNITS_AXIS_Y} end={unitShare(UNITS_MAX)} ticks={UNIT_TICKS} title="humanoids" />
            </g>
          </BarPlot>
        </FigureStage>
      }
      caption={CAPTION}
      method={
        <>
          <div>
            The funding bars are the yearly totals in Crunchbase News&apos;s chart of 22 June 2026. The IFR counts
            full-size humanoids, above 140 cm, sold in 2025; SAG counts every humanoid shipped, by half-year.
          </div>
          <ChartDescription
            id={descriptionId}
            form="table"
            summary="Funding by year and the humanoid counts"
            description={DESCRIPTION}
            rowHeader="series and period"
            columns={[{ header: 'value' }, { header: 'counted by' }]}
            rows={[
              ...FUNDING_BY_YEAR.map((r) => ({
                label: `Robotics startup funding, ${r.year}${r.partial ? ` to ${FUNDING_PARTIAL_UNTIL}` : ''}`,
                values: [billions(r.billionsUsd), 'Crunchbase'],
              })),
              ...HUMANOID_COUNTS.map((c) => ({ label: c.row, values: [`about ${units(c.units)}`, c.counter] })),
            ]}
          />
        </>
      }
      source={
        <span data-testid="funding-humanoid-counts-source">
          {FUNDING_HUMANOID_SOURCES.map((id, i) => {
            const record = citationFor(id);
            return (
              <span key={id}>
                {i > 0 ? ', ' : null}
                {record ? (
                  <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">
                    {record.label}
                  </a>
                ) : (
                  id === FUNDING_CITATION_ID ? 'Crunchbase News' : id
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
