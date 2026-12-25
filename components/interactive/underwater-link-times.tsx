'use client';

import { useId } from 'react';
import { useCitationLookup } from '@/components/article/citation-records';
import { ChartDescription } from '@/components/ui/chart-description';
import { InstrumentFigure, PlotStage } from '@/components/ui/instrument';
import { FigureStage } from '@/components/motion/figure-frame';
import {
  CHART_STROKE,
  CHART_STRUCTURE,
  CHART_TYPE,
  CHART_VIEW_WIDTH,
  DirectLabel,
  roleColour,
} from '@/components/motion/chart';
import { MOTION_STAGE } from '@/lib/motion-tokens';
import {
  BEST_SOUND_ID,
  UNDERWATER_LINKS,
  UNDERWATER_LINK_DESCRIPTION,
  UNDERWATER_LINK_SOURCES,
  autosubKmDuring,
  linkOf,
  secondsToSend,
  timeInWords,
} from '@/lib/underwater-link-times';

/**
 * UnderwaterLinkTimes: the time to send one picture over four underwater
 * links, one dot each on a ruler lined at a second, a minute, an hour and a
 * day. The ruler is logarithmic, so the marks are dots: a bar would need a
 * zero to start from. The best that sound offers takes the accent and one
 * note on how far a survey vehicle travels meanwhile. The chart is static:
 * no controls, no state, no motion.
 */

const WIDTH = CHART_VIEW_WIDTH;
const PLOT = { left: 6, right: 334 } as const;
// The range just clears the shortest and longest times, which leaves each
// readout room between its dot and the next line of the ruler on a phone.
const LOG = [Math.log10(0.7), Math.log10(125_000)] as const;
const TICKS = [
  { seconds: 1, text: '1 second', anchor: 'start' as const },
  { seconds: 60, text: '1 minute', anchor: 'middle' as const },
  { seconds: 3600, text: '1 hour', anchor: 'middle' as const },
  { seconds: 86_400, text: '1 day', anchor: 'middle' as const },
];
const TITLE_BASELINE = 12;
const TOP = 28;
const ROW_PITCH = 40;
const NAME_BASELINE = 12;
const TRACK = 27;
// Stage text keeps its CSS size while the viewBox shrinks on phones, so the
// note gets a full line of its own below the dot it explains.
const NOTE_OFFSET = 21;
const NOTE_GAP = 22;
const MARKER_R = CHART_STROKE.markerRadius + 1.5;
const READOUT_GAP = MARKER_R + 3;
const LEAD_INDEX = UNDERWATER_LINKS.findIndex((link) => link.id === BEST_SOUND_ID);
const rowTop = (i: number) => TOP + i * ROW_PITCH + (i > LEAD_INDEX ? NOTE_GAP : 0);
const AXIS_Y = rowTop(UNDERWATER_LINKS.length - 1) + ROW_PITCH;
const HEIGHT = AXIS_Y + 40;
const f = (v: number) => Number(v.toFixed(2));
const xFor = (seconds: number) =>
  f(PLOT.left + ((Math.log10(seconds) - LOG[0]) / (LOG[1] - LOG[0])) * (PLOT.right - PLOT.left));
const MIDDLE = (PLOT.left + PLOT.right) / 2;

const NOTE = `Autosub covers about ${autosubKmDuring(linkOf(BEST_SOUND_ID)).toFixed(1)} km in that time.`;
const CAPTION =
  'Light reaches only tens of meters, so a distant vehicle without a cable must act on its own.';

