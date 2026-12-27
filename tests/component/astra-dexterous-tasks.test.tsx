import { render, screen, within } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider, type CitationRecord } from '@/components/article/citation-records';
import { AstraDexterousTasks } from '@/components/interactive/astra-dexterous-tasks';
import {
  ASTRA_TASKS,
  ASTRA_TASKS_DESCRIPTION,
  ASTRA_TASKS_SOURCE,
  ASTRA_TOTALS,
  GAINED,
  LOST,
  NEVER_FINISHED,
  TIED,
} from '@/lib/astra-dexterous-tasks';
import { validateChartDescription } from '@/lib/chart-description-rules';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';

const source: CitationRecord = {
  id: ASTRA_TASKS_SOURCE,
  url: 'https://arxiv.org/abs/2612.40532',
  title: 'WEDex: Can Frontier Models Control Two Dexterous Hands in the Real World?',
  label: 'WorldEngine 2026',
  meta: 'WorldEngine Team, arXiv preprint, 2026',
};
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={[source]}>{children}</CitationRecordsProvider>
);

const DRAWN = [...GAINED, ...TIED, ...LOST];

describe('AstraDexterousTasks data', () => {
  it('adds up to the totals the paper prints', () => {
    expect(ASTRA_TASKS).toHaveLength(33);
    expect(ASTRA_TOTALS).toEqual({ older: 117, newer: 149, tries: 330 });
  });

  it('matches the paper on repeats: 22 tasks at least once and 5 every time', () => {
    expect(ASTRA_TASKS.filter((task) => task.newer > 0)).toHaveLength(22);
    expect(ASTRA_TASKS.filter((task) => task.newer === 10)).toHaveLength(5);
    expect(ASTRA_TASKS.filter((task) => task.older > 0)).toHaveLength(21);
    expect(ASTRA_TASKS.filter((task) => task.older === 10)).toHaveLength(3);
  });

  it('matches the paper on change: more on 16, fewer on 5, and the same on 12, nine of them never finished', () => {
    expect([GAINED.length, LOST.length, TIED.length, NEVER_FINISHED.length]).toEqual([16, 5, 3, 9]);
  });

  it('describes the chart by the shared description rules', () => {
    expect(
      validateChartDescription({
        component: 'AstraDexterousTasks',
        file: 'components/interactive/astra-dexterous-tasks.tsx',
        route: '/manipulation/gpt-6-3-astra/',
        quantityNames: ['attempts', 'out of ten'],
        text: ASTRA_TASKS_DESCRIPTION,
      }),
    ).toEqual([]);
    expect(ASTRA_TASKS_DESCRIPTION).toContain('unscrew a light bulb (1 to 8)');
    expect(ASTRA_TASKS_DESCRIPTION).toContain('mugs onto plates (9 to 4)');
  });
});

describe('AstraDexterousTasks', () => {
  it('draws one row for each task either version finished, largest gain first', () => {
    render(<AstraDexterousTasks />, { wrapper: Wrapper });
    const rows = screen.getAllByTestId(/^astra-task-/);
    expect(rows.map((row) => row.getAttribute('data-series'))).toEqual(DRAWN.map((task) => task.id));
    const changes = rows.map((row) => Number(row.getAttribute('data-newer')) - Number(row.getAttribute('data-older')));
    expect(changes).toEqual([...changes].sort((a, b) => b - a));
  });

  it('places both versions on one scale', () => {
    render(<AstraDexterousTasks />, { wrapper: Wrapper });
    const at = (id: string, mark: 'ring' | 'dot') =>
      Number(screen.getByTestId(`astra-task-${id}`).querySelector(`[data-chart-mark="${mark}"]`)!.getAttribute('cx'));
    // Ten out of ten and none out of ten, whichever version scored them.
    expect(at('hand-over', 'ring')).toBe(at('balls-bin', 'dot'));
    expect(at('sweep', 'ring')).toBe(at('knot', 'dot'));
    expect(at('stack-blocks', 'ring')).toBe(at('stack-blocks', 'dot'));
  });

  it('gives the accent to the five tasks that went backward', () => {
    const { container } = render(<AstraDexterousTasks />, { wrapper: Wrapper });
    const accented = [...container.querySelectorAll('[data-chart-mark="dot"][data-chart-role="highlight"]')].map((mark) =>
      mark.closest('[data-series]')?.getAttribute('data-series'),
    );
    expect(accented).toEqual(['knot', 'combination-box', 'hand-over', 'eggs-carton', 'mugs-plates']);
    expect(container.querySelectorAll('[data-figure-annotation]')).toHaveLength(1);
  });

  it('is described in words and lists all 33 tasks in a table', () => {
    render(<AstraDexterousTasks />, { wrapper: Wrapper });
    expect(
      screen.getByRole('img', { name: 'Attempts finished on each WEDex task by GPT-6.2 Astra and GPT-6.3 Astra' }),
    ).toHaveAccessibleDescription(ASTRA_TASKS_DESCRIPTION);
    const rows = within(screen.getByRole('table', { hidden: true })).getAllByRole('row', { hidden: true }).slice(1);
    expect(rows).toHaveLength(33);
    expect(rows.map((row) => [...row.children].map((cell) => cell.textContent))).toContainEqual(['Unlock a padlock', '0', '0']);
  });

  it('links its one source', () => {
    render(<AstraDexterousTasks />, { wrapper: Wrapper });
    const links = screen.getByTestId('astra-dexterous-tasks-source').querySelectorAll('a');
    expect([...links].map((a) => a.getAttribute('href'))).toEqual([source.url]);
  });
});

describe('AstraDexterousTasks served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<Wrapper><AstraDexterousTasks /></Wrapper>)}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/manipulation/gpt-6-3-astra/');
    expect(figures).toEqual(['astra-dexterous-tasks']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });

  it('has no control to operate', () => {
    expect(new JSDOM(html).window.document.querySelectorAll('button, input, select')).toHaveLength(0);
  });
});
