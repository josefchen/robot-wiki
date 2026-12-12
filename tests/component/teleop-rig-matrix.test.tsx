import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { comparisonCell } from '../helpers/comparison-cell';
import { TeleopRigMatrix } from '@/components/interactive/teleop-rig-matrix';
import { TELEOP_RIGS } from '@/data/teleop-rigs';

function bodyRows(): HTMLElement[] {
  const table = screen.getByRole('table');
  return within(table).getAllByRole('row').slice(1); // skip the header row
}

function rowNamed(name: string | RegExp): HTMLElement | undefined {
  return bodyRows().find((row) => within(row).queryByText(name));
}

describe('TeleopRigMatrix', () => {
  it('renders every rig family with the four comparison dimensions', () => {
    render(<TeleopRigMatrix />);
    expect(
      screen.getByRole('table', { name: /teleoperation rig families/i }),
    ).toBeInTheDocument();
    expect(bodyRows()).toHaveLength(TELEOP_RIGS.length);
    expect(screen.getAllByRole('rowheader')).toHaveLength(TELEOP_RIGS.length);
    for (const header of [
      /rig/i,
      /cost/i,
      /recorded signals/i,
      /collection scale/i,
      /embodiment gap/i,
      /sources/i,
    ]) {
      expect(
        screen.getByRole('columnheader', { name: header }),
      ).toBeInTheDocument();
    }
    for (const name of [
      /ALOHA-class workstation/,
      'GELLO',
      'UMI',
      /VR teleoperation/,
    ]) {
      expect(rowNamed(name), `missing row for ${name}`).toBeDefined();
    }
  });

  it('renders the unpublished VR system cost as not disclosed and never invents numbers', () => {
    render(<TeleopRigMatrix />);
    const vr = rowNamed(/VR teleoperation/) as HTMLElement;
    expect(vr).toBeDefined();
    // Cost is the second cell; no source publishes a VR system cost.
    expect(comparisonCell(vr, 'costUsd').textContent).toBe('not disclosed');
    // The verified rigs do show concrete costs.
    const gello = rowNamed('GELLO') as HTMLElement;
    expect(
      comparisonCell(gello, 'costUsd').textContent,
    ).toContain('$272.18');
    expect(within(gello).getByRole('link', { name: 'UR5 parts list' })).toHaveAttribute(
      'href', expect.stringContaining('#h.f7hzfvpx3f7v'),
    );
    const umi = rowNamed('UMI') as HTMLElement;
    expect(comparisonCell(umi, 'costUsd').textContent).toContain('$371');
  });

  it('ships sorted by cost with unknown costs last', () => {
    render(<TeleopRigMatrix />);
    const header = screen.getByRole('columnheader', { name: /cost/i });
    expect(header).toHaveAttribute('aria-sort', 'ascending');
    const costs = bodyRows().map(
      (row) => comparisonCell(row, 'costUsd').textContent ?? '',
    );
    // Known costs precede the one undisclosed total, VR teleoperation.
    expect(costs.at(-1)).toContain('not disclosed');
    expect(costs.at(-2)).toContain('$23,995.95');
    expect(costs.some((value) => value.includes('ACT paper (2023)'))).toBe(true);
    expect(costs[0]).toContain('$272.18');
  });

  it('sorts rating columns with null-safe ordering', async () => {
    const user = userEvent.setup();
    render(<TeleopRigMatrix />);
    await user.click(
      screen.getByRole('button', { name: /sort by embodiment gap/i }),
    );
    const header = screen.getByRole('columnheader', {
      name: /embodiment gap/i,
    });
    expect(header).toHaveAttribute('aria-sort', 'ascending');
    // ALOHA and GELLO carry the low gap and must lead the ascending sort.
    const firstCells = bodyRows()
      .slice(0, 2)
      .map((row) => within(row).getByRole('rowheader').textContent ?? '');
    expect(firstCells.join(' ')).toContain('ALOHA');
    expect(firstCells.join(' ')).toContain('GELLO');
    // Reversing keeps the comparison consistent.
    await user.click(
      screen.getByRole('button', { name: /sort by embodiment gap/i }),
    );
    expect(header).toHaveAttribute('aria-sort', 'descending');
  });

  it('opens the comparison notes and closes the same dimension on a second press', async () => {
    const user = userEvent.setup();
    render(<TeleopRigMatrix />);
    const summary = screen.getByText('Recorded signals', { selector: 'summary' });
    const panel = summary.closest('details')!;
    await user.click(summary);
    expect(panel).toHaveAttribute('open');
    for (const rig of TELEOP_RIGS) {
      expect(within(panel).getByText(rig.details.recording)).toBeVisible();
    }
    expect(screen.getByRole('columnheader', { name: 'Recorded signals' })).not.toHaveAttribute('aria-sort');
    expect(within(panel).getByText(/observation\/joint_position/)).toHaveTextContent('action_dict/joint_position');
    expect(panel).toHaveTextContent('50 Hz');
    expect(panel).toHaveTextContent('500 Hz control frequency');
    await user.click(summary);
    expect(panel).not.toHaveAttribute('open');
  });

  it('ties each native disclosure to the matching column', () => {
    const { container } = render(<TeleopRigMatrix />);
    const panels = [...container.querySelectorAll('details[data-rig-field]')];
    expect(panels).toHaveLength(4);
    const group = panels[0].getAttribute('name');
    expect(group).toBeTruthy();
    for (const panel of panels) {
      expect(panel).toHaveAttribute('name', group);
      const key = panel.getAttribute('data-rig-field');
      expect(container.querySelectorAll(`tbody td.rig-${key}`)).toHaveLength(TELEOP_RIGS.length);
    }
  });

  it('shows the measured collection totals and resets the open notes and order', async () => {
    const user = userEvent.setup();
    render(<TeleopRigMatrix />);
    const summary = screen.getByText('Collection scale', { selector: 'summary' });
    const panel = summary.closest('details')!;
    await user.click(summary);
    expect(panel).toBeVisible();
    expect(panel).toHaveTextContent('26,000 episodes');
    await user.click(screen.getByRole('button', { name: /sort by collection scale/i }));
    await user.click(screen.getByRole('button', { name: /reset/i }));
    expect(panel).not.toHaveAttribute('open');
    expect(screen.getByRole('columnheader', { name: /cost/i })).toHaveAttribute('aria-sort', 'ascending');
  });

  it('carries at least one external source link per row', () => {
    render(<TeleopRigMatrix />);
    for (const row of bodyRows()) {
      const links = within(row)
        .getAllByRole('link')
        .filter((link) => link.getAttribute('href')?.startsWith('http'));
      expect(
        links.length,
        'every rig row needs an external link',
      ).toBeGreaterThanOrEqual(1);
    }
  });
});
