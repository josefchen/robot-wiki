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
  HAND_CASES,
  emptyArmSpeed,
  formulaSpeed,
  reducedMassKg,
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
  // Svarny and colleagues, arXiv 2009.01036, section II-A: a UR10e at 15 kg and a KUKA iiwa at 10 kg.
  it('repeats the speeds the Prague paper prints for a clamped hand, at 140 N', () => {
    expect(HAND_CASES.trapped).toEqual({ forceN: 140, recoils: false });
    expect(formulaSpeed(15, 'trapped')).toBeCloseTo(0.13, 2);
    expect(formulaSpeed(10, 'trapped')).toBeCloseTo(0.16, 2);
  });

  it('repeats the speeds the Prague paper prints without clamping, at 280 N', () => {
    // The paper counts the hand as immovable here too, which is the brief contact of the table.
    expect(HAND_CASES['trapped-brief']).toEqual({ forceN: 280, recoils: false });
    expect(formulaSpeed(15, 'trapped-brief')).toBeCloseTo(0.26, 2);
    expect(formulaSpeed(10, 'trapped-brief')).toBeCloseTo(0.32, 2);
  });

  it('gives the lasting contact half the force and half the speed of the brief one', () => {
    expect(HAND_CASES.trapped.forceN * 2).toBe(HAND_CASES['trapped-brief'].forceN);
    for (const arm of COBOT_ARMS) {
      expect(emptyArmSpeed(arm.movingMassKg, 'trapped') * 2).toBeCloseTo(emptyArmSpeed(arm.movingMassKg, 'trapped-brief'), 10);
    }
  });

  it('repeats the masses the Munich paper prints for a hand that can recoil', () => {
    // Kirschner and colleagues, arXiv 2203.02706, Table II: robot mass, then reduced mass.
    expect(HAND_CASES.free).toEqual({ forceN: 280, recoils: true });
    for (const [robot, reduced] of [[10.87, 0.57], [5.54, 0.54], [6.75, 0.55], [11.35, 0.57]] as const) {
      expect(reducedMassKg(robot, true)).toBeCloseTo(reduced, 2);
    }
    expect(robotMassKg(25.8)).toBeCloseTo(12.9, 5);
    expect(robotMassKg(25.8, 12.5)).toBeCloseTo(25.4, 5);
  });

  it('gives the speeds the figure and the article state', () => {
    const speeds = COBOT_ARMS.map((arm) => [
      Math.round(emptyArmSpeed(arm.movingMassKg, 'free') * 100),
      Math.round(emptyArmSpeed(arm.movingMassKg, 'trapped') * 100),
    ]);
    expect(speeds).toEqual([[137, 17], [135, 14], [134, 10]]);
    // "about 90%": the cuts for the three arms run from 87% to 92%.
    const cuts = COBOT_ARMS.map((arm) => 1 - emptyArmSpeed(arm.movingMassKg, 'trapped') / emptyArmSpeed(arm.movingMassKg, 'free'));
    expect(cuts.map((cut) => Math.round(cut * 100))).toEqual([87, 89, 92]);
  });

  it('describes the chart by the shared description rules', () => {
    expect(
      validateChartDescription({
        component: 'CobotContactSpeed',
        file: 'components/interactive/cobot-contact-speed.tsx',
        route: '/adjacent/collaborative-robots/',
        quantityNames: ['formula speed', 'moving weight'],
        text: COBOT_CONTACT_SPEED_DESCRIPTION,
      }),
    ).toEqual([]);
  });
});

describe('CobotContactSpeed', () => {
  it('leads with the kicker and the headline, and warns in a caption of 25 words', () => {
    const { container } = renderFigure();
    expect(container.querySelector('[data-figure-kicker]')).toHaveTextContent('The contact formula for cobots');
    expect(container.querySelector('[data-figure-title]')).toHaveTextContent('A trapped hand cuts the formula’s speed by about 90%');
    const caption = container.querySelector('[data-figure-caption]')?.textContent ?? '';
    expect(caption).toBe(
      'Not safe speeds: the hand is assumed still, pressure limits also apply, and the standards were not read. Testers advise against this formula for hands.',
    );
    expect(screen.getByRole('img')).toHaveTextContent('speed the formula gives, centimeters a second');
    expect(container.querySelector('[data-figure-frame]') ?? container).not.toHaveTextContent(/allowed speed/i);
    expect(caption.split(/\s+/).length).toBeLessThanOrEqual(25);
  });

  it('marks the same three arms on both curves at their calculated speeds', () => {
    const { container } = renderFigure();
    for (const hand of ['free', 'trapped'] as const) {
      const dots = [...screen.getByTestId(`hand-${hand}`).querySelectorAll('[data-arm]')];
      expect(dots.map((dot) => dot.getAttribute('data-arm'))).toEqual(COBOT_ARMS.map((arm) => arm.id));
      expect(dots.map((dot) => Number(dot.getAttribute('data-centimeters')))).toEqual(
        COBOT_ARMS.map((arm) => emptyArmSpeed(arm.movingMassKg, hand) * 100),
      );
    }
    expect(container.querySelector('svg')?.outerHTML).not.toMatch(/NaN|Infinity/);
  });

  it('draws each line through its own dots', () => {
    renderFigure();
    for (const hand of ['free', 'trapped'] as const) {
      const curve = screen.getByTestId(`hand-${hand}`);
      const d = curve.querySelector('path')!.getAttribute('d')!;
      const points = [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((match) => [Number(match[1]), Number(match[2])]);
      const dots = [...curve.querySelectorAll('[data-arm] circle')].map((dot) => [Number(dot.getAttribute('cx')), Number(dot.getAttribute('cy'))]);
      expect(dots).toHaveLength(COBOT_ARMS.length);
      for (const [cx, cy] of dots) {
        const next = points.findIndex(([px]) => px >= cx);
        const [[x0, y0], [x1, y1]] = [points[Math.max(0, next - 1)], points[next]];
        const lineY = x1 === x0 ? y1 : y0 + ((cx - x0) / (x1 - x0)) * (y1 - y0);
        expect(Math.abs(lineY - cy), `${hand} line at ${cx}`).toBeLessThan(0.5);
      }
    }
  });

  it('gives the accent to the trapped hand and its one note', () => {
    const { container } = renderFigure();
    expect(screen.getByTestId('hand-trapped').querySelectorAll('[data-chart-role="highlight"]')).toHaveLength(4);
    expect(screen.getByTestId('hand-free').querySelectorAll('[data-chart-role="highlight"]')).toHaveLength(0);
    const notes = container.querySelectorAll('[data-figure-annotation]');
    expect(notes).toHaveLength(1);
    expect(notes[0]).toHaveTextContent('hand trapped against a table');
  });

  it('says what the numbers are not, and lists all three cases', () => {
    const { container } = renderFigure();
    expect(container).toHaveTextContent('The speeds are calculated, not measured, and none of them is a safe speed to run.');
    expect(container).toHaveTextContent('ISO/TS 15066 and ISO 10218 are sold and were not read');
    expect(container).toHaveTextContent('A trapped hand gets 140 N and cannot recoil');
    expect(container).toHaveTextContent('One author of the Munich paper held shares in the maker of one tested arm.');
    const heads = within(screen.getByRole('table', { hidden: true })).getAllByRole('columnheader', { hidden: true });
    expect(heads.map((head) => head.textContent)).toEqual(['arm', 'moving weight', 'free hand', 'trapped, arm backs off', 'trapped']);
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
    const stage = screen.getByRole('img', { name: /Speed the contact formula gives against the moving weight/ });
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
