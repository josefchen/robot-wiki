/**
 * Deployment-economics model for the industrial-deployment module.
 *
 * A robot cell is priced as a multiple of the robot's purchase price, and
 * its economics are decided by ratios the ML literature rarely names: the
 * share of elapsed time spent productively, the time each failure costs,
 * and the payback period an operations buyer requires. This module holds
 * the pure arithmetic behind the DeploymentEconomics calculator so the
 * prose, the component, and the tests share one source.
 *
 * Every default is either sourced (see the module's citations and the
 * calculator caption) or labelled an assumption in the rendered caption;
 * the constants below carry comments saying which is which.
 *
 * Unit-tested in tests/unit/deployment-economics.test.ts.
 */

export interface EconomicsInputs {
  /** Robot purchase price in USD. */
  robotCost: number;
  /** Integration cost as a multiple of the robot price (1 = none). */
  integrationMultiple: number;
  /** Scheduled time with work available, before upkeep and jams. */
  scheduledHours: number;
  /** Seconds a manual picker would need per accepted part. */
  manualSeconds: number;
  /** Seconds spent on each robot attempt, including a failed one. */
  cycleTimeSeconds: number;
  /** Share of elapsed time the cell is up, in percent. */
  uptimePercent: number;
  /** Per-pick success rate, in percent (failures are cleared as jams). */
  successRatePercent: number;
  /** Seconds a human needs to clear one jam or rejected pick. */
  jamClearSeconds: number;
  /** Loaded hourly wage for both manual picking and jam clearing. */
  wageUsdPerHour: number;
}

export interface TimeBreakdown {
  /** Seconds per scheduled hour spent on all attempts. */
  picking: number;
  /** Seconds per elapsed hour lost to clearing jams. */
  jamClearing: number;
  /** Seconds per elapsed hour lost to downtime (the uptime gap). */
  downtime: number;
}

export interface EconomicsOutputs {
  /** Robot plus integration, in USD. */
  totalCellCost: number;
  /** Fraction of attempts that fail and need clearing, in percent. */
  jamRatePercent: number;
  /** Attempts per scheduled hour, after upkeep and clearing. */
  attemptsPerHour: number;
  /** Good picks per elapsed hour, net of jams and downtime. */
  netPicksPerHour: number;
  /** Good picks in the scheduled month. */
  monthlyPicks: number;
  /** Paid hours to produce the same output by hand. */
  manualHours: number;
  /** Hours of paid operator attention for jams in the scheduled month. */
  clearingHours: number;
  /** Manual wages avoided minus jam-clearing wages, per month in USD. */
  monthlyLaborValue: number;
  /** Amortized cell cost per good pick, in USD. */
  costPerPickUsd: number;
  /** Months until labour savings repay the cell, or null if never. */
  paybackMonths: number | null;
  /** Where each elapsed hour goes. Sums to 3600. */
  timeBreakdown: TimeBreakdown;
}

/**
 * Amortization life for the cost-per-pick readout, in months. An
 * ASSUMPTION aligned with the 5-year horizon automation budgets commonly
 * use; it sets cost per pick only, never payback. Labelled in the caption.
 */
export const AMORTIZATION_MONTHS = 60;

/**
 * The payback horizon an operations buyer is modeled as requiring, in
 * months. An ASSUMPTION: vendor guidance for palletizing cells quotes
 * 12-24 month paybacks in multi-shift operation, so 24 months is a
 * defensible "acceptable" bar and the verdict readout names it. Labelled
 * in the caption.
 */
export const PAYBACK_TARGET_MONTHS = 24;

/** Seconds in an hour; exported for tests of the time breakdown. */
export const SECONDS_PER_HOUR = 3600;

/** Defaults. Sourcing for each value is documented in the calculator's
 * caption and the module prose; see content/data-hardware/
 * industrial-deployment.mdx. */
export const DEFAULT_INPUTS: EconomicsInputs = {
  robotCost: 80_000,
  integrationMultiple: 2.5,
  scheduledHours: 730, // 24 × 365 / 12. Change this for a shift schedule.
  cycleTimeSeconds: 6,
  manualSeconds: 6,
  uptimePercent: 95,
  successRatePercent: 99.9,
  jamClearSeconds: 15,
  wageUsdPerHour: 25,
};

/** Slider bounds, per input key. The success-rate ceiling is 99.9 (not
 * 100) on purpose: a perfect picker has no jams, which would make the
 * jam-clearing control a dead dial at the top of its range. */
export const INPUT_RANGES: Record<
  keyof EconomicsInputs,
  { min: number; max: number; step: number }
