import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, afterEach } from 'vitest';
import { track } from '@vercel/analytics';
import { TorqueCalculator } from '@/components/interactive/torque-calculator';
import { CopyResult } from '@/components/article/copy-result';
import { holdingTorque } from '@/lib/arm-torque';
import { experimentAnswers } from '@/data/experiment-answers';
import { exactSearchQuestion } from '@/data/article-questions';

vi.mock('@vercel/analytics', () => ({ track: vi.fn() }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function clipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  return writeText;
}

describe('a calculation the reader can take away', () => {
  it('separates the moment at the tip from the mass at the midpoint', () => {
    const example = holdingTorque(40, 0.5, 1);
    expect(example.arm).toBeCloseTo(0.981);
    expect(example.payload).toBeCloseTo(3.924);
    expect(example.total).toBeCloseTo(4.905);
    expect(holdingTorque(40, 0.5, 0).total).toBeCloseTo(0.981);
    expect(holdingTorque(40, 0, 0).total).toBe(0);
    expect(holdingTorque(80, 0.5, 1).total).toBeCloseTo(9.81);
  });

  it('copies the current inputs and result locally and counts just one fixed event', async () => {
    const writeText = clipboard();
    render(<TorqueCalculator sources="Source link" event="Arm torque calculation copied">Physics</TorqueCalculator>);
    const load = screen.getByRole('spinbutton', { name: /Tip load/ });
    fireEvent.change(load, { target: { value: '2' } });
    expect(screen.getByText('8.829 N·m at the joint')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Copy result with source' }));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/40 cm.*0.5 kg.*2 kg.*8.829.*Static gravity.*\n\nSource link/));
    expect(vi.mocked(track).mock.calls).toEqual([['Arm torque calculation copied']]);
    for (const value of ['-1', '', '1001']) {
      fireEvent.change(load, { target: { value } });
      expect(screen.queryByText('Copied')).toBeNull();
      expect(screen.queryByRole('button', { name: 'Copy result with source' })).toBeNull();
      expect(load).toHaveAttribute('aria-invalid', 'true');
    }
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('4.905 N·m at the joint')).toBeVisible();
  });

  it('offers selectable text after a clipboard failure without counting a copy', async () => {
    clipboard().mockRejectedValueOnce(new Error('denied'));
    render(<CopyResult result="Calculation" sources="Study" event="Arm torque calculation copied" />);
    fireEvent.click(screen.getByRole('button'));
    const fallback = await screen.findByRole('textbox');
    await waitFor(() => expect(fallback).toHaveFocus());
    expect(fallback).toHaveValue('Calculation\n\nStudy');
    expect(track).not.toHaveBeenCalled();
  });

  it('never tracks an uninstrumented copy', async () => {
    clipboard();
    render(<CopyResult result="Calculation" sources="Study" />);
    fireEvent.click(screen.getByRole('button'));
    await screen.findByText('Copied');
    expect(track).not.toHaveBeenCalled();
  });

  it('keeps each specific question attached to the evidence for that task', () => {
    for (const answer of Object.values(experimentAnswers)) {
      for (const term of [answer.label, ...answer.searchPhrases]) {
        expect(exactSearchQuestion(term)).toMatchObject({ href: answer.href });
      }
    }
    expect(exactSearchQuestion('cheetah')).toBeUndefined();
    expect(exactSearchQuestion('robot motors and wheels')).toBeUndefined();
  });
});
