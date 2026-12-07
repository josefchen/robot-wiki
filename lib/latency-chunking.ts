/** Two paths around a post in the averaging plotter. Distances are model coordinates. */
export const MODE_VALUE = 0.8;
export const VALID_ACTION_FLOOR = 0.55;
export const TRACE_TICKS = 24;
export const HANDOFF_TICK = 8;
export const DEFAULT_LEFT_PERCENT = 50;

export type TracePoint = { tick: number; action: number };

export function mixedPosition(leftPercent: number): number {
  const left = leftPercent / 100;
  return left * MODE_VALUE + (1 - left) * -MODE_VALUE;
}

export function pathOutcome(position: number): string {
  if (Math.abs(position) < VALID_ACTION_FLOOR) return 'hits the post';
  return position > 0 ? 'passes to the left' : 'passes to the right';
}

/** The pen starts on the left and moves to the selected mix before reaching the post. */
export function mixedTrace(leftPercent: number): TracePoint[] {
  const target = mixedPosition(leftPercent);
  return Array.from({ length: TRACE_TICKS }, (_, tick) => {
    const progress = Math.min(1, Math.max(0, (tick - HANDOFF_TICK + 1) / 3));
    return { tick, action: MODE_VALUE + (target - MODE_VALUE) * progress };
  });
}

export function describeMix(leftPercent: number): string {
  const position = mixedPosition(leftPercent);
  return `The left path crosses at +0.80 and the right at −0.80 in this model. ` +
    `The left path has ${leftPercent}% of the weight. The mixed position is ${position.toFixed(2)}. ` +
    `The pen ${pathOutcome(position)}. Both original paths clear the post.`;
}
