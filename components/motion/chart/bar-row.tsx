import type { CSSProperties, HTMLAttributes, ReactNode, SVGProps } from 'react';
import { MOTION_STAGE } from '@/lib/motion-tokens';
import { cx } from '@/lib/utils';
import { Bar, DirectLabel, PointMarker, type PlotShare } from './chart-marks';
import { CHART_STROKE, CHART_STRUCTURE, CHART_TYPE, roleColour, type ChartRole } from './chart-tokens';

/**
 * The one horizontal bar row, for every figure that compares amounts.
 *
 * The name sits on its own line, flush with the text column. The bar starts
 * under it and the value follows the bar's end, so the eye reads name, length
 * and number in one place. A name that is a year, a number or one short word
 * may sit beside its bar instead. One row at most takes the accent.
 *
 * Every size is a CSS pixel at every width; only a bar's length follows the
 * column. `BarPlot` and `BarRow` draw the row in a chart with an axis.
 * `BarCell` and `BarItem` draw the same row in HTML, for a table or for a
 * list whose words wrap.
 */
export const BAR_ROW = {
  /** Line box of a name or a note. */
  line: 16,
  /** Between that line and the bar. */
  gap: 4,
  thickness: 12,
  /** From the bar's end to its value. */
  valueGap: 8,
  /** From one row's bar to the next row. */
  between: 12,
} as const;

/** From one row to the next, with the name above the bar and beside it. */
export const BAR_PITCH = BAR_ROW.line + BAR_ROW.gap + BAR_ROW.thickness + BAR_ROW.between;
export const BAR_PITCH_BESIDE = BAR_ROW.thickness + BAR_ROW.between;
/** What a note under a bar adds to its row. */
export const BAR_NOTE = BAR_ROW.gap + BAR_ROW.line;
/** Under the axis line: the tick labels, then the title. */
export const BAR_AXIS_HEIGHT = 40;
/** The widest a bar chart grows. Past this, a value drifts too far from its name. */
export const BAR_PLOT_WIDTH = 544;

/** Baselines that center 12 px type in a line box and on a bar. */
const LINE_BASELINE = 12;
const BAR_BASELINE = 10;
/** Bars are drawn on this many units across, stretched to the column. */
const UNITS = 1000;

/** The shortest bar drawn, about one CSS pixel: on a log scale a small value can land on the very start of the axis. */
const HAIRLINE = 3;

const f = (value: number) => Number(value.toFixed(3));

/** A share of the plot as the `x` of a mark drawn beside the rows. */
export const plotShare = (share: number): PlotShare => `${f(share * 100)}%`;

/**
 * Keeps a label whole where a grid line or a hatch passes behind it. It is
 * wide enough to clear the space between digits: a dash left standing over a
 * decimal point turns it into a colon.
 */
const ON_PAPER = {
  stroke: MOTION_STAGE.background,
  strokeWidth: 8,
  strokeLinejoin: 'round',
  paintOrder: 'stroke',
} as const;

/** Places a value on a scale from zero: `end` is where `max` falls, as a share of the plot. */
export function barScale(max: number, end = 1): (value: number) => number {
  return (value) => (value / max) * end;
}

/** Marks placed in shares of the plot: the width follows the column, the height does not. */
function Stretch({ y, height, children }: { y: number; height: number; children: ReactNode }) {
  return (
    <svg
      x={0}
      y={y}
      width="100%"
      height={height}
      viewBox={`0 0 ${UNITS} ${height}`}
      preserveAspectRatio="none"
      overflow="visible"
    >
      {children}
    </svg>
  );
}

/**
 * The drawing surface of a bar chart: flush with the text column, never wider
 * than `BAR_PLOT_WIDTH`, one unit to one CSS pixel. `words` sets values that
 * carry a word in the sans; the mono is for bare numbers.
 */
export function BarPlot({
  height,
  words = false,
  className,
  style,
  children,
  ...props
}: Omit<SVGProps<SVGSVGElement>, 'height' | 'width' | 'viewBox'> & { height: number; words?: boolean; children: ReactNode }) {
  return (
    <svg
      role="img"
      data-chart=""
      height={height}
      className={cx('motion-stage-svg block w-full', className)}
      fontFamily={CHART_TYPE.font}
      style={{
        '--motion-stage-view-width': `min(100cqw, ${BAR_PLOT_WIDTH}px)`,
        '--motion-stage-max-scale': 1,
        ...(words ? { '--motion-stage-readout-font': CHART_TYPE.font } : null),
        marginInline: 0,
        // A tick label centered on the plot's edge keeps its whole width.
        overflow: 'visible',
        ...style,
      } as CSSProperties}
      {...props}
    >
      {children}
    </svg>
  );
}

/**
 * The bar alone, from one share of the plot to another: filled, or outlined
 * when it is the sum of the bars above it. Its units are the same as the
 * reference line's.
 */
