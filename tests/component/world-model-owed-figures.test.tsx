import { render, screen, within } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { ModelBasedLoop } from '@/components/interactive/model-based-loop';
import { WorldModelEvaluationLadder } from '@/components/interactive/world-model-evaluation-ladder';
import { WorldModelOutputTimes } from '@/components/interactive/world-model-output-times';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { widgetCitationRecords, type CitingWidget } from '@/lib/widget-citations';
import { OTHER_OUTPUT_TIMES, TIMED_PLANNERS } from '@/lib/world-model-figures';
import { seriesEncodingViolations, seriesEncodings } from '../helpers/series-encoding';

const FIGURES = [
  { name: 'ModelBasedLoop', Component: ModelBasedLoop, id: 'model-based-loop', route: '/world-models/model-based-robot-learning/', marks: 6 },
  { name: 'WorldModelEvaluationLadder', Component: WorldModelEvaluationLadder, id: 'world-model-evaluation-ladder', route: '/world-models/evaluation/', marks: 5 },
  { name: 'WorldModelOutputTimes', Component: WorldModelOutputTimes, id: 'world-model-output-times', route: '/world-models/world-models-vs-simulators/', marks: 2 },
] as const;

for (const { name, Component, id, route, marks } of FIGURES) {
  const node = <CitationRecordsProvider records={widgetCitationRecords(name as CitingWidget)}><Component /></CitationRecordsProvider>;
  describe(name, () => {
    it('serves its full description and method while the disclosure starts closed', () => {
      render(node);
      const stage = screen.getByTestId(`${id}-stage`);
      const description = document.getElementById(stage.getAttribute('aria-describedby')!);
      expect(description).not.toBeNull();
      expect(description!.textContent!.length).toBeGreaterThan(stage.getAttribute('aria-label')!.length);
      const frame = stage.closest('[data-figure-frame]')!;
      expect(frame.querySelector('[data-figure-fold="method"]')).not.toHaveAttribute('open');
      const links = [...frame.querySelectorAll('[data-figure-source] a')];
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) expect(link).toHaveAttribute('rel', 'noopener');
      expect(frame.querySelectorAll('[data-scene-readout]').length).toBeLessThanOrEqual(3);
    });

    it('passes the figure-system and plain main-view checks in served HTML', () => {
      const html = `<!doctype html><html><body><main>${renderToStaticMarkup(node)}</main></body></html>`;
      const checked = inspectFigureDocument(html, route);
      expect(checked.figures).toEqual([id]);
      expect(checked.violations.map(formatViolation)).toEqual([]);
      expect(mainViewSymbolHits(new JSDOM(html).window.document.querySelector('[data-figure-frame]')!)).toEqual([]);
    });

    it('names every series in the plot and distinguishes them without colour', () => {
      const { container } = render(node);
      if (id === 'world-model-output-times') {
        const rows = within(screen.getByRole('list', { name: 'Planning time per action' })).getAllByRole('listitem');
        expect(rows).toHaveLength(marks);
        for (const [i, planner] of TIMED_PLANNERS.entries()) {
          expect(rows[i]).toHaveTextContent(planner.label);
          expect(rows[i]).toHaveTextContent(planner.seconds + ' seconds');
        }
        return;
      }
      expect(Object.keys(seriesEncodings(container))).toHaveLength(marks);
      expect(seriesEncodingViolations(container)).toEqual([]);
    });
  });
}

describe('world-model figure source semantics', () => {
  it('closes the online learning loop while disclosing replay and update timing', () => {
    render(<CitationRecordsProvider records={widgetCitationRecords('ModelBasedLoop')}><ModelBasedLoop /></CitationRecordsProvider>);
    const stage = screen.getByTestId('model-based-loop-stage');
    expect([...stage.querySelectorAll('[data-series]')].map(el => el.getAttribute('data-series'))).toEqual([
      'encode', 'predict', 'score', 'act', 'observe', 'update',
    ]);
    expect(stage.querySelectorAll('[marker-end] path')).toHaveLength(6);
    expect(document.querySelector('[data-figure-fold="method"]')).toHaveTextContent('model updates need not follow every action');
    expect(stage).toHaveTextContent('Real experience closes the loop');
  });

  it('keeps the SimFoundry correlation on rung 4 and separates it from success or safety', () => {
    render(<CitationRecordsProvider records={widgetCitationRecords('WorldModelEvaluationLadder')}><WorldModelEvaluationLadder /></CitationRecordsProvider>);
    expect(screen.getByTestId('evaluation-rung-4')).toHaveTextContent('4. Policy ranking');
    const stage = screen.getByTestId('world-model-evaluation-ladder-stage');
    expect(stage).toHaveTextContent('SimFoundry study: 0.911 correlation');
    expect(stage).toHaveTextContent('7 tasks, 5 policy types');
    const method = document.querySelector('[data-figure-fold="method"]')!;
    expect(method).toHaveTextContent('rank violation 0.018');
    expect(method).toHaveTextContent('Neither number is a success percentage or proof of safety');
    expect(stage).not.toHaveTextContent('91.1%');
  });

  it('keeps comparable decisions on a zero-based time scale and shows their actual planning budgets', () => {
    render(<CitationRecordsProvider records={widgetCitationRecords('WorldModelOutputTimes')}><WorldModelOutputTimes /></CitationRecordsProvider>);
    const stage = screen.getByTestId('world-model-output-times-stage');
    const rows = within(stage).getAllByRole('listitem');
    const bars = rows.map(row => Number.parseFloat(row.querySelector<HTMLElement>('[data-chart-mark="bar"]')!.style.width));
    expect(bars[1]).toBe(100);
    expect(bars[1] / bars[0]).toBeCloseTo(240 / 16);
    expect(screen.getByText(/Each searched for 10 rounds/)).toBeVisible();
    expect(rows[0]).toHaveTextContent('800 candidate moves per round');
    expect(rows[1]).toHaveTextContent('80 candidate moves per round');
    const table = screen.getByRole('table', { hidden: true });
    const cells = within(table).getAllByRole('row', { hidden: true }).map(row => [...row.querySelectorAll('th, td')].map(cell => cell.textContent));
    expect(cells).toContainEqual(['Seconds for one action', '16', '240']);
    expect(cells).toContainEqual(['Box grasps in 10 trials', '2', '2']);
    expect(cells).toContainEqual(['Cup placements in 10 trials', '8', '0']);
  });

  it('describes the other outputs, timing boundaries and hardware with their own sources', () => {
    render(<CitationRecordsProvider records={widgetCitationRecords('WorldModelOutputTimes')}><WorldModelOutputTimes /></CitationRecordsProvider>);
    const notes = screen.getByText('What other timing reports measured').nextElementSibling as HTMLElement;
    const sources = widgetCitationRecords('WorldModelOutputTimes');
    for (const row of OTHER_OUTPUT_TIMES) {
      const definition = within(notes).getByText(row.label).nextElementSibling!;
      expect(definition).toHaveTextContent(row.note);
      expect(definition.querySelector('a')).toHaveAttribute('href', sources.find(record => record.id === row.citationId)!.url);
    }
    expect(notes).toHaveTextContent('48 robot commands');
    expect(notes).toHaveTextContent('12 seconds for the sequence');
    expect(notes).toHaveTextContent('85.26 seconds');
    expect(notes.closest('[data-figure-fold]')).toHaveAttribute('data-figure-fold', 'method');
  });
});
