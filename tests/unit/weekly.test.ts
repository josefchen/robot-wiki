import { describe, expect, it } from 'vitest';
import { GET as weeklyFeed } from '@/app/weekly/feed.xml/route';
import sitemap from '@/app/sitemap';
import { DEVELOPMENTS, NOW_AS_OF, type Development } from '@/data/now';
import { WEEKLY_EDITIONS } from '@/data/weekly';
import type { ChangeRow } from '@/lib/changes-page';
import { findBannedVocabulary } from '@/lib/prose-lint';
import { SITE_URL } from '@/lib/site';
import { meaningParts, readNext, resolveEdition, weeklyEditions } from '@/lib/weekly';
import { WEEKLY_EDITION_PATHS, WEEKLY_PATH, formatWeek, weekSpan } from '@/lib/weekly-paths';

/**
 * The weekly editions: ISO weeks, the editor's choice of findings held to
 * its week, and everything an edition derives from data/now.ts and
 * data/updates.ts.
 */

const finding = (id: string, date: string, href?: string): Development => ({
  id,
  date,
  area: 'models',
  what: `${id}.`,
  means: id,
  doesNotMean: id,
  sourceUrl: 'https://example.org/',
  sourceTitle: id,
  sourceType: 'primary',
  wording: id,
  ...(href ? { reading: { href, label: id } } : {}),
});

const change = (date: string, href: string): ChangeRow => ({
  id: `${date}${href}`,
  date,
  href,
  title: href,
  note: date,
  titleEnd: '.',
});

describe('ISO weeks', () => {
  it('run Monday to Sunday and cross a year', () => {
    expect(weekSpan('2026-w51')).toEqual({ from: '2026-12-14', to: '2026-12-20' });
    expect(weekSpan('2026-w01')).toEqual({ from: '2025-12-29', to: '2026-01-04' });
    expect(weekSpan('2026-w53')).toEqual({ from: '2026-12-28', to: '2027-01-03' });
    expect(weekSpan('2027-w01')).toEqual({ from: '2027-01-04', to: '2027-01-10' });
  });

  it('refuse a week the year does not have', () => {
    for (const week of ['2027-w53', '2026-w00', '2026-W51', '2026-51']) {
      expect(() => weekSpan(week), week).toThrow(week.slice(0, 4));
    }
  });

  it('are named by their days', () => {
    expect(formatWeek(weekSpan('2026-w51'))).toBe('14 to 20 December 2026');
    expect(formatWeek(weekSpan('2026-w49'))).toBe('30 November to 6 December 2026');
    expect(formatWeek(weekSpan('2026-w53'))).toBe('28 December to 3 January 2027');
  });
});

describe('an edition', () => {
  const rows = [
    finding('sunday', '2026-12-20', '/frontier/agentic-robotics/#a'),
    finding('monday', '2026-12-14', '/frontier/agentic-robotics/#b'),
    finding('early', '2026-12-13'),
  ];

  it('holds its week, keeps the chosen order and lists the rest', () => {
    const edition = resolveEdition({ week: '2026-w51', lead: ['monday'], meaning: [], read: [] }, rows, [], '2026-12-20');
    expect(edition.lead.map((row) => row.id)).toEqual(['monday']);
    expect(edition.also.map((row) => row.id)).toEqual(['sunday']);
    expect(edition.complete).toBe(true);
  });

  it('stays in progress until the research check reaches its Sunday', () => {
    const edition = resolveEdition({ week: '2026-w51', lead: ['monday'], meaning: [], read: [] }, rows, [], '2026-12-19');
    expect(edition.complete).toBe(false);
  });

  it('refuses a finding from another week', () => {
    expect(() => resolveEdition({ week: '2026-w51', lead: ['early'], meaning: [], read: [] }, rows, [])).toThrow('early');
  });

  it('lists each changed guide once, new guides first', () => {
    const changes = [
      change('2026-12-20', '/data-hardware/data-market/'),
      change('2026-12-19', '/data-hardware/data-market/'),
      change('2026-12-16', '/frontier/humanoid-robots/'),
      change('2026-12-13', '/frontier/reliability-gap/'),
    ];
    const edition = resolveEdition({ week: '2026-w51', lead: ['monday'], meaning: [], read: [] }, rows, changes);
    expect(edition.guides.map((row) => [row.href, row.note])).toEqual([
      ['/frontier/humanoid-robots/', '2026-12-16'],
      ['/data-hardware/data-market/', '2026-12-20'],
    ]);
  });

  it('recommends published guides only, each with its reason', () => {
    const read = [{ guide: 'frontier/agentic-robotics' as const, why: 'Because.' }];
    expect(readNext({ week: '2026-w51', read })).toMatchObject([{ href: '/frontier/agentic-robotics/', why: 'Because.' }]);
    expect(() => readNext({ week: '2026-w51', read: [{ guide: 'frontier/none', why: '' }] })).toThrow('frontier/none');
  });

  it('links each claim to its finding, here or on Robotics now', () => {
    expect(meaningParts('Then [two](monday) and [one](sunday).', [rows[1]], [rows[0]])).toEqual([
      { text: 'Then ' },
      { text: 'two', href: '#news-monday' },
      { text: ' and ' },
      { text: 'one', href: '/now/#news-sunday' },
      { text: '.' },
    ]);
    expect(() => meaningParts('[lost](early)', [], rows.slice(0, 2))).toThrow('early');
  });
});

