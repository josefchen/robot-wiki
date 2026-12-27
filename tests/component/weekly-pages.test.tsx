import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import WeeklyIndexPage from '@/app/weekly/page';
import WeeklyEditionPage, { generateStaticParams } from '@/app/weekly/[week]/page';
import { NOW_AS_OF } from '@/data/now';
import { routeDateModified } from '@/lib/content-dates';
import { AUTHOR_NAME } from '@/lib/identity';
import { SITE_URL } from '@/lib/site';
import { weeklyEditions } from '@/lib/weekly';
import { WEEKLY_PATH, WEEKLY_TITLE } from '@/lib/weekly-paths';

const editions = weeklyEditions();
const route = (link: Element | null) => (link?.getAttribute('href') ?? '').replace(/\/?$/, '/');

const jsonLd = (container: HTMLElement): Array<Record<string, unknown>> =>
  [...container.querySelectorAll('script[type="application/ld+json"]')].map((node) => JSON.parse(node.textContent!));
const ofType = (container: HTMLElement, type: string) => jsonLd(container).find((node) => node['@type'] === type)!;

describe('/weekly/', () => {
  it('lists every edition, newest first, with the finding it leads with', () => {
    const { container } = render(<WeeklyIndexPage />);
    const rows = [...container.querySelectorAll('[data-change]')];
    expect(rows.map((row) => row.getAttribute('data-change'))).toEqual(editions.map(({ week }) => week));
    rows.forEach((row, index) => {
      expect(route(row.querySelector('a'))).toBe(editions[index].href);
      expect(row).toHaveTextContent(editions[index].lead[0].what);
      expect(row.textContent?.includes('in progress')).toBe(!editions[index].complete);
    });
  });
});

describe.each(generateStaticParams())('/weekly/$week/', ({ week }) => {
  const edition = editions.find((entry) => entry.week === week)!;
  const page = async () => render(await WeeklyEditionPage({ params: Promise.resolve({ week }) })).container;

  it('states its closing date, or that the week is in progress', async () => {
    const lead = (await page()).querySelector('[data-page-lead]')!;
    expect(lead.querySelector('time')?.getAttribute('datetime')).toBe(edition.complete ? edition.to : NOW_AS_OF);
    expect(lead.textContent?.startsWith('Week in progress')).toBe(!edition.complete);
  });

  it('names the list of editions above the title, in the same trail search engines read', async () => {
    const container = await page();
    const trail = container.querySelector('nav[aria-label="Breadcrumb"]')!;
    expect([...trail.querySelectorAll('a')].map((link) => [link.textContent, route(link)])).toEqual([
      [WEEKLY_TITLE, WEEKLY_PATH],
    ]);
    expect(trail.compareDocumentPosition(container.querySelector('h1')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(ofType(container, 'BreadcrumbList').itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: WEEKLY_TITLE, item: `${SITE_URL}${WEEKLY_PATH}` },
      { '@type': 'ListItem', position: 3, name: edition.title, item: `${SITE_URL}${edition.href}` },
    ]);
    // The trail holds the link to every edition, so the row under the lead does not repeat it.
    expect([...container.querySelectorAll('nav[aria-label="Weekly editions"] a')].map(route)).not.toContain(WEEKLY_PATH);
  });

  it('is an article by the site author, modified when the page was, with no publication date', async () => {
    const container = await page();
    const article = ofType(container, 'Article');
    expect(article).toMatchObject({
      headline: container.querySelector('h1')!.textContent,
      url: `${SITE_URL}${edition.href}`,
      author: { '@type': 'Person', name: AUTHOR_NAME },
      dateModified: routeDateModified(edition.href),
    });
    // The lead's date closes the week. The page went up on another day.
    expect(article).not.toHaveProperty('datePublished');
  });

  it('gives the chosen findings in full and links the others to their record', async () => {
    const container = await page();
    expect([...container.querySelectorAll('[data-now-row]')].map((row) => row.getAttribute('data-now-row'))).toEqual(
      edition.lead.map(({ id }) => id),
    );
    expect([...container.querySelectorAll('[data-weekly-also] a')].map((link) => link.getAttribute('href'))).toEqual(
      edition.also.map(({ id }) => `/now/#news-${id}`),
    );
  });

  it('lists every guide that changed and names each section once', async () => {
    const container = await page();
    expect([...container.querySelectorAll('[data-change]')].map((row) => row.getAttribute('data-change'))).toEqual(
      edition.guides.map(({ id }) => id),
    );
    const ids = [...container.querySelectorAll('[id]')].map((node) => node.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
