/**
 * Data-scale model for the data-bottleneck interactive. Pure functions and
 * constants, unit-tested in tests/unit/data-scaling.test.ts.
 *
 * The chart plots the two data universes of embodied AI on one log-log
 * plane: robot and human demonstration data measured in hours (x axis),
 * language pretraining corpora measured in tokens (y axis). The two series
 * hug their own axes; the empty middle is the point of the chart. There is
 * no honest exchange rate between an hour of robot data and a token of text,
 * so none is drawn.
 *
 * Anchors (all verified against primary sources, cited in the module):
 * - DROID: 76k successful trajectories, 350 interaction hours, 50 collectors,
 *   18 robots across 13 institutions over 12 elapsed months (arXiv 2403.12945).
 *   These counts do not establish annual exposure or productivity per rig.
 * - TRI LBM: ~1,700 hours total training corpus (468 h internal bimanual,
 *   45 h simulation, 32 h UMI, ~1,150 h OXE) (arXiv 2507.05331).
 * - Ego4D: 3,670 hours of egocentric video (arXiv 2110.07058).
 * - EgoDex: 829 hours of egocentric hand video with 3D tracking
 *   (arXiv 2505.11709).
 * - EgoScale: 20,854 hours of action-labeled egocentric human video
 *   (arXiv 2602.16710).
 * - Open X-Embodiment: 1M+ trajectories across 22 embodiments. Total duration
 *   is unknown in the inspected paper/project text, so there is no hour marker.
 * - AgiBot World (Beta): 1,001,552 trajectories totaling 2,976.4 hours, both
 *   published in the paper and on the dataset card (arXiv 2503.06669).
 * - GPT-3: 300B training tokens (arXiv 2005.14165).
 * - Llama 3: over 15T tokens (Meta blog, April 2024); FineWeb replicates
 *   that scale openly (arXiv 2406.17557).
 *
 * Determinism: no Math.random anywhere; rendered values are rounded so SSR
 * HTML and client hydration serialize identically.
 */

export interface DataScalePoint {
  id: string;
  /** Dataset or corpus name rendered beside the marker. */
  label: string;
  /** Hours for robot/human-video points, tokens for llm points. */
  magnitude: number;
  /** Pre-rendered magnitude string ("350 h", "15T"). */
  value: string;
  kind: 'robot' | 'human-video' | 'llm';
  /** True when the hours figure is an estimate, not a published count. */
  estimated: boolean;
  /** Citation registry id backing the number. */
  cite: string;
}

/** Robot and human demonstration data, in hours, ascending by scale. */
export const ROBOT_POINTS: DataScalePoint[] = [
  {
    id: 'droid',
    label: 'DROID',
    magnitude: 350,
    value: '350 h',
    kind: 'robot',
    estimated: false,
    cite: 'droid-2024',
  },
  {
    id: 'egodex',
    label: 'EgoDex',
    magnitude: 829,
    value: '829 h',
    kind: 'human-video',
    estimated: false,
    cite: 'egodex-2025',
  },
  {
    id: 'tri-lbm',
    label: 'TRI LBM',
    magnitude: 1700,
    value: '~1,700 h',
    kind: 'robot',
    estimated: true,
    cite: 'tri-lbm-2025',
  },
  {
    id: 'agibot',
    label: 'AgiBot World',
    magnitude: 2976,
    value: '2,976 h',
    kind: 'robot',
    estimated: false,
    cite: 'agibot-world-2025',
  },
  {
    id: 'ego4d',
    label: 'Ego4D',
    magnitude: 3670,
    value: '3,670 h',
    kind: 'human-video',
    estimated: false,
    cite: 'ego4d-2022',
  },
  {
    id: 'egoscale',
    label: 'EgoScale',
    magnitude: 20_854,
    value: '20,854 h',
    kind: 'human-video',
    estimated: false,
    cite: 'egoscale-2026',
  },
  {
    // NVIDIA's GR00T 2 report (November 2026): 402,730 hours of egocentric
    // video of people at work in its pretraining mix, 100,000 of them
    // released as Human-1M-100K.
    id: 'gr00t-2-video',
    label: 'GR00T 2',
    magnitude: 402_730,
    value: '402,730 h',
    kind: 'human-video',
    estimated: false,
    cite: 'gr00t-2-2026',
  },
];

/** Source-scoped unknown, deliberately outside numeric plotting/ranking. */
export const OXE_DURATION = {
  id: 'oxe',
  label: 'OXE',
  status: 'unknown',
  value: 'No hour estimate plotted',
  cite: 'open-x-embodiment-2023',
  sourceUrl: 'https://arxiv.org/html/2310.08864v9',
} as const;

/** Language pretraining corpora, in tokens. */
export const LLM_POINTS: DataScalePoint[] = [
  {
    id: 'gpt3',
    label: 'GPT-3',
    magnitude: 3e11,
    value: '300B tokens',
    kind: 'llm',
    estimated: false,
    cite: 'gpt3-2020',
  },
  {
    id: 'llama3',
    label: 'Llama 3',
    magnitude: 1.5e13,
    value: 'over 15T tokens',
    kind: 'llm',
    estimated: false,
    cite: 'llama-3-2024',
  },
];

/* Teleop-farm projection model. */

