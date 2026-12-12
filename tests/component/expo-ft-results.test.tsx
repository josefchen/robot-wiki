import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ExpoFtResults } from '@/components/interactive/expo-ft-results';

describe('ExpoFtResults', () => {
  it('compares standard and extended training on the two physical tasks tested at both budgets', () => {
    render(<ExpoFtResults />);
    const stage = screen.getByRole('table', { name: 'Successes in 30 robot trials' });
    expect(stage).toHaveAccessibleDescription(/0 to 27 successes on cube picking and from 1 to 13 on pool shots/);
    expect(within(stage).getAllByRole('columnheader').map(node => node.textContent))
      .toEqual(['Training run', 'Cube Pick', 'Pool Shot']);
    const rows = within(stage).getAllByRole('row').slice(1);
    const expected = [[0, 1], [27, 13], [30, 30]];
    expect(rows.map(row => within(row).getByRole('rowheader').textContent)).toEqual(['HIL-SERL', 'HIL-SERL with more data', 'EXPO-FT']);
    for (const [i, row] of rows.entries()) {
      const cells = within(row).getAllByRole('cell');
      for (const [j, cell] of cells.entries()) {
        expect(Number(cell.textContent)).toBe(expected[i][j]);
        const mark = cell.querySelector<HTMLElement>('[data-chart-mark="bar"]')!;
        expect(parseFloat(mark.style.width)).toBeCloseTo(100 * expected[i][j] / 30);
        expect(mark).toHaveAttribute('aria-hidden', 'true');
      }
    }
  });

  it('preserves all six columns of the paper, including zero and the two unreported runs', () => {
    const { container } = render(<ExpoFtResults />);
    const fold = container.querySelector('details[data-figure-fold="method"]')!;
    const table = fold.querySelector('table')!;
    expect(fold.querySelector('details[data-chart-data]')).toHaveAttribute('open');
    expect([...table.tHead!.rows[0].cells].map(cell => cell.textContent)).toEqual([
      'Task', 'SFT on π0.5', 'HG-DAgger', 'DSRL', 'HIL-SERL', 'HIL-SERL with more data', 'EXPO-FT',
    ]);
    expect([...table.tBodies[0].rows].map(row => [...row.cells].map(cell => cell.textContent))).toEqual([
      ['Egg Flip', '16/30', '18/30', '15/30', '13/30', 'Unreported', '30/30'],
      ['Cube Pick', '22/30', '26/30', '24/30', '0/30', '27/30', '30/30'],
      ['Pool Shot', '23/30', '14/30', '25/30', '1/30', '13/30', '30/30'],
      ['Flower Insertion', '14/30', '24/30', '12/30', '8/30', 'Unreported', '30/30'],
    ]);
    expect(fold).toHaveTextContent('HG-DAgger copies human corrections');
    expect(screen.getByRole('link', { name: 'Dong and colleagues, physical trials in table 1' })).toHaveAttribute('href', 'https://arxiv.org/html/2605.25477v2#S5.T1');
  });
});
