import { fireEvent, render, screen } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { LeRobotFileLayout } from '@/components/interactive/lerobot-file-layout';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { widgetCitationRecords } from '@/lib/widget-citations';
import { EPISODE_FRAMES, FILE_COUNTS, TOTAL_FRAMES, clock, episodeSpan } from '@/lib/lerobot-file-layout';

const records = widgetCitationRecords('LeRobotFileLayout');
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);

describe('LeRobotFileLayout', () => {
  it('keeps the counts of the two Hub revisions', () => {
    expect(EPISODE_FRAMES).toHaveLength(50);
    expect(TOTAL_FRAMES).toBe(11_939);
    expect(FILE_COUNTS['v2.1']).toEqual({ data: 50, video: 100, meta: 4, total: 154 });
    expect(FILE_COUNTS['v3.0']).toEqual({ data: 1, video: 2, meta: 4, total: 7 });
    expect(episodeSpan(0)).toEqual({ from: 0, to: 303 });
    expect(episodeSpan(49).to).toBe(TOTAL_FRAMES);
    expect(clock(episodeSpan(49).to)).toBe('6:38');
  });

  it('marks the chosen episode in both formats', () => {
    const { container } = render(<LeRobotFileLayout />, { wrapper: Wrapper });
    expect(screen.getByTestId('v21-data').querySelectorAll('rect')).toHaveLength(50);
    expect(container.querySelectorAll('[data-lit]')).toHaveLength(6);
    fireEvent.change(screen.getByRole('slider', { name: 'Find episode' }), { target: { value: '50' } });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', 'Episode 50, 6:29 to 6:38 in the shared videos');
    expect(screen.getByTestId('lerobot-layout-readout')).toHaveTextContent('Episode 50 runs from 6:29 to 6:38 in each video.');
    expect(screen.getByTestId('v21-side').querySelectorAll('rect')[49]).toHaveAttribute('data-lit');
    expect(container.querySelectorAll('[data-lit]')).toHaveLength(6);
  });
});

describe('LeRobotFileLayout served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(<Wrapper><LeRobotFileLayout /></Wrapper>)}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/data-hardware/lerobot/');
    expect(figures).toEqual(['lerobot-file-layout']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });

  it('links each source once', () => {
    render(<LeRobotFileLayout />, { wrapper: Wrapper });
    const links = [...screen.getByTestId('lerobot-file-layout-source').querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(records.map((r) => r.url));
  });
});
