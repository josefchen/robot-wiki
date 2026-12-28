import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { csvParse } from 'd3-dsv';
import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GET } from '@/app/market-map/investors/investors.csv/route';
import InvestorsPage, { metadata } from '@/app/market-map/investors/page';
import MarketMapPage from '@/app/market-map/page';
import RecentRoundsPage from '@/app/market-map/rounds/page';
import sitemap from '@/app/sitemap';
import { INVESTORS_SHOWN } from '@/components/investors/investors-list';
import { PHONE_ROWS } from '@/components/ui/phone-rows';
import { ROUNDS_AS_OF } from '@/data/rounds';
import { isoCountry } from '@/lib/country-name';
import { formatLongDate } from '@/lib/dates';
import { INVESTORS_CSV_COLUMNS, INVESTORS_CSV_PATH } from '@/lib/investors-export';
import {
  INVESTORS_PAGE_PATH,
  INVESTORS_PAGE_TITLE,
  coverageSentence,
  investors,
  investorsPageLead,
  ledRounds,
  monthText,
} from '@/lib/investors-page';
import { SOLE_INVESTOR_RULE } from '@/lib/rounds';
import { CONTENT_LICENSE_URL } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';
import { MARKET_SECTION } from '@/lib/site-sections';

const rounds = ledRounds();
const list = investors(rounds);

beforeEach(() => window.history.replaceState(null, '', INVESTORS_PAGE_PATH));
afterEach(cleanup);

/** next/link drops the trailing slash outside the app's config. */
const route = (link: Element | null) => (link?.getAttribute('href') ?? '').replace(/\/?$/, '/');
const names = (container: ParentNode) =>
  [...container.querySelectorAll('[data-investor]')].map((row) => row.getAttribute('data-investor'));
const search = () => screen.getByRole('searchbox', { name: 'Investor or company' });
const type = (value: string) => fireEvent.change(search(), { target: { value } });
const status = () => screen.getByRole('status').textContent;

