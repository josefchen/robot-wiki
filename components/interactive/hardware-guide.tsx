'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { Table, InstrumentReset, type Column } from '@/components/ui';
import { HARDWARE } from '@/data/hardware';
import type { HardwareEntry } from '@/data/schemas/hardware';
import {
  DEFAULT_HARDWARE_FILTERS,
  filterHardware,
  formatPrice,
  type AvailabilityFilter,
  type CategoryFilter,
  type DofFilter,
  type HardwareFilters,
  type PriceFilter,
} from '@/lib/hardware';
import { cx } from '@/lib/utils';
import { useHydrated } from '@/components/ui/use-hydrated';
import { ComparisonField } from '@/components/ui/comparison-field';

/**
 * HardwareGuide: a filterable buyer's guide across arms, humanoids, hands,
 * tactile sensors, and edge compute.
 *
 * Honesty rules: figures a source does not publish render as "not
 * disclosed" (dim) and never as invented numbers, and every listed price
 * carries an explicit as-of date because hardware pricing moves fast.
 * Price buckets use the low end of a range.
 *
 * Interactive contract: deterministic render, keyboard-operable filter
 * buttons and sort headers (aria-pressed / aria-sort), a visible row-count
 * readout, a reset control, an explicit empty state with a clear-filter
 * affordance, and a native field selector on narrow screens.
 */

const NOT_DISCLOSED: ReactNode = (
  <span className="text-text-dim">not disclosed</span>
);

const CATEGORY_LABELS: Record<HardwareEntry['category'], string> = {
  arm: 'Arm',
  humanoid: 'Humanoid',
  hand: 'Hand',
  sensor: 'Sensor',
  compute: 'Compute',
};

const AVAILABILITY_LABELS: Record<
  NonNullable<HardwareEntry['availability']>,
  string
> = {
  buy: 'Orderable',
  preorder: 'Preorder',
  contact: 'Contact sales',
  closed: 'Not for sale',
};

function nameCell(entry: HardwareEntry): ReactNode {
  return (
    <span>
      <a
        data-brand-control-id="control:link-focus"
        href={entry.url}
        target="_blank"
        rel="noopener"
        className="text-text underline decoration-border-strong underline-offset-2 hover:decoration-text"
      >
        {entry.name}
      </a>
      <span className="block text-[13px] leading-snug text-text-dim">{entry.maker}</span>
    </span>
  );
}

function priceCell(entry: HardwareEntry): ReactNode {
  const price = formatPrice(entry);
  if (price === null) {
    if (entry.id !== 'aloha-2' || !entry.priceNote) return NOT_DISCLOSED;
    return (
      <span>
        {NOT_DISCLOSED}
        <span className="block font-sans text-[13px] leading-snug text-text-dim">
          {entry.priceNote}
        </span>
        <a
          data-brand-control-id="control:link-focus"
          href="https://arxiv.org/abs/2304.13705"
          target="_blank"
          rel="noopener"
          className="block font-sans text-sm text-text underline decoration-border-strong underline-offset-2 hover:decoration-text"
        >
          ACT paper (2023)
        </a>
      </span>
    );
  }
  return (
    <span className="tabular-nums">
      <span className="font-medium">{price}</span>
      {entry.priceNote && <span className="block font-sans text-[13px] leading-snug text-text">{entry.priceNote}</span>}
      <span className="block font-sans text-[13px] leading-snug text-text-dim">as of {entry.priceAsOf}</span>
    </span>
  );
}

function dofCell(entry: HardwareEntry): ReactNode {
  if (entry.dof === null) return NOT_DISCLOSED;
  return (
    <span className="tabular-nums">
      {entry.dof}
      {entry.dofNote ? (
        <span className="block font-sans text-[13px] leading-snug text-text-dim">
          {entry.dofNote}
        </span>
      ) : null}
    </span>
  );
}

function availabilityCell(entry: HardwareEntry): ReactNode {
  if (entry.availability === null) {
    return (
      <span>
        {NOT_DISCLOSED}
        {entry.availabilityNote ? (
          <span className="block text-[13px] leading-snug text-text-dim">
            {entry.availabilityNote}
          </span>
        ) : null}
      </span>
    );
  }
  return (
    <span>
      <span>{AVAILABILITY_LABELS[entry.availability]}</span>
      {entry.availabilityNote ? (
        <span className="block text-[13px] leading-snug text-text-dim">
          {entry.availabilityNote}
        </span>
      ) : null}
    </span>
  );
}

const COLUMNS: Column<HardwareEntry>[] = [
  { key: 'name', header: 'Entry', sortable: true, render: nameCell },
  {
    key: 'category',
    header: 'Category',
    sortable: true,
    render: (entry) => CATEGORY_LABELS[entry.category],
  },
  {
    key: 'priceUsd',
    header: 'Price (USD)',
    cellClassName: 'min-w-40',
    sortable: true,
    numeric: true,
    sortValue: (entry) => entry.priceUsd,
    render: priceCell,
  },
  {
    key: 'dof',
    header: 'DoF',
    sortable: true,
    numeric: true,
    sortValue: (entry) => entry.dof,
    render: dofCell,
  },
  { key: 'availability', header: 'Availability', render: availabilityCell },
  {
    key: 'highlight',
    header: 'Distinction',
    render: (entry) => entry.highlight ?? NOT_DISCLOSED,
  },
];

const CATEGORY_OPTIONS: Array<{ value: CategoryFilter; label: string }> = [
  { value: 'all', label: 'All categories' },
  { value: 'arm', label: 'Arms' },
  { value: 'humanoid', label: 'Humanoids' },
  { value: 'hand', label: 'Hands' },
  { value: 'sensor', label: 'Sensors' },
  { value: 'compute', label: 'Compute' },
];

