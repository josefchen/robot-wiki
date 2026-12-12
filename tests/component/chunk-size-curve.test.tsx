import { fireEvent, render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChunkSizeCurve } from '@/components/interactive/chunk-size-curve';
import { ACT_CHUNK_FIGURE_URL } from '@/lib/chunk-size';

describe('ACT results and policy calls', () => {
  it('shows all published settings, with explicit precision and a working source reference', () => {
    render(<ChunkSizeCurve />);
    const evidence = screen.getByRole('table', { name: 'Two simulated tasks, five chunk lengths' });
    expect(within(evidence).getAllByRole('rowheader').map(h => h.textContent)).toEqual(['1', '10', '100', '200', '400']);
    expect(within(evidence).getAllByRole('cell').map(c => c.textContent)).toEqual(['1%', 'About 21%', '44%', 'About 42%', 'About 41%']);
    expect(screen.getByRole('link', { name: 'Zhao and colleagues, figure 9a' })).toHaveAttribute('href', ACT_CHUNK_FIGURE_URL);
  });

  it('changing the number of actions computes calls without inventing a success rate', () => {
    const { container } = render(<ChunkSizeCurve />);
    const source = screen.getByRole('table', { name: /five chunk lengths/ });
    const measurements = source.textContent;
    const control = screen.getByRole('slider', { name: 'Moves executed per call' });
    const reading = container.querySelector('[data-figure-readout]');
    expect(reading).toHaveTextContent('100 moves per call, the robot needs 4 calls');
    for (const [moves, result] of [[1, '400 calls'], [75, '6 calls'], [400, '1 call.']] as const) {
      fireEvent.change(control, { target: { value: String(moves) } });
      expect(reading).toHaveTextContent(result);
      if (moves === 75) expect(reading).toHaveTextContent('The last call supplies 25 moves');
      expect(reading).not.toHaveTextContent('%');
      expect(source.textContent).toBe(measurements);
    }
  });

  it('illustrates a different task length and exposes the entire evidence table before hydration', () => {
    const markup = renderToStaticMarkup(<ChunkSizeCurve defaultChunkSize={50} episodeSteps={125} />);
    const page = new DOMParser().parseFromString(markup, 'text/html');
    expect(page.querySelectorAll('table[data-act-runs] tbody tr')).toHaveLength(5);
    expect(page.querySelector('[data-figure-readout]')?.textContent).toContain('3 calls. The last call supplies 25 moves.');
    expect(page.querySelector('input')).toBeNull();
    expect(page.querySelector('[data-chart-data] tbody tr:last-child')?.textContent).toBeTruthy();
  });
});
