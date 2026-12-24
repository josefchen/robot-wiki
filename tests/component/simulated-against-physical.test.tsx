import { render, screen, within } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider, type CitationRecord } from '@/components/article/citation-records';
import { SimulatedAgainstPhysical } from '@/components/interactive/simulated-against-physical';
import { validateChartDescription } from '@/lib/chart-description-rules';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import {
  ROBOT_TRIALS,
  SIMULATED_AGAINST_PHYSICAL_DESCRIPTION,
  SIMULATED_AGAINST_PHYSICAL_SOURCES,
  TASK_SUCCESS,
  TIED_SCORE,
} from '@/lib/simulated-against-physical';

const records: CitationRecord[] = [
  {
    id: SIMULATED_AGAINST_PHYSICAL_SOURCES[0],
    url: 'https://arxiv.org/abs/2612.27965',
    title: 'Time-Aligned Sim-Real Co-Training and Guarded Execution for Dual-Arm Manipulation',
    label: 'Li et al. 2026',
    meta: 'Wenhao Li, Yurong Liu, Kai Kang et al., arXiv preprint, 2026',
  },
  {
    id: SIMULATED_AGAINST_PHYSICAL_SOURCES[1],
    url: 'https://robosyn-bench.net/#/leaderboard',
    title: 'RoboSynChallenge Leaderboard',
    label: 'RoboSynChallenge 2026',
    meta: 'RoboSynChallenge organizers, 2026',
  },
];
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);
const renderFigure = () => render(<SimulatedAgainstPhysical />, { wrapper: Wrapper });

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const dotOf = (id: string) => screen.getByTestId(`task-${id}`).querySelector('circle')!;
const at = (id: string, axis: 'cx' | 'cy') => Number(dotOf(id).getAttribute(axis));

describe('SimulatedAgainstPhysical data', () => {
  it('keeps every task as the paper and the leaderboard print it', () => {
    expect(TASK_SUCCESS.map((task) => [task.task, task.simulated, task.robot, task.bestFinalist])).toEqual([
      ['Water pouring', 94, 0, 75],
      ['Mixer operating', 94, 10, 75],
      ['Click bell', 89, 35, 100],
      ['Manipulate pipette', 66, 15, 75],
      ['Handle basket', 94, 45, 100],
      ['Items handover', 52, 5, 100],
      ['Item assembly', 33, 0, 30],
      ['Table rearrangement', 76, 65, 100],
      ['Drawer open and place', 81, 85, 85],
      ['Sample loading', 5, 10, 75],
    ]);
  });

  it('averages to the totals the paper reports', () => {
    expect(mean(TASK_SUCCESS.map((task) => task.simulated))).toBeCloseTo(68.4, 5);
    expect(mean(TASK_SUCCESS.map((task) => task.robot))).toBeCloseTo(27, 5);
    // 54 successes in 200 robot trials, and every rate is a whole number of the 20.
    const successes = TASK_SUCCESS.map((task) => (task.robot * ROBOT_TRIALS) / 100);
    expect(successes.every(Number.isInteger)).toBe(true);
    expect(successes.reduce((sum, value) => sum + value, 0)).toBe(54);
  });

  it('supports the caption, the ordering and the note on small samples', () => {
    expect(TASK_SUCCESS.filter((task) => task.robot < task.simulated)).toHaveLength(8);
    expect(TASK_SUCCESS.filter((task) => task.simulated === TIED_SCORE)).toHaveLength(3);
    const lost = TASK_SUCCESS.map((task) => task.simulated - task.robot);
    expect(lost).toEqual([...lost].sort((a, b) => b - a));
    // The highest true rate that leaves zero of 20 with a 5% chance.
    expect(1 - 0.05 ** (1 / ROBOT_TRIALS)).toBeCloseTo(0.14, 2);
  });

  it('describes the chart by the shared description rules', () => {
    expect(
      validateChartDescription({
        component: 'SimulatedAgainstPhysical',
        file: 'components/interactive/simulated-against-physical.tsx',
        route: '/data-hardware/robot-benchmarks/',
        quantityNames: ['simulated trials', 'on the robot'],
        text: SIMULATED_AGAINST_PHYSICAL_DESCRIPTION,
      }),
    ).toEqual([]);
  });
});

