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
  CONTACT,
  CONTACT_Z,
  EXTRA_LOAD_N,
  GLASS,
  GRIP_HOLD_N,
  GRIP_REGRIP_N,
  MU,
  PAD,
  SLIDE_MARK,
  SLIDE_MM,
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
    // The one note in the drawing is the distance the glass slid.
    expect([...stage.querySelectorAll('text')].map((node) => node.textContent)).toEqual(['3.1 mm']);
    for (const part of ['glass', 'glass-start', 'slide', 'far-finger', 'near-finger', 'far-pad', 'near-pad', 'plunger', 'slip-dial', 'grip-dial', 'camera-sight']) {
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

  it('puts the touch cells on the two faces that press on the glass, where the reader can see them', () => {
    const glassRadius = GLASS.r0 + ((GLASS.r1 - GLASS.r0) * (CONTACT_Z - GLASS.z0)) / GLASS.h;
    for (const [side, face] of [[-1, CONTACT.far], [1, CONTACT.near]] as const) {
      expect(face.cells).toHaveLength(12);
      for (const [x, y, z] of face.cells) {
        // On the pad's inner face, which touches the glass, and clear of the pad's front, top and bottom.
        expect(x).toBeCloseTo(side * glassRadius, 9);
        expect(Math.abs(y)).toBeLessThan(PAD.w / 2 - 2);
        expect(Math.abs(z - CONTACT_Z)).toBeLessThan(PAD.h / 2 - 2);
      }
    }
    const { container } = render(<TactileSlip />);
    const stage = container.querySelector('[data-motion-stage] svg')!;
    const part = (name: string) => stage.querySelector(`[data-scene-part="${name}"]`)!;
    const mark = (name: string) => stage.querySelector(`[data-scene-mark="${name}"]`)!;
    expect(mark('left-touch').getAttribute('d')).toBe(CONTACT.far.dots);
    expect(mark('right-touch').getAttribute('d')).toBe(CONTACT.near.dots);
    // Nothing opaque lies over them: the glass and the near pad are see-through, and the cells are drawn after both.
    for (const name of ['glass', 'near-pad']) {
      const fills = [...part(name).querySelectorAll('.iso-solid .iso-fill, [opacity] > .iso-fill')];
      expect(fills.length).toBeGreaterThan(0);
      for (const fill of fills) expect(Number(fill.closest('[opacity]')!.getAttribute('opacity'))).toBeLessThan(0.5);
    }
    const follows = (first: Element, second: Element) =>
      Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(follows(part('glass'), mark('left-touch'))).toBe(true);
    expect(follows(part('near-pad'), mark('right-touch'))).toBe(true);
    // The near pad hangs on the inner side of its finger, so the finger is drawn over it.
    expect(follows(part('near-pad'), part('near-finger'))).toBe(true);
  });

  it('leaves the glass where it started and gives the slide to scale', () => {
    const { container } = render(<TactileSlip />);
    const stage = container.querySelector('[data-motion-stage] svg')!;
    const rest = tactileSlipFrame(posterTime(SPANS)).slipMm;
    expect(SLIDE_MM).toBeCloseTo(rest, 9);
    const start = stage.querySelector('[data-scene-part="glass-start"]')!;
    expect(start.getAttribute('transform')).toBeNull();
    expect(start.getAttribute('opacity')).toBe('1');
    expect(start.querySelector('path')!.hasAttribute('data-dashed')).toBe(true);
    // The arrow runs from the old height to the new one, exactly as far as the glass moves in the drawing.
    const heights = (d: string) => [...d.matchAll(/[ML]\S+ ([\d.]+)/g)].map((match) => Number(match[1]));
    const [from, to] = [SLIDE_MARK.start, SLIDE_MARK.end].map((d) => heights(d)[0]);
    expect(heights(SLIDE_MARK.arrow)).toEqual([from, from, to]);
    const drop = Number(glassShift(rest).match(/translate\(\S+ (\S+)\)/)![1]);
    expect(drop).toBeGreaterThan(5);
    // Path points are rounded to a tenth.
    expect(Math.abs(to - from - drop)).toBeLessThanOrEqual(0.1);
    const slide = stage.querySelector('[data-scene-part="slide"]')!;
    expect(slide.getAttribute('opacity')).toBe('1');
    const distance = `${rest.toFixed(1)} mm`;
    expect(slide.querySelector('text')).toHaveTextContent(distance);
    expect(TACTILE_SLIP_SCENE.beats[3].caption).toContain(distance);
    expect(screen.getByTestId('motion-readout')).toHaveTextContent(distance);
  });

  it('server-renders the same poster it hydrates, with only the distance as text in the stage', () => {
    expect(posterTime(SPANS)).toBe(SPANS[3].end);
    const html = renderToString(<TactileSlip />);
    expect(html).toContain('data-motion-scene="tactile-slip"');
    expect(html).toContain('data-scene-mark="held-object"');
    expect(html).toContain('data-scene-mark="left-touch"');
    expect(html.match(/<text[^>]*>[^<]*<\/text>/g)!.map((node) => node.replace(/<[^>]*>/g, ''))).toEqual(['3.1 mm']);
  });

  it('gives the flagship a stable anchor that clears the sticky header', () => {
    const html = renderToString(<TactileSlip />);
    const root = html.match(/<div[^>]*data-motion-scene="tactile-slip"[^>]*>/)?.[0] ?? '';
    expect(root).toContain('id="tactile-slip"');
    expect(root).toContain('scroll-mt-16');
    expect([...html.matchAll(/\bid="tactile-slip"/g)]).toHaveLength(1);
  });
});
