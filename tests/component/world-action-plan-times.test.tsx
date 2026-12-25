import { render, screen } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { WorldActionPlanTimes } from '@/components/interactive/world-action-plan-times';
import { validateChartDescription } from '@/lib/chart-description-rules';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { citationRecords } from '@/lib/widget-citations';
import {
  FASTEST_WAM,
  WORLD_ACTION_PLAN_DESCRIPTION,
  WORLD_ACTION_PLAN_SOURCE,
  WORLD_ACTION_PLAN_TIMES,
  lingbotPasses,
  planTimeOf,
  timesPi05,
} from '@/lib/world-action-plan-times';
import { legendSeriesIds, seriesEncodingViolations, seriesEncodings } from '../helpers/series-encoding';

const ROUTE = '/world-models/world-action-models/';
const records = citationRecords([WORLD_ACTION_PLAN_SOURCE]);
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);

const rowOf = (id: string) => screen.getByTestId(`world-action-plan-${id}`);
const readoutOf = (id: string) => rowOf(id).querySelector('[data-scene-readout]')!;
const nameOf = (id: string) => rowOf(id).querySelector('[data-chart-label]')!;
/** Where a row's mark sits, whichever shape draws it. */
const markOf = (id: string): [number, number] => {
  const moved = rowOf(id).querySelector('g[transform]')?.getAttribute('transform')?.match(/translate\(([\d.]+) ([\d.]+)\)/);
  if (moved) return [Number(moved[1]), Number(moved[2])];
  const ring = rowOf(id).querySelector('circle')!;
  return [Number(ring.getAttribute('cx')), Number(ring.getAttribute('cy'))];
};

describe('WorldActionPlanTimes data', () => {
  it('keeps the times and chunk lengths as table 5 prints them', () => {
    expect(WORLD_ACTION_PLAN_TIMES.map((r) => [r.id, r.family, r.actions, r.ms])).toEqual([
      ['pi05', 'vla', 50, 63],
      ['x-vla', 'vla', 30, 195],
      ['ge-act', 'wam', 36, 300],
      ['cosmos-policy', 'wam', 16, 390],
      ['lingbot-va-robot', 'wam', 32, 480],
      ['motus', 'hybrid', 16, 1175],
      ['lingbot-va-simulation', 'wam', 32, 5230],
    ]);
  });

  it('states the two multiples of π0.5 that the table prints for the fastest and slowest world action models', () => {
    expect(FASTEST_WAM.id).toBe('ge-act');
    expect(timesPi05(FASTEST_WAM).toFixed(1)).toBe('4.8');
    expect(timesPi05(planTimeOf('lingbot-va-simulation')).toFixed(1)).toBe('83.0');
  });

  it('supports the headline: every model that predicts the scene took longer than both VLAs', () => {
    const slowestVla = Math.max(...WORLD_ACTION_PLAN_TIMES.filter((r) => r.family === 'vla').map((r) => r.ms));
    for (const row of WORLD_ACTION_PLAN_TIMES.filter((r) => r.family !== 'vla')) expect(row.ms).toBeGreaterThan(slowestVla);
  });

  it('supports the caption: eleven times as long with 75 passes as with 8, for chunks of one length', () => {
    const [few, many] = [planTimeOf('lingbot-va-robot'), planTimeOf('lingbot-va-simulation')];
    expect(Math.round(many.ms / few.ms)).toBe(11);
    expect(many.actions).toBe(few.actions);
    expect([lingbotPasses('robot'), lingbotPasses('simulation')]).toEqual([8, 75]);
  });

  it('describes the chart by the shared description rules', () => {
    expect(
      validateChartDescription({
        component: 'WorldActionPlanTimes',
        file: 'components/interactive/world-action-plan-times.tsx',
        route: ROUTE,
        quantityNames: ['milliseconds', 'action chunk'],
        text: WORLD_ACTION_PLAN_DESCRIPTION,
      }),
    ).toEqual([]);
  });
});