export function BarMark({ y, from = 0, to, role = 'measurement', outline = false, testId }: {
  /** Top of the bar, in CSS pixels. */
  y: number;
  from?: number;
  to: number;
  role?: ChartRole;
  outline?: boolean;
  testId?: string;
}) {
  if (outline) {
    // Its own viewport cuts off the outer half of the line, so the outline
    // ends exactly where a filled bar of the same value would.
    return (
      <svg x={plotShare(from)} y={y} width={plotShare(to - from)} height={BAR_ROW.thickness} overflow="hidden">
        <rect
          data-chart-mark="outline"
          data-chart-role={role}
          data-testid={testId}
          width="100%"
          height={BAR_ROW.thickness}
          fill="none"
          stroke={roleColour(role)}
          strokeWidth={CHART_STROKE.trace * 2}
        />
      </svg>
    );
  }
  return (
    <Stretch y={y} height={BAR_ROW.thickness}>
      <Bar
        x={f(from * UNITS)}
        y={0}
        width={Math.max(f((to - from) * UNITS), HAIRLINE)}
        height={BAR_ROW.thickness}
        role={role}
        testId={testId}
      />
    </Stretch>
  );
}

/** A row in a `BarPlot`. Extra attributes land on the group that holds it. */
export function BarRow({
  y,
  series,
  name,
  from = 0,
  to,
  value,
  valueFor,
  lead = false,
  role = lead ? 'highlight' : 'measurement',
  mark = 'bar',
  beside,
  ...props
}: Omit<SVGProps<SVGGElement>, 'name' | 'role' | 'from' | 'to' | 'y' | 'children'> & {
  /** Top of the row, in CSS pixels. */
  y: number;
  /** The `data-series` id of the bar. */
  series: string;
  name: string;
  /** Where the bar starts and ends, as shares of the plot. */
  from?: number;
  to: number;
  /** The printed value; leave it out when the row reads off the grid. */
  value?: string;
  /** The series the value names in words, when it names one. */
  valueFor?: string;
  /** The one row to look at. */
  lead?: boolean;
  role?: ChartRole;
  /** A single value on a ruler is a dot; a sum of the other bars is an outline. */
  mark?: 'bar' | 'dot' | 'outline';
  /** Puts the name beside the bar, in a column this wide. */
  beside?: number;
}) {
  const top = beside === undefined ? y + BAR_ROW.line + BAR_ROW.gap : y;
  return (
    <g data-series={series} {...props}>
      <g {...ON_PAPER}>
        <DirectLabel x={0} y={beside === undefined ? y + LINE_BASELINE : top + BAR_BASELINE} seriesFor={series}>
          {name}
        </DirectLabel>
      </g>
      <g transform={beside ? `translate(${beside} 0)` : undefined}>
        {mark === 'dot' ? (
          <PointMarker x={plotShare(to)} y={top + BAR_ROW.thickness / 2} role={role} />
        ) : (
          <BarMark y={top} from={from} to={to} role={role} outline={mark === 'outline'} />
        )}
        {value === undefined ? null : (
          <text
            data-scene-readout=""
            data-series-label-for={valueFor}
            x={plotShare(to)}
            dx={BAR_ROW.valueGap}
            y={top + BAR_BASELINE}
            fontSize={CHART_TYPE.readoutPx}
            fill={CHART_STRUCTURE.label}
            {...ON_PAPER}
          >
            {value}
          </text>
        )}
      </g>
    </g>
  );
}

export interface BarTick {
  /** Where the tick falls, as a share of the plot. */
  at: number;
  /** Left out for a tick that only marks a step. */
  text?: string;
  anchor?: 'start' | 'middle' | 'end';
  testId?: string;
}

/** Hairlines behind the rows, for a chart whose rows do not all print a value. */
export function BarGrid({ from, to, ticks, inset = 0 }: { from: number; to: number; ticks: readonly BarTick[]; inset?: number }) {
  return (
    <g
      data-chart-grid=""
      transform={inset ? `translate(${inset} 0)` : undefined}
      stroke={CHART_STRUCTURE.grid}
      strokeWidth={CHART_STROKE.structure}
      shapeRendering="crispEdges"
    >
      {ticks.filter((tick) => tick.at > 0).map((tick) => (
        <line key={tick.at} x1={plotShare(tick.at)} x2={plotShare(tick.at)} y1={from} y2={to} />
      ))}
    </g>
  );
}

