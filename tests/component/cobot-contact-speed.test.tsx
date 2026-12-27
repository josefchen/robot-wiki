import { render, screen, within } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider, type CitationRecord } from '@/components/article/citation-records';
import { CobotContactSpeed } from '@/components/interactive/cobot-contact-speed';
import { validateChartDescription } from '@/lib/chart-description-rules';
import {
  COBOT_ARMS,
  COBOT_CONTACT_SPEED_DESCRIPTION,
  COBOT_CONTACT_SPEED_SOURCES,
  contactSpeedLimit,
  emptyArmLimitCm,
  robotMassKg,
} from '@/lib/cobot-contact-speed';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';

const records: CitationRecord[] = COBOT_CONTACT_SPEED_SOURCES.map((id) => ({
  id,
  url: `https://example.org/${id}`,
  title: id,
  label: id,
  meta: id,
}));
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);
const renderFigure = () => render(<CobotContactSpeed />, { wrapper: Wrapper });

describe('CobotContactSpeed data', () => {
  it('repeats the clamped-hand speeds Svarny and colleagues print', () => {
    // A UR10e at 15 kg and a KUKA iiwa at 10 kg, for 140 N and 280 N.
    expect(contactSpeedLimit(15, 'trapped', 140)).toBeCloseTo(0.13, 2);
    expect(contactSpeedLimit(10, 'trapped', 140)).toBeCloseTo(0.16, 2);
    expect(contactSpeedLimit(15, 'trapped')).toBeCloseTo(0.26, 2);
    expect(contactSpeedLimit(10, 'trapped')).toBeCloseTo(0.32, 2);
  });

  it('counts half the moving mass plus the load, as Kirschner and colleagues print it', () => {
    expect(robotMassKg(25.8)).toBeCloseTo(12.9, 5);
    expect(robotMassKg(25.8, 12.5)).toBeCloseTo(25.4, 5);
  });

  it('gives the speeds the figure and the article state', () => {
    const speeds = COBOT_ARMS.map((arm) => [
      Math.round(emptyArmLimitCm(arm.movingMassKg, 'free')),
      Math.round(emptyArmLimitCm(arm.movingMassKg, 'trapped')),
    ]);
    expect(speeds).toEqual([[137, 35], [135, 28], [134, 21]]);
    // "about 80%": the mean cut over the three arms, which run from 74% to 84%.
    const cuts = COBOT_ARMS.map((arm) => 1 - emptyArmLimitCm(arm.movingMassKg, 'trapped') / emptyArmLimitCm(arm.movingMassKg, 'free'));
    expect(cuts.reduce((sum, cut) => sum + cut, 0) / cuts.length).toBeCloseTo(0.8, 1);
    expect(Math.min(...cuts)).toBeGreaterThan(0.74);
    expect(Math.max(...cuts)).toBeLessThan(0.85);
  });

  it('describes the chart by the shared description rules', () => {
    expect(
      validateChartDescription({
        component: 'CobotContactSpeed',
        file: 'components/interactive/cobot-contact-speed.tsx',
        route: '/adjacent/collaborative-robots/',
        quantityNames: ['allowed speed', 'moving weight'],
        text: COBOT_CONTACT_SPEED_DESCRIPTION,
      }),
    ).toEqual([]);
  });
});

describe('CobotContactSpeed', () => {
  it('leads with the kicker, the headline and a caption under 25 words', () => {
    const { container } = renderFigure();
    expect(container.querySelector('[data-figure-kicker]')).toHaveTextContent('The contact formula for cobots');
    expect(container.querySelector('[data-figure-title]')).toHaveTextContent('A trapped hand cuts the allowed speed by about 80%');
    const caption = container.querySelector('[data-figure-caption]')?.textContent ?? '';
    expect(caption).toContain('tests show the formula can be too lenient');
    expect(caption.split(/\s+/).length).toBeLessThanOrEqual(25);
  });

  it('marks the same three arms on both curves at their calculated speeds', () => {
    const { container } = renderFigure();
    for (const hand of ['free', 'trapped'] as const) {
      const dots = [...screen.getByTestId(`hand-${hand}`).querySelectorAll('[data-arm]')];
      expect(dots.map((dot) => dot.getAttribute('data-arm'))).toEqual(COBOT_ARMS.map((arm) => arm.id));
      expect(dots.map((dot) => Number(dot.getAttribute('data-centimeters')))).toEqual(
        COBOT_ARMS.map((arm) => emptyArmLimitCm(arm.movingMassKg, hand)),
      );
    }
    expect(container.querySelector('svg')?.outerHTML).not.toMatch(/NaN|Infinity/);
  });

  it('gives the accent to the trapped hand and its one note', () => {
    const { container } = renderFigure();
    expect(screen.getByTestId('hand-trapped').querySelectorAll('[data-chart-role="highlight"]')).toHaveLength(4);
    expect(screen.getByTestId('hand-free').querySelectorAll('[data-chart-role="highlight"]')).toHaveLength(0);
    const notes = container.querySelectorAll('[data-figure-annotation]');
    expect(notes).toHaveLength(1);
    expect(notes[0]).toHaveTextContent('hand trapped against a table');
  });

  it('says the speeds are calculated and lists them with the pressed case', () => {
    const { container } = renderFigure();
    expect(container).toHaveTextContent('The speeds are calculated, not measured.');
    const rows = within(screen.getByRole('table', { hidden: true }))
      .getAllByRole('row', { hidden: true })
      .slice(1)
      .map((row) => [...row.children].map((cell) => cell.textContent));
    expect(rows).toEqual([
      ['UR5e', '17.1 kg', '1.37', '0.35', '0.17'],
      ['UR10e', '25.8 kg', '1.35', '0.28', '0.14'],
      ['UR20', '48.2 kg', '1.34', '0.21', '0.10'],
    ]);
  });

  it('needs no control or hover: the chart is an image with a description', () => {
    const { container } = renderFigure();
    const stage = screen.getByRole('img', { name: /Allowed contact speed against the moving weight/ });
    expect(stage).toHaveAccessibleDescription(COBOT_CONTACT_SPEED_DESCRIPTION);
    expect(container.querySelectorAll('button, input, select, [role="slider"]')).toHaveLength(0);
  });

  it('links every source once', () => {
    renderFigure();
    const links = [...screen.getByTestId('cobot-contact-speed-source').querySelectorAll('a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(records.map((record) => record.url));
  });
});

describe('CobotContactSpeed served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(
    <Wrapper>
      <CobotContactSpeed />
    </Wrapper>,
  )}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/adjacent/collaborative-robots/');
    expect(figures).toEqual(['cobot-contact-speed']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });
});
