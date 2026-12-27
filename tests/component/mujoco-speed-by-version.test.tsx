import { render, screen, within } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider, type CitationRecord } from '@/components/article/citation-records';
import { MujocoSpeedByVersion } from '@/components/interactive/mujoco-speed-by-version';
import { validateChartDescription } from '@/lib/chart-description-rules';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import {
  LARGEST_SPEEDUP,
  MEDIAN_SPEEDUP,
  MUJOCO_SPEED_DESCRIPTION,
  MUJOCO_SPEED_SOURCE,
  SCENE_SPEEDS,
  SMALLEST_SPEEDUP,
  inTimes,
  shareFrom41,
  speedup,
} from '@/lib/mujoco-speed-by-version';

const source: CitationRecord = {
  id: MUJOCO_SPEED_SOURCE,
  url: 'https://github.com/kevinzakka/mjbench/tree/b074431f95d4c415e05e9615cfee202e56984658',
  title: 'mjbench',
  label: 'Zakka 2026',
  meta: 'Kevin Zakka, 2026',
};
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={[source]}>{children}</CitationRecordsProvider>
);

const scene = (id: string) => SCENE_SPEEDS.find((row) => row.id === id)!;

describe('MujocoSpeedByVersion data', () => {
  it('keeps the ratios and step rates of the benchmark files', () => {
    expect(SCENE_SPEEDS).toHaveLength(9);
    expect(new Set(SCENE_SPEEDS.map((row) => row.id)).size).toBe(9);
    expect(scene('humanoid')).toMatchObject({ relativeTime: [1.1475, 1.1278, 0.6633, 0.5871], perSecond: 70_597 });
    expect(scene('go1_terrain')).toMatchObject({ relativeTime: [1.617, 1.6223, 0.7016, 0.6388], perSecond: 66_355 });
  });

  it('lists the scenes by their gain in 4.2, largest first', () => {
    const gains = SCENE_SPEEDS.map((row) => speedup(row, '4.2'));
    expect(gains).toEqual([...gains].sort((a, b) => b - a));
  });

  it('supports the headline, the caption and the prose beside the figure', () => {
    expect(inTimes(MEDIAN_SPEEDUP['4.0'])).toBe('1.05');
    expect(inTimes(MEDIAN_SPEEDUP['4.1'])).toBe('1.69');
    expect(inTimes(MEDIAN_SPEEDUP['4.2'])).toBe('1.97');
    expect(SMALLEST_SPEEDUP.toFixed(1)).toBe('1.7');
    expect(LARGEST_SPEEDUP.toFixed(1)).toBe('2.6');
    const most = SCENE_SPEEDS.filter((row) => shareFrom41(row) > 0.5);
    expect(most).toHaveLength(7);
    expect(SCENE_SPEEDS.filter((row) => !most.includes(row)).map((row) => row.id)).toEqual(['boxpile', 'ms_human_walk']);
  });

  it('describes the chart by the shared description rules', () => {
    expect(
      validateChartDescription({
        component: 'MujocoSpeedByVersion',
        file: 'components/interactive/mujoco-speed-by-version.tsx',
        route: '/rl-sim2real/mujoco/',
        quantityNames: ['simulation speed', 'scenes'],
        text: MUJOCO_SPEED_DESCRIPTION,
      }),
    ).toEqual([]);
    expect(MUJOCO_SPEED_DESCRIPTION).toContain('version 4.2 1.97 times');
  });
});

describe('MujocoSpeedByVersion', () => {
  it('draws one row per scene, with a mark for each version in order', () => {
    render(<MujocoSpeedByVersion />, { wrapper: Wrapper });
    for (const row of SCENE_SPEEDS) {
      const drawn = screen.getByTestId(`scene-row-${row.id}`);
      expect(drawn).toHaveTextContent(row.label);
      const at = (version: string) => {
        const mark = drawn.querySelector(`[data-version="${version}"]`)!;
        return Number((mark.matches('circle') ? mark : mark.querySelector('circle')!).getAttribute('cx'));
      };
      expect(at('4.1')).toBeGreaterThan(at('4.0'));
      expect(at('4.2')).toBeGreaterThan(at('4.1'));
    }
  });

  it('gives the accent to version 4.2 alone and carries one note', () => {
    const { container } = render(<MujocoSpeedByVersion />, { wrapper: Wrapper });
    const accented = [...container.querySelectorAll('[data-chart-mark][data-chart-role="highlight"]')];
    expect(accented).toHaveLength(9);
    for (const mark of accented) expect(mark.closest('[data-version]')).toHaveAttribute('data-version', '4.2');
    expect(container.querySelectorAll('[data-figure-annotation]')).toHaveLength(1);
  });

  it('is described in words and repeats every number in a table', () => {
    render(<MujocoSpeedByVersion />, { wrapper: Wrapper });
    expect(screen.getByRole('img', { name: 'Speed of nine scenes in MuJoCo 4.0, 4.1 and 4.2 against version 3.17' })).toHaveAccessibleDescription(MUJOCO_SPEED_DESCRIPTION);
    const rows = within(screen.getByRole('table', { hidden: true })).getAllByRole('row', { hidden: true }).slice(1).map((row) => [...row.children].map((cell) => cell.textContent));
    expect(rows).toHaveLength(9);
    expect(rows).toContainEqual(['Two robot arms and a pot', '1.05', '1.69', '1.97', '38,431']);
  });

  it('links its one source', () => {
    render(<MujocoSpeedByVersion />, { wrapper: Wrapper });
    const links = screen.getByTestId('mujoco-speed-by-version-source').querySelectorAll('a');
    expect([...links].map((a) => a.getAttribute('href'))).toEqual([source.url]);
  });
});

describe('MujocoSpeedByVersion served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<Wrapper><MujocoSpeedByVersion /></Wrapper>)}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/rl-sim2real/mujoco/');
    expect(figures).toEqual(['mujoco-speed-by-version']);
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
