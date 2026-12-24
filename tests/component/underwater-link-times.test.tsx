import { render, screen } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider, type CitationRecord } from '@/components/article/citation-records';
import { UnderwaterLinkTimes } from '@/components/interactive/underwater-link-times';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import {
  BEST_SOUND_ID,
  PICTURE_BITS,
  UNDERWATER_LINKS,
  UNDERWATER_LINK_DESCRIPTION,
  UNDERWATER_LINK_SOURCES,
  autosubKmDuring,
  linkOf,
  secondsToSend,
  timeInWords,
} from '@/lib/underwater-link-times';
import { seriesEncodingViolations, seriesEncodings } from '../helpers/series-encoding';

const records: CitationRecord[] = [
  { id: 'whoi-micromodem', url: 'https://acomms.whoi.edu/micro-modem/', title: 'Micromodem', label: 'WHOI n.d.', meta: 'WHOI' },
  { id: 'proteus-optical-2026', url: 'https://arxiv.org/abs/2612.15502', title: 'PROTEUS', label: 'Saksvik et al. 2026', meta: 'arXiv' },
  { id: 'sonardyne-bluecomm-200uv', url: 'https://www.sonardyne.com/product/blue-comm/', title: 'BlueComm 200 UV', label: 'Sonardyne n.d.', meta: 'Sonardyne' },
  { id: 'saeed-underwater-optical-2018', url: 'https://arxiv.org/abs/1803.02442', title: 'Underwater Optical Wireless Communications', label: 'Saeed et al. 2018', meta: 'arXiv' },
  { id: 'autosub-long-range-2023', url: 'https://doi.org/10.1016/j.oceaneng.2023.114626', title: 'Autosub Long Range 1500', label: 'Phillips et al. 2023', meta: 'Ocean Engineering' },
];
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);
const renderFigure = () => render(<UnderwaterLinkTimes />, { wrapper: Wrapper });
const words = (text: string) => text.trim().split(/\s+/).length;
const dotX = (id: string) =>
  Number(screen.getByTestId(`underwater-link-${id}`).querySelector('[data-chart-mark="dot"]')!.getAttribute('cx'));