export const MIN_RIGS = 1;
export const MAX_RIGS = 500;
/**
 * Default fleet: 15 rigs puts the projection marker at 15,000 h/yr, clear of
 * every dataset marker on the chart (EgoScale sits at ~21k).
 */
export const DEFAULT_RIGS = 15;

/** Authored hypothetical 10,000-hour target, not OXE duration. Legacy export name. */
export const OXE_SCALE_HOURS = 10_000;
/** Authored hypothetical 1,000,000-hour target, not a sourced frontier threshold. */
export const FRONTIER_HOURS = 1_000_000;

/** Stable internal IDs retained for existing mounts; not empirical labels. */
export type CollectionRateId = 'dedicated' | 'droid-measured';

export interface CollectionRate {
  id: CollectionRateId;
  /** Short toggle label. */
  label: string;
  hoursPerRigYear: number;
  /** One-line provenance note rendered with the toggle. */
  note: string;
}

export const COLLECTION_RATES: CollectionRate[] = [
  {
    id: 'dedicated',
    label: 'Dedicated farm hypothetical',
    hoursPerRigYear: 1000,
    note: 'Authored hypothetical: 1,000 productive hours per rig-year. For example, 4 hours on each of 250 working days. This is a teaching input, not measured farm productivity.',
  },
  {
    id: 'droid-measured',
    label: 'Low-rate hypothetical',
    hoursPerRigYear: 7,
    note: 'Authored hypothetical: 7 productive hours per rig-year, not a measured DROID productivity rate. DROID reports collectors and elapsed collection time, not annual exposure for each rig.',
  },
];

export function rateById(id: CollectionRateId): CollectionRate {
  const rate = COLLECTION_RATES.find((r) => r.id === id);
  if (!rate) throw new Error(`unknown collection rate: ${id}`);
  return rate;
}

/** Projected demonstration hours collected per year. */
export function hoursPerYear(rigs: number, rateId: CollectionRateId): number {
  return rigs * rateById(rateId).hoursPerRigYear;
}

/** Years to accumulate targetHours at the current fleet throughput. */
export function yearsToTarget(
  rigs: number,
  rateId: CollectionRateId,
  targetHours: number,
): number {
  return targetHours / hoursPerYear(rigs, rateId);
}

/* Formatters. */

/** "70 h", "350 h", "1,700 h", "10,000 h", "100,000 h", "1.0M h". */
export function formatHours(hours: number): string {
  if (hours >= 1e6) return `${(hours / 1e6).toFixed(1)}M h`;
  return `${Math.round(hours).toLocaleString('en-US')} h`;
}

/** "300B", "15T". */
export function formatTokens(tokens: number): string {
  if (tokens >= 1e12) return `${(tokens / 1e12).toFixed(tokens >= 1e13 ? 0 : 1)}T`;
  if (tokens >= 1e9) return `${Math.round(tokens / 1e9)}B`;
  return `${Math.round(tokens)}`;
}

/** The supported farm settings span days to thousands of years. */
export function formatDuration(years: number, style: 'short' | 'long' = 'short'): string {
  if (years >= 1) {
    const value = years >= 100 ? Math.round(years).toLocaleString('en-US') : years.toFixed(1);
    const unit = style === 'short' ? 'yr' : value === '1.0' ? 'year' : 'years';
    return `${value} ${unit}`;
  }
  const inDays = years < 1 / 12;
  const value = Math.round(years * (inDays ? 365 : 12));
  if (style === 'short') return `${value} ${inDays ? 'd' : 'mo'}`;
  const unit = inDays ? 'day' : 'month';
  return `${value} ${unit}${value === 1 ? '' : 's'}`;
}

/** "1", "10", "500". */
export function formatRigs(rigs: number): string {
  return rigs.toLocaleString('en-US');
}

/**
 * The what-to-scale summary table rendered by ScalingLawsTable. One row per
 * data dimension across the two scaling-laws papers (Lin et al. 2024,
 * Shi et al. 2025); kept here so the prose claims and the table share one
 * source.
 */
export interface ScalingLawRow {
  key: string;
  dimension: string;
  effect: string;
  saturation: string;
  source: string;
}

export const SCALING_LAW_ROWS: ScalingLawRow[] = [
  {
    key: 'environments',
    dimension: 'Environments',
    effect: 'strong positive, power law',
    saturation: 'none found up to 32 environments',
    source: 'Lin et al. 2024',
  },
  {
    key: 'objects',
    dimension: 'Objects',
    effect: 'strong positive, power law',
    saturation: 'none found',
    source: 'Lin et al. 2024',
  },
  {
    key: 'demos',
    dimension: 'Demos per environment',
    effect: 'positive, saturating',
    saturation: 'about 50 per environment',
    source: 'Lin et al. 2024',
  },
  {
    key: 'tasks',
    dimension: 'Task diversity',
    effect: 'strong positive',
    saturation: 'none found',
    source: 'Shi et al. 2025',
  },
  {
    key: 'experts',
    dimension: 'Expert diversity',
    effect: 'negative unless debiased',
    saturation: 'multimodal action distributions',
    source: 'Shi et al. 2025',
  },
  {
    key: 'embodiments',
    dimension: 'Multi-embodiment pretraining',
    effect: 'optional',
    saturation: 'single-embodiment suffices',
    source: 'Shi et al. 2025',
  },
];
