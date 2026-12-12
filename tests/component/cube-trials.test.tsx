import { fireEvent, render, screen } from '@testing-library/react';
import { seriesEncodingViolations, seriesEncodings } from '../helpers/series-encoding';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { CubeTrials } from '@/components/interactive/cube-trials';
import { CUBE_RUNS, CUBE_TARGETS, runsReaching } from '@/lib/cube-trials';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { widgetCitationRecords } from '@/lib/widget-citations';

const records = widgetCitationRecords('CubeTrials');
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);
const renderFigure = () => render(<CubeTrials />, { wrapper: Wrapper });

describe('CubeTrials', () => {
  it('tells the reader what both setups measured with cameras', () => {
    const { container } = renderFigure();
    expect(container.querySelector('[data-figure-title]')).toHaveTextContent('How far did the hand get');
    expect(container.querySelector('[data-figure-caption]')).toHaveTextContent('Cameras tracked the cube in both setups');
  });

  it('recounts both thresholds from the two sorted trial lists in table 21', () => {
    const counts = CUBE_RUNS.map(run => {
      expect(run.steps).toHaveLength(10);
      return CUBE_TARGETS.map(target => runsReaching(run.steps, target.steps));
    });
    expect(counts).toEqual([[6, 2], [2, 0]]);
  });

  it('keeps both setups visible when the reader changes the threshold', () => {
    const { container } = renderFigure();
    const rows = [...container.querySelectorAll('[data-cube-setup]')];
    const filled = () => rows.map(row => row.querySelectorAll('[data-reached="true"]').length);
    expect(rows.map(row => row.querySelectorAll('[data-trial]').length)).toEqual([10, 10]);
    expect(filled()).toEqual([2, 0]);
    fireEvent.click(screen.getByRole('button', { name: 'Half sequence' }));
    expect(screen.getByRole('status')).toHaveTextContent('at least 22 steps');
    expect(filled()).toEqual([6, 2]);
    fireEvent.click(screen.getByRole('button', { name: 'Full sequence' }));
    expect(filled()).toEqual([2, 0]);
  });

  it('describes the active threshold and serves the full results with the paper', () => {
    const { container } = renderFigure();
    const stage = screen.getByRole('img', { name: /Ten physical trials per row/ });
    expect(document.getElementById(stage.getAttribute('aria-describedby') ?? '')).toHaveTextContent('at least 43 steps');
    const data = [...container.querySelectorAll('[data-chart-form="table"] tbody tr')].map(row =>
      [...row.querySelectorAll('td')].map(cell => cell.textContent));
    expect(data).toEqual([['6 of 10', '2 of 10'], ['2 of 10', '0 of 10']]);
    const links = [...screen.getByTestId('cube-source').querySelectorAll('a')].map(a => a.getAttribute('href'));
    expect(links).toEqual(records.map(record => record.url));
  });
});

describe('CubeTrials served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<Wrapper><CubeTrials /></Wrapper>)}</main></body></html>`;
  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/rl-sim2real/why-rl-locomotion/');
    expect(figures).toEqual(['cube-trials']);
    expect(violations.map(formatViolation)).toEqual([]);
  });
  it('shows no symbol, formula or bare unit in the main view', () => {
    expect(mainViewSymbolHits(new JSDOM(html).window.document.querySelector('[data-figure-frame]')!)).toEqual([]);
  });
});

describe('CubeTrials series encoding', () => {
  it('names every plotted series in the plot or the legend and tells each pair apart without colour', () => {
    const { container } = renderFigure();
    expect(Object.keys(seriesEncodings(container)).sort()).toEqual(['trials']);
    expect(seriesEncodingViolations(container)).toEqual([]);
  });
});
