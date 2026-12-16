import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { COMPANIES } from '@/data/companies';
import {
  DEFAULT_MARKET_MAP_FILTERS,
  absentFigure,
  bubblePoints,
  companyStatusLabel,
  filterCompanies,
  formatShortDate,
  roundSource,
} from '@/lib/market-map';
import type { Company } from '@/data/schemas/company';
import { CompanyDetail, CompanyRecord } from '@/components/market-map/company-card';
import { companyPageHrefs } from '@/lib/company-page-links';
import { MarketMap } from '@/components/market-map/market-map';

const COMPANY_COUNT = COMPANIES.length;
const countWhere = (keep: (company: Company) => boolean) => COMPANIES.filter(keep).length;
const HUMANOIDS = countWhere((c) => c.segment === 'humanoids');
const US_HUMANOIDS = countWhere((c) => c.segment === 'humanoids' && c.hq.country === 'US');
const US_HUMANOIDS_HIGH = countWhere((c) => c.segment === 'humanoids' && c.hq.country === 'US' && c.confidence === 'high');
const of = (shown: number) => `${shown} of ${COMPANY_COUNT} companies`;
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

/** Every company tile on the map (one button per company). */
function tiles(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('button[data-map-tile]'));
}

function tile(id: string): HTMLElement {
  const el = document.querySelector<HTMLElement>(`button[data-map-tile="${id}"]`);
  if (!el) throw new Error(`no tile for ${id}`);
  return el;
}

/**
 * The research-page selected state: the open
 * company's tile reads in ink weight on a 1 px ink rule with no fill, tint
 * or accent bar, and every other tile keeps the same 1 px rule, transparent,
 * so selection does not move the layout.
 */
function expectSelectedTile(id: string) {
  const selected = tile(id);
  expect(selected).toHaveClass('border-l', 'border-l-ink');
  for (const retired of ['border-l-2', 'border-l-accent', 'border-l-transparent']) {
    expect(selected).not.toHaveClass(retired);
  }
  expect([...selected.classList].filter((name) => /(^|:)bg-/.test(name))).toEqual([]);
  expect(selected.querySelector('[data-tile-name]')).toHaveClass('font-semibold');
  const others = tiles().filter((el) => el !== selected);
  expect(others.length).toBeGreaterThan(0);
  for (const other of others) {
    expect(other).toHaveClass('border-l', 'border-l-transparent');
    expect(other).not.toHaveClass('border-l-ink');
    expect([...other.classList].filter((name) => /(^|:)bg-/.test(name))).toEqual([]);
    expect(other.querySelector('[data-tile-name]')).not.toHaveClass('font-semibold');
    expect(other).toHaveAttribute('aria-expanded', 'false');
  }
}

/** The open company's details (the side sheet at this width). */
function sheet(name: string | RegExp): HTMLElement {
  return screen.getByRole('dialog', { name });
}

/** Entry `number` (1-based, as printed) of an open sheet's Sources list. */
function listedSource(details: HTMLElement, number: number): HTMLElement {
  const items = within(within(details).getByRole('region', { name: 'Sources' })).getAllByRole(
    'listitem',
  );
  const item = items[number - 1];
  expect(item.querySelector('[data-source-number]')).toHaveTextContent(new RegExp(`^${number}$`));
  return item;
}

/**
 * The number a round line or caveat gives the source it names by title, in
 * plain text and without a second link ("<title>, source N below").
 */
function sourceNumberNamed(line: Element, title: string): number {
  expect(line.querySelector('a')).toBeNull();
  const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`${escaped}, source (\\d+) below`).exec(line.textContent ?? '');
  expect(match, `"${line.textContent}" names ${title} by number`).not.toBeNull();
  return Number(match![1]);
}

/** The pages a caveat names by number, read from the Sources list's links. */
function namedSourceHrefs(details: HTMLElement, line: Element): string[] {
  expect(line.querySelector('a')).toBeNull();
  const numbers = Array.from((line.textContent ?? '').matchAll(/, source (\d+) below/g), (m) =>
    Number(m[1]),
  );
  expect(numbers.length).toBeGreaterThan(0);
  return numbers.map(
    (number) => within(listedSource(details, number)).getByRole('link').getAttribute('href')!,
  );
}

function segmentTab(name: RegExp) {
  return within(screen.getByRole('group', { name: 'Segment' })).getByRole('button', { name });
}

/** The empty state: a status region of its own, beside the result count's. */
function emptyState(): HTMLElement {
  const empty = screen
    .getAllByRole('status')
    .find((element) => element.hasAttribute('data-market-map-empty'));
  if (!empty) throw new Error('no empty-state status region');
  return empty;
}

async function openMoreFilters(user: ReturnType<typeof userEvent.setup>) {
  const toggle = screen.getByRole('button', { name: /More filters/ });
  if (toggle.getAttribute('aria-expanded') !== 'true') await user.click(toggle);
}

// MarketMap renders one tile per company. Under full-suite jsdom load a render
// can exceed the 5 s default timeout, so every test here gets 30 s.
const TIMEOUT = 30_000;

