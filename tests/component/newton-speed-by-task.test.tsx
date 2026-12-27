import { render, screen, within } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider, type CitationRecord } from '@/components/article/citation-records';
import { NewtonSpeedByTask, placeDots } from '@/components/interactive/newton-speed-by-task';
import { CHART_STROKE } from '@/components/motion/chart';
import { validateChartDescription } from '@/lib/chart-description-rules';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import {
  FASTEST_RATIO,
  MEDIAN_PHYSX_GAIN,
  MEDIAN_RATIO,
  MEDIAN_WITHOUT_ISAAC_SIM,
  NEWTON_SPEED_DESCRIPTION,
  NEWTON_SPEED_SOURCE,
  RATIOS_WITHOUT_ISAAC_SIM,
  SLOWEST_RATIO,
  TASK_FAMILIES,
  TASK_SPEEDS,
  inTimes,
  speedRatio,
} from '@/lib/newton-speed-by-task';

const source: CitationRecord = {
  id: NEWTON_SPEED_SOURCE,
  url: 'https://github.com/isaac-sim/IsaacLab/blob/v3.1.0/docs/source/_static/benchmarks/environment-performance-release.csv',
  title: 'Environment performance, release snapshots',
  label: 'Isaac Lab 2026',
  meta: 'The Isaac Lab Project Developers, 2026',
};
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={[source]}>{children}</CitationRecordsProvider>
);

const speedOf = (id: string) => TASK_SPEEDS.find((task) => task.id === id)!;

describe('NewtonSpeedByTask data', () => {
  it('keeps the speeds as the benchmark file prints them, to the nearest step', () => {
    expect(TASK_SPEEDS).toHaveLength(31);
    expect(new Set(TASK_SPEEDS.map((task) => task.id)).size).toBe(31);
    expect(speedOf('Lift-KukaAllegro')).toMatchObject({ physx: 59_640, newton: 234_679 });
    expect(speedOf('Velocity-Flat-UnitreeGo2')).toMatchObject({ physx: 306_522, newton: 561_776 });
    expect(speedOf('Shadow-Handover-Direct')).toMatchObject({ physx: 136_984, newton: 137_559 });
  });

  it('supports the headline, the caption and the prose beside the figure', () => {
    expect(inTimes(SLOWEST_RATIO)).toBe('1.00');
    expect(SLOWEST_RATIO).toBeGreaterThan(1);
    expect(inTimes(MEDIAN_RATIO)).toBe('1.71');
    expect(inTimes(FASTEST_RATIO)).toBe('3.97');
    const lead = TASK_SPEEDS.filter((task) => task.family === 'arm-and-hand').map(speedRatio);
    const rest = TASK_SPEEDS.filter((task) => task.family !== 'arm-and-hand').map(speedRatio);
    expect(Math.min(...lead)).toBeGreaterThan(3.9);
    expect(Math.max(...rest)).toBeLessThan(2.2);
    const twoHands = TASK_SPEEDS.filter((task) => task.family === 'two-hands');
    expect(twoHands.map((task) => task.id).sort()).toEqual(['Shadow-Handover', 'Shadow-Handover-Direct']);
    for (const task of twoHands) expect(speedRatio(task)).toBeLessThan(1.06);
  });

  it('supports what the page says about PhysX without Isaac Sim', () => {
    expect(speedOf('Shadow-Handover')).toMatchObject({ physxAlone: 157_169 });
    expect(MEDIAN_WITHOUT_ISAAC_SIM.toFixed(1)).toBe('1.5');
    expect(RATIOS_WITHOUT_ISAAC_SIM.filter((ratio) => ratio < 1).map((ratio) => Math.round((1 - ratio) * 100))).toEqual([9, 9]);
    expect(Math.round((MEDIAN_PHYSX_GAIN - 1) * 100)).toBe(10);
  });

  it('describes the chart by the shared description rules', () => {
    expect(
      validateChartDescription({
        component: 'NewtonSpeedByTask',
        file: 'components/interactive/newton-speed-by-task.tsx',
        route: '/rl-sim2real/isaac-lab/',
        quantityNames: ['training speed', 'tasks'],
        text: NEWTON_SPEED_DESCRIPTION,
      }),
    ).toEqual([]);
    expect(NEWTON_SPEED_DESCRIPTION).toContain('Allegro hand ran 3.93 to 3.97 times as fast');
  });
});

describe('NewtonSpeedByTask', () => {
  it('draws one dot per task, one row per kind of robot', () => {
    const { container } = render(<NewtonSpeedByTask />, { wrapper: Wrapper });
    expect(container.querySelectorAll('[data-task]')).toHaveLength(31);
    for (const family of TASK_FAMILIES) {
      const row = screen.getByTestId(`speed-row-${family.id}`);
      expect(row).toHaveTextContent(family.label);
      expect(row.querySelectorAll('[data-task]')).toHaveLength(TASK_SPEEDS.filter((task) => task.family === family.id).length);
    }
  });

  it('never hides one dot behind another', () => {
    for (const family of TASK_FAMILIES) {
      const dots = placeDots(TASK_SPEEDS.filter((task) => task.family === family.id));
      dots.forEach((a, i) =>
        dots.slice(i + 1).forEach((b) => {
          expect(Math.hypot(a.cx - b.cx, a.dy - b.dy)).toBeGreaterThanOrEqual(CHART_STROKE.markerRadius * 2);
        }),
      );
    }
  });

  it('gives the accent to the arm with a hand alone', () => {
    const { container } = render(<NewtonSpeedByTask />, { wrapper: Wrapper });
    const accented = [...container.querySelectorAll('[data-chart-role="highlight"]')].map((mark) => mark.closest('[data-task]')?.getAttribute('data-task'));
    expect(accented.sort()).toEqual(['Lift-KukaAllegro', 'Reorient-KukaAllegro']);
    expect(container.querySelectorAll('[data-figure-annotation]')).toHaveLength(1);
  });

  it('is described in words and repeats every number in a table', () => {
    render(<NewtonSpeedByTask />, { wrapper: Wrapper });
    expect(screen.getByRole('img', { name: 'Training speed in Newton against PhysX for 31 Isaac Lab tasks' })).toHaveAccessibleDescription(NEWTON_SPEED_DESCRIPTION);
    const rows = within(screen.getByRole('table', { hidden: true })).getAllByRole('row', { hidden: true }).slice(1).map((row) => [...row.children].map((cell) => cell.textContent));
    expect(rows).toHaveLength(31);
    expect(rows).toContainEqual(['Isaac-Lift-KukaAllegro', '59,640', '234,679', '3.93']);
  });

  it('links its one source', () => {
    render(<NewtonSpeedByTask />, { wrapper: Wrapper });
    const links = screen.getByTestId('newton-speed-by-task-source').querySelectorAll('a');
    expect([...links].map((a) => a.getAttribute('href'))).toEqual([source.url]);
  });
});

describe('NewtonSpeedByTask served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<Wrapper><NewtonSpeedByTask /></Wrapper>)}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/rl-sim2real/isaac-lab/');
    expect(figures).toEqual(['newton-speed-by-task']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });

  it('needs no pointer and has no control', () => {
    expect(new JSDOM(html).window.document.querySelectorAll('button, input, select')).toHaveLength(0);
  });
});
