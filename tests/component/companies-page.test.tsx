import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { csvParse } from 'd3-dsv';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CompaniesPage, { metadata } from '@/app/companies/page';
import { COMPANIES } from '@/data/companies';
import { UNITREE_PROFILE } from '@/data/company-profiles/unitree';
import { PUBLIC_COMPANIES } from '@/data/public-companies';
import { LISTINGS, ROUNDS } from '@/data/rounds';
import { COMPANIES_CSV_COLUMNS, COMPANIES_CSV_PATH } from '@/lib/companies-csv';
import { companiesLead } from '@/lib/companies-page';
import { companyPageHrefs, companyPageSlugs } from '@/lib/company-page-links';
import { COMPANIES_LABEL, COMPANIES_PATH, COMPANIES_TITLE, companyPagePath } from '@/lib/company-pages';
import { formatLongDate } from '@/lib/dates';
import { listedCompanyIds } from '@/lib/listed-companies';
import { MARKET_MAP_AS_OF, companyWork, formatShortDate, sortCompanies } from '@/lib/market-map';
import { SITE_URL } from '@/lib/site';

const TIMEOUT = 30_000;

afterEach(() => {
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
});

function jsonLd(container: HTMLElement): Array<Record<string, unknown>> {
  return [...container.querySelectorAll('script[type="application/ld+json"]')].map((node) =>
    JSON.parse(node.textContent!),
  );
}

const rowIds = () => [...document.querySelectorAll<HTMLElement>('[data-company-row]')].map((row) => row.dataset.companyRow);
const row = (id: string) => document.querySelector<HTMLElement>(`[data-company-row="${id}"]`)!;