describe('MarketMap', () => {
  it('maps every company in the six segments', () => {
    render(<MarketMap companies={COMPANIES} />);
    expect(screen.getByText(of(COMPANY_COUNT))).toBeInTheDocument();
    expect(tiles()).toHaveLength(COMPANY_COUNT);
    const segments: Array<[RegExp, Company['segment']]> = [
      [/Foundation models/, 'foundation-models'],
      [/^Humanoids/, 'humanoids'],
      [/Industrial \/ logistics/, 'industrial-logistics'],
      [/Vertical applications/, 'vertical-applications'],
      [/Simulation \/ tooling/, 'simulation-tooling'],
      [/^Components/, 'components-hardware'],
    ];
    for (const [name, segment] of segments) {
      const count = String(countWhere((c) => c.segment === segment));
      const heading = screen.getByRole('heading', { level: 2, name });
      expect(heading).toHaveTextContent(count);
      // The heading's own segment holds exactly that many tiles.
      expect(heading.closest('section')!.querySelectorAll('button[data-map-tile]')).toHaveLength(
        Number(count),
      );
    }
    // A tile names its company and its one fact for a screen reader.
    expect(tile('skild-ai')).toHaveAccessibleName('Skild AI, latest round $1.4B, Series C');
    // Since the 2026-10-19 field audit Figure's round has no exact amount
    // (its source says it "exceeds $1B") and Covariant is private (Amazon
    // hired its founders and licensed its models without buying it).
    expect(tile('figure-ai')).toHaveAccessibleName('Figure AI, latest round amount not disclosed');
    expect(tile('covariant')).toHaveAccessibleName('Covariant, latest round amount not disclosed');
    expect(tile('boston-dynamics')).toHaveAccessibleName('Boston Dynamics, acquired');
    // Since the 2026-10-20 field audit CMR Surgical's latest round is
    // Stryker's October 2026 investment (its own release); Weave Robotics
    // has disclosed no round amount.
    expect(tile('cmr-surgical')).toHaveAccessibleName(
      'CMR Surgical, latest round $400M, Strategic investment',
    );
    expect(tile('weave-robotics')).toHaveAccessibleName('Weave Robotics, latest round amount not disclosed');
    // Farm-ng's acquisition by Bonsai Robotics (2025-07-24) is its status, not a round.
    expect(tile('farm-ng')).toHaveAccessibleName('Farm-ng, acquired');
  }, TIMEOUT);

  it('exposes all seven filter dimensions, a name search and the three views', async () => {
    const user = userEvent.setup();
    // A one-segment subset keeps the render cheap; the controls are the
    // same for any population.
    const subset = filterCompanies(COMPANIES, {
      ...DEFAULT_MARKET_MAP_FILTERS,
      segment: 'simulation-tooling',
    });
    render(<MarketMap companies={subset} />);
    const segments = within(screen.getByRole('group', { name: 'Segment' })).getAllByRole('button');
    // "All" plus the six segments.
    expect(segments).toHaveLength(7);
    expect(segments[0]).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('searchbox', { name: 'Search companies by name' })).toBeInTheDocument();
    const more = screen.getByRole('button', { name: /More filters/ });
    expect(more).toHaveAttribute('aria-expanded', 'false');
    await openMoreFilters(user);
    expect(more).toHaveAttribute('aria-expanded', 'true');
    for (const label of ['Sub-segment', 'Country', 'Stage / status', 'Approach', 'Open source', 'Confidence']) {
      expect(screen.getByLabelText(label)).toBeVisible();
    }
    expect(screen.getByRole('button', { name: 'Grid' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Bubble' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Timeline' })).toBeInTheDocument();
    const status = screen.getByLabelText('Stage / status');
    for (const option of ['Private', 'Public', 'Acquired', 'IPO', 'Shut down']) {
      expect(status).toHaveTextContent(option);
    }
    expect(tiles()).toHaveLength(subset.length);
    await user.selectOptions(screen.getByLabelText('Country'), 'US');
    expect(tiles().length).toBeLessThan(subset.length);
  }, TIMEOUT);

  it('applies a single filter and composes a second one', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    await user.click(segmentTab(/^Humanoids/));
    expect(segmentTab(/^Humanoids/)).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(of(HUMANOIDS))).toBeInTheDocument();
    expect(tiles()).toHaveLength(HUMANOIDS);
    expect(window.location.search).toBe('?segment=humanoids');
    await openMoreFilters(user);
    await user.selectOptions(screen.getByLabelText('Country'), 'US');
    expect(screen.getByText(of(US_HUMANOIDS))).toBeInTheDocument();
    expect(tiles()).toHaveLength(US_HUMANOIDS);
    await user.selectOptions(screen.getByLabelText('Confidence'), 'high');
    expect(screen.getByText(of(US_HUMANOIDS_HIGH))).toBeInTheDocument();
    // Segment counts follow the other filters: the US humanoids at high
    // confidence, and the tab says so before it is chosen.
    expect(segmentTab(/^Humanoids/)).toHaveTextContent(String(US_HUMANOIDS_HIGH));
    // Choosing the active segment again returns to all segments.
    await user.click(segmentTab(/^Humanoids/));
    expect(segmentTab(/^All/)).toHaveAttribute('aria-pressed', 'true');
  }, TIMEOUT);

  it('searches names and writes the query into the URL', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    const search = screen.getByRole('searchbox', { name: 'Search companies by name' });
    await user.type(search, 'dyn');
    expect(screen.getByText(of(3))).toBeInTheDocument();
    expect(tiles().map((el) => el.dataset.mapTile).sort()).toEqual([
      'boston-dynamics',
      'dyna-robotics',
      'limx-dynamics',
    ]);
    expect(window.location.search).toBe('?q=dyn');
    await user.clear(search);
    expect(screen.getByText(of(COMPANY_COUNT))).toBeInTheDocument();
    expect(window.location.search).toBe('');
  }, TIMEOUT);

  it('narrows sub-segments when a segment is active', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    await openMoreFilters(user);
    const sub = screen.getByLabelText('Sub-segment');
    expect(sub).toHaveTextContent('warehouse automation');
    await user.click(segmentTab(/^Humanoids/));
    expect(sub).toHaveTextContent('industrial humanoids');
    expect(sub).not.toHaveTextContent('warehouse automation');
  }, TIMEOUT);

  it('opens the full field set with cited sources and closes it', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    const before = window.history.length;
    await user.click(tile('physical-intelligence'));
    const pi = sheet('Physical Intelligence');
    // The selection is the URL hash, one history entry deep, and focus
    // moves to the company's heading.
    expect(window.location.hash).toBe('#company-physical-intelligence');
    expect(window.history.length).toBe(before + 1);
    expect(within(pi).getByRole('heading', { level: 2, name: 'Physical Intelligence' })).toHaveFocus();
    expect(tile('physical-intelligence')).toHaveAttribute('aria-expanded', 'true');
    expect(tile('physical-intelligence')).toHaveAttribute('aria-controls', pi.id);
    expectSelectedTile('physical-intelligence');
    // Every field shows what the record holds, and an empty one says so.
    const record = COMPANIES.find((company) => company.id === 'physical-intelligence')!;
    const round = record.latestRound!;
    const field = (name: string) => pi.querySelector(`[data-field="${name}"]`);
    expect(pi).toHaveTextContent(record.description.split(/[.;]/)[0]!.trim());
    expect(field('amount')).toHaveTextContent('not disclosed');
    expect(field('date')).toHaveTextContent(
      round.date === null ? absentFigure(record, 'round.date') : formatShortDate(round.date),
    );
    expect(field('valuation')).toHaveTextContent('$11.5B');
    expect(field('status')).toHaveTextContent(companyStatusLabel(record));
    expect(field('confidence')).toHaveTextContent(record.confidence);
    // The sheet links each source once, in its Sources list.
    for (const source of record.sources) {
      expect(within(pi).getAllByRole('link', { name: new RegExp(escapeRegExp(source.title)) }), source.url)
        .toHaveLength(1);
    }
    for (const name of record.aka) expect(within(pi).getByText(name)).toBeInTheDocument();
    expect(within(pi).getByText([record.hq.city, record.hq.country].filter(Boolean).join(', '))).toBeInTheDocument();
    if (round.leadInvestors.length > 0) {
      expect(within(pi).getByText(round.leadInvestors.join(', '))).toBeInTheDocument();
    }
    for (const release of record.openSource) expect(within(pi).getByText(release)).toBeInTheDocument();
    // The round's figures carry the date their source was read.
    expect(pi.querySelector('[data-round-source] [data-field="as-of"]')).toHaveTextContent(
      /\d{1,2} [A-Z][a-z]{2} 2026/,
    );

    await user.click(within(pi).getByRole('button', { name: 'Close Physical Intelligence details' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(window.location.hash).toBe('');
    expect(tile('physical-intelligence')).toHaveFocus();
    expect(tile('physical-intelligence')).toHaveAttribute('aria-expanded', 'false');
  }, TIMEOUT);

  it('shows every record\'s confidence as a labelled sheet row, a planted low tier included', async () => {
    // Every record's sheet names its own tier, by text.
    const tiers = new Set<string>();
    for (const company of COMPANIES) {
      const { container, unmount } = render(
        <CompanyDetail company={company} headingId="detail" onClose={() => {}} />,
      );
      const row = container.querySelector('[data-field="confidence"]');
      expect(row?.previousElementSibling).toHaveTextContent(/^Confidence$/);
      expect(row).toHaveTextContent(new RegExp(`^${company.confidence}$`));
      tiers.add(row!.textContent!);
      unmount();
    }
    // This revision has no low record, so the low
    // tier is proven by a planted one, opened through the map like any other.
    expect([...tiers].sort()).toEqual(['high', 'medium']);
    const planted: Company = { ...COMPANIES.find((x) => x.id === 'clone-robotics')!, confidence: 'low' };
    const user = userEvent.setup();
    render(
      <MarketMap companies={COMPANIES.map((company) => (company.id === planted.id ? planted : company))} />,
    );
    await user.click(tile('clone-robotics'));
    const low = sheet('Clone Robotics').querySelector('[data-field="confidence"]');
    expect(low?.previousElementSibling).toHaveTextContent(/^Confidence$/);
    expect(low).toHaveTextContent(/^low$/);
    await user.click(tile('physical-intelligence'));
    expect(sheet('Physical Intelligence').querySelector('[data-field="confidence"]')).toHaveTextContent(
      new RegExp(`^${COMPANIES.find((x) => x.id === 'physical-intelligence')!.confidence}$`),
    );
    await user.click(tile('1x-technologies'));
    expect(sheet('1X Technologies').querySelector('[data-field="confidence"]')).toHaveTextContent(
      new RegExp(`^${COMPANIES.find((x) => x.id === '1x-technologies')!.confidence}$`),
    );
  }, TIMEOUT);

  it('dates round figures by the round source, not the first source', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    await user.click(tile('tars-robotics'));
    const tars = sheet('TARS Robotics');
    const source = tars.querySelector('[data-round-source]')!;
    expect(source).toHaveTextContent('TARS Raises $455M Pre-A Round');
    const pandaily =
      'https://pandaily.com/tars-raises-455-m-pre-a-round-setting-record-in-china-s-embodied-ai-sector';
    const title = COMPANIES.find((x) => x.id === 'tars-robotics')!.sources.find(
      (entry) => entry.url === pandaily,
    )!.title;
    const number = sourceNumberNamed(source, title);
    expect(source.querySelector('[data-field="as-of"]')).toHaveTextContent('25 Aug 2026');
    expect(within(listedSource(tars, number)).getByRole('link')).toHaveAttribute('href', pandaily);
    expect(listedSource(tars, number)).toHaveTextContent('As of 25 Aug 2026');
  }, TIMEOUT);

  it('links each external page once, in the numbered Sources list with its as-of date, for every company', () => {
    // The browser resolves `https://farm-ng.com` and `https://farm-ng.com/`
    // to the same page, so links are compared as it resolves them.
    const page = (href: string) => new URL(href).href;
    for (const company of COMPANIES) {
      const { container, unmount } = render(
        <CompanyDetail company={company} headingId="detail" onClose={() => {}} />,
      );
      const hrefs = Array.from(container.querySelectorAll('a[href^="http"]'), (a) =>
        page(a.getAttribute('href')!),
      );
      expect(
        hrefs.filter((href, index) => hrefs.indexOf(href) !== index),
        `${company.id} links a page more than once`,
      ).toEqual([]);

      // The list is the one place a source is linked: every entry, in
      // order, under its visible number, with the date it was read.
      const items = container.querySelectorAll('section[aria-labelledby="detail-sources"] ol > li');
      expect(items, company.id).toHaveLength(company.sources.length);
      const numberOf = (url: string) =>
        company.sources.findIndex((entry) => page(entry.url) === page(url)) + 1;
      company.sources.forEach((entry, index) => {
        const item = items[index] as HTMLElement;
        expect(item.querySelector('[data-source-number]'), company.id).toHaveTextContent(
          new RegExp(`^${index + 1}$`),
        );
        const link = within(item).getByRole('link');
        expect(link, company.id).toHaveAttribute('href', entry.url);
        expect(link, company.id).toHaveTextContent(entry.title);
        expect(item, company.id).toHaveTextContent(`As of ${formatShortDate(entry.asOf)}`);
        expect(hrefs.filter((href) => href === page(entry.url)), company.id).toHaveLength(1);
      });

      // The round's figures name their source by its number, in plain
      // text, still dated beside them.
      const cited = roundSource(company);
      const line = container.querySelector('[data-round-source]') as HTMLElement;
      if (cited) {
        expect(line, company.id).toHaveTextContent(
          `Source: ${cited.title}, source ${numberOf(cited.url)} below, as of ${formatShortDate(cited.asOf)}.`,
        );
        expect(line.querySelector('a'), company.id).toBeNull();
      } else {
        expect(line, company.id).toBeNull();
      }

      const caveat = company.latestRound?.caveat;
      const caveatLine = container.querySelector('[data-round-caveat]') as HTMLElement | null;
      if (caveat) {
        expect(caveatLine, company.id).toHaveTextContent(`Caveat: ${caveat.text}`);
        expect(caveatLine!.querySelector('a'), company.id).toBeNull();
        for (const url of caveat.sourceUrls) {
          const number = numberOf(url);
          expect(number, `${company.id} caveat cites ${url}`).toBeGreaterThan(0);
          expect(caveatLine, company.id).toHaveTextContent(
            `${company.sources[number - 1].title}, source ${number} below`,
          );
        }
      } else {
        expect(caveatLine, company.id).toBeNull();
      }

      // A homepage that is also a listed source is named, not linked again.
      const website = container.querySelector('[data-field="website"]') as HTMLElement;
      if (company.website && numberOf(company.website) > 0) {
        expect(website.querySelector('a'), company.id).toBeNull();
        expect(website, company.id).toHaveTextContent(`, source ${numberOf(company.website)} below`);
      } else if (company.website) {
        expect(within(website).getByRole('link'), company.id).toHaveAttribute('href', company.website);
      }
      unmount();
    }

    // Clone Robotics keeps its caveat naming The Rundown, and no funding
    // field takes the reported figure.
    const clone = COMPANIES.find((company) => company.id === 'clone-robotics')!;
    const { container } = render(<CompanyDetail company={clone} headingId="detail" onClose={() => {}} />);
    const caveat = container.querySelector('[data-round-caveat]');
    expect(caveat).toHaveTextContent(/^Caveat: The Rundown \(9 April 2026\) mentions a reported \$50M raise/);
    expect(caveat).toHaveTextContent(
      "Source: Clone's $20K synthetic human (The Rundown Robotics, 2026-04-09), source 4 below.",
    );
    for (const field of ['round-type', 'amount', 'date', 'valuation', 'leads', 'total-raised']) {
      expect(container.querySelector(`[data-field="${field}"]`)).toHaveTextContent(/^not disclosed$/);
    }
  }, 60_000);

  it('shows a round caveat with its source on the card', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    await user.click(tile('figure-ai'));
    const figure = sheet('Figure AI');
    // The floor the source states is visible next to the undisclosed
    // amount, never silently dropped, and it names the page it came from,
    // which the sheet's Sources list links.
    expect(figure.querySelector('[data-field="amount"]')).toHaveTextContent('not disclosed');
    const caveat = figure.querySelector('[data-round-caveat]') as HTMLElement;
    expect(caveat).toHaveTextContent(
      'Caveat: Figure says the Series C exceeded $1B; it gives no exact amount. Source:',
    );
    const series = COMPANIES.find((x) => x.id === 'figure-ai')!.sources.find(
      (entry) => entry.url === 'https://www.figure.ai/news/series-c',
    )!;
    expect(within(listedSource(figure, sourceNumberNamed(caveat, series.title))).getByRole('link')).toHaveAttribute(
      'href',
      'https://www.figure.ai/news/series-c',
    );
    // A company without a caveat shows none.
    await user.click(tile('genesis-ai'));
    expect(sheet('Genesis AI').querySelector('[data-round-caveat]')).toBeNull();
  }, TIMEOUT);

  it('keeps a reported raise visible without promoting it to a round', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    await user.click(tile('clone-robotics'));
    const clone = sheet('Clone Robotics');
    // The Rundown (9 April 2026) mentions "a reported $50M raise" with no
    // date, round type or source: the card names it in a caveat that names
    // that page, linked from the Sources list, and no funding field takes
    // the figure.
    const caveat = clone.querySelector('[data-round-caveat]') as HTMLElement;
    expect(caveat).toHaveTextContent(
      'Caveat: The Rundown (9 April 2026) mentions a reported $50M raise but gives no date, round type or source for it; no cited source states a round or a total raised, so the card gives neither. Source:',
    );
    const number = sourceNumberNamed(
      caveat,
      "Clone's $20K synthetic human (The Rundown Robotics, 2026-04-09)",
    );
    const link = within(listedSource(clone, number)).getByRole('link');
    expect(link).toHaveAttribute('href', 'https://robotnews.therundown.ai/p/clone-20k-synthetic-human');
    expect(link).toHaveTextContent("Clone's $20K synthetic human (The Rundown Robotics, 2026-04-09)");
    for (const field of ['round-type', 'amount', 'date', 'valuation', 'total-raised']) {
      expect(clone.querySelector(`[data-field="${field}"]`)).toHaveTextContent(/^not disclosed$/);
    }
    expect(clone.querySelector('[data-field="leads"]')).toHaveTextContent(/^not disclosed$/);
    expect(clone).not.toHaveTextContent('$0');
  }, TIMEOUT);

  it('keeps same-round contradictions visible on the card', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    const crunchbase =
      'https://news.crunchbase.com/robotics/embodied-ai-fuels-record-funding-china-ipo-momentum-builds/';

    // Spirit AI: the card shows the A+ round the company announced, and
    // the caveat keeps the other figures its sources give for its February
    // round, each naming the listed source that states it.
    await user.click(tile('spirit-ai'));
    const spirit = sheet('Spirit AI');
    expect(spirit.querySelector('[data-field="round-type"]')).toHaveTextContent('Series A+');
    expect(spirit.querySelector('[data-field="amount"]')).toHaveTextContent('$222M');
    const spiritCaveat = spirit.querySelector('[data-round-caveat]') as HTMLElement;
    expect(spiritCaveat).toHaveTextContent('$290 million Series A');
    expect(spiritCaveat).toHaveTextContent('$145 million extension');
    expect(spiritCaveat).toHaveTextContent('$280 million');
    expect(namedSourceHrefs(spirit, spiritCaveat)).toEqual(
      expect.arrayContaining([
        crunchbase,
        'https://www.prnewswire.com/news-releases/spirit-ai-lands-280m-to-scale-embodied-ai-through-dirty-data-302697085.html',
      ]),
    );

    // TARS: the $455M Pre-A the company announced, with Crunchbase News'
    // $513M seed reading of the same round kept in the caveat.
    await user.click(tile('tars-robotics'));
    const tars = sheet('TARS Robotics');
    expect(tars.querySelector('[data-field="round-type"]')).toHaveTextContent('Pre-A');
    expect(tars.querySelector('[data-field="amount"]')).toHaveTextContent('$455M');
    const tarsCaveat = tars.querySelector('[data-round-caveat]') as HTMLElement;
    expect(tarsCaveat).toHaveTextContent('$513 million seed round');
    expect(namedSourceHrefs(tars, tarsCaveat)).toContain(crunchbase);

    // Carbon Robotics: its latest round carries the label GeekWire gives
    // it, not the "Series D" of its 2024 round.
    await user.click(tile('carbon-robotics'));
    const carbon = sheet('Carbon Robotics');
    expect(carbon.querySelector('[data-field="round-type"]')).toHaveTextContent(
      'Series D-2 extension',
    );
    expect(carbon.querySelector('[data-field="amount"]')).toHaveTextContent('$20M');
  }, TIMEOUT);

  it('renders unknown funding as not disclosed, never zero', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    // No tile prints a zero.
    expect(tiles().some((el) => /\$0\b/.test(el.textContent ?? ''))).toBe(false);
    await user.click(tile('covariant'));
    const covariant = sheet('Covariant');
    expect(within(covariant).getAllByText('not disclosed').length).toBeGreaterThanOrEqual(2);
    expect(covariant).not.toHaveTextContent('$0');

    await user.click(tile('genesis-ai'));
    const genesis = sheet('Genesis AI');
    expect(genesis.querySelector('[data-field="amount"]')).toHaveTextContent('$105M');
    expect(genesis.querySelector('[data-field="valuation"]')?.textContent).toBe('not disclosed');
  }, TIMEOUT);

  it('switches company in place, so one Back closes the details', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    const before = window.history.length;
    await user.click(tile('figure-ai'));
    await user.click(tile('skild-ai'));
    expect(sheet('Skild AI')).toBeInTheDocument();
    expect(window.location.hash).toBe('#company-skild-ai');
    expect(window.history.length).toBe(before + 1);
    act(() => window.history.back());
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(window.location.hash).toBe('');
  }, TIMEOUT);

  it('keeps a filter changed while the details were open when they close', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    await user.click(tile('figure-ai'));
    await user.click(segmentTab(/^Humanoids/));
    expect(window.location.search).toBe('?segment=humanoids');
    expect(window.location.hash).toBe('#company-figure-ai');
    // Going Back over the opened entry would restore the older, unfiltered
    // query, so closing drops the hash in place instead.
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(window.location.search).toBe('?segment=humanoids');
    expect(window.location.hash).toBe('');
    expect(screen.getByText(of(HUMANOIDS))).toBeInTheDocument();
  }, TIMEOUT);

  it('closes on Escape and hands focus back to the tile, but not from the search field', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    await user.click(tile('figure-ai'));
    expect(sheet('Figure AI')).toBeInTheDocument();
    // Escape inside a field keeps its own meaning.
    fireEvent.keyDown(screen.getByRole('searchbox', { name: 'Search companies by name' }), {
      key: 'Escape',
    });
    expect(sheet('Figure AI')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(tile('figure-ai')).toHaveFocus();
    // Clicking the open company's tile again also closes it.
    await user.click(tile('figure-ai'));
    expect(sheet('Figure AI')).toBeInTheDocument();
    await user.click(tile('figure-ai'));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  }, TIMEOUT);

  it('makes the map one tab stop with arrow-key movement', () => {
    render(<MarketMap companies={COMPANIES} />);
    expect(tiles().filter((el) => el.tabIndex === 0)).toHaveLength(1);
    const first = tiles().find((el) => el.tabIndex === 0)!;
    act(() => first.focus());
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    const second = document.activeElement as HTMLElement;
    expect(second).not.toBe(first);
    expect(second.dataset.mapTile).toBeTruthy();
    expect(tiles().filter((el) => el.tabIndex === 0)).toEqual([second]);
    fireEvent.keyDown(second, { key: 'End' });
    expect(document.activeElement).toBe(tiles()[tiles().length - 1]);
    fireEvent.keyDown(document.activeElement!, { key: 'Home' });
    expect(document.activeElement).toBe(tiles()[0]);
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(tiles()[tiles().length - 1]);
  }, TIMEOUT);

  it('switches to bubble and timeline views', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    await user.click(screen.getByRole('button', { name: 'Bubble' }));
    expect(screen.getByRole('group', { name: /bubble chart/i })).toBeInTheDocument();
    // The axis is titled, and the legend names the two kinds of mark.
    expect(screen.getByText('Founding year')).toBeInTheDocument();
    expect(screen.getByText('Latest valuation')).toBeInTheDocument();
    expect(screen.getByText('Total raised, where no valuation is disclosed')).toBeInTheDocument();
    // Every company without a founding year or a positive figure is left
    // off and counted, never drawn at zero.
    const plotted = bubblePoints(COMPANIES).length;
    expect(plotted).toBeGreaterThan(0);
    expect(document.querySelector('[data-bubble-excluded]')).toHaveTextContent(
      `${COMPANY_COUNT - plotted} are left off, not drawn at zero`,
    );
    expect(tiles()).toHaveLength(0);
    expect(window.location.search).toBe('?view=bubble');

    await user.click(screen.getByRole('button', { name: 'Timeline' }));
    // Figure's amount and Skild's valuation have been floors, not figures,
    // since the 2026-10-19 field audit, so neither prints as exact.
    const figureEvent = screen.getByText('Figure AI').closest('[data-company-id="figure-ai"]');
    expect(figureEvent).toHaveTextContent('not disclosed at $39B');
    const skildEvent = screen.getByText('Skild AI').closest('[data-company-id="skild-ai"]');
    expect(skildEvent).toHaveTextContent('$1.4B');
    expect(skildEvent).not.toHaveTextContent(/ at \$/);
    const unitreeEvent = screen
      .getByText('Unitree Robotics')
      .closest('[data-company-id="unitree-robotics"]');
    expect(unitreeEvent).toHaveTextContent('IPO');
    // A timeline row opens the same details.
    await user.click(within(unitreeEvent as HTMLElement).getByRole('button'));
    expect(sheet('Unitree Robotics').querySelector('[data-field="status"]')).toHaveTextContent('IPO');

    await user.click(screen.getByRole('button', { name: 'Grid' }));
    expect(tiles()).toHaveLength(COMPANY_COUNT);
    // The open company survives the view change.
    expect(tile('unitree-robotics')).toHaveAttribute('aria-expanded', 'true');
  }, TIMEOUT);

  it('shows an empty state and restores the full set on clear', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    await user.click(segmentTab(/^Components/));
    await openMoreFilters(user);
    await user.selectOptions(screen.getByLabelText('Stage / status'), 'shut-down');
    const empty = emptyState();
    expect(empty).toHaveTextContent('No companies match these filters.');
    expect(empty).toHaveTextContent('Nothing in Components matches every filter at once.');
    expect(screen.getByText(of(0))).toBeInTheDocument();
    await user.click(within(empty).getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByText(of(COMPANY_COUNT))).toBeInTheDocument();
    expect(tiles()).toHaveLength(COMPANY_COUNT);
  }, TIMEOUT);

  it('names the search in the empty state', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    await user.type(screen.getByRole('searchbox', { name: 'Search companies by name' }), 'zzz');
    expect(emptyState()).toHaveTextContent('No company name starts with "zzz".');
  }, TIMEOUT);

  it('hands focus to the All tab when Clear filters removes itself', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    await user.click(segmentTab(/^Humanoids/));
    expect(screen.getByText(of(HUMANOIDS))).toBeInTheDocument();
    screen.getByRole('button', { name: 'Clear filters' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByText(of(COMPANY_COUNT))).toBeInTheDocument();
    // Nothing is filtered, so the button is gone; focus must not fall to the body.
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();
    expect(segmentTab(/^All/)).toHaveFocus();
    expect(segmentTab(/^All/)).toHaveAttribute('aria-pressed', 'true');
  }, TIMEOUT);

  it('hands focus to the All tab from the empty state\'s Clear filters', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} />);
    await user.type(screen.getByRole('searchbox', { name: 'Search companies by name' }), 'zzz');
    within(emptyState()).getByRole('button', { name: 'Clear filters' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByText(of(COMPANY_COUNT))).toBeInTheDocument();
    expect(document.querySelector('[data-market-map-empty]')).toBeNull();
    expect(screen.getByRole('searchbox', { name: 'Search companies by name' })).toHaveValue('');
    expect(segmentTab(/^All/)).toHaveFocus();
  }, TIMEOUT);

  it('hydrates filters from the URL and ignores invalid params', async () => {
    window.history.replaceState(null, '', '/market-map/?segment=humanoids&country=US');
    const { unmount } = render(<MarketMap companies={COMPANIES} />);
    await waitFor(() => {
        expect(screen.getByText(of(US_HUMANOIDS))).toBeInTheDocument();
    });
    // A folded filter set from the URL opens the fold, so the reader can
    // see what narrowed the map.
    expect(screen.getByRole('button', { name: /More filters/ })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByLabelText('Country')).toHaveValue('US');
    unmount();

    window.history.replaceState(null, '', '/market-map/?segment=bogus&confidence=999');
    render(<MarketMap companies={COMPANIES} />);
    await waitFor(() => {
      expect(screen.getByText(of(COMPANY_COUNT))).toBeInTheDocument();
    });
  }, TIMEOUT);

  it('drops unknown subSegment/country/approach params but keeps valid siblings', async () => {
    window.history.replaceState(
      null,
      '',
      '/market-map/?subSegment=bogus-subsegment&country=Atlantis&approach=vla',
    );
    render(<MarketMap companies={COMPANIES} />);
    await waitFor(() => {
      expect(screen.getByLabelText('Approach')).toHaveValue('vla');
    });
    expect(screen.getByLabelText('Sub-segment')).toHaveValue('');
    expect(screen.getByLabelText('Country')).toHaveValue('');
    // The valid sibling filter still narrows the map: the bogus values
    // must not silently empty it.
    expect(tiles().length).toBeGreaterThan(0);
    expect(tiles().length).toBeLessThan(COMPANY_COUNT);
  }, TIMEOUT);

  it('links a company that has a profile page from its sheet, and no other', async () => {
    const user = userEvent.setup();
    render(<MarketMap companies={COMPANIES} profileHrefs={companyPageHrefs()} />);
    await user.click(tile('figure-ai'));
    const figure = sheet('Figure AI');
    expect(within(figure).getByRole('link', { name: 'Figure AI profile' })).toHaveAttribute('href', '/companies/figure-ai/');
    await user.click(tile('unitree-robotics'));
    expect(within(sheet('Unitree Robotics')).getByRole('link', { name: 'Unitree Robotics profile' })).toHaveAttribute(
      'href',
      '/companies/unitree/',
    );
    const without = COMPANIES.find((company) => !companyPageHrefs()[company.id])!;
    await user.click(tile(without.id));
    expect(sheet(without.name).querySelector('[data-company-profile-link]')).toBeNull();
  }, TIMEOUT);

  it('renders the record a profile page shows exactly as the sheet does', () => {
    const company = COMPANIES.find((row) => row.id === 'figure-ai')!;
    const { container: detail } = render(<CompanyDetail company={company} headingId="record" onClose={() => {}} />);
    const { container: record } = render(<CompanyRecord company={company} headingId="record" />);
    const sheetRecord = [...detail.querySelector('[data-company-detail]')!.children].filter((node) =>
      node.matches('section, [data-logo-credit]'),
    );
    expect(sheetRecord.map((node) => node.outerHTML).join('')).toBe(record.innerHTML);
    // The heading level is the caller's.
    const { container: deeper } = render(<CompanyRecord company={company} headingId="deeper" headingLevel="h4" />);
    expect(deeper.querySelectorAll('h4')).toHaveLength(3);
  });

  it('relaxes filters that exclude the company named in the hash', async () => {
    window.history.replaceState(
      null,
      '',
      '/market-map/?segment=humanoids&country=CN#company-figure-ai',
    );
    render(<MarketMap companies={COMPANIES} />);
    // Figure AI is a US humanoid maker: the segment filter survives (it
    // passes), the country filter is dropped (it fails), and the named
    // company's tile is marked and its details are open.
    await waitFor(() => {
      expect(screen.getByText(of(HUMANOIDS))).toBeInTheDocument();
    });
    expectSelectedTile('figure-ai');
    expect(tile('figure-ai')).toHaveAttribute('aria-expanded', 'true');
    expect(sheet('Figure AI')).toBeInTheDocument();
    // A selection that arrives with the page leaves focus alone.
    expect(document.activeElement).toBe(document.body);
    expect(window.location.search).toBe('?segment=humanoids');
    expect(window.location.hash).toBe('#company-figure-ai');
  }, TIMEOUT);

  it('clears every filter when the hashed company fails all of them', async () => {
    window.history.replaceState(null, '', '/market-map/?country=CN&status=ipo#company-figure-ai');
    render(<MarketMap companies={COMPANIES} />);
    await waitFor(() => {
      expect(screen.getByText(of(COMPANY_COUNT))).toBeInTheDocument();
    });
    expectSelectedTile('figure-ai');
    expect(tile('figure-ai')).toHaveAttribute('aria-expanded', 'true');
    expect(window.location.search).toBe('');
    expect(window.location.hash).toBe('#company-figure-ai');
    // Closing a selection the page arrived with drops the hash in place.
    await userEvent.setup().keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(window.location.hash).toBe('');
  }, TIMEOUT);

  it('does not relax again after the hash has been honored', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/market-map/#company-figure-ai');
    render(<MarketMap companies={COMPANIES} />);
    await waitFor(() => {
      expect(screen.getByText(of(COMPANY_COUNT))).toBeInTheDocument();
    });
    // The user explicitly re-excludes the hashed company; the arrival
    // relax must not fight that choice.
    await openMoreFilters(user);
    await user.selectOptions(screen.getByLabelText('Country'), 'CN');
    await waitFor(() => {
      expect(screen.getByText(of(countWhere((c) => c.hq.country === 'CN')))).toBeInTheDocument();
    });
    expect(document.querySelector('button[data-map-tile="figure-ai"]')).toBeNull();
    // The details stay open: the selection is explicit.
    expect(sheet('Figure AI')).toBeInTheDocument();
    expect(window.location.hash).toBe('#company-figure-ai');
  }, TIMEOUT);

  it('leaves filters alone when the hash names an unknown company', async () => {
    window.history.replaceState(null, '', '/market-map/?country=CN#company-ghost');
    render(<MarketMap companies={COMPANIES} />);
    await waitFor(() => {
      expect(screen.getByText(of(countWhere((c) => c.hq.country === 'CN')))).toBeInTheDocument();
    });
    expect(document.getElementById('company-ghost')).toBeNull();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  }, TIMEOUT);

  it('announces the result count in an aria-live region', () => {
    render(<MarketMap companies={COMPANIES} />);
    const count = screen.getByText(of(COMPANY_COUNT));
    expect(count).toHaveAttribute('aria-live', 'polite');
    // The registered live-region pattern (the search page's): a polite
    // status, which is atomic, so the whole "N of M companies" is read
    // rather than only the number that changed.
    expect(count).toHaveAttribute('role', 'status');
  }, TIMEOUT);
});
