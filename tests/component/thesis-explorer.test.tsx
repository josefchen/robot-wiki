import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ThesisExplorer, plainThesisName } from '@/components/interactive/thesis-explorer';
import { DEFAULT_THESIS_ID, THESES } from '@/lib/competing-theses';
import { renderWithCitations } from '../helpers/widget-citations';

const render = renderWithCitations('ThesisExplorer');

function thesisById(id: string) {
  const thesis = THESES.find((t) => t.id === id);
  if (!thesis) throw new Error(`unknown thesis ${id}`);
  return thesis;
}

const card = (id: string) =>
  screen.getByRole('button', { name: plainThesisName(id) });

describe('ThesisExplorer', () => {
  it('names each claim once and keeps its evidence in the disclosure', () => {
    render(<ThesisExplorer />);
    expect(screen.getByText('What result would change each prediction?')).toBeInTheDocument();
    expect(screen.getAllByTestId(/^thesis-card-/)).toHaveLength(7);
    expect(
      [
        'Just make it bigger',
        'A planner directs simple skills',
        'Let the robot imagine first',
        'Copy first, then practice',
        'Humans steer while robots learn',
        'Human-shaped or built for the job',
        'One general AI drives the robot',
      ],
    ).toEqual(THESES.map((thesis) => plainThesisName(thesis.id)));
    for (const thesis of THESES) {
      const scope = within(screen.getByTestId(`thesis-card-${thesis.id}`));
      expect(scope.getByRole('button', { name: plainThesisName(thesis.id) })).toBeInTheDocument();
      expect(scope.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
      expect(scope.queryByText(/^0[1-7]$/)).toBeNull();
    }
    expect(screen.getByTestId('thesis-wrong-if-note')).toHaveTextContent(
      'Select a claim to compare the evidence for and against it.',
    );
    expect(screen.getByTestId('thesis-readout')).toHaveTextContent(
      'All claims closed',
    );
  });

  it('keeps the technical names, claims, proponents and falsification wording in the method table', () => {
    render(<ThesisExplorer />);
    expect(screen.getAllByTestId(/^thesis-row-/)).toHaveLength(7);
    for (const thesis of THESES) {
      const row = screen.getByTestId(`thesis-row-${thesis.id}`);
      expect(row.closest('details')).not.toBeNull();
      const scope = within(row);
      expect(scope.getByText(thesis.name)).toBeInTheDocument();
      expect(scope.getByText(thesis.claim)).toBeInTheDocument();
      expect(scope.getByText(thesis.falsificationSignal)).toBeInTheDocument();
      expect(scope.getByText(thesis.falsification)).toBeInTheDocument();
      for (const proponent of thesis.proponents) {
        expect(row).toHaveTextContent(proponent);
      }
    }
  });

  it('opens with no card selected, then shows the four detail fields of a tapped card', async () => {
    const user = userEvent.setup();
    render(<ThesisExplorer />);
    expect(screen.queryByTestId('thesis-detail')).not.toBeInTheDocument();
    const thesis = thesisById(DEFAULT_THESIS_ID);
    await user.click(card(thesis.id));
    expect(card(thesis.id)).toHaveAttribute('aria-expanded', 'true');

    const detail = screen.getByTestId('thesis-detail');
    const scope = within(detail);
    expect(scope.queryByText(thesis.claim)).toBeNull();
    for (const proponent of thesis.proponents) {
      expect(scope.getByText(proponent)).toBeInTheDocument();
    }
    for (const item of thesis.evidenceFor) {
      expect(scope.getByText(item.text)).toBeInTheDocument();
    }
    for (const item of thesis.evidenceAgainst) {
      expect(scope.getByText(item.text)).toBeInTheDocument();
    }
    expect(scope.getByText(thesis.falsification)).toBeInTheDocument();
    expect(scope.getByText(/evidence for/i)).toBeInTheDocument();
    expect(scope.getByText(/evidence against/i)).toBeInTheDocument();
    expect(scope.getByText(/challenge this claim/i)).toBeInTheDocument();
  });

  it('switches the detail view when another card is tapped', async () => {
    const user = userEvent.setup();
    render(<ThesisExplorer />);
    await user.click(card(DEFAULT_THESIS_ID));
    const target = thesisById('world-model-training');
    await user.click(card(target.id));

    expect(card(target.id)).toHaveAttribute('aria-expanded', 'true');
    expect(card(DEFAULT_THESIS_ID)).toHaveAttribute('aria-expanded', 'false');
    const detail = screen.getByTestId('thesis-detail');
    expect(detail).toHaveTextContent(target.falsification);
    for (const item of target.evidenceFor) {
      expect(detail).toHaveTextContent(item.text);
    }
    expect(detail).not.toHaveTextContent(thesisById(DEFAULT_THESIS_ID).falsification);
    expect(screen.getByTestId('thesis-readout')).toHaveTextContent(
      `Evidence for and against ${plainThesisName(target.id)}`,
    );
  });

  it('renders evidence citations as external links', async () => {
    const user = userEvent.setup();
    render(<ThesisExplorer />);
    const thesis = thesisById(DEFAULT_THESIS_ID);
    await user.click(card(thesis.id));
    const detail = screen.getByTestId('thesis-detail');
    const cited = new Set(
      [...thesis.evidenceFor, ...thesis.evidenceAgainst].flatMap((item) => item.citationIds),
    );
    expect(cited.size).toBeGreaterThanOrEqual(2);
    for (const id of cited) {
      const chip = detail.querySelector(`[data-cite-id="${id}"]`);
      expect(chip, `missing chip for ${id}`).not.toBeNull();
      const external = chip?.querySelector('a[href^="http"]');
      expect(external, `chip ${id} has no external link`).not.toBeNull();
      expect(external).toHaveAttribute('target', '_blank');
    }
  });

  it('is operable from the keyboard: Enter selects, arrows move between cards', async () => {
    const user = userEvent.setup();
    render(<ThesisExplorer />);
    card('end-to-end-vla').focus();
    await user.keyboard('{Enter}');
    expect(card('end-to-end-vla')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowDown}');
    expect(card('hierarchical-planner')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('thesis-detail')).toHaveTextContent(
      thesisById('hierarchical-planner').falsification,
    );
    await user.keyboard('{ArrowRight}');
    expect(card('world-model-training')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowUp}');
    expect(card('hierarchical-planner')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Enter}');
    expect(card('hierarchical-planner')).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{End}');
    expect(card('general-model-policy')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Home}');
    expect(card('end-to-end-vla')).toHaveAttribute('aria-expanded', 'true');
  });

  it('the selected claim shows its evidence in place and can be closed again', async () => {
    const user = userEvent.setup();
    render(<ThesisExplorer />);
    await user.click(card('form-factor'));
    expect(card('form-factor')).toHaveAttribute('aria-expanded', 'true');

    const selected = card('form-factor');
    const evidence = document.getElementById(selected.getAttribute('aria-controls')!);
    expect(evidence).toContainElement(screen.getByTestId('thesis-detail'));
    expect(selected.nextElementSibling).toBe(evidence);
    await user.click(selected);
    expect(selected).toHaveFocus();
    for (const thesis of THESES) {
      expect(card(thesis.id)).toHaveAttribute('aria-expanded', 'false');
    }
    expect(screen.queryByTestId('thesis-detail')).not.toBeInTheDocument();
    expect(screen.getByTestId('thesis-readout')).toHaveTextContent(
      'All claims closed',
    );
  });
});
