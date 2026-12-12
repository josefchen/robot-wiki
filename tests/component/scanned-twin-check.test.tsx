import { fireEvent, render, screen } from '@testing-library/react';
import { seriesEncodingViolations, seriesEncodings } from '../helpers/series-encoding';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { SIMS, ScannedTwinCheck } from '@/components/interactive/scanned-twin-check';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { widgetCitationRecords } from '@/lib/widget-citations';

const records = widgetCitationRecords('ScannedTwinCheck');
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);
const renderFigure = () => render(<ScannedTwinCheck />, { wrapper: Wrapper });

describe('ScannedTwinCheck', () => {
  it('leads with the kicker, the takeaway headline and a one-sentence caption', () => {
    const { container } = renderFigure();
    expect(container.querySelector('[data-figure-kicker]')).toHaveTextContent('Real-to-sim evaluation');
    expect(container.querySelector('[data-figure-title]')).toHaveTextContent('Tuning improved the link between simulated and real success');
    expect(container.querySelector('[data-figure-caption]')).toHaveTextContent(
      'Across nine navigation policies, the correlation between simulated and physical success rates rose from 0.18 to 0.844 after tuning.',
    );
  });

  it("keeps Kadian and colleagues' two correlations", () => {
    expect(SIMS.map((s) => [s.correlation, s.text])).toEqual([
      [0.18, '0.18'],
      [0.844, '0.844'],
    ]);
  });

  it('opens on the scanned lab and moves the bar with the one preset row', () => {
    const { container } = renderFigure();
    expect(screen.getByTestId('twin-stage')).toHaveAttribute('data-correlation', '0.18');
    expect(container.querySelector('[data-figure-annotation]')).toHaveTextContent('0.18: Sim scores barely predict real ones');
    expect(screen.getByTestId('twin-other')).toHaveTextContent('once tuned, 0.844');
    const firstBar = screen.getByTestId('twin-bar');
    const scannedEnd = Number(firstBar.getAttribute('x')) + Number(firstBar.getAttribute('width'));
    const tunedEnd = Number(screen.getByTestId('twin-other').querySelector('line')!.getAttribute('x1'));
    const tuned = screen.getByTestId('twin-sim-tuned');
    fireEvent.click(tuned);
    const bar = screen.getByTestId('twin-bar');
    const other = screen.getByTestId('twin-other').querySelector('line')!;
    // On selection the bar takes the position previously occupied by the reference.
    expect(Number(bar.getAttribute('x')) + Number(bar.getAttribute('width'))).toBeCloseTo(tunedEnd);
    expect(Number(other.getAttribute('x1'))).toBeCloseTo(scannedEnd);
    expect(tuned).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('twin-stage')).toHaveAttribute('data-correlation', '0.844');
    expect(container.querySelector('[data-figure-annotation]')).toHaveTextContent('0.844: Sim scores now track real ones');
    expect(screen.getByTestId('twin-other')).toHaveTextContent('as scanned, 0.18');
  });

  it('describes the stage and links the paper', () => {
    renderFigure();
    const stage = screen.getByRole('img', { name: 'Simulated and physical success across nine policies' });
    expect(document.getElementById(stage.getAttribute('aria-describedby') ?? '')).toHaveTextContent(
      'correlated with success on the real robot at 0.18',
    );
    expect(screen.getByText(/Suppose three policies/)).toHaveTextContent('every simulated rate is 20 percentage points high');
    fireEvent.click(screen.getByTestId('twin-sim-tuned'));
    expect(stage).toHaveAccessibleDescription(/0.844, against 0.18 before tuning/);
    const links = [...screen.getByTestId('twin-source').querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(records.map((r) => r.url));
  });
});

describe('ScannedTwinCheck served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<Wrapper><ScannedTwinCheck /></Wrapper>)}</main></body></html>`;
  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/rl-sim2real/sim2real-transfer/');
    expect(figures).toEqual(['scanned-twin-check']);
    expect(violations.map(formatViolation)).toEqual([]);
  });
  it('shows no symbol, formula or bare unit in the main view', () => {
    expect(mainViewSymbolHits(new JSDOM(html).window.document.querySelector('[data-figure-frame]')!)).toEqual([]);
  });
});

describe('ScannedTwinCheck series encoding', () => {
  it('names every plotted series in the plot or the legend and tells each pair apart without colour', () => {
    const { container } = renderFigure();
    expect(Object.keys(seriesEncodings(container)).sort()).toEqual(['correlation', 'other']);
    expect(seriesEncodingViolations(container)).toEqual([]);
  });
});