describe('UnderwaterLinkTimes', () => {
  it('keeps each rate as its source prints it', () => {
    expect(PICTURE_BITS).toBe(8_000_000);
    expect(UNDERWATER_LINKS.map((l) => [l.id, l.bitsPerSecond, l.citationId])).toEqual([
      ['sound-slowest', 80, 'whoi-micromodem'],
      ['sound-best', 3343, 'whoi-micromodem'],
      ['light-harbor', 2_000_000, 'proteus-optical-2026'],
      ['light-maximum', 10_000_000, 'sonardyne-bluecomm-200uv'],
    ]);
  });

  it('works out every time from the picture’s bits and the rate', () => {
    expect(UNDERWATER_LINKS.map((l) => timeInWords(secondsToSend(l), 1))).toEqual([
      '27.8 hours',
      '39.9 minutes',
      '4 seconds',
      '0.8 seconds',
    ]);
    // 2,000 km in 35 days is 0.66 meters a second, for 2,393 seconds.
    expect(autosubKmDuring(linkOf(BEST_SOUND_ID))).toBeCloseTo(1.58, 2);
    // The harbor run: 1,000 packets, 300 milliseconds apart.
    expect(timeInWords(1000 * 0.3)).toBe('5 minutes');
  });

  it('leads with a short headline, a caption under 25 words and one visible note', () => {
    const { container } = renderFigure();
    const text = (selector: string) => container.querySelector(selector)?.textContent ?? '';
    expect(text('[data-figure-title]')).toBe('One picture: 40 minutes by sound, seconds by light');
    expect(words(text('[data-figure-title]'))).toBeLessThanOrEqual(10);
    expect(words(text('[data-figure-kicker]'))).toBeLessThanOrEqual(6);
    expect(text('[data-figure-caption]')).toBe(
      'Light reaches only tens of meters, so a distant vehicle without a cable must act on its own.',
    );
    expect(words(text('[data-figure-caption]'))).toBeLessThanOrEqual(25);
    const note = screen.getByTestId('underwater-link-times-note');
    expect(note).toHaveTextContent('Autosub covers about 1.6 km in that time.');
    expect(note.closest('details')).toBeNull();
    expect(screen.getByTestId('underwater-link-times-stage')).toHaveTextContent('Time to send a one-megabyte picture');
  });

  it('places each dot by its time on a log ruler, with the best sound in the accent', () => {
    renderFigure();
    const [slowest, best, harbor, maximum] = UNDERWATER_LINKS.map((l) => dotX(l.id));
    expect((slowest - best) / (best - harbor)).toBeCloseTo(
      Math.log10(3343 / 80) / Math.log10(2_000_000 / 3343),
      2,
    );
    const tickX = (text: string) => Number(screen.getByText(text).getAttribute('x'));
    expect(maximum).toBeLessThan(tickX('1 second'));
    expect(harbor).toBeGreaterThan(tickX('1 second'));
    expect(harbor).toBeLessThan(tickX('1 minute'));
    expect(best).toBeGreaterThan(tickX('1 minute'));
    expect(best).toBeLessThan(tickX('1 hour'));
    expect(slowest).toBeGreaterThan(tickX('1 day'));
    // The steps are 60, 60 and 24, so the note names both and gives no range.
    expect(screen.getByText('Each line is 60 or 24 times the one before')).toBeInTheDocument();
    const accented = [...document.querySelectorAll('[data-chart-role="highlight"]')];
    expect(accented).toHaveLength(1);
    expect(accented[0].closest('[data-series]')).toHaveAttribute('data-series', BEST_SOUND_ID);
    expect([...document.querySelectorAll('[data-scene-readout]')].map((r) => r.textContent)).toEqual([
      '28 hours',
      '40 minutes',
      '4 seconds',
      '0.8 seconds',
    ]);
  });

  it('calls the harbor time a link rate and tells how the real trial went', () => {
    const { container } = renderFigure();
    expect(screen.getByTestId('underwater-link-light-harbor')).toHaveTextContent('Light, at the link rate of a harbor trial');
    const method = container.querySelector('details[data-figure-fold="method"]')!;
    expect(method).toHaveTextContent('The trial itself took about five minutes');
    expect(method).toHaveTextContent('it lost about 12% of them');
    expect(method.querySelectorAll('details[data-chart-data] tbody tr')).toHaveLength(4);
  });

  it('shows everything at rest and leaves only the fold and the sources to the keyboard', () => {
    const { container } = renderFigure();
    expect(container.querySelectorAll('button, input, select, [role="slider"]')).toHaveLength(0);
    expect(container.querySelector('[data-figure-stage]')!.querySelectorAll('[tabindex], title')).toHaveLength(0);
    expect(container.querySelector('details[data-figure-fold="method"] > summary')).toHaveTextContent('How this was made');
    expect(container.querySelector('details[data-figure-fold="method"]')).not.toHaveAttribute('open');
    expect(container.querySelector('details[data-chart-data]')).toHaveAttribute('open');
  });

  it('describes the stage and links each source once', () => {
    renderFigure();
    const stage = screen.getByRole('img', { name: /Time to send one picture over two acoustic and two optical links/ });
    const described = document.getElementById(stage.getAttribute('aria-describedby') ?? '');
    expect(described).toHaveTextContent(UNDERWATER_LINK_DESCRIPTION);
    expect(UNDERWATER_LINK_SOURCES).toEqual(records.map((r) => r.id));
    const links = [...screen.getByTestId('underwater-link-times-source').querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(records.map((r) => r.url));
  });
});

describe('UnderwaterLinkTimes served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(
    <Wrapper>
      <UnderwaterLinkTimes />
    </Wrapper>,
  )}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/adjacent/underwater-robots/');
    expect(figures).toEqual(['underwater-link-times']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });
});

describe('UnderwaterLinkTimes series encoding', () => {
  it('names every link in the plot and tells each pair apart without color', () => {
    const { container } = renderFigure();
    expect(Object.keys(seriesEncodings(container)).sort()).toEqual(UNDERWATER_LINKS.map((l) => l.id).sort());
    expect(seriesEncodingViolations(container)).toEqual([]);
  });
});
