import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import CompanyProfilePage, { generateStaticParams } from '@/app/companies/[slug]/page';
import { companyForPage } from '@/lib/company-page-links';
import { COMPANIES_LABEL, COMPANIES_PATH, companyPagePath } from '@/lib/company-pages';
import { SITE_URL } from '@/lib/site';
import { companyEntity } from '@/lib/structured-data';

vi.mock('@/components/model-viewer/model-viewer.css', () => ({}));

/** next/link drops the trailing slash outside the app's config. */
const route = (link: Element | null) => (link?.getAttribute('href') ?? '').replace(/\/?$/, '/');

type Organization = {
  name: string;
  alternateName?: string[];
  url: string;
  logo?: string;
  foundingDate: string;
  address: { addressLocality?: string; addressCountry?: string };
};

describe.each(generateStaticParams())('/companies/$slug/', ({ slug }) => {
  it('trails back to the profiles, and tells search engines only what the page prints', async () => {
    const path = companyPagePath(slug);
    const { container } = render(await CompanyProfilePage({ params: Promise.resolve({ slug }) }));
    const nodes = [...container.querySelectorAll('script[type="application/ld+json"]')].map((node) =>
      JSON.parse(node.textContent!),
    );
    const h1 = container.querySelector('h1')!;

    const trail = container.querySelector('nav[aria-label="Breadcrumb"]')!;
    expect([...trail.querySelectorAll('a')].map((link) => [link.textContent, route(link)])).toEqual([
      [COMPANIES_LABEL, COMPANIES_PATH],
    ]);
    expect(trail.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(nodes.find((node) => node['@type'] === 'BreadcrumbList').itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: COMPANIES_LABEL, item: `${SITE_URL}${COMPANIES_PATH}` },
      { '@type': 'ListItem', position: 3, name: h1.textContent, item: `${SITE_URL}${path}` },
    ]);
    // One link to the profiles, not a second in the row under the title.
    expect([...container.querySelectorAll('header a')].map(route)).not.toContain(COMPANIES_PATH);

    const page = nodes.find((node) => node['@type'] === 'WebPage');
    expect(page.lastReviewed).toBe(container.querySelector('[data-page-lead] time')!.getAttribute('datetime'));

    for (const script of container.querySelectorAll('script')) script.remove();
    const text = container.textContent!;
    const company = page.mainEntity as Organization;
    expect(text).toContain(company.name);
    for (const name of company.alternateName ?? []) expect(text).toContain(name);
    expect(text).toContain(company.foundingDate);
    if (company.address.addressLocality) expect(text).toContain(company.address.addressLocality);
    if (company.address.addressCountry) {
      const { hq } = companyForPage(path);
      expect(container.querySelector('[data-field="hq"]')).toHaveTextContent(hq.city ? `${hq.city}, ${hq.country}` : hq.country);
    }
    if (company.logo) expect(container.querySelector('[data-company-logo][data-logo-state="image"]')).not.toBeNull();
    const host = new URL(company.url).host.replace(/^www\./, '');
    expect(text.includes(host) || container.querySelector(`a[href*="${host}"]`) !== null, host).toBe(true);
  }, 60_000);
});

describe('companyEntity', () => {
  it('names the company behind a product line, and not the product\u2019s other names', () => {
    const path = companyPagePath('tesla-optimus');
    const tesla = companyEntity(path, companyForPage(path), { printsRecord: true });
    expect(tesla).toMatchObject({ '@type': 'Organization', '@id': `${SITE_URL}${path}#company`, name: 'Tesla' });
    expect(tesla).not.toHaveProperty('alternateName');
  });

  it('keeps the map\u2019s other names, mark and country off a page that does not print them', () => {
    const path = companyPagePath('unitree');
    const company = companyForPage(path);
    expect(companyEntity(path, company, { printsRecord: true })).toMatchObject({ alternateName: ['Yushu Technology'] });
    expect(companyEntity(path, company, { printsRecord: false })).toEqual({
      '@type': 'Organization',
      '@id': `${SITE_URL}${path}#company`,
      name: 'Unitree Robotics',
      url: 'https://www.unitree.com',
      foundingDate: '2016',
      address: { '@type': 'PostalAddress', addressLocality: 'Hangzhou' },
    });
  });
});
