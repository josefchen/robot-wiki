'use client';

import { Fragment, useId } from 'react';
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
  BarRow,
  DirectLabel,
  barScale,
} from '@/components/motion/chart';
import {
  GROWTH_DESCRIPTION,
  GROWTH_GROUPS,
  GROWTH_LEAD,
  GROWTH_ROWS,
  GROWTH_SOURCES,
  HUMANOIDS_PER_FACTORY_ROBOTS,
  earlierOf,
  growthOf,
  growthRow,
  inFull,
  laterOf,
} from '@/lib/robotics-growth-2026';

/**
 * RoboticsGrowth2026: how fast seven counts of robots or their work grew
 * over ten to twelve months, one percent bar each, in two groups. Every bar
 * sets a count against the same counter's earlier one, so no row compares
 * two counters. Humanoids take the accent, because the caption asks how
 * small their start was. The chart is static: no controls, no state, no
 * motion.
 */

const MAX = 400;
const share = barScale(MAX, 0.72);
const TICKS = [0, 100, 200, 300].map((t) => ({ at: share(t), text: `${t}%` }));

/** A group opens with its name, and its rows start one gap under it. */
const NAME_BASELINE = 12;
const GROUP_HEAD = BAR_ROW.line + BAR_ROW.between;
const GROUP_GAP = 12;

const GROUPS = GROWTH_GROUPS.map((group) => ({ ...group, rows: GROWTH_ROWS.filter((row) => row.group === group.id) }));
const groupHeight = (rows: readonly unknown[]) => GROUP_HEAD + rows.length * BAR_PITCH;
const STAY_TOP = groupHeight(GROUPS[0].rows) + BAR_NOTE + GROUP_GAP;
const AXIS_Y = STAY_TOP + groupHeight(GROUPS[1].rows);

/** Rows after the accented one sit under its note. */
const rowTop = (groupIndex: number, i: number) =>
  (groupIndex === 0 ? 0 : STAY_TOP) + GROUP_HEAD + i * BAR_PITCH + (groupIndex === 0 && i > 0 ? BAR_NOTE : 0);

const LEAD = growthRow(GROWTH_LEAD);

const CAPTION = `Small starts flatter growth: the ${inFull(LEAD.later)} humanoids shipped in one quarter equal ${HUMANOIDS_PER_FACTORY_ROBOTS}% of the five million factory robots in use.`;

export function RoboticsGrowth2026({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();

  return (
    <InstrumentFigure
      figureId="robotics-growth-2026"
      className={className}
      kicker="Growth over ten to twelve months"
      heading="Robots that travel grew faster than robots that stay put"
      stage={
        <FigureStage>
          <BarPlot
            words
            height={AXIS_Y + BAR_AXIS_HEIGHT}
            aria-label="Growth in seven counts of robots and their work, to late 2026"
            aria-describedby={descriptionId}
            data-testid="robotics-growth-2026-stage"
          >
            {GROUPS.map((group, g) => (
              <g key={group.id} data-testid={`growth-group-${group.id}`}>
                <DirectLabel
                  x={0}
                  y={(g === 0 ? 0 : STAY_TOP) + NAME_BASELINE}
                  seriesFor={group.rows.map((row) => row.id).join(' ')}
                >
                  <tspan fontWeight={600}>{group.label}</tspan>
                </DirectLabel>
                {group.rows.map((row, i) => (
                  <BarRow
                    key={row.id}
                    data-testid={`growth-${row.id}`}
                    data-growth-percent={row.growthPercent}
                    y={rowTop(g, i)}
                    series={row.id}
                    name={row.label}
                    to={share(row.growthPercent)}
                    value={growthOf(row)}
                    lead={row.id === GROWTH_LEAD}
                  />
                ))}
              </g>
            ))}
            <BarNote y={rowTop(0, 0)} at={share(LEAD.growthPercent)} series={GROWTH_LEAD} testId="growth-lead-note">
              {`from ${earlierOf(LEAD)}`}
            </BarNote>
            <BarAxis y={AXIS_Y} end={share(MAX)} ticks={TICKS} title="growth over ten to twelve months" />
          </BarPlot>
        </FigureStage>
      }
      caption={CAPTION}
      method={
        <>
          <div>
            Each bar sets a count against the same counter&apos;s earlier one, so no row mixes two counters. These are the counts found
            with one counter at both ends, not every kind of robot. For humanoids, Smart Analytics Global gives the later count and the
            growth rate, and the earlier count is worked out from them. Every other row uses two published counts. Serve&apos;s 2026
            count adds indoor robots from Diligent Robotics, a company it bought that year. Waymo&apos;s February figure is paid rides and
            its December figure is rides. The five million factory robots are the International Federation of Robotics&apos; count for
            the end of 2025.
          </div>
          <ChartDescription
            id={descriptionId}
            form="table"
            summary="Both counts behind each bar"
            description={GROWTH_DESCRIPTION}
            rowHeader="what was counted"
            columns={[{ header: 'earlier' }, { header: 'later' }, { header: 'growth' }, { header: 'counted by' }]}
            rows={GROWTH_ROWS.map((row) => ({
              label: row.label,
              values: [`${earlierOf(row)}, ${row.from}`, `${laterOf(row)}, ${row.to}`, growthOf(row), row.counter],
            }))}
          />
        </>
      }
      source={
        <span data-testid="robotics-growth-2026-source">
          {GROWTH_SOURCES.map((id, i) => {
            const record = citationFor(id);
            return (
              <Fragment key={id}>
                {i > 0 ? ', ' : null}
                {record ? (
                  <a data-brand-control-id="control:link-focus" href={record.url} target="_blank" rel="noopener" className="underline-offset-2">
                    {record.label}
                  </a>
                ) : (
                  id
                )}
              </Fragment>
            );
          })}
          .
        </span>
      }
    />
  );
}