describe('WorldActionPlanTimes', () => {
  it('places every time on one tenfold ruler, fastest first', () => {
    render(<WorldActionPlanTimes />, { wrapper: Wrapper });
    const rows = screen.getAllByTestId(/^world-action-plan-(?!times)/);
    expect(rows.map((row) => row.getAttribute('data-ms'))).toEqual(['63', '195', '300', '390', '480', '1175', '5230']);
    const perDecade = (a: string, b: string) =>
      (markOf(b)[0] - markOf(a)[0]) / Math.log10(planTimeOf(b).ms / planTimeOf(a).ms);
    expect(perDecade('pi05', 'ge-act')).toBeCloseTo(perDecade('lingbot-va-robot', 'lingbot-va-simulation'), 0);
    expect(perDecade('x-vla', 'motus')).toBeCloseTo(perDecade('lingbot-va-robot', 'lingbot-va-simulation'), 0);
  });

  it('tells the families apart by shape as well as color', () => {
    const { container } = render(<WorldActionPlanTimes />, { wrapper: Wrapper });
    const marks = WORLD_ACTION_PLAN_TIMES.map((r) => {
      const mark = rowOf(r.id).querySelector('[data-chart-mark]')!;
      return [r.family, mark.getAttribute('data-chart-mark'), mark.getAttribute('data-chart-role')].join(' ');
    });
    expect([...new Set(marks)].sort()).toEqual(['hybrid ring measurement', 'vla cross measurement', 'wam dot highlight']);
    const encodings = seriesEncodings(container);
    expect([encodings.vla.geometries, encodings.wam.geometries, encodings.hybrid.geometries]).toEqual([['line'], ['dot'], ['ring']]);
    expect(seriesEncodingViolations(container)).toEqual([]);
    expect(legendSeriesIds(container)).toEqual(['vla', 'wam']);
    expect(rowOf('motus')).toHaveTextContent('a hybrid of the two');
  });

  it('draws each legend mark at the scale of the marks it explains', () => {
    const { container } = render(<WorldActionPlanTimes />, { wrapper: Wrapper });
    for (const [family, id] of [['vla', 'pi05'], ['wam', 'ge-act']]) {
      const swatch = container.querySelector<HTMLElement>(`[data-legend-series="${family}"] > span`)!;
      const plotted = rowOf(id).querySelector('g[transform]')!.getAttribute('transform')!.match(/scale\(.+?\)/)![0];
      expect(swatch.style.transform, family).toBe(plotted);
    }
  });

  it('sets each name apart from what follows it', () => {
    render(<WorldActionPlanTimes />, { wrapper: Wrapper });
    for (const { id, name } of WORLD_ACTION_PLAN_TIMES) {
      const [strong, ...rest] = nameOf(id).querySelectorAll('tspan');
      expect(strong.getAttribute('font-weight'), id).toBe('600');
      expect(strong.textContent, id).toBe(rest.length ? `${name}, ` : name);
      for (const part of rest) expect(part.getAttribute('font-weight'), id).toBeNull();
    }
  });

  it('sets each name and time right beside its own mark, where no neighbor can claim them', () => {
    render(<WorldActionPlanTimes />, { wrapper: Wrapper });
    for (const { id, name } of WORLD_ACTION_PLAN_TIMES) {
      const [x, y] = markOf(id);
      expect(nameOf(id).textContent, id).toContain(name);
      for (const text of [nameOf(id), readoutOf(id)]) {
        expect(Number(text.getAttribute('y')), id).toBe(y);
        const offset = Number(text.getAttribute('x')) - x;
        expect(Math.abs(offset), id).toBeLessThan(15);
        // Text runs away from the mark: rightward after it, leftward before it.
        expect(text.getAttribute('text-anchor'), id).toBe(offset > 0 ? 'start' : 'end');
      }
    }
  });

  it('prints every time, so nothing waits for a pointer', () => {
    render(<WorldActionPlanTimes />, { wrapper: Wrapper });
    expect(WORLD_ACTION_PLAN_TIMES.map((r) => readoutOf(r.id).textContent)).toEqual(['63', '195', '300', '390', '480', '1,175', '5,230']);
    expect(screen.getByTestId('world-action-plan-times-note')).toHaveTextContent('4.8 times as long as π0.5');
    expect(screen.queryAllByRole('button')).toEqual([]);
  });

  it('states the passes it compares in the caption and on the marks', () => {
    render(<WorldActionPlanTimes />, { wrapper: Wrapper });
    expect(screen.getByText(/took eleven times as long with 75 passes as with 8\./)).toBeInTheDocument();
    expect(nameOf('lingbot-va-robot')).toHaveTextContent('LingBot-VA, 8 passes');
    expect(nameOf('lingbot-va-simulation')).toHaveTextContent('LingBot-VA, 75 passes');
  });

  it('tables every time with its kind and chunk length', () => {
    render(<WorldActionPlanTimes />, { wrapper: Wrapper });
    const rows = [...screen.getByRole('table', { hidden: true }).querySelectorAll('tbody tr')];
    expect(rows.map((row) => [...row.children].map((cell) => cell.textContent))).toEqual([
      ['π0.5 (VLA)', '50', '63'],
      ['X-VLA (VLA)', '30', '195'],
      ['GE-Act (WAM)', '36', '300'],
      ['Cosmos Policy (WAM)', '16', '390'],
      ['LingBot-VA, 8 passes (WAM)', '32', '480'],
      ['MOTUS (hybrid)', '16', '1,175'],
      ['LingBot-VA, 75 passes (WAM)', '32', '5,230'],
    ]);
  });

  it('says in the method what was left out and why', () => {
    render(<WorldActionPlanTimes />, { wrapper: Wrapper });
    expect(screen.queryByTestId('world-action-plan-fast-wam')).toBeNull();
    expect(screen.getByText(/190 ms for Fast-WAM from its own authors/)).toBeInTheDocument();
  });
});

describe('WorldActionPlanTimes served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<Wrapper><WorldActionPlanTimes /></Wrapper>)}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, ROUTE);
    expect(figures).toEqual(['world-action-plan-times']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });

  it('links its one source', () => {
    render(<WorldActionPlanTimes />, { wrapper: Wrapper });
    const links = [...screen.getByTestId('world-action-plan-times-source').querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(['https://arxiv.org/abs/2603.22078']);
  });
});
