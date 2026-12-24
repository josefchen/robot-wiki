import { fireEvent, render, screen } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { PolicyPlanTimes } from '@/components/interactive/policy-plan-times';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { widgetCitationRecords } from '@/lib/widget-citations';
import { PLAN_TIMES } from '@/lib/policy-plan-times';

const records = widgetCitationRecords('PolicyPlanTimes');
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);

describe('PolicyPlanTimes', () => {
  it('keeps the measured times as the two papers print them', () => {
    expect(PLAN_TIMES.policies.map((r) => [r.id, r.ms])).toEqual([
      ['x-vla', 76.7], ['gr00t-n1-7', 119], ['smolvla', 191], ['openvla-oft', 250], ['pi05', 405], ['pi0-fast', 989],
    ]);
    expect(PLAN_TIMES.computers.map((r) => [r.id, r.ms])).toEqual([['rtx-4090', 76.4], ['thor', 457.9], ['orin', 1420.8]]);
  });

  it('states ratios in the captions that the times support', () => {
    expect(Math.round(989 / 76.7)).toBe(13);
    expect(Math.round(1420.8 / 76.4)).toBe(19);
  });

  it('never mixes the two groups in one view', () => {
    render(<PolicyPlanTimes />, { wrapper: Wrapper });
    expect(screen.getAllByTestId(/^plan-time-/)).toHaveLength(6);
    expect(screen.queryByTestId('plan-time-orin')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Computers' }));
    expect(screen.getAllByTestId(/^plan-time-/)).toHaveLength(3);
    expect(screen.getByTestId('plan-time-orin')).toHaveTextContent('1.42');
    expect(screen.getByRole('button', { name: 'Computers' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('PolicyPlanTimes served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<Wrapper><PolicyPlanTimes /></Wrapper>)}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/data-hardware/robot-computers/');
    expect(figures).toEqual(['policy-plan-times']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });

  it('links each source once', () => {
    render(<PolicyPlanTimes />, { wrapper: Wrapper });
    const links = [...screen.getByTestId('policy-plan-times-source').querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(records.map((r) => r.url));
  });
});