export function UnderwaterLinkTimes({ className }: { className?: string }) {
  const descriptionId = `${useId()}-description`;
  const citationFor = useCitationLookup();

  return (
    <InstrumentFigure
      figureId="underwater-link-times"
      className={className}
      kicker="Underwater links compared"
      heading="One picture: 40 minutes by sound, seconds by light"
      stage={
        <FigureStage>
          <PlotStage
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            aria-label="Time to send one picture over two acoustic and two optical links"
            aria-describedby={descriptionId}
            data-testid="underwater-link-times-stage"
          >
            <g stroke={CHART_STRUCTURE.grid} strokeWidth={CHART_STROKE.structure}>
              {TICKS.map((t) => (
                <line key={t.seconds} x1={xFor(t.seconds)} x2={xFor(t.seconds)} y1={TOP - 4} y2={AXIS_Y} />
              ))}
            </g>
            <text data-scene-axis="" x={PLOT.left} y={TITLE_BASELINE} fontSize={CHART_TYPE.axisPx} fill={CHART_STRUCTURE.labelSecondary}>
              Time to send a one-megabyte picture
            </text>
            <g data-chart-axes="" stroke={CHART_STRUCTURE.axes} strokeWidth={CHART_STROKE.structure}>
              <line x1={PLOT.left} x2={PLOT.right} y1={AXIS_Y} y2={AXIS_Y} />
            </g>
            {/* A paper-colored outline keeps the ruler's lines from running through the words. */}
            <g stroke={MOTION_STAGE.background} strokeWidth={4} strokeLinejoin="round" style={{ paintOrder: 'stroke' }}>
              {UNDERWATER_LINKS.map((link, i) => {
                const top = rowTop(i);
                const track = top + TRACK;
                const lead = link.id === BEST_SOUND_ID;
                const role = lead ? 'highlight' : 'measurement';
                const seconds = secondsToSend(link);
                const x = xFor(seconds);
                // Late dots take their words from the right edge, so a name stays near its dot.
                const late = x > MIDDLE;
                return (
                  <g key={link.id} data-testid={`underwater-link-${link.id}`} data-series={link.id} data-seconds={seconds}>
                    <DirectLabel
                      x={late ? PLOT.right : PLOT.left}
                      y={top + NAME_BASELINE}
                      anchor={late ? 'end' : 'start'}
                      seriesFor={link.id}
                    >
                      <tspan fontWeight={lead ? 700 : 600}>{link.label}</tspan>
                    </DirectLabel>
                    <circle data-chart-mark="dot" data-chart-role={role} cx={x} cy={track} r={MARKER_R} fill={roleColour(role)} stroke="none" />
                    <text
                      data-scene-readout=""
                      x={f(late ? x - READOUT_GAP : x + READOUT_GAP)}
                      y={track}
                      dominantBaseline="central"
                      textAnchor={late ? 'end' : 'start'}
                      fontSize={CHART_TYPE.readoutPx}
                      fontWeight={lead ? 700 : 400}
                      fill={CHART_STRUCTURE.label}
                    >
                      {timeInWords(seconds)}
                    </text>
                    {lead ? (
                      <text
                        data-figure-annotation=""
                        data-testid="underwater-link-times-note"
                        data-series-label-for={link.id}
                        x={PLOT.right}
                        y={track + NOTE_OFFSET}
                        textAnchor="end"
                        fontSize={CHART_TYPE.labelPx}
                        fill={roleColour('highlight')}
                      >
                        {NOTE}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </g>
            {TICKS.map((t) => (
              <text
                key={t.seconds}
                data-scene-tick=""
                x={xFor(t.seconds)}
                y={AXIS_Y + 16}
                textAnchor={t.anchor}
                fontSize={CHART_TYPE.tickPx}
                fill={CHART_STRUCTURE.labelSecondary}
              >
                {t.text}
              </text>
            ))}
            <text
              data-scene-axis=""
              x={PLOT.right}
              y={AXIS_Y + 34}
              textAnchor="end"
              fontSize={CHART_TYPE.axisPx}
              fill={CHART_STRUCTURE.labelSecondary}
            >
              Each line is 60 or 24 times the one before
            </text>
          </PlotStage>
        </FigureStage>
      }
      caption={CAPTION}
      method={
        <>
          <div>
            A one-megabyte picture is 8 million bits, and each time is that number divided by the rate of the link. The
            Woods Hole Micromodem&rsquo;s slowest rate counts only its bursts of sound, so a real transfer takes longer. In the
            Norwegian harbor the dot shows the time at the link rate. The trial itself took about five minutes, because the
            file went out as 1,000 packets with 300 ms pauses, and it lost about 12% of them. Sonardyne states its maximum
            for ranges up to 75 meters. Autosub&rsquo;s distance is its average pace over a voyage of about 2,000 km in five
            weeks.
          </div>
          <ChartDescription
            open
            id={descriptionId}
            form="table"
            summary="The rate and time of each link"
            description={UNDERWATER_LINK_DESCRIPTION}
            rowHeader="link"
            columns={[
              { header: 'bits per second', numeric: true },
              { header: 'time', numeric: true },
            ]}
            rows={UNDERWATER_LINKS.map((link) => ({
              label: link.row,
              values: [link.rate, timeInWords(secondsToSend(link), 1)],
            }))}
          />
        </>
      }
      source={
        <span data-testid="underwater-link-times-source">
          {UNDERWATER_LINK_SOURCES.map((id, i) => {
            const record = citationFor(id);
            return (
              <span key={id}>
                {i > 0 ? '; ' : null}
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
