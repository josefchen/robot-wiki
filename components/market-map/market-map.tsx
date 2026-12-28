'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { Company } from '@/data/schemas/company.ts';
import { COMPANIES_CSV_PATH, companiesCsv } from '@/lib/companies-csv';
import { formatLongDate } from '@/lib/dates';
import { cx } from '@/lib/utils';
import { parseEntityAnchor } from '@/lib/entity-anchor';
import {
  DEFAULT_MARKET_MAP_FILTERS,
  DEFAULT_MARKET_MAP_VIEW,
  MARKET_MAP_AS_OF,
  SEGMENT_LABELS,
  SEGMENT_ORDER,
  countryOptions,
  filterCompanies,
  hasActiveFilters,
  matchesCompanyName,
  parseMarketMapSearch,
  relaxFiltersForCompany,
  serializeMarketMapSearch,
  sharedApproachOptions,
  sortCompanies,
  subSegmentOptions,
  type MarketMapFilters,
  type MarketMapViewId,
  type TableSort,
} from '@/lib/market-map';
import { BubbleView } from './bubble-view';
import { CompanySheet } from './company-sheet';
import { CompanyTable } from './company-table';
import { FilterBar } from './filter-bar';
import { FundingTimeline } from './funding-timeline';
import { GridView } from './grid-view';

type MarketMapProps = {
  companies: readonly Company[];
  /**
   * Each company's profile page, by company id, for the companies that have
   * one. Resolved on the server (lib/company-page-links.ts), so the profile
   * registries never reach the browser.
   */
  profileHrefs?: Readonly<Record<string, string>>;
  /** Ids of the companies the public companies page gives a market value for (lib/listed-companies.ts). */
  listed?: readonly string[];
  /** The page's own address, which the filters are written to. */
  path?: string;
  /** The view a bare address opens on: the grid on the map, the table on /companies/. */
  defaultView?: MarketMapViewId;
};

/*
 * The URL is the state: filters, the view and the table's order live in the
 * query (written with replaceState, so they never stack history), and the open company is
 * the #company-<id> hash, the same anchor site search links to. Opening a
 * company pushes one history entry, so the browser's Back button closes the
 * details; switching to another company while they are open replaces it.
 */
const NONE_LISTED: readonly string[] = [];

const urlListeners = new Set<() => void>();

function subscribeUrl(onStoreChange: () => void) {
  urlListeners.add(onStoreChange);
  window.addEventListener('popstate', onStoreChange);
  window.addEventListener('hashchange', onStoreChange);
  return () => {
    urlListeners.delete(onStoreChange);
    window.removeEventListener('popstate', onStoreChange);
    window.removeEventListener('hashchange', onStoreChange);
  };
}

function getUrlSnapshot() {
  return `${window.location.search}${window.location.hash}`;
}

function getServerUrlSnapshot() {
  return '';
}

function notifyUrl() {
  urlListeners.forEach((listener) => listener());
}

/**
 * Brings an element to the middle of the window unless it already shows
 * whole below the sticky site bar (the page's scroll padding).
 */
function reveal(element: Element) {
  if (typeof element.scrollIntoView !== 'function') return;
  const box = element.getBoundingClientRect();
  const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  if (box.top >= top && box.bottom <= window.innerHeight) return;
  element.scrollIntoView({ block: 'center', inline: 'nearest' });
}

