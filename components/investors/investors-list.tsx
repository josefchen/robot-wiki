'use client';

import { useId, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { RowsFold } from '@/components/ui/rows-fold';
import { TableScroll } from '@/components/ui/table-scroll';
import { useHydrated } from '@/components/ui/use-hydrated';
import {
  matchesFilter,
  parseInvestorFilter,
  serializeInvestorFilter,
  type FilterableInvestor,
  type InvestorFilter,
} from '@/lib/investor-filter';
import { cx } from '@/lib/utils';

/** Rows a wide screen shows before the fold; a phone folds sooner (components/ui/rows-fold.tsx). */
export const INVESTORS_SHOWN = 30;

const QUERY_MAX = 80;
const COLUMNS = 3;

// The filter lives in the page's address, written with replaceState, so a
// filtered list can be shared and Back from a company returns to it.
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener('popstate', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('popstate', onChange);
  };
}

const currentSearch = () => window.location.search;
const serverSearch = () => '';

/** The row a link named is dropped with the first filter: the reader has moved on from it. */
function writeFilter(filter: InvestorFilter) {
  window.history.replaceState(null, '', window.location.pathname + serializeInvestorFilter(filter));
  listeners.forEach((listener) => listener());
}

const FOCUS =
  'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink';
const LABEL = 'mb-1 block font-sans text-[13px] leading-5 text-text-dim';
const FIELD = cx(
  'h-11 w-full min-w-0 border-0 border-b bg-transparent px-0 font-sans text-[14px] text-text placeholder:text-text-dim sm:h-9',
  FOCUS,
);
const ACTION = cx(
  'cursor-pointer font-sans text-[14px] leading-5 text-text underline decoration-1 underline-offset-[3px] transition-colors hover:text-text-dim',
  'inline-flex min-h-11 items-center whitespace-nowrap sm:min-h-9',
  FOCUS,
);

export interface InvestorListRow extends FilterableInvestor {
  id: string;
  /** The server-rendered table row. */
  row: ReactNode;
}

/**
 * The investors table with its filter: a name field, a sector choice and the
 * count of rows that match. The rows arrive rendered, so all of them are in
 * the HTML; without JavaScript the filter is absent and every row shows.
 */
export function InvestorsList({
  rows,
  sectors,
  head,
  caption,
}: {
  rows: readonly InvestorListRow[];
  sectors: readonly { value: string; label: string }[];
  /** The table's head row. */
  head: ReactNode;
  caption: ReactNode;
}) {
  const id = useId();
  const hydrated = useHydrated();
  const search = useSyncExternalStore(subscribe, currentSearch, serverSearch);
  const filter = parseInvestorFilter(search, sectors.map((sector) => sector.value));
  const filtered = filter.query.trim() !== '' || filter.sector !== '';
  const shown = filtered ? rows.filter((row) => matchesFilter(row, filter)) : rows;
  const status = useRef<HTMLParagraphElement>(null);
  const captionId = `${id}-caption`;

  function clear() {
    writeFilter({ query: '', sector: '' });
    // The pressed button leaves with the filter; the count says what happened.
    status.current?.focus({ preventScroll: true });
  }

  const sectorLabel = sectors.find((sector) => sector.value === filter.sector)?.label;

  return (
    <>
      <fieldset
        disabled={!hydrated}
        aria-label="Filter the investors"
        className="mb-6 grid min-w-0 grid-cols-2 items-end gap-x-4 gap-y-2 sm:flex sm:gap-x-6 [@media(scripting:none)]:hidden"
      >
        <div className="min-w-0 sm:w-64">
          <label htmlFor={`${id}-query`} className={LABEL}>
            Investor or company
          </label>
          <input
            id={`${id}-query`}
            type="search"
            data-brand-control-id="control:input"
            data-investor-search
            value={filter.query}
            maxLength={QUERY_MAX}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => writeFilter({ ...filter, query: event.target.value })}
            className={cx(FIELD, filter.query ? 'border-ink' : 'border-text-dim')}
          />
        </div>
        <div className="min-w-0 sm:w-64">
          <label htmlFor={`${id}-sector`} className={LABEL}>
            Sector
          </label>
          <div className="relative">
            <select
              id={`${id}-sector`}
              data-brand-control-id="control:input"
              value={filter.sector}
              onChange={(event) => writeFilter({ ...filter, sector: event.target.value })}
              className={cx(FIELD, 'cursor-pointer appearance-none pr-6', filter.sector ? 'border-ink' : 'border-text-dim')}
            >
              <option value="">All sectors</option>
              {sectors.map((sector) => (
                <option key={sector.value} value={sector.value}>
                  {sector.label}
                </option>
              ))}
            </select>
            <svg
              aria-hidden="true"
              viewBox="0 0 10 6"
              className="pointer-events-none absolute top-1/2 right-0.5 h-1.5 w-2.5 -translate-y-1/2 text-text-dim"
            >
              <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </div>
        </div>
        <div className="col-span-full flex min-h-11 items-center justify-between gap-x-6 sm:min-h-9">
          <p
            ref={status}
            role="status"
            tabIndex={-1}
            data-result-count
            className={cx('font-sans text-[14px] leading-5 tabular-nums text-text-dim', FOCUS)}
          >
            {filtered
              ? `${shown.length} of ${rows.length} investors${sectorLabel && shown.length > 0 ? ', with their rounds in every sector' : ''}`
              : `${rows.length} investors`}
          </p>
          {filtered && shown.length > 0 ? (
            <button type="button" data-brand-control-id="control:secondary-action" onClick={clear} className={ACTION}>
              Clear the filter
            </button>
          ) : null}
        </div>
      </fieldset>

      {shown.length > 0 ? (
        <>
          <p data-how-to className="mb-3 font-sans text-[14px] leading-6 text-text-dim">
            Open a company for its source and any caveat.
          </p>
          <TableScroll labelledBy={captionId} className="relative">
            <table data-row-rules="" data-phone-rows="" className="booktabs">
              {/* Under the rows but first in the DOM, so it holds no link: Tab would reach it before the rows.
                  Kept out of scroll anchoring, as in the rounds tables. */}
              <caption id={captionId} data-table-note="" className="[overflow-anchor:none]">
                {caption}
              </caption>
              <thead>{head}</thead>
              <RowsFold
                id="investors-folded"
                noun="investors"
                shown={INVESTORS_SHOWN}
                columns={COLUMNS}
                rows={shown.map((row) => row.row)}
              />
            </table>
          </TableScroll>
        </>
      ) : (
        <div data-state="empty" className="border-y border-border-strong py-6">
          <p className="font-sans text-base text-text">
            No investor or company
            {filter.query.trim() ? ` matches “${filter.query.trim()}”` : ' matches'}
            {sectorLabel ? ` in ${sectorLabel}` : ''}.
          </p>
          <button type="button" data-brand-control-id="control:secondary-action" onClick={clear} className={ACTION}>
            Show all {rows.length} investors
          </button>
        </div>
      )}
    </>
  );
}
