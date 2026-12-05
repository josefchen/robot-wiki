import { fireEvent, render, screen } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { ActuatorGap } from '@/components/interactive/actuator-gap';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { widgetCitationRecords } from '@/lib/widget-citations';

const records = widgetCitationRecords('ActuatorGap');
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);
const renderFigure = () => render(<ActuatorGap />, { wrapper: Wrapper });

describe('ActuatorGap', () => {
  it('serves the peak, identifies both cranks, and gives all positions in the method table', () => {
    const { container } = renderFigure();
    expect(screen.getByTestId('actuator-moment-peak')).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('[data-readout]')).toHaveTextContent('Left 121% · right 100% of target');
    expect(screen.getByTestId('actuator-spring').querySelectorAll('path')).toHaveLength(2);
    expect(screen.getByTestId('actuator-simulated').querySelector('.iso-solid[data-lit]')).not.toBeNull();
    expect(screen.getByTestId('actuator-real').querySelector('.iso-solid[data-lit]')).toBeNull();
    expect(screen.getByTestId('actuator-traces').querySelectorAll('path')).toHaveLength(3);
    expect(container.querySelector('[data-chart-data] tbody')).toHaveTextContent('Peak overshoot121%100%120%');
    expect(screen.getByTestId('actuator-source').querySelector('a')).toHaveAttribute('href', records[0].url);
  });

  it('compares both models at the same three moments and keeps the trace and text in sync', () => {
    const { container } = renderFigure();
    const image = screen.getByRole('img', { name: /Left reference crank/ });
    const description = document.getElementById(image.getAttribute('aria-describedby')!);
    const trace = () => screen.getByTestId('actuator-traces').querySelector('path')!.getAttribute('d');
    const endPoints = new Set();
    for (const [moment, left, instant, spring] of [
      ['command', '0%', '100%', '0%'],
      ['peak', '121%', '100%', '120%'],
      ['settled', '100%', '100%', '100%'],
    ]) {
      const control = screen.getByTestId('actuator-moment-' + moment);
      fireEvent.click(control);
      const traceAtMoment = trace();
      endPoints.add(traceAtMoment);
      for (const [model, angle] of [['ideal', instant], ['learned', spring]]) {
        fireEvent.click(screen.getByTestId('actuator-model-' + model));
        expect(control).toHaveAttribute('aria-pressed', 'true');
        expect(trace()).toBe(traceAtMoment);
        expect(container.querySelector('[data-readout]')).toHaveTextContent(`Left ${left} · right ${angle} of target`);
        expect(description).toHaveTextContent(`crank reaches ${left} of the target angle`);
        expect(description).toHaveTextContent(`motor reaches ${angle}`);
      }
    }
    expect(endPoints.size).toBe(3);
  });
});

describe('ActuatorGap served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<Wrapper><ActuatorGap /></Wrapper>)}</main></body></html>`;
  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/rl-sim2real/legged-locomotion/');
    expect(figures).toEqual(['actuator-gap']);
    expect(violations.map(formatViolation)).toEqual([]);
  });
  it('shows no symbol, formula or bare unit in the main view', () => {
    expect(mainViewSymbolHits(new JSDOM(html).window.document.querySelector('[data-figure-frame]')!)).toEqual([]);
  });
});
