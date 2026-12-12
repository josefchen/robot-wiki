import { fireEvent, render, screen } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { QosQueueAge } from '@/components/interactive/qos-queue-age';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { widgetCitationRecords } from '@/lib/widget-citations';

const records = widgetCitationRecords('QosQueueAge');
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);
const renderFigure = () => render(<QosQueueAge />, { wrapper: Wrapper });

describe('QosQueueAge', () => {
  it('opens on ten arrivals in the default queue and explains the instant of the read', () => {
    const { container } = renderFigure();
    expect(screen.getByTestId('qos-queue-ten')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('slider', { name: 'Frames since the queue was empty' })).toHaveValue('10');
    expect(container.querySelector('[data-figure-readout]')).toHaveTextContent('Frame 1 is 300 milliseconds old');
    expect(container.querySelector('[data-figure-status]')).toHaveTextContent('reads as the newest frame arrives');
    expect(container.querySelector('[data-figure-caption]')).toHaveTextContent('One frame in a ten-place queue can be fresh');
  });

  for (const [id, capacity] of [['one', 1], ['ten', 10]] as const) {
    it(`matches the frame history, age, and text alternative at every arrival count for capacity ${capacity}`, () => {
      const { container } = renderFigure();
      fireEvent.click(screen.getByTestId(`qos-queue-${id}`));
      const field = screen.getByRole('slider');
      const readout = container.querySelector('[data-figure-readout]');
      const data = container.querySelector('[data-chart-form="table"]')!;
      // Compare against a queue receiving one frame at a time.
      const retained: number[] = [];
      const dropped: number[] = [];
      for (let arrivals = 0; arrivals <= 12; arrivals++) {
        if (arrivals) retained.push(arrivals);
        if (retained.length > capacity) dropped.push(retained.shift()!);
        fireEvent.change(field, { target: { value: String(arrivals) } });
        const first = retained[0];
        expect(Array.from(container.querySelectorAll('li'), el => Number(el.firstChild?.textContent))).toEqual(retained);
        expect(container.querySelector('[data-qos-dropped]')).toHaveTextContent(
          dropped.length > 1 ? `Frames 1 through ${dropped.at(-1)}` : dropped.length ? 'Frame 1' : 'None',
        );
        const age = Number(((arrivals - first) / 30 * 1000).toFixed(1));
        expect(readout).toHaveTextContent(first ? `Frame ${first} is ${age} milliseconds old` : 'No frame to read yet');
        const row = Array.from(data.querySelectorAll('tr')).find(tr =>
          tr.querySelector('th[scope="row"]')?.textContent === (capacity === 1 ? 'Keep newest' : 'Keep last 10'),
        );
        expect(Array.from(row!.querySelectorAll('td'), td => td.textContent)).toEqual(
          first ? [String(first), String(age)] : ['None', 'No reading'],
        );
        expect(container.querySelector('[data-chart-description]')).toHaveTextContent(
          first ? `an age of ${age} milliseconds` : 'holds no frames',
        );
      }
    });
  }

  it('links the queue default to its source', () => {
    renderFigure();
    expect(screen.getByTestId('qos-source').querySelector('a')).toHaveAttribute('href', records[0].url);
  });
});

describe('QosQueueAge served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(
    <Wrapper>
      <QosQueueAge />
    </Wrapper>,
  )}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/classical/ros2-for-ml-engineers/');
    expect(figures).toEqual(['qos-queue-age']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });
});
