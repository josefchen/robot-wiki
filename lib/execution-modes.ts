/**
 * Deterministic hand-off teaching model inspired by RTC's qualitative
 * motivation, not its diffusion/flow inpainting implementation or a robot
 * measurement. Arbitrary velocity units, a 20 ms tick, a sine-shaped old
 * plan, delay/200 offset, four-tick synchronous ramps and five-tick linear
 * blending are internal assumptions. JERK_LIMIT is a per-tick delta-v
 * discontinuity proxy, not physical jerk (change in acceleration/time).
 * See the registered real-time-chunking-2025 primary paper for the method.
 */

export const TICK_MS = 20;
export const TRACE_TICKS = 30;
export const HANDOFF_TICK = 8;
export const MIN_DELAY_MS = 0;
export const MAX_DELAY_MS = 200;

/**
 * Stated discontinuity threshold: the per-tick commanded-velocity step the
 * comparison treats as a hard jerk event. Illustrative, labeled in the UI.
 */
export const JERK_LIMIT = 0.3;

/** Teaching blend width; linear interpolation, not RTC attention/inpainting. */
const RTC_BLEND_TICKS = 5;
/** Ticks the synchronous mode takes to decelerate to rest and back. */
const SYNC_RAMP_TICKS = 4;

export type ExecutionMode = 'synchronous' | 'naive' | 'rtc';
export type TracePoint = { tick: number; v: number };

export function clampDelay(delayMs: number): number {
  if (Number.isNaN(delayMs)) return MIN_DELAY_MS;
  return Math.min(MAX_DELAY_MS, Math.max(MIN_DELAY_MS, delayMs));
}

/** The in-flight chunk's commanded velocity profile (smooth cruise). */
export function oldPlanVelocity(tick: number): number {
  return 0.6 + 0.25 * Math.sin(tick / 5);
}

/**
 * How far the freshly inferred chunk disagrees with the in-flight one.
 * Disagreement grows with staleness: at zero delay the new chunk agrees
 * with the old; at +200 ms the world has moved and the plans diverge by a
 * full unit of commanded velocity. Linear model, illustrative.
 */
export function modeShift(delayMs: number): number {
  return clampDelay(delayMs) / MAX_DELAY_MS;
}

/** The freshly inferred chunk's commanded velocity profile. */
export function newPlanVelocity(tick: number, delayMs: number): number {
  return oldPlanVelocity(tick) + modeShift(delayMs);
}

/** Ticks the robot sits still in synchronous mode waiting for inference. */
export function pauseTicks(delayMs: number): number {
  return Math.ceil(clampDelay(delayMs) / TICK_MS);
}

/** First control tick at which the reply to the request at HANDOFF_TICK is usable. */
export function replyTick(delayMs: number): number {
  return HANDOFF_TICK + pauseTicks(delayMs);
}

/** All three strategies request a new plan and receive the result on the same clock. */
export function executedTrace(mode: ExecutionMode, delayMs: number): TracePoint[] {
  const delay = clampDelay(delayMs);
  const arrival = replyTick(delay);
  const shift = modeShift(delay);
  return Array.from({ length: TRACE_TICKS }, (_, tick) => {
    const old = oldPlanVelocity(tick);
    let v = old;
    if (mode === 'synchronous' && delay > 0) {
      // This trolley plans to stop at the request, then restarts from rest.
      if (tick >= HANDOFF_TICK - SYNC_RAMP_TICKS && tick < HANDOFF_TICK) {
        v = old * (HANDOFF_TICK - tick) / (SYNC_RAMP_TICKS + 1);
      } else if (tick >= HANDOFF_TICK && tick < arrival) {
        v = 0;
      } else if (tick >= arrival) {
        const restart = Math.min(1, (tick - arrival + 1) / (SYNC_RAMP_TICKS + 1));
        v = newPlanVelocity(tick, delay) * restart;
      }
    } else if (tick >= arrival) {
      const share = mode === 'rtc' ? Math.min(1, (tick - arrival + 1) / RTC_BLEND_TICKS) : 1;
      v = old + shift * share;
    }
    return { tick, v };
  });
}

/** The largest per-tick commanded-velocity step in a trace. */
export function peakDeltaV(trace: TracePoint[]): number {
  let peak = 0;
  for (let i = 1; i < trace.length; i += 1) {
    peak = Math.max(peak, Math.abs(trace[i].v - trace[i - 1].v));
  }
  return peak;
}

/** True when a mode's executed trace stays within the jerk limit. */
export function passesJerkLimit(mode: ExecutionMode, delayMs: number): boolean {
  return peakDeltaV(executedTrace(mode, delayMs)) <= JERK_LIMIT;
}

/** Describe the same sample numbers the table and gauges show. */
export function describeExecution(delayMs: number): string {
  const wait = pauseTicks(delayMs) * TICK_MS;
  const direct = peakDeltaV(executedTrace('naive', delayMs)).toFixed(2);
  const blend = peakDeltaV(executedTrace('rtc', delayMs)).toFixed(2);
  return `The model requests a plan at tick ${HANDOFF_TICK}. With ${delayMs} ms of delay, the first usable reply is at tick ${replyTick(delayMs)}. ` +
    `The waiting trolley spends ${wait} ms at rest. The largest velocity change in one tick is ${direct} for a direct switch and ${blend} for a five-tick blend. ` +
    'The gauge uses model units. Its pointer keeps the largest change.';
}
