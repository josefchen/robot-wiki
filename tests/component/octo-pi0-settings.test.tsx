import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { METHODS } from '@/data/methods';
import { PolicyChunkingTable } from '@/components/mdx/policy-chunking-table';
import { ComparisonMatrix } from '@/components/interactive/comparison-matrix';
import { renderWithCitations } from '../helpers/widget-citations';

const render = renderWithCitations('ComparisonMatrix');

describe('Octo v2 and pi0 v4 reported settings', () => {
  it('keeps Octo ALOHA prediction and execution separate and conditional', () => {
    const row = METHODS.find(m => m.id === 'octo')!;
    expect(row.actionHorizon).toMatchObject({ planned: 64, executed: 12 });
    expect(row.actionHorizon.note).toContain('ALOHA finetuning');
    expect(row.controlFrequencyHz).toBeNull();
    expect(row.controlFrequencyNote).toContain('15 Hz');
    expect(row.controlFrequencyNote).toContain('10 Hz');
    expect(row.controlFrequencyNote).toContain('5 Hz');
  });
  it('names pi0 UR5e/Franka reference settings rather than a universal 50 Hz', () => {
    const row = METHODS.find(m => m.id === 'pi0')!;
    expect(row.actionHorizon).toMatchObject({ planned: 50, executed: 16 });
    expect(row.actionHorizon.note).toContain('UR5e/Franka');
    expect(row.actionHorizon.note).toContain('25');
    expect(row.controlFrequencyHz).toBe(20);
    expect(row.controlFrequencyNote).toContain('UR5e/Franka');
    expect(row.controlFrequencyNote).toContain('50 Hz');
    expect(row.actionRepresentation).toBe('flow');
  });
  it('renders conditional settings and P4 without mixed-meaning n/a', () => {
    render(<PolicyChunkingTable />);
    const octo = screen.getByRole('row', { name: /^Octo / });
    expect(octo).toHaveTextContent('64');
    expect(octo).toHaveTextContent('12');
    expect(octo).toHaveTextContent('ALOHA pen uncapping');
    expect(octo).toHaveTextContent('not disclosed');
    const pi0 = screen.getByRole('row', { name: /^π0 · UR5e and Franka/ });
    expect(within(pi0).getAllByRole('cell').slice(2).map(cell => cell.textContent)).toEqual(['50', '16', '20']);
    const other = screen.getByRole('row', { name: /^π0 · other robots/ });
    expect(within(other).getAllByRole('cell').slice(2).map(cell => cell.textContent)).toEqual(['50', '25', '50']);
    expect(within(screen.getByRole('table')).queryByText('n/a')).not.toBeInTheDocument();
  });
  it('carries settings qualifications into the shared model table', () => {
    render(<ComparisonMatrix />);
    expect(screen.getByRole('row', { name: /^Octo / })).toHaveTextContent('ALOHA finetuning');
    expect(screen.getByRole('row', { name: /^π0 2024/ })).toHaveTextContent('UR5e/Franka');
  });
});