const PRICE_OPTIONS: Array<{ value: PriceFilter; label: string }> = [
  { value: 'all', label: 'All prices' },
  { value: 'under-1k', label: 'Under $1k' },
  { value: '1k-10k', label: '$1k to under $10k' },
  { value: '10k-25k', label: '$10k to under $25k' },
  { value: '25k-plus', label: '$25k and up' },
  { value: 'unlisted', label: 'No listed price' },
];

const DOF_OPTIONS: Array<{ value: DofFilter; label: string }> = [
  { value: 'all', label: 'Any DoF' },
  { value: 'under-10', label: 'Under 10' },
  { value: '10-30', label: '10 to 30' },
  { value: '30-plus', label: 'Over 30' },
  { value: 'unknown', label: 'Not disclosed' },
];

const AVAILABILITY_OPTIONS: Array<{
  value: AvailabilityFilter;
  label: string;
}> = [
  { value: 'all', label: 'Any availability' },
  { value: 'buy', label: 'Orderable' },
  { value: 'preorder', label: 'Preorder' },
  { value: 'contact', label: 'Contact sales' },
  { value: 'closed', label: 'Not for sale' },
  { value: 'unknown', label: 'Not listed' },
];

// The filter-chip look, written out so this file still declares the
// aria-pressed buttons it renders (the interactive-state census reads
// each source's own markup).
const filterButtonClasses = (active: boolean) =>
  cx(
    'figure-tab font-sans text-[13px]',
    active ? 'text-text' : 'text-text-dim',
  );

type FilterGroupProps<T extends string> = {
  label: string;
  options: Array<{ value: T; label: string }>;
  active: T;
  onSelect: (value: T) => void;
};

function FilterGroup<T extends string>({
  label,
  options,
  active,
  onSelect,
}: FilterGroupProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-1">
      <span className="font-sans text-[13px] text-text-dim">{label}</span>
      <div className="figure-tab-row flex flex-wrap">
        {options.map((option) => (
          <button
            data-brand-control-id="control:selection"
            key={option.value}
            type="button"
            aria-pressed={active === option.value}
            onClick={() => onSelect(option.value)}
            className={filterButtonClasses(active === option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

type HardwareGuideProps = {
  className?: string;
};

export function HardwareGuide({ className }: HardwareGuideProps) {
  const hydrated = useHydrated();
  const [filters, setFilters] = useState<HardwareFilters>(
    DEFAULT_HARDWARE_FILTERS,
  );
  // Remounting the table restores its internal initial sort on reset.
  const [resetCount, setResetCount] = useState(0);

  const rows = useMemo(() => filterHardware(HARDWARE, filters), [filters]);

  function patchFilters(patch: Partial<HardwareFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function clearFilters() {
    setFilters(DEFAULT_HARDWARE_FILTERS);
  }

  function reset() {
    setFilters(DEFAULT_HARDWARE_FILTERS);
    setResetCount((count) => count + 1);
  }

  return (
    <div className={cx('field-comparison', className)} data-article-interactive="HardwareGuide">
      <fieldset disabled={!hydrated} aria-label="Hardware filters" className="flex min-w-0 flex-wrap items-end gap-x-5 gap-y-3 [@media(scripting:none)]:hidden">
        <FilterGroup
          label="Filter by category"
          options={CATEGORY_OPTIONS}
          active={filters.category}
          onSelect={(category) => patchFilters({ category })}
        />
        <FilterGroup
          label="Filter by price"
          options={PRICE_OPTIONS}
          active={filters.price}
          onSelect={(price) => patchFilters({ price })}
        />
        <FilterGroup
          label="Filter by degrees of freedom"
          options={DOF_OPTIONS}
          active={filters.dof}
          onSelect={(dof) => patchFilters({ dof })}
        />
        <FilterGroup
          label="Filter by availability"
          options={AVAILABILITY_OPTIONS}
          active={filters.availability}
          onSelect={(availability) => patchFilters({ availability })}
        />

        <div className="ml-auto flex items-center gap-3">
          <div aria-live="polite" className="font-sans text-sm text-text-dim">
            {rows.length} of {HARDWARE.length} entries
          </div>
          <InstrumentReset onClick={reset} className="cursor-pointer" />
        </div>
      </fieldset>

      {rows.length === 0 ? (
        <div
          role="status"
          data-state="empty"
          className="mt-4 rounded-none border border-dashed px-4 py-6 text-center [border-color:var(--line-strong)]"
        >
          <p className="font-sans text-sm text-text">
            No hardware matches these filters.
          </p>
          <p className="mt-1 font-sans text-[13px] leading-snug text-text-dim">
            Entries without a listed price match only the &quot;No listed
            price&quot; filter; try widening the selection.
          </p>
          <button
            data-brand-control-id="control:secondary-action"
            data-pagefind-ignore
            type="button"
            onClick={clearFilters}
            className="figure-action mt-3 font-sans text-[13px]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div key={resetCount} className="comparison-results">
          <ComparisonField label="Compare hardware by" defaultField="priceUsd" fields={COLUMNS.slice(1)} />
          <Table
            className="mt-4"
            caption="Hardware entries with linked sources. Price filters use the lower end of a range."
            compareFields
            columns={COLUMNS}
            rows={rows}
            initialSort={{ key: 'category', direction: 'asc' }}
          />
        </div>
      )}
    </div>
  );
}
