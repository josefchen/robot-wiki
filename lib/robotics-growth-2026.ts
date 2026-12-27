/**
 * Data for the RoboticsGrowth2026 figure: seven counts of robots or of the
 * work they did, each taken twice by the same counter ten to twelve months
 * apart, and the growth between the two.
 *
 * - Humanoids: Smart Analytics Global gives 16,500 for the third quarter, up
 *   347%. The earlier count is worked out from those, the only one that is.
 * - Robot dogs: the same firm prints both counts, 14,800 then about 26,000 in
 *   the first half, and the growth, 75%.
 * - Ukrainian missions: the defense ministry prints 7,511 for January and
 *   31,769 for November 2026. They are logistics and evacuation runs only.
 * - Serve: "daily active robots", its average number of robots delivering.
 *   The 2026 count includes the indoor robots of Diligent Robotics, which it
 *   bought that year.
 * - Waymo: about 400,000 paid rides a week in February 2026, reported by
 *   Electrek, and more than 925,000 rides in one December week.
 * - Da Vinci: systems Intuitive placed in the third quarter, 427 then 546.
 * - North American orders: the Association for Advancing Automation printed
 *   8,806 for the third quarter of 2025, then 10,989 a year later, up 24.8%.
 */
export type GrowthRow = {
  id: string;
  /** What was counted, as the plot names it. */
  label: string;
  group: 'travel' | 'stay';
  earlier: number;
  later: number;
  growthPercent: number;
  /** The two periods, for the table. */
  from: string;
  to: string;
  counter: string;
  citationIds: readonly string[];
  /** The earlier count follows from the later one and the stated growth. */
  implied?: boolean;
  /** The later count is a lower bound or an estimate. */
  about?: boolean;
};

/** The count that gives `later` after growing by `percent`, to the nearest `step`. */
const before = (later: number, percent: number, step: number) =>
  Math.round(later / (1 + percent / 100) / step) * step;
const growth = (earlier: number, later: number) => Math.round((later / earlier - 1) * 100);

export const GROWTH_ROWS: readonly GrowthRow[] = [
  {
    id: 'humanoids',
    label: 'Humanoids shipped in a quarter',
    group: 'travel',
    earlier: before(16_500, 347, 100),
    later: 16_500,
    growthPercent: 347,
    from: 'Q3 2025',
    to: 'Q3 2026',
    counter: 'Smart Analytics Global',
    citationIds: ['sag-humanoid-shipments-q3-2026'],
    implied: true,
  },
  {
    id: 'ground-robot-missions',
    label: 'Ukrainian ground robot missions in a month',
    group: 'travel',
    earlier: 7_511,
    later: 31_769,
    growthPercent: growth(7_511, 31_769),
    from: 'January 2026',
    to: 'November 2026',
    counter: 'Ukraine’s defense ministry',
    citationIds: ['ukraine-mod-ugv-2026'],
  },
  {
    id: 'delivery-robots',
    label: 'Serve robots delivering on an average day',
    group: 'travel',
    earlier: 312,
    later: 917,
    growthPercent: growth(312, 917),
    from: 'Q3 2025',
    to: 'Q3 2026',
    counter: 'Serve Robotics',
    citationIds: ['serve-q3-2026-results'],
  },
  {
    id: 'waymo-rides',
    label: 'Waymo rides in a week',
    group: 'travel',
    earlier: 400_000,
    later: 925_000,
    growthPercent: 130,
    from: 'February 2026',
    to: 'December 2026',
    counter: 'Waymo',
    citationIds: ['electrek-waymo-million-2026', 'waymo-year-in-review-2026'],
    about: true,
  },
  {
    id: 'robot-dogs',
    label: 'Robot dogs shipped in half a year',
    group: 'travel',
    earlier: 14_800,
    later: 26_000,
    growthPercent: 75,
    from: 'first half of 2025',
    to: 'first half of 2026',
    counter: 'Smart Analytics Global',
    citationIds: ['sag-quadruped-1h-2026'],
  },
  {
    id: 'surgical-robots',
    label: 'Intuitive’s surgical robots placed in a quarter',
    group: 'stay',
    earlier: 427,
    later: 546,
    growthPercent: growth(427, 546),
    from: 'Q3 2025',
    to: 'Q3 2026',
    counter: 'Intuitive',
    citationIds: ['intuitive-q3-2026'],
  },
  {
    id: 'factory-orders',
    label: 'Robots ordered in North America in a quarter',
    group: 'stay',
    earlier: 8_806,
    later: 10_989,
    growthPercent: growth(8_806, 10_989),
    from: 'Q3 2025',
    to: 'Q3 2026',
    counter: 'Association for Advancing Automation',
    citationIds: ['a3-robot-orders-q3-2025', 'a3-robot-orders-q3-2026'],
  },
];

export const GROWTH_GROUPS = [
  { id: 'travel', label: 'Robots that travel' },
  { id: 'stay', label: 'Robots that stay in one place' },
] as const;

/** The row to look at: the fastest growth, from a small start. */
export const GROWTH_LEAD = 'humanoids';

/** Factory robots in use worldwide at the end of 2025, by the International Federation of Robotics. */
export const FACTORY_ROBOTS_IN_USE = 5_000_000;
export const FACTORY_ROBOTS_SOURCE = 'ifr-world-robotics-2026-release';

export const GROWTH_SOURCES: readonly string[] = [
  ...new Set([...GROWTH_ROWS.flatMap((row) => row.citationIds), FACTORY_ROBOTS_SOURCE]),
];

export const inFull = (count: number) => count.toLocaleString('en-US');
export const growthOf = (row: GrowthRow) => `${row.about ? 'about ' : ''}${row.growthPercent}%`;
export const earlierOf = (row: GrowthRow) => `${row.implied || row.about ? 'about ' : ''}${inFull(row.earlier)}`;
export const laterOf = (row: GrowthRow) => `${row.about ? 'over ' : ''}${inFull(row.later)}`;

export function growthRow(id: string): GrowthRow {
  const row = GROWTH_ROWS.find((r) => r.id === id);
  if (!row) throw new Error(`robotics-growth-2026: no row "${id}"`);
  return row;
}

const HUMANOIDS = growthRow(GROWTH_LEAD);

/** One quarter of humanoids as a share of the factory robots in use, in percent. */
export const HUMANOIDS_PER_FACTORY_ROBOTS = Number(((HUMANOIDS.later / FACTORY_ROBOTS_IN_USE) * 100).toFixed(1));

const phrase = (group: GrowthRow['group']) => {
  const parts = GROWTH_ROWS.filter((row) => row.group === group).map(
    (row) => `${row.label.replace(/^(Robots|Robot dogs|Humanoids)/, (name) => name.toLowerCase())} ${growthOf(row)}`,
  );
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
};

export const GROWTH_DESCRIPTION = `Growth over ten to twelve months, each count set against the same counter's earlier one. Robots that travel: ${phrase('travel')}. Robots that stay in one place: ${phrase('stay')}. The fastest growth started small: the ${inFull(HUMANOIDS.later)} humanoids shipped in one quarter equal ${HUMANOIDS_PER_FACTORY_ROBOTS}% of the five million factory robots in use at the end of 2025.`;
