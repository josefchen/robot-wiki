import { describe, expect, it } from 'vitest';
import { getCitation } from '@/data/citations';
import {
  DEXTEROUS_HANDS,
  TRAINING_BET_LABEL,
  defaultDirectionFor,
  sortHands,
} from '@/lib/dexterous-hands';

const byId = new Map(DEXTEROUS_HANDS.map((hand) => [hand.id, hand]));

describe('dexterous-hands data', () => {
  it('carries the seven hand configurations the module compares', () => {
    expect(DEXTEROUS_HANDS).toHaveLength(7);
    for (const id of [
      'tesla-optimus-gen3',
      'figure-02-03',
      'sanctuary-phoenix',
      'shadow-dexterous',
      'unitree-h2',
      'orca-v21-base',
      'orca-v21-touch',
    ]) {
      expect(byId.has(id), `missing ${id}`).toBe(true);
    }
  });

  it('matches the documented spec figures', () => {
    // Tesla Optimus Gen 3: 22 DoF, tendon-driven from the forearm.
    const tesla = byId.get('tesla-optimus-gen3');
    expect(tesla?.activeMotions).toBeNull();
    expect(tesla?.dofDisplay).toBe('22 proposed');
    expect(tesla?.actuation.toLowerCase()).toContain('tendon');

    // Figure: 16 DoF on the Figure 02 hand; 3 g fingertip threshold on
    // Figure 03, which is 3 gf = 29.4 mN.
    const figure = byId.get('figure-02-03');
    expect(figure?.activeMotions).toBeNull();
    expect(figure?.dofDisplay).toBe('16 on Figure 02');
    expect(figure?.tactileSort).toBeCloseTo(29.4, 1);
    expect(figure?.tactileDisplay).toContain('29 mN on Figure 03');
    expect(figure?.tactileSourceId).toBe('figure-03-2025');

    // Sanctuary Phoenix: hydraulic, 21 DoF, ~5 mN tactile threshold.
    const sanctuary = byId.get('sanctuary-phoenix');
    expect(sanctuary?.activeMotions).toBeNull();
    expect(sanctuary?.dofDisplay).toContain('21 on Phoenix (2024)');
    expect(sanctuary?.actuation.toLowerCase()).toContain('hydraulic');
    expect(sanctuary?.tactileSort).toBe(5);

    // Shadow Dexterous Hand: 20 actuated DoF, EUR 110,000 in 2022, and
    // tactile fingertips sensitive from about 0.2 N (200 mN).
    const shadow = byId.get('shadow-dexterous');
    expect(shadow?.activeMotions).toBe(20);
    expect(shadow?.dofDisplay).toBe('20 active, 24 joints');
    expect(shadow?.costSort).toBe(110000);
    expect(shadow?.costDisplay).toContain('110,000');
    expect(shadow?.tactileSort).toBe(200);
    expect(shadow?.tactileDisplay).toContain('0.2 N');
    expect(shadow?.tactileSourceId).toBe('shadow-sensors-2026');

    // Unitree H2: the whole robot lists at $29,900.
    const unitree = byId.get('unitree-h2');
    expect(unitree?.activeMotions).toBe(16);
    expect(unitree?.dofDisplay).toBe('16 active, 20 total');
    expect(unitree?.costSort).toBe(29900);
    expect(unitree?.costDisplay).toContain('29,900');
  });

  it('never fabricates an unknown: undisclosed specs are null', () => {
    // Tesla publishes no tactile threshold or hand price for the V3 hand.
    expect(byId.get('tesla-optimus-gen3')?.tactileSort).toBeNull();
    expect(byId.get('tesla-optimus-gen3')?.tactileDisplay).toBeNull();
    expect(byId.get('tesla-optimus-gen3')?.costSort).toBeNull();
    // Neither Sanctuary nor Unitree publishes a hand price.
    expect(byId.get('sanctuary-phoenix')?.costSort).toBeNull();
    expect(byId.get('unitree-h2')?.tactileSort).toBeNull();
  });

  it('gives every row sources that resolve in the citation registry', () => {
    for (const hand of DEXTEROUS_HANDS) {
      const ids = [hand.sourceId, hand.secondarySourceId, hand.tactileSourceId].filter(
        (id): id is string => Boolean(id),
      );
      expect(ids.length).toBeGreaterThan(0);
      for (const id of ids) {
        const citation = getCitation(id);
        expect(citation, `row ${hand.id} cites ${id}`).toBeDefined();
        expect(citation?.url.startsWith('https://')).toBe(true);
      }
    }
  });

  it('gives every row an as-of date, a bet label, and a trade-off line', () => {
    for (const hand of DEXTEROUS_HANDS) {
      expect(hand.asOf, `${hand.id} asOf`).toMatch(/^[A-Z][a-z]{2} \d{4}$/);
      expect(
        TRAINING_BET_LABEL[hand.bet].length,
        `${hand.id} bet label`,
      ).toBeGreaterThan(0);
      expect(hand.tradeoff.length, `${hand.id} tradeoff`).toBeGreaterThan(0);
    }
  });
});

