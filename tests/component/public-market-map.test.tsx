import { act, render, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PublicCompaniesPage from '@/app/market-map/public/page';
import { PublicMarketMap } from '@/components/public-companies/public-market-map';
import { LOGO_INK_CLASS } from '@/components/ui/logo-mark';
import { FX_RATES_SOURCE_URL, TWD_RATE_SOURCE_URL } from '@/data/fx-rates';
import {
  mapCaption,
  mapDescription,
  mapHeadline,
  publicMarketMapData,
  publicMarketMapText,
} from '@/lib/public-market-map';

const DATA = publicMarketMapData();
const TEXT = publicMarketMapText(DATA);

afterEach(() => vi.unstubAllGlobals());

describe('PublicMarketMap', () => {
  it('draws one tile per sized company and one outlined cell per company out of scale', () => {
    const { container } = render(<PublicMarketMap data={DATA} text={TEXT} />);
    const tiles = [...container.querySelectorAll('[data-tile]')].map((t) => t.getAttribute('data-tile'));
    expect(tiles.sort()).toEqual(DATA.sized.map((c) => c.id).sort());
    const row = [...container.querySelectorAll('[data-out-of-scale]')].map((c) => c.getAttribute('data-out-of-scale'));
    expect(row).toEqual(DATA.outOfScale.map((c) => c.id));
    for (const company of DATA.outOfScale) {
      const cell = container.querySelector(`[data-out-of-scale="${company.id}"]`)!;
      expect(cell.textContent).toContain(company.valueText);
    }
  });

  it('can render an empty edition or a set containing only unscaled companies', () => {
    for (const outOfScale of [[], DATA.outOfScale]) {
      const data = { sized: [], segments: [], outOfScale };
      const text = publicMarketMapText(data);
      expect(text.headline).toBe('No companies to size by market value.');
      expect(text.description).toBe(text.caption);
      expect(text.shares).toBe('');
      const { container, unmount } = render(<PublicMarketMap data={data} text={text} />);
      expect(container.textContent).toBe(text.caption);
      expect(container.querySelector('svg')).toBeNull();
      unmount();
    }
  });

  it('draws a tile’s mark in the one ink of the tile’s text, through the mask of its own file, on no plate', () => {
    const { container } = render(<PublicMarketMap data={DATA} text={TEXT} />);
    const marked = [...container.querySelectorAll('[data-tile][data-label="mark"]')];
    expect(marked.length).toBeGreaterThan(0);
    for (const tile of marked) {
      const company = DATA.sized.find((c) => c.id === tile.getAttribute('data-tile'))!;
      // The tile and the ink: no third box for the mark to sit on.
      expect(tile.querySelectorAll('rect'), company.id).toHaveLength(2);
      const ink = tile.querySelector('rect[data-logo-ink]')!;
      expect(ink.getAttribute('fill'), company.id).toBe(
        company.exposure === 'pure play' ? 'var(--color-white)' : 'var(--ink)',
      );
      const mask = tile.querySelector('mask')!;
      expect(ink.getAttribute('mask'), company.id).toBe(`url(#${mask.id})`);
      const images = tile.querySelectorAll('image');
      expect(images, company.id).toHaveLength(1);
      expect(mask.contains(images[0]), company.id).toBe(true);
      expect(images[0].getAttribute('href'), company.id).toBe(company.mark!.file);
    }
    expect(container.querySelectorAll('image')).toHaveLength(marked.length);
  });

  it('draws the companies out of scale as the market map does: ink on no plate, else the name in text', () => {
    const { container } = render(<PublicMarketMap data={DATA} text={TEXT} />);
    expect(DATA.outOfScale.some((c) => c.mark)).toBe(true);
    for (const company of DATA.outOfScale) {
      const cell = container.querySelector<HTMLElement>(`[data-out-of-scale="${company.id}"]`)!;
      expect(cell.querySelector('img'), company.id).toBeNull();
      if (!company.mark) {
        expect(cell.querySelector('[data-logo-mark]'), company.id).toBeNull();
        expect(cell.textContent, company.id).toContain(company.shortName);
        continue;
      }
      const mark = within(cell).getByRole('img', { name: company.name });
      expect(mark, company.id).toHaveAttribute('data-logo-src', company.mark.file);
      expect(mark.querySelector('[data-logo-ink]'), company.id).toHaveClass(LOGO_INK_CLASS);
      for (let box: HTMLElement | null = mark; box && box !== cell.parentElement; box = box.parentElement) {
        expect(box.className, company.id).not.toMatch(/(^|\s)(bg-|border-solid|rounded)/);
        expect(box.style.background, company.id).toBe('');
      }
    }
  });

  it('sets the name in text where a mark’s file fails to load', () => {
    const probes: { src: string; onerror: (() => void) | null }[] = [];
    vi.stubGlobal(
      'Image',
      class {
        src = '';
        onerror: (() => void) | null = null;
        constructor() {
          probes.push(this);
        }
      },
    );
    const { container } = render(<PublicMarketMap data={DATA} text={TEXT} />);
    const company = DATA.outOfScale.find((c) => c.mark)!;
    const cell = container.querySelector<HTMLElement>(`[data-out-of-scale="${company.id}"]`)!;
    act(() => probes.find((probe) => probe.src === company.mark!.file)!.onerror!());
    expect(cell.querySelector('[data-logo-mark]')).toBeNull();
    expect(cell.textContent).toBe(`${company.shortName}${company.valueText}`);
  });

  it('prints the computed headline, caption, description and both rate links', () => {
    const { container } = render(<PublicMarketMap data={DATA} text={TEXT} />);
    expect(container.querySelector('[data-figure-title]')?.textContent).toBe(mapHeadline(DATA));
    expect(container.querySelector('[data-figure-caption]')?.textContent).toBe(mapCaption(DATA));
    expect(container.querySelector('[data-chart-description]')?.textContent).toBe(mapDescription(DATA));
    const hrefs = [...container.querySelectorAll('[data-figure-fold] a')].map((a) => a.getAttribute('href'));
    expect(hrefs.slice(0, 2)).toEqual([FX_RATES_SOURCE_URL, TWD_RATE_SOURCE_URL]);
    expect(hrefs[2]).toMatch(/^\/credits\/?$/);
  });

  it('sits on the page above the tables', () => {
    const { container } = render(<PublicCompaniesPage />);
    const figure = container.querySelector('[data-figure-frame="public-market-map"]')!;
    const firstSection = container.querySelector('section')!;
    expect(figure).not.toBeNull();
    expect(figure.compareDocumentPosition(firstSection) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
