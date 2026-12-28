import { render, screen } from '@testing-library/react';
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { HardwareGuide } from '@/components/interactive/hardware-guide';
import { HardwarePriceLadder } from '@/components/interactive/hardware-price-ladder';
import { HARDWARE } from '@/data/hardware';
import { formatViolation, inspectFigureDocument } from '@/lib/figure-system-check';
import { mainViewSymbolHits } from '@/lib/figure-main-view';
import { LADDER_POINTS, NOT_ON_SALE, NO_MAKER_PRICE, pointName, rowPoints, usd } from '@/lib/hardware-price-ladder';
import { widgetCitationRecords } from '@/lib/widget-citations';

const records = widgetCitationRecords('HardwarePriceLadder');
const Wrapper = ({ children }: { children: ReactNode }) => (
  <CitationRecordsProvider records={records}>{children}</CitationRecordsProvider>
);
const renderFigure = () => render(<HardwarePriceLadder />, { wrapper: Wrapper });
const guide = (id: string) => HARDWARE.find((row) => row.id === id)!;

describe('hardware price ladder data', () => {
  it('reads every price from the buyer’s guide row it names', () => {
    for (const point of LADDER_POINTS) {
      const row = guide(point.rowId);
      expect(point.priceUsd, point.label).toBe(point.end === 'high' ? row.priceMaxUsd : row.priceUsd);
    }
    expect(LADDER_POINTS.map((p) => [pointName(p), p.priceUsd])).toEqual([
      ['SO-101, parts for one arm', 121.94],
      ['SO-ARM101 Pro, assembled pair', 299],
      ['SO-ARM101 Pro, unassembled', 309.80],
      ['Koch v1.1, parts for two arms', 477],
      ['Noetix Bumi, ¥9,998', 1400],
      ['FF Nova', 2490],
      ['Jetson Thor T4000', 2999],
      ['WidowX AI, one arm', 4545.95],
      ['Unitree R1 Air', 4900],
      ['Jetson Thor T5000', 4999],
      ['Unitree R1', 5900],
      ['Solo AI, one-arm station', 11385.95],
      ['Unitree G1', 13500],
      ['1X NEO', 20000],
      ['LimX Oli, from ¥158,000', 21800],
      ['Stationary AI, two-arm station', 23995.95],
      ['Unitree H2', 29900],
      ['Mobile AI, two arms on wheels', 33695.95],
      ['Reachy 2, in April 2025', 70000],
    ]);
  });

  it('shows every arm, humanoid and computer the guide prices, and only those', () => {
    const plotted = new Set(LADDER_POINTS.map((p) => p.rowId));
    for (const row of HARDWARE.filter((entry) => entry.priceUsd !== null)) {
      expect(plotted.has(row.id), row.id).toBe(['arm', 'humanoid', 'compute'].includes(row.category));
    }
  });

  it('shows only prices that stand on the page, starting at the lowest one there', () => {
    const { container } = render(<HardwareGuide />);
    for (const point of LADDER_POINTS) expect(container, point.label).toHaveTextContent(usd(point.priceUsd));

    const article = readFileSync('content/data-hardware/hardware-taxonomy.mdx', 'utf8').split('\n---\n')[1];
    const amounts = [...article.matchAll(/\$([\d,]+(?:\.\d+)?)/g)].map(([, amount]) => Number(amount.replaceAll(',', '')));
    expect(amounts.length).toBeGreaterThan(20);
    expect(LADDER_POINTS[0].priceUsd).toBe(Math.min(...amounts));
    expect(LADDER_POINTS[0].priceUsd).toBe(Math.min(...HARDWARE.flatMap((row) => row.priceUsd ?? [])));

    const [, from, to] = article.match(/Listed prices run from about \\\$([\d,]+) .*? to \\\$([\d,]+) /)!;
    expect(usd(Math.round(LADDER_POINTS[0].priceUsd))).toBe(`$${from}`);
    expect(usd(LADDER_POINTS[LADDER_POINTS.length - 1].priceUsd)).toBe(`$${to}`);
    expect(article).toContain(`<Stat label="entry arm" value="${usd(Math.round(rowPoints('arm')[0].priceUsd))}"`);
    expect(article).toContain(`<Stat label="entry humanoid" value="${usd(rowPoints('humanoid')[0].priceUsd)}"`);
  });

  it('names in the method exactly the humanoids with no maker price and the ones not on open sale', () => {
    for (const id of NO_MAKER_PRICE) {
      expect(guide(id).category).toBe('humanoid');
      expect(guide(id).priceUsd, id).toBeNull();
    }
    for (const id of NOT_ON_SALE) {
      expect(guide(id).priceUsd, id).toBeNull();
      expect(['closed', 'contact']).toContain(guide(id).availability);
    }
    const unpricedHumanoids = HARDWARE.filter((row) => row.category === 'humanoid' && row.priceUsd === null).map((row) => row.id);
    expect(unpricedHumanoids.sort()).toEqual(
      [...NO_MAKER_PRICE, ...NOT_ON_SALE, 'agibot-a2', 'agility-digit'].sort(),
    );
  });
});

