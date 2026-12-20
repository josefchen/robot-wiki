import { describe, expect, it } from 'vitest';
import {
  AMORTIZATION_MONTHS,
  DEFAULT_INPUTS,
  INPUT_RANGES,
  PAYBACK_TARGET_MONTHS,
  paybackComparison,
  describePayback,
  SECONDS_PER_HOUR,
  computeEconomics,
  paysBackWithinTarget,
  sanitizeInputs,
} from '../../lib/deployment-economics';

describe('deployment-economics pure model', () => {
  it('computes the default cell: cost multiple, picks, payback', () => {
    const out = computeEconomics(DEFAULT_INPUTS);
    // Cell cost: $80k robot x 2.5 integration = $200k.
    expect(out.totalCellCost).toBe(200_000);
    // Every attempt uses 6 s, and one in 1,000 adds a 15 s fix.
    expect(out.jamRatePercent).toBeCloseTo(0.1, 10);
    expect(out.attemptsPerHour).toBeCloseTo(3420 / 6.015, 8);
    expect(out.netPicksPerHour).toBeCloseTo(568.01, 2);
    expect(out.monthlyPicks).toBeCloseTo(out.netPicksPerHour * 730, 6);
    expect(out.manualHours).toBeCloseTo(691.079, 3);
    expect(out.clearingHours).toBeCloseTo(1.7294, 4);
    expect(out.monthlyLaborValue).toBeCloseTo(17233.7344, 4);
    expect(out.paybackMonths).toBeCloseTo(200_000 / out.monthlyLaborValue, 6);
    expect(paysBackWithinTarget(out.paybackMonths)).toBe(true);
  });

  it('time breakdown sums to one elapsed hour', () => {
    const out = computeEconomics(DEFAULT_INPUTS);
    const total =
      out.timeBreakdown.picking +
      out.timeBreakdown.jamClearing +
      out.timeBreakdown.downtime;
    expect(total).toBeCloseTo(SECONDS_PER_HOUR, 6);
    expect(out.timeBreakdown.downtime).toBeCloseTo(180, 6); // 5% of 3600
  });

  it('charges the failed cycle and the operator separately in the worked example', () => {
    const out = computeEconomics({ ...DEFAULT_INPUTS, successRatePercent: 99, jamClearSeconds: 300 });
    // Each batch of 100 attempts occupies 600 + 300 seconds and yields 99 good picks.
    expect(out.attemptsPerHour).toBe(380);
    expect(out.netPicksPerHour).toBeCloseTo(3.8 * 99, 8);
    expect(out.timeBreakdown).toEqual({ picking: 2280, jamClearing: 1140, downtime: 180 });
    expect(out.manualHours).toBeCloseTo(457.71, 6);
    expect(out.clearingHours).toBeCloseTo(730 * 19 / 60, 6);
    expect(out.paybackMonths).toBeCloseTo(35.3133, 4);
    expect(paysBackWithinTarget(out.paybackMonths)).toBe(false);
  });

  it('changes monthly value without changing the hourly rate on a shorter schedule', () => {
    const continuous = computeEconomics(DEFAULT_INPUTS);
    const shift = computeEconomics({ ...DEFAULT_INPUTS, scheduledHours: 160 });
    expect(shift.netPicksPerHour).toBe(continuous.netPicksPerHour);
    expect(shift.monthlyLaborValue).toBeCloseTo(continuous.monthlyLaborValue * 160 / 730, 6);
    expect(shift.paybackMonths).toBeCloseTo(52.95, 2);
    expect(shift.costPerPickUsd / continuous.costPerPickUsd).toBeCloseTo(730 / 160, 8);
  });

  it('slowing the robot cannot raise the value of the manual work it replaces', () => {
    const slow = computeEconomics({ ...DEFAULT_INPUTS, cycleTimeSeconds: 12 });
    expect(slow.paybackMonths!).toBeGreaterThan(computeEconomics(DEFAULT_INPUTS).paybackMonths!);
    expect(slow.manualHours).toBeCloseTo(slow.monthlyPicks * 6 / 3600, 6);
  });

  it('distinguishes no labor savings from a slow payback, even at exact break-even', () => {
    // 98 * 5 s saved exactly equals 2 * 245 s spent clearing.
    const even = { ...DEFAULT_INPUTS, successRatePercent: 98, manualSeconds: 5, jamClearSeconds: 245 };
    expect(computeEconomics(even)).toMatchObject({ monthlyLaborValue: 0, paybackMonths: null });
    const loss = computeEconomics({ ...even, jamClearSeconds: 250 });
    expect(loss.monthlyLaborValue).toBeLessThan(0);
    expect(loss.paybackMonths).toBeNull();
    expect(computeEconomics({ ...even, jamClearSeconds: 240 }).paybackMonths).toBeGreaterThan(0);
    const fastManual = { ...DEFAULT_INPUTS, manualSeconds: 2 };
    expect(paybackComparison(fastManual, 300)[1]).toBe('No payback');
    expect(describePayback(fastManual)).toContain('no labor payback');
  });

  it('the same success drop with expensive jam clearing collapses payback', () => {
    // Hold everything at defaults except jam-clearing time at its max
    // (300 s), then measure how far a 99.9 -> 99 success drop moves the
    // payback readout, and compare with the cheap-jam delta.
    const maxJamHigh = computeEconomics({
      ...DEFAULT_INPUTS,
      jamClearSeconds: 300,
      successRatePercent: 99.9,
    });
    const maxJamLow = computeEconomics({
      ...DEFAULT_INPUTS,
      jamClearSeconds: 300,
      successRatePercent: 99,
    });
    const minJamHigh = computeEconomics({
      ...DEFAULT_INPUTS,
      jamClearSeconds: 5,
      successRatePercent: 99.9,
    });
    const minJamLow = computeEconomics({
      ...DEFAULT_INPUTS,
      jamClearSeconds: 5,
      successRatePercent: 99,
    });
    // All four readouts are finite and positive.
    for (const o of [maxJamHigh, maxJamLow, minJamHigh, minJamLow]) {
      expect(o.paybackMonths).not.toBeNull();
      expect(Number.isFinite(o.paybackMonths!)).toBe(true);
      expect(o.paybackMonths!).toBeGreaterThan(0);
    }
    const deltaAtMax = maxJamLow.paybackMonths! - maxJamHigh.paybackMonths!;
    const deltaAtMin = minJamLow.paybackMonths! - minJamHigh.paybackMonths!;
    // Ordering demanded by the contract: the same success-rate move hurts
    // strictly more when jams are expensive to clear.
    expect(deltaAtMax).toBeGreaterThan(deltaAtMin);
  });

  it('boundary inputs stay honest: no NaN, no division blowups', () => {
    // Every control at an extreme combination.
    const extremes = [
      { ...DEFAULT_INPUTS, successRatePercent: 99.9, jamClearSeconds: 300, uptimePercent: 80 },
      { ...DEFAULT_INPUTS, successRatePercent: 90, jamClearSeconds: 5, uptimePercent: 100 },
      { ...DEFAULT_INPUTS, robotCost: 250_000, integrationMultiple: 5 },
      { ...DEFAULT_INPUTS, wageUsdPerHour: 10, cycleTimeSeconds: 20 },
    ];
    for (const inputs of extremes) {
      const out = computeEconomics(inputs);
      expect(Number.isFinite(out.costPerPickUsd)).toBe(true);
      expect(out.paybackMonths === null || Number.isFinite(out.paybackMonths)).toBe(true);
      expect(out.netPicksPerHour).toBeGreaterThan(0);
    }
  });

  it('sanitizes out-of-range inputs by clamping', () => {
    const cleaned = sanitizeInputs({
      ...DEFAULT_INPUTS,
      successRatePercent: 105,
      jamClearSeconds: -50,
    });
    expect(cleaned.successRatePercent).toBe(INPUT_RANGES.successRatePercent.max);
    expect(cleaned.jamClearSeconds).toBe(INPUT_RANGES.jamClearSeconds.min);
  });

  it('cost per pick amortizes over the stated life', () => {
    const out = computeEconomics(DEFAULT_INPUTS);
    expect(out.costPerPickUsd).toBeCloseTo(
      out.totalCellCost / (out.monthlyPicks * AMORTIZATION_MONTHS),
      10,
    );
  });

  it('payback verdict respects the target horizon', () => {
    expect(paysBackWithinTarget(null)).toBe(false);
    expect(paysBackWithinTarget(PAYBACK_TARGET_MONTHS)).toBe(true);
    expect(paysBackWithinTarget(PAYBACK_TARGET_MONTHS + 0.1)).toBe(false);
  });
});
