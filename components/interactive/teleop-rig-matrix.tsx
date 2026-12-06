'use client';

import { useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Table, InstrumentReset, type Column } from '@/components/ui';
import { ColumnComparison } from '@/components/ui/comparison-field';
import { useHydrated } from '@/components/ui/use-hydrated';
import { TELEOP_RIGS } from '@/data/teleop-rigs';
import type { TeleopRig } from '@/data/schemas/teleop-rig';
import {
  RIG_FIELDS,
  rigDetail,
  rigSortValue,
  type TeleopRigField,
} from '@/lib/teleop-rigs';

/**
 * TeleopRigMatrix: the four reference teleop-rig families (ALOHA-class
 * workstations, GELLO, UMI, VR teleoperation) compared across cost, data
 * quality, collection scale, and embodiment gap.
 *
 * Honesty rules: figures no source publishes render as "not disclosed"
 * (dim) and never as invented numbers (the VR family carries no published
 * system cost), null cells always sort last in both directions, and every
 * row links out to its named sources; community estimates are labelled.
 *
 * Named native disclosures make all the comparison notes readable before
 * hydration. Sorting and resetting become available when their handlers do.
 */

const NOT_DISCLOSED: ReactNode = (
  <span className="text-text-dim">not disclosed</span>
);

function formatUsd(value: number): string {
  return `$${value.toLocaleString('en-US')}`;
}

type TeleopRigMatrixProps = {
  className?: string;
};

export function TeleopRigMatrix({ className }: TeleopRigMatrixProps) {
  const hydrated = useHydrated();
  const groupName = useId();
  const group = useRef<HTMLDivElement>(null);
  // Remounting the table restores its initial cost sort on reset.
  const [resetCount, setResetCount] = useState(0);

  const columns = useMemo<Array<Column<TeleopRig>>>(() => {
    const nameColumn: Column<TeleopRig> = {
      key: 'name',
      header: 'Rig',
      sortable: hydrated,
      render: (rig) => (
        <span>
          <span className="text-text">{rig.name}</span>
          <span className="block text-xs text-text-dim">{rig.family}</span>
          <span className="block text-xs text-text-dim">
            {rig.representatives.join(', ')}
          </span>
        </span>
      ),
    };

    const costColumn: Column<TeleopRig> = {
      key: 'costUsd',
      header: 'Cost',
      sortable: hydrated,
      numeric: true,
      sortValue: (rig) => rigSortValue(rig, 'cost'),
      cellClassName: 'rig-cost',
      render: (rig) =>
        rig.costUsd === null ? (
          <span>
            {NOT_DISCLOSED}
            {rig.costNote ? (
              <span className="block font-sans text-xs text-text-dim">
                {rig.costNote}
              </span>
            ) : null}
          </span>
        ) : (
          <span className="tabular-nums">
            {formatUsd(rig.costUsd)}
            {rig.costNote ? (
              <span className="block font-sans text-xs text-text-dim">
                {rig.costNote}
              </span>
            ) : null}
          </span>
        ),
    };

    function ratingColumn(
      field: Exclude<TeleopRigField, 'cost'>,
      header: string,
    ): Column<TeleopRig> {
      return {
        key: field,
        header,
        sortable: hydrated,
        sortValue: (rig) => rigSortValue(rig, field),
        cellClassName: `rig-${field}`,
        render: (rig) => {
          const rating = rig[field];
          const note =
            field === 'dataQuality'
              ? rig.dataQualityNote
              : field === 'throughput'
                ? rig.throughputNote
                : rig.embodimentGapNote;
          return (
            <span>
              <span
                data-brand-surface-id="surface:flat"
                className="font-sans text-xs leading-none text-text"
              >
                {rating}
              </span>
              <span className="mt-1 block font-sans text-xs text-text-dim">
                {note}
              </span>
            </span>
          );
        },
      };
    }

    const sourcesColumn: Column<TeleopRig> = {
      key: 'links',
      header: 'Sources',
      render: (rig) => (
        <span className="flex flex-col gap-0.5">
          {rig.links.map((link) => (
            <a
              data-brand-control-id="control:link-focus"
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener"
              /* Source links sit alone in their cell rather than inside a
                  sentence, so the inline-text exception cannot cover them;
                  each link is its own 24px target. */
              className="inline-flex min-h-6 items-center font-sans text-xs text-text underline decoration-border-strong underline-offset-2 hover:decoration-text"
            >
              {link.label}
            </a>
          ))}
        </span>
      ),
    };

    return [
      nameColumn,
      costColumn,
      ratingColumn('dataQuality', 'Data quality'),
      ratingColumn('throughput', 'Collection scale'),
      ratingColumn('embodimentGap', 'Embodiment gap'),
      sourcesColumn,
    ];
  }, [hydrated]);

  function reset() {
    group.current?.querySelector('details[open]')?.removeAttribute('open');
    setResetCount((count) => count + 1);
  }

  return (
    <div className={className} data-article-interactive="TeleopRigMatrix">
      <div className="not-prose" ref={group} role="group" aria-label="Compare the rigs">
        <div className="flex min-h-8 items-center justify-between gap-3">
          <span className="font-sans text-sm text-text-dim">Compare the rigs by</span>
          {hydrated && <InstrumentReset onClick={reset} className="cursor-pointer" />}
        </div>
        {RIG_FIELDS.map((field) => (
          // A reader can open a native note while the script is still loading.
          <details key={field.id} name={groupName} data-rig-field={field.id} suppressHydrationWarning>
            <summary className="w-fit cursor-pointer py-1.5 font-sans text-base font-medium text-text">
              {field.label}
            </summary>
            <p className="my-2 max-w-prose font-sans text-sm leading-relaxed text-text">{field.legend}</p>
            <dl className="mb-5 mt-3 grid gap-x-6 gap-y-4 lg:grid-cols-2">
              {TELEOP_RIGS.map((rig) => (
                <div key={rig.id}>
                  <dt className="font-sans text-sm font-semibold text-text">{rig.name}</dt>
                  <dd className="m-0 mt-1 font-sans text-sm leading-relaxed text-text-dim">
                    {rigDetail(rig, field.id)}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        ))}
      </div>

      <ColumnComparison
        key={resetCount}
        label="Show rig column"
        columns={columns.slice(1).map(column => column.header)}
        initial="Cost"
      >
        <Table
          compareFields
          className="mt-4"
          caption={`${TELEOP_RIGS.length} teleoperation rig families.${hydrated ? ' Select a heading to sort.' : ''}`}
          columns={columns}
          rows={TELEOP_RIGS}
          initialSort={{ key: 'costUsd', direction: 'asc' }}
        />
      </ColumnComparison>
    </div>
  );
}
