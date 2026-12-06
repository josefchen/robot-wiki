'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { Table, InstrumentReset, type Column } from '@/components/ui';
import { DATASETS, type Dataset } from '@/data/datasets';
import {
  datasetEmbodimentsLabel,
  formatCount,
  NOT_DISCLOSED_TEXT,
} from '@/lib/entity-cells';
import { entityAnchorId } from '@/lib/entity-anchor';
import { useEntityAnchor } from '@/lib/use-entity-anchor';
import {
  DEFAULT_DATASET_FILTERS,
  filterDatasets,
  type DatasetFilters,
  type EmbodimentFilter,
  type SizeFilter,
  type TaskFilter,
} from '@/lib/datasets';
import { cx } from '@/lib/utils';
import { useHydrated } from '@/components/ui/use-hydrated';

/**
 * DatasetTable: the major open robot-manipulation datasets as a filterable,
 * sortable comparison table.
 *
 * Honesty rules: figures the source does not
 * publish render as "not disclosed" (dim) and never as invented numbers,
 * null cells always sort last in both directions, and every row links out
 * to its dataset site or paper. Estimates live in the module prose, not in
 * cells.
 *
 * Interactive contract: deterministic render, keyboard-operable filter
 * buttons and sort headers (aria-pressed / aria-sort), a visible row-count
 * readout, a reset control, an explicit empty state with a clear-filter
 * affordance, and a native field selector when the columns cannot fit.
 */

const NOT_DISCLOSED: ReactNode = (
  <span className="text-text-dim">{NOT_DISCLOSED_TEXT}</span>
);

function countCell(value: number | null, note?: string): ReactNode {
  if (value === null) return NOT_DISCLOSED;
  return (
    <span className="tabular-nums">
      {formatCount(value)}
      {note ? (
        <span className="block font-sans text-[13px] leading-snug text-text-dim">{note}</span>
      ) : null}
    </span>
  );
}

function embodimentsCell(dataset: Dataset): ReactNode {
  const label = datasetEmbodimentsLabel(dataset);
  return (
    <span>
      <span className="tabular-nums">{label}</span>
      <span className="block text-[13px] leading-snug text-text-dim">
        {dataset.embodiments.join(', ')}
      </span>
    </span>
  );
}

function datasetLink(dataset: Dataset): ReactNode {
  return (
    <a
      data-brand-control-id="control:link-focus"
      href={dataset.url}
      target="_blank"
      rel="noopener"
      className="font-sans text-sm text-text underline decoration-border-strong underline-offset-2 hover:decoration-text"
    >
      {dataset.name}
    </a>
  );
}

const COLUMNS: Column<Dataset>[] = [
  { key: 'name', header: 'Dataset', sortable: true, render: datasetLink },
  { key: 'year', header: 'Year', sortable: true, numeric: true },
  {
    key: 'episodes',
    header: 'Episodes',
    cellClassName: 'min-w-40',
    sortable: true,
    numeric: true,
    sortValue: (row) => row.episodes,
    render: (row) => countCell(row.episodes, row.episodesNote),
  },
  {
    key: 'hours',
    header: 'Hours',
    sortable: true,
    numeric: true,
    sortValue: (row) => row.hours,
    render: (row) => countCell(row.hours, row.hoursNote),
  },
  {
    key: 'tasks',
    header: 'Tasks',
    sortable: true,
    numeric: true,
    sortValue: (row) => row.tasks,
    render: (row) => countCell(row.tasks, row.tasksNote),
  },
  {
    key: 'scenes',
    header: 'Scenes',
    sortable: true,
    numeric: true,
    sortValue: (row) => row.scenes,
    render: (row) => countCell(row.scenes),
  },
  {
    key: 'embodimentCount',
    header: 'Embodiments',
    sortable: true,
    sortValue: (row) => row.embodimentCount,
    render: embodimentsCell,
  },
  {
    key: 'license',
    header: 'License',
    render: (row) => row.license ?? row.licenseNote ?? NOT_DISCLOSED,
  },
];