function isTextEntry(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

export function MarketMap({
  companies,
  profileHrefs = {},
  listed = NONE_LISTED,
  path = '/market-map/',
  defaultView = DEFAULT_MARKET_MAP_VIEW,
}: MarketMapProps) {
  const url = useSyncExternalStore(subscribeUrl, getUrlSnapshot, getServerUrlSnapshot);
  const hashAt = url.indexOf('#');
  const search = hashAt === -1 ? url : url.slice(0, hashAt);
  const hash = hashAt === -1 ? '' : url.slice(hashAt);

  const parsed = parseMarketMapSearch(search, companies, defaultView);
  const view = parsed.view;
  const filters = parsed.filters;
  const { key: sortKey, descending } = parsed.sort;
  const sort = useMemo<TableSort>(() => ({ key: sortKey, descending }), [sortKey, descending]);
  const address = useCallback(
    (state: { view: MarketMapViewId; filters: MarketMapFilters; sort?: TableSort }, hash: string) => {
      const query = serializeMarketMapSearch({ sort, ...state }, defaultView);
      return `${path}${query ? `?${query}` : ''}${hash}`;
    },
    [path, defaultView, sort],
  );

  const anchor = parseEntityAnchor(hash);
  const selected =
    anchor?.kind === 'company'
      ? (companies.find((company) => company.id === anchor.id) ?? null)
      : null;
  const selectedId = selected?.id ?? null;

  const visible = useMemo(() => filterCompanies(companies, filters), [companies, filters]);
  // The table and the download run in the order the reader chose.
  const ordered = useMemo(() => sortCompanies(visible, sort), [visible, sort]);

  const [focusRequest, setFocusRequest] = useState(0);
  const [moreOpen, setMoreOpen] = useState<boolean | null>(null);
  // The element that opened the details, so closing can hand focus back.
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const seenSelectionRef = useRef<string | null>(null);
  const pendingScrollRef = useRef<string | null>(null);
  const previousSelectionRef = useRef<string | null>(null);
  // The history entry this map pushed for the open company, with the query
  // it was pushed under. Closing goes Back over it only while the query is
  // unchanged; after a filter change the entry below holds older filters,
  // so closing then drops the hash in place instead of undoing that change.
  // A selection that arrived with the page (a link, Back, Forward) has no
  // pushed entry and also closes in place.
  const pushedRef = useRef<{ search: string } | null>(null);

  const writeFilters = useCallback(
    (nextView: MarketMapViewId, next: MarketMapFilters) => {
      // Filter writes own the query; the open company's hash survives them.
      window.history.replaceState(null, '', address({ view: nextView, filters: next }, window.location.hash));
      notifyUrl();
    },
    [address],
  );

  function writeSort(next: TableSort) {
    window.history.replaceState(null, '', address({ view, filters, sort: next }, window.location.hash));
    notifyUrl();
  }

  // A company named in the URL is an explicit request. When it arrives
  // (a deep link, a search result, Back or Forward) and the URL's filters
  // exclude it, the filters it fails are dropped so its tile shows and is
  // scrolled to. Once seen, later filter changes may exclude it again.
  useEffect(() => {
    if (!selected) {
      seenSelectionRef.current = null;
      return;
    }
    if (seenSelectionRef.current === selected.id) return;
    const arrived = returnFocusRef.current === null;
    seenSelectionRef.current = selected.id;
    if (arrived) pendingScrollRef.current = selected.id;
    if (!visible.some((company) => company.id === selected.id)) {
      writeFilters(view, relaxFiltersForCompany(filters, selected));
    }
  }, [selected, visible, view, filters, writeFilters]);

  // Scroll an arriving company's tile or row into view once it renders.
  useEffect(() => {
    const id = pendingScrollRef.current;
    if (!id) return;
    // The chart has no element per company to scroll to; bring the chart
    // itself into view (the server-rendered page may have scrolled to the
    // grid tile of the same id before the chart replaced it).
    const target =
      view === 'bubble'
        ? document.querySelector<Element>('svg[data-bubble-selected], [data-bubble-chart]')
        : document.getElementById(`company-${id}`);
    if (!target) return;
    pendingScrollRef.current = null;
    if (typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ block: 'center', inline: 'nearest' });
    }
  });

  const closeSelection = useCallback(() => {
    const pushed = pushedRef.current;
    pushedRef.current = null;
    if (pushed && pushed.search === window.location.search) {
      window.history.back();
      return;
    }
    window.history.replaceState(null, '', address({ view, filters }, ''));
    notifyUrl();
  }, [address, view, filters]);

  const select = useCallback(
    (id: string, trigger: HTMLElement | null) => {
      if (id === selectedId) {
        closeSelection();
        return;
      }
      returnFocusRef.current = trigger;
      const target = address({ view, filters }, `#company-${id}`);
      if (selectedId === null) {
        pushedRef.current = { search: new URL(target, window.location.href).search };
        window.history.pushState(null, '', target);
      } else {
        window.history.replaceState(null, '', target);
      }
      notifyUrl();
      setFocusRequest((count) => count + 1);
    },
    [selectedId, address, view, filters, closeSelection],
  );

  // Escape closes the details from anywhere on the page, except inside a
  // field, where it keeps its own meaning (clearing a search).
  useEffect(() => {
    if (!selectedId) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (isTextEntry(event.target)) return;
      event.preventDefault();
      closeSelection();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedId, closeSelection]);

  // When the details close (Escape, Close, Back), focus goes back to what
  // opened them, or to the company's tile, row or mark if that is gone, but
  // only when the closing left focus nowhere.
  //
  // Opening and closing the side sheet also narrows and widens the views,
  // which can carry what the reader chose, or where their focus is, out of
  // the window. This runs before paint so that element is back in view
  // when the new layout first shows.
  useLayoutEffect(() => {
    const previous = previousSelectionRef.current;
    previousSelectionRef.current = selectedId;
    if (previous === null && selectedId !== null) {
      if (returnFocusRef.current?.isConnected) reveal(returnFocusRef.current);
      return;
    }
    if (selectedId !== null || previous === null) return;
    // However it closed, no pushed entry is open any more.
    pushedRef.current = null;
    const opener = returnFocusRef.current;
    returnFocusRef.current = null;
    const active = document.activeElement;
    if (active && active !== document.body) {
      reveal(active);
      return;
    }
    const fallback = document.querySelector<HTMLElement>(
      `[data-map-tile="${previous}"], [data-company-id="${previous}"] > button, circle[data-company-id="${previous}"]`,
    );
    const target = opener?.isConnected ? opener : fallback;
    if (!target) return;
    target.focus({ preventScroll: true });
    reveal(target);
  }, [selectedId]);

  // Segment counts under every other active filter, so a segment shows how
  // many companies choosing it would leave.
  const segments = useMemo(() => {
    const pool = filterCompanies(companies, { ...filters, segment: null, subSegment: null });
    return SEGMENT_ORDER.map((value) => ({
      value,
      label: SEGMENT_LABELS[value],
      count: pool.filter((company) => company.segment === value).length,
    }));
  }, [companies, filters]);
  const subSegments = useMemo(
    () => subSegmentOptions(companies, filters.segment),
    [companies, filters.segment],
  );
  const countries = useMemo(() => countryOptions(companies), [companies]);
  const approaches = useMemo(
    () => sharedApproachOptions(companies, filters.approach),
    [companies, filters.approach],
  );
  const listedIds = useMemo(() => new Set(listed), [listed]);
  const query = filters.query;
  const investorCount = query
    ? visible.filter((company) => !matchesCompanyName(company, query)).length
    : 0;
  const moreActive = [
    filters.subSegment,
    filters.country,
    filters.status,
    filters.approach,
    filters.openSource,
  ].filter((value) => value !== null).length;

  // Both Clear filters buttons leave the page once nothing is filtered, and
  // a removed control drops focus to the body. Focus moves first to the tab
  // the reset selects, so it is never lost.
  const allTabRef = useRef<HTMLButtonElement>(null);
  function clearFilters() {
    allTabRef.current?.focus();
    writeFilters(view, DEFAULT_MARKET_MAP_FILTERS);
  }

  const onSelect = (id: string, trigger: HTMLElement | null) => select(id, trigger);

  // Beside an open side sheet the controls and every view narrow to the
  // space left of it, so nothing the keyboard reaches sits under the
  // sheet: the charts redraw at any width and the map reflows its tiles.
  const besideSheet =
    'lg:max-w-[calc(100vw_-_440px_-_max(24px,(100vw_-_84rem)/2_+_24px)_-_32px)]';

  return (
    <div>
      <div className={cx(selected && besideSheet)}>
        <FilterBar
          filters={filters}
          view={view}
          resultCount={visible.length}
          totalCount={companies.length}
          investorCount={investorCount}
          segments={segments}
          subSegments={subSegments}
          countries={countries}
          approaches={approaches}
          moreOpen={moreOpen ?? moreActive > 0}
          moreActive={moreActive}
          onMoreOpenChange={setMoreOpen}
          onFilterChange={(patch) => writeFilters(view, { ...filters, ...patch })}
          onViewChange={(next) => writeFilters(next, filters)}
          onClear={clearFilters}
          canClear={hasActiveFilters(filters)}
          allTabRef={allTabRef}
        />

        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3 font-sans">
          <p data-as-of className="max-w-[62ch] text-[13px] leading-5 text-text-dim">
            Latest rounds were compared with Recent rounds, which run to {formatLongDate(MARKET_MAP_AS_OF)}. Each
            record gives the day its own sources were read.
            {view === 'grid'
              ? ' A tile shows the latest round, or the status of a company that is no longer private. It stays blank where no amount is disclosed.'
              : null}
          </p>
          {visible.length > 0 ? <Download companies={ordered} whole={visible.length === companies.length} /> : null}
        </div>
      </div>

      <div className={cx('mt-6', selected && besideSheet)}>
        {visible.length === 0 ? (
          <EmptyState filters={filters} onClear={clearFilters} />
        ) : view === 'grid' ? (
          <GridView
            companies={visible}
            selectedId={selectedId}
            besideSheet={selected !== null}
            onSelect={onSelect}
          />
        ) : view === 'table' ? (
          <CompanyTable
            companies={ordered}
            sort={sort}
            selectedId={selectedId}
            profileHrefs={profileHrefs}
            listed={listedIds}
            onSort={writeSort}
            onSelect={onSelect}
          />
        ) : view === 'bubble' ? (
          <BubbleView companies={visible} selectedId={selectedId} onSelect={onSelect} />
        ) : (
          <FundingTimeline companies={visible} selectedId={selectedId} onSelect={onSelect} />
        )}
      </div>

      {selected ? (
        <CompanySheet
          company={selected}
          focusRequest={focusRequest}
          onClose={closeSelection}
          profileHref={profileHrefs[selected.id]}
          listed={listedIds.has(selected.id)}
        />
      ) : null}
    </div>
  );
}

