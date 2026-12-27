import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CompaniesPage, { metadata } from '@/app/companies/page';
import { COMPANIES } from '@/data/companies';
import { UNITREE_PROFILE } from '@/data/company-profiles/unitree';
import { LISTINGS, ROUNDS } from '@/data/rounds';
import { companyRows, companyWork } from '@/lib/companies-page';
import { companyPageHrefs, companyPageSlugs } from '@/lib/company-page-links';
import { COMPANIES_PATH, COMPANIES_TITLE, companyPagePath } from '@/lib/company-pages';
import { MARKET_MAP_AS_OF, formatShortDate } from '@/lib/market-map';
import { SITE_URL } from '@/lib/site';

/** next/link drops the trailing slash outside the app's config. */
const route = (link: Element | null) => (link?.getAttribute('href') ?? '').replace(/\/?$/, '/');

function jsonLd(container: HTMLElement): Array<Record<string, unknown>> {
  return [...container.querySelectorAll('script[type="application/ld+json"]')].map((node) =>
    JSON.parse(node.textContent!),
  );
}

describe('/companies/', () => {
  it('lists every company page once, A to Z, each under the name its page carries', () => {
    const { container } = render(<CompaniesPage />);
    const links = [...container.querySelectorAll('[data-company-row] th a')];
    expect(links.map(route).sort()).toEqual(companyPageSlugs().map(companyPagePath).sort());
    const names = links.map((link) => link.textContent!);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })));
    const hrefs = companyPageHrefs();
    for (const link of links) {
      const company = COMPANIES.find((row) => hrefs[row.id] === route(link))!;
      expect(link.textContent).toBe(company.name);
    }
  });

  it('dates the table by the market map, whose record it prints', () => {
    const { container } = render(<CompaniesPage />);
    expect(container.querySelector('h1')).toHaveTextContent(COMPANIES_TITLE);
    const lead = container.querySelector('[data-page-lead]')!;
    expect(lead).toHaveTextContent(`What ${companyPageSlugs().length} robotics companies build`);
    expect(lead.querySelector('time')).toHaveAttribute('datetime', MARKET_MAP_AS_OF);
    expect(route(container.querySelector('caption a'))).toBe('/market-map/');
  });

  it('prints the recorded round, and says when a value is missing or does not apply', () => {
    const row = (id: string) => companyRows().find((entry) => entry.id === id)!;
    expect(row('figure-ai')).toMatchObject({ round: 'Series C', roundKnown: true, roundDate: '16 Sep 2025' });
    // Funded by its parent: no round of its own.
    expect(row('nvidia-robotics')).toMatchObject({ round: 'n/a', roundKnown: false, roundDate: null });
    // A dated round of no stated type, and no round on record at all.
    expect(row('galbot')).toMatchObject({ round: 'Type not disclosed', roundKnown: false, roundDate: '2 Mar 2026' });
    expect(row('physical-intelligence')).toMatchObject({ round: 'not disclosed', roundKnown: false, roundDate: null });
    // Only the country is on record.
    expect(row('skild-ai')).toMatchObject({ city: null, country: 'United States' });
  });

  it('dates and places each company as the other pages do', () => {
    const row = (id: string) => companyRows().find((entry) => entry.id === id)!;
    const listed = UNITREE_PROFILE.listing.listed.value.date;
    expect(row('unitree-robotics')).toMatchObject({
      city: 'Hangzhou', country: 'China', round: 'IPO', roundDate: formatShortDate(listed),
    });
    expect(LISTINGS.find(({ company }) => company === 'Unitree Robotics')!.date).toBe(listed);
    expect(row('1x-technologies').city).toBe('San Carlos');
    expect(ROUNDS.filter(({ company }) => company === '1X Technologies').map(({ city }) => city)).toEqual([
      'San Carlos, Calif.',
    ]);
    // The buyer stays in the row, beside an acquisition that names none.
    expect(row('boston-dynamics').work).toContain('Hyundai Motor Group subsidiary');
  });

  it('prints no amount or valuation, and sends the reader to the profile for them', () => {
    const { container } = render(<CompaniesPage />);
    expect([...container.querySelectorAll('thead th')].map((head) => head.textContent)).toEqual([
      'Company', 'Based in', 'What it does', 'Latest round',
    ]);
    for (const cell of container.querySelectorAll('tbody td:last-child')) expect(cell.textContent).not.toMatch(/[$¥€]/);
    expect(container.querySelector('caption')).toHaveTextContent(
      'Each profile gives the amount, the valuation, their sources and any caveat.',
    );
  });

  it('cuts each description at a whole statement of what the company does', () => {
    expect(companyWork('Builds A2 robots, v1.5 at $2.5B; listed in May.')).toBe('Builds A2 robots, v1.5 at $2.5B');
    expect(companyWork('Builds models. Its weights are open.')).toBe('Builds models');
    for (const { work, name } of companyRows()) {
      expect(work, name).toMatch(/^(?:Builds|Develops|Provides|Began) /);
      expect(work, name).not.toMatch(/[.,;:]$/);
      // An opened bracket is closed before the cut.
      expect(work.split('(').length, name).toBe(work.split(')').length);
    }
  });

  it('gives search engines the same list and the trail to it', () => {
    const { container } = render(<CompaniesPage />);
    const [trail, list] = jsonLd(container);
    expect(trail).toMatchObject({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { position: 1, name: 'Home', item: `${SITE_URL}/` },
        { position: 2, name: 'Company profiles', item: `${SITE_URL}${COMPANIES_PATH}` },
      ],
    });
    expect(list).toMatchObject({ '@type': 'CollectionPage', name: COMPANIES_TITLE, url: `${SITE_URL}${COMPANIES_PATH}` });
    const items = (list.mainEntity as { numberOfItems: number; itemListElement: Array<{ name: string; url: string }> });
    expect(items.numberOfItems).toBe(companyPageSlugs().length);
    expect(items.itemListElement.map(({ name, url }) => [name, url])).toEqual(
      [...container.querySelectorAll('[data-company-row] th a')].map((link) => [link.textContent, SITE_URL + route(link)]),
    );
    expect((metadata.openGraph as { title: string }).title).toBe(COMPANIES_TITLE);
  });
});
