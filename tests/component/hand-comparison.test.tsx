import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { HandComparison } from '@/components/interactive/hand-comparison';
import { DEXTEROUS_HANDS } from '@/lib/dexterous-hands';
import { renderWithCitations } from '../helpers/widget-citations';

const render = renderWithCitations('HandComparison');

/** Rendered card order as hand ids, top to bottom. */
function cardOrder(): string[] {
  return screen
    .getAllByTestId(/^hand-card-/)
    .map((el) => (el.getAttribute('data-testid') ?? '').replace('hand-card-', ''));
}

/** Rendered table row order (in "How this was made"), top to bottom. */
function rowOrder(): string[] {
  return screen
    .getAllByTestId(/^hand-row-/)
    .map((el) => (el.getAttribute('data-testid') ?? '').replace('hand-row-', ''));
}

const DEFAULT_ORDER = ['sanctuary-phoenix', 'figure-02-03', 'orca-v21-touch', 'shadow-dexterous'];

describe('HandComparison', () => {
  it('leads with a plain-words claim and keeps the sort presets visible', () => {
    render(<HandComparison />);
    expect(
      screen.getByText('Two hands list both a price and a touch threshold'),
    ).toBeInTheDocument();
    const sort = screen.getByRole('group', { name: 'Sort by' });
    for (const label of ['Active motions', 'Lightest touch felt', 'Lowest price']) {
      expect(within(sort).getByRole('button', { name: label })).toBeInTheDocument();
    }
    expect(screen.getByTestId('hand-gap-note')).toHaveTextContent(
      'Active motions can be driven separately.',
    );
  });

  it('draws a card per hand and keeps the full table with sources in the method', () => {
    render(<HandComparison />);
    for (const hand of DEXTEROUS_HANDS) {
      const card = screen.getByTestId(`hand-card-${hand.id}`);
      expect(within(card).getByText(hand.name)).toBeInTheDocument();
      expect(within(card).getByText('Joint motions')).toBeInTheDocument();

      const row = screen.getByTestId(`hand-row-${hand.id}`);
      const scope = within(row);
      expect(scope.getByText(hand.dofDisplay)).toBeInTheDocument();
      if (hand.tactileDisplay) {
        expect(scope.getByText(hand.tactileDisplay)).toBeInTheDocument();
      }
      if (hand.costDisplay) {
        expect(scope.getByText(hand.costDisplay)).toBeInTheDocument();
      }
      expect(scope.getByText(hand.asOf)).toBeInTheDocument();
      const source = scope.getByRole('link', { name: hand.sourceLabel, hidden: true });
      expect(source).toHaveAttribute('href', expect.stringMatching(/^https:\/\//));
      expect(source).toHaveAttribute('target', '_blank');
      if (hand.tactileSourceLabel) {
        const tactileSource = scope.getByRole('link', {
          name: hand.tactileSourceLabel,
          hidden: true,
        });
        expect(tactileSource).toHaveAttribute('href', expect.stringMatching(/^https:\/\//));
      }
    }
    expect(screen.getByTestId('hand-row-unitree-h2').closest('details')).not.toBeNull();
  });

  it('renders undisclosed specs as "not disclosed", never a guessed value', () => {
    render(<HandComparison />);
    // Cards: Sanctuary price, Figure price, Tesla touch + price, Unitree
    // touch + hand price (its listed price is the whole robot).
    expect(document.querySelectorAll('[data-hand-gap]')).toHaveLength(6);
    // Table: Tesla tactile + cost, Figure cost, Sanctuary cost, Unitree
    // tactile.
    const tableGaps = screen
      .getAllByTestId(/^hand-row-/)
      .flatMap((row) => within(row).queryAllByText('not disclosed', { exact: true }));
    expect(tableGaps).toHaveLength(5);
    // Shadow's card shows both a touch value and a hand price.
    const shadowCard = within(screen.getByTestId('hand-card-shadow-dexterous'));
    expect(shadowCard.getByText('approx. 0.2 N')).toBeInTheDocument();
    expect(shadowCard.getByText('€110,000')).toBeInTheDocument();
    expect(screen.queryByText('n/a', { exact: true })).not.toBeInTheDocument();
  });

  it('labels Unitree’s $29,900 as the whole-robot price, not the hand price', () => {
    render(<HandComparison />);
    const card = within(screen.getByTestId('hand-card-unitree-h2'));
    expect(card.getByTestId('whole-robot-price')).toHaveTextContent('Whole robot: $29,900');
    expect(card.getByText('Price of the hand').nextElementSibling).toHaveTextContent(
      /not disclosed/,
    );
  });

  it('captions why the gap matters, with the disclosure counts the data carries', () => {
    render(<HandComparison />);
    const both = DEXTEROUS_HANDS.filter((hand) =>
      hand.tactileSort !== null && hand.costDisplay && hand.costNote !== 'whole robot',
    );
    expect(both.map((hand) => hand.id)).toEqual(['shadow-dexterous', 'orca-v21-touch']);
    expect(within(screen.getByTestId('hand-card-orca-v21-base')).getByText('No fingertip sensors')).toBeVisible();
    expect(
      screen.getByText(
        /Shadow drives 20 motions across 24 joints/,
      ),
    ).toHaveAttribute('data-figure-caption');
  });

  it('opens sorted by lightest touch felt', () => {
    render(<HandComparison />);
    expect(cardOrder().slice(0, 4)).toEqual(DEFAULT_ORDER);
    // Hands without a disclosed threshold fill the end.
    expect(cardOrder().slice(4)).toEqual(['tesla-optimus-gen3', 'unitree-h2', 'orca-v21-base']);
    expect(rowOrder()).toEqual(cardOrder());
    expect(screen.getByRole('button', { name: 'Lightest touch felt' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByTestId('hand-comparison-readout')).toHaveTextContent(
      '7 hands, lightest touch felt first',
    );
    expect(
      screen.getByRole('columnheader', { name: /tactile threshold/i, hidden: true }),
    ).toHaveAttribute('aria-sort', 'ascending');
  });

  it('reverses the documented active counts and keeps that sort selected', async () => {
    const user = userEvent.setup();
    render(<HandComparison />);
    await user.click(screen.getByRole('button', { name: 'Active motions' }));
    expect(cardOrder().slice(0, 4)).toEqual(['shadow-dexterous', 'orca-v21-base', 'orca-v21-touch', 'unitree-h2']);
    expect(
      screen.getByRole('columnheader', { name: /joint motions/i, hidden: true }),
    ).toHaveAttribute('aria-sort', 'descending');
    expect(screen.getByTestId('hand-comparison-readout')).toHaveTextContent(
      'most active motions first, unspecified counts last',
    );
    await user.click(screen.getByRole('button', { name: 'Reverse the order', hidden: true }));
    expect(cardOrder().slice(0, 4)).toEqual(['unitree-h2', 'orca-v21-base', 'orca-v21-touch', 'shadow-dexterous']);
    expect(rowOrder()).toEqual(cardOrder());
    expect(screen.getByRole('button', { name: 'Active motions' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('sorts by hand price and never ranks the whole-robot price as a hand', async () => {
    const user = userEvent.setup();
    render(<HandComparison />);
    await user.click(screen.getByRole('button', { name: 'Lowest price' }));
    expect(cardOrder().slice(0, 3)).toEqual(['orca-v21-base', 'orca-v21-touch', 'shadow-dexterous']);
    expect(cardOrder()).toContain('unitree-h2');
    expect(cardOrder().indexOf('unitree-h2')).toBeGreaterThan(0);
    expect(screen.getByTestId('hand-comparison-readout')).toHaveTextContent(
      'lowest hand price first',
    );
  });

  it('lets the user select hands under "Adjust more" and compares their trade-offs', async () => {
    const user = userEvent.setup();
    render(<HandComparison />);
    const selection = screen.getByTestId('hand-comparison-selection');
    expect(selection.closest('details')).not.toBeNull();
    expect(selection).toHaveTextContent(/select hands to compare/i);

    const sanctuary = DEXTEROUS_HANDS.find((h) => h.id === 'sanctuary-phoenix');
    const tesla = DEXTEROUS_HANDS.find((h) => h.id === 'tesla-optimus-gen3');
    const sanctuaryToggle = screen.getByRole('button', {
      name: `Select ${sanctuary?.name} for comparison`,
      hidden: true,
    });
    const teslaToggle = screen.getByRole('button', {
      name: `Select ${tesla?.name} for comparison`,
      hidden: true,
    });

    await user.click(sanctuaryToggle);
    await user.click(teslaToggle);
    expect(sanctuaryToggle).toHaveAttribute('aria-pressed', 'true');
    expect(teslaToggle).toHaveAttribute('aria-pressed', 'true');
    expect(selection).toHaveTextContent(sanctuary?.tradeoff ?? '');
    expect(selection).toHaveTextContent(tesla?.tradeoff ?? '');
    expect(screen.getByTestId('hand-card-sanctuary-phoenix')).toHaveAttribute('data-selected');
    expect(screen.getByTestId('hand-comparison-readout')).toHaveTextContent('2 selected');

    await user.click(teslaToggle);
    expect(teslaToggle).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('hand-comparison-readout')).toHaveTextContent('1 selected');
  });

  it('operates from the keyboard', async () => {
    const user = userEvent.setup();
    render(<HandComparison />);
    const priceSort = screen.getByRole('button', { name: 'Lowest price' });
    priceSort.focus();
    await user.keyboard('{Enter}');
    expect(cardOrder().slice(0, 3)).toEqual(['orca-v21-base', 'orca-v21-touch', 'shadow-dexterous']);

    const shadow = DEXTEROUS_HANDS.find((h) => h.id === 'shadow-dexterous');
    const toggle = screen.getByRole('button', {
      name: `Select ${shadow?.name} for comparison`,
      hidden: true,
    });
    toggle.focus();
    await user.keyboard('{Enter}');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('hand-comparison-selection')).toHaveTextContent(
      shadow?.tradeoff ?? '',
    );
  });

  it('reset restores the default sort and clears the selection', async () => {
    const user = userEvent.setup();
    render(<HandComparison />);
    await user.click(screen.getByRole('button', { name: 'Lowest price' }));
    const figure = DEXTEROUS_HANDS.find((h) => h.id === 'figure-02-03');
    const toggle = screen.getByRole('button', {
      name: `Select ${figure?.name} for comparison`,
      hidden: true,
    });
    await user.click(toggle);
    expect(cardOrder().slice(0, 3)).toEqual(['orca-v21-base', 'orca-v21-touch', 'shadow-dexterous']);

    await user.click(screen.getByRole('button', { name: /reset/i, hidden: true }));
    expect(cardOrder().slice(0, 4)).toEqual(DEFAULT_ORDER);
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('hand-comparison-selection')).toHaveTextContent(
      /select hands to compare/i,
    );
    expect(screen.getByTestId('hand-comparison-readout')).toHaveTextContent(
      '7 hands, lightest touch felt first',
    );
    expect(screen.getByTestId('hand-comparison-readout')).not.toHaveTextContent(/selected/);
  });
});