> = {
  robotCost: { min: 20_000, max: 250_000, step: 5_000 },
  integrationMultiple: { min: 1, max: 5, step: 0.1 },
  scheduledHours: { min: 10, max: 730, step: 10 },
  manualSeconds: { min: 2, max: 20, step: 0.5 },
  cycleTimeSeconds: { min: 2, max: 20, step: 0.5 },
  uptimePercent: { min: 80, max: 100, step: 0.5 },
  successRatePercent: { min: 90, max: 99.9, step: 0.1 },
  jamClearSeconds: { min: 5, max: 300, step: 5 },
  wageUsdPerHour: { min: 10, max: 80, step: 1 },
};

function clampToRange(key: keyof EconomicsInputs, value: number): number {
  const { min, max } = INPUT_RANGES[key];
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/** Clamp every input into its slider range so no control combination,
 * however it is driven, produces a nonsense model state. */
export function sanitizeInputs(inputs: EconomicsInputs): EconomicsInputs {
  const out = { ...inputs };
  for (const key of Object.keys(INPUT_RANGES) as Array<keyof EconomicsInputs>) {
    out[key] = clampToRange(key, inputs[key]);
  }
  return out;
}

export function computeEconomics(
  rawInputs: EconomicsInputs,
): EconomicsOutputs {
  const inputs = sanitizeInputs(rawInputs);
  const {
    robotCost,
    integrationMultiple,
    cycleTimeSeconds,
    manualSeconds,
    scheduledHours,
    uptimePercent,
    successRatePercent,
    jamClearSeconds,
    wageUsdPerHour,
  } = inputs;

  const totalCellCost = robotCost * integrationMultiple;
  const uptimeFraction = uptimePercent / 100;
  const jamRate = (100 - successRatePercent) / 100;

  // Every attempt takes a cycle. Failed attempts add a stop and produce
  // no accepted part. A jam consumes both cell time and operator labor.
  const availableSecondsPerHour = uptimeFraction * SECONDS_PER_HOUR;
  const secondsPerAttempt = cycleTimeSeconds + jamRate * jamClearSeconds;
  const attemptsPerHour = availableSecondsPerHour / secondsPerAttempt;
  const netPicksPerHour = attemptsPerHour * (1 - jamRate);
  const monthlyPicks = netPicksPerHour * scheduledHours;
  const jamClearing = attemptsPerHour * jamRate * jamClearSeconds;
  const manualHours = (monthlyPicks * manualSeconds) / SECONDS_PER_HOUR;
  const clearingHours = (scheduledHours * jamClearing) / SECONDS_PER_HOUR;
  // Avoid turning rounding noise at exact break-even into a finite payback.
  const laborHoursSaved = manualHours - clearingHours;
  const monthlyLaborValue =
    Math.abs(laborHoursSaved) < 1e-9 ? 0 : laborHoursSaved * wageUsdPerHour;

  const lifetimePicks = monthlyPicks * AMORTIZATION_MONTHS;
  const costPerPickUsd = lifetimePicks > 0 ? totalCellCost / lifetimePicks : 0;
  const paybackMonths =
    monthlyLaborValue > 0 ? totalCellCost / monthlyLaborValue : null;

  const timeBreakdown: TimeBreakdown = {
    picking: attemptsPerHour * cycleTimeSeconds,
    jamClearing,
    downtime: SECONDS_PER_HOUR - availableSecondsPerHour,
  };

  return {
    totalCellCost,
    jamRatePercent: jamRate * 100,
    attemptsPerHour,
    netPicksPerHour,
    monthlyPicks,
    manualHours,
    clearingHours,
    monthlyLaborValue,
    costPerPickUsd,
    paybackMonths,
    timeBreakdown,
  };
}

/** The table and its accessible description use the same two scenarios. */
export function paybackComparison(inputs: EconomicsInputs, jamClearSeconds: number) {
  return [99.9, 99].map((successRatePercent) => {
    const { paybackMonths } = computeEconomics({ ...inputs, successRatePercent, jamClearSeconds });
    return paybackMonths === null ? 'No payback' : paybackMonths.toFixed(1);
  });
}

export function describePayback(inputs: EconomicsInputs): string {
  const [, quick] = paybackComparison(inputs, 15);
  const [, slow] = paybackComparison(inputs, 300);
  const result = (value: string) => value === 'No payback' ? 'no labor payback' : value + ' months';
  return `At 99% success over ${inputs.scheduledHours} hours per month, payback depends on clearing time. A 15-second fix gives ${result(quick)}. A five-minute fix gives ${result(slow)}.`;
}

/** True when the cell pays back inside the modeled buyer's horizon. */
export function paysBackWithinTarget(
  paybackMonths: number | null,
  targetMonths: number = PAYBACK_TARGET_MONTHS,
): boolean {
  return paybackMonths !== null && paybackMonths <= targetMonths;
}
