import { describe, expect, it } from 'vitest';
import { pinchBalance } from '../../lib/pinch-lift';

const degrees = Math.PI / 180;

describe('the loaded two-finger lift', () => {
  it('can slip with the line inside both cones', () => {
    const grip = pinchBalance(12 * degrees, 5, 0.3);
    expect(grip.lineAngle).toBeLessThan(grip.coneAngle);
    expect(grip.leftN).toBeCloseTo(2.32, 2);
    expect(grip.rightN).toBeCloseTo(-0.32, 2);
    expect(grip.limitN).toBe(1.5);
    expect(grip.outcome).toBe('Slips');
    const mirror = pinchBalance(-12 * degrees, 5, 0.3);
    expect(mirror.leftN).toBe(grip.rightN);
    expect(mirror.rightN).toBe(grip.leftN);
    expect(mirror.outcome).toBe(grip.outcome);
  });

  it('distinguishes spare friction, incipient slip and insufficient squeeze', () => {
    expect(pinchBalance(0, 5, 0.3).outcome).toBe('Holds');
    expect(pinchBalance(0, 3, 0.3).outcome).toBe('Slips');
    expect(pinchBalance(0, 10, 0.1).outcome).toBe('At limit');
    expect(pinchBalance(0, 0, 1).outcome).toBe('Slips');
  });

  it('changing the surface or the tilt can change which lift is feasible', () => {
    expect(pinchBalance(25 * degrees, 5, 1).outcome).toBe('Holds');
    expect(pinchBalance(25 * degrees, 5, 0.3).outcome).toBe('Slips');
    expect(pinchBalance(40 * degrees, 10, 1).outcome).toBe('Slips');
  });
});
