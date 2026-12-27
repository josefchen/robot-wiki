import { render, screen, within } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { OnePictureRead } from '@/components/interactive/one-picture-read';
import { validateChartDescription } from '@/lib/chart-description-rules';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import {
  EPISODE_PICTURES,
  LEROBOT_KEYFRAME_EVERY,
  ONE_PICTURE_READ_DESCRIPTION,
  PICTURE_READS,
  WANTED_PICTURE,
  WEB_KEYFRAME_EVERY,
  picturesRead,
} from '@/lib/one-picture-read';
import { widgetCitationRecords } from '@/lib/widget-citations';

const records = widgetCitationRecords('OnePictureRead');
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);
const renderFigure = () => render(<OnePictureRead />, { wrapper: Wrapper });

/** Every box is one `M` in its path. */
const boxesIn = (testId: string) => (screen.getByTestId(testId).getAttribute('d') ?? '').split('M').length - 1;

describe('OnePictureRead data', () => {
  it('counts an average episode and the pictures each format reads', () => {
    expect(EPISODE_PICTURES).toBe(289);
    expect(PICTURE_READS.map((read) => [read.id, picturesRead(read)])).toEqual([
      ['rlds', 289],
      ['web-video', 30],
      ['lerobot', 2],
      ['blocks', 1],
    ]);
  });

  it('asks for the last picture before a keyframe in both videos, as the method says', () => {
    expect(WANTED_PICTURE % WEB_KEYFRAME_EVERY).toBe(0);
    expect(WANTED_PICTURE % LEROBOT_KEYFRAME_EVERY).toBe(0);
    for (const { from, to } of PICTURE_READS) {
      expect(from).toBeLessThanOrEqual(WANTED_PICTURE);
      expect(to).toBeGreaterThanOrEqual(WANTED_PICTURE);
    }
  });

  it('describes the chart by the shared description rules', () => {
    expect(
      validateChartDescription({
        component: 'OnePictureRead',
        file: 'components/interactive/one-picture-read.tsx',
        route: '/data-hardware/robot-data-formats/',
        quantityNames: ['pictures', 'episode'],
        text: ONE_PICTURE_READ_DESCRIPTION,
      }),
    ).toEqual([]);
  });
});

describe('OnePictureRead', () => {
  it('leads with the kicker, the headline and a caption under 25 words', () => {
    const { container } = renderFigure();
    expect(container.querySelector('[data-figure-kicker]')).toHaveTextContent('One picture, four formats');
    expect(container.querySelector('[data-figure-title]')).toHaveTextContent(
      'Fetching one picture can mean reading a whole episode',
    );
    const caption = container.querySelector('[data-figure-caption]')?.textContent ?? '';
    expect(caption.split(/\s+/).length).toBeLessThanOrEqual(25);
  });

  it('draws every picture of the episode once in each sheet', () => {
    const { container } = renderFigure();
    for (const read of PICTURE_READS) {
      const count = picturesRead(read);
      // The wanted picture is its own mark, so it is missing from both paths.
      expect(boxesIn(`read-${read.id}`)).toBe(count - 1);
      expect(boxesIn(`unread-${read.id}`)).toBe(EPISODE_PICTURES - count);
      const sheet = screen.getByTestId(`sheet-${read.id}`);
      expect(sheet.querySelectorAll('[data-chart-role="highlight"]')).toHaveLength(1);
      expect(sheet.querySelector('[data-figure-readout]')).toHaveTextContent(
        count === 1 ? '1 picture read' : `${count} pictures read`,
      );
    }
    expect(container.outerHTML).not.toMatch(/NaN|Infinity/);
  });

  it('needs no control or hover: each sheet is an image, with one description and a table', () => {
    const { container } = renderFigure();
    const sheets = screen.getAllByRole('img');
    expect(sheets).toHaveLength(4);
    for (const sheet of sheets) expect(sheet).toHaveAccessibleDescription(ONE_PICTURE_READ_DESCRIPTION);
    expect(container.querySelectorAll('button, input, select, [role="slider"]')).toHaveLength(0);
    const rows = within(screen.getByRole('table', { hidden: true }))
      .getAllByRole('row', { hidden: true })
      .slice(1)
      .map((row) => [...row.children].map((cell) => cell.textContent));
    expect(rows).toEqual([
      ['RLDS', '289', '100%'],
      ['Ordinary web video', '30', '10.4%'],
      ['LeRobot video', '2', '0.7%'],
      ['HDF5 or Zarr', '1', '0.3%'],
    ]);
  });

  it('says that it is a schematic and links each source once', () => {
    const { container } = renderFigure();
    expect(container).toHaveTextContent('Schematic: it counts pictures, not measured bytes or seconds.');
    const links = [...screen.getByTestId('one-picture-read-source').querySelectorAll('a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(records.map((record) => record.url));
  });
});

describe('OnePictureRead served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(
    <Wrapper>
      <OnePictureRead />
    </Wrapper>,
  )}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/data-hardware/robot-data-formats/');
    expect(figures).toEqual(['one-picture-read']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });
});
