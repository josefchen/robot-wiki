'use client';

import { Fold } from '@/components/ui/fold';
import { useId } from 'react';
import { Table, type Column } from '@/components/ui';
import { POLICY_SETUPS, executedSteps, type PolicySetup } from '@/data/policy-execution';

const unreported = <span className="text-text-dim">not disclosed</span>;

function executionSummary(row: PolicySetup): string {
  const used = executedSteps(row.executed);
  if (used === null) return 'Steps used undisclosed';
  if (row.planned === 1 && row.executed === 1) return 'Uses the one predicted step';
  if (row.planned === null) return `Uses ${used} ${row.executed === 1 ? 'step' : 'steps'} per call`;
  return `Uses ${used} of ${row.planned} steps`;
}

const columns: Column<PolicySetup>[] = [
  {
    key: 'policy', header: 'Policy and setup', sortable: true,
    render: row => <a href={`/manipulation/comparison-matrix/#method-${row.methodId}`}>{row.policy}</a>,
  },
  { key: 'year', header: 'Year', sortable: true, numeric: true },
  { key: 'planned', header: 'Steps in plan', sortable: true, numeric: true },
  {
    key: 'executed',
    header: 'Steps used',
    numeric: true,
    render: row => executedSteps(row.executed) ?? unreported,
  },
  {
    key: 'frequencyHz',
    header: 'Targets per second',
    sortable: true,
    sortValue: row => row.frequencyHz ?? row.rateChoices?.[0] ?? null,
    numeric: true,
    render: row => (
      <>
        {row.rateChoices?.join(' or ') ?? row.frequencyHz ?? unreported}
        {row.rateNote && <span className="mt-1 block font-sans text-sm leading-snug text-text">{row.rateNote}</span>}
      </>
    ),
  },
];

export function PolicyChunkingTable({ className }: { className?: string }) {
  const viewId = useId();
  return (
    <div className={className} data-article-interactive="PolicyChunkingTable">
      <input id={viewId} type="checkbox" className="peer mr-2 hidden accent-accent max-md:inline-block" data-brand-control-id="control:selection" />
      <label htmlFor={viewId} className="hidden min-h-10 cursor-pointer items-center font-sans text-sm max-md:inline-flex">Use the wide table</label>
      <div className="hidden peer-checked:block md:block">
        <Table
          caption="Each row compares a prediction with the steps used before the next policy call. Rates count targets sent to the controller."
          columns={columns}
          rows={POLICY_SETUPS}
          initialSort={{ key: 'year', direction: 'asc' }}
        />
      </div>
      <section aria-label="Steps used before the next policy call" className="hidden max-md:block peer-checked:hidden" data-pagefind-ignore>
        <p className="my-2 font-sans text-base">Open a setup to compare its plan length and target rate.</p>
        {POLICY_SETUPS.map(row => (
          <Fold
            key={row.policy}
            className="my-2"
            label={
              <>
                {row.policy}
                <span className="block font-normal text-text-dim group-open/fold:hidden">
                  {executionSummary(row)}
                </span>
              </>
            }
          >
            <dl className="mb-4 mt-1 grid grid-cols-[minmax(7rem,max-content)_1fr] gap-x-4 gap-y-2 pl-4 text-base leading-snug">
              {columns.slice(1).map(column => (
                <div key={column.key} className="contents">
                  <dt className="font-sans">{column.header}</dt>
                  <dd className="m-0 font-semibold">
                    {column.render ? column.render(row) : row[column.key] == null ? unreported : String(row[column.key])}
                  </dd>
                </div>
              ))}
            </dl>
            <a className="mb-3 ml-4 inline-block" href={`/manipulation/comparison-matrix/#method-${row.methodId}`}>Policy sources and weights</a>
          </Fold>
        ))}
      </section>
    </div>
  );
}
