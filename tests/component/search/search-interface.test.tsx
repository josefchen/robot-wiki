import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { track } from '@vercel/analytics';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as papers from '@/lib/arxiv-search';
import type { SearchClient, SearchHit } from '@/lib/search';
import type { StructuredHit } from '@/lib/structured-search';

const mockReplace = vi.fn();
const mockRouter = { replace: mockReplace };
let mockParams = new URLSearchParams();
vi.mock('@vercel/analytics', () => ({ track: vi.fn() }));

vi.mock('next/navigation', () => ({
  // Stable router identity: the real useRouter() is stable across renders,
  // and SearchInterface's effects depend on it.
  useRouter: () => mockRouter,
  useSearchParams: () => mockParams,
}));

import { SearchInterface } from '@/components/search/search-interface';

function hit(overrides: Partial<SearchHit> = {}): SearchHit {
  return {
    url: '/manipulation/action-chunking/',
    title: 'Action Chunking (ACT and ALOHA)',
    excerpt: 'the <mark>chunk</mark>-size tradeoff',
    ...overrides,
  };
}

function clientWith(
  search: (query: string) => Promise<SearchHit[]>,
): () => Promise<SearchClient> {
  return () => Promise.resolve({ search });
}

function structuredClientWith(
  search: (query: string) => Promise<StructuredHit[]>,
): () => Promise<{ search: (query: string) => Promise<StructuredHit[]> }> {
  return () => Promise.resolve({ search });
}

const INPUT_NAME = 'Search the wiki';
// A result link's accessible name is its full text content (title plus
// snippet), so name queries match on the title prefix.
const ACT_RESULT = /^Action Chunking \(ACT and ALOHA\)/;

beforeEach(() => {
  mockReplace.mockClear();
  vi.mocked(track).mockClear();
  mockParams = new URLSearchParams();
});