/**
 * The companies in view as a CSV file. Unfiltered it is the published file,
 * which works without JavaScript; filtered, the browser writes the same
 * columns for the rows the reader has left, in the order they chose.
 */
function Download({ companies, whole }: { companies: readonly Company[]; whole: boolean }) {
  const label = `Download ${whole ? 'all ' : ''}${companies.length} ${companies.length === 1 ? 'company' : 'companies'} (CSV)`;
  if (whole) {
    return (
      <a className="ink-link text-[14px] leading-5" data-brand-control-id="control:link-focus" href={COMPANIES_CSV_PATH} download>
        {label}
      </a>
    );
  }
  function save() {
    const url = URL.createObjectURL(new Blob([companiesCsv(companies)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'robotics-companies.csv';
    link.click();
    // Revoked after the browser has taken the file.
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
  }
  return (
    <button
      type="button"
      data-brand-control-id="control:secondary-action"
      onClick={save}
      className="ink-link cursor-pointer text-[14px] leading-5"
    >
      {label}
    </button>
  );
}

function EmptyState({
  filters,
  onClear,
}: {
  filters: MarketMapFilters;
  onClear: () => void;
}) {
  const scope = filters.segment ? ` in ${SEGMENT_LABELS[filters.segment]}` : '';
  const hint = filters.query
    ? `No company${scope} and no lead investor of one starts with "${filters.query}".`
    : `Nothing${scope} matches every filter at once.`;
  return (
    <div role="status" data-market-map-empty className="border-t border-border-strong pt-8 pb-16">
      <p className="font-display text-[18px] leading-6 text-text">No companies match these filters.</p>
      <p className="mt-1 font-sans text-[14px] leading-5 text-text-dim">{hint}</p>
      <button
        data-brand-control-id="control:secondary-action"
        type="button"
        onClick={onClear}
        className="mt-4 cursor-pointer border-b border-ink pt-2 pb-1 font-sans text-[14px] leading-5 text-text transition-colors hover:border-text-dim hover:text-text-dim"
      >
        Clear filters
      </button>
    </div>
  );
}
