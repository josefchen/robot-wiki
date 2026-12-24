import { render, screen, within } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider, type CitationRecord } from '@/components/article/citation-records';
import { HomeRobotShipments } from '@/components/interactive/home-robot-shipments';
import { validateChartDescription } from '@/lib/chart-description-rules';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import {
  HOME_ROBOT_SHIPMENTS,
  HOME_SHIPMENTS_DESCRIPTION,
  HOME_SHIPMENTS_SOURCE,
  HOME_SHIPMENTS_TOTAL,
  NAMED_MILLIONS,
  NOT_ITEMIZED_MILLIONS,
} from '@/lib/home-robot-shipments';

const source: CitationRecord = {
  id: HOME_SHIPMENTS_SOURCE,
  url: 'https://www.idc.com/resource-center/blog/global-home-cleaning-robot-market-2025/',
  title: 'Global Home Cleaning Robot Market 2025: Chinese Brands Dominate as Lawn, Window, and Pool Robots Surge',
  label: 'Zhao 2026',
  meta: 'Claire Zhao, IDC blog, March 2026',
};
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={[source]}>{children}</CitationRecordsProvider>
);

const barOf = (id: string) => screen.getByTestId(`home-robots-${id}`).querySelector('rect')!;

describe('HomeRobotShipments data', () => {
  it('keeps the counts and changes as IDC prints them', () => {
    expect(HOME_ROBOT_SHIPMENTS.map((kind) => [kind.id, kind.millions, kind.changePercent])).toEqual([
      ['vacuums', 24.12, 17.1], ['pool-cleaners', 2.75, undefined], ['window-cleaners', 2.37, 70.4], ['mowers', 1.99, 63.8],
    ]);
    expect(HOME_SHIPMENTS_TOTAL).toEqual({ millions: 32.72, changePercent: 20.1 });
  });

  it('leaves the rest of the total as the part IDC does not itemize', () => {
    expect(NAMED_MILLIONS).toBe(31.23);
    expect(NOT_ITEMIZED_MILLIONS).toBe(1.49);
  });

  it('supports nearly three in four and shipped by the million', () => {
    const vacuums = 24.12 / 32.72;
    expect(vacuums).toBeGreaterThan(0.73);
    expect(vacuums).toBeLessThan(0.75);
    expect(HOME_ROBOT_SHIPMENTS.every((kind) => kind.millions > 1)).toBe(true);
  });

  it('describes the chart by the shared description rules', () => {
    expect(
      validateChartDescription({
        component: 'HomeRobotShipments',
        file: 'components/interactive/home-robot-shipments.tsx',
        route: '/adjacent/home-robots/',
        quantityNames: ['home cleaning robots', 'shipped'],
        text: HOME_SHIPMENTS_DESCRIPTION,
      }),
    ).toEqual([]);
    expect(HOME_SHIPMENTS_DESCRIPTION).toContain(
      'robot vacuums 24.12, in-ground pool cleaners 2.75, window cleaners 2.37 and lawn mowers 1.99',
    );
  });
});

describe('HomeRobotShipments', () => {
  it('draws every kind to one scale, longest first', () => {
    render(<HomeRobotShipments />, { wrapper: Wrapper });
    const rows = screen.getAllByTestId(/^home-robots-/);
    expect(rows.map((row) => row.getAttribute('data-millions'))).toEqual(['24.12', '2.75', '2.37', '1.99', '1.49']);
    const perMillion = HOME_ROBOT_SHIPMENTS.map((kind) => Number(barOf(kind.id).getAttribute('width')) / kind.millions);
    for (const units of perMillion) expect(units).toBeCloseTo(perMillion[0], 1);
  });

  it('outlines and names the part IDC does not itemize', () => {
    render(<HomeRobotShipments />, { wrapper: Wrapper });
    const rest = screen.getByTestId('home-robots-not-itemized');
    expect(rest).toHaveTextContent('Not itemized by IDC');
    expect(rest).toHaveTextContent('1.49');
    expect(barOf('not-itemized')).toHaveAttribute('fill', 'none');
    for (const kind of HOME_ROBOT_SHIPMENTS) expect(barOf(kind.id)).not.toHaveAttribute('fill', 'none');
  });

  it('gives the accent to vacuums alone', () => {
    const { container } = render(<HomeRobotShipments />, { wrapper: Wrapper });
    const accented = [...container.querySelectorAll('[data-chart-role="highlight"]')].map((mark) => mark.closest('[data-series]')?.getAttribute('data-series'));
    expect(accented).toEqual(['vacuums']);
    expect(container.querySelectorAll('[data-figure-annotation]')).toHaveLength(1);
  });

  it('is described in words and repeats every number in a table', () => {
    render(<HomeRobotShipments />, { wrapper: Wrapper });
    expect(screen.getByRole('img', { name: 'Home cleaning robots shipped in 2025, by kind' })).toHaveAccessibleDescription(HOME_SHIPMENTS_DESCRIPTION);
    const table = screen.getByRole('table', { hidden: true });
    const rows = within(table).getAllByRole('row', { hidden: true }).slice(1).map((row) => [...row.children].map((cell) => cell.textContent));
    expect(rows).toEqual([
      ['Robot vacuums', '24.12', 'up 17.1%'],
      ['In-ground pool cleaners', '2.75', 'not disclosed'],
      ['Window cleaners', '2.37', 'up 70.4%'],
      ['Lawn mowers', '1.99', 'up 63.8%'],
      ['Not itemized by IDC', '1.49', 'not disclosed'],
      ['Total', '32.72', 'up 20.1%'],
    ]);
  });

  it('links its one source', () => {
    render(<HomeRobotShipments />, { wrapper: Wrapper });
    const links = screen.getByTestId('home-robot-shipments-source').querySelectorAll('a');
    expect([...links].map((a) => a.getAttribute('href'))).toEqual([source.url]);
  });
});

describe('HomeRobotShipments served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<Wrapper><HomeRobotShipments /></Wrapper>)}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/adjacent/home-robots/');
    expect(figures).toEqual(['home-robot-shipments']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });

  it('needs no pointer: it serves every value as text, with no control', () => {
    const { document } = new JSDOM(html).window;
    const stage = document.querySelector('[data-figure-stage]')!;
    for (const value of ['24.12', '2.75', '2.37', '1.99', '1.49']) expect(stage.textContent).toContain(value);
    expect(document.querySelectorAll('button, input, select')).toHaveLength(0);
  });
});
