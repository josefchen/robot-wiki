import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  TACTILE_SLIP_SCENE,
  TactileSlip,
  tactileSlipFrame,
} from '@/components/motion/scenes/tactile-slip';
import { beatSpans, posterTime } from '@/components/motion/timeline';
import {
  BALANCE_GRIP_N,
  EXTRA_LOAD_N,
  GRIP_HOLD_N,
  GRIP_REGRIP_N,
  MU,
  glassShift,
  gripHolds,
  holdingN,
  slipDialDegrees,
  weightN,
} from '@/components/iso/figures/slip-test-stand';
import { expectedSceneRole } from '@/lib/motion-scene-roles';

const SPANS = beatSpans(TACTILE_SLIP_SCENE.beats);

describe('the slip test stand model', () => {
  it('holds the glass by friction at 4 newtons a pad, slips under the extra load, and holds again at 6', () => {
    const load = weightN() + EXTRA_LOAD_N;
    expect(holdingN(GRIP_HOLD_N)).toBeCloseTo(2 * MU * GRIP_HOLD_N, 9);
    expect(gripHolds(GRIP_HOLD_N, weightN())).toBe(true);
    expect(gripHolds(GRIP_HOLD_N, load)).toBe(false);
    expect(gripHolds(GRIP_REGRIP_N, load)).toBe(true);
    // The least grip that holds the load sits between the two settings.
    expect(BALANCE_GRIP_N).toBeCloseTo(4.67875, 6);
    expect(gripHolds(BALANCE_GRIP_N, load)).toBe(true);
    expect(gripHolds(BALANCE_GRIP_N - 1e-6, load)).toBe(false);
  });

  it('maintains downward speed at force balance and brakes before staying at rest', () => {
    expect(tactileSlipFrame(SPANS[0].end).slipMm).toBe(0);
    const moving = tactileSlipFrame(SPANS[1].end);
    expect(moving.speedMmPerSecond).toBeCloseTo(45.25, 6);
    expect(moving.slipMm).toBeCloseTo(0.565625, 6);
    const balanced = tactileSlipFrame(SPANS[2].end);
    expect(holdingN(balanced.grip)).toBeCloseTo(weightN() + EXTRA_LOAD_N, 9);
    expect(balanced.speedMmPerSecond).toBe(moving.speedMmPerSecond);
    expect(balanced.slipMm).toBeCloseTo(2.828125, 6);
    const braking = tactileSlipFrame(SPANS[3].start + SPANS[3].duration / 4);
    expect(braking.grip).toBe(GRIP_REGRIP_N);
    expect(braking.speedMmPerSecond).toBeCloseTo(balanced.speedMmPerSecond / 2, 6);
    expect(braking.slipMm).toBeGreaterThan(balanced.slipMm);
    const rest = tactileSlipFrame(SPANS[3].start + SPANS[3].duration / 2);
    expect(rest.sliding).toBe(false);
    expect(rest.speedMmPerSecond).toBe(0);
    expect(rest.slipMm).toBeCloseTo(3.119, 3);
    expect(tactileSlipFrame(posterTime(SPANS)).slipMm).toBe(rest.slipMm);
    let last = 0;
    for (let t = 0; t <= posterTime(SPANS); t += 25) {
      const mm = tactileSlipFrame(t).slipMm;
      expect(mm).toBeGreaterThanOrEqual(last);
      last = mm;
    }
    expect(tactileSlipFrame(posterTime(SPANS)).grip).toBe(GRIP_REGRIP_N);
  });

  it('keeps the beat frame the motion inventory reads', () => {
    expect(tactileSlipFrame(SPANS[0].end).slip).toBe(0);
    expect(tactileSlipFrame(SPANS[1].end).slip).toBeGreaterThan(0);
    expect(tactileSlipFrame(SPANS[2].end).correction).toBeGreaterThan(0);
    const end = tactileSlipFrame(SPANS[3].end);
    expect(end.slip).toBe(1);
    expect(end.correction).toBe(1);
  });
});

describe('TactileSlip stage (the slip test stand)', () => {
  it('draws the resting glass and both dial needles at their final model values', () => {
    const { container } = render(<TactileSlip />);
    const stage = container.querySelector('[data-motion-stage] svg')!;
    expect(stage).not.toBeNull();
    // No words in the drawing.
    expect(stage.querySelectorAll('text')).toHaveLength(0);
    for (const part of ['glass', 'far-finger', 'near-finger', 'far-pad', 'near-pad', 'plunger', 'slip-dial', 'grip-dial', 'camera-sight']) {
      expect(stage.querySelectorAll(`[data-scene-part="${part}"]`)).toHaveLength(1);
    }
    // The marks keep their names and reviewed roles.
    const marks = [...stage.querySelectorAll('[data-scene-mark]')].map((node) => node.getAttribute('data-scene-mark'));
    expect(marks.sort()).toEqual(['held-object', 'left-touch', 'right-touch']);
    expect(expectedSceneRole('tactile-slip', 'held-object')).toBe('state');
    expect(expectedSceneRole('tactile-slip', 'left-touch')).toBe('measurement');
    expect(stage.querySelector('[data-scene-mark="held-object"]')!.getAttribute('stroke')).toBe('var(--role-state-stage)');
    for (const mark of ['left-touch', 'right-touch']) {
      const node = stage.querySelector(`[data-scene-mark="${mark}"]`)!;
      expect(node.getAttribute('fill')).toBe('var(--role-measurement-stage)');
      expect(node.getAttribute('opacity')).toBe('1');
    }
    const distance = tactileSlipFrame(posterTime(SPANS)).slipMm;
    expect(stage.querySelector('[data-scene-part="glass"]')!.getAttribute('transform')).toBe(glassShift(distance));
    const needles = [...stage.querySelectorAll('[data-scene-part$="-dial"] g[transform^="rotate"]')].map((node) => node.getAttribute('transform'));
    expect(needles).toContain(`rotate(${Number(slipDialDegrees(distance).toFixed(2))})`);
    expect(needles).toContain('rotate(67.5)');
    expect(screen.getByTestId('motion-readout')).toHaveTextContent('Stopped 3.1 mm lower · 6 N per pad');
    // One lit part on the poster: the two fingertip pads, as one set.
    const lit = [...stage.querySelectorAll('[data-tone="lit"]')];
    expect(lit).toHaveLength(2);
    for (const node of lit) expect(node.closest('[data-scene-part$="-pad"]')).not.toBeNull();
    expect(screen.getByTestId('motion-caption')).toHaveTextContent(TACTILE_SLIP_SCENE.beats[3].caption);
  });

  it('server-renders the same poster it hydrates, with no text in the stage', () => {
    expect(posterTime(SPANS)).toBe(SPANS[3].end);
    const html = renderToString(<TactileSlip />);
    expect(html).toContain('data-motion-scene="tactile-slip"');
    expect(html).toContain('data-scene-mark="held-object"');
    expect(html).toContain('data-scene-mark="left-touch"');
    expect(html).not.toContain('<text');
  });

  it('gives the flagship a stable anchor that clears the sticky header', () => {
    const html = renderToString(<TactileSlip />);
    const root = html.match(/<div[^>]*data-motion-scene="tactile-slip"[^>]*>/)?.[0] ?? '';
    expect(root).toContain('id="tactile-slip"');
    expect(root).toContain('scroll-mt-16');
    expect([...html.matchAll(/\bid="tactile-slip"/g)]).toHaveLength(1);
  });
});
