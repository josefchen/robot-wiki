import { render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChunkSizeCurve, chunkDuration } from '@/components/interactive/chunk-size-curve';
import { ACT_CHUNK_FIGURE_URL } from '@/lib/chunk-size';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';

describe('ACT results by chunk length', () => {
  it('shows all published settings, with explicit precision and a working source reference', () => {
    render(<ChunkSizeCurve />);
    const evidence = screen.getByRole('table', { name: 'Two simulated tasks, five chunk lengths' });
    expect(within(evidence).getAllByRole('rowheader').map(h => h.textContent)).toEqual([
      '1 (0.02 second)', '10 (0.2 second)', '100 (2 seconds)', '200 (4 seconds)', '400 (8 seconds)',
    ]);
    expect(within(evidence).getAllByRole('cell').map(c => c.textContent)).toEqual(['1%', 'About 21%', '44%', 'About 42%', 'About 41%']);
    expect(screen.getByRole('link', { name: 'Zhao and colleagues, figure 9a' })).toHaveAttribute('href', ACT_CHUNK_FIGURE_URL);
  });

  it('times a chunk at 50 moves a second', () => {
    expect([1, 50, 100].map(chunkDuration)).toEqual(['0.02 second', '1 second', '2 seconds']);
  });

  it('is static, says when the robot looks again and keeps the policy calls in the method fold', () => {
    const { container } = render(<ChunkSizeCurve />);
    expect(container.querySelector('input, button')).toBeNull();
    expect(container.querySelector('[data-figure-caption]')).toHaveTextContent('played each chunk to its end before looking again');
    const calls = [...container.querySelectorAll('[data-chart-data] tbody td')].map(cell => cell.textContent);
    expect(calls).toEqual(['400', '40', '4', '2', '1']);
  });

  it('passes the figure-system check', () => {
    const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<ChunkSizeCurve />)}</main></body></html>`;
    const { figures, violations } = inspectFigureDocument(html, '/manipulation/action-chunking/');
    expect(figures).toEqual(['chunk-size-curve']);
    expect(violations.map(formatViolation)).toEqual([]);
  });
});