describe('SearchInterface', () => {
  it.each([false, true])('counts only the category of a reader selection when analytics is %s', async (analyticsEnabled) => {
    mockParams = new URLSearchParams({ q: 'private search wording' });
    const source = { label: 'Original paper', url: 'https://example.org/paper' };
    render(<SearchInterface analyticsEnabled={analyticsEnabled}
      loadClient={clientWith(async () => [hit({source})])}
      loadStructured={structuredClientWith(async () => [])} debounceMs={0} />);
    const result = await screen.findByRole('link', {name: ACT_RESULT});
    expect(track).not.toHaveBeenCalled();
    for (const link of [result, screen.getByRole('link', {name: source.label})]) {
      link.addEventListener('click', event => event.preventDefault(), {once:true});
      fireEvent.click(link);
    }
    expect(vi.mocked(track).mock.calls).toEqual(analyticsEnabled
      ? [['Search result opened'], ['Search source opened']] : []);
  });

  it.each([true, false])('counts a chapter reached by title only with analytics enabled (%s)', async (analyticsEnabled) => {
    const title = 'Action Chunking and Exploratory Data Collection';
    mockParams = new URLSearchParams({ q: title });
    const lookup = vi.spyOn(papers, 'findPaperCitations').mockResolvedValue({
      id: '2507.09061', title, hits: [{ ...hit(), url: '/manipulation/action-chunking/#ref-zhang-chunking-exploration-2025' }],
    });
    try {
      render(<SearchInterface analyticsEnabled={analyticsEnabled} debounceMs={0}
        loadClient={clientWith(async () => [])} loadStructured={structuredClientWith(async () => [])} />);
      const link = await screen.findByRole('link', { name: ACT_RESULT });
      link.addEventListener('click', event => event.preventDefault(), { once: true });
      fireEvent.click(link);
      const source = screen.getByRole('link', { name: 'Read on arXiv, ' + title });
      source.addEventListener('click', event => event.preventDefault(), { once: true });
      fireEvent.click(source);
      expect(lookup).toHaveBeenCalledWith(title, 'title');
      expect(vi.mocked(track).mock.calls).toEqual(analyticsEnabled
        ? [['Search result opened'], ['Paper title result opened'], ['Search source opened']] : []);
    } finally {
      lookup.mockRestore();
    }
  });

  it('renders one labeled search input with an idle prompt', () => {
    render(<SearchInterface loadClient={clientWith(() => Promise.resolve([]))} />);
    expect(screen.getByRole('searchbox', { name: INPUT_NAME })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Temporal ensembling' })).toBeInTheDocument();
  });

  it('prefills the query from the URL and shows its results on load', async () => {
    mockParams = new URLSearchParams('q=chunk');
    render(
      <SearchInterface
        loadClient={clientWith(() => Promise.resolve([hit()]))}
        debounceMs={0}
      />,
    );
    expect(screen.getByRole('searchbox', { name: INPUT_NAME })).toHaveValue('chunk');
    expect(
      await screen.findByRole('link', { name: ACT_RESULT }),
    ).toBeInTheDocument();
  });

  it('shows a prose results group with page title and match snippet', async () => {
    const user = userEvent.setup();
    render(
      <SearchInterface
        loadClient={clientWith(() => Promise.resolve([hit()]))}
        debounceMs={0}
      />,
    );
    await user.type(screen.getByRole('searchbox', { name: INPUT_NAME }), 'chunk');
    const group = await screen.findByRole('region', { name: 'Wiki pages' });
    const link = await screen.findByRole('link', { name: ACT_RESULT });
    expect(group).toContainElement(link);
    // next/link normalizes the trailing slash when no Next config is loaded
    // (test env); the production config sets trailingSlash: true.
    expect(link.getAttribute('href')).toMatch(/^\/manipulation\/action-chunking/);
    // The match-context snippet renders inside the result, with the matched
    // term highlighted.
    const snippet = group.querySelector('.search-excerpt');
    expect(snippet).toHaveTextContent('the chunk-size tradeoff');
    expect(snippet?.querySelector('mark')).toHaveTextContent('chunk');
  });

  it('announces the result count in a polite status region', async () => {
    const user = userEvent.setup();
    render(
      <SearchInterface
        loadClient={clientWith(() => Promise.resolve([hit()]))}
        debounceMs={0}
      />,
    );
    await user.type(screen.getByRole('searchbox', { name: INPUT_NAME }), 'chunk');
    await screen.findByRole('link', { name: ACT_RESULT });
    expect(screen.getByRole('status')).toHaveTextContent('1 wiki page for');
  });

  it('shows an explicit no-results state', async () => {
    const user = userEvent.setup();
    render(
      <SearchInterface
        loadStructured={structuredClientWith(async () => [])}
        loadClient={clientWith(() => Promise.resolve([]))}
        debounceMs={0}
      />,
    );
    await user.type(screen.getByRole('searchbox', { name: INPUT_NAME }), 'zzqx');
    expect(await screen.findByRole('link', { name: /A–Z index/i })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('zzqx');
  });

  it('keeps a shared search settled when navigation refreshes the server props', async () => {
    mockParams = new URLSearchParams('q=RoboHome');
    const pageSearch = vi.fn(async () => []);
    const props = { loadClient: clientWith(pageSearch), loadStructured: structuredClientWith(async () => []), debounceMs: 0 };
    const item = {
      url: '/now/#news-robohome-scenes', title: 'RoboHome furnishes rooms.',
      date: '1 Dec 2026', source: 'RoboParty', limitation: 'Only five plans are included.',
    };
    const view = render(<SearchInterface {...props} findings={[item]} />);
    expect(await screen.findByRole('link', { name: /RoboHome furnishes/ })).toBeVisible();
    view.rerender(<SearchInterface {...props} findings={[{ ...item, title: 'RoboHome models rooms.' }]} />);
    expect(await screen.findByRole('link', { name: /RoboHome models/ })).toHaveAttribute('href', item.url);
    expect(pageSearch).toHaveBeenCalledTimes(1);
    expect(mockReplace).toHaveBeenCalledTimes(1);
  });

  it('returns to the idle state when the query is cleared', async () => {
    const user = userEvent.setup();
    render(
      <SearchInterface
        loadClient={clientWith(() => Promise.resolve([hit()]))}
        debounceMs={0}
      />,
    );
    const input = screen.getByRole('searchbox', { name: INPUT_NAME });
    await user.type(input, 'chunk');
    await screen.findByRole('link', { name: ACT_RESULT });
    await user.clear(input);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Temporal ensembling' })).toBeInTheDocument(),
    );
    expect(
      screen.queryByRole('link', { name: ACT_RESULT }),
    ).not.toBeInTheDocument();
  });

  it('never lets a stale response overwrite newer results', async () => {
    const user = userEvent.setup();
    const pending: Array<{ q: string; resolve: (h: SearchHit[]) => void }> = [];
    const loadClient = () =>
      Promise.resolve({
        search: (q: string) =>
          new Promise<SearchHit[]>((resolve) => pending.push({ q, resolve })),
      });
    render(<SearchInterface loadClient={loadClient} debounceMs={0} />);
    const input = screen.getByRole('searchbox', { name: INPUT_NAME });

    await user.type(input, 'act');
    await waitFor(() => expect(pending.some((p) => p.q === 'act')).toBe(true));
    await user.clear(input);
    await user.type(input, 'diffusion');
    await waitFor(() =>
      expect(pending.some((p) => p.q === 'diffusion')).toBe(true),
    );

    // The newer query resolves first.
    pending
      .find((p) => p.q === 'diffusion')!
      .resolve([hit({ title: 'Diffusion Policy', url: '/manipulation/diffusion-policy/' })]);
    await screen.findByRole('link', { name: /^Diffusion Policy/ });

    // A late response for the older query must be dropped, not mixed in.
    pending.find((p) => p.q === 'act')!.resolve([hit()]);
    await waitFor(() =>
      expect(
        screen.queryByRole('link', { name: ACT_RESULT }),
      ).not.toBeInTheDocument(),
    );
    expect(screen.getByRole('link', { name: /^Diffusion Policy/ })).toBeInTheDocument();
  });

  it('moves focus through results with arrow keys', async () => {
    const user = userEvent.setup();
    const hits = [
      hit({ title: 'First', url: '/a/' }),
      hit({ title: 'Second', url: '/b/' }),
      hit({ title: 'Third', url: '/c/' }),
    ];
    render(
      <SearchInterface
        loadClient={clientWith(() => Promise.resolve(hits))}
        debounceMs={0}
      />,
    );
    const input = screen.getByRole('searchbox', { name: INPUT_NAME });
    await user.type(input, 'x');
    const first = await screen.findByRole('link', { name: /^First/ });

    input.focus();
    await user.keyboard('{ArrowDown}');
    expect(first).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('link', { name: /^Second/ })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('link', { name: /^Third/ })).toHaveFocus();
    // Clamped at the last result.
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('link', { name: /^Third/ })).toHaveFocus();

    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('link', { name: /^Second/ })).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(first).toHaveFocus();
    // ArrowUp on the first result returns focus to the input.
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveFocus();
  });

  it('shows an unavailable state when the index cannot load', async () => {
    const user = userEvent.setup();
    render(
      <SearchInterface
        loadClient={() => Promise.reject(new Error('no index'))}
        debounceMs={0}
      />,
    );
    await user.type(screen.getByRole('searchbox', { name: INPUT_NAME }), 'chunk');
    const note = await screen.findByRole('note');
    expect(note).toHaveTextContent(/search could not load/i);
    expect(note).toHaveTextContent(/browse the A–Z index/);
    expect(screen.queryByRole('region', { name: 'Wiki pages' })).not.toBeInTheDocument();
  });

  it('syncs the query into the URL', async () => {
    const user = userEvent.setup();
    render(
      <SearchInterface
        loadClient={clientWith(() => Promise.resolve([hit()]))}
        debounceMs={0}
      />,
    );
    await user.type(screen.getByRole('searchbox', { name: INPUT_NAME }), 'act');
    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith('/search/?q=act', { scroll: false }),
    );
  });

  it('shows one non-animated loading row per group while the first query resolves', async () => {
    const user = userEvent.setup();
    const pending: Array<(hits: SearchHit[]) => void> = [];
    const loadClient = () =>
      Promise.resolve({
        search: () => new Promise<SearchHit[]>((resolve) => pending.push(resolve)),
      });
    const loadStructured = structuredClientWith(
      () => new Promise<StructuredHit[]>((resolve) => pending.push(resolve as never)),
    );
    render(
      <SearchInterface loadClient={loadClient} loadStructured={loadStructured} debounceMs={0} />,
    );
    await user.type(screen.getByRole('searchbox', { name: INPUT_NAME }), 'act');

    await waitFor(() =>
      expect(document.querySelectorAll('[data-search-loading]').length).toBe(2),
    );
    for (const row of document.querySelectorAll('[data-search-loading]')) {
      expect(row.getAttribute('aria-hidden')).toBe('true');
    }
    expect(document.querySelector('.animate-spin')).toBeNull();

    pending.forEach((resolve) => resolve([]));
    await waitFor(() =>
      expect(screen.queryByText(/searching/i)).not.toBeInTheDocument(),
    );
  });

  it('reports a failed prose index per group instead of an empty result', async () => {
    const user = userEvent.setup();
    render(
      <SearchInterface
        loadClient={() => Promise.reject(new Error('no prose index'))}
        loadStructured={structuredClientWith(async () => [
          {
            id: 'method:act',
            entityId: 'act',
            type: 'method',
            title: 'ACT',
            url: '/manipulation/comparison-matrix/#method-act',
            facet: 'continuous',
            snippet: 'An action-chunking method row.',
          },
        ])}
        debounceMs={0}
      />,
    );
    await user.type(screen.getByRole('searchbox', { name: INPUT_NAME }), 'act');

    const prose = await screen.findByRole('region', { name: 'Wiki pages' });
    await waitFor(() =>
      expect(
        prose.querySelector('[data-search-group-error="prose"]'),
      ).not.toBeNull(),
    );
    expect(prose).not.toHaveTextContent(/no matching wiki pages/i);
    expect(
      await screen.findByRole('link', { name: /^ACT/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      /wiki page search is unavailable/i,
    );
    expect(document.querySelector('[data-search-empty]')).not.toBeInTheDocument();
  });

  it('reports a failed structured index per group instead of an empty result', async () => {
    const user = userEvent.setup();
    render(
      <SearchInterface
        loadClient={clientWith(() => Promise.resolve([hit()]))}
        loadStructured={() => Promise.reject(new Error('no entity index'))}
        debounceMs={0}
      />,
    );
    await user.type(screen.getByRole('searchbox', { name: INPUT_NAME }), 'act');

    const structured = await screen.findByRole('region', { name: 'Companies, methods and datasets' });
    await waitFor(() =>
      expect(
        structured.querySelector('[data-search-group-error="structured"]'),
      ).not.toBeNull(),
    );
    expect(structured).not.toHaveTextContent(
      /no matching companies, methods or datasets/i,
    );
    expect(
      await screen.findByRole('link', { name: ACT_RESULT }),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      /search for companies, methods and datasets is unavailable/i,
    );
  });

  it('clears through the labelled clear control back to idle with focus held', async () => {
    const user = userEvent.setup();
    render(
      <SearchInterface
        loadClient={clientWith(() => Promise.resolve([hit()]))}
        debounceMs={0}
      />,
    );
    const input = screen.getByRole('searchbox', { name: INPUT_NAME });
    await user.type(input, 'chunk');
    await screen.findByRole('link', { name: ACT_RESULT });

    const clear = screen.getByRole('button', { name: 'Clear search' });
    await user.click(clear);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Temporal ensembling' })).toBeInTheDocument(),
    );
    expect(
      screen.queryByRole('link', { name: ACT_RESULT }),
    ).not.toBeInTheDocument();
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(
      screen.queryByRole('button', { name: 'Clear search' }),
    ).not.toBeInTheDocument();
    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith('/search/', { scroll: false }),
    );
  });
});