describe('SimulatedAgainstPhysical', () => {
  it('leads with the kicker, the headline and a caption under 25 words', () => {
    const { container } = renderFigure();
    expect(container.querySelector('[data-figure-kicker]')).toHaveTextContent('One policy, ten contest tasks');
    expect(container.querySelector('[data-figure-title]')).toHaveTextContent('High simulated scores hid failures on the robot');
    const caption = container.querySelector('[data-figure-caption]')?.textContent ?? '';
    expect(caption).toBe(
      'Eight of ten tasks did worse on the robot, and their simulated scores gave little warning of which would fail.',
    );
    expect(caption.split(/\s+/).length).toBeLessThanOrEqual(25);
  });

  it('places every task on one scale for both axes', () => {
    const { container } = renderFigure();
    for (const task of TASK_SUCCESS) {
      const group = screen.getByTestId(`task-${task.id}`);
      expect(group).toHaveTextContent(task.label);
      expect(group).toHaveAttribute('data-simulated', String(task.simulated));
      expect(group).toHaveAttribute('data-robot', String(task.robot));
    }
    const across = (at('water-pouring', 'cx') - at('sample-loading', 'cx')) / (94 - 5);
    const up = (at('water-pouring', 'cy') - at('drawer', 'cy')) / (85 - 0);
    expect(across).toBeCloseTo(up, 1);
    expect(container.querySelector('svg')?.outerHTML).not.toMatch(/NaN|Infinity/);
  });

  it('draws a task below the dashed line exactly when the robot did worse', () => {
    renderFigure();
    const line = screen.getByTestId('equal-success').querySelector('path, line, polyline')!;
    expect(line.getAttribute('stroke-dasharray')).toBeTruthy();
    expect(screen.getByTestId('equal-success')).toHaveTextContent('equal success');
    // A point on the line has the same distance from the zero corner on both axes.
    const zeroX = at('sample-loading', 'cx') - (5 * (at('water-pouring', 'cx') - at('sample-loading', 'cx'))) / 89;
    const zeroY = at('water-pouring', 'cy');
    for (const task of TASK_SUCCESS) {
      const below = zeroY - at(task.id, 'cy') < at(task.id, 'cx') - zeroX;
      expect(below).toBe(task.robot < task.simulated);
    }
  });

  it('gives the accent to the three tasks that tie in simulation, with their robot results', () => {
    const { container } = renderFigure();
    const accented = [...container.querySelectorAll('circle[data-chart-role="highlight"]')].map((mark) =>
      mark.closest('[data-series]')?.getAttribute('data-series'),
    );
    expect(accented).toEqual(['water-pouring', 'mixer-operating', 'handle-basket']);
    expect(screen.getByTestId('task-water-pouring')).toHaveTextContent('Water pouring, 0%');
    expect(screen.getByTestId('task-mixer-operating')).toHaveTextContent('Mixer operating, 10%');
    expect(screen.getByTestId('task-handle-basket')).toHaveTextContent('Handle basket, 45%');
    const notes = container.querySelectorAll('[data-figure-annotation]');
    expect(notes).toHaveLength(1);
    expect(notes[0]).toHaveTextContent('Three tasks scored 94% in simulation');
  });

  it('keeps the names of tasks five points apart a full line from each other', () => {
    const { container } = renderFigure();
    const row = (id: string) => Number(container.querySelector(`[data-series-label-for="${id}"]`)!.getAttribute('y'));
    expect(row('mixer-operating') - row('manipulate-pipette')).toBeGreaterThanOrEqual(18);
    expect(row('items-handover') - row('sample-loading')).toBeGreaterThanOrEqual(18);
  });

  it('says in the method that one of the tied scores depends on the machine', () => {
    const { container } = renderFigure();
    expect(container).toHaveTextContent('handle basket scored 11%, against 90% on the authors’ machine.');
  });

  it('needs no control or hover: the chart is an image with a description and a table', () => {
    const { container } = renderFigure();
    const stage = screen.getByRole('img', { name: 'Success in simulation against success on the robot for ten tasks' });
    expect(stage).toHaveAccessibleDescription(SIMULATED_AGAINST_PHYSICAL_DESCRIPTION);
    expect(stage.querySelector('title')).toBeNull();
    expect(container.querySelectorAll('button, input, select, [role="slider"]')).toHaveLength(0);
    const table = screen.getByRole('table', { hidden: true });
    const rows = within(table)
      .getAllByRole('row', { hidden: true })
      .slice(1)
      .map((row) => [...row.children].map((cell) => cell.textContent));
    expect(rows).toEqual(
      TASK_SUCCESS.map((task) => [task.task, `${task.simulated}%`, `${task.robot}%`, `${task.bestFinalist}%`]),
    );
  });

  it('links the paper and the leaderboard once each', () => {
    renderFigure();
    const links = [...screen.getByTestId('simulated-against-physical-source').querySelectorAll('a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(records.map((record) => record.url));
  });
});

describe('SimulatedAgainstPhysical served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(
    <Wrapper>
      <SimulatedAgainstPhysical />
    </Wrapper>,
  )}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/data-hardware/robot-benchmarks/');
    expect(figures).toEqual(['simulated-against-physical']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });
});
