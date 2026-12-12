import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { comparisonCell } from '../helpers/comparison-cell';
import { ComparisonMatrix } from '@/components/interactive/comparison-matrix';
import { METHODS } from '@/data/methods';
import { renderWithCitations } from '../helpers/widget-citations';

const render = renderWithCitations('ComparisonMatrix');

function bodyRows(): HTMLElement[] {
  const table = screen.getByRole('table');
  return within(table).getAllByRole('row').slice(1); // skip the header row
}

function rowNamed(name: string | RegExp): HTMLElement | undefined {
  if (!screen.queryByRole('table')) return undefined;
  return bodyRows().find((row) => within(row).queryByText(name));
}

describe('ComparisonMatrix', () => {
  it('renders every method row across the eight axes', () => {
    render(<ComparisonMatrix />);
    expect(
      screen.getByRole('table', { name: /16 moves and uses eight before replanning/i }),
    ).toBeInTheDocument();
    expect(bodyRows()).toHaveLength(METHODS.length);
    expect(screen.getAllByRole('rowheader')).toHaveLength(METHODS.length);
    for (const header of [
      /action format/i,
      /actions per plan/i,
      /control hz/i,
      /backbone/i,
      /conditioning/i,
      /cross-embodiment/i,
      /hierarchy/i,
      /weights/i,
    ]) {
      expect(
        screen.getByRole('columnheader', { name: header }),
      ).toBeInTheDocument();
    }
  });

  it('marks undisclosed cells honestly in the Gemini, Helix, and Skild rows', () => {
    render(<ComparisonMatrix />);
    for (const name of [
      'Gemini Robotics 1.5',
      'Gemini Robotics 2',
      'Helix 02',
      'Skild S1',
    ]) {
      const row = rowNamed(name);
      expect(row, `missing row for ${name}`).toBeDefined();
      expect(
        within(row as HTMLElement).getAllByText('not disclosed').length,
        `${name} must show explicit not-disclosed markers`,
      ).toBeGreaterThan(0);
    }
    // GR1.5's robot-command rate stays unknown. Its source-scoped note
    // distinguishes the separate 5 Hz GR-ER success detector from VLA control.
    const gemini = rowNamed('Gemini Robotics 1.5') as HTMLElement;
    const frequency = comparisonCell(gemini, 'controlFrequencyHz');
    expect(within(frequency).getByText('not disclosed')).toBeInTheDocument();
    expect(frequency).toHaveTextContent('5 Hz success-detection evaluation concerns GR-ER, not the VLA control loop');
  });

  it('sorts a numeric column in both directions with aria-sort', async () => {
    const user = userEvent.setup();
    render(<ComparisonMatrix />);
    const yearButton = screen.getByRole('button', { name: /sort by year/i });

    // Ships sorted by year ascending.
    let headerCell = screen.getByRole('columnheader', { name: /year/i });
    expect(headerCell).toHaveAttribute('aria-sort', 'ascending');
    const years = () =>
      bodyRows().map((row) =>
        Number(comparisonCell(row, 'year').textContent),
      );
    expect(years()).toEqual([...years()].sort((a, b) => a - b));

    await user.click(yearButton);
    headerCell = screen.getByRole('columnheader', { name: /year/i });
    expect(headerCell).toHaveAttribute('aria-sort', 'descending');
    expect(years()).toEqual([...years()].sort((a, b) => b - a));
  });

  it('sorts not-disclosed frequency cells last in both directions', async () => {
    const user = userEvent.setup();
    render(<ComparisonMatrix />);
    const hzButton = screen.getByRole('button', {
      name: /sort by control hz/i,
    });

    const frequencies = () =>
      bodyRows().map(
        (row) => comparisonCell(row, 'controlFrequencyHz').textContent ?? '',
      );
    const disclosedValues = () =>
      frequencies()
        .filter((text) => text.includes('Hz'))
        .map((text) => Number(text.match(/^(\d+)/)?.[1]));

    // Ascending: numbers sorted, every "not disclosed" cell after them.
    await user.click(hzButton); // from initial year sort to hz ascending
    let freqs = frequencies();
    let firstUndisclosed = freqs.findIndex((t) => t.includes('not disclosed'));
    expect(firstUndisclosed).toBeGreaterThan(-1);
    expect(
      freqs.slice(firstUndisclosed).every((t) => t.includes('not disclosed')),
    ).toBe(true);
    expect(disclosedValues()).toEqual(
      [...disclosedValues()].sort((a, b) => a - b),
    );

    // Descending: numbers reverse, undisclosed cells still pinned to the end.
    await user.click(hzButton);
    const descHeader = screen.getByRole('columnheader', {
      name: /control hz/i,
    });
    expect(descHeader).toHaveAttribute('aria-sort', 'descending');
    freqs = frequencies();
    firstUndisclosed = freqs.findIndex((t) => t.includes('not disclosed'));
    expect(
      freqs.slice(firstUndisclosed).every((t) => t.includes('not disclosed')),
    ).toBe(true);
    expect(disclosedValues()).toEqual(
      [...disclosedValues()].sort((a, b) => b - a),
    );
  });

  it('filters to open weights and restores on clear', async () => {
    const user = userEvent.setup();
    render(<ComparisonMatrix />);
    await user.click(screen.getByRole('button', { name: /^downloadable$/i }));

    expect(rowNamed('π0.6')).toBeUndefined();
    expect(rowNamed('π0.7')).toBeUndefined();
    expect(rowNamed('Gemini Robotics 1.5')).toBeUndefined();
    expect(rowNamed('Helix 02')).toBeUndefined();
    for (const kept of [
      'RT-1',
      'ACT',
      'Diffusion Policy',
      'π0',
      'π0.5',
      'OpenVLA',
      'Octo',
      'GR00T N1.7',
    ]) {
      expect(rowNamed(kept), `${kept} must stay visible`).toBeDefined();
    }

    await user.click(within(screen.getByRole('group', { name: 'Filter by weights' })).getByRole('button', { name: /^not disclosed$/i }));
    expect(rowNamed('ACT')).toBeUndefined();
    expect(rowNamed('Diffusion Policy')).toBeUndefined();
    await user.click(screen.getByRole('button', { name: /^not released$/i }));
    // Only a method whose source says its weights are not out yet counts as
    // not released; unknown rows never do.
    const closed = METHODS.filter((method) => method.openWeights === false);
    expect(closed.map((method) => method.id)).toEqual(['agibot-go3-preview']);
    expect(bodyRows()).toHaveLength(closed.length);
    expect(rowNamed('AgiBot GO-3 Preview')).toBeDefined();
    expect(rowNamed('ACT')).toBeUndefined();
    expect(rowNamed('Diffusion Policy')).toBeUndefined();
    await user.click(screen.getByRole('button', { name: /all weights/i }));
    expect(bodyRows()).toHaveLength(METHODS.length);
  });

  it('filters by action representation', async () => {
    const user = userEvent.setup();
    render(<ComparisonMatrix />);
    await user.click(screen.getByRole('button', { name: /^discrete$/i }));
    const names = bodyRows().map(
      (row) => within(row).getByRole('rowheader').textContent,
    );
    expect(names.sort()).toEqual(['OpenVLA', 'RT-1', 'RT-2', 'π0-FAST']);
  });

  it('narrows rows with the text query', async () => {
    const user = userEvent.setup();
    render(<ComparisonMatrix />);
    await user.type(screen.getByRole('searchbox', { name: /filter/i }), 'octo');
    expect(bodyRows()).toHaveLength(1);
    expect(rowNamed('Octo')).toBeDefined();
  });

  it('shows an empty state with a clear affordance on zero results', async () => {
    const user = userEvent.setup();
    render(<ComparisonMatrix />);
    // No not-released method uses diffusion; unknown rows must not be
    // silently counted as closed even under a second filter.
    expect(METHODS.some((method) => method.openWeights === false && method.actionRepresentation === 'diffusion')).toBe(false);
    await user.click(screen.getByRole('button', { name: /^not released$/i }));
    await user.click(screen.getByRole('button', { name: /^diffusion$/i }));

    expect(screen.queryByRole('table')).toBeNull();
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent(/no methods match/i);
    await user.click(
      within(status).getByRole('button', { name: /clear filters/i }),
    );
    expect(bodyRows()).toHaveLength(METHODS.length);
  });

  it('reports the visible row count', async () => {
    const user = userEvent.setup();
    render(<ComparisonMatrix />);
    expect(
      screen.getByText(`${METHODS.length} of ${METHODS.length} methods`),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^downloadable$/i }));
    const openCount = METHODS.filter((m) => m.openWeights).length;
    expect(
      screen.getByText(`${openCount} of ${METHODS.length} methods`),
    ).toBeInTheDocument();
  });

  it('reset restores filters and the initial sort', async () => {
    const user = userEvent.setup();
    render(<ComparisonMatrix />);
    // Not released now matches zero methods (audit-corrected data), which
    // would remove the table and its sort buttons; use Not disclosed, which
    // still exercises a non-default filter before reset.
    await user.click(within(screen.getByRole('group', { name: 'Filter by weights' })).getByRole('button', { name: /^not disclosed$/i }));
    await user.click(screen.getByRole('button', { name: /sort by method/i }));

    await user.click(screen.getByRole('button', { name: /^reset$/i }));
    expect(bodyRows()).toHaveLength(METHODS.length);
    expect(
      screen.getByRole('columnheader', { name: /year/i }),
    ).toHaveAttribute('aria-sort', 'ascending');
  });

  it('opens on its takeaway: a card per method and a year strip by output style', () => {
    const { container } = render(<ComparisonMatrix />);
    expect(container.querySelector('[data-figure-title]')).toHaveTextContent(
      'How robot policies turn observations into motion',
    );
    expect(container.querySelector('[data-figure-kicker]')).toHaveTextContent('Policy comparison');
    const latest = Math.max(...METHODS.map((method) => method.year ?? 0));
    const latestRows = METHODS.filter((method) => method.year === latest);
    const missing = latestRows.filter((method) => method.actionRepresentation === null);
    expect(container.querySelector('[data-figure-frame]')).toHaveTextContent(
      `${missing.length} of ${latestRows.length} matching ${latest} entries omit the action format.`,
    );
    const missingYears = new Set(METHODS.filter((method) => method.actionRepresentation === null).map((method) => method.year));
    const [onlyYear] = missingYears;
    const stripNote = screen.queryByTestId('method-strip-note');
    if (missingYears.size === 1 && onlyYear !== null) {
      expect(stripNote).toHaveTextContent(`none before ${onlyYear}`);
    } else {
      expect(stripNote).toBeNull();
    }
    const cards = screen.getByTestId('method-cards').querySelectorAll('[data-method-card]');
    expect(cards).toHaveLength(METHODS.length);
    expect(container.querySelectorAll('[data-method-dot]')).toHaveLength(METHODS.length);
    const rt1 = container.querySelector('[data-method-card="rt-1"]');
    expect(rt1).toHaveTextContent('action tokens');
    expect(rt1).toHaveTextContent('3 commands a second');
    expect(rt1).toHaveAttribute('id', 'method-rt-1');
    const pi0 = container.querySelector('[data-method-card="pi0"]');
    expect(pi0).toHaveTextContent('refined noise');
    expect(pi0).toHaveTextContent('50 moves');
    expect(pi0).toHaveTextContent(/Download\s*yes/);
    expect(container.querySelector('[data-method-card="skild"]')).toHaveTextContent(/Unreported\s*output format, number of planned moves, command rate, checkpoint access/);
    expect(container.querySelector('[data-method-card="skild"]')).toHaveTextContent(/Inputs\s*one demonstration video/);
  });

  it('keeps the full matrix, its filters and Reset in Adjust more', () => {
    const { container } = render(<ComparisonMatrix />);
    const adjust = container.querySelector('details[data-figure-fold="adjust"]') as HTMLElement;
    expect(adjust).not.toBeNull();
    expect(within(adjust).getByRole('table')).toBeInTheDocument();
    expect(within(adjust).getByRole('group', { name: 'Filter by weights' })).toBeInTheDocument();
    expect(within(adjust).getByLabelText('Filter methods')).toBeInTheDocument();
    expect(within(adjust).getByRole('button', { name: 'Reset' })).toBeInTheDocument();
    const controls = container.querySelector('[data-figure-controls]') as HTMLElement;
    const visible = [...controls.querySelectorAll('button')].filter((b) => !adjust.contains(b));
    expect(visible.map((b) => b.textContent)).toEqual(['Downloadable only']);
  });

  it('"Downloadable only" narrows the cards, fades the other dots and the matrix follows', async () => {
    const user = userEvent.setup();
    const { container } = render(<ComparisonMatrix />);
    const toggle = screen.getByRole('button', { name: 'Downloadable only' });
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    const open = METHODS.filter((m) => m.openWeights === true);
    expect(screen.getByTestId('method-cards').querySelectorAll('[data-method-card]')).toHaveLength(open.length);
    expect(bodyRows()).toHaveLength(open.length);
    expect(screen.getByText(`${open.length} of ${METHODS.length} methods`)).toBeInTheDocument();
    expect(container.querySelector('[data-method-dot="skild"]')).toHaveAttribute('opacity', '0.2');
    expect(container.querySelector('[data-method-dot="pi0"]')).toHaveAttribute('opacity', '1');
    await user.click(toggle);
    expect(bodyRows()).toHaveLength(METHODS.length);
  });

  it('marks the card a search result links to', () => {
    window.location.hash = '#method-diffusion-policy';
    const { container } = render(<ComparisonMatrix />);
    expect(container.querySelector('[data-method-card="diffusion-policy"]')).toHaveAttribute('data-highlighted', 'true');
    expect(container.querySelectorAll('[data-highlighted]')).toHaveLength(1);
    expect(container.querySelectorAll('#method-diffusion-policy')).toHaveLength(1);
    window.location.hash = '';
  });
});
