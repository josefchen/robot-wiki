import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JSDOM } from 'jsdom';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ControlLoopBudget, chunkBudget, movesDuringWait } from '@/components/interactive/control-loop-budget';
import { CHART_DESCRIPTIONS } from '@/lib/chart-descriptions';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { seriesEncodingViolations, seriesEncodings } from '../helpers/series-encoding';

const readout = (root: HTMLElement) => root.querySelector('[data-figure-readout]');
const cells = (root: HTMLElement, series: string, role: string) =>
  root.querySelectorAll(`[data-series="${series}"] rect[data-chart-role="${role}"]`);

describe('the queue rule', () => {
  it('multiplies delay by control rate and rounds up to a whole move', () => {
    expect(movesDuringWait(0.2, 50)).toBe(10);
    expect(movesDuringWait(0.2, 30)).toBe(6);
    expect(movesDuringWait(0.25, 50)).toBe(13);
    expect(movesDuringWait(0.05257, 50)).toBe(3);
    // 0.07 * 100 is 7.000000000000001 in floating point.
    expect(movesDuringWait(0.07, 100)).toBe(7);
  });

  it('keeps the arm moving only while the delay is half the chunk or less', () => {
    expect(chunkBudget(0.2, 50, 50)).toEqual({ wait: 10, fresh: 40, keepsMoving: true });
    expect(chunkBudget(0.5, 50, 50)).toEqual({ wait: 25, fresh: 25, keepsMoving: true });
    expect(chunkBudget(0.52, 50, 50)).toEqual({ wait: 26, fresh: 24, keepsMoving: false });
    expect(chunkBudget(1, 10, 50)).toEqual({ wait: 50, fresh: 0, keepsMoving: false });
  });
});

describe('ControlLoopBudget', () => {
  it('opens on 0.2 second against a 50-move chunk, with one cell a move', () => {
    const { container } = render(<ControlLoopBudget />);
    expect(container.querySelector('[data-figure-title]')).toHaveTextContent('A 0.2-second prediction uses 10 of 50 moves');
    expect(readout(container)).toHaveTextContent(
      'The arm plays 10 moves while the model works. The next chunk then has 40 fresh moves, enough to cover another wait.',
    );
    expect(cells(container, 'this-chunk', 'measurement')).toHaveLength(40);
    expect(cells(container, 'this-chunk', 'highlight')).toHaveLength(10);
    expect(cells(container, 'next-chunk', 'reference')).toHaveLength(10);
    expect(cells(container, 'next-chunk', 'measurement')).toHaveLength(40);
    expect(screen.getByRole('button', { name: '0.2 second' })).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('[data-chart-description]')).toHaveTextContent(
      CHART_DESCRIPTIONS.find((entry) => entry.component === 'ControlLoopBudget')!.text,
    );
  });

  it('says that the arm stops once a prediction takes more than half the chunk', async () => {
    const user = userEvent.setup();
    const { container } = render(<ControlLoopBudget />);
    await user.click(screen.getByRole('button', { name: '0.6 second' }));
    expect(container.querySelector('[data-figure-title]')).toHaveTextContent('A 0.6-second prediction is too slow for 50 moves');
    expect(readout(container)).toHaveTextContent('The next chunk then has only 20 fresh moves, so the arm stops to wait.');
    await user.click(screen.getByRole('button', { name: '0.05 second' }));
    expect(readout(container)).toHaveTextContent('The arm plays 3 moves while the model works. The next chunk then has 47 fresh moves');
  });

  it('keeps the three sliders and reset in Adjust more', async () => {
    const user = userEvent.setup();
    const { container } = render(<ControlLoopBudget />);
    const adjust = container.querySelector('details[data-figure-fold="adjust"]') as HTMLElement;
    const field = (name: RegExp) => within(adjust).getByRole('slider', { name });
    fireEvent.change(field(/moves the arm plays each second/i), { target: { value: '30' } });
    expect(readout(container)).toHaveTextContent('The arm plays 6 moves');
    fireEvent.change(field(/moves in a chunk/i), { target: { value: '10' } });
    expect(readout(container)).toHaveTextContent('only 4 fresh moves, so the arm stops');
    fireEvent.change(field(/prediction time/i), { target: { value: '1' } });
    expect(readout(container)).toHaveTextContent('no fresh moves, so the arm stops');
    expect(field(/prediction time/i)).toHaveAttribute('aria-valuetext', '1 second');
    await user.click(within(adjust).getByRole('button', { name: /reset/i }));
    expect(readout(container)).toHaveTextContent('The arm plays 10 moves');
  });

  it('turns the cited prediction times into queued moves and says which are predictions', () => {
    const { container } = render(<ControlLoopBudget />);
    const method = container.querySelector('[data-figure-fold="method"]')!;
    const rows = [...method.querySelectorAll('tbody tr')].map((row) => [...row.children].map((cell) => cell.textContent));
    expect(rows).toEqual([
      ['π0, H100 server', '6.15 ms', '1', '1'],
      ['π0, Jetson Thor', '52.57 ms', '2', '3'],
      ['π0.6, H100 server', '63 ms', '2', '4'],
      ['RTC mean total, non-mobile robot', '108.76 ms', '4', '6'],
      ['RTC mean total, mobile robot', '138.98 ms', '5', '7'],
    ]);
    expect(method).toHaveTextContent('The two π0 times are predictions from VLA-Perf, without network or sensors.');
  });

  it('names every plotted row beside it', () => {
    const { container } = render(<ControlLoopBudget />);
    expect(Object.keys(seriesEncodings(container)).sort()).toEqual(['next-chunk', 'prediction', 'this-chunk']);
    expect(seriesEncodingViolations(container)).toEqual([]);
  });
});

describe('ControlLoopBudget served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<ControlLoopBudget />)}</main></body></html>`;

  it('passes the figure-system check and shows the worked example before hydration', () => {
    const { figures, violations } = inspectFigureDocument(html, '/manipulation/realtime-execution/');
    expect(figures).toEqual(['control-loop-budget']);
    expect(violations.map(formatViolation)).toEqual([]);
    const page = new JSDOM(html).window.document;
    expect(page.querySelector('[data-figure-readout]')?.textContent).toContain('10 moves');
    expect(page.querySelector('input')).toBeNull();
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });
});
