import { describe, expect, it } from 'vitest';
import { LATENCY_REFERENCES } from '@/lib/control-loop';

describe('LATENCY_REFERENCES', () => {
  it('carries the sourced latency figures used on the page', () => {
    const byId = Object.fromEntries(LATENCY_REFERENCES.map((r) => [r.id, r]));
    expect(byId['pi0-thor'].ms).toBe(52.57);
    expect(byId['pi06-h100'].ms).toBe(63);
    expect(byId['rtc-static'].ms).toBe(108.76);
    expect(byId['rtc-mobile'].ms).toBe(138.98);
    expect(byId['pi07-tolerance'].ms).toBe(240);
  });

  it('every reference names its source citation id', () => {
    for (const ref of LATENCY_REFERENCES) {
      expect(ref.citationId.length).toBeGreaterThan(0);
    }
  });
});
