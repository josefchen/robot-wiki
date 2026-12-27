import { render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CitationRecordsProvider } from '@/components/article/citation-records';
import { DataPriceLadder } from '@/components/interactive/data-price-ladder';
import { DATA_ORDERS, DATA_PRICE_LADDER_DESCRIPTION, MINIMUM_RECORDED_HOURS, orderTotal } from '@/lib/data-price-ladder';
import { inspectFigureDocument } from '@/lib/figure-system-check';
import { widgetCitationRecords } from '@/lib/widget-citations';

const records = widgetCitationRecords('DataPriceLadder');
const figure = () => (
  <CitationRecordsProvider records={records}>
    <DataPriceLadder />
  </CitationRecordsProvider>
);

describe('DataPriceLadder', () => {
  it('compares the same minimum order for three recordings with different learning signals', () => {
    render(figure());
    const offers = within(screen.getByRole('list', { name: 'Minimum order prices' })).getAllByRole('listitem');
    expect(offers).toHaveLength(3);
    expect(MINIMUM_RECORDED_HOURS).toBe(10);
    expect(DATA_ORDERS.map(row => orderTotal(row.hourlyUsd))).toEqual([900, 3750, 4500]);
    for (const [i, text] of ['Household video', 'Handheld grippers', 'Teleoperated robot arm'].entries()) {
      expect(offers[i]).toHaveTextContent(text);
    }
    expect(offers[2]).toHaveTextContent('commands');
    expect(offers[2]).toHaveTextContent('from $4,500');
    expect(DATA_ORDERS.map(row => orderTotal(row.topHourlyUsd))).toEqual([2700, 6000, 12000]);
    expect(offers.map(row => parseFloat((row.querySelector('[data-chart-mark="bar"]') as HTMLElement).style.width)))
      .toEqual(DATA_ORDERS.map(row => 100 * orderTotal(row.hourlyUsd) / 4500));
  });

  it('includes the billing basis, seller’s listing names and source in the static export', () => {
    const { container } = render(figure());
    const chart = screen.getByRole('list', { name: 'Minimum order prices' });
    expect(document.getElementById(chart.getAttribute('aria-describedby')!)).toHaveTextContent(DATA_PRICE_LADDER_DESCRIPTION);
    const method = container.querySelector('[data-figure-fold="method"]')!;
    for (const order of DATA_ORDERS) expect(method).toHaveTextContent(order.listing);
    expect(container.querySelector('[data-figure-source] a')).toHaveAttribute('href', records[0].url);
    expect(records.map(r => r.id)).toEqual(['roboticscenter-marketplace']);
    const audit = inspectFigureDocument('<main>' + renderToStaticMarkup(figure()) + '</main>', '/data-hardware/data-market/');
    expect(audit.figures).toEqual(['data-price-ladder']);
    expect(audit.violations).toEqual([]);
  });
});
