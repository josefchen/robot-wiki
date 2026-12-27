import { render, screen, within } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { RoboticsGrowth2026 } from '@/components/interactive/robotics-growth-2026';
import { validateChartDescription } from '@/lib/chart-description-rules';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { GROWTH_DESCRIPTION, GROWTH_ROWS, GROWTH_SOURCES, HUMANOIDS_PER_FACTORY_ROBOTS } from '@/lib/robotics-growth-2026';
import { widgetCitationRecords } from '@/lib/widget-citations';
import { seriesEncodingViolations } from '../helpers/series-encoding';

const ROUTE = '/frontier/robotics-in-2026/';
const records = widgetCitationRecords('RoboticsGrowth2026');
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);
const renderFigure = () => render(<RoboticsGrowth2026 />, { wrapper: Wrapper });
const barWidth = (id: string) => Number(screen.getByTestId(`growth-${id}`).querySelector('rect')?.getAttribute('width'));
const words = (text: string) => text.trim().split(/\s+/).length;

describe('RoboticsGrowth2026 data', () => {
  it('keeps both counts and the growth between them', () => {
    expect(GROWTH_ROWS.map((row) => [row.id, row.earlier, row.later, row.growthPercent])).toEqual([
      ['humanoids', 3_700, 16_500, 347],
      ['ground-robot-missions', 7_511, 31_769, 323],
      ['delivery-robots', 312, 917, 194],
      ['waymo-rides', 400_000, 925_000, 130],
      ['robot-dogs', 14_800, 26_000, 75],
      ['surgical-robots', 427, 546, 28],
      ['factory-orders', 8_806, 10_989, 25],
    ]);
    expect(GROWTH_ROWS.filter((row) => row.implied).map((row) => row.id)).toEqual(['humanoids']);
  });

  it('has a growth rate that the two counts give back, within their rounding', () => {
    for (const row of GROWTH_ROWS) {
      expect(Math.abs((row.later / row.earlier - 1) * 100 - row.growthPercent), row.id).toBeLessThan(2);
    }
  });

  it('supports the headline: every traveling count outgrew every other one', () => {
    const of = (group: string) => GROWTH_ROWS.filter((row) => row.group === group).map((row) => row.growthPercent);
    expect(Math.min(...of('travel'))).toBeGreaterThan(Math.max(...of('stay')));
  });

  it('works out one quarter of humanoids against five million factory robots', () => {
    expect(HUMANOIDS_PER_FACTORY_ROBOTS).toBe(0.3);
  });

  it('describes the chart by the shared description rules', () => {
    expect(
      validateChartDescription({
        component: 'RoboticsGrowth2026',
        file: 'components/interactive/robotics-growth-2026.tsx',
        route: ROUTE,
        quantityNames: ['growth', 'count'],
        text: GROWTH_DESCRIPTION,
      }),
    ).toEqual([]);
    expect(GROWTH_DESCRIPTION).toContain('Waymo rides in a week about 130% and robot dogs shipped in half a year 75%');
  });
});

describe('RoboticsGrowth2026', () => {
  it('leads with a short kicker, headline and caption', () => {
    const { container } = renderFigure();
    const text = (part: string) => container.querySelector(`[data-figure-${part}]`)?.textContent ?? '';
    expect(text('title')).toBe('Robots that travel grew faster than robots that stay put');
    expect(text('caption')).toBe(
      'Small starts flatter growth: the 16,500 humanoids shipped in one quarter equal 0.3% of the five million factory robots in use.',
    );
    expect(words(text('kicker'))).toBeLessThanOrEqual(6);
    expect(words(text('title'))).toBeLessThanOrEqual(10);
    expect(words(text('caption'))).toBeLessThanOrEqual(25);
  });

  it('draws every bar to one scale and prints its growth', () => {
    renderFigure();
    const perPercent = barWidth('humanoids') / 347;
    for (const row of GROWTH_ROWS) {
      expect(barWidth(row.id) / row.growthPercent, row.id).toBeCloseTo(perPercent, 1);
      expect(screen.getByTestId(`growth-${row.id}`)).toHaveTextContent(`${row.growthPercent}%`);
    }
  });

  it('gives the accent and the one note to the humanoids', () => {
    const { container } = renderFigure();
    const accented = [...container.querySelectorAll('[data-chart-role="highlight"]')].map((mark) => mark.closest('[data-series]')?.getAttribute('data-series'));
    expect(accented).toEqual(['humanoids']);
    expect(screen.getByTestId('growth-lead-note')).toHaveTextContent('from about 3,700');
  });

  it('is described in words and repeats both counts in a table', () => {
    renderFigure();
    expect(screen.getByRole('img', { name: /Growth in seven counts/ })).toHaveAccessibleDescription(GROWTH_DESCRIPTION);
    const rows = within(screen.getByRole('table', { hidden: true })).getAllByRole('row', { hidden: true }).slice(1);
    expect(rows).toHaveLength(GROWTH_ROWS.length);
    expect([...rows[3].children].map((cell) => cell.textContent)).toEqual([
      'Waymo rides in a week', 'about 400,000, February 2026', 'over 925,000, December 2026', 'about 130%', 'Waymo',
    ]);
  });

  it('links every source', () => {
    renderFigure();
    const links = [...screen.getByTestId('robotics-growth-2026-source').querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(GROWTH_SOURCES.map((id) => records.find((record) => record.id === id)?.url));
    expect(links).not.toContain(undefined);
  });

  it('tells every series apart without color', () => {
    const { container } = renderFigure();
    expect(seriesEncodingViolations(container)).toEqual([]);
  });
});

describe('RoboticsGrowth2026 served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<Wrapper><RoboticsGrowth2026 /></Wrapper>)}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, ROUTE);
    expect(figures).toEqual(['robotics-growth-2026']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });
});