describe('facet narrowing is announced before index-failure emptiness', () => {
  it('names the active filter when the module index failed and a facet hides real hits', async () => {
    // The module index failed AND a type facet is hiding real structured
    // hits. What a screen reader hears must agree with the visible
    // filter-hiding recovery note: the filter is named, never a total
    // miss, even though the prose surface has nothing to report.
    const user = userEvent.setup();
    render(
      <SearchInterface
        loadClient={() => Promise.reject(new Error('no prose index'))}
        loadStructured={structuredClientWith(async () => [
          {
            id: 'company:figure-ai',
            entityId: 'figure-ai',
            type: 'company',
            title: 'Figure AI',
            url: '/market-map/#company-figure-ai',
            facet: 'humanoids',
            snippet: 'Builds general-purpose humanoid robots for commercial work.',
          },
        ])}
        debounceMs={0}
      />,
    );
    await user.type(
      screen.getByRole('searchbox', { name: INPUT_NAME }),
      'figure',
    );
    await screen.findByRole('link', { name: /^Figure AI/ });
    // Narrow to methods: the company hit is now hidden by the filter.
    await user.click(screen.getByRole('button', { name: /^Methods$/ }));

    const status = screen.getByRole('status');
    await waitFor(() =>
      expect(status).toHaveTextContent(/with this filter/i),
    );
    // The total-miss verdict must not be announced while unfiltered entity
    // matches exist behind the facet.
    expect(status).not.toHaveTextContent(/no companies, methods or datasets found/i);
    // The module surface failure is still named alongside the filter.
    expect(status).toHaveTextContent(/wiki page search is unavailable/i);
    // And the visible recovery copy the announcement agrees with.
    expect(
      screen.getByRole('button', { name: /clear the type filter/i }),
    ).toBeInTheDocument();
  });
});