describe('sortHands', () => {
  it('ranks only explicit active counts, in either direction', () => {
    for (const direction of ['asc', 'desc'] as const) {
      const rows = sortHands(DEXTEROUS_HANDS, 'dof', direction);
      expect(rows.slice(0, 4).map((hand) => hand.activeMotions)).toEqual(
        direction === 'asc' ? [16, 17, 17, 20] : [20, 17, 17, 16],
      );
      expect(rows.slice(4).map((hand) => hand.id)).toEqual([
        'tesla-optimus-gen3', 'figure-02-03', 'sanctuary-phoenix',
      ]);
    }
  });

  it('sorts by tactile threshold, most sensitive first, unknowns last', () => {
    const rows = sortHands(DEXTEROUS_HANDS, 'tactile', 'asc');
    expect(rows[0]?.id).toBe('sanctuary-phoenix');
    expect(rows[1]?.id).toBe('figure-02-03');
    expect(rows[2]?.id).toBe('orca-v21-touch');
    expect(rows[3]?.id).toBe('shadow-dexterous');
    expect(rows.slice(4).every((h) => h.tactileSort === null)).toBe(true);
  });

  it('keeps unknowns last in the descending direction too', () => {
    const rows = sortHands(DEXTEROUS_HANDS, 'tactile', 'desc');
    expect(rows[0]?.id).toBe('shadow-dexterous');
    expect(rows[1]?.id).toBe('orca-v21-touch');
    expect(rows[2]?.id).toBe('figure-02-03');
    expect(rows[3]?.id).toBe('sanctuary-phoenix');
    expect(rows.slice(4).every((h) => h.tactileSort === null)).toBe(true);
  });

  it('sorts by cost, cheapest first, unknowns last', () => {
    const rows = sortHands(DEXTEROUS_HANDS, 'cost', 'asc');
    expect(rows.slice(0, 4).map((hand) => hand.id)).toEqual([
      'orca-v21-base', 'orca-v21-touch', 'unitree-h2', 'shadow-dexterous',
    ]);
    expect(rows.slice(4).every((h) => h.costSort === null)).toBe(true);
  });

  it('does not mutate the input array', () => {
    const before = DEXTEROUS_HANDS.map((h) => h.id);
    sortHands(DEXTEROUS_HANDS, 'dof', 'asc');
    expect(DEXTEROUS_HANDS.map((h) => h.id)).toEqual(before);
  });
});

describe('defaultDirectionFor', () => {
  it('opens DoF descending and the spec thresholds ascending', () => {
    expect(defaultDirectionFor('dof')).toBe('desc');
    expect(defaultDirectionFor('tactile')).toBe('asc');
    expect(defaultDirectionFor('cost')).toBe('asc');
  });
});
