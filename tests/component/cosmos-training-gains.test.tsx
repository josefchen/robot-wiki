import { render, screen, within } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider, type CitationRecord } from '@/components/article/citation-records';
import { CosmosTrainingGains } from '@/components/interactive/cosmos-training-gains';
import { validateChartDescription } from '@/lib/chart-description-rules';
import {
  COSMOS_TRAINING_GAINS,
  COSMOS_TRAINING_GAINS_DESCRIPTION,
  COSMOS_TRAINING_GAINS_SOURCES,
  gainOf,
  percent,
  pointsGained,
} from '@/lib/cosmos-training-gains';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';

const ROUTE = '/world-models/nvidia-cosmos/';
const records: CitationRecord[] = [
  ['https://arxiv.org/abs/2511.00062', 'World Simulation with Video Foundation Models for Physical AI', 'NVIDIA 2025'],
  ['https://github.com/nvidia-cosmos/cosmos-cookbook', 'Cosmos Transfer Sim2Real for Robotics Navigation Tasks', 'Dzhumamuratova et al. 2025'],
  ['https://arxiv.org/abs/2610.28432', 'Physical AI for Intralogistics', 'Abi Hana et al. 2026'],
  ['https://arxiv.org/abs/2601.05241', 'RoboVIP', 'Wang et al. 2026'],
].map(([url, title, label], i) => ({ id: COSMOS_TRAINING_GAINS_SOURCES[i], url, title, label, meta: label }));

const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);
const renderFigure = () => render(<CosmosTrainingGains />, { wrapper: Wrapper });

describe('CosmosTrainingGains data', () => {
  it('keeps every pair as its source prints it', () => {
    expect(COSMOS_TRAINING_GAINS.map((row) => [row.id, percent(row.without), percent(row.withCosmos)])).toEqual([
      ['nvidia-arm', '17%', '80%'],
      ['nvidia-mobile', '54%', '91%'],
      ['shanghai-clutter', '0%', '30%'],
      ['idealworks', '83%', '92%'],
      ['shanghai-clear', '70%', '30%'],
    ]);
  });

  it('averages the four warehouse scenarios to the success and gain the paper reports', () => {
    expect(gainOf('idealworks').withCosmos).toBeCloseTo(91.7, 0);
    expect(Math.abs(gainOf('idealworks').withCosmos - 91.7)).toBeLessThanOrEqual(0.051);
    expect(Math.abs(pointsGained(gainOf('idealworks')) - 8.8)).toBeLessThanOrEqual(0.051);
  });

  it('supports the headline, the note and the order of the rows', () => {
    const gains = COSMOS_TRAINING_GAINS.map(pointsGained);
    expect(gains).toEqual([...gains].sort((a, b) => b - a));
    expect(COSMOS_TRAINING_GAINS.slice(0, 2).every((row) => row.tester === 'NVIDIA')).toBe(true);
    expect(COSMOS_TRAINING_GAINS.slice(2).some((row) => row.tester === 'NVIDIA')).toBe(false);
    expect(gains.filter((gain) => gain < 0)).toHaveLength(1);
  });

  it('describes the chart by the shared description rules', () => {
    expect(
      validateChartDescription({
        component: 'CosmosTrainingGains',
        file: 'components/interactive/cosmos-training-gains.tsx',
        route: ROUTE,
        quantityNames: ['success', 'physical robots'],
        text: COSMOS_TRAINING_GAINS_DESCRIPTION,
      }),
    ).toEqual([]);
    expect(COSMOS_TRAINING_GAINS_DESCRIPTION).toContain('a two-armed robot rose from 17% to 80%');
    expect(COSMOS_TRAINING_GAINS_DESCRIPTION).toContain('fell from 70% to 30% on a clear one');
  });
});

describe('CosmosTrainingGains', () => {
  it('keeps the headline within ten words and the caption within 25', () => {
    const { container } = renderFigure();
    const words = (selector: string) => container.querySelector(selector)!.textContent!.trim().split(/\s+/).length;
    expect(words('[data-figure-title]')).toBeLessThanOrEqual(10);
    expect(words('[data-figure-caption]')).toBeLessThanOrEqual(25);
  });

  it('names the tester and the test on every row and prints both values', () => {
    renderFigure();
    for (const row of COSMOS_TRAINING_GAINS) {
      const group = screen.getByTestId(`cosmos-gain-${row.id}`);
      expect(group).toHaveTextContent(`${row.tester}, ${row.test}`);
      expect([...group.querySelectorAll('[data-scene-readout]')].map((node) => node.textContent)).toEqual([
        percent(row.without),
        percent(row.withCosmos),
      ]);
    }
  });

  it('places every result on one scale', () => {
    renderFigure();
    // The ring carries its place itself; the dot's place is on the group that enlarges it.
    const at = (id: string, mark: 'ring' | 'dot') => {
      const node = screen.getByTestId(`cosmos-gain-${id}`).querySelector(`[data-chart-mark="${mark}"]`)!;
      return Number(mark === 'ring' ? node.getAttribute('cx') : node.parentElement!.getAttribute('transform')!.match(/translate\(([\d.]+)/)![1]);
    };
    expect(at('shanghai-clutter', 'dot')).toBe(at('shanghai-clear', 'dot'));
    const perPoint = (at('shanghai-clear', 'ring') - at('shanghai-clutter', 'ring')) / 70;
    expect(at('nvidia-arm', 'dot') - at('shanghai-clutter', 'ring')).toBeCloseTo(80 * perPoint, 1);
  });

  it('gives the accent to the one test where success fell', () => {
    const { container } = renderFigure();
    const accented = [...container.querySelectorAll('[data-chart-mark="dot"][data-chart-role="highlight"]')].map((mark) =>
      mark.closest('[data-series]')?.getAttribute('data-series'),
    );
    expect(accented).toEqual(['shanghai-clear']);
    expect(container.querySelectorAll('[data-figure-annotation]')).toHaveLength(1);
  });

  it('is an image with a description and a table, and has nothing to operate', () => {
    const { container } = renderFigure();
    expect(
      screen.getByRole('img', { name: 'Success on five physical robot tests without and with Cosmos video in the training data' }),
    ).toHaveAccessibleDescription(COSMOS_TRAINING_GAINS_DESCRIPTION);
    expect(container.querySelectorAll('button, input, select, [role="slider"]')).toHaveLength(0);
    const rows = within(screen.getByRole('table', { hidden: true })).getAllByRole('row', { hidden: true }).slice(1);
    expect(rows.map((row) => [...row.children].map((cell) => cell.textContent))).toEqual(
      COSMOS_TRAINING_GAINS.map((row) => [`${row.tester}, ${row.test}`, row.runs, percent(row.without), percent(row.withCosmos)]),
    );
  });

  it('links its four sources once each', () => {
    renderFigure();
    const links = [...screen.getByTestId('cosmos-training-gains-source').querySelectorAll('a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(records.map((record) => record.url));
  });
});

describe('CosmosTrainingGains served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(
    <Wrapper>
      <CosmosTrainingGains />
    </Wrapper>,
  )}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, ROUTE);
    expect(figures).toEqual(['cosmos-training-gains']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });
});