describe('HardwarePriceLadder', () => {
  it('works out its title from the arm prices and says what the two ends buy', () => {
    const { container } = renderFigure();
    expect(container.querySelector('[data-figure-kicker]')).toHaveTextContent('Listed prices');
    const arms = rowPoints('arm').map((p) => p.priceUsd);
    const ratio = Math.round(Math.max(...arms) / Math.min(...arms));
    expect(ratio).toBe(276);
    expect(container.querySelector('[data-figure-title]')).toHaveTextContent(`The highest arm price is about ${ratio} times the lowest`);
    const caption = container.querySelector('[data-figure-caption]')?.textContent ?? '';
    expect(caption).toBe(
      'The lowest price buys parts for one arm. The highest buys two arms on wheels. Check what each price covers before you compare.',
    );
    expect(caption.split(/\s+/).length).toBeLessThanOrEqual(25);
    expect(container).toHaveTextContent('Hands, touch sensors and the Jetson developer kit are priced in the tables above.');
    expect(container).toHaveTextContent('EngineAI SE01, Fourier GR-3 and UBTECH Walker S2 have no maker price, and Figure 03, Atlas and Optimus 3 are not on open sale.');
  });

  it('gives every product a line with its name, one dot and its price, cheapest first in its family', () => {
    renderFigure();
    for (const row of ['arm', 'humanoid', 'compute'] as const) {
      const lines = [...screen.getByTestId(`price-strip-${row}`).children];
      expect(lines.map((line) => line.textContent)).toEqual(
        rowPoints(row).map((p) => `${p.label}${p.note ?? ''}${usd(p.priceUsd)}`),
      );
      const places = lines.map((line) => {
        const dots = line.querySelectorAll('circle');
        expect(dots).toHaveLength(1);
        return Number.parseFloat(dots[0].getAttribute('cx')!);
      });
      rowPoints(row).forEach((p, i) => {
        // Three steps of ten times fill the ruler: $100 at 0%, $100,000 at 100%.
        expect(100 * 10 ** (places[i] * 3 / 100)).toBeCloseTo(p.priceUsd, -1);
      });
      expect(places).toEqual([...places].sort((a, b) => a - b));
    }
    expect(screen.getAllByTestId(/^price-tick-/).map((el) => el.textContent)).toEqual(['$100', '$100,000']);
  });

  it('describes the stage in a name shorter than its description and links each maker page once', () => {
    renderFigure();
    const stage = screen.getByRole('group', { name: 'Listed prices of arms, humanoids and robot computers' });
    const described = document.getElementById(stage.getAttribute('aria-describedby') ?? '');
    expect(described).toHaveTextContent('Arm prices run from $121.94 (SO-101, parts for one arm) to $33,695.95 (Mobile AI, two arms on wheels), about 276 times as much.');
    expect(described).toHaveTextContent('Humanoid prices run from about $1,400 (Noetix Bumi, ¥9,998) to $70,000 (Reachy 2, in April 2025).');
    expect(described).toHaveTextContent('$2,999 to $4,999 each in orders of at least 1,000');
    const table = screen.getByText('All 19 prices and dates').closest('details')!;
    expect(table.open).toBe(false);
    expect(table.closest('[data-figure-method]')).toBeNull();
    expect(table.querySelectorAll('tbody tr')).toHaveLength(LADDER_POINTS.length);
    expect(table).toHaveTextContent('$309.80');
    expect(table).toHaveTextContent('1,000-unit minimum');
    expect(table.querySelectorAll('thead th')).toHaveLength(3);
    expect(table.querySelector('tbody tr')?.lastElementChild).toHaveTextContent('6 Dec 2026');
    expect((stage.getAttribute('aria-label') ?? '').length).toBeLessThan(described?.textContent?.length ?? 0);
    const links = [...screen.getByTestId('hardware-price-ladder-source').querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(records.map((r) => r.url));
    expect(new Set(links).size).toBe(links.length);
    expect(links).toContain('https://huggingface.co/blog/hugging-face-pollen-robotics-acquisition');
  });
});

describe('HardwarePriceLadder served HTML', () => {
  const html = `<!doctype html><html><body><main>${renderToStaticMarkup(
    <Wrapper>
      <HardwarePriceLadder />
    </Wrapper>,
  )}</main></body></html>`;

  it('passes the figure-system check', () => {
    const { figures, violations } = inspectFigureDocument(html, '/data-hardware/hardware-taxonomy/');
    expect(figures).toEqual(['hardware-price-ladder']);
    expect(violations.map(formatViolation)).toEqual([]);
  });

  it('shows no symbol, formula or bare unit in the main view', () => {
    const frame = new JSDOM(html).window.document.querySelector('[data-figure-frame]')!;
    expect(mainViewSymbolHits(frame)).toEqual([]);
  });
});