/** The scale under the rows: an ink line, at most five labeled ticks and what it counts. */
export function BarAxis({ y, end, ticks, title, inset = 0 }: {
  y: number;
  /** Where the scale stops, as a share of the plot. */
  end: number;
  ticks: readonly BarTick[];
  title?: string;
  /** The width of the name column, when names sit beside their bars. */
  inset?: number;
}) {
  const tickBaseline = y + CHART_STROKE.tickLength * 1.5 + CHART_TYPE.tickPx;
  return (
    <g transform={inset ? `translate(${inset} 0)` : undefined}>
      <g
        data-chart-axes=""
        stroke={CHART_STRUCTURE.axes}
        strokeWidth={CHART_STROKE.structure}
        shapeRendering="crispEdges"
      >
        <line x1={0} x2={plotShare(end)} y1={y} y2={y} />
        {ticks.map((tick) => (
          <line key={tick.at} x1={plotShare(tick.at)} x2={plotShare(tick.at)} y1={y} y2={y + CHART_STROKE.tickLength} />
        ))}
      </g>
      {ticks.map((tick) => tick.text === undefined ? null : (
        <text
          key={tick.at}
          data-scene-tick=""
          data-testid={tick.testId}
          x={plotShare(tick.at)}
          y={tickBaseline}
          textAnchor={tick.anchor ?? (tick.at === 0 ? 'start' : 'middle')}
          fontSize={CHART_TYPE.tickPx}
          fill={CHART_STRUCTURE.labelSecondary}
        >
          {tick.text}
        </text>
      ))}
      {title ? (
        <text
          data-scene-axis=""
          x={plotShare(end)}
          y={tickBaseline + BAR_ROW.line}
          textAnchor="end"
          fontSize={CHART_TYPE.axisPx}
          fill={CHART_STRUCTURE.labelSecondary}
        >
          {title}
        </text>
      ) : null}
    </g>
  );
}

/** A target or a second measurement: a dashed line across the rows, named above them. */
export function BarReference({ at, from, to, name, side = 'left', series, inset = 0, testId }: {
  at: number;
  from: number;
  to: number;
  name: string;
  /** The side of the line its name sits on. */
  side?: 'left' | 'right';
  series?: string;
  inset?: number;
  /** Names the label for a test. */
  testId?: string;
}) {
  const x = f(at * UNITS);
  return (
    <g transform={inset ? `translate(${inset} 0)` : undefined}>
      <Stretch y={from} height={to - from}>
        <line
          data-chart-role="reference"
          x1={x}
          x2={x}
          y1={0}
          y2={to - from}
          stroke={roleColour('reference')}
          strokeWidth={CHART_STROKE.reference}
          strokeDasharray={CHART_STROKE.dash}
        />
      </Stretch>
      <DirectLabel
        x={plotShare(at)}
        dx={side === 'left' ? -BAR_ROW.valueGap : BAR_ROW.valueGap}
        y={from + LINE_BASELINE}
        anchor={side === 'left' ? 'end' : 'start'}
        role="reference"
        seriesFor={series}
        testId={testId}
      >
        {name}
      </DirectLabel>
    </g>
  );
}

/** One plain line under a bar, in the accent: at the left edge, or under the bar's value. */
export function BarNote({ y, at, series, testId, children }: {
  /** Top of the row the note belongs to. */
  y: number;
  /** The bar's end, to set the note under its value. */
  at?: number;
  series?: string;
  testId?: string;
  children: ReactNode;
}) {
  return (
    <text
      data-figure-annotation=""
      data-testid={testId}
      data-series-label-for={series}
      x={at === undefined ? 0 : plotShare(at)}
      dx={at === undefined ? undefined : BAR_ROW.valueGap}
      y={y + BAR_PITCH - BAR_ROW.between + BAR_ROW.gap + LINE_BASELINE}
      fontSize={CHART_TYPE.labelPx}
      fill={roleColour('highlight')}
      {...ON_PAPER}
    >
      {children}
    </text>
  );
}

const BAR_TEXT = 'text-[12px] leading-4';

/**
 * The bar and its value in HTML, for a table cell or a list row. `percent`
 * is the bar's length; `room` keeps space free after the longest bar so its
 * value fits. A zero draws no bar.
 */
export function BarCell({
  percent: length,
  value,
  words = false,
  room = 0,
  role = 'measurement',
  barStyle,
  className,
}: {
  percent: number;
  value: ReactNode;
  words?: boolean;
  room?: number;
  role?: ChartRole;
  /** Replaces the solid fill, for a bar that is not a measured amount. */
  barStyle?: CSSProperties;
  className?: string;
}) {
  return (
    <div className={cx('flex h-3 items-center', className)} style={{ paddingRight: room }}>
      <span
        aria-hidden="true"
        data-chart-mark="bar"
        data-chart-role={role}
        className="block h-3 shrink-0"
        style={{ backgroundColor: roleColour(role), ...barStyle, width: `${length}%` }}
      />
      <span className={cx('ml-2 shrink-0 whitespace-nowrap text-[12px] leading-3 text-text tabular-nums', words ? 'font-sans' : 'font-mono')}>
        {value}
      </span>
    </div>
  );
}

/** A row of a list: the name, the bar with its value, and words that may wrap under it. */
export function BarItem({ name, note, children, className, ...props }: HTMLAttributes<HTMLDivElement> & {
  name: ReactNode;
  note?: ReactNode;
  /** The row's `BarCell`. */
  children?: ReactNode;
}) {
  return (
    <div className={cx('grid min-w-0 gap-1 font-sans', className)} {...props}>
      <div className={cx(BAR_TEXT, 'text-text')}>{name}</div>
      {children}
      {note ? <div className={cx(BAR_TEXT, 'text-text-dim')}>{note}</div> : null}
    </div>
  );
}
