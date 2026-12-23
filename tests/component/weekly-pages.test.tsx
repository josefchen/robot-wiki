import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import WeeklyIndexPage from '@/app/weekly/page';
import WeeklyEditionPage, { generateStaticParams } from '@/app/weekly/[week]/page';
import { NOW_AS_OF } from '@/data/now';
import { weeklyEditions } from '@/lib/weekly';

const editions = weeklyEditions();
const route = (link: Element | null) => (link?.getAttribute('href') ?? '').replace(/\/?$/, '/');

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