describe('the published editions', () => {
  const editions = weeklyEditions();

  it('are one per week, newest first, none ahead of the research check', () => {
    const weeks = WEEKLY_EDITIONS.map(({ week }) => week);
    expect(weeks).toEqual([...new Set(weeks)].sort().reverse());
    for (const edition of editions) expect(edition.from <= NOW_AS_OF, edition.week).toBe(true);
    for (const edition of editions.slice(1)) expect(edition.complete, edition.week).toBe(true);
  });

  it('lead with three to seven findings, each named once', () => {
    for (const { week, lead, also } of editions) {
      expect(lead.length, week).toBeGreaterThanOrEqual(3);
      expect(lead.length, week).toBeLessThanOrEqual(7);
      expect(new Set(lead).size, week).toBe(lead.length);
      const inWeek = DEVELOPMENTS.filter((row) => weekSpan(week).from <= row.date && row.date <= weekSpan(week).to);
      expect(lead.length + also.length, week).toBe(inWeek.length);
    }
  });

  it('say what the findings mean in at most three short, linked paragraphs', () => {
    for (const { week, meaning } of WEEKLY_EDITIONS) {
      expect(meaning.length, week).toBeLessThanOrEqual(3);
      for (const paragraph of meaning) {
        expect(paragraph, week).toMatch(/\]\([\w-]+\)/);
        expect(paragraph.split(/\s+/).length, paragraph).toBeLessThanOrEqual(70);
        expect(paragraph, week).not.toMatch(/[‒–—―−]| - /);
        expect(findBannedVocabulary(paragraph), paragraph).toEqual([]);
      }
    }
  });

  it('recommend three to five guides, each in one plain sentence', () => {
    for (const { week, read } of WEEKLY_EDITIONS) {
      expect(read.length, week).toBeGreaterThanOrEqual(3);
      expect(read.length, week).toBeLessThanOrEqual(5);
      expect(new Set(read.map(({ guide }) => guide)).size, week).toBe(read.length);
      for (const { why } of read) {
        expect(why, week).toMatch(/^[A-Z][^.!?]*\.$/);
        expect(why, week).not.toMatch(/[‒–—―−]/);
        expect(why.length, why).toBeLessThanOrEqual(110);
      }
    }
  });

  it('are in the sitemap with their index', () => {
    const urls = sitemap().map((entry) => entry.url);
    for (const path of [WEEKLY_PATH, ...WEEKLY_EDITION_PATHS]) expect(urls).toContain(SITE_URL + path);
  });

  it('reach the feed once their week is over', async () => {
    const doc = new DOMParser().parseFromString(await weeklyFeed().text(), 'application/xml');
    expect(doc.querySelector('parsererror')).toBeNull();
    const complete = editions.filter((edition) => edition.complete);
    expect([...doc.querySelectorAll('item > link')].map((node) => node.textContent)).toEqual(
      complete.map(({ href }) => SITE_URL + href),
    );
    expect(doc.querySelector('item > description')?.textContent).toContain(complete[0].lead[0].doesNotMean);
  });
});
