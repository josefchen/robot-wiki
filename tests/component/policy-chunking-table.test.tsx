import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { PolicyChunkingTable } from '@/components/mdx/policy-chunking-table';

function bodyRows(): HTMLElement[] {
  const table = screen.getByRole('table');
  return within(table).getAllByRole('row').slice(1); // skip the header row
}

describe('PolicyChunkingTable', () => {
  it('renders the policy rows with a visible caption', () => {
    render(<PolicyChunkingTable />);
    expect(
      screen.getByRole('table', { name: /steps used before the next policy call/i }),
    ).toBeInTheDocument();
    const rows = bodyRows();
    expect(rows.length).toBeGreaterThanOrEqual(7);
    expect(screen.getByRole('cell', { name: /ACT · ALOHA/ })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: /Diffusion Policy · simulated Push-T/ })).toBeInTheDocument();
  });

  it('marks undisclosed values instead of guessing them', () => {
    render(<PolicyChunkingTable />);
    // Helix 02 does not disclose its action horizon; the cell must not
    // invent a number.
    const helixRow = bodyRows().find((row) =>
      within(row).queryByText(/Helix/),
    );
    expect(helixRow).toBeDefined();
    expect(within(helixRow as HTMLElement).getAllByText('not disclosed').length)
      .toBeGreaterThan(0);
  });

  it('keeps physical and simulated target counts visible beside the controller rate', () => {
    render(<PolicyChunkingTable />);
    const cells = (name: RegExp) => within(screen.getByRole('row', { name })).getAllByRole('cell');
    const sim = cells(/Diffusion Policy · simulated Push-T/i);
    const arm = cells(/Diffusion Policy · physical UR5/i);
    expect(sim.slice(2).map(cell => cell.textContent)).toEqual(['16', '8', '10']);
    expect(arm[3].querySelector('[data-numeral-run]')).toHaveTextContent('6');
    expect(arm[4]).toHaveTextContent('125 commands per second');
    expect(arm[4].querySelector('.block')).toHaveClass('font-sans');
  });

  it('links settings to the source and checkpoint record instead of repeating its weights column', () => {
    render(<PolicyChunkingTable />);
    const table = within(screen.getByRole('table'));
    expect(table.getByRole('link', { name: /ACT · LeRobot/ })).toHaveAttribute('href', '/manipulation/comparison-matrix/#method-act');
    expect(table.queryByRole('columnheader', { name: /weights/i })).toBeNull();
  });

  it('sorts by year in both directions with aria-sort', async () => {
    const user = userEvent.setup();
    render(<PolicyChunkingTable />);
    const yearHeader = screen.getByRole('button', { name: /sort by year/i });
    const years = () =>
      bodyRows().map((row) =>
        Number(within(row).getAllByRole('cell')[1].textContent),
      );

    // The table ships sorted by year ascending.
    let headerCell = screen.getByRole('columnheader', { name: /year/i });
    expect(headerCell).toHaveAttribute('aria-sort', 'ascending');
    expect(years()).toEqual([...years()].sort((a, b) => a - b));

    await user.click(yearHeader);
    headerCell = screen.getByRole('columnheader', { name: /year/i });
    expect(headerCell).toHaveAttribute('aria-sort', 'descending');
    expect(years()).toEqual([...years()].sort((a, b) => b - a));

    await user.click(yearHeader);
    headerCell = screen.getByRole('columnheader', { name: /year/i });
    expect(headerCell).toHaveAttribute('aria-sort', 'ascending');
    expect(years()).toEqual([...years()].sort((a, b) => a - b));
  });
});
