import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { METHODS } from '@/data/methods';
import { methodSchema } from '@/data/schemas/method';
import { DEFAULT_FILTERS, filterMethods } from '@/lib/methods';
import { PolicyChunkingTable } from '@/components/mdx/policy-chunking-table';
import { ComparisonMatrix } from '@/components/interactive/comparison-matrix';
import { renderWithCitations } from '../helpers/widget-citations';

const render = renderWithCitations('ComparisonMatrix');

describe('ACT five source-scoped records', () => {
  it('accepts explicit unknown weight availability without converting it to false', () => {
    const rt2 = METHODS.find(m => m.id === 'rt-2')!;
    expect(methodSchema.safeParse({ ...rt2, openWeights: null, weightsNote: 'Paper releases code; pretrained weights not disclosed in this source.' }).success).toBe(true);
    expect(methodSchema.safeParse({ ...METHODS.find(m => m.id === 'rt-1'), openWeights: null }).success).toBe(false);
    expect(METHODS.find(m => m.id === 'rt-2')?.openWeights).toBeNull();
    expect(METHODS.find(m => m.id === 'helix-02')?.openWeights).toBeNull();
  });
  it('excludes unknown availability from both known-state filters', () => {
    const rows = [{ ...METHODS[0], openWeights: null }];
    expect(filterMethods(rows, { ...DEFAULT_FILTERS, weights: 'open' })).toEqual([]);
    expect(filterMethods(rows, { ...DEFAULT_FILTERS, weights: 'closed' })).toEqual([]);
    expect(filterMethods(rows, { ...DEFAULT_FILTERS, weights: 'undisclosed' })).toEqual(rows);
  });
  it('does not turn pi05 prediction length into executed count', () => {
    const pi05 = METHODS.find(m => m.id === 'pi05')!;
    expect(pi05.actionHorizon).toMatchObject({ planned: 50, executed: null });
    expect(pi05.actionHorizon.note).toContain('H=49');
    expect(pi05.controlFrequencyNote).toContain('mobile');
    expect(pi05.sources).toContain('openpi-repo-2024');
  });
  it('keeps timing on the execution table and weight evidence in the linked matrix', () => {
    const view = render(<PolicyChunkingTable />);
    const rt1 = screen.getByRole('row', { name: /^RT-1 / });
    expect(within(rt1).getByRole('link')).toHaveAttribute('href', '/manipulation/comparison-matrix/#method-rt-1');
    expect(screen.getByRole('row', { name: /^π0\.5 / })).toHaveTextContent('mobile');
    expect(screen.getByRole('row', { name: /^GR00T N1\.7 / })).toHaveTextContent('not disclosed');
    expect(screen.getByRole('row', { name: /^Helix / })).toHaveTextContent('1,000 Hz');
    expect(within(screen.getByRole('table')).queryByText('n/a')).toBeNull();
    view.unmount();
    render(<ComparisonMatrix />);
    expect(screen.getByRole('row', { name: /^RT-1 / })).toHaveTextContent('three TensorFlow policies');
    expect(screen.getByRole('row', { name: /^π0.5 / })).toHaveTextContent('50 / n.d.');
    expect(screen.getByRole('row', { name: /^Helix / })).toHaveTextContent('announcement');
  });
  it('provides a separate unknown-availability filter', async () => {
    const user = userEvent.setup();
    render(<ComparisonMatrix />);
    await user.click(within(screen.getByRole('group', { name: 'Filter by weights' })).getByRole('button', { name: 'Not disclosed' }));
    const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1);
    const unknown = METHODS.filter(method => method.openWeights === null);
    expect(unknown.length).toBeGreaterThan(4);
    expect(rows).toHaveLength(unknown.length);
    expect(new Set(rows.map(row => within(row).getAllByRole('cell')[0].textContent)))
      .toEqual(new Set(unknown.map(method => method.name)));
    for (const name of ['RT-2', 'π0.6', 'π0.7', 'Helix 02']) {
      expect(unknown.some(method => method.name === name)).toBe(true);
    }
  });
});