const SIZE_OPTIONS: Array<{ value: SizeFilter; label: string }> = [
  { value: 'all', label: 'All sizes' },
  { value: 'under-100k', label: 'Under 100k episodes' },
  { value: '100k-1m', label: '100k to under 1M episodes' },
  { value: '1m-plus', label: '1M+ episodes' },
  { value: 'unknown', label: 'Unknown size' },
];

const EMBODIMENT_OPTIONS: Array<{ value: EmbodimentFilter; label: string }> = [
  { value: 'all', label: 'All platforms' },
  { value: 'single', label: 'Single platform' },
  { value: 'multi', label: 'Multi-platform' },
];

const TASK_OPTIONS: Array<{ value: TaskFilter; label: string }> = [
  { value: 'all', label: 'All task counts' },
  { value: 'under-100', label: 'Under 100 tasks' },
  { value: '100-1k', label: '100 to 999 tasks' },
  { value: '1k-plus', label: '1,000+ tasks' },
  { value: 'unknown', label: 'Unknown count' },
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

type DatasetTableProps = {
  className?: string;
};

export function DatasetTable({ className }: DatasetTableProps) {
  const hydrated = useHydrated();
  const [filters, setFilters] = useState<DatasetFilters>(
    DEFAULT_DATASET_FILTERS,
  );
  // Remounting the table restores its internal initial sort on reset.
  const [resetCount, setResetCount] = useState(0);
  const highlightedId = useEntityAnchor('dataset');
  const highlightedAnchor = highlightedId
    ? entityAnchorId('dataset', highlightedId)
    : null;

  const rows = useMemo(() => filterDatasets(DATASETS, filters), [filters]);

  function patchFilters(patch: Partial<DatasetFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function clearFilters() {
    setFilters(DEFAULT_DATASET_FILTERS);
  }

  function reset() {
    setFilters(DEFAULT_DATASET_FILTERS);
    setResetCount((count) => count + 1);
  }

  return (
    <div className={cx('dataset-comparison', className)} data-article-interactive="DatasetTable">
      <fieldset disabled={!hydrated} aria-label="Dataset filters" className="flex min-w-0 flex-wrap items-end gap-x-5 gap-y-3 [@media(scripting:none)]:hidden">
        <FilterGroup
          label="Filter by size"
          options={SIZE_OPTIONS}
          active={filters.size}
          onSelect={(size) => patchFilters({ size })}
        />
        <FilterGroup
          label="Filter by robot platforms"
          options={EMBODIMENT_OPTIONS}
          active={filters.embodiment}
          onSelect={(embodiment) => patchFilters({ embodiment })}
        />
        <FilterGroup
          label="Filter by task count"
          options={TASK_OPTIONS}
          active={filters.tasks}
          onSelect={(tasks) => patchFilters({ tasks })}
        />

        <div className="ml-auto flex items-center gap-3">
          <div aria-live="polite" className="font-sans text-sm text-text-dim">
            {rows.length} of {DATASETS.length} datasets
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
            No datasets match these filters.
          </p>
          <p className="mt-1 font-sans text-xs text-text-dim">
            Rows with unpublished figures only match the Unknown filter
            options; try widening the selection.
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
        <div key={resetCount} className="dataset-results">
          <label className="dataset-field font-sans text-sm">
            Compare datasets by
            <select defaultValue="episodes" data-brand-control-id="control:selection">
              {COLUMNS.slice(1).map((column) => (
                <option key={column.key} value={column.key}>{column.header}</option>
              ))}
            </select>
          </label>
          <Table
            className="mt-4"
            caption="Robot-manipulation datasets. Each name links to its source."
            compareFields
            columns={COLUMNS}
            rows={rows}
            initialSort={{ key: 'episodes', direction: 'desc' }}
            rowAnchor={(row) => entityAnchorId('dataset', row.id)}
            highlightedAnchor={highlightedAnchor}
          />
        </div>
      )}
    </div>
  );
}