describe('/market-map/investors/', () => {
  it('opens with the title, how many are listed, and what the list covers', () => {
    const { container } = render(<InvestorsPage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(INVESTORS_PAGE_TITLE);
    expect(container.querySelector('[data-page-lead]')).toHaveTextContent(
      `${investorsPageLead(list, rounds)}, as of ${formatLongDate(ROUNDS_AS_OF)}.`,
    );
    const coverage = container.querySelector<HTMLElement>('[data-coverage]')!;
    expect(coverage).toHaveTextContent(coverageSentence());
    // Europe has its own table on another page, and the link lands on it.
    expect(coverage).toHaveTextContent('For Europe alone, see the UK and Europe rounds.');
    const { pathname, hash } = new URL(within(coverage).getByRole('link', { name: 'UK and Europe rounds' }).getAttribute('href')!, SITE_URL);
    expect(pathname.replace(/\/?$/, '/')).toBe('/market-map/rounds/');
    expect(render(<RecentRoundsPage />).container.querySelector(hash)).not.toBeNull();
    const section = within(container).getByRole('navigation', { name: MARKET_SECTION.label });
    expect(section.querySelector('[aria-current="page"]')).toHaveTextContent('Investors');
    expect(within(section).getAllByRole('link').map(route)).toEqual(
      MARKET_SECTION.pages.map((page) => page.route).filter((path) => path !== INVESTORS_PAGE_PATH),
    );
  });

  it('gives each investor one row with its count and every round, in order', () => {
    const { container } = render(<InvestorsPage />);
    const rows = [...container.querySelectorAll<HTMLTableRowElement>('[data-investor]')];
    expect(rows).toHaveLength(list.length);
    rows.forEach((row, index) => {
      const investor = list[index];
      expect(row.id).toBe(investor.id);
      expect(row.cells[0].textContent).toContain(investor.name);
      expect(row.cells[1].textContent).toBe(String(investor.closed));
      const lines = [...row.querySelectorAll('[data-led-round]')];
      expect(lines.map((line) => line.getAttribute('data-led-round'))).toEqual(investor.rounds.map((round) => round.key));
      lines.forEach((line, at) => {
        const round = investor.rounds[at];
        expect(line.querySelector('a')).toHaveAttribute('href', round.href);
        for (const text of [round.company, round.type, round.amount, monthText(round)]) expect(line).toHaveTextContent(text);
        expect(line.textContent!.includes(' announced'), round.key).toBe(round.announced);
      });
    });
    // What is missing says of what, once the column heads are gone.
    const line = container.querySelector('[data-led-round="company-astribot"]')!;
    expect(line).toHaveTextContent('type not disclosed, CNY 1B, Oct 2026, Humanoids');
    expect(container.querySelector('[data-led-round="company-righthand-robotics"]')).toHaveTextContent('amount not disclosed');
  });

  it('says how to reach a source above the table, and who counts as a lead in its note', () => {
    const { container } = render(<InvestorsPage />);
    const table = container.querySelector('table')!;
    const how = container.querySelector('[data-how-to]')!;
    expect(how).toHaveTextContent('Open a company for its source and any caveat.');
    expect(how.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(table.caption).toHaveTextContent(`The Rounds column counts closed rounds led or co-led. ${SOLE_INVESTOR_RULE}`);
    expect(table.caption).toHaveTextContent('A round marked announced has not closed and is not counted.');
    // The note shows under the rows and comes before them in the DOM: a link in it would take Tab first.
    expect(table.caption!.querySelector('a, button')).toBeNull();
  });

  it('links every round to a row or card that is really there', () => {
    const records = new Set(
      [render(<RecentRoundsPage />).container, render(<MarketMapPage />).container].flatMap((page) =>
        [...page.querySelectorAll('tr[id^="round-"], [id^="company-"]')].map((node) => node.id),
      ),
    );
    for (const round of rounds) {
      const { pathname, hash } = new URL(round.href, SITE_URL);
      expect(pathname).toBe('row' in round.record ? '/market-map/rounds/' : '/market-map/');
      expect(records.has(hash.slice(1)), round.href).toBe(true);
    }
  });

  it('holds every row in the HTML, unfolded, before any script runs', () => {
    const page = document.createElement('div');
    page.innerHTML = renderToString(<InvestorsPage />);
    expect(names(page)).toEqual(list.map((investor) => investor.name));
    expect(page.querySelector('tr[data-investor][hidden], [hidden] tr[data-investor]')).toBeNull();
    for (const control of page.querySelectorAll<HTMLElement>('[data-rows-fold-control]')) expect(control.hidden).toBe(true);
    // The filter cannot work yet, and is not shown at all where scripts are off.
    const filter = page.querySelector('fieldset')!;
    expect(filter.disabled).toBe(true);
    expect(filter.className).toContain('[@media(scripting:none)]:hidden');
  });

  it('folds after the first rows, sooner on a phone, and stacks each row there', () => {
    const { container } = render(<InvestorsPage />);
    const table = container.querySelector('table')!;
    expect(table).toHaveAttribute('data-phone-rows');
    expect(names(table.querySelector('#investors-folded')!)).toHaveLength(list.length - INVESTORS_SHOWN);
    expect(table.querySelector<HTMLElement>('#investors-folded')!.hidden).toBe(true);
    const phone = table.querySelector('[data-rows-fold-control="phone"]')!;
    expect(names(phone.parentElement!).indexOf(phone.previousElementSibling!.getAttribute('data-investor'))).toBe(PHONE_ROWS - 1);
    expect(within(table).getAllByRole('button', { name: `Show all ${list.length} investors` }).length).toBeGreaterThan(0);
  });

  it('indexes the investors for search and not their companies', () => {
    const { container } = render(<InvestorsPage />);
    const indexed = [...container.querySelectorAll('[data-pagefind-body]')].map((node) => node.textContent).join('\n');
    expect(indexed).toContain('B Capital. ');
    expect(indexed).not.toContain('Apptronik');
  });
});

describe('the investors filter', () => {
  it('narrows by investor or company, says how many match, and keeps the filter in the address', () => {
    const { container } = render(<InvestorsPage />);
    expect(status()).toBe(`${list.length} investors`);
    type('B Capital');
    expect(names(container)).toEqual(['B Capital']);
    expect(status()).toBe(`1 of ${list.length} investors`);
    expect(window.location.search).toBe('?q=B+Capital');
    type('apptronik');
    expect(names(container).sort()).toEqual(['B Capital', 'Google']);
    // Another name of a company finds its investors, and is not printed.
    type('ambidextrous');
    expect(names(container)).toEqual(['Tiger Global', 'Bow Capital']);
    expect(container.textContent).not.toMatch(/ambidextrous/i);
    fireEvent.click(screen.getByRole('button', { name: 'Clear the filter' }));
    expect(names(container)).toHaveLength(list.length);
    expect(search()).toHaveValue('');
    expect(window.location.search).toBe('');
    expect(screen.getByRole('status')).toHaveFocus();
  });

  it('narrows to a sector, alone and with a name', () => {
    const { container } = render(<InvestorsPage />);
    const sector = screen.getByRole('combobox', { name: 'Sector' });
    fireEvent.change(sector, { target: { value: 'lab-automation' } });
    const expected = list.filter((row) => row.rounds.some((round) => round.sector === 'lab-automation'));
    expect(names(container)).toEqual(expected.map((row) => row.name));
    // The rows keep the investor's other rounds, and its count covers them all.
    expect(expected.some((row) => row.rounds.some((round) => round.sector !== 'lab-automation'))).toBe(true);
    expect(status()).toBe(`${expected.length} of ${list.length} investors, with their rounds in every sector`);
    type('lightspeed');
    expect(names(container)).toEqual(['Lightspeed Venture Partners']);
    expect(status()).toBe(`1 of ${list.length} investors, with their rounds in every sector`);
  });

  it('says what found nothing and offers the way back', () => {
    const { container } = render(<InvestorsPage />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Sector' }), { target: { value: 'humanoids' } });
    type('zzzz');
    expect(container.querySelector('table')).toBeNull();
    expect(container.querySelector('[data-state="empty"]')).toHaveTextContent('No investor or company matches “zzzz” in Humanoids.');
    expect(status()).toBe(`0 of ${list.length} investors`);
    fireEvent.click(screen.getByRole('button', { name: `Show all ${list.length} investors` }));
    expect(names(container)).toHaveLength(list.length);
    expect(window.location.search).toBe('');
  });

  it('opens on the filter its address holds, as Back does, and drops a linked row with the first change', () => {
    window.history.replaceState(null, '', `${INVESTORS_PAGE_PATH}?q=khosla#investor-khosla-ventures`);
    const { container } = render(<InvestorsPage />);
    expect(names(container)).toEqual(['Khosla Ventures']);
    expect(search()).toHaveValue('khosla');
    type('eclipse');
    expect(window.location.hash).toBe('');
    expect(names(container)).toEqual(['Eclipse']);
  });
});

describe('the investors download', () => {
  const table = async () => csvParse((await GET().text()).replace(/^\uFEFF/, ''));

  it('gives one line per investor and round, each with its source and no unexplained blank', async () => {
    const rows = await table();
    expect(rows.columns).toEqual([...INVESTORS_CSV_COLUMNS]);
    const expected = list.flatMap((investor) => investor.rounds.map((round) => ({ investor, round })));
    expect(rows).toHaveLength(expected.length);
    rows.forEach((row, index) => {
      const { investor, round } = expected[index];
      expect(row).toMatchObject({
        investor_id: investor.id,
        investor: investor.name,
        closed_rounds_led: String(investor.closed),
        company: round.company,
        status: round.announced ? 'announced' : 'closed',
        amount_as_announced: round.amount,
        record: SITE_URL + round.href,
        permalink: `${SITE_URL}${INVESTORS_PAGE_PATH}#${investor.id}`,
      });
      if ('row' in round.record) {
        expect(row).toMatchObject({ country: round.record.row.country, source_url: round.record.row.sourceUrl });
      } else {
        const { hq, latestRound, stated } = round.record.company;
        const figure = stated?.['round.amountUsd'];
        expect(row.country).toBe(isoCountry(hq.country));
        expect(row.source_url).toBe(latestRound!.sourceUrl ?? figure?.sourceUrl);
        // A figure with a hedge, or in another currency, is a number here too.
        const amount = latestRound!.amountUsd ?? figure?.amount;
        expect(row.amount, round.key).toBe(amount === undefined ? 'not disclosed' : String(amount));
        expect(row.currency, round.key).toBe(amount === undefined ? 'not disclosed' : (latestRound!.amountUsd === null ? figure!.currency : 'USD'));
        expect(row.amount === 'not disclosed', round.key).toBe(row.amount_as_announced === 'not disclosed');
      }
      expect(row.source_url, round.key).toMatch(/^https?:\/\//);
      expect(row.country, round.key).toMatch(/^(?:[A-Z]{2}|not disclosed)$/);
      expect(row.country, round.key).not.toBe('UK');
      for (const url of row.company_sources.split('; ')) expect(url, round.key).toMatch(/^https:\/\//);
      for (const column of INVESTORS_CSV_COLUMNS) {
        if (column !== 'note' && column !== 'borderline_reason') expect(row[column], `${round.key} ${column}`).not.toBe('');
      }
    });
    // The count can be rebuilt from the lines.
    const khosla = rows.filter((row) => row.investor === 'Khosla Ventures');
    expect(khosla.filter((row) => row.status === 'closed')).toHaveLength(Number(khosla[0].closed_rounds_led));
    expect(rows.find((row) => row.company === 'SE3')).toMatchObject({ amount: '27040000', currency: 'EUR' });
    expect(rows.find((row) => row.company === 'Astribot')).toMatchObject({ amount: '1000000000', currency: 'CNY', country: 'CN' });
    expect(rows.find((row) => row.company === 'Mujin')).toMatchObject({ amount: '233000000', currency: 'USD', amount_as_announced: '$233M with debt', country: 'JP' });
    expect(rows.find((row) => row.company === 'Dream Labs' && row.investor === 'B Capital')).toMatchObject({ co_leads: 'Kindred Ventures' });
  });

  it('is linked under the table with the terms its structured data declares, and served as an attachment', async () => {
    const { container } = render(<InvestorsPage />);
    const reuse = container.querySelector('[data-reuse]')!;
    expect(container.querySelector('table')!.compareDocumentPosition(reuse) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(reuse as HTMLElement).getByRole('link', { name: 'Download the investors (CSV)' })).toHaveAttribute('href', INVESTORS_CSV_PATH);
    expect(within(reuse as HTMLElement).getByRole('link', { name: 'CC BY 4.0' })).toHaveAttribute('href', CONTENT_LICENSE_URL);
    expect(reuse).toHaveTextContent('credit Robot Wiki with a link');

    const nodes = [...container.querySelectorAll('script[type="application/ld+json"]')].map((node) => JSON.parse(node.textContent!));
    expect(nodes.map((node) => node['@type'])).toEqual(['WebPage', 'BreadcrumbList', 'Dataset']);
    expect(nodes[2]).toMatchObject({ license: CONTENT_LICENSE_URL, distribution: [{ contentUrl: SITE_URL + INVESTORS_CSV_PATH }] });
    expect(nodes[2].variableMeasured).toEqual((await table()).columns);
    const [first, last] = nodes[2].temporalCoverage.split('/');
    for (const row of await table()) {
      if (row.date !== 'not disclosed') expect(row.date >= first.slice(0, row.date.length) && row.date <= last, row.date).toBe(true);
    }

    const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
      headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
    };
    const rule = headers.find((entry) => entry.source === INVESTORS_CSV_PATH);
    expect(rule?.headers.find((header) => header.key === 'Content-Disposition')?.value).toContain('attachment');
  });
});

describe('links to the investors page', () => {
  it('is linked from “Who is investing”, and each name there opens its row', () => {
    const ids = new Set(list.map((investor) => investor.id));
    const { container } = render(<RecentRoundsPage />);
    const section = container.querySelector<HTMLElement>('#investors')!;
    expect(route(within(section).getByRole('link', { name: `All ${list.length} recorded lead investors` }))).toBe(INVESTORS_PAGE_PATH);
    // Both pages count a lead by one rule, and both say it.
    expect(section).toHaveTextContent(SOLE_INVESTOR_RULE);
    const rows = [...section.querySelectorAll('[data-investor-row]')];
    expect(rows.length).toBeGreaterThan(5);
    for (const row of rows) {
      const link = row.querySelector('a')!;
      expect(link).toHaveTextContent(row.getAttribute('data-investor-row')!);
      const { pathname, hash } = new URL(link.getAttribute('href')!, SITE_URL);
      expect(pathname).toBe(INVESTORS_PAGE_PATH);
      expect(ids.has(hash.slice(1)), hash).toBe(true);
    }
  });

  it('is in the sitemap and shares its h1', () => {
    expect(sitemap().map((entry) => entry.url)).toContain(SITE_URL + INVESTORS_PAGE_PATH);
    expect(metadata.robots).toBeUndefined();
    expect((metadata.openGraph as { title: string }).title).toBe(INVESTORS_PAGE_TITLE);
  });
});