describe('/companies/', () => {
  it('puts every company in the HTML a reader without JavaScript gets, A to Z', () => {
    const html = document.createElement('div');
    html.innerHTML = renderToString(<CompaniesPage />);
    const rows = [...html.querySelectorAll('[data-company-row]')];
    expect(rows.map((entry) => entry.getAttribute('data-company-row'))).toEqual(
      sortCompanies(COMPANIES, { key: 'name', descending: false }).map((company) => company.id),
    );
    expect(rows).toHaveLength(COMPANIES.length);
    expect(html.querySelector(`a[href="${COMPANIES_CSV_PATH}"]`)).toHaveTextContent(`Download all ${COMPANIES.length} companies (CSV)`);
  }, TIMEOUT);

  it('links every company page from its company, and dates the comparison with Recent rounds, not the table', () => {
    const { container } = render(<CompaniesPage />);
    const hrefs = companyPageHrefs();
    const links = screen.getAllByRole('link', { name: / profile$/ });
    expect(links.map((link) => link.getAttribute('href')).sort()).toEqual(companyPageSlugs().map(companyPagePath).sort());
    for (const [id, href] of Object.entries(hrefs)) {
      expect(within(row(id)).getByRole('link', { name: / profile$/ })).toHaveAttribute('href', href);
    }
    expect(container.querySelector('h1')).toHaveTextContent(COMPANIES_TITLE);
    const lead = container.querySelector('[data-page-lead]')!;
    expect(lead.textContent).toBe(`${companiesLead()}.`);
    expect(lead).toHaveTextContent(`${COMPANIES.length} robotics companies to sort, filter and download`);
    // The records were read on many days, so no one date heads them.
    expect(lead.querySelector('time')).toBeNull();
    expect(container.querySelector('[data-as-of]')!.textContent).toBe(
      `Latest rounds were compared with Recent rounds, which run to ${formatLongDate(MARKET_MAP_AS_OF)}. Each record gives the day its own sources were read.`,
    );
  }, TIMEOUT);

  it('prints the record, its bounds, and why a value is missing', () => {
    render(<CompaniesPage />);
    expect(row('figure-ai')).toHaveTextContent('over $1B');
    expect(row('figure-ai')).toHaveTextContent('16 Sep 2025');
    expect(row('figure-ai')).toHaveTextContent('see its caveat');
    // Funded by its parent: no round of its own.
    expect(row('nvidia-robotics')).toHaveTextContent('n/a');
    // A dated round of no stated type, and only a country on record.
    expect(row('galbot')).toHaveTextContent('Type not disclosed');
    expect(row('galbot')).toHaveTextContent('2 Mar 2026');
    expect(row('skild-ai').children[1]).toHaveTextContent(/^United States$/);
    // The rest of a list of customers is in the record the name opens.
    const agility = COMPANIES.find((company) => company.id === 'agility-robotics')!;
    expect(row('agility-robotics')).toHaveTextContent(agility.deployments[0]);
    expect(row('agility-robotics')).toHaveTextContent(`${agility.deployments.length - 1} more in the record`);
  }, TIMEOUT);

  it('dates and places each company as the other pages do', () => {
    render(<CompaniesPage />);
    const listed = UNITREE_PROFILE.listing.listed.value.date;
    expect(row('unitree-robotics')).toHaveTextContent('Hangzhou');
    expect(row('unitree-robotics')).toHaveTextContent(formatShortDate(listed));
    expect(LISTINGS.find(({ company }) => company === 'Unitree Robotics')!.date).toBe(listed);
    expect(row('1x-technologies')).toHaveTextContent('San Carlos');
    expect(ROUNDS.filter(({ company }) => company === '1X Technologies').map(({ city }) => city)).toEqual([
      'San Carlos, Calif.',
    ]);
    // The buyer stays in the row, beside an acquisition that names none.
    expect(row('boston-dynamics')).toHaveTextContent('Hyundai Motor Group subsidiary');
  }, TIMEOUT);

  it('sends a listed company to its market value', () => {
    render(<CompaniesPage />);
    const ids = listedCompanyIds();
    expect(ids).toEqual(expect.arrayContaining(['unitree-robotics', 'agility-robotics', 'symbotic', 'serve-robotics']));
    expect(ids).not.toContain('figure-ai');
    const names = PUBLIC_COMPANIES.map((company) => company.name);
    expect(names).toContain('Unitree Robotics');
    expect(screen.getAllByRole('link', { name: /: market value$/ })).toHaveLength(ids.length);
  }, TIMEOUT);

  it('sorts from a head, keeps the order in the address and turns it round', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/companies/');
    render(<CompaniesPage />);
    const head = () => screen.getByRole('columnheader', { name: 'Valuation' });
    expect(screen.getByRole('columnheader', { name: 'Company' })).toHaveAttribute('aria-sort', 'ascending');
    await user.click(within(head()).getByRole('button'));
    expect(head()).toHaveAttribute('aria-sort', 'descending');
    expect(window.location.search).toBe('?sort=valuation-desc');
    expect(rowIds()).toEqual(sortCompanies(COMPANIES, { key: 'valuation', descending: true }).map((company) => company.id));
    await user.click(within(head()).getByRole('button'));
    expect(head()).toHaveAttribute('aria-sort', 'ascending');
    // The phone's list sorts the same table.
    await user.selectOptions(screen.getByLabelText('Sort by'), 'round');
    expect(window.location.search).toBe('?sort=round-desc');
    // Another view keeps the order for when the reader comes back.
    await user.click(screen.getByRole('button', { name: 'Grid' }));
    expect(window.location.pathname + window.location.search).toBe('/companies/?view=grid&sort=round-desc');
  }, TIMEOUT);

  it('finds a company by its lead investor and says so', async () => {
    const user = userEvent.setup();
    render(<CompaniesPage />);
    await user.type(screen.getByRole('searchbox'), 'B Capital');
    expect(rowIds()).toContain('apptronik');
    expect(document.querySelector('[data-result-count]')).toHaveTextContent(/^\d+ of \d+ companies, \d+ by lead investor$/);
    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'figure, 1x');
    expect(rowIds()).toEqual(['1x-technologies', 'figure-ai']);
    expect(document.querySelector('[data-result-count]')).toHaveTextContent(/companies$/);
  }, TIMEOUT);

  it('opens a company\u2019s record from its name and gives focus back', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/companies/?q=figure');
    render(<CompaniesPage />);
    const name = within(row('figure-ai')).getByRole('button', { name: 'Figure AI' });
    await user.click(name);
    expect(screen.getByRole('dialog', { name: 'Figure AI' })).toBeInTheDocument();
    expect(window.location.pathname + window.location.search + window.location.hash).toBe('/companies/?q=figure#company-figure-ai');
    expect(name).toHaveAttribute('aria-expanded', 'true');
    await act(async () => { await user.keyboard('{Escape}'); });
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(name).toHaveFocus();
  }, TIMEOUT);

  it('downloads the rows the reader has left, in their order, with the published columns', async () => {
    const user = userEvent.setup();
    let saved: Blob | null = null;
    vi.stubGlobal('URL', Object.assign(URL, {
      createObjectURL: (blob: Blob) => { saved = blob; return 'blob:x'; },
      revokeObjectURL: () => {},
    }));
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    window.history.replaceState(null, '', '/companies/?q=figure,1x,apptronik&sort=valuation-desc');
    render(<CompaniesPage />);
    await user.click(screen.getByRole('button', { name: 'Download 3 companies (CSV)' }));
    expect(click).toHaveBeenCalledTimes(1);
    const text = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.readAsText(saved!);
    });
    const table = csvParse(text.replace(/^\uFEFF/, ''));
    expect(table.columns).toEqual([...COMPANIES_CSV_COLUMNS]);
    expect(table.map((entry) => entry.id)).toEqual(['figure-ai', 'apptronik', '1x-technologies']);
    expect(table[0].latest_round_usd).toBe('not disclosed');
    expect(table[0].latest_round_stated).toBe('over $1B');
    expect(table[0].deployments).toContain('BMW, Spartanburg');
  }, TIMEOUT);

  it('cuts each description at a whole statement of what the company does', () => {
    expect(companyWork('Builds A2 robots, v1.5 at $2.5B; listed in May.')).toBe('Builds A2 robots, v1.5 at $2.5B');
    expect(companyWork('Builds models. Its weights are open.')).toBe('Builds models');
    for (const { description, name } of COMPANIES) {
      const work = companyWork(description);
      expect(work, name).not.toMatch(/[.,;:]$/);
      // "U.S. allies" would be cut after "U.S".
      expect(work, name).not.toMatch(/\.[A-Z]$/);
      // An opened bracket is closed before the cut.
      expect(work.split('(').length, name).toBe(work.split(')').length);
    }
  });

  it('opens the record from the word on its caveat, dated or not', async () => {
    const user = userEvent.setup();
    render(<CompaniesPage />);
    // Physical Intelligence's latest round has a valuation and no date.
    await user.click(screen.getByRole('button', { name: 'Physical Intelligence: see the caveat on its latest round' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('talks to raise at least $1B');
  }, TIMEOUT);

  it('names an order that a shared link turned round', () => {
    window.history.replaceState(null, '', '/companies/?sort=valuation-asc');
    render(<CompaniesPage />);
    expect(screen.getByRole('combobox', { name: 'Sort by' })).toHaveDisplayValue('Highest valuation, reversed');
    window.history.replaceState(null, '', '/companies/');
  }, TIMEOUT);

  it('gives search engines the same list and the trail to it', () => {
    const { container } = render(<CompaniesPage />);
    const [trail, list] = jsonLd(container);
    expect(trail).toMatchObject({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { position: 1, name: 'Home', item: `${SITE_URL}/` },
        { position: 2, name: COMPANIES_LABEL, item: `${SITE_URL}${COMPANIES_PATH}` },
      ],
    });
    expect(list).toMatchObject({ '@type': 'CollectionPage', name: COMPANIES_TITLE, url: `${SITE_URL}${COMPANIES_PATH}` });
    const items = list.mainEntity as { numberOfItems: number; itemListElement: Array<{ name: string; url: string }> };
    expect(items.numberOfItems).toBe(COMPANIES.length);
    const hrefs = companyPageHrefs();
    expect(items.itemListElement.map(({ url }) => url)).toEqual(
      rowIds().map((id) => SITE_URL + (hrefs[id!] ?? `${COMPANIES_PATH}#company-${id}`)),
    );
    expect((metadata.openGraph as { title: string }).title).toBe(COMPANIES_TITLE);
  }, TIMEOUT);
});
